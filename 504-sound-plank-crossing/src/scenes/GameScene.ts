import Phaser from 'phaser';
import {
  LEVELS,
  SOUNDS,
  TRAY_CENTER_Y,
  TRAY_TOP_Y,
  WORD_BANK,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/phonics';
import { generatePlankTextures, generateWordIconTextures } from '../art/wordIcons';
import { SoundSystem } from '../audio/soundSystem';
import { HudController } from '../ui/hudController';
import {
  BridgeGapDef,
  DiscoveryDef,
  GameStateSnapshot,
  LevelConfig,
  SaveData,
  ScreenState,
  SoundCode,
  Waypoint,
  WordPrompt,
} from '../types';

interface GapRuntime {
  def: BridgeGapDef;
  word: WordPrompt;
  fixed: boolean;
  placedSound: SoundCode | null;
  hitZone: Phaser.GameObjects.Zone;
  abutmentGfx: Phaser.GameObjects.Graphics;
  snapRing: Phaser.GameObjects.Arc;
  placedSprite?: Phaser.GameObjects.Container;
  signContainer: Phaser.GameObjects.Container;
  signWordText: Phaser.GameObjects.Text;
  signBadgeBg: Phaser.GameObjects.Graphics;
  cartDist: number; // distance along cartPath where this gap sits
}

interface PlankTileRuntime {
  id: string;
  sound: SoundCode;
  sprite: Phaser.GameObjects.Image;
  selectRing: Phaser.GameObjects.Rectangle;
  baseX: number;
  baseY: number;
  bobPhase: number;
  dragging: boolean;
  placed: boolean;
  returning: boolean;
}

interface DiscoveryRuntime {
  def: DiscoveryDef;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  collected: boolean;
}

interface PathSampler {
  points: Waypoint[];
  cumDist: number[];
  totalLength: number;
}

function buildPathSampler(points: Waypoint[]): PathSampler {
  const cumDist: number[] = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    total += Math.hypot(dx, dy);
    cumDist.push(total);
  }
  return { points, cumDist, totalLength: Math.max(1, total) };
}

function samplePath(sampler: PathSampler, dist: number): { x: number; y: number; angle: number } {
  const clamped = Phaser.Math.Clamp(dist, 0, sampler.totalLength);
  for (let i = 1; i < sampler.points.length; i++) {
    if (clamped <= sampler.cumDist[i] || i === sampler.points.length - 1) {
      const segStart = sampler.cumDist[i - 1];
      const segLen = Math.max(0.0001, sampler.cumDist[i] - segStart);
      const t = Phaser.Math.Clamp((clamped - segStart) / segLen, 0, 1);
      const p0 = sampler.points[i - 1];
      const p1 = sampler.points[i];
      return {
        x: Phaser.Math.Linear(p0.x, p1.x, t),
        y: Phaser.Math.Linear(p0.y, p1.y, t),
        angle: Math.atan2(p1.y - p0.y, p1.x - p0.x),
      };
    }
  }
  const last = sampler.points[sampler.points.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}

export class GameScene extends Phaser.Scene {
  private soundSys!: SoundSystem;
  private hud!: HudController;
  private saveData: SaveData = { bestScore: 0, starsByLevel: LEVELS.map(() => 0), unlockedLevel: 0 };
  private onSaveCallback?: (data: SaveData) => void;

  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private level!: LevelConfig;
  private paused = false;

  private score = 0;
  private lives = 3;
  private mistakes = 0;
  private starsEarned = 0;
  private elapsedTime = 0;

  // World layers
  private meadowTile!: Phaser.GameObjects.TileSprite;
  private terrainLayer!: Phaser.GameObjects.Container;
  private rippleGfx!: Phaser.GameObjects.Graphics;
  private entityLayer!: Phaser.GameObjects.Container;
  private plankLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;

  // Entities
  private gaps: GapRuntime[] = [];
  private planks: PlankTileRuntime[] = [];
  private discoveries: DiscoveryRuntime[] = [];
  private selectedPlank: PlankTileRuntime | null = null;

  private cartSprite!: Phaser.GameObjects.Image;
  private rivalSprite!: Phaser.GameObjects.Image;
  private carpenterSprite!: Phaser.GameObjects.Image;

  private cartSampler!: PathSampler;
  private rivalSampler!: PathSampler;
  private cartDist = 0;
  private rivalDist = 0;
  private cartBumpCooldown = 0;
  private rivalFinished = false;
  private cartFinished = false;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  configure(opts: {
    soundSys: SoundSystem;
    hud: HudController;
    saveData: SaveData;
    onSave: (data: SaveData) => void;
  }): void {
    this.soundSys = opts.soundSys;
    this.hud = opts.hud;
    this.saveData = opts.saveData;
    this.onSaveCallback = opts.onSave;
  }

  preload(): void {
    this.load.image('meadow_grass', 'assets/backgrounds/meadow_grass.png');
    this.load.image('delivery_cart', 'assets/sprites/delivery_cart.png');
    this.load.image('rival_courier', 'assets/sprites/rival_courier.png');
    this.load.image('carpenter', 'assets/sprites/carpenter.png');
    this.load.image('tree_canopy', 'assets/sprites/tree_canopy.png');
    this.load.image('discovery_token', 'assets/sprites/discovery_token.png');
  }

  create(): void {
    generatePlankTextures(this);
    generateWordIconTextures(this);

    // Oversized meadow background so any viewport aspect ratio sees lush sunlit grass, never black bars
    this.meadowTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 2600, 1800, 'meadow_grass');
    this.meadowTile.setTileScale(0.45, 0.45);
    this.meadowTile.setDepth(0);

    this.terrainLayer = this.add.container(0, 0).setDepth(10);
    this.rippleGfx = this.add.graphics().setDepth(15);
    this.entityLayer = this.add.container(0, 0).setDepth(20);
    this.plankLayer = this.add.container(0, 0).setDepth(30);
    this.fxLayer = this.add.container(0, 0).setDepth(40);

    this.setupKeyboardControls();
    this.loadLevel(0, 'title');

    this.layoutCamera();
    this.resizeHandler = () => this.layoutCamera();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    // Global pointer unlock for iOS / browser audio autoplay policy
    this.input.once('pointerdown', () => {
      this.soundSys.unlockAndStartBgm();
    });
  }

  private layoutCamera(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = Math.max(1, this.scale.width);
    const vh = Math.max(1, this.scale.height);
    const zoom = Math.min(vw / WORLD_WIDTH, vh / WORLD_HEIGHT);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
  }

  private setupKeyboardControls(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (ev.key === 'm' || ev.key === 'M') {
        this.toggleMute();
        return;
      }
      if (this.screen !== 'playing') {
        if ((ev.key === 'Enter' || ev.key === ' ') && this.screen === 'title') {
          this.startGame();
        }
        return;
      }
      if (ev.key === 'h' || ev.key === 'H') {
        this.speakNextOpenWord();
        return;
      }
      const num = parseInt(ev.key, 10);
      if (num >= 1 && num <= 9) {
        const available = this.planks.filter((p) => !p.placed);
        if (available[num - 1]) {
          this.selectPlank(available[num - 1]);
        }
        return;
      }
      if ((ev.key === 'Enter' || ev.key === ' ') && this.selectedPlank) {
        const nextGap = this.gaps.find((g) => !g.fixed);
        if (nextGap) {
          this.attemptSnap(this.selectedPlank, nextGap);
        }
      }
    });
  }

  // ===== Public API for HUD & window.game =====

  startGame(): void {
    this.soundSys.unlockAndStartBgm();
    this.soundSys.playUiClick();
    this.score = 0;
    this.loadLevel(0, 'playing');
  }

  startLevel(index: number): void {
    this.soundSys.unlockAndStartBgm();
    this.soundSys.playUiClick();
    const clamped = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    this.loadLevel(clamped, 'playing');
  }

  nextLevel(): void {
    this.soundSys.playUiClick();
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadLevel(this.levelIndex + 1, 'playing');
    } else {
      this.screen = 'victory';
      const totalStars = this.saveData.starsByLevel.reduce((a, b) => a + b, 0);
      this.hud.showVictory(this.score, totalStars, LEVELS.length * 3);
      this.soundSys.playLevelFanfare();
    }
  }

  replayLevel(): void {
    this.soundSys.playUiClick();
    this.loadLevel(this.levelIndex, 'playing');
  }

  toggleMute(): void {
    this.soundSys.toggleMute();
    this.syncHud();
  }

  speakNextOpenWord(): void {
    const nextGap = this.gaps.find((g) => !g.fixed);
    if (!nextGap) return;
    this.soundSys.playUiClick();
    this.soundSys.speak(nextGap.word.word);
    const sInfo = SOUNDS[nextGap.word.onset];
    this.hud.showToast(
      `Listen: "${nextGap.word.word}"`,
      `Starts with ${sInfo.category === 'digraph' ? '1 fused digraph sound' : '2 twin blend sounds'}!`,
      'info',
      2200
    );
  }

  pauseSim(): void {
    this.paused = true;
  }

  resumeSim(): void {
    this.paused = false;
  }

  /** Deterministic simulation stepping for pf-playtest */
  sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  /** Programmatic tile placement helper for deterministic testing */
  placeTileBySound(gapIndex: number, sound: SoundCode): boolean {
    if (this.screen !== 'playing') return false;
    const gap = this.gaps[gapIndex];
    if (!gap || gap.fixed) return false;
    const plank = this.planks.find((p) => !p.placed && p.sound === sound);
    if (!plank) return false;
    return this.attemptSnap(plank, gap);
  }

  collectDiscoveryByIndex(index: number): boolean {
    const disc = this.discoveries[index];
    if (!disc || disc.collected) return false;
    this.collectDiscovery(disc);
    return true;
  }

  getStateSnapshot(): GameStateSnapshot {
    const totalStars = this.saveData.starsByLevel.reduce((a, b) => a + b, 0);
    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelName: this.level ? this.level.name : '',
      score: this.score,
      lives: this.lives,
      starsEarned: this.starsEarned,
      totalStars,
      gapsFixed: this.gaps.filter((g) => g.fixed).length,
      gapsTotal: this.gaps.length,
      discoveriesFound: this.discoveries.filter((d) => d.collected).length,
      discoveriesTotal: this.discoveries.length,
      mistakes: this.mistakes,
      muted: this.soundSys ? this.soundSys.isMuted() : false,
      player: {
        x: Math.round(this.cartSprite ? this.cartSprite.x : 0),
        y: Math.round(this.cartSprite ? this.cartSprite.y : 0),
        cartProgress: this.cartSampler ? Number((this.cartDist / this.cartSampler.totalLength).toFixed(3)) : 0,
        rivalProgress: this.rivalSampler ? Number((this.rivalDist / this.rivalSampler.totalLength).toFixed(3)) : 0,
      },
    };
  }

  // ===== Level Construction =====

  private clearLevelObjects(): void {
    this.terrainLayer.removeAll(true);
    this.entityLayer.removeAll(true);
    this.plankLayer.removeAll(true);
    this.fxLayer.removeAll(true);
    for (const p of this.planks) {
      p.sprite.destroy();
      p.selectRing.destroy();
    }
    this.rippleGfx.clear();
    this.gaps = [];
    this.planks = [];
    this.discoveries = [];
    this.selectedPlank = null;
  }

  private loadLevel(index: number, targetScreen: ScreenState): void {
    this.clearLevelObjects();
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.screen = targetScreen;
    this.lives = 3;
    this.mistakes = 0;
    this.starsEarned = 0;
    this.cartDist = 0;
    this.rivalDist = 0;
    this.cartBumpCooldown = 0;
    this.rivalFinished = false;
    this.cartFinished = false;

    this.cartSampler = buildPathSampler(this.level.cartPath);
    this.rivalSampler = buildPathSampler(this.level.rivalPath);

    this.drawTerrainAndRivers();
    this.buildBridgeGaps();
    this.buildDiscoveries();
    this.buildTrees();
    this.buildActors();
    this.buildFloatingPlanks();

    this.hud.setScreen(this.screen);
    this.syncHud();

    if (this.screen === 'playing') {
      this.hud.showToast(
        `River ${this.level.id}: ${this.level.name}`,
        this.level.subtitle,
        'info',
        2600
      );
    }
  }

  private drawTerrainAndRivers(): void {
    const g = this.add.graphics();
    this.terrainLayer.add(g);

    // 1. Draw Rival Courier upper trail (ochre-sand express lane)
    this.strokePath(g, this.level.rivalPath, 34, 0x8f6639, 0.9);
    this.strokePath(g, this.level.rivalPath, 24, 0xe8c790, 1);

    // 2. Draw Delivery Cart main countryside road
    this.strokePath(g, this.level.cartPath, 54, 0x7d572e, 0.95);
    this.strokePath(g, this.level.cartPath, 42, 0xe6c387, 1);
    // Subtle road center dash
    g.lineStyle(2.5, 0xc79d5f, 0.7);
    for (let i = 1; i < this.level.cartPath.length; i++) {
      const a = this.level.cartPath[i - 1];
      const b = this.level.cartPath[i];
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.strokePath();
    }

    // 3. Draw scenic curving rivers ON TOP of roads (creating natural broken river crossings!)
    for (const river of this.level.rivers) {
      const curve = new Phaser.Curves.Spline(river.points.map((p) => new Phaser.Math.Vector2(p.x, p.y)));
      const sampled = curve.getPoints(36);
      // Warm sandy bank
      this.strokePath(g, sampled, river.width + 24, 0xd8be82, 1);
      // Deep bank edge
      this.strokePath(g, sampled, river.width + 6, 0x2279a8, 1);
      // Sparkling cerulean water
      this.strokePath(g, sampled, river.width, 0x38aee0, 1);
      // Sunlit center shimmer
      this.strokePath(g, sampled, Math.max(16, river.width - 28), 0x62cbf5, 0.65);
    }

    // 4. Draw small intact timber footbridges along the Rival Courier's upper trail so the rival races cleanly!
    for (const river of this.level.rivers) {
      const topX = river.points[0].x;
      const rivalY = this.level.rivalPath[1]?.y ?? 132;
      g.fillStyle(0xa86932, 1);
      g.fillRoundedRect(topX - 44, rivalY - 17, 88, 34, 6);
      g.lineStyle(3, 0x5c3416, 1);
      g.strokeRoundedRect(topX - 44, rivalY - 17, 88, 34, 6);
      // Plank slats
      g.lineStyle(2, 0x6b3e1b, 0.7);
      for (let px = topX - 30; px <= topX + 30; px += 15) {
        g.beginPath();
        g.moveTo(px, rivalY - 15);
        g.lineTo(px, rivalY + 15);
        g.strokePath();
      }
    }

    // 5. Start Village Banner & Finish Checkered Arch
    const startPt = this.level.cartPath[0];
    const endPt = this.level.cartPath[this.level.cartPath.length - 1];

    // Start wooden signposts
    g.fillStyle(0x7c4a21, 1);
    g.fillCircle(startPt.x - 16, startPt.y - 30, 8);
    g.fillCircle(startPt.x - 16, startPt.y + 30, 8);

    // Finish Checkered Strip
    const fx = endPt.x - 10;
    const fy = endPt.y;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        g.fillStyle((row + col) % 2 === 0 ? 0xffffff : 0x3b2412, 1);
        g.fillRect(fx + col * 10, fy - 24 + row * 12, 10, 12);
      }
    }
    const finishLabel = this.add.text(endPt.x - 12, endPt.y - 44, 'FINISH', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#fff8e7',
      stroke: '#4a2c17',
      strokeThickness: 5,
    }).setOrigin(0.5);
    this.terrainLayer.add(finishLabel);

    // 6. Floating River Plank Tray at the bottom (y: 562..720)
    // Top wooden embankment rail
    g.fillStyle(0xd8be82, 1);
    g.fillRect(0, TRAY_TOP_Y - 12, WORLD_WIDTH, 16);
    g.fillStyle(0x2279a8, 1);
    g.fillRect(0, TRAY_TOP_Y, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y);
    g.fillStyle(0x36a7db, 1);
    g.fillRect(0, TRAY_TOP_Y + 6, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y - 10);
    g.fillStyle(0x5ac4f0, 0.5);
    g.fillRect(0, TRAY_TOP_Y + 26, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y - 52);

    // Subtle timber rail separating valley from plank drift channel
    g.fillStyle(0x8c5628, 1);
    g.fillRect(0, TRAY_TOP_Y - 8, WORLD_WIDTH, 10);
    g.lineStyle(2, 0x4a2c17, 1);
    g.strokeRect(0, TRAY_TOP_Y - 8, WORLD_WIDTH, 10);

    // Tray caption plate
    const trayTag = this.add.text(18, TRAY_TOP_Y + 10, 'RIVER PLANK DRIFT  →  Drag or tap a plank to repair a bridge!', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ffffff',
      stroke: '#165273',
      strokeThickness: 4,
    }).setOrigin(0, 0);
    this.terrainLayer.add(trayTag);
  }

  private strokePath(
    g: Phaser.GameObjects.Graphics,
    pts: Array<{ x: number; y: number }>,
    width: number,
    color: number,
    alpha: number
  ): void {
    if (pts.length < 2) return;
    g.lineStyle(width, color, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }

  private buildBridgeGaps(): void {
    for (const def of this.level.gaps) {
      const word = WORD_BANK[def.wordId];
      const cartDist = this.cartSampler.cumDist[def.pathIndex] ?? 0;

      // Wooden bridge abutments on left & right banks of the gap
      const abGfx = this.add.graphics();
      abGfx.setPosition(def.x, def.y);
      // Left & right bank timbers
      abGfx.fillStyle(0x8a5224, 1);
      abGfx.lineStyle(3, 0x4a2c17, 1);
      abGfx.fillRoundedRect(-62, -28, 16, 56, 4);
      abGfx.strokeRoundedRect(-62, -28, 16, 56, 4);
      abGfx.fillRoundedRect(46, -28, 16, 56, 4);
      abGfx.strokeRoundedRect(46, -28, 16, 56, 4);

      // Dashed empty gap outline
      const hintColor = this.level.showSocketHint
        ? word.category === 'digraph'
          ? 0xffe066
          : 0x99e6ff
        : 0xfff3c4;
      abGfx.lineStyle(3, hintColor, 0.9);
      abGfx.strokeRoundedRect(-44, -26, 88, 52, 8);

      // Subtle single vs twin notch cue when scaffolding is on
      if (this.level.showSocketHint) {
        if (word.category === 'digraph') {
          // Single fused center clasp cue
          abGfx.fillStyle(0xffe066, 0.95);
          abGfx.fillRoundedRect(-12, -31, 24, 8, 4);
          abGfx.fillRoundedRect(-12, 23, 24, 8, 4);
        } else {
          // Twin split seam cue
          abGfx.lineStyle(2.5, 0x99e6ff, 0.9);
          abGfx.beginPath();
          abGfx.moveTo(0, -24);
          abGfx.lineTo(0, 24);
          abGfx.strokePath();
        }
      }
      this.entityLayer.add(abGfx);

      // Pulsing snap ring (highlighted when dragging or plank selected)
      const snapRing = this.add.circle(def.x, def.y, 48, 0xffe066, 0.16);
      snapRing.setStrokeStyle(3, 0xfff5b8, 0.85);
      snapRing.setVisible(false);
      this.entityLayer.add(snapRing);

      // Interactive hit zone for tap-to-place
      const hitZone = this.add.zone(def.x, def.y, 118, 92).setInteractive({ useHandCursor: true });
      this.entityLayer.add(hitZone);

      // Illustrated Travel Word Signpost Medallion
      const signX = def.x + def.signOffsetX;
      const signY = def.y + def.signOffsetY;
      const signContainer = this.add.container(signX, signY);

      // Wooden post connecting signpost to bridge bank
      const postGfx = this.add.graphics();
      postGfx.lineStyle(6, 0x6b4226, 1);
      postGfx.beginPath();
      postGfx.moveTo(0, 0);
      postGfx.lineTo(-def.signOffsetX, -def.signOffsetY * 0.55);
      postGfx.strokePath();
      signContainer.add(postGfx);

      // Storybook card plate
      const badgeBg = this.add.graphics();
      this.drawSignCard(badgeBg, false, word.category);
      signContainer.add(badgeBg);

      // Vector illustration icon
      const iconImg = this.add.image(-38, 0, word.iconKey).setDisplaySize(54, 54);
      signContainer.add(iconImg);

      // Word prompt text (e.g. "__ip" -> "ship")
      const wordText = this.add.text(28, -4, `__${word.rime}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#4a2c17',
      }).setOrigin(0.5);
      signContainer.add(wordText);

      // Subtle category/tap-to-hear subtitle
      const subText = this.add.text(28, 19, '🔊 tap to hear', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#7c5230',
      }).setOrigin(0.5);
      signContainer.add(subText);

      // Click signpost to hear the word (or snap selected plank if one is selected!)
      const signHit = this.add.zone(0, 0, 152, 68).setInteractive({ useHandCursor: true });
      signContainer.add(signHit);

      this.entityLayer.add(signContainer);

      const gapRuntime: GapRuntime = {
        def,
        word,
        fixed: false,
        placedSound: null,
        hitZone,
        abutmentGfx: abGfx,
        snapRing,
        signContainer,
        signWordText: wordText,
        signBadgeBg: badgeBg,
        cartDist,
      };

      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing' || gapRuntime.fixed) return;
        if (this.selectedPlank) {
          this.attemptSnap(this.selectedPlank, gapRuntime);
        } else {
          this.soundSys.playUiClick();
          this.soundSys.speak(gapRuntime.word.word);
        }
      });

      signHit.on('pointerdown', () => {
        if (this.screen !== 'playing') return;
        if (this.selectedPlank && !gapRuntime.fixed) {
          this.attemptSnap(this.selectedPlank, gapRuntime);
          return;
        }
        this.soundSys.playUiClick();
        this.soundSys.speak(gapRuntime.word.word);
        this.tweens.add({
          targets: signContainer,
          scaleX: 1.08,
          scaleY: 1.08,
          duration: 110,
          yoyo: true,
        });
      });

      this.gaps.push(gapRuntime);
    }
  }

  private drawSignCard(g: Phaser.GameObjects.Graphics, solved: boolean, category: 'digraph' | 'blend'): void {
    g.clear();
    // Drop shadow
    g.fillStyle(0x2a180b, 0.28);
    g.fillRoundedRect(-74, -31, 152, 68, 16);
    // Card fill
    g.fillStyle(solved ? 0xe4fae7 : 0xfffaf0, 1);
    g.fillRoundedRect(-76, -34, 152, 68, 16);
    // Border
    const borderColor = solved ? 0x2f9e44 : category === 'digraph' ? 0xd4882a : 0x2c6f9e;
    g.lineStyle(4, borderColor, 1);
    g.strokeRoundedRect(-76, -34, 152, 68, 16);
  }

  private buildDiscoveries(): void {
    for (const def of this.level.discoveries) {
      const glow = this.add.circle(def.x, def.y, 28, 0xffe066, 0.32);
      const sprite = this.add.image(def.x, def.y, 'discovery_token').setDisplaySize(46, 46);
      sprite.setInteractive({ useHandCursor: true });
      this.entityLayer.add([glow, sprite]);

      const disc: DiscoveryRuntime = { def, sprite, glow, collected: false };
      sprite.on('pointerdown', () => {
        if (this.screen !== 'playing' || disc.collected) return;
        this.collectDiscovery(disc);
      });

      this.discoveries.push(disc);
    }
  }

  private collectDiscovery(disc: DiscoveryRuntime): void {
    disc.collected = true;
    this.score += 50;
    this.soundSys.playDiscoveryHarp();
    this.spawnSparkles(disc.def.x, disc.def.y, 12, 0xffe066);
    this.hud.showToast(`Hidden Discovery!`, `Found ${disc.def.label} (+50 pts)`, 'success', 2000);

    const baseScale = 46 / 256;
    this.tweens.add({
      targets: disc.sprite,
      scaleX: baseScale * 1.5,
      scaleY: baseScale * 1.5,
      alpha: 0,
      duration: 320,
      onComplete: () => {
        disc.sprite.setVisible(false);
      },
    });
    this.tweens.add({
      targets: disc.glow,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 320,
      onComplete: () => {
        disc.glow.setVisible(false);
      },
    });
    this.syncHud();
  }

  private buildTrees(): void {
    for (const t of this.level.trees) {
      const tree = this.add.image(t.x, t.y, 'tree_canopy');
      tree.setScale(t.scale);
      this.entityLayer.add(tree);
    }
  }

  private buildActors(): void {
    const startCart = samplePath(this.cartSampler, 0);
    this.cartSprite = this.add.image(startCart.x, startCart.y, 'delivery_cart');
    this.cartSprite.setDisplaySize(74, 74);
    this.cartSprite.setRotation(startCart.angle);
    this.entityLayer.add(this.cartSprite);

    const startRival = samplePath(this.rivalSampler, 0);
    this.rivalSprite = this.add.image(startRival.x, startRival.y, 'rival_courier');
    this.rivalSprite.setDisplaySize(66, 66);
    this.rivalSprite.setRotation(startRival.angle);
    this.entityLayer.add(this.rivalSprite);

    // Friendly carpenter waiting near the first river bank
    const firstGap = this.gaps[0];
    const carpX = firstGap ? firstGap.def.x - 95 : 220;
    const carpY = firstGap ? firstGap.def.y + 68 : 420;
    this.carpenterSprite = this.add.image(carpX, carpY, 'carpenter');
    this.carpenterSprite.setDisplaySize(58, 58);
    this.entityLayer.add(this.carpenterSprite);
  }

  private buildFloatingPlanks(): void {
    // Combine required onsets + distractors, then deterministically interleave so answers aren't trivially ordered
    const requiredSounds = this.gaps.map((g) => g.word.onset);
    const pool: SoundCode[] = [...requiredSounds, ...this.level.distractors];
    // Deterministic shuffle seeded by level id
    for (let i = pool.length - 1; i > 0; i--) {
      const j = (i * 7 + this.level.id * 3) % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const spacing = Math.min(185, (WORLD_WIDTH - 180) / Math.max(1, pool.length));
    const startX = (WORLD_WIDTH - spacing * (pool.length - 1)) / 2;

    pool.forEach((sound, idx) => {
      const x = startX + idx * spacing;
      const y = TRAY_CENTER_Y + (idx % 2 === 0 ? -3 : 5);

      const selectRing = this.add.rectangle(x, y, 122, 92, 0xffe066, 0.28).setDepth(31);
      selectRing.setStrokeStyle(4, 0xfff59d, 1);
      selectRing.setVisible(false);

      const sprite = this.add.image(x, y, `plank_${sound}`).setDisplaySize(120, 120).setDepth(32);
      sprite.setInteractive({ draggable: true, useHandCursor: true });

      const plank: PlankTileRuntime = {
        id: `plank_${idx}_${sound}`,
        sound,
        sprite,
        selectRing,
        baseX: x,
        baseY: y,
        bobPhase: idx * 1.3,
        dragging: false,
        placed: false,
        returning: false,
      };

      let dragStartX = 0;
      let dragStartY = 0;

      sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || plank.placed || plank.returning) return;
        this.soundSys.unlockAndStartBgm();
        dragStartX = pointer.worldX;
        dragStartY = pointer.worldY;
        this.soundSys.playWaterPlop(true);
        this.selectPlank(plank);
      });

      sprite.on('dragstart', () => {
        if (this.screen !== 'playing' || plank.placed || plank.returning) return;
        plank.dragging = true;
        selectRing.setDepth(35);
        sprite.setDepth(36);
        sprite.setDisplaySize(130, 130);
        this.setSnapRingsVisible(true);
      });

      sprite.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (!plank.dragging) return;
        sprite.setPosition(dragX, dragY);
        selectRing.setPosition(dragX, dragY);
      });

      sprite.on('dragend', (pointer: Phaser.Input.Pointer) => {
        if (!plank.dragging) return;
        plank.dragging = false;
        selectRing.setDepth(31);
        sprite.setDepth(32);
        sprite.setDisplaySize(120, 120);

        const movedDist = Math.hypot(pointer.worldX - dragStartX, pointer.worldY - dragStartY);
        if (movedDist < 14) {
          plank.baseX = sprite.x;
          return;
        }

        const nearest = this.findNearestOpenGap(sprite.x, sprite.y, 108);
        if (nearest) {
          this.attemptSnap(plank, nearest);
        } else {
          this.returnPlankToRiver(plank);
          this.clearSelection();
        }
      });

      this.planks.push(plank);
    });
  }

  private selectPlank(plank: PlankTileRuntime): void {
    this.clearSelection();
    this.selectedPlank = plank;
    plank.selectRing.setPosition(plank.sprite.x, plank.sprite.y);
    plank.selectRing.setVisible(true);
    this.setSnapRingsVisible(true);
  }

  private clearSelection(): void {
    if (this.selectedPlank) {
      this.selectedPlank.selectRing.setVisible(false);
      this.selectedPlank = null;
    }
    this.setSnapRingsVisible(false);
  }

  private setSnapRingsVisible(visible: boolean): void {
    for (const gap of this.gaps) {
      gap.snapRing.setVisible(visible && !gap.fixed);
    }
  }

  private findNearestOpenGap(x: number, y: number, maxDist: number): GapRuntime | null {
    let best: GapRuntime | null = null;
    let bestDist = maxDist;
    for (const gap of this.gaps) {
      if (gap.fixed) continue;
      const d = Math.hypot(gap.def.x - x, gap.def.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = gap;
      }
    }
    return best;
  }

  private returnPlankToRiver(plank: PlankTileRuntime): void {
    plank.returning = true;
    this.soundSys.playWaterPlop(false);
    this.tweens.add({
      targets: plank.sprite,
      x: plank.baseX,
      y: plank.baseY,
      angle: 0,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        plank.returning = false;
      },
    });
  }

  // ===== Placement & Phonics Validation =====

  private attemptSnap(plank: PlankTileRuntime, gap: GapRuntime): boolean {
    if (gap.fixed || plank.placed) return false;
    this.clearSelection();

    const expected = gap.word.onset;
    const expectedInfo = SOUNDS[expected];
    const chosenInfo = SOUNDS[plank.sound];

    if (plank.sound === expected) {
      // CORRECT SNAP!
      gap.fixed = true;
      gap.placedSound = plank.sound;
      plank.placed = true;
      plank.sprite.disableInteractive();
      plank.selectRing.setVisible(false);

      // Swap to luminous glowing plank texture!
      plank.sprite.setTexture(`plank_${expected}_glow`);

      this.tweens.add({
        targets: plank.sprite,
        x: gap.def.x,
        y: gap.def.y,
        displayWidth: 108,
        displayHeight: 108,
        angle: 0,
        duration: 180,
        ease: 'Back.easeOut',
      });

      // Update signpost card to solved state
      gap.signWordText.setText(gap.word.word);
      gap.signWordText.setColor('#1b6e32');
      this.drawSignCard(gap.signBadgeBg, true, gap.word.category);

      // Carpenter hops over to hammer it in!
      this.tweens.add({
        targets: this.carpenterSprite,
        x: gap.def.x - 54,
        y: gap.def.y + 52,
        duration: 260,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: this.carpenterSprite,
            angle: -18,
            duration: 90,
            yoyo: true,
            repeat: 1,
          });
        },
      });

      this.score += 100;
      this.soundSys.playSnapChime();
      this.soundSys.speak(gap.word.word);
      this.spawnSparkles(gap.def.x, gap.def.y, 16, expectedInfo.category === 'digraph' ? 0xffe066 : 0x80e5ff);

      this.hud.showToast(
        `Bridge Fixed: "${gap.word.word}"!`,
        `"${expected}" makes ${expectedInfo.shortRule} (${expectedInfo.phonemeText})`,
        'success',
        2400
      );

      this.syncHud();
      return true;
    } else {
      // PHONEME MISMATCH: Wobble, flash amber-red, and explain the spoken sound difference!
      this.mistakes += 1;
      plank.returning = true;
      plank.sprite.setPosition(gap.def.x, gap.def.y);
      plank.sprite.setTint(0xff8a80);
      this.soundSys.playWobbleMismatch();

      let reason: string;
      if (chosenInfo.category !== expectedInfo.category) {
        reason = `"${chosenInfo.code}" is a ${chosenInfo.category === 'digraph' ? 'Fused Digraph (1 sound)' : 'Twin Blend (2 sounds)'}: ${chosenInfo.phonemeText}. "${gap.word.word}" needs a ${expectedInfo.category === 'digraph' ? 'Fused Digraph (1 sound)' : 'Twin Blend (2 sounds)'}!`;
      } else {
        reason = `"${chosenInfo.code}" sounds like ${chosenInfo.phonemeText} — listen to "${gap.word.word}"!`;
      }

      this.hud.showToast('Oops! Sound Mismatch', reason, 'mismatch', 3400);
      this.soundSys.speak(`${chosenInfo.spokenHint}? No, listen: ${gap.word.word}`);

      this.tweens.add({
        targets: plank.sprite,
        angle: { from: -12, to: 12 },
        duration: 75,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          plank.sprite.clearTint();
          this.returnPlankToRiver(plank);
        },
      });

      this.syncHud();
      return false;
    }
  }

  private spawnSparkles(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const sp = this.add.image(x, y, 'sparkle_star').setTint(tint).setScale(0.7 + Math.random() * 0.5);
      this.fxLayer.add(sp);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 34 + Math.random() * 44;
      this.tweens.add({
        targets: sp,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scaleX: 0.1,
        scaleY: 0.1,
        rotation: Math.PI,
        duration: 420 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  // ===== Per-frame Simulation & Water Ripples =====

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    this.elapsedTime += dt;

    // 1. Animate lively water ripples & sunlit sparkles (even on Title screen!)
    this.drawAnimatedWaterRipples();

    // 2. Pulse hidden discovery tokens
    for (const disc of this.discoveries) {
      if (disc.collected) continue;
      const pulse = 1 + Math.sin(this.elapsedTime * 3.5) * 0.1;
      disc.sprite.setScale((46 / 256) * pulse);
      disc.glow.setAlpha(0.24 + Math.sin(this.elapsedTime * 3.5) * 0.14);
    }

    // 3. Gently drift unplaced floating planks along the bottom river current
    for (const plank of this.planks) {
      if (plank.placed || plank.dragging || plank.returning) continue;
      plank.baseX += this.level.currentSpeed * dt;
      if (plank.baseX > WORLD_WIDTH - 45) {
        plank.baseX = 45;
      }
      const bobY = Math.sin(this.elapsedTime * 2.6 + plank.bobPhase) * 4;
      plank.sprite.setPosition(plank.baseX, plank.baseY + bobY);
      if (plank.selectRing.visible) {
        plank.selectRing.setPosition(plank.baseX, plank.baseY + bobY);
      }
    }

    // Pulse snap rings when active
    for (const gap of this.gaps) {
      if (gap.snapRing.visible) {
        gap.snapRing.setScale(1 + Math.sin(this.elapsedTime * 6) * 0.07);
      }
    }

    if (this.screen !== 'playing') return;

    // 4. Advance Rival Courier along parallel upper trail
    if (!this.rivalFinished) {
      this.rivalDist += this.level.rivalSpeed * dt;
      if (this.rivalDist >= this.rivalSampler.totalLength) {
        this.rivalDist = this.rivalSampler.totalLength;
        this.rivalFinished = true;
      }
      const rPose = samplePath(this.rivalSampler, this.rivalDist);
      this.rivalSprite.setPosition(rPose.x, rPose.y + Math.sin(this.elapsedTime * 14) * 1.4);
      this.rivalSprite.setRotation(rPose.angle);
    }

    // 5. Advance Delivery Cart along main road toward each bridge gap
    if (!this.cartFinished) {
      if (this.cartBumpCooldown > 0) {
        this.cartBumpCooldown -= dt;
      } else {
        // Check if an unfixed gap blocks the path just ahead
        const nextOpenGap = this.gaps.find((g) => !g.fixed && g.cartDist >= this.cartDist - 10);
        const allFixed = this.gaps.every((g) => g.fixed);
        const speedMultiplier = allFixed ? 2.1 : 1.0; // Happy celebratory sprint once all bridges are fixed!
        const proposedDist = this.cartDist + this.level.cartSpeed * speedMultiplier * dt;

        if (nextOpenGap && proposedDist >= nextOpenGap.cartDist - 54) {
          // Cart bumped into an open bridge gap!
          this.handleCartBump(nextOpenGap);
        } else {
          this.cartDist = Math.min(proposedDist, this.cartSampler.totalLength);
          const cPose = samplePath(this.cartSampler, this.cartDist);
          this.cartSprite.setPosition(cPose.x, cPose.y + Math.sin(this.elapsedTime * 10) * 1.2);
          this.cartSprite.setRotation(cPose.angle);

          if (this.cartDist >= this.cartSampler.totalLength - 2) {
            this.handleLevelComplete();
          }
        }
      }
    }
  }

  private handleCartBump(gap: GapRuntime): void {
    this.lives = Math.max(0, this.lives - 1);
    this.cartBumpCooldown = 1.8;
    // Gently bounce cart back a bit so player has time to place the plank
    this.cartDist = Math.max(0, gap.cartDist - 110);
    const cPose = samplePath(this.cartSampler, this.cartDist);
    this.cartSprite.setPosition(cPose.x, cPose.y);
    this.soundSys.playCartBell();

    this.tweens.add({
      targets: this.cartSprite,
      scaleX: (74 / 256) * 1.15,
      scaleY: (74 / 256) * 0.88,
      duration: 120,
      yoyo: true,
    });

    this.syncHud();

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.hud.showGameOver(`The delivery cart ran out of hearts at the "${gap.word.word}" bridge. Let's try again!`);
    } else {
      this.hud.showToast(
        'Watch Out! Open Bridge Ahead!',
        `Snap the plank for "${gap.word.word}" before the cart rolls back up!`,
        'mismatch',
        2200
      );
    }
  }

  private handleLevelComplete(): void {
    this.cartFinished = true;
    this.screen = 'level_complete';
    this.soundSys.playLevelFanfare();

    const beatRival = !this.rivalFinished;
    const discoveriesFound = this.discoveries.filter((d) => d.collected).length;
    const bonus = (beatRival ? 100 : 0) + (this.mistakes === 0 ? 50 : 0);
    this.score += bonus;

    // 1 star for crossing, +1 for beating rival, +1 for zero mistakes OR finding a discovery
    let stars = 1;
    if (beatRival) stars += 1;
    if (this.mistakes === 0 || discoveriesFound > 0) stars += 1;
    this.starsEarned = stars;

    // Persist best stars & score
    if (this.starsEarned > (this.saveData.starsByLevel[this.levelIndex] || 0)) {
      this.saveData.starsByLevel[this.levelIndex] = this.starsEarned;
    }
    if (this.score > this.saveData.bestScore) {
      this.saveData.bestScore = this.score;
    }
    this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
    this.onSaveCallback?.(this.saveData);

    this.syncHud();
    this.hud.showLevelComplete({
      levelName: this.level.name,
      stars: this.starsEarned,
      score: this.score,
      beatRival,
      discoveriesFound,
      discoveriesTotal: this.discoveries.length,
      isLastLevel: this.levelIndex === LEVELS.length - 1,
    });
  }

  private drawAnimatedWaterRipples(): void {
    const g = this.rippleGfx;
    g.clear();

    // River branch downward ripples
    g.lineStyle(2.5, 0xffffff, 0.55);
    const flowT = (this.elapsedTime * 38) % 90;
    for (const river of this.level.rivers) {
      const curve = new Phaser.Curves.Spline(river.points.map((p) => new Phaser.Math.Vector2(p.x, p.y)));
      for (let i = 0; i < 6; i++) {
        const u = ((i / 6) + (flowT / 540)) % 1;
        const pt = curve.getPoint(u);
        g.beginPath();
        g.arc(pt.x - 10, pt.y, 10, 0.2, Math.PI - 0.2);
        g.strokePath();
        g.beginPath();
        g.arc(pt.x + 12, pt.y + 14, 8, 0.3, Math.PI - 0.3);
        g.strokePath();
      }
    }

    // Bottom tray rightward current waves & sunlit sparkles
    g.lineStyle(2.5, 0xd8f5ff, 0.5);
    const trayShift = (this.elapsedTime * Math.max(24, this.level.currentSpeed * 1.4)) % 140;
    for (let x = -140 + trayShift; x < WORLD_WIDTH + 60; x += 140) {
      for (const y of [TRAY_TOP_Y + 34, TRAY_TOP_Y + 96, TRAY_TOP_Y + 134]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 36, y);
        g.strokePath();
      }
    }

    // Subtle horizontal water wake lines below floating planks
    g.lineStyle(2.5, 0xe8f9ff, 0.55);
    for (const plank of this.planks) {
      if (plank.placed || plank.dragging || plank.returning) continue;
      const px = plank.sprite.x;
      const py = plank.sprite.y + 44;
      g.beginPath();
      g.moveTo(px - 36, py);
      g.lineTo(px + 36, py);
      g.moveTo(px - 22, py + 7);
      g.lineTo(px + 22, py + 7);
      g.strokePath();
    }
  }

  private syncHud(): void {
    this.hud.updateHud(this.getStateSnapshot());
  }
}
