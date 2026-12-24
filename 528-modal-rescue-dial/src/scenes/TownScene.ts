import Phaser from 'phaser';
import { DISTRICTS } from '../data/modals';
import { DistrictId, HazardVisual } from '../types';

interface RoadLane {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  angle: number;
}

interface TrafficAgent {
  sprite: Phaser.GameObjects.Image;
  laneIndex: number;
  t: number;
  baseSpeed: number;
  isRescue: boolean;
  jitterPhase: number;
  baseScale: number;
}

interface RainDrop {
  nx: number;
  ny: number;
  speed: number;
  len: number;
}

const LANES: readonly RoadLane[] = [
  // Main Ave Eastbound (y = 0.517)
  { x0: -0.05, y0: 0.517, x1: 1.05, y1: 0.517, angle: 0 },
  // Main Ave Westbound (y = 0.473)
  { x0: 1.05, y0: 0.473, x1: -0.05, y1: 0.473, angle: Math.PI },
  // East Ave Southbound (x = 0.650)
  { x0: 0.650, y0: -0.06, x1: 0.650, y1: 1.06, angle: Math.PI / 2 },
  // East Ave Northbound (x = 0.680)
  { x0: 0.680, y0: 1.06, x1: 0.680, y1: -0.06, angle: -Math.PI / 2 },
  // West Ave Southbound (x = 0.066)
  { x0: 0.066, y0: -0.06, x1: 0.066, y1: 0.48, angle: Math.PI / 2 },
];

export class TownScene extends Phaser.Scene {
  private mapImage!: Phaser.GameObjects.Image;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private weatherGraphics!: Phaser.GameObjects.Graphics;
  private agents: TrafficAgent[] = [];
  private districtLabels = new Map<DistrictId, Phaser.GameObjects.Text>();
  private rainDrops: RainDrop[] = [];

  // Map transform metrics in screen space
  private mapX = 0;
  private mapY = 0;
  private mapW = 1280;
  private mapH = 640;

  // Simulation state
  private elapsed = 0;
  private activeDistrict: DistrictId | null = 'oak_bridge';
  private activeHazard: HazardVisual = 'rain';
  private panicLevel = 10; // 0..100
  private safetyLevel = 100; // 0..100
  private panicCascadeTimer = 0;
  private hazardDamageTimer = 0;
  private calmPulseTimer = 0;
  private gridlockFactor = 0; // 0..1
  private hazardSpread = 0; // 0..1
  private radarAngle = 0;
  private paused = false;

  public onReadyCallback?: () => void;

  constructor() {
    super({ key: 'TownScene' });
  }

  init(): void {
    this.elapsed = 0;
    this.activeDistrict = 'oak_bridge';
    this.activeHazard = 'rain';
    this.panicLevel = 10;
    this.safetyLevel = 100;
    this.panicCascadeTimer = 0;
    this.hazardDamageTimer = 0;
    this.calmPulseTimer = 0;
    this.gridlockFactor = 0;
    this.hazardSpread = 0;
    this.agents = [];
    this.districtLabels.clear();
  }

  preload(): void {
    if (!this.textures.exists('town_map')) {
      this.load.image('town_map', 'assets/backgrounds/town_map.png');
    }
    if (!this.textures.exists('truck_rescue')) {
      this.load.image('truck_rescue', 'assets/sprites/truck_rescue.png');
    }
    if (!this.textures.exists('car_sedan')) {
      this.load.image('car_sedan', 'assets/sprites/car_sedan.png');
    }
    if (!this.textures.exists('van_civic')) {
      this.load.image('van_civic', 'assets/sprites/van_civic.png');
    }
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#09131f');

    this.mapImage = this.add.image(0, 0, 'town_map').setOrigin(0.5, 0.5).setDepth(0);

    // Spawn 8 ambient civic vehicles on real lanes
    const specs: Array<{ key: string; lane: number; t: number; speed: number; rescue?: boolean }> = [
      { key: 'car_sedan', lane: 0, t: 0.14, speed: 0.055 },
      { key: 'van_civic', lane: 0, t: 0.58, speed: 0.048 },
      { key: 'truck_rescue', lane: 0, t: 0.34, speed: 0.064, rescue: true },
      { key: 'car_sedan', lane: 1, t: 0.25, speed: 0.058 },
      { key: 'car_sedan', lane: 1, t: 0.74, speed: 0.052 },
      { key: 'van_civic', lane: 2, t: 0.22, speed: 0.062 },
      { key: 'car_sedan', lane: 3, t: 0.65, speed: 0.056 },
      { key: 'car_sedan', lane: 4, t: 0.42, speed: 0.065 },
    ];

    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const sprite = this.add.image(0, 0, s.key).setOrigin(0.5, 0.5).setDepth(5);
      this.agents.push({
        sprite,
        laneIndex: s.lane,
        t: s.t,
        baseSpeed: s.speed,
        isRescue: Boolean(s.rescue),
        jitterPhase: i * 1.37,
        baseScale: 0.2,
      });
    }

    // Graphics layers for beacons, hazard zones, radar sweep, weather
    this.fxGraphics = this.add.graphics().setDepth(4);
    this.weatherGraphics = this.add.graphics().setDepth(8);

    // District tactical labels on map
    for (const def of Object.values(DISTRICTS)) {
      const lbl = this.add
        .text(0, 0, def.name, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#d9f4ff',
          backgroundColor: 'rgba(8, 18, 30, 0.78)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(9);
      this.districtLabels.set(def.id, lbl);
    }

    // Seed weather drops
    this.rainDrops = [];
    for (let i = 0; i < 48; i++) {
      this.rainDrops.push({
        nx: Math.random(),
        ny: Math.random(),
        speed: 0.42 + Math.random() * 0.35,
        len: 0.018 + Math.random() * 0.016,
      });
    }

    this.layoutMap(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutMap(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.onReadyCallback?.();
  }

  private layoutMap(viewW: number, viewH: number): void {
    if (!this.mapImage) return;
    const texW = 2048;
    const texH = 1024;
    const coverScale = Math.max(viewW / texW, viewH / texH);
    this.mapW = texW * coverScale;
    this.mapH = texH * coverScale;
    this.mapX = viewW * 0.5;
    this.mapY = viewH * 0.5;

    this.mapImage.setPosition(this.mapX, this.mapY);
    this.mapImage.setDisplaySize(this.mapW, this.mapH);

    // Scale vehicles proportionally to road lane width
    const vehicleScale = Phaser.Math.Clamp((this.mapW / 2048) * 0.24, 0.11, 0.32);
    for (const a of this.agents) {
      a.baseScale = a.isRescue ? vehicleScale * 1.12 : vehicleScale;
      a.sprite.setScale(a.baseScale);
    }

    // Reposition district labels
    const labelFontSize = viewH < 460 ? '10px' : '12px';
    for (const def of Object.values(DISTRICTS)) {
      const lbl = this.districtLabels.get(def.id);
      if (!lbl) continue;
      const p = this.normToScreen(def.nx, def.ny);
      lbl.setFontSize(labelFontSize);
      lbl.setPosition(p.x, p.y - (viewH < 460 ? 18 : 26));
    }
  }

  private normToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapX - this.mapW * 0.5 + nx * this.mapW,
      y: this.mapY - this.mapH * 0.5 + ny * this.mapH,
    };
  }

  public setScenarioVisual(district: DistrictId, hazard: HazardVisual): void {
    this.activeDistrict = district;
    this.activeHazard = hazard;
    this.hazardSpread = Math.max(0.15, this.hazardSpread * 0.5);
  }

  public syncMeters(panic: number, safety: number): void {
    this.panicLevel = Phaser.Math.Clamp(panic, 0, 100);
    this.safetyLevel = Phaser.Math.Clamp(safety, 0, 100);
  }

  public triggerExactMatch(district: DistrictId): void {
    this.activeDistrict = district;
    this.calmPulseTimer = 1.6;
    this.gridlockFactor = Math.max(0, this.gridlockFactor - 0.45);
    this.hazardSpread = Math.max(0, this.hazardSpread - 0.45);
  }

  public triggerPanicCascade(district: DistrictId, severity: number): void {
    this.activeDistrict = district;
    this.panicCascadeTimer = 2.0;
    this.gridlockFactor = Phaser.Math.Clamp(this.gridlockFactor + 0.35 + severity * 0.12, 0, 1);
    this.cameras.main.shake(260, 0.004 + severity * 0.0012);
  }

  public triggerHazardDamage(district: DistrictId, severity: number): void {
    this.activeDistrict = district;
    this.hazardDamageTimer = 2.0;
    this.hazardSpread = Phaser.Math.Clamp(this.hazardSpread + 0.38 + severity * 0.12, 0, 1);
    this.cameras.main.shake(220, 0.0035 + severity * 0.001);
  }

  public resetTownVisuals(): void {
    this.panicLevel = 10;
    this.safetyLevel = 100;
    this.panicCascadeTimer = 0;
    this.hazardDamageTimer = 0;
    this.calmPulseTimer = 0;
    this.gridlockFactor = 0;
    this.hazardSpread = 0;
    this.activeDistrict = 'oak_bridge';
    this.activeHazard = 'rain';
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getFocusPoint(): { x: number; y: number } {
    const def = this.activeDistrict ? DISTRICTS[this.activeDistrict] : DISTRICTS.oak_bridge;
    return this.normToScreen(def.nx, def.ny);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.radarAngle = (this.radarAngle + dt * 0.85) % (Math.PI * 2);

    if (this.panicCascadeTimer > 0) this.panicCascadeTimer = Math.max(0, this.panicCascadeTimer - dt);
    if (this.hazardDamageTimer > 0) this.hazardDamageTimer = Math.max(0, this.hazardDamageTimer - dt);
    if (this.calmPulseTimer > 0) this.calmPulseTimer = Math.max(0, this.calmPulseTimer - dt);

    // Gentle natural decay of gridlock when panic is low
    if (this.panicCascadeTimer <= 0 && this.panicLevel < 45) {
      this.gridlockFactor = Math.max(0, this.gridlockFactor - dt * 0.06);
    }

    this.updateVehicles(dt);
    this.drawTacticalFx();
    this.drawWeatherAndAlerts(dt);
  }

  private updateVehicles(dt: number): void {
    const effectiveGridlock = Math.max(this.gridlockFactor, Math.max(0, (this.panicLevel - 35) / 65));
    const isPanicking = this.panicCascadeTimer > 0 || this.panicLevel >= 65;

    for (const a of this.agents) {
      const lane = LANES[a.laneIndex];
      // Rescue truck speeds up during calm confirmation; civilian cars slow/jam during gridlock
      let speedMult = 1 - effectiveGridlock * 0.82;
      if (a.isRescue) {
        speedMult = this.calmPulseTimer > 0 ? 1.85 : Math.max(0.55, speedMult);
      }

      a.t += a.baseSpeed * speedMult * dt;
      if (a.t > 1) a.t -= 1;

      const nx = Phaser.Math.Linear(lane.x0, lane.x1, a.t);
      const ny = Phaser.Math.Linear(lane.y0, lane.y1, a.t);
      const pos = this.normToScreen(nx, ny);

      let jx = 0;
      let jy = 0;
      let warpX = 1;
      let warpY = 1;

      if (isPanicking && !a.isRescue) {
        const amp = this.panicCascadeTimer > 0 ? 3.5 : 1.5;
        jx = Math.sin(this.elapsed * 28 + a.jitterPhase) * amp;
        jy = Math.cos(this.elapsed * 33 + a.jitterPhase) * amp;
        const warp = Math.sin(this.elapsed * 20 + a.jitterPhase) * (this.panicCascadeTimer > 0 ? 0.16 : 0.06);
        warpX = 1 + warp;
        warpY = 1 - warp;
      }

      a.sprite.setPosition(pos.x + jx, pos.y + jy);
      a.sprite.setRotation(lane.angle);
      a.sprite.setScale(a.baseScale * warpX, a.baseScale * warpY);

      if (this.panicCascadeTimer > 0 && !a.isRescue) {
        const flash = Math.sin(this.elapsed * 24 + a.jitterPhase) > 0;
        if (flash) {
          a.sprite.setTint(0xffaa33);
        } else {
          a.sprite.clearTint();
        }
      } else {
        a.sprite.clearTint();
      }
    }
  }

  private drawTacticalFx(): void {
    const g = this.fxGraphics;
    g.clear();

    // Subtle radar sweep centered on Oak Bridge / center map
    const center = this.normToScreen(0.5, 0.5);
    const sweepR = Math.min(this.mapW, this.mapH) * 0.48;
    g.lineStyle(1.5, 0x00e5ff, 0.14);
    g.strokeCircle(center.x, center.y, sweepR * 0.55);
    g.strokeCircle(center.x, center.y, sweepR);
    g.lineStyle(2, 0x00e5ff, 0.25);
    g.beginPath();
    g.moveTo(center.x, center.y);
    g.lineTo(
      center.x + Math.cos(this.radarAngle) * sweepR,
      center.y + Math.sin(this.radarAngle) * sweepR,
    );
    g.strokePath();

    // District pins + active scenario beacon
    for (const def of Object.values(DISTRICTS)) {
      const p = this.normToScreen(def.nx, def.ny);
      const isActive = def.id === this.activeDistrict;
      const lbl = this.districtLabels.get(def.id);

      if (isActive) {
        const pulse = (this.elapsed * 1.4) % 1;
        let ringColor = 0x00e5ff;
        if (this.calmPulseTimer > 0) ringColor = 0x26e89b;
        else if (this.panicCascadeTimer > 0) ringColor = 0xffca28;
        else if (this.hazardDamageTimer > 0) ringColor = 0xff3d57;

        // Expanding tactical alert ring
        const maxR = this.hazardDamageTimer > 0 ? 74 : 54;
        g.lineStyle(3, ringColor, (1 - pulse) * 0.85);
        g.strokeCircle(p.x, p.y, 14 + pulse * maxR);

        // Filled translucent hazard/focus aura
        g.fillStyle(ringColor, 0.16 + this.hazardSpread * 0.16);
        g.fillCircle(p.x, p.y, 24 + this.hazardSpread * 30);

        // Inner reticle
        g.lineStyle(2, ringColor, 0.95);
        g.strokeCircle(p.x, p.y, 12);

        if (lbl) {
          lbl.setColor('#ffffff');
          lbl.setBackgroundColor(
            this.hazardDamageTimer > 0
              ? 'rgba(190, 24, 48, 0.92)'
              : this.panicCascadeTimer > 0
                ? 'rgba(180, 120, 12, 0.92)'
                : this.calmPulseTimer > 0
                  ? 'rgba(12, 130, 88, 0.92)'
                  : 'rgba(8, 72, 104, 0.92)',
          );
        }
      } else {
        g.fillStyle(0x64b5f6, 0.45);
        g.fillCircle(p.x, p.y, 5);
        if (lbl) {
          lbl.setColor('#9ec4de');
          lbl.setBackgroundColor('rgba(8, 18, 30, 0.65)');
        }
      }
    }
  }

  private drawWeatherAndAlerts(dt: number): void {
    const wg = this.weatherGraphics;
    wg.clear();

    // Weather particles based on active scenario
    if (this.activeHazard === 'rain' || this.activeHazard === 'flood') {
      const intensity = this.activeHazard === 'flood' ? 0.55 : 0.35;
      wg.lineStyle(1.5, 0x7ce8ff, intensity);
      for (const drop of this.rainDrops) {
        drop.ny += drop.speed * dt;
        drop.nx -= drop.speed * 0.22 * dt;
        if (drop.ny > 1) {
          drop.ny -= 1;
          drop.nx = Math.random();
        }
        if (drop.nx < 0) drop.nx += 1;
        const p1 = this.normToScreen(drop.nx, drop.ny);
        const p2 = this.normToScreen(drop.nx - drop.len * 0.25, drop.ny + drop.len);
        wg.beginPath();
        wg.moveTo(p1.x, p1.y);
        wg.lineTo(p2.x, p2.y);
        wg.strokePath();
      }
    } else if (this.activeHazard === 'wind') {
      wg.lineStyle(2, 0xd8f3ff, 0.28);
      for (let i = 0; i < 14; i++) {
        const ny = (i * 0.07 + 0.08) % 0.92;
        const nx = ((this.elapsed * 0.38 + i * 0.19) % 1.2) - 0.1;
        const p1 = this.normToScreen(nx, ny);
        const p2 = this.normToScreen(nx + 0.08, ny + Math.sin(this.elapsed * 4 + i) * 0.01);
        wg.beginPath();
        wg.moveTo(p1.x, p1.y);
        wg.lineTo(p2.x, p2.y);
        wg.strokePath();
      }
    } else if (this.activeHazard === 'fog') {
      const focus = this.getFocusPoint();
      wg.fillStyle(0xb0d8ee, 0.12 + Math.sin(this.elapsed * 1.5) * 0.04);
      wg.fillEllipse(focus.x, focus.y, 180, 95);
    }

    // Traffic gridlock red brake-light glow on Main Ave when panicking
    if (this.gridlockFactor > 0.25) {
      const blink = Math.sin(this.elapsed * 12) > 0 ? 0.55 : 0.2;
      const jamPt = this.normToScreen(0.52, 0.495);
      wg.fillStyle(0xff3d57, blink * this.gridlockFactor);
      wg.fillEllipse(jamPt.x, jamPt.y, 110, 26);
    }

    // Full-edge siren strobe vignette during Panic Cascade or Hazard Damage
    const vw = this.scale.width;
    const vh = this.scale.height;
    if (this.panicCascadeTimer > 0) {
      const a = Math.abs(Math.sin(this.elapsed * 14)) * 0.28 * (this.panicCascadeTimer / 2);
      wg.lineStyle(16, 0xffca28, a);
      wg.strokeRect(8, 8, vw - 16, vh - 16);
    } else if (this.hazardDamageTimer > 0) {
      const a = Math.abs(Math.sin(this.elapsed * 12)) * 0.34 * (this.hazardDamageTimer / 2);
      wg.lineStyle(18, 0xff3d57, a);
      wg.strokeRect(8, 8, vw - 16, vh - 16);
    }
  }
}
