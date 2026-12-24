import Phaser from 'phaser';
import {
  DecidingInfo,
  GameScreen,
  GameStateSnapshot,
  ShelfBayDef,
  SummaryData,
  WaveDef,
} from '../types';
import {
  WAVES,
  buildSortingHint,
  findCorrectBayIndex,
  findDecidingInfo,
  isWordInBay,
  ordinalLabel,
} from '../words';
import {
  isMuted,
  playBreeze,
  playClick,
  playCorrect,
  playLens,
  playLevelUp,
  playSlide,
  playWrong,
  toggleMute,
  unlockAndStartBgm,
} from '../audio';

interface ConveyorBook {
  id: number;
  word: string;
  correctBay: number;
  coverFrame: number;
  progress: number; // 0 (left) -> 1 (overflow right)
  laneOffset: number;
  bobPhase: number;
  returning: boolean;
  dragging: boolean;
  container: Phaser.GameObjects.Container;
  glowRing: Phaser.GameObjects.Graphics;
  bookSprite: Phaser.GameObjects.Sprite;
  labelText: Phaser.GameObjects.Text;
  wordWidth: number;
}

interface ShelfBayVisual {
  index: number;
  def: ShelfBayDef;
  x: number;
  y: number;
  w: number;
  h: number;
  sortedCount: number;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  highlightGfx: Phaser.GameObjects.Graphics;
  leftBookend: Phaser.GameObjects.Image;
  rightBookend: Phaser.GameObjects.Image;
  leftGlow: Phaser.GameObjects.Arc;
  rightGlow: Phaser.GameObjects.Arc;
  guideText: Phaser.GameObjects.Text;
  keyBadge: Phaser.GameObjects.Text;
  shelfBooksContainer: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Zone;
}

interface DustMote {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

interface WindStreak {
  gfx: Phaser.GameObjects.Rectangle;
  speed: number;
}

interface FloatingMagicStack {
  sprite: Phaser.GameObjects.Image;
  angle: number;
  radiusX: number;
  radiusY: number;
}

export interface SceneCallbacks {
  onReady: () => void;
  onSummary: (data: SummaryData) => void;
  onHighScore: (score: number) => void;
  getHighScore: () => number;
}

export class LibraryScene extends Phaser.Scene {
  private callbacks!: SceneCallbacks;

  // Game state
  private screen: GameScreen = 'title';
  private endlessMode = false;
  private paused = false;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private booksSorted = 0;
  private attempts = 0;
  private waveIndex = 0;
  private waveSorted = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private selectedBay = 0;
  private magicStacks = 0;

  // Timers & simulation
  private simTime = 0;
  private spawnTimer = 0;
  private nextBookId = 1;
  private wordBag: Array<{ word: string; bayIndex: number }> = [];
  private breezeTimer = 9;
  private breezeRemaining = 0;
  private speedBoostRemaining = 0;
  private hintRemaining = 0;
  private bannerRemaining = 0;
  private gamepadCooldown = 0;
  private lastGamepadA = false;

  // Layout geometry
  private viewW = 1280;
  private viewH = 720;
  private conveyorY = 470;
  private conveyorLeft = 80;
  private conveyorRight = 1140;
  private conveyorH = 104;
  private shelfY = 235;
  private shelfH = 152;
  private librarianY = 635;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private sunbeamGfx!: Phaser.GameObjects.Graphics;
  private dustMotes: DustMote[] = [];
  private windStreaks: WindStreak[] = [];
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private rollerGfx!: Phaser.GameObjects.Graphics;
  private rollerOffset = 0;
  private overflowBellGfx!: Phaser.GameObjects.Graphics;
  private overflowLabel!: Phaser.GameObjects.Text;

  private bays: ShelfBayVisual[] = [];
  private books: ConveyorBook[] = [];
  private activeBookId: number | null = null;
  private draggedBook: ConveyorBook | null = null;

  private librarian!: Phaser.GameObjects.Image;
  private librarianTargetX = 640;
  private librarianHop = 0;
  private floatingStacks: FloatingMagicStack[] = [];

  // Magnifying lens & deciding-letter loupe
  private lensContainer!: Phaser.GameObjects.Container;
  private lensSprite!: Phaser.GameObjects.Image;
  private loupeContainer!: Phaser.GameObjects.Container;
  private loupeBg!: Phaser.GameObjects.Graphics;
  private loupeTitle!: Phaser.GameObjects.Text;
  private loupeLettersContainer!: Phaser.GameObjects.Container;
  private lastLensSignature = '';

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudLeftBg!: Phaser.GameObjects.Graphics;
  private hudCenterBg!: Phaser.GameObjects.Graphics;
  private hudRightBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Contextual banners
  private eventBannerContainer!: Phaser.GameObjects.Container;
  private eventBannerBg!: Phaser.GameObjects.Graphics;
  private eventBannerText!: Phaser.GameObjects.Text;

  private hintContainer!: Phaser.GameObjects.Container;
  private hintBg!: Phaser.GameObjects.Graphics;
  private hintText!: Phaser.GameObjects.Text;

  // Resize & input bindings
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private keyDownBound?: (ev: KeyboardEvent) => void;

  constructor() {
    super('LibraryScene');
  }

  public setCallbacks(callbacks: SceneCallbacks): void {
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('library_bg', 'assets/backgrounds/library_bg.png');
    this.load.image('librarian', 'assets/sprites/librarian.png');
    this.load.spritesheet('book_covers', 'assets/sprites/book_covers_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('bookend', 'assets/sprites/bookend.png');
    this.load.image('magnifying_lens', 'assets/sprites/magnifying_lens.png');
    this.load.image('magic_stack', 'assets/sprites/magic_stack.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.paused = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.booksSorted = 0;
    this.attempts = 0;
    this.waveIndex = 0;
    this.waveSorted = 0;
    this.lives = this.maxLives;
    this.selectedBay = 0;
    this.magicStacks = 0;
    this.simTime = 0;
    this.spawnTimer = 0.6;
    this.breezeTimer = 8;
    this.breezeRemaining = 0;
    this.speedBoostRemaining = 0;
    this.hintRemaining = 0;
    this.bannerRemaining = 0;
    this.books = [];
    this.bays = [];
    this.dustMotes = [];
    this.windStreaks = [];
    this.floatingStacks = [];
    this.activeBookId = null;
    this.draggedBook = null;
    this.lastLensSignature = '';

    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // 1. Background + sunlit motes
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'library_bg').setDepth(0);
    this.sunbeamGfx = this.add.graphics().setDepth(1);
    this.createDustMotes();
    this.createWindStreaks();

    // 2. Conveyor graphics
    this.conveyorGfx = this.add.graphics().setDepth(4);
    this.rollerGfx = this.add.graphics().setDepth(5);
    this.overflowBellGfx = this.add.graphics().setDepth(6);
    this.overflowLabel = this.add
      .text(0, 0, 'RETURN\nCHUTE', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '10px',
        color: '#fce6b4',
        stroke: '#3c1e0c',
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(7);

    // 3. Junior Head-Librarian
    this.librarian = this.add.image(this.viewW / 2, this.librarianY, 'librarian').setDepth(18);

    // 4. Magnifying Lens & Deciding-Letter Loupe
    this.lensContainer = this.add.container(0, 0).setDepth(32).setVisible(false);
    this.lensSprite = this.add.image(0, 0, 'magnifying_lens').setOrigin(0.32, 0.32);
    this.lensContainer.add(this.lensSprite);

    this.loupeContainer = this.add.container(0, 0).setDepth(33).setVisible(false);
    this.loupeBg = this.add.graphics();
    this.loupeTitle = this.add
      .text(0, -34, '2ND LETTER', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#ffe69a',
      })
      .setOrigin(0.5);
    this.loupeLettersContainer = this.add.container(0, 4);
    this.loupeContainer.add([this.loupeBg, this.loupeTitle, this.loupeLettersContainer]);

    // 5. HUD & Contextual Banners
    this.createHud();
    this.createBanners();

    // 6. Build initial Wave 1 shelves so the live world looks rich behind Title overlay
    this.buildWaveBays(this.getCurrentWave());
    this.layoutScene(this.viewW, this.viewH);

    // 7. Pointer drag-drop & keyboard bindings
    this.setupInputs();

    // 8. Responsive resize listener with cleanup
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
      if (this.keyDownBound) {
        window.removeEventListener('keydown', this.keyDownBound);
        this.keyDownBound = undefined;
      }
    });

    this.callbacks?.onReady();
  }

  private getCurrentWave(): WaveDef {
    const idx = this.waveIndex % WAVES.length;
    const base = WAVES[idx];
    if (this.waveIndex < WAVES.length) return base;
    // Endless mode escalation
    const loop = Math.floor(this.waveIndex / WAVES.length);
    return {
      ...base,
      waveNumber: this.waveIndex + 1,
      title: `${base.title} +${loop}`,
      baseSpeed: Math.min(0.115, base.baseSpeed + loop * 0.012),
      spawnInterval: Math.max(2.3, base.spawnInterval - loop * 0.35),
      breezeEnabled: true,
    };
  }

  public startNewGame(endless = false): void {
    unlockAndStartBgm();
    playClick();

    this.endlessMode = endless;
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.booksSorted = 0;
    this.attempts = 0;
    this.waveIndex = 0;
    this.waveSorted = 0;
    this.lives = this.maxLives;
    this.selectedBay = 0;
    this.magicStacks = 0;
    this.breezeRemaining = 0;
    this.breezeTimer = 8.5;
    this.speedBoostRemaining = 0;
    this.hintRemaining = 0;
    this.bannerRemaining = 0;
    this.lastLensSignature = '';

    this.clearBooks();
    this.clearFloatingStacks();

    const wave = this.getCurrentWave();
    this.buildWaveBays(wave);
    this.refillWordBag(wave);
    this.layoutScene(this.viewW, this.viewH);

    // Spawn first book immediately so gameplay starts briskly
    this.spawnBook(0.14);
    this.spawnTimer = wave.spawnInterval * 0.72;
    this.showEventBanner(`Wave 1: ${wave.title} (${wave.skillLabel})`, 0x5c7c4e, 2.4);
    this.refreshHud();
    this.updateMagnifyingLens(true);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getStateSnapshot(): GameStateSnapshot {
    const wave = this.getCurrentWave();
    const active = this.getActiveBook();
    return {
      screen: this.screen,
      score: this.score,
      streak: this.streak,
      bestStreak: this.bestStreak,
      wave: wave.waveNumber,
      booksSorted: this.booksSorted,
      waveSorted: this.waveSorted,
      waveTarget: wave.targetBooks,
      lives: this.lives,
      maxLives: this.maxLives,
      selectedBay: this.selectedBay,
      activeWord: active ? active.word : null,
      activeCorrectBay: active ? active.correctBay : -1,
      breezeActive: this.breezeRemaining > 0,
      speedBoostActive: this.speedBoostRemaining > 0,
      magicStacks: this.magicStacks,
      muted: isMuted(),
      player: {
        x: Math.round(this.librarian ? this.librarian.x : this.viewW / 2),
        y: Math.round(this.librarian ? this.librarian.y : this.librarianY),
      },
    };
  }

  public sim(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(dt);
    }
  }

  public placeActiveBookInBay(bayIndex: number): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (bayIndex < 0 || bayIndex >= this.bays.length) return false;
    this.selectBay(bayIndex, false);
    const active = this.getActiveBook();
    if (!active || active.returning) return false;
    return this.attemptSort(active, bayIndex);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Animate sunlit dust motes on all screens
    for (const m of this.dustMotes) {
      const gustMult = this.breezeRemaining > 0 ? 4.2 : 1;
      m.gfx.x += m.vx * gustMult * dt;
      m.gfx.y += (m.vy + Math.sin(this.simTime * 1.4 + m.phase) * 4) * dt;
      m.gfx.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(this.simTime * 2 + m.phase));
      if (m.gfx.x > this.viewW + 12) m.gfx.x = -12;
      if (m.gfx.y > this.viewH + 12) m.gfx.y = -12;
      if (m.gfx.y < -12) m.gfx.y = this.viewH + 12;
    }

    // Wind streaks during breezy gusts
    for (const s of this.windStreaks) {
      if (this.breezeRemaining > 0) {
        s.gfx.setVisible(true);
        s.gfx.x += s.speed * dt;
        s.gfx.alpha = Math.min(0.45, this.breezeRemaining * 0.25);
        if (s.gfx.x > this.viewW + 120) {
          s.gfx.x = -120;
          s.gfx.y = this.conveyorY - 120 + Math.random() * 240;
        }
      } else {
        s.gfx.setVisible(false);
      }
    }

    // Librarian smooth glide & cozy idle bob
    if (this.librarian) {
      const targetBay = this.bays[this.selectedBay];
      if (targetBay) {
        this.librarianTargetX = targetBay.x;
      }
      this.librarian.x += (this.librarianTargetX - this.librarian.x) * Math.min(1, dt * 11);
      if (this.librarianHop > 0) {
        this.librarianHop = Math.max(0, this.librarianHop - dt * 4.5);
      }
      const hopY = Math.sin(this.librarianHop * Math.PI) * 16;
      const idleBob = Math.sin(this.simTime * 3.1) * 2.5;
      this.librarian.y = this.librarianY + idleBob - hopY;
    }

    // Orbiting magic stacks around the librarian
    for (let i = 0; i < this.floatingStacks.length; i++) {
      const fs = this.floatingStacks[i];
      fs.angle += dt * (1.2 + i * 0.15);
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const offsetX = side * (64 + tier * 34) + Math.cos(fs.angle) * 7;
      const offsetY = -10 + Math.sin(fs.angle * 1.4) * 7 - tier * 10;
      fs.sprite.x = this.librarian.x + offsetX;
      fs.sprite.y = this.librarianY + offsetY;
      fs.sprite.rotation = Math.sin(fs.angle) * 0.08;
    }

    // Animate conveyor rollers
    const wave = this.getCurrentWave();
    const breezeMult = this.breezeRemaining > 0 ? 1.48 : 1.0;
    const boostMult = this.speedBoostRemaining > 0 ? 1.08 : 1.0;
    const rollerSpeed = this.screen === 'playing' ? 42 * breezeMult * boostMult : 18;
    this.rollerOffset = (this.rollerOffset + rollerSpeed * dt) % 36;
    this.drawConveyorRollers();

    // Update bookend glow pulse
    for (const bay of this.bays) {
      const isSelected = bay.index === this.selectedBay && this.screen === 'playing';
      const pulse = 0.25 + 0.14 * Math.sin(this.simTime * 3.4 + bay.index);
      bay.leftGlow.alpha = isSelected ? 0.55 + 0.18 * Math.sin(this.simTime * 5) : pulse;
      bay.rightGlow.alpha = bay.leftGlow.alpha;
    }

    if (this.screen !== 'playing') return;

    // Poll hardware gamepad
    this.pollGamepad(dt);

    // Timers
    if (this.speedBoostRemaining > 0) {
      this.speedBoostRemaining = Math.max(0, this.speedBoostRemaining - dt);
    }

    if (this.hintRemaining > 0) {
      this.hintRemaining = Math.max(0, this.hintRemaining - dt);
      if (this.hintRemaining === 0) {
        this.hintContainer.setVisible(false);
      }
    }

    if (this.bannerRemaining > 0) {
      this.bannerRemaining = Math.max(0, this.bannerRemaining - dt);
      if (this.bannerRemaining === 0) {
        this.eventBannerContainer.setVisible(false);
      }
    }

    // Breezy gusts event (Wave 2+)
    if (wave.breezeEnabled) {
      if (this.breezeRemaining > 0) {
        this.breezeRemaining = Math.max(0, this.breezeRemaining - dt);
      } else {
        this.breezeTimer -= dt;
        if (this.breezeTimer <= 0) {
          this.breezeRemaining = 4.6;
          this.breezeTimer = 13 + Math.random() * 5;
          playBreeze();
          this.showEventBanner('✦ Sunlit Breeze! +25 Gust Bonus ✦', 0x3b727a, 3.0);
        }
      }
    }

    // Spawn books on conveyor
    this.spawnTimer -= dt;
    const maxOnBelt = Math.min(4, 2 + Math.floor(this.waveIndex / 2));
    if (this.spawnTimer <= 0 && this.books.length < maxOnBelt) {
      const canSpawn = this.books.every((b) => b.progress > 0.2);
      if (canSpawn) {
        this.spawnBook(0.02);
        this.spawnTimer = wave.spawnInterval;
      }
    }
    if (this.books.length === 0) {
      this.spawnBook(0.08);
      this.spawnTimer = wave.spawnInterval * 0.85;
    }

    // Advance conveyor books
    const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
    const speed = wave.baseSpeed * breezeMult;
    const overflowed: ConveyorBook[] = [];

    for (const book of this.books) {
      if (!book.dragging && !book.returning) {
        book.progress += speed * dt;
        const bx = this.conveyorLeft + book.progress * beltSpan;
        const breezeBob =
          this.breezeRemaining > 0
            ? Math.sin(this.simTime * 7.5 + book.bobPhase) * 9
            : Math.sin(this.simTime * 2.8 + book.bobPhase) * 3;
        book.container.x = bx;
        book.container.y = this.conveyorY + book.laneOffset + breezeBob;
        book.container.rotation =
          this.breezeRemaining > 0 ? Math.sin(this.simTime * 6 + book.bobPhase) * 0.065 : 0;

        if (book.progress >= 1.0) {
          overflowed.push(book);
        }
      }
    }

    for (const book of overflowed) {
      this.handleOverflow(book);
    }

    // Ensure active book is the rightmost non-returning book if current active is gone
    this.ensureActiveBook();
    this.updateBookHighlights();
    this.updateOverflowBell();
    this.updateMagnifyingLens(false);
  }

  private ensureActiveBook(): void {
    const existing = this.books.find((b) => b.id === this.activeBookId);
    if (existing) return;
    let best: ConveyorBook | null = null;
    for (const b of this.books) {
      if (!best || b.progress > best.progress) {
        best = b;
      }
    }
    this.activeBookId = best ? best.id : null;
  }

  private getActiveBook(): ConveyorBook | null {
    this.ensureActiveBook();
    return this.books.find((b) => b.id === this.activeBookId) ?? null;
  }

  private updateBookHighlights(): void {
    for (const book of this.books) {
      const isActive = book.id === this.activeBookId;
      book.glowRing.setVisible(isActive);
      if (isActive) {
        const pulse = 1 + 0.04 * Math.sin(this.simTime * 6);
        book.glowRing.setScale(pulse);
      }
    }
  }

  private updateOverflowBell(): void {
    let maxProgress = 0;
    for (const b of this.books) {
      if (b.progress > maxProgress) maxProgress = b.progress;
    }
    const danger = maxProgress > 0.78;
    const cx = this.conveyorRight + 32;
    const cy = this.conveyorY;
    this.overflowBellGfx.clear();
    const fill = danger
      ? Math.sin(this.simTime * 16) > 0
        ? 0xd94e34
        : 0xb03a24
      : 0x8b5a2b;
    this.overflowBellGfx.fillStyle(fill, 0.92);
    this.overflowBellGfx.fillRoundedRect(cx - 28, cy - 36, 56, 72, 12);
    this.overflowBellGfx.lineStyle(3, danger ? 0xffe082 : 0xd4a54c, 1);
    this.overflowBellGfx.strokeRoundedRect(cx - 28, cy - 36, 56, 72, 12);
    this.overflowLabel.setPosition(cx, cy);
  }

  private createDustMotes(): void {
    for (let i = 0; i < 24; i++) {
      const r = 1.6 + Math.random() * 2.4;
      const mote = this.add
        .circle(Math.random() * this.viewW, Math.random() * this.viewH, r, 0xfff0b8, 0.45)
        .setDepth(2);
      this.dustMotes.push({
        gfx: mote,
        vx: 10 + Math.random() * 14,
        vy: 4 + Math.random() * 6,
        baseAlpha: 0.25 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private createWindStreaks(): void {
    for (let i = 0; i < 10; i++) {
      const rect = this.add
        .rectangle(
          Math.random() * this.viewW,
          this.viewH * 0.55 + (Math.random() - 0.5) * 180,
          70 + Math.random() * 80,
          3,
          0xfff3c4,
          0.35
        )
        .setDepth(25)
        .setVisible(false);
      this.windStreaks.push({
        gfx: rect,
        speed: 420 + Math.random() * 240,
      });
    }
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(40);
    this.hudLeftBg = this.add.graphics();
    this.hudCenterBg = this.add.graphics();
    this.hudRightBg = this.add.graphics();

    const styleBase: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#fff6de',
    };

    this.scoreText = this.add.text(0, 0, 'Score: 0', {
      ...styleBase,
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      color: '#ffe8a3',
    });
    this.streakText = this.add.text(0, 0, 'Streak: 0', styleBase);

    this.waveText = this.add
      .text(0, 0, 'Wave 1 · 1st & 2nd Letters', {
        ...styleBase,
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: '#fff3cf',
      })
      .setOrigin(0.5, 0.5);
    this.progressText = this.add
      .text(0, 0, '0 / 6 Books', {
        ...styleBase,
        fontSize: '13px',
        color: '#e5d4b0',
      })
      .setOrigin(0.5, 0.5);

    this.livesText = this.add
      .text(0, 0, '♥ ♥ ♥', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#ffb48a',
      })
      .setOrigin(0.5, 0.5);

    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, isMuted() ? '🔇' : '🔊', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#fff6de',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtnZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      unlockAndStartBgm();
      toggleMute();
      this.refreshHud();
    });

    this.hudContainer.add([
      this.hudLeftBg,
      this.hudCenterBg,
      this.hudRightBg,
      this.scoreText,
      this.streakText,
      this.waveText,
      this.progressText,
      this.livesText,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteBtnZone,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createBanners(): void {
    this.eventBannerContainer = this.add.container(0, 0).setDepth(38).setVisible(false);
    this.eventBannerBg = this.add.graphics();
    this.eventBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: '#fff9e6',
      })
      .setOrigin(0.5);
    this.eventBannerContainer.add([this.eventBannerBg, this.eventBannerText]);

    this.hintContainer = this.add.container(0, 0).setDepth(39).setVisible(false);
    this.hintBg = this.add.graphics();
    this.hintText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#3f200e',
        align: 'center',
      })
      .setOrigin(0.5);
    this.hintContainer.add([this.hintBg, this.hintText]);
  }

  private showEventBanner(msg: string, colorHex: number, duration = 2.4): void {
    this.eventBannerText.setText(msg);
    const padX = 20;
    const w = Math.max(220, this.eventBannerText.width + padX * 2);
    const h = 34;
    this.eventBannerBg.clear();
    this.eventBannerBg.fillStyle(colorHex, 0.94);
    this.eventBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 17);
    this.eventBannerBg.lineStyle(2, 0xf2cf7e, 0.95);
    this.eventBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 17);
    this.eventBannerContainer.setPosition(this.viewW / 2, this.shelfY - this.shelfH / 2 - 22);
    this.eventBannerContainer.setVisible(true);
    this.bannerRemaining = duration;
  }

  private showHint(msg: string, duration = 3.0): void {
    this.hintText.setText(msg);
    const padX = 18;
    const w = Math.min(this.viewW - 32, Math.max(240, this.hintText.width + padX * 2));
    const h = 36;
    this.hintBg.clear();
    this.hintBg.fillStyle(0xfdf3d8, 0.96);
    this.hintBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.hintBg.lineStyle(2.5, 0xc27b35, 1);
    this.hintBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.hintContainer.setPosition(this.viewW / 2, this.conveyorY + this.conveyorH / 2 + 24);
    this.hintContainer.setVisible(true);
    this.hintRemaining = duration;
  }

  private buildWaveBays(wave: WaveDef): void {
    for (const bay of this.bays) {
      bay.container.destroy(true);
    }
    this.bays = [];
    if (this.selectedBay >= wave.bays.length) {
      this.selectedBay = 0;
    }

    for (let i = 0; i < wave.bays.length; i++) {
      const def = wave.bays[i];
      const container = this.add.container(0, 0).setDepth(10);
      const bgGfx = this.add.graphics();
      const highlightGfx = this.add.graphics();
      const leftGlow = this.add.circle(0, 0, 22, 0xffd66b, 0.3);
      const rightGlow = this.add.circle(0, 0, 22, 0xffd66b, 0.3);
      const leftBookend = this.add.image(0, 0, 'bookend').setOrigin(0.5);
      const rightBookend = this.add.image(0, 0, 'bookend').setOrigin(0.5).setFlipX(true);
      const shelfBooksContainer = this.add.container(0, 0);

      const guideText = this.add
        .text(0, 0, `${def.leftGuide}  –  ${def.rightGuide}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#3a1d0b',
        })
        .setOrigin(0.5);

      const keyBadge = this.add
        .text(0, 0, `${i + 1}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#fff5d8',
          backgroundColor: '#6f411e',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);

      const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true });
      const bayIdx = i;
      hitZone.on('pointerover', () => {
        if (this.screen === 'playing') {
          this.selectBay(bayIdx, true);
        }
      });
      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.paused) return;
        unlockAndStartBgm();
        this.placeActiveBookInBay(bayIdx);
      });

      container.add([
        bgGfx,
        highlightGfx,
        shelfBooksContainer,
        leftGlow,
        rightGlow,
        leftBookend,
        rightBookend,
        guideText,
        keyBadge,
        hitZone,
      ]);

      this.bays.push({
        index: i,
        def,
        x: 0,
        y: 0,
        w: 240,
        h: 140,
        sortedCount: 0,
        container,
        bgGfx,
        highlightGfx,
        leftBookend,
        rightBookend,
        leftGlow,
        rightGlow,
        guideText,
        keyBadge,
        shelfBooksContainer,
        hitZone,
      });
    }
  }

  private refillWordBag(wave: WaveDef): void {
    const items: Array<{ word: string; bayIndex: number }> = [];
    for (let i = 0; i < wave.bays.length; i++) {
      for (const word of wave.bays[i].words) {
        items.push({ word, bayIndex: i });
      }
    }
    // Fisher-Yates shuffle
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    this.wordBag = items;
  }

  private spawnBook(startProgress = 0.03): void {
    const wave = this.getCurrentWave();
    if (this.wordBag.length === 0) {
      this.refillWordBag(wave);
    }
    const next = this.wordBag.pop()!;
    const correctBay = findCorrectBayIndex(next.word, wave.bays);
    const coverFrame = (this.nextBookId - 1) % 4;
    const id = this.nextBookId++;

    const compact = this.viewH < 480;
    const bookScale = compact ? 0.34 : 0.44;
    const container = this.add.container(0, this.conveyorY).setDepth(20);

    const glowRing = this.add.graphics().setVisible(false);
    const rw = 205 * bookScale;
    const rh = 250 * bookScale;
    glowRing.lineStyle(4, 0xffe07d, 0.95);
    glowRing.strokeRoundedRect(-rw / 2 - 6, -rh / 2 - 6, rw + 12, rh + 12, 12);

    const bookSprite = this.add.sprite(0, 0, 'book_covers', coverFrame).setScale(bookScale);

    const fontSize = compact ? 13 : 16;
    const labelText = this.add
      .text(2, -10 * bookScale, next.word, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#2c1507',
        backgroundColor: '#fdf5df',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5);

    container.add([glowRing, bookSprite, labelText]);
    container.setSize(rw + 18, rh + 18);
    container.setInteractive({ draggable: true, useHandCursor: true });

    const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
    container.x = this.conveyorLeft + startProgress * beltSpan;
    container.y = this.conveyorY;

    const book: ConveyorBook = {
      id,
      word: next.word,
      correctBay,
      coverFrame,
      progress: startProgress,
      laneOffset: (Math.random() - 0.5) * (compact ? 6 : 12),
      bobPhase: Math.random() * Math.PI * 2,
      returning: false,
      dragging: false,
      container,
      glowRing,
      bookSprite,
      labelText,
      wordWidth: rw,
    };

    container.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused || book.returning) return;
      unlockAndStartBgm();
      this.activeBookId = book.id;
      this.updateBookHighlights();
      this.updateMagnifyingLens(true);
    });

    container.on('dragstart', () => {
      if (this.screen !== 'playing' || this.paused || book.returning) return;
      book.dragging = true;
      this.draggedBook = book;
      this.activeBookId = book.id;
      container.setDepth(30);
      container.setScale(1.08);
      playSlide();
      this.updateMagnifyingLens(true);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (!book.dragging) return;
      container.x = dragX;
      container.y = dragY;
      const hovered = this.findBayAtPoint(dragX, dragY);
      if (hovered !== -1 && hovered !== this.selectedBay) {
        this.selectBay(hovered, true);
      }
    });

    container.on('dragend', () => {
      if (!book.dragging) return;
      book.dragging = false;
      this.draggedBook = null;
      container.setDepth(20);
      container.setScale(1);

      const dropBay = this.findBayAtPoint(container.x, container.y);
      if (dropBay !== -1) {
        this.attemptSort(book, dropBay);
      } else {
        // Snap gently back onto conveyor
        const bx = this.conveyorLeft + book.progress * beltSpan;
        this.tweens.add({
          targets: container,
          x: bx,
          y: this.conveyorY + book.laneOffset,
          duration: 180,
          ease: 'Sine.easeOut',
        });
      }
    });

    this.books.push(book);
    if (this.activeBookId === null) {
      this.activeBookId = book.id;
    }
    this.updateBookHighlights();
    this.updateMagnifyingLens(true);
  }

  private findBayAtPoint(x: number, y: number): number {
    for (const bay of this.bays) {
      if (
        x >= bay.x - bay.w / 2 - 12 &&
        x <= bay.x + bay.w / 2 + 12 &&
        y >= bay.y - bay.h / 2 - 20 &&
        y <= bay.y + bay.h / 2 + 30
      ) {
        return bay.index;
      }
    }
    return -1;
  }

  private selectBay(index: number, withSound: boolean): void {
    if (index < 0 || index >= this.bays.length) return;
    if (this.selectedBay !== index) {
      this.selectedBay = index;
      if (withSound) playClick();
      this.redrawAllBays();
      this.updateMagnifyingLens(true);
    }
  }

  private attemptSort(book: ConveyorBook, bayIndex: number): boolean {
    const bay = this.bays[bayIndex];
    if (!bay) return false;
    this.attempts++;
    this.librarianHop = 1.0;

    if (isWordInBay(book.word, bay.def)) {
      this.handleCorrectSort(book, bay);
      return true;
    } else {
      this.handleWrongSort(book, bay);
      return false;
    }
  }

  private handleCorrectSort(book: ConveyorBook, bay: ShelfBayVisual): void {
    // Remove from conveyor list immediately
    this.books = this.books.filter((b) => b.id !== book.id);
    if (this.activeBookId === book.id) {
      this.activeBookId = null;
    }

    this.booksSorted++;
    this.waveSorted++;
    this.streak++;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;

    const breezeBonus = this.breezeRemaining > 0 ? 25 : 0;
    const boostBonus = this.speedBoostRemaining > 0 ? 20 : 0;
    const streakBonus = Math.min(100, (this.streak - 1) * 15);
    const gained = 100 + streakBonus + breezeBonus + boostBonus;
    this.score += gained;

    if (this.score > (this.callbacks?.getHighScore() ?? 0)) {
      this.callbacks?.onHighScore(this.score);
    }

    playCorrect(this.streak);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }

    // Streak reward every 3 books: Floating Magic Stack + Speed Boost!
    if (this.streak > 0 && this.streak % 3 === 0) {
      this.magicStacks++;
      this.speedBoostRemaining = 6.0;
      this.addFloatingMagicStack();
      this.showEventBanner('✦ Magic Stack Earned! Speed Boost Active ✦', 0x8f5518, 2.4);
    }

    // Animate book flying cleanly into the shelf bay
    const targetX = bay.x + ((bay.sortedCount % 5) - 2) * 18;
    const targetY = bay.y - 8;
    book.container.disableInteractive();
    this.tweens.add({
      targets: book.container,
      x: targetX,
      y: targetY,
      scaleX: 0.42,
      scaleY: 0.42,
      alpha: 0.9,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        book.container.destroy(true);
        this.addShelvedBookSpine(bay, book.coverFrame);
      },
    });

    // Sparkle burst & floating score pop
    this.spawnSparkles(bay.x, bay.y, 12);
    this.spawnFloatingScore(
      bay.x,
      bay.y - 24,
      breezeBonus > 0 ? `+${gained} BREEZE!` : `+${gained}`
    );

    // Check wave completion
    const wave = this.getCurrentWave();
    if (this.waveSorted >= wave.targetBooks) {
      this.advanceWave();
    }

    this.ensureActiveBook();
    this.refreshHud();
    this.updateMagnifyingLens(true);
  }

  private handleWrongSort(book: ConveyorBook, chosenBay: ShelfBayVisual): void {
    this.streak = 0;
    this.speedBoostRemaining = 0;
    book.returning = true;
    playWrong();

    const wave = this.getCurrentWave();
    const correctBayDef = wave.bays[book.correctBay] ?? wave.bays[0];
    const hint = buildSortingHint(book.word, chosenBay.def, correctBayDef);
    this.showHint(hint.message, 3.2);

    // Gentle nudge backward on conveyor so the player has extra time to inspect
    book.progress = Math.max(0.06, book.progress - 0.14);
    const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
    const returnX = this.conveyorLeft + book.progress * beltSpan;
    const returnY = this.conveyorY + book.laneOffset;

    // Brief warm amber flash on the chosen bay border
    this.tweens.add({
      targets: chosenBay.container,
      x: chosenBay.x + 6,
      duration: 55,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        chosenBay.container.x = chosenBay.x;
      },
    });

    // Gentle slide-back animation
    this.tweens.add({
      targets: book.container,
      x: returnX,
      y: returnY,
      duration: 320,
      ease: 'Back.easeOut',
      onComplete: () => {
        book.returning = false;
        this.updateMagnifyingLens(true);
      },
    });

    this.refreshHud();
  }

  private handleOverflow(book: ConveyorBook): void {
    this.books = this.books.filter((b) => b.id !== book.id);
    if (this.activeBookId === book.id) {
      this.activeBookId = null;
    }
    book.container.destroy(true);

    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.speedBoostRemaining = 0;
    playWrong();
    this.showHint(`"${book.word}" rolled into the return chute!`, 2.4);
    this.refreshHud();

    if (this.lives <= 0) {
      this.finishRound(false);
    }
  }

  private advanceWave(): void {
    this.waveIndex++;
    this.waveSorted = 0;
    playLevelUp();

    if (!this.endlessMode && this.waveIndex >= WAVES.length) {
      this.finishRound(true);
      return;
    }

    // Clear leftover conveyor books gently and load next wave's guide words
    this.clearBooks();
    const nextWave = this.getCurrentWave();
    this.buildWaveBays(nextWave);
    this.refillWordBag(nextWave);
    this.layoutScene(this.viewW, this.viewH);
    this.spawnBook(0.12);
    this.spawnTimer = nextWave.spawnInterval * 0.85;
    this.showEventBanner(
      `Wave ${nextWave.waveNumber}: ${nextWave.title} (${nextWave.skillLabel})`,
      0x5c7c4e,
      2.8
    );
  }

  private finishRound(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    this.clearBooks();
    this.lensContainer.setVisible(false);
    this.loupeContainer.setVisible(false);

    const accuracy =
      this.attempts > 0 ? Math.round((this.booksSorted / this.attempts) * 100) : 100;
    const highScore = Math.max(this.score, this.callbacks?.getHighScore() ?? 0);
    this.callbacks?.onHighScore(highScore);

    this.callbacks?.onSummary({
      victory,
      score: this.score,
      bestStreak: this.bestStreak,
      booksSorted: this.booksSorted,
      accuracy,
      waveReached: Math.min(this.waveIndex + 1, this.endlessMode ? 99 : WAVES.length),
      highScore,
    });
  }

  private addShelvedBookSpine(bay: ShelfBayVisual, coverFrame: number): void {
    const palette = [0x8b2f35, 0x5c7c52, 0x3f6d7d, 0xc9822c];
    const color = palette[coverFrame % palette.length];
    const idx = bay.sortedCount;
    bay.sortedCount++;

    const maxVisible = 7;
    const slot = idx % maxVisible;
    const colOffset = (slot - (maxVisible - 1) / 2) * 14;
    const spine = this.add.rectangle(colOffset, -4, 11, 34, color, 1);
    spine.setStrokeStyle(1.5, 0xf2cf7e, 0.9);
    bay.shelfBooksContainer.add(spine);
  }

  private addFloatingMagicStack(): void {
    if (this.floatingStacks.length >= 6) return;
    const sprite = this.add
      .image(this.librarian.x, this.librarianY - 20, 'magic_stack')
      .setScale(this.viewH < 480 ? 0.16 : 0.22)
      .setDepth(19);
    this.floatingStacks.push({
      sprite,
      angle: this.floatingStacks.length * 1.1,
      radiusX: 70,
      radiusY: 16,
    });
  }

  private clearFloatingStacks(): void {
    for (const fs of this.floatingStacks) {
      fs.sprite.destroy();
    }
    this.floatingStacks = [];
  }

  private clearBooks(): void {
    for (const b of this.books) {
      b.container.destroy(true);
    }
    this.books = [];
    this.activeBookId = null;
    this.draggedBook = null;
  }

  private spawnSparkles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 28 + Math.random() * 44;
      const star = this.add
        .circle(x, y, 3 + Math.random() * 3, i % 2 === 0 ? 0xffe680 : 0xffffff, 1)
        .setDepth(35);
      this.tweens.add({
        targets: star,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 14,
        alpha: 0,
        scale: 0.2,
        duration: 420 + Math.random() * 180,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private spawnFloatingScore(x: number, y: number, text: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        color: '#fff4b8',
        stroke: '#4e270d',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(36);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      duration: 750,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  /**
   * Animated Magnifying Lens:
   * Whenever the active book ties with the selected bay's guide words on at least
   * the 1st letter (or any time a Wave 2+ tie-breaker book is active), the brass
   * magnifying lens smoothly zooms onto the exact deciding letter column (2nd,
   * 3rd, or 4th letter) and highlights it!
   */
  private updateMagnifyingLens(playSfxOnChange: boolean): void {
    if (this.screen !== 'playing') {
      this.lensContainer.setVisible(false);
      this.loupeContainer.setVisible(false);
      return;
    }

    const active = this.getActiveBook();
    const bay = this.bays[this.selectedBay];
    if (!active || !bay) {
      this.lensContainer.setVisible(false);
      this.loupeContainer.setVisible(false);
      return;
    }

    const info: DecidingInfo = findDecidingInfo(active.word, bay.def);
    const isTie = info.tieLength >= 1;

    this.lensContainer.setVisible(true);
    this.loupeContainer.setVisible(true);

    // Position brass magnifying glass over the selected bay's guide words
    const targetLensX = bay.x + bay.w * 0.28;
    const targetLensY = bay.y + bay.h * 0.34;
    if (this.lensContainer.x === 0 && this.lensContainer.y === 0) {
      this.lensContainer.setPosition(targetLensX, targetLensY);
    } else {
      this.lensContainer.x += (targetLensX - this.lensContainer.x) * 0.24;
      this.lensContainer.y += (targetLensY - this.lensContainer.y) * 0.24;
    }

    // Position the Deciding Letter Loupe cleanly between shelves and conveyor
    const loupeX = Phaser.Math.Clamp(bay.x, 155, this.viewW - 155);
    const loupeY = (this.shelfY + this.shelfH / 2 + this.conveyorY - this.conveyorH / 2) / 2;
    this.loupeContainer.setPosition(loupeX, loupeY);

    const sig = `${active.word}|${bay.def.leftGuide}|${bay.def.rightGuide}|${info.columnIndex}`;
    if (sig === this.lastLensSignature) return;
    this.lastLensSignature = sig;

    if (playSfxOnChange && isTie) {
      playLens();
    }

    // Pop zoom animation on the brass lens (stronger zoom on tie-breakers!)
    const baseLensScale = (this.viewH < 480 ? 0.22 : 0.3) * (isTie ? 1.12 : 0.94);
    this.lensContainer.setScale(baseLensScale * 0.76);
    this.tweens.add({
      targets: this.lensContainer,
      scaleX: baseLensScale,
      scaleY: baseLensScale,
      duration: 210,
      ease: 'Back.easeOut',
    });

    this.rebuildLoupeContent(active.word, info);
  }

  private rebuildLoupeContent(word: string, info: DecidingInfo): void {
    this.loupeLettersContainer.removeAll(true);

    const compact = this.viewH < 480;
    const col = info.columnIndex;
    const ord = ordinalLabel(col).toUpperCase();
    const isTie = info.tieLength >= 1;
    this.loupeTitle.setText(
      isTie ? `MAGNIFIER · ${ord} LETTER TIE-BREAKER` : `MAGNIFIER · ${ord} LETTER CHECK`
    );
    this.loupeTitle.setFontSize(compact ? 10 : 12);

    const maxLetters = Math.max(word.length, info.compareGuide.length);
    const cellW = compact ? 18 : 22;
    const totalW = maxLetters * cellW;
    const startX = -totalW / 2 + cellW / 2;
    const rowTopY = compact ? -10 : -12;
    const rowBotY = compact ? 12 : 15;

    const panelW = Math.max(compact ? 210 : 254, totalW + 96);
    const panelH = compact ? 64 : 78;

    this.loupeBg.clear();
    this.loupeBg.fillStyle(0x3a200e, 0.94);
    this.loupeBg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 14);
    this.loupeBg.lineStyle(2.5, 0xf2cf7e, 1);
    this.loupeBg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 14);
    this.loupeTitle.setY(-panelH / 2 + (compact ? 11 : 13));

    // Highlight column box behind deciding letter
    const colX = startX + col * cellW + 18;
    const colGfx = this.add.graphics();
    colGfx.fillStyle(0xf5b83d, 0.32);
    colGfx.fillRoundedRect(colX - cellW / 2 - 2, rowTopY - 11, cellW + 4, rowBotY - rowTopY + 22, 6);
    colGfx.lineStyle(2, 0xffe484, 1);
    colGfx.strokeRoundedRect(
      colX - cellW / 2 - 2,
      rowTopY - 11,
      cellW + 4,
      rowBotY - rowTopY + 22,
      6
    );
    this.loupeLettersContainer.add(colGfx);

    const rowTagStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '10px' : '11px',
      color: '#d9c095',
    };
    const bookTag = this.add
      .text(startX - 24, rowTopY, 'BOOK', rowTagStyle)
      .setOrigin(1, 0.5);
    const guideTag = this.add
      .text(startX - 24, rowBotY, 'GUIDE', rowTagStyle)
      .setOrigin(1, 0.5);
    this.loupeLettersContainer.add([bookTag, guideTag]);

    const rows = [
      { str: word.toUpperCase(), y: rowTopY },
      { str: info.compareGuide.toUpperCase(), y: rowBotY },
    ];

    for (const row of rows) {
      for (let i = 0; i < row.str.length; i++) {
        const isDeciding = i === col;
        const isTied = i < col;
        const ch = this.add
          .text(startX + i * cellW + 18, row.y, row.str[i], {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? (isDeciding ? '16px' : '13px') : isDeciding ? '19px' : '15px',
            color: isDeciding ? '#ffe87c' : isTied ? '#a7d8a1' : '#f7ead0',
          })
          .setOrigin(0.5);
        this.loupeLettersContainer.add(ch);
      }
    }
  }

  private setupInputs(): void {
    this.keyDownBound = (ev: KeyboardEvent) => {
      if (this.screen !== 'playing' || this.paused) return;
      const key = ev.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        ev.preventDefault();
        unlockAndStartBgm();
        this.selectBay((this.selectedBay - 1 + this.bays.length) % this.bays.length, true);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        ev.preventDefault();
        unlockAndStartBgm();
        this.selectBay((this.selectedBay + 1) % this.bays.length, true);
      } else if (
        key === ' ' ||
        key === 'Enter' ||
        key === 'ArrowUp' ||
        key === 'w' ||
        key === 'W'
      ) {
        ev.preventDefault();
        unlockAndStartBgm();
        this.placeActiveBookInBay(this.selectedBay);
      } else if (key >= '1' && key <= '4') {
        const idx = parseInt(key, 10) - 1;
        if (idx < this.bays.length) {
          ev.preventDefault();
          unlockAndStartBgm();
          this.placeActiveBookInBay(idx);
        }
      } else if (key === 'm' || key === 'M') {
        toggleMute();
        this.refreshHud();
      }
    };
    window.addEventListener('keydown', this.keyDownBound);
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (!pad) return;

    const axisX = pad.axes?.[0] ?? 0;
    const left = axisX < -0.5 || pad.buttons?.[14]?.pressed;
    const right = axisX > 0.5 || pad.buttons?.[15]?.pressed;
    if (this.gamepadCooldown <= 0) {
      if (left) {
        this.selectBay((this.selectedBay - 1 + this.bays.length) % this.bays.length, true);
        this.gamepadCooldown = 0.2;
      } else if (right) {
        this.selectBay((this.selectedBay + 1) % this.bays.length, true);
        this.gamepadCooldown = 0.2;
      }
    }

    const aPressed = Boolean(pad.buttons?.[0]?.pressed);
    if (aPressed && !this.lastGamepadA) {
      this.placeActiveBookInBay(this.selectedBay);
    }
    this.lastGamepadA = aPressed;
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);
    const compact = this.viewH < 480;

    // Cover background cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
      const scale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setScale(scale);
    }

    // Soft warm sunbeam overlay
    this.sunbeamGfx.clear();
    this.sunbeamGfx.fillStyle(0xffe9a6, 0.08);
    this.sunbeamGfx.beginPath();
    this.sunbeamGfx.moveTo(0, 0);
    this.sunbeamGfx.lineTo(this.viewW * 0.34, 0);
    this.sunbeamGfx.lineTo(this.viewW * 0.62, this.viewH);
    this.sunbeamGfx.lineTo(this.viewW * 0.2, this.viewH);
    this.sunbeamGfx.closePath();
    this.sunbeamGfx.fillPath();

    // Vertical rhythm
    const hudH = compact ? 48 : 60;
    this.shelfH = compact ? Math.max(92, this.viewH * 0.24) : Math.min(150, this.viewH * 0.21);
    this.shelfY = hudH + (compact ? 32 : 52) + this.shelfH / 2;

    this.conveyorH = compact ? 84 : 114;
    this.conveyorY = this.viewH * (compact ? 0.72 : 0.68);
    this.conveyorLeft = Math.max(46, this.viewW * 0.06);
    this.conveyorRight = this.viewW - Math.max(82, this.viewW * 0.09);

    this.librarianY = this.viewH - (compact ? 38 : 66);
    if (this.librarian) {
      this.librarian.setScale(compact ? 0.28 : 0.44);
      this.librarian.y = this.librarianY;
    }

    // Shelf Bays horizontal layout
    const bayCount = this.bays.length || 3;
    const marginX = Math.max(18, this.viewW * 0.035);
    const gap = compact ? 10 : 18;
    const totalW = this.viewW - marginX * 2 - gap * (bayCount - 1);
    const bayW = Math.min(340, totalW / bayCount);
    const rowW = bayW * bayCount + gap * (bayCount - 1);
    const startX = (this.viewW - rowW) / 2 + bayW / 2;

    for (let i = 0; i < this.bays.length; i++) {
      const bay = this.bays[i];
      bay.w = bayW;
      bay.h = this.shelfH;
      bay.x = startX + i * (bayW + gap);
      bay.y = this.shelfY;
      bay.container.setPosition(bay.x, bay.y);

      const bookendScale = compact ? 0.19 : 0.26;
      const beOffsetX = bayW / 2 - (compact ? 22 : 30);
      const beY = -6;
      bay.leftBookend.setPosition(-beOffsetX, beY).setScale(bookendScale);
      bay.rightBookend.setPosition(beOffsetX, beY).setScale(bookendScale);
      bay.leftGlow.setPosition(-beOffsetX, beY - 4).setRadius(compact ? 16 : 22);
      bay.rightGlow.setPosition(beOffsetX, beY - 4).setRadius(compact ? 16 : 22);

      const guideFontSize =
        bayW < 185 ? 12 : bayW < 235 ? 14 : compact ? 14 : 17;
      bay.guideText
        .setFontSize(guideFontSize)
        .setPosition(0, bay.h / 2 - (compact ? 16 : 22));
      bay.keyBadge.setPosition(-bayW / 2 + 16, -bay.h / 2 + 14);
      bay.hitZone.setSize(bayW, bay.h);
    }

    this.redrawAllBays();
    this.drawConveyorFrame();
    this.drawConveyorRollers();
    this.updateOverflowBell();
    this.layoutHud();
    this.refreshHud();

    // Reposition active books on resized belt
    const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
    for (const b of this.books) {
      if (!b.dragging) {
        b.container.x = this.conveyorLeft + b.progress * beltSpan;
        b.container.y = this.conveyorY + b.laneOffset;
      }
    }
  }

  private redrawAllBays(): void {
    const compact = this.viewH < 480;
    for (const bay of this.bays) {
      const isSelected = bay.index === this.selectedBay && this.screen === 'playing';
      const w = bay.w;
      const h = bay.h;

      bay.bgGfx.clear();
      // Warm carved oak shelf recess
      bay.bgGfx.fillStyle(0x522e14, 0.92);
      bay.bgGfx.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bay.bgGfx.fillStyle(0x76451f, 0.85);
      bay.bgGfx.fillRoundedRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - (compact ? 38 : 48), 10);

      // Parchment guide-word plaque along the bottom of the shelf
      const plaqueH = compact ? 26 : 34;
      bay.bgGfx.fillStyle(0xfdf2d4, 0.97);
      bay.bgGfx.fillRoundedRect(-w / 2 + 8, h / 2 - plaqueH - 5, w - 16, plaqueH, 8);
      bay.bgGfx.lineStyle(2, 0xc7923d, 0.95);
      bay.bgGfx.strokeRoundedRect(-w / 2 + 8, h / 2 - plaqueH - 5, w - 16, plaqueH, 8);

      // Outer border / selection glow
      bay.highlightGfx.clear();
      if (isSelected) {
        bay.highlightGfx.lineStyle(4, 0xffe07d, 1);
        bay.highlightGfx.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 16);
      } else {
        bay.highlightGfx.lineStyle(2.5, 0xb57c3a, 0.85);
        bay.highlightGfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      }
    }
  }

  private drawConveyorFrame(): void {
    const x = this.conveyorLeft - 18;
    const y = this.conveyorY - this.conveyorH / 2;
    const w = this.conveyorRight - this.conveyorLeft + 36;
    const h = this.conveyorH;

    this.conveyorGfx.clear();
    // Drop shadow
    this.conveyorGfx.fillStyle(0x211106, 0.42);
    this.conveyorGfx.fillRoundedRect(x + 4, y + 8, w, h, 16);
    // Warm oak rail frame
    this.conveyorGfx.fillStyle(0x5b3316, 0.96);
    this.conveyorGfx.fillRoundedRect(x, y, w, h, 14);
    // Inner belt surface
    this.conveyorGfx.fillStyle(0x3a2110, 0.96);
    this.conveyorGfx.fillRoundedRect(x + 8, y + 10, w - 16, h - 20, 8);
    // Brass rail trim
    this.conveyorGfx.lineStyle(3, 0xd9a94c, 0.92);
    this.conveyorGfx.strokeRoundedRect(x, y, w, h, 14);
  }

  private drawConveyorRollers(): void {
    const x0 = this.conveyorLeft - 6;
    const x1 = this.conveyorRight + 6;
    const yTop = this.conveyorY - this.conveyorH / 2 + 12;
    const yBot = this.conveyorY + this.conveyorH / 2 - 12;

    this.rollerGfx.clear();
    this.rollerGfx.lineStyle(2, 0x704422, 0.7);
    for (let x = x0 + this.rollerOffset; x < x1; x += 36) {
      this.rollerGfx.beginPath();
      this.rollerGfx.moveTo(x, yTop);
      this.rollerGfx.lineTo(x, yBot);
      this.rollerGfx.strokePath();
    }

    // Subtle golden guide chevrons
    this.rollerGfx.lineStyle(2, 0xe8bd63, 0.35);
    for (let x = x0 + ((this.rollerOffset * 2) % 108); x < x1 - 14; x += 108) {
      this.rollerGfx.beginPath();
      this.rollerGfx.moveTo(x, this.conveyorY - 12);
      this.rollerGfx.lineTo(x + 10, this.conveyorY);
      this.rollerGfx.lineTo(x, this.conveyorY + 12);
      this.rollerGfx.strokePath();
    }
  }

  private layoutHud(): void {
    const compact = this.viewH < 480;
    const padTop = compact ? 8 : 12;
    const leftSafe = compact ? 64 : 16; // Keep top-left clear on mobile host Play menu
    const rightSafe = 16;
    const plateH = compact ? 38 : 48;

    // Left plate: Score & Streak
    const leftW = compact ? 200 : 250;
    this.hudLeftBg.clear();
    this.hudLeftBg.fillStyle(0x3a200e, 0.88);
    this.hudLeftBg.fillRoundedRect(leftSafe, padTop, leftW, plateH, 12);
    this.hudLeftBg.lineStyle(2, 0xd4a54c, 0.9);
    this.hudLeftBg.strokeRoundedRect(leftSafe, padTop, leftW, plateH, 12);

    this.scoreText.setFontSize(compact ? 14 : 18).setPosition(leftSafe + 12, padTop + (compact ? 4 : 6));
    this.streakText
      .setFontSize(compact ? 12 : 14)
      .setPosition(leftSafe + 12, padTop + (compact ? 20 : 27));

    // Center plate: Wave & Progress
    const centerW = compact ? 240 : 320;
    const centerX = this.viewW / 2;
    this.hudCenterBg.clear();
    this.hudCenterBg.fillStyle(0x3a200e, 0.88);
    this.hudCenterBg.fillRoundedRect(centerX - centerW / 2, padTop, centerW, plateH, 12);
    this.hudCenterBg.lineStyle(2, 0xd4a54c, 0.9);
    this.hudCenterBg.strokeRoundedRect(centerX - centerW / 2, padTop, centerW, plateH, 12);

    this.waveText.setFontSize(compact ? 13 : 16).setPosition(centerX, padTop + (compact ? 12 : 16));
    this.progressText
      .setFontSize(compact ? 11 : 13)
      .setPosition(centerX, padTop + (compact ? 28 : 35));

    // Right plate: Lives + Mute button (44x44 tap target)
    const muteSize = 44;
    const muteX = this.viewW - rightSafe - muteSize / 2;
    const muteY = padTop + plateH / 2;

    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x4b2a13, 0.92);
    this.muteBtnBg.fillRoundedRect(muteX - muteSize / 2, muteY - muteSize / 2, muteSize, muteSize, 10);
    this.muteBtnBg.lineStyle(2, 0xd4a54c, 0.95);
    this.muteBtnBg.strokeRoundedRect(muteX - muteSize / 2, muteY - muteSize / 2, muteSize, muteSize, 10);
    this.muteBtnText.setPosition(muteX, muteY);
    this.muteBtnZone.setPosition(muteX, muteY).setSize(muteSize, muteSize);

    const livesW = compact ? 88 : 112;
    const livesRight = muteX - muteSize / 2 - 10;
    this.hudRightBg.clear();
    this.hudRightBg.fillStyle(0x3a200e, 0.88);
    this.hudRightBg.fillRoundedRect(livesRight - livesW, padTop, livesW, plateH, 12);
    this.hudRightBg.lineStyle(2, 0xd4a54c, 0.9);
    this.hudRightBg.strokeRoundedRect(livesRight - livesW, padTop, livesW, plateH, 12);
    this.livesText
      .setFontSize(compact ? 15 : 18)
      .setPosition(livesRight - livesW / 2, padTop + plateH / 2);
  }

  private refreshHud(): void {
    const wave = this.getCurrentWave();
    this.scoreText.setText(`Score: ${this.score}`);
    const boostTag = this.speedBoostRemaining > 0 ? ' ⚡BOOST' : '';
    this.streakText.setText(`Streak: ${this.streak}  ★${this.magicStacks}${boostTag}`);
    this.waveText.setText(`Wave ${wave.waveNumber} · ${wave.skillLabel}`);
    this.progressText.setText(`${this.waveSorted} / ${wave.targetBooks} Books Sorted`);

    const hearts = '♥ '.repeat(this.lives) + '♡ '.repeat(Math.max(0, this.maxLives - this.lives));
    this.livesText.setText(hearts.trim());
    this.muteBtnText.setText(isMuted() ? '🔇' : '🔊');
  }
}
