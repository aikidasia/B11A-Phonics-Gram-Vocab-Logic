import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BadgeTier,
  ClausePuzzle,
  GameMode,
  GameScreen,
  GameStateSnapshot,
  RoundOutcome,
} from '../types';
import { shufflePuzzles } from '../data/puzzles';
import { computeBadgeForScore } from '../storage';
import { playSfx, unlockAndStartBgm } from '../audio';

export const gameBus = new EventEmitter();

const MODE_CONFIG: Record<
  GameMode,
  { label: string; totalRounds: number; timeLimit: number; baseDuration: number; lives: number }
> = {
  mad_conductor: {
    label: 'MAD CONDUCTOR',
    totalRounds: 8,
    timeLimit: 0,
    baseDuration: 15.5,
    lives: 3,
  },
  speed_run: {
    label: 'SPEED RUN',
    totalRounds: 99,
    timeLimit: 60,
    baseDuration: 12.0,
    lives: 99,
  },
  endless_rush: {
    label: 'ENDLESS FREIGHT',
    totalRounds: 999,
    timeLimit: 0,
    baseDuration: 14.0,
    lives: 3,
  },
};

export class RailYardScene extends Phaser.Scene {
  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private turntable!: Phaser.GameObjects.Image;
  private hubRing!: Phaser.GameObjects.Graphics;
  private progressBarGfx!: Phaser.GameObjects.Graphics;

  private leftTrain!: Phaser.GameObjects.Container;
  private leftLoco!: Phaser.GameObjects.Image;
  private leftCar!: Phaser.GameObjects.Image;
  private leftRoofTag!: Phaser.GameObjects.Text;

  private rightTrain!: Phaser.GameObjects.Container;
  private rightLoco!: Phaser.GameObjects.Image;
  private rightCar!: Phaser.GameObjects.Image;
  private rightRoofTag!: Phaser.GameObjects.Text;

  // Ambient title trains
  private ambientTop!: Phaser.GameObjects.Container;
  private ambientBottom!: Phaser.GameObjects.Container;

  private expressBanner!: Phaser.GameObjects.Text;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private centerY = 360;
  private trackScale = 1;

  // Game state
  private screen: GameScreen = 'title';
  private mode: GameMode = 'mad_conductor';
  private phase: 'approaching' | 'coupled' | 'derailed' | 'idle' = 'idle';
  private paused = false;

  private puzzleDeck: ClausePuzzle[] = [];
  private currentPuzzle: ClausePuzzle | null = null;
  private roundIndex = 0;
  private score = 0;
  private lives = 3;
  private maxLives = 3;
  private streak = 0;
  private bestStreak = 0;
  private trainsCoupled = 0;
  private attempts = 0;
  private timeRemaining = 0;

  private selectedOptionIndex = -1;
  private commaEnabled = false;
  private trainProgress = 0;
  private approachDuration = 15.5;
  private phaseTimer = 0;
  private steamTimer = 0;
  private tickWarnTimer = 0;
  private chugTime = 0;
  private coupleVelocity = 0;

  constructor() {
    super('RailYardScene');
  }

  preload(): void {
    this.load.image('rail_yard', 'assets/backgrounds/rail_yard.png');
    this.load.image('locomotive_left', 'assets/sprites/locomotive_left.png');
    this.load.image('locomotive_right', 'assets/sprites/locomotive_right.png');
    this.load.image('clause_car', 'assets/sprites/clause_car.png');
    this.load.image('junction_turntable', 'assets/sprites/junction_turntable.png');
  }

  create(): void {
    this.resetRunState();
    this.createParticleTextures();

    // Background
    this.bgImage = this.add.image(0, 0, 'rail_yard').setOrigin(0.5, 0.5).setDepth(0);

    // Track progress & urgency bars
    this.progressBarGfx = this.add.graphics().setDepth(4);

    // Central junction turntable
    this.turntable = this.add.image(0, 0, 'junction_turntable').setOrigin(0.5, 0.5).setDepth(5);
    this.hubRing = this.add.graphics().setDepth(6);

    // Ambient background trains (visible on title screen)
    this.ambientTop = this.createAmbientTrain(true);
    this.ambientBottom = this.createAmbientTrain(false);

    // Main gameplay Left Train (Car + Red Locomotive facing right)
    this.leftCar = this.add.image(-205, 0, 'clause_car').setOrigin(0.5, 0.5);
    this.leftLoco = this.add.image(185, 0, 'locomotive_left').setOrigin(0.5, 0.5);
    this.leftRoofTag = this.add
      .text(-205, 0, 'CLAUSE 1', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#1A2E44',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.leftTrain = this.add
      .container(0, 0, [this.leftCar, this.leftLoco, this.leftRoofTag])
      .setDepth(10)
      .setVisible(false);

    // Main gameplay Right Train (Teal Locomotive facing left + Car)
    this.rightLoco = this.add.image(-185, 0, 'locomotive_right').setOrigin(0.5, 0.5);
    this.rightCar = this.add.image(205, 0, 'clause_car').setOrigin(0.5, 0.5);
    this.rightRoofTag = this.add
      .text(205, 0, 'CLAUSE 2', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#1A2E44',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.rightTrain = this.add
      .container(0, 0, [this.rightLoco, this.rightCar, this.rightRoofTag])
      .setDepth(10)
      .setVisible(false);

    // Particle emitters
    this.steamEmitter = this.add.particles(0, 0, 'steam_puff', {
      lifespan: { min: 550, max: 950 },
      speed: { min: 18, max: 52 },
      angle: { min: 230, max: 310 },
      scale: { start: 0.35, end: 1.45 },
      alpha: { start: 0.72, end: 0 },
      emitting: false,
    });
    this.steamEmitter.setDepth(15);

    this.sparkEmitter = this.add.particles(0, 0, 'spark_star', {
      lifespan: { min: 450, max: 850 },
      speed: { min: 90, max: 290 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.95, end: 0.1 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      emitting: false,
    });
    this.sparkEmitter.setDepth(16);

    this.dustEmitter = this.add.particles(0, 0, 'dust_puff', {
      lifespan: { min: 500, max: 900 },
      speed: { min: 60, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 1.5 },
      alpha: { start: 0.85, end: 0 },
      emitting: false,
    });
    this.dustEmitter.setDepth(16);

    // Floating express bonus stamp in world
    this.expressBanner = this.add
      .text(0, 0, '', {
        fontFamily: 'Bangers, Impact, sans-serif',
        fontSize: '54px',
        color: '#FFFBF0',
        stroke: '#1A2E44',
        strokeThickness: 8,
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setVisible(false);

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Notify UI that the Phaser scene is ready
    gameBus.emit('scene:ready');
    this.emitState();
  }

  private resetRunState(): void {
    this.screen = 'title';
    this.phase = 'idle';
    this.paused = false;
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.trainsCoupled = 0;
    this.attempts = 0;
    this.timeRemaining = 0;
    this.selectedOptionIndex = -1;
    this.commaEnabled = false;
    this.trainProgress = 0;
    this.phaseTimer = 0;
    this.currentPuzzle = null;
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('steam_puff')) {
      const g = this.add.graphics();
      g.fillStyle(0xfffbf0, 1);
      g.fillCircle(24, 24, 20);
      g.fillStyle(0xe8d9b5, 0.55);
      g.fillCircle(28, 28, 12);
      g.generateTexture('steam_puff', 48, 48);
      g.destroy();
    }
    if (!this.textures.exists('spark_star')) {
      const g = this.add.graphics();
      g.fillStyle(0xffd24c, 1);
      g.lineStyle(2, 0x1a2e44, 1);
      g.beginPath();
      const cx = 16;
      const cy = 16;
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 14 : 6;
        const a = (i * Math.PI) / 4;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.generateTexture('spark_star', 32, 32);
      g.destroy();
    }
    if (!this.textures.exists('dust_puff')) {
      const g = this.add.graphics();
      g.fillStyle(0xd99b66, 1);
      g.fillCircle(20, 20, 16);
      g.generateTexture('dust_puff', 40, 40);
      g.destroy();
    }
  }

  private createAmbientTrain(facingRight: boolean): Phaser.GameObjects.Container {
    const locoKey = facingRight ? 'locomotive_left' : 'locomotive_right';
    const loco = this.add.image(facingRight ? 180 : -180, 0, locoKey).setOrigin(0.5, 0.5);
    const car = this.add.image(facingRight ? -205 : 205, 0, 'clause_car').setOrigin(0.5, 0.5);
    return this.add.container(0, 0, [car, loco]).setDepth(7).setAlpha(0.92);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);
    this.centerY = this.viewH * 0.52;

    // Cover-scale background while aligning its center track to centerY
    const bgScaleX = this.viewW / 2048;
    const bgScaleY = this.viewH / 1024;
    const bgScale = Math.max(bgScaleX, bgScaleY);
    this.bgImage.setPosition(this.viewW * 0.5, this.centerY).setScale(bgScale);

    // Scale trains & turntable cleanly relative to viewport
    this.trackScale = Phaser.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 640), 0.36, 0.88);

    const turntableScale = this.trackScale * 0.52;
    this.turntable.setPosition(this.viewW * 0.5, this.centerY).setScale(turntableScale);

    this.leftTrain.setScale(this.trackScale * 0.68);
    this.rightTrain.setScale(this.trackScale * 0.68);

    const ambientScale = this.trackScale * 0.52;
    this.ambientTop.setScale(ambientScale);
    this.ambientBottom.setScale(ambientScale);
    this.ambientTop.y = this.centerY - 196 * bgScale;
    this.ambientBottom.y = this.centerY + 196 * bgScale;
    if (this.ambientTop.x === 0) this.ambientTop.x = this.viewW * 0.25;
    if (this.ambientBottom.x === 0) this.ambientBottom.x = this.viewW * 0.75;

    this.expressBanner.setPosition(this.viewW * 0.5, this.centerY - 76 * this.trackScale);
    this.updateTrainVisualPositions();
    this.redrawHubIndicators();
  }

  // ---------------- PUBLIC GAMEPLAY API ----------------

  public startMode(mode: GameMode): void {
    unlockAndStartBgm();
    this.mode = mode;
    const cfg = MODE_CONFIG[mode];

    this.screen = 'playing';
    this.paused = false;
    this.puzzleDeck = shufflePuzzles();
    this.roundIndex = 0;
    this.score = 0;
    this.lives = cfg.lives;
    this.maxLives = cfg.lives;
    this.streak = 0;
    this.bestStreak = 0;
    this.trainsCoupled = 0;
    this.attempts = 0;
    this.timeRemaining = cfg.timeLimit;
    this.expressBanner.setVisible(false);

    this.ambientTop.setVisible(false);
    this.ambientBottom.setVisible(false);
    this.leftTrain.setVisible(true);
    this.rightTrain.setVisible(true);

    playSfx('whistle', { volume: 0.55 });
    this.spawnNextTrainPair();
  }

  public returnToTitle(): void {
    this.screen = 'title';
    this.phase = 'idle';
    this.currentPuzzle = null;
    this.leftTrain.setVisible(false);
    this.rightTrain.setVisible(false);
    this.expressBanner.setVisible(false);
    this.ambientTop.setVisible(true);
    this.ambientBottom.setVisible(true);
    this.progressBarGfx.clear();
    this.emitState();
  }

  public selectOption(index: number): void {
    if (this.screen !== 'playing' || this.phase !== 'approaching' || !this.currentPuzzle) return;
    if (index < 0 || index >= this.currentPuzzle.options.length) return;
    this.selectedOptionIndex = index;
    playSfx('switch', { rate: 0.96 + index * 0.04 });
    this.redrawHubIndicators();
    this.emitState();
  }

  public toggleComma(): void {
    if (this.screen !== 'playing' || this.phase !== 'approaching') return;
    this.commaEnabled = !this.commaEnabled;
    playSfx('comma', { rate: this.commaEnabled ? 1.08 : 0.88 });
    this.redrawHubIndicators();
    this.emitState();
  }

  public coupleNow(): void {
    if (this.screen !== 'playing' || this.phase !== 'approaching' || !this.currentPuzzle) return;
    this.evaluateCoupling(true);
  }

  public advanceAfterFeedback(): void {
    if (this.screen !== 'playing') return;
    if (this.phase === 'derailed' || this.phase === 'coupled') {
      this.checkShiftEndOrNext();
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.streak / 2));
  }

  public getCurrentPuzzle(): ClausePuzzle | null {
    return this.currentPuzzle;
  }

  public getStateSnapshot(): GameStateSnapshot {
    const selectedWord =
      this.currentPuzzle && this.selectedOptionIndex >= 0
        ? this.currentPuzzle.options[this.selectedOptionIndex]?.word ?? null
        : null;
    const cfg = MODE_CONFIG[this.mode];
    return {
      screen: this.screen,
      mode: this.mode,
      score: Math.round(this.score),
      lives: this.lives,
      maxLives: this.maxLives,
      streak: this.streak,
      bestStreak: this.bestStreak,
      multiplier: this.getMultiplier(),
      roundIndex: this.roundIndex,
      totalRounds: cfg.totalRounds,
      timeRemaining: Math.max(0, Math.ceil(this.timeRemaining)),
      trainsCoupled: this.trainsCoupled,
      attempts: this.attempts,
      selectedOptionIndex: this.selectedOptionIndex,
      commaEnabled: this.commaEnabled,
      trainProgress: Number(this.trainProgress.toFixed(3)),
      phase: this.phase,
      currentPuzzleId: this.currentPuzzle?.id ?? null,
      player: {
        selectedWord,
        commaEnabled: this.commaEnabled,
        badge: computeBadgeForScore(this.score),
      },
    };
  }

  // ---------------- INTERNAL GAMEPLAY FLOW ----------------

  private spawnNextTrainPair(): void {
    if (this.puzzleDeck.length === 0) {
      this.puzzleDeck = shufflePuzzles();
    }
    this.currentPuzzle = this.puzzleDeck.pop()!;
    this.roundIndex += 1;
    this.selectedOptionIndex = -1;
    this.commaEnabled = false;
    this.trainProgress = 0;
    this.phase = 'approaching';
    this.phaseTimer = 0;
    this.tickWarnTimer = 0;

    // Speed escalation for Endless Freight & Speed Run
    const cfg = MODE_CONFIG[this.mode];
    if (this.mode === 'endless_rush') {
      const speedups = Math.floor(this.trainsCoupled / 2);
      this.approachDuration = Math.max(6.2, cfg.baseDuration - speedups * 1.05);
    } else if (this.mode === 'speed_run') {
      this.approachDuration = Math.max(7.5, cfg.baseDuration - Math.floor(this.trainsCoupled / 3) * 0.6);
    } else {
      this.approachDuration = Math.max(10.5, cfg.baseDuration - (this.roundIndex - 1) * 0.45);
    }

    this.tweens.killTweensOf([this.leftTrain, this.rightTrain, this.expressBanner]);
    this.leftTrain.setAngle(0).setAlpha(1);
    this.rightTrain.setAngle(0).setAlpha(1);
    this.leftRoofTag.setText('CLAUSE 1');
    this.rightRoofTag.setText('CLAUSE 2');
    this.expressBanner.setVisible(false);

    this.updateTrainVisualPositions();
    this.redrawHubIndicators();
    gameBus.emit('puzzle:loaded', this.currentPuzzle, this.getStateSnapshot());
    this.emitState();
  }

  private evaluateCoupling(manualEarly: boolean): void {
    if (!this.currentPuzzle) return;
    const puzzle = this.currentPuzzle;
    this.attempts += 1;

    const chosenOpt =
      this.selectedOptionIndex >= 0 ? puzzle.options[this.selectedOptionIndex] : null;
    const correctConnector = puzzle.requiresComma ? `, ${puzzle.answer}` : puzzle.answer;
    const correctSentence = `${puzzle.leftClause}${puzzle.requiresComma ? ',' : ''} ${puzzle.answer} ${puzzle.rightClause}`;

    let outcome: RoundOutcome;

    if (!chosenOpt) {
      outcome = {
        correct: false,
        reason: 'no_selection',
        bangTitle: 'SWITCH MISSED!',
        explanation: `No conjunction switch was thrown in time! Use "${correctConnector}" for ${puzzle.logicLabel.toLowerCase()}.`,
        correctSentence,
        pointsAwarded: 0,
        speedBonus: 0,
      };
    } else if (chosenOpt.word !== puzzle.answer) {
      outcome = {
        correct: false,
        reason: 'wrong_conjunction',
        bangTitle: Math.random() < 0.5 ? 'DERAILED!' : 'LOGIC SPLAT!',
        explanation: `"${chosenOpt.word}" shows ${chosenOpt.meaning}, not ${puzzle.logicLabel.toLowerCase()}. ${puzzle.wrongLogicFlavor}`,
        correctSentence,
        pointsAwarded: 0,
        speedBonus: 0,
      };
    } else if (puzzle.requiresComma && !this.commaEnabled) {
      outcome = {
        correct: false,
        reason: 'missing_comma',
        bangTitle: 'COMMA CRASH!',
        explanation: `Right word ("${puzzle.answer}"), missing comma! Joining 2 full clauses with FANBOYS needs a comma before "${puzzle.answer}".`,
        correctSentence,
        pointsAwarded: 0,
        speedBonus: 0,
      };
    } else if (!puzzle.requiresComma && this.commaEnabled) {
      outcome = {
        correct: false,
        reason: 'extra_comma',
        bangTitle: 'COMMA JAM!',
        explanation: `Right word ("${puzzle.answer}"), extra comma! Subordinating conjunctions in the middle of a sentence need NO comma.`,
        correctSentence,
        pointsAwarded: 0,
        speedBonus: 0,
      };
    } else {
      // SUCCESS!
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.trainsCoupled += 1;
      const mult = this.getMultiplier();
      const basePts = 120 * mult;
      const speedBonus = manualEarly
        ? Math.round(Math.max(10, (1 - this.trainProgress) * 100)) * mult
        : 20 * mult;
      const totalPts = basePts + speedBonus;
      this.score += totalPts;

      outcome = {
        correct: true,
        reason: 'express',
        bangTitle: speedBonus >= 80 ? 'EXPRESS BOOST!' : 'COUPLED!',
        explanation: `Spot-on ${puzzle.logicLabel.toLowerCase()} logic with "${correctConnector}"!`,
        correctSentence,
        pointsAwarded: totalPts,
        speedBonus,
      };
    }

    if (outcome.correct) {
      this.phase = 'coupled';
      this.phaseTimer = 0;
      this.trainProgress = 1;
      this.coupleVelocity = 0;
      this.updateTrainVisualPositions();

      playSfx('couple', { volume: 0.78 });
      if (this.streak >= 2) {
        playSfx('whistle', { volume: 0.42, rate: 1.08 });
      }
      this.sparkEmitter.explode(26, this.viewW * 0.5, this.centerY);
      this.steamEmitter.explode(14, this.viewW * 0.5, this.centerY - 12);

      this.expressBanner
        .setText(`${outcome.bangTitle} +${outcome.pointsAwarded}`)
        .setColor('#FFD24C')
        .setScale(0.5)
        .setAlpha(1)
        .setVisible(true);

      this.tweens.add({
        targets: this.expressBanner,
        scale: 1.05,
        y: this.centerY - 104 * this.trackScale,
        duration: 320,
        ease: 'Back.easeOut',
      });
    } else {
      this.phase = 'derailed';
      this.phaseTimer = 0;
      this.streak = 0;
      if (this.mode !== 'speed_run') {
        this.lives = Math.max(0, this.lives - 1);
      }

      playSfx('derail', { volume: 0.75 });
      this.cameras.main.shake(260, 0.009);
      this.dustEmitter.explode(22, this.viewW * 0.5, this.centerY);

      // Comical tilt off-track
      this.tweens.add({
        targets: this.leftTrain,
        angle: -16,
        y: this.centerY - 22 * this.trackScale,
        x: this.leftTrain.x - 28 * this.trackScale,
        duration: 280,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: this.rightTrain,
        angle: 17,
        y: this.centerY + 24 * this.trackScale,
        x: this.rightTrain.x + 28 * this.trackScale,
        duration: 280,
        ease: 'Back.easeOut',
      });
    }

    gameBus.emit('round:outcome', outcome, this.getStateSnapshot());
    this.emitState();
  }

  private checkShiftEndOrNext(): void {
    const cfg = MODE_CONFIG[this.mode];
    const outOfLives = this.mode !== 'speed_run' && this.lives <= 0;
    const finishedRounds = this.mode === 'mad_conductor' && this.roundIndex >= cfg.totalRounds;
    const outOfTime = this.mode === 'speed_run' && this.timeRemaining <= 0;

    if (outOfLives || finishedRounds || outOfTime) {
      this.finishShift();
    } else {
      this.spawnNextTrainPair();
    }
  }

  private finishShift(): void {
    this.screen = 'gameover';
    this.phase = 'idle';
    this.progressBarGfx.clear();
    playSfx('badge', { volume: 0.72 });
    const snap = this.getStateSnapshot();
    const badge: BadgeTier = computeBadgeForScore(this.score);
    gameBus.emit('shift:complete', snap, badge);
    this.emitState();
  }

  // ---------------- UPDATE & DETERMINISTIC SIMULATION ----------------

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 100) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused || dt <= 0) return;

    this.chugTime += dt;

    // Title screen ambient trains
    if (this.screen === 'title') {
      const speed = 115 * this.trackScale;
      this.ambientTop.x += speed * dt;
      if (this.ambientTop.x > this.viewW + 320) this.ambientTop.x = -320;
      this.ambientBottom.x -= speed * 0.88 * dt;
      if (this.ambientBottom.x < -320) this.ambientBottom.x = this.viewW + 320;

      this.steamTimer += dt;
      if (this.steamTimer >= 0.28) {
        this.steamTimer = 0;
        this.steamEmitter.emitParticleAt(this.ambientTop.x + 70 * this.trackScale, this.ambientTop.y, 1);
        this.steamEmitter.emitParticleAt(this.ambientBottom.x - 70 * this.trackScale, this.ambientBottom.y, 1);
      }
      this.turntable.rotation = Math.sin(this.chugTime * 0.6) * 0.04;
      return;
    }

    if (this.screen !== 'playing') return;

    // Speed run countdown
    if (this.mode === 'speed_run' && this.phase === 'approaching') {
      const prevSec = Math.ceil(this.timeRemaining);
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      const nextSec = Math.ceil(this.timeRemaining);
      if (nextSec !== prevSec) {
        this.emitState();
      }
      if (this.timeRemaining <= 0) {
        this.finishShift();
        return;
      }
    }

    if (this.phase === 'approaching') {
      this.trainProgress = Math.min(1, this.trainProgress + dt / this.approachDuration);
      this.updateTrainVisualPositions();
      this.redrawHubIndicators();

      // Steam puffs from both locomotives
      this.steamTimer += dt;
      if (this.steamTimer >= 0.22) {
        this.steamTimer = 0;
        const leftSmokeX = this.leftTrain.x + 175 * this.trackScale * 0.68;
        const rightSmokeX = this.rightTrain.x - 175 * this.trackScale * 0.68;
        this.steamEmitter.emitParticleAt(leftSmokeX, this.centerY - 4, 1);
        this.steamEmitter.emitParticleAt(rightSmokeX, this.centerY - 4, 1);
      }

      // Urgency warning tick when trains are close to the hub
      if (this.trainProgress >= 0.78) {
        this.tickWarnTimer += dt;
        if (this.tickWarnTimer >= 0.45) {
          this.tickWarnTimer = 0;
          playSfx('tick', { volume: 0.45, rate: 1.0 + (this.trainProgress - 0.78) * 1.4 });
        }
      }

      if (this.trainProgress >= 1) {
        this.evaluateCoupling(false);
      }
    } else if (this.phase === 'coupled') {
      this.phaseTimer += dt;
      // Express speed boost zoom-off to the right!
      this.coupleVelocity = Math.min(1500, this.coupleVelocity + 2400 * dt);
      this.leftTrain.x += this.coupleVelocity * dt;
      this.rightTrain.x += this.coupleVelocity * dt;

      this.steamTimer += dt;
      if (this.steamTimer >= 0.06) {
        this.steamTimer = 0;
        this.sparkEmitter.emitParticleAt(this.leftTrain.x + 140 * this.trackScale * 0.68, this.centerY, 1);
        this.steamEmitter.emitParticleAt(this.leftTrain.x + 120 * this.trackScale * 0.68, this.centerY - 6, 1);
      }

      if (this.phaseTimer >= 1.15) {
        this.checkShiftEndOrNext();
      }
    } else if (this.phase === 'derailed') {
      this.phaseTimer += dt;
      // Auto-advance after 4.2s if player hasn't clicked "NEXT TRAIN"
      if (this.phaseTimer >= 4.2) {
        this.checkShiftEndOrNext();
      }
    }
  }

  private updateTrainVisualPositions(): void {
    if (this.phase === 'coupled' || this.phase === 'derailed') return;

    const halfW = this.viewW * 0.5;
    const trainVisualScale = this.trackScale * 0.68;
    // Left train front bumper is at +375 * scale from container center; right train at -375 * scale
    const hubGap = 258 * trainVisualScale;
    const startOffset = Math.max(halfW * 0.88, hubGap + 210 * trainVisualScale);

    const bob = Math.sin(this.chugTime * 16) * 1.6;
    const currentOffset = Phaser.Math.Linear(startOffset, hubGap, this.trainProgress);

    this.leftTrain.setPosition(halfW - currentOffset, this.centerY + bob);
    this.rightTrain.setPosition(halfW + currentOffset, this.centerY - bob);
  }

  private redrawHubIndicators(): void {
    this.hubRing.clear();
    this.progressBarGfx.clear();

    const cx = this.viewW * 0.5;
    const cy = this.centerY;
    const r = 82 * this.trackScale;

    // Color-coded signal halo around turntable
    let ringColor = 0xe8a825; // mustard neutral
    if (this.currentPuzzle && this.selectedOptionIndex >= 0) {
      const opt = this.currentPuzzle.options[this.selectedOptionIndex];
      ringColor = opt.category === 'fanboys' ? 0xd93829 : 0x1f7a7a;
    }

    this.hubRing.lineStyle(6 * this.trackScale, ringColor, 0.92);
    this.hubRing.strokeCircle(cx, cy, r);

    // Extra bright mustard outer ring when Comma is ON
    if (this.commaEnabled) {
      this.hubRing.lineStyle(4 * this.trackScale, 0xffd24c, 0.95);
      this.hubRing.strokeCircle(cx, cy, r + 9 * this.trackScale);
    }

    // Track approach urgency bar underneath the turntable
    if (this.screen === 'playing' && this.phase === 'approaching') {
      const barW = Math.min(340, this.viewW * 0.34);
      const barH = 12;
      const bx = cx - barW * 0.5;
      const by = cy + r + 18 * this.trackScale;

      this.progressBarGfx.fillStyle(0x1a2e44, 0.9);
      this.progressBarGfx.fillRoundedRect(bx - 3, by - 3, barW + 6, barH + 6, 8);

      const fillColor = this.trainProgress > 0.78 ? 0xd93829 : this.trainProgress > 0.5 ? 0xe8a825 : 0x1f7a7a;
      this.progressBarGfx.fillStyle(fillColor, 1);
      this.progressBarGfx.fillRoundedRect(bx, by, Math.max(6, barW * this.trainProgress), barH, 5);
    }
  }

  private emitState(): void {
    gameBus.emit('state:changed', this.getStateSnapshot());
  }
}
