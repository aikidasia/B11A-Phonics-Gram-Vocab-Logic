import Phaser from 'phaser';
import { RUNE_SLAB_POS, STAGES, WORD_PAIRS, WORLD_HEIGHT, WORLD_WIDTH } from '../levels';
import type { WorkshopAudio } from '../audio';
import type { WorkshopUI } from '../ui';
import type {
  GameScreen,
  GameStateSnapshot,
  RailConfig,
  StageConfig,
  VowelLetter,
} from '../types';

interface AnimMeta {
  origin: [number, number];
  cycleSeconds?: number;
  strideHeights?: number;
  durationSeconds?: number;
}

interface DustMote {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
}

interface ConduitPulse {
  sprite: Phaser.GameObjects.Image;
  points: Phaser.Math.Vector2[];
  t: number;
  speed: number;
  onArrive?: () => void;
}

interface RailEntity {
  config: RailConfig;
  index: number;
  hasE: boolean;
  solved: boolean;
  container: Phaser.GameObjects.Container;
  letterBoxes: Phaser.GameObjects.Graphics[];
  letterTexts: Phaser.GameObjects.Text[];
  vowelTileBg: Phaser.GameObjects.Graphics;
  vowelText: Phaser.GameObjects.Text;
  phoneticArc: Phaser.GameObjects.Graphics;
  soundPillBg: Phaser.GameObjects.Graphics;
  soundPillText: Phaser.GameObjects.Text;
  flareBar: Phaser.GameObjects.Rectangle;
  crystalGroup: Phaser.GameObjects.Container;
  crystalGlow: Phaser.GameObjects.Image;
  crystalSprite: Phaser.GameObjects.Image;
  crystalLetter: Phaser.GameObjects.Text;
  socketX: number;
  parkedX: number;
  // Obstacle workstation
  obstacleContainer: Phaser.GameObjects.Container;
  obstacleRing: Phaser.GameObjects.Graphics;
  obstacleGlow: Phaser.GameObjects.Image;
  spawnedItem: Phaser.GameObjects.Sprite;
  obstacleTitleText: Phaser.GameObjects.Text;
  obstacleStatusText: Phaser.GameObjects.Text;
  // Conduit path from Rune Slab -> Rail -> Obstacle
  conduitGraphics: Phaser.GameObjects.Graphics;
  conduitPath: Phaser.Math.Vector2[];
  slabToRailPath: Phaser.Math.Vector2[];
  interactZone: Phaser.GameObjects.Zone;
}

const ANIM_KEYS = [
  'apprentice_idle',
  'apprentice_walk',
  'apprentice_slide',
  'apprentice_shock',
  'bird_hover',
  'bird_chirp',
] as const;

const PLAYER_SPEED = 235;
const PLAYER_BODY_W = 34;
const PLAYER_BODY_H = 26;
const PLAYER_ON_SCREEN_H = 96;

export class WorkshopScene extends Phaser.Scene {
  private audio!: WorkshopAudio;
  private ui!: WorkshopUI;
  private onReadyCb?: () => void;

  private screen: GameScreen = 'title';
  private stageIndex = 0;
  private score = 0;
  private elapsed = 0;

  private floorTile!: Phaser.GameObjects.TileSprite;
  private stageGroup!: Phaser.GameObjects.Group;
  private rails: RailEntity[] = [];
  private dustMotes: DustMote[] = [];
  private conduitPulses: ConduitPulse[] = [];

  private runeSlab!: Phaser.GameObjects.Image;
  private runeSlabGlow!: Phaser.GameObjects.Image;
  private runeLetterHighlights: Partial<Record<VowelLetter, Phaser.GameObjects.Text>> = {};
  private runeWaveGraphics!: Phaser.GameObjects.Graphics;
  private runeWaveRadius = 0;
  private runeWaveAlpha = 0;

  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerLanternGlow!: Phaser.GameObjects.Image;
  private playerState: 'idle' | 'walk' | 'slide' | 'shock' = 'idle';
  private actionLockTimer = 0;
  private shockTimer = 0;
  private shockCooldown = 0;
  private walkTarget: { x: number; y: number; onArrive?: () => void } | null = null;

  private bird!: Phaser.GameObjects.Sprite;
  private birdGlow!: Phaser.GameObjects.Image;
  private birdState: 'hover' | 'chirp' = 'hover';
  private birdChirpTimer = 0;
  private birdTarget = { x: 560, y: 310 };

  private animMeta: Record<string, AnimMeta> = {};
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    h: Phaser.Input.Keyboard.Key;
  };
  private gamepadInteractLatch = false;
  private gamepadClueLatch = false;

  private stageClearScheduled = false;
  private sceneReady = false;
  private resizeHandler?: () => void;

  constructor() {
    super('WorkshopScene');
  }

  configure(audio: WorkshopAudio, ui: WorkshopUI, onReady?: () => void): void {
    this.audio = audio;
    this.ui = ui;
    this.onReadyCb = onReady;
  }

  preload(): void {
    this.load.image('workshop_floor', 'assets/backgrounds/workshop_floor.png');
    this.load.image('rune_slab', 'assets/sprites/rune_slab.png');
    this.load.image('e_crystal', 'assets/sprites/e_crystal.png');
    this.load.image('workbench', 'assets/sprites/workbench.png');

    for (const pair of Object.values(WORD_PAIRS)) {
      this.load.spritesheet(
        pair.textureKey,
        `assets/sprites/${pair.textureKey}_2x1.png`,
        { frameWidth: 512, frameHeight: 512 }
      );
    }

    for (const animKey of ANIM_KEYS) {
      this.load.pack(`${animKey}_pack`, `assets/${animKey}/pack.json`);
    }
  }

  create(): void {
    this.screen = 'title';
    this.stageIndex = 0;
    this.score = 0;
    this.elapsed = 0;
    this.rails = [];
    this.dustMotes = [];
    this.conduitPulses = [];
    this.actionLockTimer = 0;
    this.shockTimer = 0;
    this.shockCooldown = 0;
    this.walkTarget = null;
    this.stageClearScheduled = false;

    this.createProceduralGlowTextures();
    this.parseAnimMetadata();

    // Seamless twilight cobblestone floor extending well past 1280x720 for wide/tall screens
    this.floorTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH * 2.5, WORLD_HEIGHT * 2.5, 'workshop_floor')
      .setDepth(0)
      .setTint(0xc8d2ea);

    // Subtle twilight vignette border around the workshop playfield
    const roomBorder = this.add.graphics().setDepth(1);
    roomBorder.lineStyle(5, 0x9b7438, 0.7);
    roomBorder.strokeRoundedRect(36, 52, WORLD_WIDTH - 72, WORLD_HEIGHT - 104, 24);
    roomBorder.lineStyle(2, 0xf2c265, 0.35);
    roomBorder.strokeRoundedRect(46, 62, WORLD_WIDTH - 92, WORLD_HEIGHT - 124, 20);

    // Decorative wooden workbenches tucked along the corners for workshop richness
    const benches = [
      { x: 112, y: 118, flip: false },
      { x: WORLD_WIDTH - 112, y: 118, flip: true },
      { x: 112, y: WORLD_HEIGHT - 112, flip: false },
      { x: WORLD_WIDTH - 112, y: WORLD_HEIGHT - 112, flip: true },
    ];
    for (const b of benches) {
      const bench = this.add
        .image(b.x, b.y, 'workbench')
        .setScale(0.42)
        .setFlipX(b.flip)
        .setDepth(4);
      // Warm amber tabletop lantern glow
      this.add
        .image(b.x + (b.flip ? -6 : 6), b.y - 18, 'glow_amber')
        .setScale(0.9)
        .setAlpha(0.45)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(5);
      bench.setInteractive({ useHandCursor: false });
    }

    // Central Heavy Stone Slab carved with glowing vowel runes (A E I O U)
    this.buildCentralRuneSlab();

    // Stage dynamic objects container group
    this.stageGroup = this.add.group();

    // Create Apprentice Player
    this.buildPlayer();

    // Create Tiny Brass Bird Companion
    this.buildBrassBird();

    // Floating warm dust sparkles
    this.createDustMotes();

    // Input setup
    this.setupInputs();

    // Load Stage 1 behind the title screen so the workshop is alive immediately
    this.loadStage(0, false);

    // Responsive camera framing
    this.updateCameraLayout();
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.sceneReady = true;
    this.ui.showTitle();
    this.ui.setReady();
    this.onReadyCb?.();
  }

  private createProceduralGlowTextures(): void {
    if (!this.textures.exists('glow_amber')) {
      const c = this.textures.createCanvas('glow_amber', 128, 128);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255, 224, 130, 1)');
        grad.addColorStop(0.35, 'rgba(255, 174, 58, 0.55)');
        grad.addColorStop(0.7, 'rgba(220, 118, 25, 0.18)');
        grad.addColorStop(1, 'rgba(220, 118, 25, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        c.refresh();
      }
    }
    if (!this.textures.exists('glow_spark')) {
      const c = this.textures.createCanvas('glow_spark', 32, 32);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 252, 220, 1)');
        grad.addColorStop(0.45, 'rgba(255, 200, 90, 0.7)');
        grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        c.refresh();
      }
    }
    if (!this.textures.exists('glow_cyan')) {
      const c = this.textures.createCanvas('glow_cyan', 48, 48);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 24);
        grad.addColorStop(0, 'rgba(210, 245, 255, 1)');
        grad.addColorStop(0.4, 'rgba(115, 205, 255, 0.65)');
        grad.addColorStop(1, 'rgba(80, 160, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 48, 48);
        c.refresh();
      }
    }
  }

  private parseAnimMetadata(): void {
    for (const animKey of ANIM_KEYS) {
      const data = this.cache.json.get(`${animKey}__anims`) as
        | {
            origin?: [number, number];
            cycleSeconds?: number;
            strideHeights?: number;
            durationSeconds?: number;
          }
        | undefined;
      this.animMeta[animKey] = {
        origin: data?.origin ?? [0.5, 0.92],
        cycleSeconds: data?.cycleSeconds,
        strideHeights: data?.strideHeights,
        durationSeconds: data?.durationSeconds,
      };
    }
  }

  private buildCentralRuneSlab(): void {
    const { x, y } = RUNE_SLAB_POS;

    this.runeSlabGlow = this.add
      .image(x, y, 'glow_amber')
      .setScale(2.5)
      .setAlpha(0.32)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(6);

    this.runeWaveGraphics = this.add.graphics().setDepth(7);

    this.runeSlab = this.add
      .image(x, y, 'rune_slab')
      .setScale(0.34)
      .setDepth(10);

    // Interactive zone on central rune slab: click or press Space nearby to hammer runes & chirp clue
    const slabZone = this.add
      .zone(x, y, 140, 130)
      .setInteractive({ useHandCursor: true })
      .setDepth(12);

    slabZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      pointer.event?.stopPropagation?.();
      this.hammerRuneSlab();
    });

    // Floating crisp vowel rune flare indicators (hidden at rest so carved stone runes stay clean, flaring bright when triggered)
    const vowels: VowelLetter[] = ['a', 'e', 'i', 'o', 'u'];
    vowels.forEach((v, idx) => {
      const offsetX = (idx - 2) * 20;
      const txt = this.add
        .text(x + offsetX, y - 14, v.toUpperCase(), {
          fontFamily: 'Spectral, serif',
          fontSize: '20px',
          color: '#fff6c4',
          stroke: '#3b2106',
          strokeThickness: 5,
        })
        .setOrigin(0.5)
        .setDepth(13)
        .setAlpha(0);
      this.runeLetterHighlights[v] = txt;
    });

    // Subtle diegetic label cleanly above the slab so the apprentice never overlaps it
    this.add
      .text(x, y - 78, 'VOWEL RUNE SLAB', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#e5c686',
        stroke: '#121526',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(11)
      .setAlpha(0.88);
  }

  private buildPlayer(): void {
    const startX = RUNE_SLAB_POS.x;
    const startY = RUNE_SLAB_POS.y + 130;

    this.playerShadow = this.add
      .ellipse(startX, startY + 2, 46, 18, 0x090b16, 0.55)
      .setDepth(18);

    this.playerLanternGlow = this.add
      .image(startX - 18, startY - 34, 'glow_amber')
      .setScale(1.15)
      .setAlpha(0.52)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(19);

    this.player = this.physics.add
      .sprite(startX, startY, 'apprentice_idle__f000')
      .setDepth(25);

    this.player.setCollideWorldBounds(true);
    this.physics.world.setBounds(58, 72, WORLD_WIDTH - 116, WORLD_HEIGHT - 134);

    this.playPlayerAnim('apprentice_idle');
    this.player.on('animationupdate', () => this.syncPlayerBodyOffset());
    this.player.on('animationcomplete', (anim: Phaser.Animations.Animation) => {
      if (anim.key === 'apprentice_slide' || anim.key === 'apprentice_shock') {
        this.actionLockTimer = 0;
        this.playPlayerAnim('apprentice_idle');
      }
    });
  }

  private playPlayerAnim(
    animKey: 'apprentice_idle' | 'apprentice_walk' | 'apprentice_slide' | 'apprentice_shock'
  ): void {
    const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.92] };
    this.player.setOrigin(meta.origin[0], meta.origin[1]);
    this.player.setScale(1);
    if (this.player.anims.currentAnim?.key !== animKey || !this.player.anims.isPlaying) {
      this.player.play(animKey, true);
    }
    this.player.anims.timeScale = 1;
    this.syncPlayerBodyOffset();
  }

  private syncPlayerBodyOffset(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body | null;
    if (!body) return;
    const animKey = this.player.anims.currentAnim?.key ?? 'apprentice_idle';
    const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.92] };
    const fw = this.player.frame.width || 128;
    const fh = this.player.frame.height || 128;
    body.setSize(PLAYER_BODY_W, PLAYER_BODY_H, false);
    body.setOffset((fw - PLAYER_BODY_W) / 2, meta.origin[1] * fh - PLAYER_BODY_H);
  }

  private buildBrassBird(): void {
    this.birdGlow = this.add
      .image(this.birdTarget.x, this.birdTarget.y, 'glow_amber')
      .setScale(0.65)
      .setAlpha(0.4)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(39);

    this.bird = this.add
      .sprite(this.birdTarget.x, this.birdTarget.y, 'bird_hover__f000')
      .setDepth(40)
      .setInteractive({ useHandCursor: true });

    this.playBirdAnim('bird_hover');
    this.bird.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      pointer.event?.stopPropagation?.();
      this.chirpClue();
    });
    this.bird.on('animationcomplete', (anim: Phaser.Animations.Animation) => {
      if (anim.key === 'bird_chirp') {
        this.birdState = 'hover';
        this.playBirdAnim('bird_hover');
      }
    });
  }

  private playBirdAnim(animKey: 'bird_hover' | 'bird_chirp'): void {
    const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.85] };
    this.bird.setOrigin(meta.origin[0], meta.origin[1]);
    this.bird.setScale(1);
    this.bird.play(animKey, true);
  }

  private createDustMotes(): void {
    for (let i = 0; i < 28; i++) {
      const x = Phaser.Math.Between(60, WORLD_WIDTH - 60);
      const y = Phaser.Math.Between(70, WORLD_HEIGHT - 70);
      const mote = this.add
        .image(x, y, 'glow_spark')
        .setScale(Phaser.Math.FloatBetween(0.22, 0.52))
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(35);
      this.dustMotes.push({
        sprite: mote,
        vx: Phaser.Math.FloatBetween(-10, 10),
        vy: Phaser.Math.FloatBetween(-16, -5),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        baseAlpha: Phaser.Math.FloatBetween(0.25, 0.65),
      });
    }
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keys = {
        w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        h: kb.addKey(Phaser.Input.Keyboard.KeyCodes.H),
      };

      kb.on('keydown-SPACE', () => this.handleInteractKey());
      kb.on('keydown-E', () => this.handleInteractKey());
      kb.on('keydown-ENTER', () => this.handleInteractKey());
      kb.on('keydown-H', () => {
        if (this.screen === 'playing') this.chirpClue();
      });
    }

    // Tap/click on floor to walk there
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      if (currentlyOver.length > 0) return; // Handled by rail / slab / bird
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tx = Phaser.Math.Clamp(worldPt.x, 84, WORLD_WIDTH - 84);
      const ty = Phaser.Math.Clamp(worldPt.y, 96, WORLD_HEIGHT - 84);
      this.walkTarget = { x: tx, y: ty };
    });
  }

  private updateCameraLayout(): void {
    const w = this.scale.width || window.innerWidth;
    const h = this.scale.height || window.innerHeight;
    const cam = this.cameras.main;
    if (!cam) return;
    // Leave breathing room for HUD top/bottom while filling the viewport
    const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    cam.setZoom(Math.max(0.35, zoom));
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
  }

  // ===== PUBLIC CONTROL METHODS (UI & window.game) =====

  startGame(): void {
    if (!this.sceneReady) return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.score = 0;
    this.stageIndex = 0;
    this.screen = 'playing';
    this.ui.showPlaying();
    this.loadStage(0, true);
  }

  nextStage(): void {
    if (!this.sceneReady) return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.stageIndex + 1 >= STAGES.length) {
      // Restart from Stage 1 on Play Again
      this.score = 0;
      this.stageIndex = 0;
    } else {
      this.stageIndex += 1;
    }
    this.screen = 'playing';
    this.ui.showPlaying();
    this.loadStage(this.stageIndex, true);
  }

  toggleRailByIndex(index: number): boolean {
    const rail = this.rails[index];
    if (!rail) return false;
    return this.toggleRail(rail, true);
  }

  chirpClue(): void {
    this.audio.unlockAndStartBgm();
    const stage = STAGES[this.stageIndex];
    const unsolved = this.rails.find((r) => !r.solved);
    const clueText = unsolved ? unsolved.config.clueUnsolved : stage.clearMessage;

    this.ui.setClue(clueText);
    this.audio.playChirp();

    this.birdState = 'chirp';
    this.birdChirpTimer = 0.55;
    this.playBirdAnim('bird_chirp');

    if (unsolved) {
      this.birdTarget = {
        x: unsolved.config.railX + 95,
        y: unsolved.config.railY - 58,
      };
      this.spawnSparkBurst(unsolved.config.railX, unsolved.config.railY, 0xffd573, 8);
    }
  }

  // ===== STAGE LOADING & RAIL CONSTRUCTION =====

  private clearStageObjects(): void {
    this.stageGroup.clear(true, true);
    this.rails = [];
    for (const p of this.conduitPulses) {
      p.sprite.destroy();
    }
    this.conduitPulses = [];
    this.stageClearScheduled = false;
  }

  private loadStage(index: number, announceClue: boolean): void {
    this.clearStageObjects();
    this.stageIndex = index;
    const stage = STAGES[index];

    // Place apprentice in clear central-lower standing area below Rune Slab
    this.player.setPosition(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y + 128);
    this.player.setVelocity(0, 0);
    this.walkTarget = null;
    this.actionLockTimer = 0;
    this.shockTimer = 0;
    this.playPlayerAnim('apprentice_idle');

    for (let i = 0; i < stage.rails.length; i++) {
      const entity = this.buildRailEntity(stage.rails[i], i);
      this.rails.push(entity);
      this.refreshRailVisuals(entity, false);
    }

    this.syncHud();

    if (announceClue) {
      this.ui.setClue(stage.introClue);
      this.audio.playChirp();
      this.birdState = 'chirp';
      this.birdChirpTimer = 0.55;
      this.playBirdAnim('bird_chirp');
    }
  }

  private buildRailEntity(cfg: RailConfig, index: number): RailEntity {
    const pair = WORD_PAIRS[cfg.pairId];
    const hasE = cfg.startsWithE;
    const solved = hasE === cfg.requiresE;

    // 1. Brass Conduit Pipe connecting Rune Slab -> Rail -> Obstacle
    const conduitGraphics = this.add.graphics().setDepth(3);
    this.stageGroup.add(conduitGraphics);

    const slabToRailPath = [
      new Phaser.Math.Vector2(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y),
      new Phaser.Math.Vector2(cfg.railX, RUNE_SLAB_POS.y),
      new Phaser.Math.Vector2(cfg.railX, cfg.railY),
    ];

    const conduitPath = [
      new Phaser.Math.Vector2(cfg.railX, cfg.railY + 34),
      new Phaser.Math.Vector2(cfg.obstacleX, cfg.obstacleY - 46),
    ];

    // 2. Word Rail Container
    const container = this.add.container(cfg.railX, cfg.railY).setDepth(14);
    this.stageGroup.add(container);

    // Ornate rail plate backing
    const plate = this.add.graphics();
    plate.fillStyle(0x181c32, 0.94);
    plate.fillRoundedRect(-126, -38, 252, 76, 16);
    plate.lineStyle(3, 0xc89643, 0.95);
    plate.strokeRoundedRect(-126, -38, 252, 76, 16);
    // Slider track groove on right side
    plate.fillStyle(0x0d1020, 1);
    plate.fillRoundedRect(28, -10, 88, 20, 8);
    plate.lineStyle(1.5, 0x8f6c35, 0.7);
    plate.strokeRoundedRect(28, -10, 88, 20, 8);
    // Socket glow outline at x = +48
    plate.lineStyle(2, 0xffca63, 0.65);
    plate.strokeRoundedRect(27, -23, 42, 46, 8);
    container.add(plate);

    // Warm Flare ripple flash bar (animates right-to-left on snap)
    const flareBar = this.add
      .rectangle(0, 0, 236, 62, 0xffc857, 0)
      .setBlendMode(Phaser.BlendModes.ADD);
    container.add(flareBar);

    // Three CVC letter tiles: positions -86, -40, +6
    const tileXs = [-88, -42, 4];
    const letterBoxes: Phaser.GameObjects.Graphics[] = [];
    const letterTexts: Phaser.GameObjects.Text[] = [];
    let vowelTileBg!: Phaser.GameObjects.Graphics;
    let vowelText!: Phaser.GameObjects.Text;

    pair.letters.forEach((ch, idx) => {
      const tx = tileXs[idx];
      const box = this.add.graphics();
      container.add(box);
      letterBoxes.push(box);

      const txt = this.add
        .text(tx, 0, ch, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '30px',
          color: '#f5ecd7',
          stroke: '#121526',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      container.add(txt);
      letterTexts.push(txt);

      if (idx === 1) {
        vowelTileBg = box;
        vowelText = txt;
      }
    });

    // Phonetic Arc curving from silent 'e' (+48) back to middle vowel (-42)
    const phoneticArc = this.add.graphics();
    container.add(phoneticArc);

    // Floating phonetic sound pill above the middle vowel
    const soundPillBg = this.add.graphics();
    container.add(soundPillBg);
    const soundPillText = this.add
      .text(-42, -55, hasE ? pair.longSound : pair.shortSound, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#ffe8a8',
        stroke: '#121526',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    container.add(soundPillText);

    // Slidable Silent-E Crystal assembly
    const socketX = 48;
    const parkedX = 96;
    const crystalGroup = this.add.container(hasE ? socketX : parkedX, 0);
    const crystalGlow = this.add
      .image(0, 0, 'glow_amber')
      .setScale(0.75)
      .setAlpha(hasE ? 0.8 : 0.25)
      .setBlendMode(Phaser.BlendModes.ADD);
    const crystalSprite = this.add.image(0, 0, 'e_crystal').setScale(0.22);
    const crystalLetter = this.add
      .text(0, -1, 'e', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '28px',
        color: '#fff9e6',
        stroke: '#4a2605',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    crystalGroup.add([crystalGlow, crystalSprite, crystalLetter]);
    container.add(crystalGroup);

    // Interactive hit zone covering the rail & crystal (supports both click/tap AND horizontal drag)
    const interactZone = this.add
      .zone(cfg.railX, cfg.railY, 260, 90)
      .setInteractive({ useHandCursor: true })
      .setDepth(16);
    this.stageGroup.add(interactZone);

    // 3. Connected Obstacle Workstation Pedestal
    const obstacleContainer = this.add
      .container(cfg.obstacleX, cfg.obstacleY)
      .setDepth(12);
    this.stageGroup.add(obstacleContainer);

    const obstacleRing = this.add.graphics();
    obstacleContainer.add(obstacleRing);

    const obstacleGlow = this.add
      .image(0, -4, 'glow_amber')
      .setScale(1.3)
      .setAlpha(solved ? 0.65 : 0.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    obstacleContainer.add(obstacleGlow);

    const spawnedItem = this.add
      .sprite(0, -8, pair.textureKey, hasE ? 1 : 0)
      .setScale(0.22);
    obstacleContainer.add(spawnedItem);

    const obstacleTitleText = this.add
      .text(0, 56, cfg.obstacleTitle, {
        fontFamily: 'Spectral, serif',
        fontSize: '18px',
        color: '#ffe29c',
        stroke: '#101322',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    obstacleContainer.add(obstacleTitleText);

    const obstacleStatusText = this.add
      .text(0, 77, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#dbe4ff',
        stroke: '#101322',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    obstacleContainer.add(obstacleStatusText);

    const entity: RailEntity = {
      config: cfg,
      index,
      hasE,
      solved,
      container,
      letterBoxes,
      letterTexts,
      vowelTileBg,
      vowelText,
      phoneticArc,
      soundPillBg,
      soundPillText,
      flareBar,
      crystalGroup,
      crystalGlow,
      crystalSprite,
      crystalLetter,
      socketX,
      parkedX,
      obstacleContainer,
      obstacleRing,
      obstacleGlow,
      spawnedItem,
      obstacleTitleText,
      obstacleStatusText,
      conduitGraphics,
      conduitPath,
      slabToRailPath,
      interactZone,
    };

    // Wire click/tap AND drag gesture on the rail
    let dragStartX = 0;
    let isPointerDown = false;
    interactZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      pointer.event?.stopPropagation?.();
      isPointerDown = true;
      dragStartX = pointer.x;
    });

    interactZone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!isPointerDown || this.screen !== 'playing') return;
      isPointerDown = false;
      const dx = pointer.x - dragStartX;
      // If dragged left -> snap ON; dragged right -> pull OFF; simple click/tap -> toggle
      let desired: boolean | null = null;
      if (dx < -22) desired = true;
      else if (dx > 22) desired = false;
      this.approachAndToggleRail(entity, desired);
    });

    interactZone.on('pointerout', () => {
      isPointerDown = false;
    });

    return entity;
  }

  private approachAndToggleRail(entity: RailEntity, desiredState: boolean | null): void {
    const dist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      entity.config.railX,
      entity.config.railY + 64
    );

    const doToggle = () => {
      if (desiredState !== null && entity.hasE === desiredState) {
        return;
      }
      this.toggleRail(entity, false);
    };

    // If apprentice is reasonably close, toggle right away; otherwise scurry over smoothly
    if (dist <= 155) {
      doToggle();
    } else {
      this.walkTarget = {
        x: entity.config.railX,
        y: Phaser.Math.Clamp(entity.config.railY + 72, 100, WORLD_HEIGHT - 96),
        onArrive: doToggle,
      };
    }
  }

  private toggleRail(entity: RailEntity, instant: boolean): boolean {
    const stage = STAGES[this.stageIndex];
    const nextHasE = !entity.hasE;

    // Enforce crystal budget in Stage 4 ("The Master Lantern")
    if (nextHasE) {
      const activeCount = this.rails.filter((r) => r.hasE).length;
      if (activeCount >= stage.maxActiveCrystals) {
        this.audio.playShock();
        this.triggerGentleShock(true);
        this.ui.setClue(
          `Chirp! Only ${stage.maxActiveCrystals} "e" crystals can power the room! Pull "e" off another rail first!`
        );
        return false;
      }
    }

    entity.hasE = nextHasE;
    entity.solved = entity.hasE === entity.config.requiresE;

    // Apprentice reach/slide animation
    if (!instant) {
      this.actionLockTimer = 0.42;
      this.playerState = 'slide';
      this.playPlayerAnim('apprentice_slide');
      // Subtle gentle energy shock feedback when snapping/unlatching a charged rail
      this.time.delayedCall(150, () => {
        if (this.screen === 'playing') {
          this.triggerGentleShock(false);
        }
      });
    }

    if (entity.hasE) {
      this.audio.playSnap();
      this.audio.playBeam();
      this.triggerWarmFlare(entity);
    } else {
      this.audio.playRemove();
      this.spawnSparkBurst(entity.config.railX + 60, entity.config.railY, 0x8cc8ff, 10);
    }

    // Highlight matching vowel rune on the central stone slab
    const pair = WORD_PAIRS[entity.config.pairId];
    this.pulseCentralRune(pair.letters[1], entity.hasE);

    // Send a golden energy orb along the conduit from rail to obstacle
    this.spawnConduitPulse(entity.conduitPath, entity.hasE ? 0xffcb5c : 0x7ec2ff, () => {
      if (entity.solved) {
        this.audio.playSolved();
        this.score += 100;
        this.spawnSparkBurst(entity.config.obstacleX, entity.config.obstacleY - 8, 0xffe27a, 18);
        this.ui.setClue(entity.config.clueSolved);
        this.birdState = 'chirp';
        this.birdChirpTimer = 0.55;
        this.playBirdAnim('bird_chirp');
        this.birdTarget = {
          x: entity.config.obstacleX + 70,
          y: entity.config.obstacleY - 58,
        };
        this.checkStageClear();
      } else {
        this.ui.setClue(entity.config.clueUnsolved);
      }
      this.syncHud();
    });

    this.refreshRailVisuals(entity, !instant);
    this.syncHud();

    // If instant (e.g. automated probe via window.game.toggleRail), evaluate clear immediately
    if (instant) {
      if (entity.solved) {
        this.score += 100;
      }
      this.checkStageClear();
      this.syncHud();
    }

    return true;
  }

  private refreshRailVisuals(entity: RailEntity, animate: boolean): void {
    const pair = WORD_PAIRS[entity.config.pairId];
    const tileXs = [-88, -42, 4];

    // Update CVC letter tile boxes
    entity.letterBoxes.forEach((box, idx) => {
      const tx = tileXs[idx];
      box.clear();
      const isVowel = idx === 1;
      if (isVowel && entity.hasE) {
        // Warm glowing long-vowel highlight
        box.fillStyle(0x4a2f0e, 1);
        box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
        box.lineStyle(2.5, 0xffd262, 1);
        box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
      } else if (isVowel) {
        // Cool crisp short-vowel highlight
        box.fillStyle(0x1c2b4a, 1);
        box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
        box.lineStyle(2, 0x80bfff, 0.9);
        box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
      } else {
        box.fillStyle(0x232842, 1);
        box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
        box.lineStyle(1.5, 0x6f7ea8, 0.7);
        box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
      }
    });

    entity.vowelText.setColor(entity.hasE ? '#ffe285' : '#a9d6ff');

    // Update Phonetic Arc from silent 'e' (+48) curving back to middle vowel (-42)
    entity.phoneticArc.clear();
    if (entity.hasE) {
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(48, -24),
        new Phaser.Math.Vector2(3, -64),
        new Phaser.Math.Vector2(-42, -26)
      );
      entity.phoneticArc.lineStyle(5, 0xffaa2b, 0.32);
      curve.draw(entity.phoneticArc, 24);
      entity.phoneticArc.lineStyle(2.5, 0xffe48f, 0.98);
      curve.draw(entity.phoneticArc, 24);
      // Arrowhead pointing right onto the middle vowel
      entity.phoneticArc.fillStyle(0xffe48f, 1);
      entity.phoneticArc.fillTriangle(-42, -23, -34, -33, -48, -33);
    }

    // Floating phonetic sound pill above the vowel
    const soundLabel = entity.hasE
      ? `${pair.longWord}  ${pair.longSound}`
      : `${pair.shortWord}  ${pair.shortSound}`;
    entity.soundPillText.setText(soundLabel);
    entity.soundPillText.setColor(entity.hasE ? '#ffe699' : '#c2e0ff');

    entity.soundPillBg.clear();
    const pillW = Math.max(82, entity.soundPillText.width + 18);
    entity.soundPillBg.fillStyle(entity.hasE ? 0x3b2409 : 0x18233d, 0.92);
    entity.soundPillBg.fillRoundedRect(-42 - pillW / 2, -67, pillW, 24, 12);
    entity.soundPillBg.lineStyle(1.5, entity.hasE ? 0xffcb5c : 0x76b4f5, 0.85);
    entity.soundPillBg.strokeRoundedRect(-42 - pillW / 2, -67, pillW, 24, 12);

    // Slide the 'e' crystal into socket (left) or parked slot (right)
    const targetCrystalX = entity.hasE ? entity.socketX : entity.parkedX;
    if (animate) {
      this.tweens.add({
        targets: entity.crystalGroup,
        x: targetCrystalX,
        duration: 200,
        ease: 'Back.easeOut',
      });
    } else {
      entity.crystalGroup.x = targetCrystalX;
    }
    entity.crystalGlow.setAlpha(entity.hasE ? 0.85 : 0.22);
    entity.crystalSprite.setAlpha(entity.hasE ? 1 : 0.78);

    // Morph the spawned object sprite (Frame 0 = short vowel, Frame 1 = silent-e long vowel)
    entity.spawnedItem.setFrame(entity.hasE ? 1 : 0);
    if (animate) {
      entity.spawnedItem.setScale(0.12);
      this.tweens.add({
        targets: entity.spawnedItem,
        scaleX: 0.22,
        scaleY: 0.22,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }

    // Update Obstacle Workstation Ring & Status
    entity.obstacleRing.clear();
    if (entity.solved) {
      entity.obstacleRing.fillStyle(0x1f3328, 0.88);
      entity.obstacleRing.fillCircle(0, -6, 52);
      entity.obstacleRing.lineStyle(4, 0x7df2a4, 0.95);
      entity.obstacleRing.strokeCircle(0, -6, 52);
      entity.obstacleRing.lineStyle(2, 0xffe48f, 0.75);
      entity.obstacleRing.strokeCircle(0, -6, 44);
      entity.obstacleGlow.setAlpha(0.75);
      entity.obstacleStatusText.setText(
        `✓ ${entity.hasE ? pair.longLabel : pair.shortLabel} Ready!`
      );
      entity.obstacleStatusText.setColor('#9bf7b8');
    } else {
      entity.obstacleRing.fillStyle(0x1a1e36, 0.9);
      entity.obstacleRing.fillCircle(0, -6, 52);
      entity.obstacleRing.lineStyle(3, 0xc89643, 0.8);
      entity.obstacleRing.strokeCircle(0, -6, 52);
      entity.obstacleGlow.setAlpha(0.2);
      entity.obstacleStatusText.setText(entity.config.obstacleNeedHint);
      entity.obstacleStatusText.setColor('#ffd48a');
    }

    // Redraw glowing brass conduit pipe
    this.drawConduit(entity);
  }

  private drawConduit(entity: RailEntity): void {
    const g = entity.conduitGraphics;
    g.clear();

    // Pipe from Central Rune Slab to Rail
    g.lineStyle(8, 0x26211c, 0.85);
    g.beginPath();
    g.moveTo(entity.slabToRailPath[0].x, entity.slabToRailPath[0].y);
    for (let i = 1; i < entity.slabToRailPath.length; i++) {
      g.lineTo(entity.slabToRailPath[i].x, entity.slabToRailPath[i].y);
    }
    g.strokePath();

    const slabPipeColor = entity.solved ? 0xffcf63 : entity.hasE ? 0xd99838 : 0x56648c;
    g.lineStyle(3, slabPipeColor, entity.solved ? 0.95 : 0.65);
    g.beginPath();
    g.moveTo(entity.slabToRailPath[0].x, entity.slabToRailPath[0].y);
    for (let i = 1; i < entity.slabToRailPath.length; i++) {
      g.lineTo(entity.slabToRailPath[i].x, entity.slabToRailPath[i].y);
    }
    g.strokePath();

    // Pipe from Rail down to Obstacle Workstation
    g.lineStyle(10, 0x221d18, 0.9);
    g.beginPath();
    g.moveTo(entity.conduitPath[0].x, entity.conduitPath[0].y);
    g.lineTo(entity.conduitPath[1].x, entity.conduitPath[1].y);
    g.strokePath();

    const obsPipeColor = entity.solved ? 0x7df2a4 : entity.hasE ? 0xffbf4d : 0x6274a3;
    g.lineStyle(4, obsPipeColor, entity.solved ? 0.95 : 0.72);
    g.beginPath();
    g.moveTo(entity.conduitPath[0].x, entity.conduitPath[0].y);
    g.lineTo(entity.conduitPath[1].x, entity.conduitPath[1].y);
    g.strokePath();
  }

  // ===== WARM FLARE VFX, RUNE SLAB & GENTLE SHOCK =====

  private triggerWarmFlare(entity: RailEntity): void {
    // Bright amber flash rippling down the rail from right ('e') to left (vowel)
    entity.flareBar.setAlpha(0.85);
    this.tweens.add({
      targets: entity.flareBar,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
    });

    // Traveling amber sparkle wave from 'e' socket back to the middle vowel
    for (let i = 0; i < 6; i++) {
      const startX = entity.config.railX + 48 - i * 16;
      const startY = entity.config.railY + Phaser.Math.Between(-12, 12);
      this.time.delayedCall(i * 35, () => {
        this.spawnSparkBurst(startX, startY, 0xffd56b, 4);
      });
    }
  }

  private pulseCentralRune(vowel: VowelLetter, isLong: boolean): void {
    this.runeWaveRadius = 24;
    this.runeWaveAlpha = 0.85;
    this.tweens.add({
      targets: this.runeSlabGlow,
      scaleX: 3.1,
      scaleY: 3.1,
      alpha: 0.7,
      duration: 180,
      yoyo: true,
      ease: 'Sine.easeOut',
    });

    const txt = this.runeLetterHighlights[vowel];
    if (txt) {
      txt.setColor(isLong ? '#fff6c4' : '#9ed4ff');
      txt.setAlpha(0);
      this.tweens.add({
        targets: txt,
        alpha: 1,
        scaleX: 1.55,
        scaleY: 1.55,
        duration: 240,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }
  }

  private hammerRuneSlab(): void {
    this.audio.playRuneHammer();
    this.runeWaveRadius = 18;
    this.runeWaveAlpha = 0.95;
    this.spawnSparkBurst(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y - 10, 0xffd670, 14);
    this.chirpClue();
  }

  private triggerGentleShock(playSfx: boolean): void {
    if (this.shockCooldown > 0) return;
    this.shockTimer = 0.26;
    this.shockCooldown = 0.65;
    if (playSfx) {
      this.audio.playShock();
    } else {
      // Soft feedback tingle when snapping a charged rail
      this.audio.playShock();
    }

    if (this.playerState !== 'shock') {
      this.playerState = 'shock';
      this.actionLockTimer = 0.3;
      this.playPlayerAnim('apprentice_shock');
    }

    this.spawnSparkBurst(this.player.x, this.player.y - 34, 0x99e6ff, 8);
    this.spawnSparkBurst(this.player.x, this.player.y - 34, 0xffd570, 6);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
  }

  private spawnSparkBurst(x: number, y: number, tint: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const sp = this.add
        .image(x, y, tint === 0x99e6ff ? 'glow_cyan' : 'glow_spark')
        .setScale(Phaser.Math.FloatBetween(0.35, 0.85))
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(45);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(22, 68);
      this.tweens.add({
        targets: sp,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scaleX: 0.08,
        scaleY: 0.08,
        duration: Phaser.Math.Between(300, 560),
        ease: 'Cubic.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  private spawnConduitPulse(
    points: Phaser.Math.Vector2[],
    tint: number,
    onArrive?: () => void
  ): void {
    const sprite = this.add
      .image(points[0].x, points[0].y, tint === 0x7ec2ff ? 'glow_cyan' : 'glow_amber')
      .setScale(0.52)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(22);
    this.conduitPulses.push({
      sprite,
      points,
      t: 0,
      speed: 2.8,
      onArrive,
    });
  }

  private handleInteractKey(): void {
    if (this.screen === 'title') {
      this.startGame();
      return;
    }
    if (this.screen === 'stageclear' || this.screen === 'gameover') {
      this.nextStage();
      return;
    }
    if (this.screen !== 'playing') return;

    this.audio.unlockAndStartBgm();

    // Check proximity to nearest word rail first
    let bestRail: RailEntity | null = null;
    let bestDist = 175;
    for (const r of this.rails) {
      const d = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        r.config.railX,
        r.config.railY + 20
      );
      if (d < bestDist) {
        bestDist = d;
        bestRail = r;
      }
    }

    if (bestRail) {
      this.toggleRail(bestRail, false);
      return;
    }

    // Otherwise check proximity to central Rune Slab
    const slabDist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      RUNE_SLAB_POS.x,
      RUNE_SLAB_POS.y
    );
    if (slabDist < 145) {
      this.hammerRuneSlab();
      return;
    }

    // Fallback: ask Brass Bird for a clue
    this.chirpClue();
  }

  private checkStageClear(): void {
    if (this.stageClearScheduled || this.screen !== 'playing') return;
    if (this.rails.length > 0 && this.rails.every((r) => r.solved)) {
      this.stageClearScheduled = true;
      const stage = STAGES[this.stageIndex];
      const isFinal = this.stageIndex + 1 >= STAGES.length;
      this.score += 200;

      this.time.delayedCall(650, () => {
        if (this.screen !== 'playing') return;
        this.audio.playStageClear();
        this.screen = isFinal ? 'gameover' : 'stageclear';
        this.ui.showStageClear(stage, isFinal, this.score);
      });
    }
  }

  private syncHud(): void {
    const stage = STAGES[this.stageIndex];
    const solvedCount = this.rails.filter((r) => r.solved).length;
    const activeCrystals = this.rails.filter((r) => r.hasE).length;
    this.ui.updateStageHud(stage, solvedCount, activeCrystals);
  }

  // ===== MAIN UPDATE LOOP =====

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Update ambient dust sparkles
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      if (m.sprite.y < 54) {
        m.sprite.y = WORLD_HEIGHT - 64;
        m.sprite.x = Phaser.Math.Between(60, WORLD_WIDTH - 60);
      }
      if (m.sprite.x < 48) m.sprite.x = WORLD_WIDTH - 52;
      if (m.sprite.x > WORLD_WIDTH - 48) m.sprite.x = 52;
      m.sprite.setAlpha(m.baseAlpha * (0.65 + 0.35 * Math.sin(this.elapsed * 2.2 + m.phase)));
    }

    // Update central rune slab shockwave ring
    this.runeWaveGraphics.clear();
    if (this.runeWaveAlpha > 0.01) {
      this.runeWaveRadius += 210 * dt;
      this.runeWaveAlpha = Math.max(0, this.runeWaveAlpha - 1.45 * dt);
      this.runeWaveGraphics.lineStyle(4, 0xffd56b, this.runeWaveAlpha);
      this.runeWaveGraphics.strokeCircle(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y, this.runeWaveRadius);
    }

    // Update traveling conduit energy pulses
    for (let i = this.conduitPulses.length - 1; i >= 0; i--) {
      const p = this.conduitPulses[i];
      p.t += p.speed * dt;
      if (p.t >= 1) {
        p.sprite.destroy();
        this.conduitPulses.splice(i, 1);
        p.onArrive?.();
      } else {
        const start = p.points[0];
        const end = p.points[p.points.length - 1];
        p.sprite.x = Phaser.Math.Linear(start.x, end.x, p.t);
        p.sprite.y = Phaser.Math.Linear(start.y, end.y, p.t);
      }
    }

    // Gentle hover bob on spawned items & subtle glow pulse
    for (const r of this.rails) {
      r.spawnedItem.y = -8 + Math.sin(this.elapsed * 2.6 + r.index * 1.4) * 3.5;
    }

    // Update player movement & gentle shock pause
    this.updatePlayer(dt);

    // Update Brass Bird companion following smoothly
    this.updateBird(dt);
  }

  private updatePlayer(dt: number): void {
    if (this.shockTimer > 0) this.shockTimer = Math.max(0, this.shockTimer - dt);
    if (this.shockCooldown > 0) this.shockCooldown = Math.max(0, this.shockCooldown - dt);
    if (this.actionLockTimer > 0) this.actionLockTimer = Math.max(0, this.actionLockTimer - dt);

    let vx = 0;
    let vy = 0;

    if (this.screen === 'playing') {
      // Keyboard input
      if (this.cursors?.left.isDown || this.keys?.a.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.keys?.s.isDown) vy += 1;

      // Hardware Gamepad support
      const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
        const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
        vx += ax;
        vy += ay;
        const aPressed = Boolean(pad.buttons[0]?.pressed);
        if (aPressed && !this.gamepadInteractLatch) {
          this.handleInteractKey();
        }
        this.gamepadInteractLatch = aPressed;
        const yPressed = Boolean(pad.buttons[3]?.pressed);
        if (yPressed && !this.gamepadClueLatch) {
          this.chirpClue();
        }
        this.gamepadClueLatch = yPressed;
      }

      if (vx !== 0 || vy !== 0) {
        this.walkTarget = null;
        const len = Math.hypot(vx, vy);
        vx = (vx / len) * PLAYER_SPEED;
        vy = (vy / len) * PLAYER_SPEED;
      } else if (this.walkTarget) {
        const dx = this.walkTarget.x - this.player.x;
        const dy = this.walkTarget.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 10) {
          const cb = this.walkTarget.onArrive;
          this.walkTarget = null;
          cb?.();
        } else {
          vx = (dx / dist) * PLAYER_SPEED;
          vy = (dy / dist) * PLAYER_SPEED;
        }
      }
    }

    // Gentle shock briefly pauses sliding/movement speed!
    if (this.shockTimer > 0) {
      vx *= 0.12;
      vy *= 0.12;
    }

    this.player.setVelocity(vx, vy);

    // Keep player smoothly pushed outside central stone Rune Slab ellipse
    const dxSlab = this.player.x - RUNE_SLAB_POS.x;
    const dySlab = this.player.y - RUNE_SLAB_POS.y;
    const slabDist = Math.hypot(dxSlab, dySlab);
    const minSlabDist = 88;
    if (slabDist > 0.001 && slabDist < minSlabDist) {
      this.player.x = RUNE_SLAB_POS.x + (dxSlab / slabDist) * minSlabDist;
      this.player.y = RUNE_SLAB_POS.y + (dySlab / slabDist) * minSlabDist;
    }

    // Update shadow and handheld lantern glow
    this.playerShadow.setPosition(this.player.x, this.player.y + 2);
    const lanternOffsetX = this.player.flipX ? 20 : -20;
    this.playerLanternGlow.setPosition(this.player.x + lanternOffsetX, this.player.y - 34);
    this.playerLanternGlow.setAlpha(0.46 + 0.1 * Math.sin(this.elapsed * 5.2));

    // Animation state & gait speed sync
    if (this.actionLockTimer <= 0) {
      const speed = Math.hypot(vx, vy);
      if (speed > 12) {
        if (vx < -8) this.player.setFlipX(true);
        else if (vx > 8) this.player.setFlipX(false);

        if (this.playerState !== 'walk') {
          this.playerState = 'walk';
          this.playPlayerAnim('apprentice_walk');
        }
        const meta = this.animMeta['apprentice_walk'];
        const cycle = meta?.cycleSeconds ?? 0.8;
        const stride = meta?.strideHeights ?? 0.9;
        const rate = Phaser.Math.Clamp(
          (speed * cycle) / (stride * PLAYER_ON_SCREEN_H),
          0.6,
          2.0
        );
        this.player.anims.timeScale = rate;
      } else if (this.playerState !== 'idle') {
        this.playerState = 'idle';
        this.playPlayerAnim('apprentice_idle');
      }
    }
  }

  private updateBird(dt: number): void {
    if (this.birdChirpTimer > 0) {
      this.birdChirpTimer = Math.max(0, this.birdChirpTimer - dt);
    } else {
      // Gently follow near apprentice's shoulder
      this.birdTarget.x = this.player.x + (this.player.flipX ? -56 : 56);
      this.birdTarget.y = this.player.y - 52;
    }

    const dx = this.birdTarget.x - this.bird.x;
    const dy = this.birdTarget.y - this.bird.y;
    this.bird.x += dx * Math.min(1, 3.8 * dt);
    this.bird.y += dy * Math.min(1, 3.8 * dt) + Math.sin(this.elapsed * 4.2) * 0.25;

    if (dx < -4) this.bird.setFlipX(true);
    else if (dx > 4) this.bird.setFlipX(false);

    this.birdGlow.setPosition(this.bird.x, this.bird.y - 10);
  }

  // ===== DETERMINISTIC STATE SNAPSHOT =====

  getStateSnapshot(): GameStateSnapshot {
    const stage = STAGES[this.stageIndex] ?? STAGES[0];
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      stageIndex: this.stageIndex,
      stageTitle: stage.title,
      solvedCount: this.rails.filter((r) => r.solved).length,
      totalCount: this.rails.length,
      activeCrystals: this.rails.filter((r) => r.hasE).length,
      maxActiveCrystals: stage.maxActiveCrystals,
      player: {
        x: Math.round(this.player?.x ?? RUNE_SLAB_POS.x),
        y: Math.round(this.player?.y ?? RUNE_SLAB_POS.y),
        shocked: this.shockTimer > 0,
      },
      rails: this.rails.map((r) => {
        const pair = WORD_PAIRS[r.config.pairId];
        return {
          id: r.config.id,
          word: r.hasE ? pair.longWord : pair.shortWord,
          hasE: r.hasE,
          requiresE: r.config.requiresE,
          solved: r.solved,
        };
      }),
    };
  }
}
