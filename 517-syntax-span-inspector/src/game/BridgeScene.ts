import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { generateShiftWaves, TOTAL_WAVES } from '../data/sentences';
import type {
  ActiveBeam,
  GameScreen,
  GameStateSnapshot,
  GaugeStatus,
  RepairPlate,
  TruckWave,
} from '../types';
import type { SoundManager } from '../audio/soundManager';

export interface SceneEvents {
  stateChanged: [snapshot: GameStateSnapshot, wave: TruckWave | null];
  hint: [message: string, tone: 'info' | 'success' | 'error'];
  beamRepaired: [beamIndex: number, isAllRepaired: boolean];
  beamFailed: [summary: string];
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

const MAX_LIVES = 3;
/** Truck progress where front wheels reach the inspection span */
const SPAN_CHECK_PROGRESS = 0.48;
/** Truck progress where it exits off the right cliff */
const EXIT_PROGRESS = 1.08;

export class BridgeScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<SceneEvents>();

  private soundMgr!: SoundManager;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private waves: TruckWave[] = [];
  private waveIdx = 0;
  private activeBeamIdx = 0;
  private score = 0;
  private lives = MAX_LIVES;
  private beamsFixed = 0;
  private attempts = 0;
  private correctActions = 0;
  private streak = 0;
  private victory = false;

  // Visual animation state
  private timeAcc = 0;
  private spanDip = 0;
  private spanDipVel = 0;
  private spanTilt = 0;
  private targetTilt = 0;
  private redFlashAlpha = 0;
  private greenWeldGlow = 0;
  private failCooldown = 0;
  private demoTruckProgress = 0.15;
  private sparks: SparkParticle[] = [];

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private leftTower!: Phaser.GameObjects.Image;
  private rightTower!: Phaser.GameObjects.Image;
  private bridgeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private cargoTruck!: Phaser.GameObjects.Image;
  private heavyTruck!: Phaser.GameObjects.Image;
  private leftLabelBg!: Phaser.GameObjects.Graphics;
  private rightLabelBg!: Phaser.GameObjects.Graphics;
  private leftLabelText!: Phaser.GameObjects.Text;
  private rightLabelText!: Phaser.GameObjects.Text;

  // Layout geometry (recomputed on resize)
  private viewW = 1280;
  private viewH = 720;
  private deckY = 420;
  private leftTowerX = 240;
  private rightTowerX = 1040;
  private towerTopY = 170;

  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'BridgeScene' });
  }

  public attachSound(soundMgr: SoundManager): void {
    this.soundMgr = soundMgr;
  }

  preload(): void {
    this.load.image('canyon_bg', 'assets/backgrounds/canyon_blueprint.png');
    this.load.image('bridge_tower', 'assets/sprites/bridge_tower.png');
    this.load.image('cargo_truck', 'assets/sprites/cargo_truck.png');
    this.load.image('heavy_truck', 'assets/sprites/heavy_truck.png');
  }

  create(): void {
    this.resetInternalState('title');

    this.bgImage = this.add.image(0, 0, 'canyon_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Bridge graphics (cables, trusses, fulcrum, road deck, analog load gauge)
    this.bridgeGfx = this.add.graphics().setDepth(2);

    // Left & Right Suspension Towers
    this.leftTower = this.add.image(0, 0, 'bridge_tower').setOrigin(0.5, 1).setDepth(3);
    this.rightTower = this.add.image(0, 0, 'bridge_tower').setOrigin(0.5, 1).setDepth(3);

    // Tower badges (SUBJECT on left, PREDICATE on right)
    this.leftLabelBg = this.add.graphics().setDepth(4);
    this.rightLabelBg = this.add.graphics().setDepth(4);

    const badgeStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e8fbff',
      align: 'center',
    };
    this.leftLabelText = this.add.text(0, 0, 'SUBJECT TOWER\n(WHO / WHAT)', badgeStyle)
      .setOrigin(0.5, 0.5)
      .setDepth(5);
    this.rightLabelText = this.add.text(0, 0, 'PREDICATE TOWER\n(ACTION / STATE)', badgeStyle)
      .setOrigin(0.5, 0.5)
      .setDepth(5);

    // Trucks (origin bottom-center so tires rest cleanly on the bridge road deck)
    this.cargoTruck = this.add.image(-300, 0, 'cargo_truck').setOrigin(0.5, 0.96).setDepth(6);
    this.heavyTruck = this.add.image(-300, 0, 'heavy_truck').setOrigin(0.5, 0.96).setDepth(6).setVisible(false);

    // Particles / Weld Sparks / Headlights / Red Warning Flash
    this.fxGfx = this.add.graphics().setDepth(8);

    this.layout(this.scale.width, this.scale.height);

    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundOnResize);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) {
        this.scale.off('resize', this.boundOnResize);
        this.boundOnResize = undefined;
      }
    });

    this.emitState();
  }

  private resetInternalState(targetScreen: GameScreen): void {
    this.screen = targetScreen;
    this.paused = false;
    this.waves = generateShiftWaves();
    this.waveIdx = 0;
    this.activeBeamIdx = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.beamsFixed = 0;
    this.attempts = 0;
    this.correctActions = 0;
    this.streak = 0;
    this.victory = false;
    this.spanDip = 0;
    this.spanDipVel = 0;
    this.spanTilt = 0;
    this.targetTilt = 0;
    this.redFlashAlpha = 0;
    this.greenWeldGlow = 0;
    this.failCooldown = 0;
    this.sparks = [];
  }

  public startNewGame(): void {
    this.soundMgr?.unlockAndStartBgm();
    this.soundMgr?.playUiClick();
    this.resetInternalState('playing');
    this.announceWaveHint();
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getCurrentWave(): TruckWave | null {
    if (this.screen !== 'playing') return null;
    return this.waves[this.waveIdx] ?? null;
  }

  public setActiveBeamIndex(idx: number): void {
    const wave = this.getCurrentWave();
    if (!wave) return;
    if (idx >= 0 && idx < wave.beams.length) {
      this.activeBeamIdx = idx;
      this.emitState();
    }
  }

  public getActiveBeamIndex(): number {
    return this.activeBeamIdx;
  }

  public getSnapshot(): GameStateSnapshot {
    const wave = this.getCurrentWave();
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      maxLives: MAX_LIVES,
      wave: Math.min(this.waveIdx + 1, TOTAL_WAVES),
      totalWaves: TOTAL_WAVES,
      isHeavyWave: wave?.isHeavy ?? false,
      gauge: this.computeGaugeStatus(wave),
      beamsFixed: this.beamsFixed,
      attempts: this.attempts,
      correctActions: this.correctActions,
      streak: this.streak,
      victory: this.victory,
      player: {
        activeBeamIndex: this.activeBeamIdx,
        truckProgress: wave ? Number(wave.progress.toFixed(3)) : 0,
      },
    };
  }

  private computeGaugeStatus(wave: TruckWave | null): GaugeStatus {
    if (!wave) return 'safe';
    if (this.redFlashAlpha > 0.05 || wave.failed) return 'danger';
    const allRepaired = wave.beams.every((b) => b.repaired);
    if (allRepaired) return 'safe';
    const hasRunOn = wave.beams.some((b) => !b.repaired && b.prompt.kind === 'runon');
    if (hasRunOn || wave.progress > 0.34) return 'danger';
    return 'caution';
  }

  private announceWaveHint(): void {
    const wave = this.getCurrentWave();
    if (!wave) return;

    if (wave.isHeavy) {
      this.soundMgr?.playHeavyAlert();
      this.bus.emit('hint', 'OVERSIZED LOAD! Repair BOTH beams before the heavy truck arrives!', 'error');
      return;
    }

    const first = wave.beams[0];
    if (first.prompt.kind === 'fragment_subject') {
      this.bus.emit('hint', 'Missing SUBJECT (who/what)! Drag or tap a Subject plate onto the slot.', 'info');
    } else if (first.prompt.kind === 'fragment_predicate') {
      this.bus.emit('hint', 'Missing PREDICATE (action/state)! Drag or tap a Predicate plate onto the slot.', 'info');
    } else if (first.prompt.kind === 'runon') {
      this.bus.emit('hint', 'OVERLOADED RUN-ON! Tap SPLIT or drag a Period (.) / Conjunction onto the red seam.', 'info');
    } else {
      this.bus.emit('hint', 'BALANCED SPAN! Complete sentence is safe — tap CLEAR for a speed bonus!', 'success');
    }
  }

  /**
   * Player applies a repair plate (or clicks split directly) on a beam.
   */
  public applyPlateToBeam(beamIndex: number, plate: RepairPlate): boolean {
    const wave = this.getCurrentWave();
    if (!wave || wave.failed || this.failCooldown > 0) return false;
    const beam = wave.beams[beamIndex];
    if (!beam || beam.repaired) return false;

    this.soundMgr?.unlockAndStartBgm();
    this.attempts += 1;

    if (!plate.isCorrect) {
      this.streak = 0;
      this.soundMgr?.playErrorBuzz();
      this.bus.emit('hint', plate.wrongReason ?? 'Check Subject vs. Predicate and try again!', 'error');
      this.emitState();
      return false;
    }

    // Correct repair!
    beam.repaired = true;
    beam.appliedText = plate.text;
    this.beamsFixed += 1;
    this.correctActions += 1;
    this.streak += 1;

    const streakBonus = Math.min(this.streak * 15, 75);
    this.score += 100 + streakBonus;

    // Weld sparks & green glow!
    this.soundMgr?.playWeldSpark();
    this.greenWeldGlow = 1.0;
    this.spawnWeldSparks(beamIndex, wave.beams.length);

    // Advance activeBeamIdx if another unrepaired beam remains on this heavy truck
    const nextUnrepaired = wave.beams.findIndex((b) => !b.repaired);
    if (nextUnrepaired !== -1) {
      this.activeBeamIdx = nextUnrepaired;
      this.bus.emit('hint', 'Beam 1 welded! Now fix the second beam!', 'success');
      this.bus.emit('beamRepaired', beamIndex, false);
    } else {
      wave.boosting = true;
      if (wave.isHeavy) {
        this.score += 150;
        this.bus.emit('hint', 'BOTH SPANS WELDED! Oversized load crossing safely (+150)!', 'success');
      } else {
        this.bus.emit('hint', 'SPAN WELDED & BALANCED! Cargo crossing safely!', 'success');
      }
      this.bus.emit('beamRepaired', beamIndex, true);
    }

    this.emitState();
    return true;
  }

  /**
   * Player clicks the green CLEAR button on an already-complete sentence beam.
   */
  public approveCompleteBeam(beamIndex: number): void {
    const wave = this.getCurrentWave();
    if (!wave || wave.failed) return;
    const beam = wave.beams[beamIndex];
    if (!beam || beam.prompt.kind !== 'complete' || beam.approved) return;

    this.soundMgr?.unlockAndStartBgm();
    beam.approved = true;
    this.correctActions += 1;
    this.attempts += 1;
    this.streak += 1;
    this.score += 50;
    wave.boosting = true;
    this.greenWeldGlow = 0.85;
    this.soundMgr?.playWeldSpark();
    this.spawnWeldSparks(beamIndex, wave.beams.length);
    this.bus.emit('hint', 'VERIFIED COMPLETE SENTENCE! Express crossing (+50)!', 'success');
    this.emitState();
  }

  /**
   * Deterministic simulation step used by both update() and window.game.sim(seconds).
   */
  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.timeAcc += clampedDt;

    // Decay glows & sparks
    this.greenWeldGlow = Math.max(0, this.greenWeldGlow - clampedDt * 1.4);
    this.redFlashAlpha = Math.max(0, this.redFlashAlpha - clampedDt * 1.25);

    // Spring physics for bridge dip
    const springK = 52;
    const damping = 7.5;
    const accel = -springK * this.spanDip - damping * this.spanDipVel;
    this.spanDipVel += accel * clampedDt;
    this.spanDip += this.spanDipVel * clampedDt;

    // Update particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= clampedDt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.vy += 420 * clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
    }

    if (this.screen === 'title') {
      // Gentle demo truck cruising across the blueprint bridge
      this.demoTruckProgress += 0.085 * clampedDt;
      if (this.demoTruckProgress > EXIT_PROGRESS) {
        this.demoTruckProgress = -0.08;
      }
      this.targetTilt = 0;
      this.spanTilt += (this.targetTilt - this.spanTilt) * Math.min(1, clampedDt * 6);
      this.renderFrame();
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      this.renderFrame();
      return;
    }

    const wave = this.getCurrentWave();
    if (!wave) {
      this.renderFrame();
      return;
    }

    // Target tilt based on active unrepaired beam
    const activeBeam = wave.beams[this.activeBeamIdx] ?? wave.beams[0];
    if (!activeBeam || activeBeam.repaired) {
      this.targetTilt = 0;
    } else if (activeBeam.prompt.kind === 'fragment_subject') {
      this.targetTilt = 0.045; // Heavy on right (predicate)
    } else if (activeBeam.prompt.kind === 'fragment_predicate') {
      this.targetTilt = -0.045; // Heavy on left (subject)
    } else {
      this.targetTilt = Math.sin(this.timeAcc * 14) * 0.018; // Overloaded vibration
    }
    this.spanTilt += (this.targetTilt - this.spanTilt) * Math.min(1, clampedDt * 8);

    // Handle post-failure recovery pause before advancing to next wave
    if (this.failCooldown > 0) {
      this.failCooldown -= clampedDt;
      if (this.failCooldown <= 0) {
        this.advanceWave();
      }
      this.renderFrame();
      return;
    }

    // Advance truck
    const allRepaired = wave.beams.every((b) => b.repaired);
    const speed = wave.boosting ? 0.44 : allRepaired ? Math.max(wave.baseSpeed * 3.5, 0.24) : wave.baseSpeed;
    wave.progress += speed * clampedDt;

    // Check failure when truck reaches the span while any beam is still unrepaired
    if (!allRepaired && !wave.failed && wave.progress >= SPAN_CHECK_PROGRESS) {
      this.triggerBeamFailure(wave);
      this.renderFrame();
      return;
    }

    // Check safe crossing completion
    if (wave.progress >= EXIT_PROGRESS) {
      this.soundMgr?.playTruckPass();
      if (wave.beams.every((b) => b.prompt.kind === 'complete') && !wave.beams[0].approved) {
        this.score += 50; // Safe crossing of balanced complete sentence
      }
      this.advanceWave();
    }

    this.renderFrame();
  }

  private triggerBeamFailure(wave: TruckWave): void {
    wave.failed = true;
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.redFlashAlpha = 1.0;
    this.spanDipVel = 260;
    this.failCooldown = 1.65;

    const brokenBeam = wave.beams.find((b) => !b.repaired) ?? wave.beams[0];
    if (brokenBeam) {
      brokenBeam.failed = true;
    }

    this.soundMgr?.playWarningHorn();
    this.cameras.main.shake(380, 0.012);
    this.spawnFailureSparks();

    const summary = brokenBeam?.prompt.failureSummary ?? 'BEAM FAILED! Unbalanced sentence span.';
    this.bus.emit('beamFailed', summary);
    this.bus.emit('hint', `WARNING! ${summary}`, 'error');
    this.emitState();
  }

  private advanceWave(): void {
    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.victory = false;
      this.emitState();
      return;
    }

    if (this.waveIdx + 1 >= this.waves.length) {
      this.screen = 'gameover';
      this.victory = true;
      this.score += this.lives * 100;
      this.soundMgr?.playShiftComplete();
      this.emitState();
      return;
    }

    this.waveIdx += 1;
    this.activeBeamIdx = 0;
    this.announceWaveHint();
    this.emitState();
  }

  private spawnWeldSparks(beamIndex: number, totalBeams: number): void {
    const spanWidth = this.rightTowerX - this.leftTowerX;
    const frac = totalBeams === 2 ? (beamIndex === 0 ? 0.3 : 0.7) : 0.5;
    const cx = this.leftTowerX + spanWidth * frac;
    const cy = this.deckY + 12;

    const palette = [0x2ee88a, 0x9dffcc, 0xffffff, 0x5ce1e6];
    for (let i = 0; i < 36; i++) {
      const angle = -Math.PI + Math.random() * Math.PI * 1.4 - 0.2;
      const speed = 90 + Math.random() * 240;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        size: 2.5 + Math.random() * 3.5,
        color: palette[i % palette.length],
      });
    }
  }

  private spawnFailureSparks(): void {
    const cx = (this.leftTowerX + this.rightTowerX) * 0.5;
    const cy = this.deckY + 18;
    const palette = [0xff5252, 0xffbe3d, 0xff8a65];
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 190;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        size: 3 + Math.random() * 3.5,
        color: palette[i % palette.length],
      });
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(w, 320);
    this.viewH = Math.max(h, 240);

    // Cover background proportionally
    if (this.bgImage) {
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
    }

    // Bridge deck sits in the lower-middle zone so sentence beams float cleanly above the moving trucks
    this.deckY = Math.round(this.viewH * 0.60);
    this.leftTowerX = Math.round(this.viewW * 0.16);
    this.rightTowerX = Math.round(this.viewW * 0.84);

    const towerTargetH = Math.min(this.viewH * 0.50, 340);
    const towerScale = towerTargetH / 512;
    const towerBottomY = this.deckY + towerTargetH * 0.34;
    this.towerTopY = towerBottomY - towerTargetH * 0.94;

    if (this.leftTower && this.rightTower) {
      this.leftTower.setPosition(this.leftTowerX, towerBottomY).setScale(towerScale);
      this.rightTower.setPosition(this.rightTowerX, towerBottomY).setScale(towerScale);
    }

    // Tower badges above tower tops (clamped below top HUD)
    const badgeY = Math.max(66, this.towerTopY - 24);
    const fontSize = this.viewH < 480 ? '11px' : '13px';
    if (this.leftLabelText && this.rightLabelText) {
      this.leftLabelText.setFontSize(fontSize).setPosition(this.leftTowerX, badgeY);
      this.rightLabelText.setFontSize(fontSize).setPosition(this.rightTowerX, badgeY);

      this.drawLabelBacking(this.leftLabelBg, this.leftLabelText, 0x5ce1e6);
      this.drawLabelBacking(this.rightLabelBg, this.rightLabelText, 0x5ce1e6);
    }

    // Scale trucks proportionally to viewport
    const truckTargetH = Math.min(this.viewH * 0.16, 108);
    const truckScale = truckTargetH / 256;
    if (this.cargoTruck) this.cargoTruck.setScale(truckScale);
    if (this.heavyTruck) this.heavyTruck.setScale(truckScale * 1.12);

    this.renderFrame();
  }

  private drawLabelBacking(gfx: Phaser.GameObjects.Graphics, txt: Phaser.GameObjects.Text, borderColor: number): void {
    gfx.clear();
    const padX = 10;
    const padY = 5;
    const bw = txt.width + padX * 2;
    const bh = txt.height + padY * 2;
    gfx.fillStyle(0x071936, 0.88);
    gfx.lineStyle(1.5, borderColor, 0.85);
    gfx.fillRoundedRect(txt.x - bw / 2, txt.y - bh / 2, bw, bh, 5);
    gfx.strokeRoundedRect(txt.x - bw / 2, txt.y - bh / 2, bw, bh, 5);
  }

  private renderFrame(): void {
    if (!this.bridgeGfx || !this.fxGfx) return;

    const g = this.bridgeGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    const w = this.viewW;
    const deckY = this.deckY;
    const lx = this.leftTowerX;
    const rx = this.rightTowerX;
    const midX = (lx + rx) * 0.5;
    const topY = this.towerTopY;

    const wave = this.getCurrentWave();
    const gauge = this.computeGaugeStatus(wave);

    // 1. Parabolic Main Suspension Cables (left cliff -> left tower -> center sag -> right tower -> right cliff)
    const cableColor = this.redFlashAlpha > 0.1 ? 0xff5252 : this.greenWeldGlow > 0.1 ? 0x2ee88a : 0x7cebf0;
    g.lineStyle(3.5, cableColor, 0.92);

    // Left anchor cable
    g.beginPath();
    g.moveTo(0, deckY);
    g.lineTo(lx, topY + 10);
    g.strokePath();

    // Right anchor cable
    g.beginPath();
    g.moveTo(rx, topY + 10);
    g.lineTo(w, deckY);
    g.strokePath();

    // Center parabolic catenary + vertical suspender cables
    const segments = 24;
    const sag = (deckY - topY) * 0.68 + this.spanDip * 0.35;
    g.beginPath();
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const px = lx + (rx - lx) * t;
      const parabola = 4 * t * (1 - t); // 0 at ends, 1 at center
      const py = topY + 10 + parabola * sag;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();

    // Vertical suspender rods
    g.lineStyle(1.5, 0x5ce1e6, 0.45);
    for (let i = 1; i < segments; i += 2) {
      const t = i / segments;
      const px = lx + (rx - lx) * t;
      const parabola = 4 * t * (1 - t);
      const py = topY + 10 + parabola * sag;
      const localDip = parabola * this.spanDip;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px, deckY + localDip);
      g.strokePath();
    }

    // 2. Approach road decks (left cliff to left tower, right tower to right cliff)
    g.fillStyle(0x163868, 0.95);
    g.fillRect(0, deckY, lx, 18);
    g.fillRect(rx, deckY, w - rx, 18);
    g.lineStyle(2, 0x5ce1e6, 0.75);
    g.lineBetween(0, deckY, lx, deckY);
    g.lineBetween(rx, deckY, w, deckY);

    // 3. Center Inspection Steel Truss Span (tilts & dips dynamically!)
    const spanLen = rx - lx;
    const trussH = 32;
    const trussColor =
      this.redFlashAlpha > 0.1
        ? 0xff5252
        : this.greenWeldGlow > 0.08
          ? 0x2ee88a
          : gauge === 'safe'
            ? 0x2ee88a
            : gauge === 'caution'
              ? 0xffbe3d
              : 0xff5252;

    const leftEndY = deckY + this.spanDip * 0.2 - Math.sin(this.spanTilt) * (spanLen * 0.25);
    const rightEndY = deckY + this.spanDip * 0.2 + Math.sin(this.spanTilt) * (spanLen * 0.25);

    // Solid road deck strip
    g.lineStyle(8, 0x1b467e, 1);
    g.lineBetween(lx, leftEndY + 4, rx, rightEndY + 4);
    g.lineStyle(2.5, trussColor, 0.95);
    g.lineBetween(lx, leftEndY, rx, rightEndY);
    g.lineBetween(lx, leftEndY + trussH, rx, rightEndY + trussH);

    // Steel truss diagonal cross-bracing
    const bays = 12;
    for (let i = 0; i < bays; i++) {
      const t0 = i / bays;
      const t1 = (i + 1) / bays;
      const x0 = lx + spanLen * t0;
      const x1 = lx + spanLen * t1;
      const y0 = leftEndY + (rightEndY - leftEndY) * t0;
      const y1 = leftEndY + (rightEndY - leftEndY) * t1;

      g.lineStyle(2, trussColor, 0.72);
      g.lineBetween(x0, y0, x0, y0 + trussH);
      g.lineBetween(x0, y0, x1, y1 + trussH);
      g.lineBetween(x1, y1, x0, y0 + trussH);
    }

    // Green weld glow halo along truss
    if (this.greenWeldGlow > 0.02) {
      fx.lineStyle(10, 0x2ee88a, this.greenWeldGlow * 0.35);
      fx.lineBetween(lx, leftEndY + 12, rx, rightEndY + 12);
    }

    // 4. Central Fulcrum Triangle under the bridge (visualizes balance!)
    const fulcrumY = deckY + trussH + 8 + this.spanDip * 0.35;
    g.fillStyle(0x0b244d, 0.92);
    g.lineStyle(2, trussColor, 0.9);
    g.fillTriangle(midX, fulcrumY, midX - 18, fulcrumY + 24, midX + 18, fulcrumY + 24);
    g.strokeTriangle(midX, fulcrumY, midX - 18, fulcrumY + 24, midX + 18, fulcrumY + 24);

    // 5. Analog Load Gauge Dial centered below fulcrum (crisp architectural gauge)
    if (this.viewH >= 430) {
      const dialY = fulcrumY + 62;
      const r = 24;
      g.fillStyle(0x071936, 0.88);
      g.fillCircle(midX, dialY, r + 4);
      g.lineStyle(2, 0x5ce1e6, 0.65);
      g.strokeCircle(midX, dialY, r + 4);

      // Green / Amber / Red arcs
      g.lineStyle(4, 0x2ee88a, 0.9);
      g.beginPath();
      g.arc(midX, dialY, r - 3, Math.PI, Math.PI * 1.38);
      g.strokePath();

      g.lineStyle(4, 0xffbe3d, 0.9);
      g.beginPath();
      g.arc(midX, dialY, r - 3, Math.PI * 1.38, Math.PI * 1.72);
      g.strokePath();

      g.lineStyle(4, 0xff5252, 0.95);
      g.beginPath();
      g.arc(midX, dialY, r - 3, Math.PI * 1.72, Math.PI * 2.0);
      g.strokePath();

      // Needle angle based on gauge status
      const needleAngle =
        gauge === 'safe'
          ? Math.PI * 1.18
          : gauge === 'caution'
            ? Math.PI * 1.55
            : Math.PI * 1.88 + Math.sin(this.timeAcc * 22) * 0.06;
      g.lineStyle(2.5, 0xffffff, 1);
      g.lineBetween(midX, dialY, midX + Math.cos(needleAngle) * (r - 5), dialY + Math.sin(needleAngle) * (r - 5));
      g.fillStyle(0x5ce1e6, 1);
      g.fillCircle(midX, dialY, 3.5);
    }

    // 6. Position Active Truck
    const progress = this.screen === 'playing' && wave ? wave.progress : this.demoTruckProgress;
    const isHeavy = this.screen === 'playing' && wave ? wave.isHeavy : false;

    const truckX = -110 + progress * (w + 220);
    // Compute deck Y under truck
    let truckDeckY = deckY;
    if (truckX >= lx && truckX <= rx) {
      const tSpan = (truckX - lx) / Math.max(1, rx - lx);
      truckDeckY = leftEndY + (rightEndY - leftEndY) * tSpan;
    }
    const bob = Math.sin(this.timeAcc * (wave?.boosting ? 26 : 14)) * 1.6;

    this.cargoTruck.setVisible(!isHeavy);
    this.heavyTruck.setVisible(isHeavy);

    const activeTruck = isHeavy ? this.heavyTruck : this.cargoTruck;
    activeTruck.setPosition(truckX, truckDeckY + bob);
    activeTruck.setRotation(truckX >= lx && truckX <= rx ? this.spanTilt * 0.65 : 0);

    // Headlight beam cone
    const headX = truckX + activeTruck.displayWidth * 0.44;
    const headY = truckDeckY - activeTruck.displayHeight * 0.24;
    fx.fillStyle(0xfff4b8, 0.16);
    fx.fillTriangle(headX, headY, headX + 95, headY - 22, headX + 95, headY + 18);

    // Oversized truck flashing amber roof beacon
    if (isHeavy) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeAcc * 16);
      const beaconX = truckX + activeTruck.displayWidth * 0.31;
      const beaconY = truckDeckY - activeTruck.displayHeight * 0.84;
      fx.fillStyle(0xffbe3d, 0.35 + pulse * 0.5);
      fx.fillCircle(beaconX, beaconY, 8 + pulse * 8);
    }

    // 7. Render weld / failure sparks
    for (const p of this.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      fx.fillStyle(p.color, alpha);
      fx.fillCircle(p.x, p.y, p.size * (0.5 + alpha * 0.5));
    }

    // 8. Fullscreen subtle red warning flash on failure
    if (this.redFlashAlpha > 0.01) {
      fx.fillStyle(0xff2a2a, this.redFlashAlpha * 0.22);
      fx.fillRect(0, 0, w, this.viewH);
    }
  }

  private emitState(): void {
    this.bus.emit('stateChanged', this.getSnapshot(), this.getCurrentWave());
  }
}
