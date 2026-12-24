import Phaser from 'phaser';
import {
  getShiftConfig,
  MAYOR_TUTORIALS,
  SENTENCE_BANK,
} from '../data/sentences';
import { GameAudio } from '../systems/audio';
import { HudController } from '../systems/hud';
import { DEFAULT_SAVE, loadRecords, saveRecords } from '../systems/storage';
import {
  GamePhase,
  GameStateSnapshot,
  SaveData,
  SentencePrompt,
  ShiftConfig,
  SkillCategory,
  SkillStat,
} from '../types';

interface LayoutMetrics {
  viewW: number;
  viewH: number;
  bgScale: number;
  bgW: number;
  bgH: number;
  bgLeft: number;
  bgTop: number;
  laneY: [number, number];
  checkpointX: number;
  spawnX: number;
  despawnX: number;
  slotSpacing: number;
  uiScale: number;
}

interface VehicleVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;
  plaqueBg: Phaser.GameObjects.Graphics;
  plaqueText: Phaser.GameObjects.Text;
  wordWidth: number;
}

interface SlotVisual {
  index: number;
  active: boolean;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
  signSprite: Phaser.GameObjects.Sprite;
  hintText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface ConvoyEntity {
  id: number;
  lane: 0 | 1;
  prompt: SentencePrompt;
  leadX: number;
  speed: number;
  baseSpeed: number;
  boosted: boolean;
  status: 'approaching' | 'mayor_wait' | 'jammed' | 'clearing' | 'passed';
  jamTimer: number;
  vehicles: VehicleVisual[];
  slots: SlotVisual[];
  bubbleContainer?: Phaser.GameObjects.Container;
  clearHitZone?: Phaser.GameObjects.Zone;
}

interface AmbientCar {
  sprite: Phaser.GameObjects.Sprite;
  lane: 0 | 1;
  speed: number;
}

const MAX_LIVES = 5;

export class PlazaScene extends Phaser.Scene {
  private audio!: GameAudio;
  private hud!: HudController;
  private records: SaveData = { ...DEFAULT_SAVE };

  private phase: GamePhase = 'title';
  private score = 0;
  private lives = MAX_LIVES;
  private combo = 0;
  private bestCombo = 0;
  private shiftNumber = 1;
  private shiftConfig: ShiftConfig = getShiftConfig(1);
  private convoysClearedInShift = 0;
  private rushHourActive = false;
  private rushWaveTriggered = false;
  private tutorialSpawnedForShift = false;
  private spawnCooldown = 0;
  private nextConvoyId = 1;
  private simTime = 0;
  private paused = false;
  private usedSentenceIds = new Set<string>();
  private skillStats: Record<SkillCategory, SkillStat> = {
    direct_address: { correct: 0, total: 0 },
    series: { correct: 0, total: 0 },
    dates: { correct: 0, total: 0 },
    addresses: { correct: 0, total: 0 },
    intro_clause: { correct: 0, total: 0 },
  };

  private layout!: LayoutMetrics;
  private bgImage!: Phaser.GameObjects.Image;
  private officerSprite!: Phaser.GameObjects.Image;
  private officerState = 'idle';
  private stoplights: Phaser.GameObjects.Sprite[] = [];
  private stoplightGlows: Phaser.GameObjects.Arc[] = [];
  private checkpointLine!: Phaser.GameObjects.Graphics;

  private ambientCars: AmbientCar[] = [];
  private convoys: ConvoyEntity[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private isCoarsePointer = false;

  constructor() {
    super({ key: 'PlazaScene' });
  }

  init(data?: { audio?: GameAudio; hud?: HudController }): void {
    if (data?.audio) this.audio = data.audio;
    if (data?.hud) this.hud = data.hud;
    this.phase = 'title';
    this.paused = false;
    this.convoys = [];
    this.ambientCars = [];
    this.stoplights = [];
    this.stoplightGlows = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;
  }

  preload(): void {
    this.load.image('plaza_bg', 'assets/backgrounds/plaza_bg.png');
    this.load.image('officer', 'assets/sprites/officer.png');
    this.load.image('mayor_car', 'assets/sprites/mayor_car.png');
    this.load.spritesheet('vehicles', 'assets/sprites/vehicles_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('props', 'assets/sprites/props_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    this.computeLayout(this.scale.width, this.scale.height);

    // Background sunlit downtown plaza
    this.bgImage = this.add.image(0, 0, 'plaza_bg').setOrigin(0, 0).setDepth(0);

    // Subtle glowing checkpoint strip right at the crosswalk edge
    this.checkpointLine = this.add.graphics().setDepth(4);

    // Stoplights on upper & lower sidewalks at the crosswalk
    for (let i = 0; i < 2; i++) {
      const light = this.add.sprite(0, 0, 'props', 0).setOrigin(0.5, 0.92).setDepth(15);
      const glow = this.add.circle(0, 0, 14, 0x22c55e, 0).setDepth(16);
      this.stoplights.push(light);
      this.stoplightGlows.push(glow);
    }

    // Punctuation Traffic Officer on the brick traffic island
    this.officerSprite = this.add.image(0, 0, 'officer').setOrigin(0.5, 0.88).setDepth(18);

    this.applyLayout();
    this.spawnAmbientTraffic();

    // Keyboard shortcuts (1-4 for slots on front convoy, Space to boost or clear jam)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.phase !== 'playing' || this.paused) return;
      if (ev.key >= '1' && ev.key <= '5') {
        const idx = parseInt(ev.key, 10) - 1;
        this.toggleFrontSlot(idx);
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        if (this.clearAllJams() === 0) {
          this.boostFrontConvoy();
        }
      }
    });

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    // Load saved lifetime records
    loadRecords().then((rec) => {
      this.records = rec;
      this.hud?.updateTitleBest(rec.highScore, rec.bestShift);
    });

    this.hud?.setPhase('title');
    this.hud?.setMuted(this.audio?.isMuted() ?? false);
  }

  private computeLayout(viewW: number, viewH: number): void {
    const w = Math.max(320, viewW);
    const h = Math.max(240, viewH);
    const bgScale = Math.max(w / 2048, h / 1024);
    const bgW = 2048 * bgScale;
    const bgH = 1024 * bgScale;
    const bgLeft = (w - bgW) / 2;
    const bgTop = (h - bgH) / 2;

    const upperY = Phaser.Math.Clamp(bgTop + 0.425 * bgH, h * 0.30, h * 0.48);
    const lowerY = Phaser.Math.Clamp(bgTop + 0.685 * bgH, h * 0.60, h * 0.78);
    const checkpointX = Phaser.Math.Clamp(bgLeft + 0.275 * bgW, w * 0.17, w * 0.31);
    const slotSpacing = Phaser.Math.Clamp(w * 0.225, 165, 270);
    const uiScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720), 0.62, 1.12);

    this.layout = {
      viewW: w,
      viewH: h,
      bgScale,
      bgW,
      bgH,
      bgLeft,
      bgTop,
      laneY: [upperY, lowerY],
      checkpointX,
      spawnX: w - 40,
      despawnX: -320,
      slotSpacing,
      uiScale,
    };
  }

  private applyLayout(): void {
    const L = this.layout;
    this.bgImage.setPosition(L.bgLeft, L.bgTop).setScale(L.bgScale);

    // Checkpoint yellow-white dashed trigger line right beside the crosswalk
    this.checkpointLine.clear();
    this.checkpointLine.lineStyle(4, 0xffca28, 0.7);
    const lineTop = L.laneY[0] - 52 * L.uiScale;
    const lineBot = L.laneY[1] + 52 * L.uiScale;
    for (let y = lineTop; y < lineBot; y += 18) {
      this.checkpointLine.beginPath();
      this.checkpointLine.moveTo(L.checkpointX, y);
      this.checkpointLine.lineTo(L.checkpointX, Math.min(y + 10, lineBot));
      this.checkpointLine.strokePath();
    }

    // Stoplights at upper & lower crosswalk edges
    const lightScale = 0.46 * L.uiScale;
    const upperLightY = L.laneY[0] - 58 * L.uiScale;
    const lowerLightY = L.laneY[1] + 92 * L.uiScale;
    this.stoplights[0].setPosition(L.checkpointX - 8 * L.uiScale, upperLightY).setScale(lightScale);
    this.stoplights[1].setPosition(L.checkpointX - 8 * L.uiScale, lowerLightY).setScale(lightScale);
    this.stoplightGlows[0].setPosition(this.stoplights[0].x, upperLightY - 46 * L.uiScale);
    this.stoplightGlows[1].setPosition(this.stoplights[1].x, lowerLightY - 46 * L.uiScale);

    // Officer standing proudly on the brick traffic island between the lanes
    const officerX = Phaser.Math.Clamp(L.bgLeft + 0.215 * L.bgW, L.viewW * 0.11, L.checkpointX - 30);
    const officerY = (L.laneY[0] + L.laneY[1]) * 0.5 + 8 * L.uiScale;
    this.officerSprite.setPosition(officerX, officerY).setScale(0.30 * L.uiScale);

    // Reposition active convoys to updated lane heights
    for (const convoy of this.convoys) {
      this.layoutConvoyVisuals(convoy, 0);
    }
  }

  private spawnAmbientTraffic(): void {
    this.clearAmbientTraffic();
    const L = this.layout;
    for (let i = 0; i < 4; i++) {
      const lane = (i % 2) as 0 | 1;
      const frame = i % 4;
      const x = L.viewW * 0.25 + i * (L.viewW * 0.24);
      const sp = this.add
        .sprite(x, L.laneY[lane], 'vehicles', frame)
        .setOrigin(0.5, 0.72)
        .setScale(0.28 * L.uiScale)
        .setDepth(10 + lane);
      this.ambientCars.push({ sprite: sp, lane, speed: 78 + i * 14 });
    }
  }

  private clearAmbientTraffic(): void {
    for (const c of this.ambientCars) {
      c.sprite.destroy();
    }
    this.ambientCars = [];
  }

  // --- PUBLIC GAMEPLAY CONTROLS ---

  public startNewGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playClick();
    this.clearAmbientTraffic();
    this.destroyAllConvoys();

    this.phase = 'playing';
    this.paused = false;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.bestCombo = 0;
    this.shiftNumber = 1;
    this.shiftConfig = getShiftConfig(1);
    this.convoysClearedInShift = 0;
    this.rushHourActive = false;
    this.rushWaveTriggered = false;
    this.tutorialSpawnedForShift = false;
    this.spawnCooldown = 0.25;
    this.usedSentenceIds.clear();
    this.skillStats = {
      direct_address: { correct: 0, total: 0 },
      series: { correct: 0, total: 0 },
      dates: { correct: 0, total: 0 },
      addresses: { correct: 0, total: 0 },
      intro_clause: { correct: 0, total: 0 },
    };

    this.hud.setPhase('playing');
    this.syncHud();
    this.startShift(1);
  }

  private startShift(num: number): void {
    this.shiftNumber = num;
    this.shiftConfig = getShiftConfig(num);
    this.convoysClearedInShift = 0;
    this.rushHourActive = false;
    this.rushWaveTriggered = false;
    this.tutorialSpawnedForShift = false;
    this.spawnCooldown = 0.3;

    this.syncHud();
    this.hud.showToast(`MAYOR'S VISIT · SHIFT ${num}`, 'mayor', 2000);
    this.hud.setTip(
      "MAYOR'S VISIT",
      MAYOR_TUTORIALS[this.shiftConfig.tutorialId]?.mayorTip ??
        'Tap the glowing slot between cars to drop a comma yield sign!',
      'mayor'
    );
  }

  public boostFrontConvoy(): void {
    if (this.phase !== 'playing') return;
    const front = this.getFrontActionableConvoy();
    if (!front || front.status !== 'approaching') return;
    if (!front.boosted) {
      front.boosted = true;
      front.speed = Math.max(front.speed * 2.5, 290);
      this.audio?.playClick();
    }
  }

  public toggleFrontSlot(slotIndex: number): boolean {
    if (this.phase !== 'playing') return false;
    const front = this.getFrontActionableConvoy();
    if (!front) return false;
    const slot = front.slots[slotIndex];
    if (!slot) return false;
    this.toggleSlot(front, slot);
    return true;
  }

  public clearAllJams(): number {
    let cleared = 0;
    for (const c of this.convoys) {
      if (c.status === 'jammed') {
        this.resolveJam(c);
        cleared++;
      }
    }
    return cleared;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.phase,
      score: this.score,
      highScore: Math.max(this.records.highScore, this.score),
      lives: this.lives,
      maxLives: MAX_LIVES,
      combo: this.combo,
      bestCombo: this.bestCombo,
      shift: this.shiftNumber,
      convoysClearedInShift: this.convoysClearedInShift,
      convoysTargetInShift: this.shiftConfig.convoysRequired,
      rushHourActive: this.rushHourActive,
      activeConvoys: this.convoys.length,
      jammedConvoys: this.convoys.filter((c) => c.status === 'jammed').length,
      player: {
        x: Math.round(this.officerSprite?.x ?? 0),
        y: Math.round(this.officerSprite?.y ?? 0),
        state: this.officerState,
      },
    };
  }

  // --- SIMULATION LOOP ---

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.simTime += dt;

    // Gentle idle animation for the Traffic Officer
    if (this.officerSprite) {
      const baseScale = 0.30 * this.layout.uiScale;
      const bob = Math.sin(this.simTime * 3.8) * 0.012;
      this.officerSprite.setScale(baseScale * (1 - bob * 0.5), baseScale * (1 + bob));
    }

    if (this.phase === 'title') {
      this.updateAmbientTraffic(dt);
      return;
    }

    if (this.phase !== 'playing') return;

    // Spawning logic
    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0) {
      this.trySpawnNextConvoy();
    }

    // Update convoys
    for (let i = this.convoys.length - 1; i >= 0; i--) {
      const c = this.convoys[i];
      this.updateConvoy(c, dt);
      if (c.leadX + c.vehicles.length * this.layout.slotSpacing < this.layout.despawnX) {
        this.destroyConvoy(c);
        this.convoys.splice(i, 1);
      }
    }
  }

  private updateAmbientTraffic(dt: number): void {
    const L = this.layout;
    for (const car of this.ambientCars) {
      car.sprite.x -= car.speed * dt;
      car.sprite.y = L.laneY[car.lane] + Math.sin(this.simTime * 8 + car.speed) * 2;
      if (car.sprite.x < -140) {
        car.sprite.x = L.viewW + 140;
      }
    }
  }

  private trySpawnNextConvoy(): void {
    // 1. Mayor's Visit tutorial always opens each shift on Upper Lane when clear
    if (!this.tutorialSpawnedForShift) {
      if (this.convoys.length > 0) return;
      this.tutorialSpawnedForShift = true;
      const tut = MAYOR_TUTORIALS[this.shiftConfig.tutorialId] ?? MAYOR_TUTORIALS.mayor_1;
      this.spawnConvoy(tut, 0);
      this.spawnCooldown = 1.0;
      return;
    }

    // Don't spawn new convoys while Mayor's Visit is still on screen
    if (this.convoys.some((c) => c.prompt.isMayorTutorial && c.status !== 'passed')) {
      return;
    }

    // Trigger Rush Hour Wave halfway through shifts 2+
    if (
      this.shiftConfig.hasRushWave &&
      !this.rushWaveTriggered &&
      this.convoysClearedInShift >= Math.floor(this.shiftConfig.convoysRequired * 0.5)
    ) {
      this.rushWaveTriggered = true;
      this.rushHourActive = true;
      this.audio?.playRush();
      this.hud.showToast('RUSH HOUR WAVE! DOUBLE LANES!', 'rush', 2300);
      this.hud.setTip(
        'RUSH HOUR!',
        'Both lanes are rolling faster! Drop commas before cars reach the crosswalk!',
        'rush'
      );
    }

    const maxConcurrent = this.rushHourActive ? 2 : 1;
    const activeNonPassed = this.convoys.filter((c) => c.status !== 'passed');
    if (activeNonPassed.length >= maxConcurrent) return;

    // Pick a free lane
    const lane0Busy = this.convoys.some((c) => c.lane === 0 && c.status !== 'passed');
    const lane1Busy = this.convoys.some((c) => c.lane === 1 && c.status !== 'passed');

    let lane: 0 | 1 | null = null;
    if (!lane0Busy && !lane1Busy) {
      lane = this.convoysClearedInShift % 2 === 0 ? 0 : 1;
    } else if (!lane0Busy) {
      lane = 0;
    } else if (!lane1Busy) {
      lane = 1;
    }
    if (lane === null) return;

    const prompt = this.pickNextSentence();
    this.spawnConvoy(prompt, lane);
    this.spawnCooldown = this.rushHourActive ? 2.4 : 1.1;

    if (!this.rushHourActive) {
      this.hud.setTip(
        prompt.categoryLabel.toUpperCase(),
        this.isCoarsePointer
          ? 'Tap the road slots between cars to drop comma yield signs!'
          : 'Click road slots (or press 1–2) to place commas. Press Space to boost!',
        'default'
      );
    }
  }

  private pickNextSentence(): SentencePrompt {
    const allowed = this.shiftConfig.allowedCategories;
    const focus = this.shiftConfig.focusCategory;

    // Prefer focus category ~55% of the time, avoiding recent repeats
    const pool = SENTENCE_BANK.filter((s) => allowed.includes(s.category));
    const fresh = pool.filter((s) => !this.usedSentenceIds.has(s.id));
    const source = fresh.length > 0 ? fresh : pool;
    if (fresh.length === 0) {
      this.usedSentenceIds.clear();
    }

    const focusPool = source.filter((s) => s.category === focus);
    const useFocus = focusPool.length > 0 && Math.random() < 0.58;
    const chosenList = useFocus ? focusPool : source;
    const pick = chosenList[Math.floor(Math.random() * chosenList.length)] ?? SENTENCE_BANK[0];
    this.usedSentenceIds.add(pick.id);
    return pick;
  }

  private spawnConvoy(prompt: SentencePrompt, lane: 0 | 1): void {
    const L = this.layout;
    const baseSpeed = prompt.isMayorTutorial
      ? 92
      : (this.shiftConfig.baseSpeed + 14) * (this.rushHourActive ? 1.24 : 1.0);

    const convoy: ConvoyEntity = {
      id: this.nextConvoyId++,
      lane,
      prompt,
      leadX: L.spawnX,
      speed: baseSpeed,
      baseSpeed,
      boosted: false,
      status: 'approaching',
      jamTimer: 0,
      vehicles: [],
      slots: [],
    };

    const depthBase = lane === 0 ? 22 : 36;

    // Create word-vehicles
    prompt.segments.forEach((word, i) => {
      const container = this.add.container(0, 0).setDepth(depthBase + i * 0.1);
      let sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;

      if (prompt.isMayorTutorial && i === 0) {
        sprite = this.add.image(0, 14 * L.uiScale, 'mayor_car').setOrigin(0.5, 0.72);
        sprite.setScale(0.38 * L.uiScale);
      } else {
        const frame = (convoy.id + i) % 4;
        sprite = this.add.sprite(0, 14 * L.uiScale, 'vehicles', frame).setOrigin(0.5, 0.72);
        sprite.setScale(0.29 * L.uiScale);
      }

      const fontSize = Math.round(Phaser.Math.Clamp(18 * L.uiScale, 14, 21));
      const plaqueText = this.add
        .text(0, -50 * L.uiScale, word, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: 'bold',
          color: '#172542',
          align: 'center',
        })
        .setOrigin(0.5);

      const padX = 14 * L.uiScale;
      const padY = 8 * L.uiScale;
      const w = Math.max(76 * L.uiScale, plaqueText.width + padX * 2);
      const h = plaqueText.height + padY * 2;

      const plaqueBg = this.add.graphics();
      const fillCol = prompt.isMayorTutorial ? 0xfef3c7 : 0xfff9ec;
      const strokeCol = prompt.isMayorTutorial ? 0x7c3aed : 0x172542;
      // Drop shadow
      plaqueBg.fillStyle(0x172542, 0.32);
      plaqueBg.fillRoundedRect(-w / 2 + 2, -50 * L.uiScale - h / 2 + 4, w, h, 10);
      // Main plaque
      plaqueBg.fillStyle(fillCol, 1);
      plaqueBg.lineStyle(3, strokeCol, 1);
      plaqueBg.fillRoundedRect(-w / 2, -50 * L.uiScale - h / 2, w, h, 10);
      plaqueBg.strokeRoundedRect(-w / 2, -50 * L.uiScale - h / 2, w, h, 10);
      // Small pointer triangle down toward roof
      plaqueBg.fillStyle(fillCol, 1);
      plaqueBg.fillTriangle(-6, -50 * L.uiScale + h / 2 - 1, 6, -50 * L.uiScale + h / 2 - 1, 0, -50 * L.uiScale + h / 2 + 7);

      container.add([sprite, plaqueBg, plaqueText]);
      convoy.vehicles.push({ container, sprite, plaqueBg, plaqueText, wordWidth: w });
    });

    // Create interactive Comma Yield Slots between every pair of adjacent vehicles
    for (let i = 0; i < prompt.segments.length - 1; i++) {
      const container = this.add.container(0, 0).setDepth(depthBase + 4);
      const ring = this.add.graphics();
      const signSprite = this.add
        .sprite(0, -6 * L.uiScale, 'props', 1)
        .setOrigin(0.5, 0.62)
        .setScale(0.34 * L.uiScale)
        .setVisible(false);

      const isNeededInTut = prompt.isMayorTutorial && prompt.commaSlots.includes(i);
      const hintLabel = isNeededInTut
        ? ','
        : this.isCoarsePointer
          ? ','
          : `${i + 1}`;
      const hintText = this.add
        .text(0, isNeededInTut ? -3 * L.uiScale : 0, hintLabel, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${Math.round((isNeededInTut ? 28 : 18) * L.uiScale)}px`,
          color: isNeededInTut ? '#ffffff' : '#fef08a',
          stroke: '#172542',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const hitSize = Math.max(58, Math.round(66 * L.uiScale));
      const hitZone = this.add
        .zone(0, 0, hitSize, hitSize)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      container.add([ring, signSprite, hintText, hitZone]);

      const slotObj: SlotVisual = {
        index: i,
        active: false,
        container,
        ring,
        signSprite,
        hintText,
        hitZone,
      };
      this.redrawSlotRing(slotObj, convoy);

      hitZone.on('pointerdown', () => {
        if (this.phase !== 'playing' || this.paused) return;
        if (convoy.status === 'jammed') {
          this.resolveJam(convoy);
          return;
        }
        if (convoy.status === 'approaching' || convoy.status === 'mayor_wait') {
          this.toggleSlot(convoy, slotObj);
        }
      });

      convoy.slots.push(slotObj);
    }

    this.layoutConvoyVisuals(convoy, 0);
    this.convoys.push(convoy);
  }

  private redrawSlotRing(slot: SlotVisual, convoy: ConvoyEntity, state: 'normal' | 'error' | 'good' = 'normal'): void {
    const r = Math.round(25 * this.layout.uiScale);
    slot.ring.clear();

    const isTutTarget =
      convoy.prompt.isMayorTutorial && convoy.prompt.commaSlots.includes(slot.index) && !slot.active;

    if (state === 'error') {
      slot.ring.fillStyle(0xff595e, 0.85);
      slot.ring.lineStyle(3.5, 0xffffff, 1);
      slot.ring.fillCircle(0, 0, r);
      slot.ring.strokeCircle(0, 0, r);
      return;
    }
    if (state === 'good') {
      slot.ring.fillStyle(0x22c55e, 0.85);
      slot.ring.lineStyle(3.5, 0xffffff, 1);
      slot.ring.fillCircle(0, 0, r);
      slot.ring.strokeCircle(0, 0, r);
      return;
    }

    if (slot.active) {
      slot.ring.fillStyle(0x172542, 0.45);
      slot.ring.fillEllipse(0, 14 * this.layout.uiScale, r * 1.7, r * 0.65);
    } else if (isTutTarget) {
      slot.ring.fillStyle(0x22c55e, 0.88);
      slot.ring.lineStyle(4, 0xffffff, 1);
      slot.ring.fillCircle(0, 0, r + 3);
      slot.ring.strokeCircle(0, 0, r + 3);
    } else {
      slot.ring.fillStyle(0x172542, 0.65);
      slot.ring.lineStyle(3, 0xffca28, 0.95);
      slot.ring.fillCircle(0, 0, r);
      slot.ring.strokeCircle(0, 0, r);
    }
  }

  private toggleSlot(convoy: ConvoyEntity, slot: SlotVisual): void {
    slot.active = !slot.active;
    slot.signSprite.setVisible(slot.active);
    slot.hintText.setVisible(!slot.active);
    this.redrawSlotRing(slot, convoy);

    if (slot.active) {
      this.audio?.playCommaOn();
      slot.signSprite.setScale(0.08 * this.layout.uiScale);
      this.tweens.add({
        targets: slot.signSprite,
        scale: 0.30 * this.layout.uiScale,
        duration: 160,
        ease: 'Back.Out',
      });
    } else {
      this.audio?.playCommaOff();
    }

    // If Mayor was gently waiting at the crosswalk, check if player just completed it!
    if (convoy.status === 'mayor_wait' && this.isConvoyCorrect(convoy)) {
      this.handleConvoySuccess(convoy);
    }
  }

  private updateConvoy(convoy: ConvoyEntity, dt: number): void {
    const L = this.layout;

    if (convoy.status === 'approaching') {
      convoy.leadX -= convoy.speed * dt;
      if (convoy.leadX <= L.checkpointX) {
        convoy.leadX = L.checkpointX;
        this.evaluateConvoyAtCheckpoint(convoy);
      }
    } else if (convoy.status === 'mayor_wait') {
      // Gently wait at crosswalk until player drops the comma(s)
      convoy.leadX = L.checkpointX;
    } else if (convoy.status === 'jammed') {
      convoy.jamTimer += dt;
      // Auto-clear after 7.5s so the lane never permanently softlocks
      if (convoy.jamTimer >= 7.5) {
        this.resolveJam(convoy);
      }
    } else if (convoy.status === 'clearing' || convoy.status === 'passed') {
      convoy.leadX -= convoy.speed * dt;
    }

    this.layoutConvoyVisuals(convoy, this.simTime);
  }

  private layoutConvoyVisuals(convoy: ConvoyEntity, t: number): void {
    const L = this.layout;
    const laneY = L.laneY[convoy.lane];
    const spacing = convoy.status === 'jammed' ? L.slotSpacing * 0.84 : L.slotSpacing;

    convoy.vehicles.forEach((v, i) => {
      const vx = convoy.leadX + i * spacing;
      const bounce =
        convoy.status === 'jammed'
          ? Math.sin(t * 28 + i * 2) * 1.6
          : convoy.status === 'mayor_wait'
            ? Math.sin(t * 4 + i) * 1.2
            : Math.sin(t * 10 + i * 1.4) * 2.2;
      v.container.setPosition(vx, laneY + bounce);
      v.sprite.setRotation(convoy.status === 'jammed' ? (i % 2 === 0 ? -0.06 : 0.06) : 0);
    });

    convoy.slots.forEach((s, i) => {
      const midX = convoy.leadX + (i + 0.5) * spacing;
      const pulse =
        convoy.prompt.isMayorTutorial && convoy.prompt.commaSlots.includes(i) && !s.active
          ? 1 + Math.sin(t * 7) * 0.1
          : 1;
      s.container.setPosition(midX, laneY + 2 * L.uiScale);
      s.container.setScale(pulse);
    });

    if (convoy.bubbleContainer) {
      const bx = Phaser.Math.Clamp(
        convoy.leadX + spacing * 0.6,
        Math.min(L.viewW * 0.5, 210 * L.uiScale),
        L.viewW - 210 * L.uiScale
      );
      const by = Math.max(96 * L.uiScale, laneY - 122 * L.uiScale);
      convoy.bubbleContainer.setPosition(bx, by);
    }
  }

  private isConvoyCorrect(convoy: ConvoyEntity): boolean {
    const expected = new Set(convoy.prompt.commaSlots);
    for (const s of convoy.slots) {
      if (expected.has(s.index) !== s.active) {
        return false;
      }
    }
    return true;
  }

  private evaluateConvoyAtCheckpoint(convoy: ConvoyEntity): void {
    const correct = this.isConvoyCorrect(convoy);

    // Mayor's Visit tutorial is gentle: pauses at crosswalk until correct!
    if (convoy.prompt.isMayorTutorial && !correct) {
      convoy.status = 'mayor_wait';
      this.flashStoplight(convoy.lane, 0xffca28);
      this.hud.setTip(
        "MAYOR'S VISIT",
        convoy.prompt.mayorTip ?? 'Tap the green glowing slot to drop the comma!',
        'mayor'
      );
      return;
    }

    // Track grammar category accuracy
    const stat = this.skillStats[convoy.prompt.category];
    stat.total += 1;

    if (correct) {
      stat.correct += 1;
      this.handleConvoySuccess(convoy);
    } else {
      this.handleConvoyJam(convoy);
    }
  }

  private handleConvoySuccess(convoy: ConvoyEntity): void {
    convoy.status = 'passed';
    convoy.speed = Math.max(convoy.baseSpeed * 3.4, 340);

    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const speedBonus = convoy.boosted ? 50 : 0;
    const points = 100 * Math.min(this.combo, 5) + speedBonus;
    this.score += points;
    this.convoysClearedInShift += 1;

    this.audio?.playSuccess(this.combo);
    this.flashStoplight(convoy.lane, 0x22c55e);
    this.officerCelebrate();

    // Mark active comma slots green
    for (const s of convoy.slots) {
      if (s.active) this.redrawSlotRing(s, convoy, 'good');
    }

    // Floating happy comic bubble + score popup
    this.spawnFloatingBubble(
      convoy.leadX + 70,
      this.layout.laneY[convoy.lane] - 96 * this.layout.uiScale,
      `${convoy.prompt.successBubble}  +${points}`,
      0x22c55e
    );

    // Check high score persistence
    if (this.score > this.records.highScore || this.bestCombo > this.records.bestStreak) {
      this.records.highScore = Math.max(this.records.highScore, this.score);
      this.records.bestStreak = Math.max(this.records.bestStreak, this.bestCombo);
      this.records.bestShift = Math.max(this.records.bestShift, this.shiftNumber);
      this.records.totalCleared += 1;
      saveRecords(this.records);
    }

    this.syncHud();

    // Check Shift completion
    if (this.convoysClearedInShift >= this.shiftConfig.convoysRequired) {
      this.hud.showToast(`SHIFT ${this.shiftNumber} COMPLETE! +250`, 'success', 2000);
      this.score += 250;
      this.lives = Math.min(MAX_LIVES, this.lives + 1);
      this.startShift(this.shiftNumber + 1);
    }
  }

  private handleConvoyJam(convoy: ConvoyEntity): void {
    convoy.status = 'jammed';
    convoy.speed = 0;
    convoy.jamTimer = 0;
    this.combo = 0;
    this.lives = Math.max(0, this.lives - 1);

    this.audio?.playJam();
    this.flashStoplight(convoy.lane, 0xff595e);
    this.cameras.main.shake(220, 0.007);
    this.officerState = 'surprised';
    this.time.delayedCall(600, () => {
      this.officerState = 'idle';
    });

    // Highlight wrong/missing slots in coral red
    const expected = new Set(convoy.prompt.commaSlots);
    for (const s of convoy.slots) {
      if (expected.has(s.index) !== s.active) {
        this.redrawSlotRing(s, convoy, 'error');
      }
    }

    // Build animated comic misunderstanding bubble
    this.createComicMisunderstandingBubble(convoy);
    this.syncHud();

    if (this.lives <= 0) {
      this.time.delayedCall(1200, () => {
        if (this.phase === 'playing' && this.lives <= 0) {
          this.triggerGameOver();
        }
      });
    }
  }

  private createComicMisunderstandingBubble(convoy: ConvoyEntity): void {
    const L = this.layout;
    const mix = convoy.prompt.comicMixup;
    const c = this.add.container(0, 0).setDepth(60);

    const bw = Math.round(Phaser.Math.Clamp(390 * L.uiScale, 285, 420));
    const bh = Math.round(Phaser.Math.Clamp(118 * L.uiScale, 98, 126));

    const bg = this.add.graphics();
    // Shadow
    bg.fillStyle(0x172542, 0.4);
    bg.fillRoundedRect(-bw / 2 + 4, -bh / 2 + 5, bw, bh, 18);
    // Main comic card
    bg.fillStyle(0xfff9ec, 1);
    bg.lineStyle(4, 0xff595e, 1);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    // Pointer tail
    bg.fillStyle(0xfff9ec, 1);
    bg.fillTriangle(-12, bh / 2 - 2, 12, bh / 2 - 2, 0, bh / 2 + 12);
    c.add(bg);

    // Left comic visual: Surprised Grandma sprite or expressive badge
    const iconX = -bw / 2 + 42 * L.uiScale;
    if (mix.useGrandmaIcon) {
      const grandma = this.add
        .sprite(iconX, -4 * L.uiScale, 'props', 2)
        .setScale(0.28 * L.uiScale);
      c.add(grandma);
    } else {
      const badge = this.add.circle(iconX, -4 * L.uiScale, 26 * L.uiScale, 0xfee2e2);
      badge.setStrokeStyle(3, 0xff595e);
      const em = this.add
        .text(iconX, -4 * L.uiScale, mix.emoji, {
          fontSize: `${Math.round(28 * L.uiScale)}px`,
        })
        .setOrigin(0.5);
      c.add([badge, em]);
    }

    const textX = -bw / 2 + 82 * L.uiScale;
    const wrapW = bw - 96 * L.uiScale;

    const headTxt = this.add.text(textX, -bh / 2 + 10 * L.uiScale, mix.headline, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: `${Math.round(18 * L.uiScale)}px`,
      color: '#dc2626',
      wordWrap: { width: wrapW },
    });

    const capTxt = this.add.text(textX, -bh / 2 + 34 * L.uiScale, mix.ruleTip, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: `${Math.round(13 * L.uiScale)}px`,
      fontStyle: 'bold',
      color: '#1e293b',
      wordWrap: { width: wrapW },
    });

    // Tap to clear CTA pill at bottom right of bubble
    const ctaTxt = this.add
      .text(0, bh / 2 - 18 * L.uiScale, 'TAP HERE TO CLEAR JAM & FIX COMMAS!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${Math.round(13 * L.uiScale)}px`,
        color: '#ffffff',
        backgroundColor: '#ff595e',
        padding: { left: 10, right: 10, top: 3, bottom: 3 },
      })
      .setOrigin(0.5);

    const hit = this.add
      .zone(0, 0, bw + 20, bh + 20)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      if (convoy.status === 'jammed') {
        this.resolveJam(convoy);
      }
    });

    c.add([headTxt, capTxt, ctaTxt, hit]);
    c.setScale(0.3);
    this.tweens.add({
      targets: c,
      scale: 1,
      duration: 210,
      ease: 'Back.Out',
    });

    convoy.bubbleContainer = c;
    convoy.clearHitZone = hit;
  }

  private resolveJam(convoy: ConvoyEntity): void {
    if (convoy.status !== 'jammed') return;
    convoy.status = 'clearing';
    convoy.speed = 290;

    // Snap correct commas into place so player sees the exact right answer!
    const expected = new Set(convoy.prompt.commaSlots);
    for (const s of convoy.slots) {
      s.active = expected.has(s.index);
      s.signSprite.setVisible(s.active);
      s.hintText.setVisible(false);
      this.redrawSlotRing(s, convoy, s.active ? 'good' : 'normal');
    }

    if (convoy.bubbleContainer) {
      convoy.bubbleContainer.destroy();
      convoy.bubbleContainer = undefined;
    }

    this.audio?.playClear();
    this.flashStoplight(convoy.lane, 0x22c55e);
  }

  private triggerGameOver(): void {
    this.phase = 'gameover';
    this.records.highScore = Math.max(this.records.highScore, this.score);
    this.records.bestStreak = Math.max(this.records.bestStreak, this.bestCombo);
    this.records.bestShift = Math.max(this.records.bestShift, this.shiftNumber);
    saveRecords(this.records);

    this.hud.showGameOver({
      score: this.score,
      highScore: this.records.highScore,
      bestCombo: this.bestCombo,
      stats: this.skillStats,
    });
  }

  private spawnFloatingBubble(x: number, y: number, text: string, color: number): void {
    const L = this.layout;
    const clampedX = Phaser.Math.Clamp(x, 120, L.viewW - 140);
    const clampedY = Phaser.Math.Clamp(y, 82, L.viewH - 90);
    const label = this.add
      .text(clampedX, clampedY, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${Math.round(19 * L.uiScale)}px`,
        color: '#ffffff',
        backgroundColor: `#${color.toString(16).padStart(6, '0')}`,
        stroke: '#172542',
        strokeThickness: 4,
        padding: { left: 12, right: 12, top: 5, bottom: 5 },
      })
      .setOrigin(0.5)
      .setDepth(65);

    this.tweens.add({
      targets: label,
      y: clampedY - 46 * L.uiScale,
      alpha: 0,
      duration: 1050,
      ease: 'Cubic.Out',
      onComplete: () => label.destroy(),
    });
  }

  private flashStoplight(lane: 0 | 1, color: number): void {
    const glow = this.stoplightGlows[lane];
    if (!glow) return;
    glow.setFillStyle(color, 0.9);
    glow.setScale(1.3);
    this.tweens.add({
      targets: glow,
      alpha: 0,
      scale: 0.7,
      duration: 650,
      ease: 'Quad.Out',
      onStart: () => glow.setAlpha(0.9),
    });
  }

  private officerCelebrate(): void {
    this.officerState = 'cheer';
    const startY = this.officerSprite.y;
    this.tweens.add({
      targets: this.officerSprite,
      y: startY - 12 * this.layout.uiScale,
      duration: 140,
      yoyo: true,
      ease: 'Quad.Out',
      onComplete: () => {
        this.officerState = 'idle';
      },
    });
  }

  private getFrontActionableConvoy(): ConvoyEntity | undefined {
    const candidates = this.convoys.filter(
      (c) => c.status === 'approaching' || c.status === 'mayor_wait'
    );
    candidates.sort((a, b) => a.leadX - b.leadX);
    return candidates[0];
  }

  private destroyConvoy(convoy: ConvoyEntity): void {
    for (const v of convoy.vehicles) v.container.destroy();
    for (const s of convoy.slots) s.container.destroy();
    if (convoy.bubbleContainer) convoy.bubbleContainer.destroy();
  }

  private destroyAllConvoys(): void {
    for (const c of this.convoys) {
      this.destroyConvoy(c);
    }
    this.convoys = [];
  }

  private syncHud(): void {
    this.hud.updateHud({
      score: this.score,
      combo: this.combo,
      lives: this.lives,
      maxLives: MAX_LIVES,
      shiftTitle: this.shiftConfig.title,
      cleared: this.convoysClearedInShift,
      target: this.shiftConfig.convoysRequired,
    });
  }
}
