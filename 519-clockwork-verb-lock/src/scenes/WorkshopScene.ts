import Phaser from 'phaser';
import { PUZZLES } from '../data/puzzles';
import type { GameStateSnapshot, PuzzleDef, ScreenState } from '../types';
import type { WorkshopAudio } from '../audio';
import type { UIController } from '../ui';

interface ShieldEntity {
  index: number;
  phrase: string;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  tag: Phaser.GameObjects.Text;
  stripped: boolean;
  homeX: number;
  homeY: number;
  homeAngle: number;
  dragging: boolean;
  dragStartX: number;
  dragStartY: number;
  pointerStartX: number;
  pointerStartY: number;
}

interface VerbPlaque {
  index: number;
  verb: string;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
}

interface SparkParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface WorkshopSceneDeps {
  audio: WorkshopAudio;
  ui: UIController;
  initialHighScore: number;
  onSaveProgress: (highScore: number, bestStreak: number, completedRun: boolean) => void;
}

export class WorkshopScene extends Phaser.Scene {
  private deps!: WorkshopSceneDeps;

  // Game state
  private screen: ScreenState = 'title';
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private highScore = 0;
  private firstTryCount = 0;
  private puzzleIndex = 0;
  private puzzleHadMiss = false;
  private selectedVerbIndex = 0;
  private isLocked = false;
  private isBacklashing = false;
  private advanceTimer = 0;
  private backlashTimer = 0;
  private backlashFlashTimer = 0;

  // Layout metrics
  private gearDia = 280;
  private subjX = 400;
  private subjY = 380;
  private verbX = 680;
  private verbY = 380;
  private meshX = 540;
  private meshY = 380;
  private engageX = 540;
  private engageY = 530;

  // Display objects
  private bg!: Phaser.GameObjects.Image;
  private towerGear!: Phaser.GameObjects.Image;
  private towerGlow!: Phaser.GameObjects.Graphics;
  private subjectGear!: Phaser.GameObjects.Image;
  private verbGear!: Phaser.GameObjects.Image;
  private meshBracket!: Phaser.GameObjects.Graphics;
  private subjectText!: Phaser.GameObjects.Text;
  private subjectSubLabel!: Phaser.GameObjects.Text;
  private engageContainer!: Phaser.GameObjects.Container;
  private engageSprite!: Phaser.GameObjects.Image;
  private engageRing!: Phaser.GameObjects.Graphics;
  private engageLabel!: Phaser.GameObjects.Text;
  private rotateUpBtn!: Phaser.GameObjects.Container;
  private rotateDownBtn!: Phaser.GameObjects.Container;

  // Dynamic puzzle objects
  private shields: ShieldEntity[] = [];
  private verbPlaques: VerbPlaque[] = [];
  private sparks: SparkParticle[] = [];

  // Animation angles & speeds
  private verbWheelAngle = 0;
  private verbWheelTargetAngle = 0;
  private subjectSpinSpeed = 0.08;
  private verbSpinOffset = 0;
  private towerSpinSpeed = 0.14;
  private pulseTime = 0;

  // Gamepad edge-trigger state
  private prevPadA = false;
  private prevPadUp = false;
  private prevPadDown = false;

  // Bound handlers
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'WorkshopScene' });
  }

  setDeps(deps: WorkshopSceneDeps): void {
    this.deps = deps;
    this.highScore = deps.initialHighScore;
  }

  init(): void {
    this.screen = 'title';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.firstTryCount = 0;
    this.puzzleIndex = 0;
    this.puzzleHadMiss = false;
    this.selectedVerbIndex = 0;
    this.isLocked = false;
    this.isBacklashing = false;
    this.advanceTimer = 0;
    this.backlashTimer = 0;
    this.backlashFlashTimer = 0;
    this.shields = [];
    this.verbPlaques = [];
    this.sparks = [];
    this.verbWheelAngle = 0;
    this.verbWheelTargetAngle = 0;
    this.subjectSpinSpeed = 0.08;
    this.verbSpinOffset = 0;
    this.towerSpinSpeed = 0.14;
    this.pulseTime = 0;
  }

  preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('subject_gear', 'assets/sprites/subject_gear.png');
    this.load.image('verb_gear', 'assets/sprites/verb_gear.png');
    this.load.image('tower_gear', 'assets/sprites/tower_gear.png');
    this.load.image('distractor_shield', 'assets/sprites/distractor_shield.png');
    this.load.image('engage_lever', 'assets/sprites/engage_lever.png');
  }

  create(): void {
    this.ensureSparkTexture();

    // Background
    this.bg = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Observatory tower glow & gear (top-right porthole)
    this.towerGlow = this.add.graphics().setDepth(1);
    this.towerGear = this.add.image(0, 0, 'tower_gear').setOrigin(0.5, 0.5).setDepth(2);

    // Twin main gears
    this.subjectGear = this.add.image(0, 0, 'subject_gear').setOrigin(0.5, 0.5).setDepth(5);
    this.verbGear = this.add.image(0, 0, 'verb_gear').setOrigin(0.5, 0.5).setDepth(5);

    // Golden meshing bracket indicator between gears
    this.meshBracket = this.add.graphics().setDepth(8);

    // Core subject text on Subject Gear face
    this.subjectText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffe394',
        align: 'center',
        wordWrap: { width: 170 },
        shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 6, fill: true },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    this.subjectSubLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#9de2dc',
        align: 'center',
        backgroundColor: 'rgba(18, 16, 30, 0.85)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    // Engage / Lock lever button
    this.engageContainer = this.add.container(0, 0).setDepth(14);
    this.engageRing = this.add.graphics();
    this.engageSprite = this.add.image(0, 0, 'engage_lever').setOrigin(0.5, 0.5);
    this.engageLabel = this.add
      .text(0, 0, 'ENGAGE', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4cf',
        backgroundColor: 'rgba(18, 14, 24, 0.88)',
        padding: { x: 10, y: 3 },
        shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true },
      })
      .setOrigin(0.5, 0.5);

    this.engageContainer.add([this.engageRing, this.engageSprite, this.engageLabel]);
    this.engageSprite.setInteractive({ useHandCursor: true });
    this.engageSprite.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.deps.audio.unlockAndStartBgm();
      this.tryEngage();
    });

    // Verb wheel quick-rotate buttons (▲ / ▼)
    this.rotateUpBtn = this.createRotateButton('▲', () => this.stepVerb(-1));
    this.rotateDownBtn = this.createRotateButton('▼', () => this.stepVerb(1));

    // Clicking the Verb Gear itself also cycles to the next verb
    this.verbGear.setInteractive({ useHandCursor: true });
    this.verbGear.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.isLocked || this.isBacklashing) return;
      this.deps.audio.unlockAndStartBgm();
      this.stepVerb(1);
    });

    // Keyboard controls
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (ev.code === 'KeyM') {
        const muted = this.deps.audio.toggleMute();
        this.deps.ui.setMutedVisual(muted);
        return;
      }
      if (this.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        ev.preventDefault();
        this.startNewRun();
        return;
      }
      if (this.screen === 'gameover' && (ev.code === 'Space' || ev.code === 'Enter')) {
        ev.preventDefault();
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing') return;

      this.deps.audio.unlockAndStartBgm();
      if (ev.code === 'ArrowUp' || ev.code === 'KeyW' || ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
        ev.preventDefault();
        this.stepVerb(-1);
      } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS' || ev.code === 'ArrowRight' || ev.code === 'KeyD') {
        ev.preventDefault();
        this.stepVerb(1);
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        const nextShield = this.shields.find((s) => !s.stripped);
        if (nextShield) {
          this.stripShield(nextShield);
        } else {
          this.tryEngage();
        }
      }
    });

    // Initial layout + responsive resize listener
    this.layout();
    this.resizeHandler = () => this.layout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Load puzzle 0 onto the live workbench behind the title screen
    this.loadPuzzle(0, false);
    this.deps.ui.showTitle();
  }

  private ensureSparkTexture(): void {
    if (this.textures.exists('spark_dot')) return;
    const canvasTex = this.textures.createCanvas('spark_dot', 32, 32);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
    grad.addColorStop(0.35, 'rgba(255, 218, 105, 0.95)');
    grad.addColorStop(0.75, 'rgba(240, 145, 35, 0.45)');
    grad.addColorStop(1, 'rgba(240, 145, 35, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    canvasTex.refresh();
  }

  private createRotateButton(symbol: string, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(13);
    const g = this.add.graphics();
    g.fillStyle(0x281e15, 0.92);
    g.lineStyle(2, 0xe8bb62, 0.9);
    g.fillCircle(0, 0, 22);
    g.strokeCircle(0, 0, 22);

    const t = this.add
      .text(0, 0, symbol, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#f6d786',
      })
      .setOrigin(0.5, 0.5);

    const hit = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.isLocked || this.isBacklashing) return;
      this.deps.audio.unlockAndStartBgm();
      onClick();
    });

    c.add([g, t, hit]);
    return c;
  }

  startNewRun(): void {
    this.deps.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.firstTryCount = 0;
    this.puzzleIndex = 0;
    this.deps.ui.showGameplay();
    this.loadPuzzle(0, true);
  }

  private getCurrentPuzzle(): PuzzleDef {
    return PUZZLES[Math.min(this.puzzleIndex, PUZZLES.length - 1)];
  }

  private clearDynamicPuzzleObjects(): void {
    for (const s of this.shields) {
      s.container.destroy();
    }
    this.shields = [];

    for (const p of this.verbPlaques) {
      p.container.destroy();
    }
    this.verbPlaques = [];
  }

  private loadPuzzle(index: number, showPrompt: boolean): void {
    this.clearDynamicPuzzleObjects();
    this.puzzleIndex = index;
    this.puzzleHadMiss = false;
    this.isLocked = false;
    this.isBacklashing = false;
    this.advanceTimer = 0;
    this.backlashTimer = 0;
    this.backlashFlashTimer = 0;

    const puzzle = this.getCurrentPuzzle();

    // Pick a starting verb index that is NOT the correct answer so player actively aligns it
    const wrongIdx = puzzle.verbOptions.findIndex((v) => v !== puzzle.correctVerb);
    this.selectedVerbIndex = wrongIdx >= 0 ? wrongIdx : 0;
    this.verbWheelAngle = this.getAngleForVerbIndex(this.selectedVerbIndex, puzzle.verbOptions.length);
    this.verbWheelTargetAngle = this.verbWheelAngle;
    this.subjectSpinSpeed = 0.04;
    this.towerSpinSpeed = 0.14;

    this.subjectGear.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.verbGear.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

    // Core subject text
    this.subjectText.setText(puzzle.subject);
    this.subjectText.setAlpha(0.32);
    this.subjectSubLabel.setText('HIDDEN SUBJECT');
    this.subjectSubLabel.setColor('#a09a8e');

    // Create translucent distractor shields over the Subject Gear
    const count = puzzle.distractors.length;
    puzzle.distractors.forEach((phrase, i) => {
      const container = this.add.container(0, 0).setDepth(11 + i);
      const plate = this.add.image(0, 0, 'distractor_shield').setOrigin(0.5, 0.5).setAlpha(0.94);
      const label = this.add
        .text(0, -4, phrase, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '19px',
          fontStyle: 'bold',
          color: '#142026',
          align: 'center',
          wordWrap: { width: 220 },
        })
        .setOrigin(0.5, 0.5);

      const tag = this.add
        .text(0, 26, 'DISTRACTOR — TAP OR DRAG OFF', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#1b474d',
          backgroundColor: 'rgba(210, 246, 242, 0.85)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5);

      container.add([plate, label, tag]);

      const shield: ShieldEntity = {
        index: i,
        phrase,
        container,
        plate,
        label,
        tag,
        stripped: false,
        homeX: 0,
        homeY: 0,
        homeAngle: count === 1 ? -2.5 : i === 0 ? -4 : 3.5,
        dragging: false,
        dragStartX: 0,
        dragStartY: 0,
        pointerStartX: 0,
        pointerStartY: 0,
      };

      plate.setInteractive({ useHandCursor: true });
      plate.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || shield.stripped || this.isLocked) return;
        this.deps.audio.unlockAndStartBgm();
        shield.dragging = true;
        shield.dragStartX = shield.container.x;
        shield.dragStartY = shield.container.y;
        shield.pointerStartX = pointer.x;
        shield.pointerStartY = pointer.y;
      });

      this.shields.push(shield);
    });

    // Global pointermove/pointerup for smooth shield dragging or tap-to-strip
    this.input.off('pointermove');
    this.input.off('pointerup');
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      for (const s of this.shields) {
        if (!s.dragging || s.stripped) continue;
        const dx = pointer.x - s.pointerStartX;
        const dy = pointer.y - s.pointerStartY;
        s.container.setPosition(s.dragStartX + dx, s.dragStartY + dy);
        if (Math.hypot(dx, dy) > 48) {
          s.dragging = false;
          this.stripShield(s, dx, dy);
        }
      }
    });
    this.input.on('pointerup', () => {
      for (const s of this.shields) {
        if (!s.dragging || s.stripped) continue;
        s.dragging = false;
        // A clean tap/click strips the shield immediately!
        this.stripShield(s);
      }
    });

    // Create Verb Plaques on the Verb Wheel
    puzzle.verbOptions.forEach((verb, i) => {
      const container = this.add.container(0, 0).setDepth(10);
      const bg = this.add.graphics();
      const label = this.add
        .text(0, 0, verb, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#fff4d2',
          align: 'center',
          shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true },
        })
        .setOrigin(0.5, 0.5);

      const hit = this.add.zone(0, 0, 108, 48).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', (_ptr: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        if (this.screen !== 'playing' || this.isLocked || this.isBacklashing) return;
        this.deps.audio.unlockAndStartBgm();
        this.selectVerb(i);
      });

      container.add([bg, label, hit]);
      this.verbPlaques.push({ index: i, verb, container, bg, label });
    });

    this.layout();
    this.refreshVerbPlaques();
    this.syncUI(showPrompt ? 'neutral' : undefined);
  }

  private getAngleForVerbIndex(idx: number, total: number): number {
    // Index `idx` sits at PI (9-o'clock, facing Subject Gear) when wheelAngle = -idx * step
    const step = (Math.PI * 2) / Math.max(1, total);
    return -idx * step;
  }

  private stripShield(shield: ShieldEntity, dirX = -1, dirY = -0.6): void {
    if (shield.stripped) return;
    shield.stripped = true;
    shield.plate.disableInteractive();
    this.deps.audio.playShieldPop();

    const len = Math.max(1, Math.hypot(dirX, dirY));
    const flyX = shield.container.x + (dirX / len) * 260;
    const flyY = shield.container.y + (dirY / len) * 200;

    this.tweens.add({
      targets: shield.container,
      x: flyX,
      y: flyY,
      angle: shield.homeAngle + (dirX >= 0 ? 18 : -18),
      alpha: 0,
      scaleX: 0.78,
      scaleY: 0.78,
      duration: 320,
      ease: 'Cubic.easeOut',
    });

    // Subtle shimmer sparks where shield popped
    this.spawnSparks(shield.homeX, shield.homeY, 10, 0x9de2dc);

    const remaining = this.getShieldsRemaining();
    if (remaining === 0) {
      const puzzle = this.getCurrentPuzzle();
      this.subjectText.setAlpha(1);
      this.subjectSubLabel.setText(puzzle.subjectCategory.toUpperCase());
      this.subjectSubLabel.setColor('#ffe394');
      this.tweens.add({
        targets: this.subjectText,
        scale: { from: 0.88, to: 1.04 },
        duration: 220,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }

    this.syncUI('neutral');
  }

  private stepVerb(delta: number): void {
    const puzzle = this.getCurrentPuzzle();
    const n = puzzle.verbOptions.length;
    this.selectedVerbIndex = (this.selectedVerbIndex + delta + n) % n;
    const step = (Math.PI * 2) / n;
    this.verbWheelTargetAngle -= delta * step;
    this.deps.audio.playRatchet();
    this.refreshVerbPlaques();
    this.syncUI();
  }

  private selectVerb(targetIdx: number): void {
    const puzzle = this.getCurrentPuzzle();
    const n = puzzle.verbOptions.length;
    if (targetIdx === this.selectedVerbIndex) return;
    let diff = targetIdx - this.selectedVerbIndex;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    this.selectedVerbIndex = targetIdx;
    const step = (Math.PI * 2) / n;
    this.verbWheelTargetAngle -= diff * step;
    this.deps.audio.playRatchet();
    this.refreshVerbPlaques();
    this.syncUI();
  }

  private tryEngage(): void {
    if (this.isLocked || this.isBacklashing) return;

    const remaining = this.getShieldsRemaining();
    if (remaining > 0) {
      // Gently pulse remaining shields and prompt player
      this.deps.audio.playRatchet();
      for (const s of this.shields) {
        if (!s.stripped) {
          this.tweens.add({
            targets: s.container,
            scale: { from: 1.0, to: 1.08 },
            duration: 140,
            yoyo: true,
            repeat: 1,
          });
        }
      }
      this.deps.ui.setFeedback(
        `Strip the ${remaining === 1 ? 'translucent distractor shield' : `${remaining} distractor shields`} first to expose the true subject!`,
        'error',
      );
      return;
    }

    const puzzle = this.getCurrentPuzzle();
    const chosen = puzzle.verbOptions[this.selectedVerbIndex];

    if (chosen === puzzle.correctVerb) {
      this.handleCorrectLock(puzzle);
    } else {
      this.handleBacklash(puzzle);
    }
  }

  private handleCorrectLock(puzzle: PuzzleDef): void {
    this.isLocked = true;
    this.advanceTimer = 1.75;
    this.subjectSpinSpeed = 2.6;
    this.towerSpinSpeed = 3.2;

    if (!this.puzzleHadMiss) {
      this.firstTryCount++;
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.score += 100 + Math.min(this.streak - 1, 5) * 25;
    } else {
      this.score += 60;
    }

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.deps.onSaveProgress(this.highScore, this.bestStreak, false);
    }

    this.deps.audio.playLockChime();
    navigator.vibrate?.(18);

    // Golden Spark Shower erupting from the meshing teeth!
    this.spawnSparks(this.meshX, this.meshY, 44, 0xffd86b);
    this.spawnSparks(this.towerGear.x, this.towerGear.y, 16, 0xffe89e);

    // Brief golden highlight on both gears
    this.tweens.add({
      targets: this.engageContainer,
      scale: { from: 1, to: 1.12 },
      duration: 160,
      yoyo: true,
    });

    this.deps.ui.updateHud({
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: PUZZLES.length,
      score: this.score,
      streak: this.streak,
      highScore: this.highScore,
    });
    this.deps.ui.updateSentence(puzzle, puzzle.distractors.length, puzzle.correctVerb, 'locked');
    this.deps.ui.setFeedback(
      `Golden lock! "${puzzle.subject}" (${puzzle.subjectNumber}) meshes with "${puzzle.correctVerb}"!`,
      'success',
    );
  }

  private handleBacklash(puzzle: PuzzleDef): void {
    this.puzzleHadMiss = true;
    this.streak = 0;
    this.isBacklashing = true;
    this.backlashTimer = 0.65;
    this.backlashFlashTimer = 0.24;

    this.deps.audio.playBacklash();
    navigator.vibrate?.([25, 40, 25]);
    this.cameras.main.shake(300, 0.011);

    // Amber-red warning flash using Phaser 4 TintModes.FILL
    this.verbGear.setTint(0xff5533).setTintMode(Phaser.TintModes.FILL);
    this.subjectGear.setTint(0xff7744).setTintMode(Phaser.TintModes.FILL);

    // Red-orange backlash sparks
    this.spawnSparks(this.meshX, this.meshY, 18, 0xff6b4a);

    // Violent backward recoil spin
    this.subjectSpinSpeed = -4.2;
    this.verbWheelTargetAngle -= 0.75;

    this.deps.ui.updateHud({
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: PUZZLES.length,
      score: this.score,
      streak: this.streak,
      highScore: this.highScore,
    });
    this.deps.ui.updateSentence(
      puzzle,
      puzzle.distractors.length,
      puzzle.verbOptions[this.selectedVerbIndex],
      'wrong',
    );
    this.deps.ui.setFeedback(`Clockwork backlash! ${puzzle.hint}`, 'error');
  }

  private spawnSparks(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 240;
      const scale = 0.32 + Math.random() * 0.55;
      const sprite = this.add
        .image(x, y, 'spark_dot')
        .setDepth(18)
        .setScale(scale)
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD);

      this.sparks.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        scale,
      });
    }
  }

  private getShieldsRemaining(): number {
    let n = 0;
    for (const s of this.shields) {
      if (!s.stripped) n++;
    }
    return n;
  }

  private syncUI(feedbackTone?: 'neutral' | 'success' | 'error'): void {
    const puzzle = this.getCurrentPuzzle();
    const strippedCount = puzzle.distractors.length - this.getShieldsRemaining();
    const chosen = puzzle.verbOptions[this.selectedVerbIndex] ?? '';

    this.deps.ui.updateHud({
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: PUZZLES.length,
      score: this.score,
      streak: this.streak,
      highScore: this.highScore,
    });

    this.deps.ui.updateSentence(
      puzzle,
      strippedCount,
      chosen,
      this.isLocked ? 'locked' : 'selecting',
    );

    if (feedbackTone === 'neutral') {
      const rem = this.getShieldsRemaining();
      if (rem > 0) {
        this.deps.ui.setFeedback(
          rem === 1
            ? 'Step 1: Strip the translucent distractor shield to reveal the true subject!'
            : `Step 1: Strip both translucent distractor shields (${rem} left) to reveal the true subject!`,
          'neutral',
        );
      } else {
        this.deps.ui.setFeedback(
          'Step 2: Rotate the Verb Wheel to match the subject, then press ENGAGE!',
          'neutral',
        );
      }
    }
  }

  private refreshVerbPlaques(): void {
    const radius = this.gearDia * 0.305;
    const count = this.verbPlaques.length;
    const step = (Math.PI * 2) / Math.max(1, count);
    const compact = this.gearDia < 220;

    this.verbPlaques.forEach((p, idx) => {
      const a = Math.PI + idx * step + this.verbWheelAngle;
      const px = this.verbX + Math.cos(a) * radius;
      const py = this.verbY + Math.sin(a) * radius;
      p.container.setPosition(px, py);

      const isSelected = idx === this.selectedVerbIndex;
      p.bg.clear();
      const pw = compact ? 74 : 96;
      const ph = compact ? 32 : 40;
      if (isSelected) {
        p.bg.fillStyle(this.isLocked ? 0x1b5e43 : 0x4b3112, 0.96);
        p.bg.lineStyle(2.5, this.isLocked ? 0x6ef5b8 : 0xffe082, 1);
      } else {
        p.bg.fillStyle(0x1f1726, 0.9);
        p.bg.lineStyle(1.5, 0xa87c3c, 0.78);
      }
      p.bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 10);
      p.bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 10);

      p.label.setFontSize(compact ? '16px' : '21px');
      p.label.setColor(isSelected ? '#fff6d4' : '#d6c4a0');
      p.container.setScale(isSelected ? 1.08 : 0.94);
    });
  }

  private drawMeshingBracket(): void {
    this.meshBracket.clear();
    const r = this.gearDia * 0.14;

    // Glowing brass alignment arrow pointing right into the meshing teeth
    this.meshBracket.lineStyle(3, this.isLocked ? 0x6ef5b8 : 0xffdc7a, 0.92);
    this.meshBracket.fillStyle(this.isLocked ? 0x267554 : 0x3b2714, 0.9);

    // Top & bottom brass alignment chevrons at meshing point
    const topY = this.meshY - r - 12;
    this.meshBracket.fillTriangle(
      this.meshX - 10,
      topY - 12,
      this.meshX + 10,
      topY - 12,
      this.meshX,
      topY + 2,
    );
    this.meshBracket.strokeTriangle(
      this.meshX - 10,
      topY - 12,
      this.meshX + 10,
      topY - 12,
      this.meshX,
      topY + 2,
    );
  }

  layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Top-right observatory porthole gear
    const towerX = w * 0.885;
    const towerY = h < 460 ? h * 0.34 : h * 0.27;
    const towerScale = Math.min(w, h) * 0.00042;
    this.towerGear.setPosition(towerX, towerY).setScale(Math.max(0.24, Math.min(0.46, towerScale)));
    this.towerGlow.clear();
    this.towerGlow.fillStyle(0xffd670, 0.14);
    this.towerGlow.fillCircle(towerX, towerY, this.towerGear.displayWidth * 0.56);

    // Safe vertical playfield between top HUD+Sentence and bottom Feedback Toast
    const isShort = h < 460;
    const topSafe = isShort ? 96 : Math.min(156, h * 0.23);
    const bottomSafe = isShort ? 46 : 66;
    const playH = Math.max(180, h - topSafe - bottomSafe);
    const playY = topSafe + playH * 0.48;

    this.gearDia = Math.min(playH * 0.86, w * 0.35, 344);
    const gearScale = this.gearDia / 512;

    this.meshX = w * 0.5;
    this.meshY = playY;
    this.subjX = this.meshX - this.gearDia * 0.485;
    this.subjY = playY;
    this.verbX = this.meshX + this.gearDia * 0.485;
    this.verbY = playY;

    this.subjectGear.setPosition(this.subjX, this.subjY).setScale(gearScale);
    this.verbGear.setPosition(this.verbX, this.verbY).setScale(gearScale);

    // Core subject text sizing
    const subjFontSize = Math.max(15, Math.round(this.gearDia * 0.088));
    this.subjectText
      .setPosition(this.subjX, this.subjY - this.gearDia * 0.03)
      .setFontSize(`${subjFontSize}px`)
      .setWordWrapWidth(this.gearDia * 0.56);

    this.subjectSubLabel
      .setPosition(this.subjX, this.subjY + this.gearDia * 0.21)
      .setFontSize(`${Math.max(10, Math.round(this.gearDia * 0.042))}px`);

    // Distractor shields positioned over Subject Gear
    const shieldScale = (this.gearDia * 0.92) / 512;
    const count = this.shields.length;
    this.shields.forEach((s, i) => {
      const offsetY = count === 1 ? 0 : i === 0 ? -this.gearDia * 0.11 : this.gearDia * 0.13;
      s.homeX = this.subjX;
      s.homeY = this.subjY + offsetY;
      if (!s.stripped && !s.dragging) {
        s.container.setPosition(s.homeX, s.homeY).setAngle(s.homeAngle).setScale(1);
      }
      s.plate.setScale(shieldScale);
      const shieldFont = Math.max(13, Math.round(this.gearDia * 0.068));
      s.label.setFontSize(`${shieldFont}px`).setWordWrapWidth(this.gearDia * 0.72);
      s.label.setPosition(0, -this.gearDia * 0.035);
      s.tag.setPosition(0, this.gearDia * 0.105).setFontSize(`${Math.max(9, Math.round(this.gearDia * 0.034))}px`);
    });

    // Engage Lock Lever below meshing point
    const engageScale = Math.max(0.28, Math.min(0.44, (this.gearDia * 0.34) / 256));
    this.engageX = this.meshX;
    this.engageY = Math.min(h - bottomSafe - 36, playY + this.gearDia * 0.43);
    this.engageContainer.setPosition(this.engageX, this.engageY);
    this.engageSprite.setScale(engageScale);
    this.engageLabel.setPosition(0, this.engageSprite.displayHeight * 0.48);

    // Quick-rotate buttons on the outer right rim of Verb Wheel
    const btnX = Math.min(w - 36, this.verbX + this.gearDia * 0.57);
    this.rotateUpBtn.setPosition(btnX, this.verbY - 34);
    this.rotateDownBtn.setPosition(btnX, this.verbY + 34);

    this.drawMeshingBracket();
    this.refreshVerbPlaques();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (!pad) return;

    const btnA = Boolean(pad.buttons[0]?.pressed);
    const up = Boolean(pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.6);
    const down = Boolean(pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.6);

    if (btnA && !this.prevPadA) {
      if (this.screen !== 'playing') {
        this.startNewRun();
      } else {
        const nextShield = this.shields.find((s) => !s.stripped);
        if (nextShield) this.stripShield(nextShield);
        else this.tryEngage();
      }
    }
    if (this.screen === 'playing' && !this.isLocked && !this.isBacklashing) {
      if (up && !this.prevPadUp) this.stepVerb(-1);
      if (down && !this.prevPadDown) this.stepVerb(1);
    }

    this.prevPadA = btnA;
    this.prevPadUp = up;
    this.prevPadDown = down;
  }

  stepSimulation(dtSec: number): void {
    const dt = Math.min(dtSec, 0.05);
    this.pulseTime += dt;

    this.pollGamepad();

    // Rotate observatory tower gear
    this.towerGear.rotation += this.towerSpinSpeed * dt;

    // Subject & Verb gear rotation physics
    if (this.isLocked) {
      this.subjectGear.rotation += this.subjectSpinSpeed * dt;
      this.verbSpinOffset -= this.subjectSpinSpeed * dt;
      this.verbGear.rotation = this.verbWheelAngle + this.verbSpinOffset;
      this.advanceTimer -= dt;
      if (this.advanceTimer <= 0) {
        if (this.puzzleIndex + 1 < PUZZLES.length) {
          this.loadPuzzle(this.puzzleIndex + 1, true);
        } else {
          this.finishRun();
        }
      }
    } else if (this.isBacklashing) {
      this.subjectGear.rotation += this.subjectSpinSpeed * dt;
      this.subjectSpinSpeed *= Math.pow(0.08, dt);
      this.verbWheelAngle = Phaser.Math.Linear(this.verbWheelAngle, this.verbWheelTargetAngle, Math.min(1, dt * 10));
      this.verbGear.rotation = this.verbWheelAngle;

      if (this.backlashFlashTimer > 0) {
        this.backlashFlashTimer -= dt;
        if (this.backlashFlashTimer <= 0) {
          this.verbGear.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
          this.subjectGear.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }

      this.backlashTimer -= dt;
      if (this.backlashTimer <= 0) {
        this.isBacklashing = false;
        this.subjectSpinSpeed = 0.04;
        // Snap verb wheel back cleanly to the selected detent
        const puzzle = this.getCurrentPuzzle();
        this.verbWheelTargetAngle = this.getAngleForVerbIndex(
          this.selectedVerbIndex,
          puzzle.verbOptions.length,
        );
        this.syncUI();
      }
      this.refreshVerbPlaques();
    } else {
      // Gentle idle workshop motion
      this.subjectGear.rotation += this.subjectSpinSpeed * dt;
      const diff = this.verbWheelTargetAngle - this.verbWheelAngle;
      if (Math.abs(diff) > 0.002) {
        this.verbWheelAngle += diff * Math.min(1, dt * 12);
        this.refreshVerbPlaques();
      }
      this.verbGear.rotation = this.verbWheelAngle;
    }

    // Engage button readiness glow
    const ready = this.screen === 'playing' && this.getShieldsRemaining() === 0 && !this.isLocked;
    this.engageContainer.setAlpha(ready || this.isLocked ? 1 : 0.62);
    this.engageRing.clear();
    if (ready) {
      const pulse = 0.55 + 0.35 * Math.sin(this.pulseTime * 4.5);
      const r = this.engageSprite.displayWidth * 0.54 + Math.sin(this.pulseTime * 4.5) * 3;
      this.engageRing.lineStyle(3, 0x6ef5b8, pulse);
      this.engageRing.strokeCircle(0, 0, r);
    }

    // Update golden spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.sprite.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vy += 320 * dt;
      sp.sprite.x += sp.vx * dt;
      sp.sprite.y += sp.vy * dt;
      const t = sp.life / sp.maxLife;
      sp.sprite.setAlpha(1 - t);
      sp.sprite.setScale(sp.scale * (1 - t * 0.6));
    }
  }

  private finishRun(): void {
    this.screen = 'gameover';
    this.isLocked = false;
    this.highScore = Math.max(this.highScore, this.score);
    this.deps.onSaveProgress(this.highScore, this.bestStreak, true);
    this.deps.audio.playVictory();
    this.spawnSparks(this.towerGear.x, this.towerGear.y, 40, 0xffdf7a);

    this.deps.ui.showVictory({
      score: this.score,
      highScore: this.highScore,
      firstTryCount: this.firstTryCount,
      totalPuzzles: PUZZLES.length,
      bestStreak: this.bestStreak,
    });
  }

  override update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  getStateSnapshot(): GameStateSnapshot {
    const puzzle = this.getCurrentPuzzle();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      streak: this.streak,
      bestStreak: this.bestStreak,
      highScore: this.highScore,
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: PUZZLES.length,
      shieldsRemaining: this.getShieldsRemaining(),
      selectedVerb: puzzle.verbOptions[this.selectedVerbIndex] ?? '',
      locked: this.isLocked,
      player: { x: Math.round(this.meshX), y: Math.round(this.meshY) },
    };
  }
}
