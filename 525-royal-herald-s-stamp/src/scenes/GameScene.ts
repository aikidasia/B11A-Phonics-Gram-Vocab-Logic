import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { ROUNDS } from '../data/rounds';
import { playSfx } from '../audio';
import type { HudSnapshot, RoundSummaryData, ScreenMode, TooltipEvent, WordPrompt } from '../types';

interface WordCard {
  id: number;
  prompt: WordPrompt;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  tagText: Phaser.GameObjects.Text;
  badgeSprite?: Phaser.GameObjects.Image;
  width: number;
  height: number;
  resolved: boolean;
  stampedCorrectly: boolean;
}

export interface SceneEvents {
  ready: [];
  hudUpdate: [HudSnapshot];
  tooltip: [TooltipEvent];
  roundComplete: [RoundSummaryData];
  screenChange: [ScreenMode];
}

const STREAK_HALO_THRESHOLD = 3;

export class GameScene extends Phaser.Scene {
  readonly gameEvents = new EventEmitter<SceneEvents>();

  // Screen & run state
  screenMode: ScreenMode = 'title';
  score = 0;
  streak = 0;
  bestStreak = 0;
  roundIndex = 0;
  resolvedCount = 0;
  correctCount = 0;
  totalAttemptedInRun = 0;
  totalCorrectInRun = 0;
  paused = false;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private scrollY = 374;
  private scrollH = 300;
  private gateX = 435;
  private gateHalfW = 135;
  private speedScale = 1;

  // Display objects
  private deskBg!: Phaser.GameObjects.Image;
  private parchmentScroll!: Phaser.GameObjects.TileSprite;
  private scrollShadowTop!: Phaser.GameObjects.Graphics;
  private gateGraphics!: Phaser.GameObjects.Graphics;
  private haloGraphics!: Phaser.GameObjects.Graphics;
  private goldenStamp!: Phaser.GameObjects.Image;
  private royalScribe!: Phaser.GameObjects.Image;
  private sparkleEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Word queue & active cards
  private cards: WordCard[] = [];
  private nextCardId = 1;
  private pendingPrompts: WordPrompt[] = [];
  private spawnTimerPx = 0;
  private roundEndDelay = -1;

  // Visual timers
  private elapsedTime = 0;
  private stampBusy = false;
  private stampRestX = 435;
  private stampRestY = 250;
  private haloPulse = 0;
  private prevGamepadStamp = false;
  private prevGamepadStart = false;

  constructor() {
    super('GameScene');
  }

  preload(): void {
    this.load.image('scriptorium_desk', 'assets/backgrounds/scriptorium_desk.png');
    this.load.image('parchment_tile', 'assets/backgrounds/parchment_tile.png');
    this.load.image('golden_stamp', 'assets/sprites/golden_stamp.png');
    this.load.image('crown_seal', 'assets/sprites/crown_seal.png');
    this.load.image('jester_bell', 'assets/sprites/jester_bell.png');
    this.load.image('royal_scribe', 'assets/sprites/royal_scribe.png');
  }

  create(): void {
    // Reset per-run flags safely for Phaser singleton scene reuse
    this.screenMode = 'title';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.roundIndex = 0;
    this.resolvedCount = 0;
    this.correctCount = 0;
    this.totalAttemptedInRun = 0;
    this.totalCorrectInRun = 0;
    this.paused = false;
    this.cards = [];
    this.pendingPrompts = [];
    this.roundEndDelay = -1;
    this.stampBusy = false;
    this.elapsedTime = 0;

    // Create tiny procedural gold sparkle texture once
    if (!this.textures.exists('gold_spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffe680, 1);
      g.fillCircle(8, 8, 6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 2.5);
      g.generateTexture('gold_spark', 16, 16);
      g.destroy();
    }

    // 1. Background Desk
    this.deskBg = this.add.image(0, 0, 'scriptorium_desk').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Drop shadow behind parchment scroll
    this.scrollShadowTop = this.add.graphics().setDepth(1);

    // 3. Seamless Horizontally Rolling Parchment Scroll
    this.parchmentScroll = this.add
      .tileSprite(0, 0, 1280, 300, 'parchment_tile')
      .setOrigin(0.5, 0.5)
      .setDepth(2);

    // 4. Golden Streak Halo + Central Gilded Stamp Gate
    this.haloGraphics = this.add.graphics().setDepth(3);
    this.gateGraphics = this.add.graphics().setDepth(4);

    // 5. Royal Scribe Portrait (lower-left corner)
    this.royalScribe = this.add
      .image(0, 0, 'royal_scribe')
      .setOrigin(0.5, 1)
      .setDepth(14);

    // 6. Gilded Capitalization Stamp (hovers over gate, slams on word cards)
    this.goldenStamp = this.add
      .image(0, 0, 'golden_stamp')
      .setOrigin(0.5, 0.85)
      .setDepth(20);

    // 7. Gold-leaf sparkle particle emitter
    this.sparkleEmitter = this.add.particles(0, 0, 'gold_spark', {
      lifespan: { min: 380, max: 760 },
      speed: { min: 70, max: 210 },
      scale: { start: 1.0, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: 160,
      emitting: false,
    });
    this.sparkleEmitter.setDepth(25);

    // Keyboard Controls
    this.input.keyboard?.on('keydown-SPACE', this.onStampKey, this);
    this.input.keyboard?.on('keydown-ENTER', this.onStampKey, this);

    // Responsive Layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.scale.on('resize', this.onResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.input.keyboard?.off('keydown-SPACE', this.onStampKey, this);
      this.input.keyboard?.off('keydown-ENTER', this.onStampKey, this);
    });

    this.gameEvents.emit('ready');
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);
    this.speedScale = Phaser.Math.Clamp(this.viewW / 1280, 0.68, 1.15);

    // Cover background desk cleanly
    const deskScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.deskBg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(deskScale);

    // Parchment scroll horizontal band
    const compact = this.viewH < 460;
    this.scrollY = compact ? this.viewH * 0.51 : this.viewH * 0.52;
    this.scrollH = Phaser.Math.Clamp(
      this.viewH * (compact ? 0.48 : 0.44),
      152,
      320
    );

    const tileScale = this.scrollH / 1024;
    this.parchmentScroll
      .setPosition(this.viewW * 0.5, this.scrollY)
      .setSize(this.viewW, this.scrollH)
      .setTileScale(tileScale, tileScale);

    // Subtle desk drop shadow beneath the scroll
    this.scrollShadowTop.clear();
    this.scrollShadowTop.fillStyle(0x0b0502, 0.42);
    this.scrollShadowTop.fillRect(0, this.scrollY - this.scrollH * 0.5 - 8, this.viewW, 12);
    this.scrollShadowTop.fillRect(0, this.scrollY + this.scrollH * 0.5 - 2, this.viewW, 14);

    // Central gilded stamp gate (offset slightly left so words have long reading runway from right)
    this.gateX = this.viewW * 0.34;
    this.gateHalfW = Phaser.Math.Clamp(this.viewW * 0.125, 86, 152);

    // Golden stamp resting position poised right above the gate
    const stampScale = Phaser.Math.Clamp(this.scrollH / 620, 0.24, 0.44);
    this.goldenStamp.setScale(stampScale);
    this.stampRestX = this.gateX;
    this.stampRestY = this.scrollY - this.scrollH * 0.36;
    if (!this.stampBusy) {
      this.goldenStamp.setPosition(this.stampRestX, this.stampRestY);
    }

    // Royal scribe portrait in lower-left corner (clear of center stamp button)
    const scribeTargetH = compact ? Math.min(110, this.viewH * 0.28) : Math.min(176, this.viewH * 0.25);
    const scribeScale = scribeTargetH / 512;
    this.royalScribe
      .setScale(scribeScale)
      .setPosition(Math.max(58, this.viewW * 0.085), this.viewH + 4)
      .setVisible(this.viewW >= 540);

    // Reposition active cards vertically to match scroll center
    for (const card of this.cards) {
      card.container.y = this.scrollY;
    }

    this.drawGateAndHalo();
  }

  private drawGateAndHalo(): void {
    const g = this.gateGraphics;
    g.clear();

    const innerTop = this.scrollY - this.scrollH * 0.36;
    const innerH = this.scrollH * 0.72;
    const left = this.gateX - this.gateHalfW;
    const w = this.gateHalfW * 2;

    const wordInGate = this.getGateCandidateCard() !== null;
    const haloActive = this.streak >= STREAK_HALO_THRESHOLD;

    // Soft gilded highlight inside the stamp gate
    const fillAlpha = wordInGate ? 0.22 : 0.1;
    g.fillStyle(haloActive ? 0xffd54f : 0xd9a53b, fillAlpha);
    g.fillRoundedRect(left, innerTop, w, innerH, 14);

    // Outer & inner ornate gold-leaf frame
    g.lineStyle(wordInGate ? 4 : 3, haloActive ? 0xffe478 : 0xc9922e, wordInGate ? 0.96 : 0.78);
    g.strokeRoundedRect(left, innerTop, w, innerH, 14);

    g.lineStyle(1.5, 0x6b1c24, 0.65);
    g.strokeRoundedRect(left + 5, innerTop + 5, w - 10, innerH - 10, 10);

    // Corner gold diamonds on the gate
    const corners = [
      [left, innerTop],
      [left + w, innerTop],
      [left, innerTop + innerH],
      [left + w, innerTop + innerH],
    ];
    g.fillStyle(0xf5cf6b, 0.95);
    for (const [cx, cy] of corners) {
      g.fillCircle(cx, cy, 5);
    }

    // Golden Halo visual effect when Royal Streak >= 3
    const h = this.haloGraphics;
    h.clear();
    if (haloActive && this.screenMode === 'playing') {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 5.2);
      const radius = this.gateHalfW * (1.08 + pulse * 0.1 + this.haloPulse * 0.18);
      h.lineStyle(6, 0xffe066, 0.28 + pulse * 0.2);
      h.strokeCircle(this.gateX, this.scrollY, radius);
      h.lineStyle(2.5, 0xfff3b0, 0.55 + pulse * 0.25);
      h.strokeCircle(this.gateX, this.scrollY, radius * 0.88);
    }
  }

  private onStampKey(): void {
    if (this.screenMode === 'playing' && !this.paused) {
      this.stampGate();
    }
  }

  startNewGame(): void {
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.totalAttemptedInRun = 0;
    this.totalCorrectInRun = 0;
    this.startRound(0);
  }

  startNextRound(): void {
    const nextIdx = this.roundIndex + 1;
    if (nextIdx < ROUNDS.length) {
      this.startRound(nextIdx);
    } else {
      this.startNewGame();
    }
  }

  private startRound(index: number): void {
    this.clearCards();
    this.roundIndex = index;
    const cfg = ROUNDS[index];
    this.resolvedCount = 0;
    this.correctCount = 0;
    this.pendingPrompts = [...cfg.words];
    this.spawnTimerPx = 0;
    this.roundEndDelay = -1;
    this.screenMode = 'playing';
    this.paused = false;

    // Immediately place the first word on the visible right runway so there is zero empty wait
    if (this.pendingPrompts.length > 0) {
      const first = this.pendingPrompts.shift()!;
      this.spawnWordCard(first, Math.max(this.gateX + this.gateHalfW + 170, this.viewW * 0.78));
    }

    this.gameEvents.emit('screenChange', 'playing');
    this.emitHud();
  }

  private clearCards(): void {
    for (const card of this.cards) {
      card.container.destroy();
    }
    this.cards = [];
  }

  private emitHud(): void {
    const cfg = ROUNDS[this.roundIndex] ?? ROUNDS[0];
    this.gameEvents.emit('hudUpdate', {
      roundIndex: this.roundIndex,
      totalRounds: ROUNDS.length,
      roundTitle: cfg.title,
      resolvedCount: this.resolvedCount,
      totalWords: cfg.words.length,
      score: this.score,
      streak: this.streak,
      haloActive: this.streak >= STREAK_HALO_THRESHOLD,
    });
  }

  private spawnWordCard(prompt: WordPrompt, startX?: number): void {
    const compact = this.viewH < 460;
    const fontSize = compact ? 22 : 29;
    const container = this.add
      .container(startX ?? this.viewW + 130, this.scrollY)
      .setDepth(8);

    const label = this.add
      .text(0, -2, prompt.raw, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: '#2b190d',
      })
      .setOrigin(0.5, 0.5);

    const tagText = this.add
      .text(0, compact ? 24 : 30, '', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: compact ? '12px' : '14px',
        color: '#6b1a23',
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0);

    const padX = compact ? 28 : 38;
    const cardW = Math.max(compact ? 148 : 185, Math.ceil(label.width + padX * 2));
    const cardH = compact ? 74 : 96;

    const plate = this.add.graphics();
    this.drawCardPlate(plate, cardW, cardH, 'idle');

    container.add([plate, label, tagText]);
    container.setSize(cardW, cardH);
    container.setInteractive({ useHandCursor: true });

    const card: WordCard = {
      id: this.nextCardId++,
      prompt,
      container,
      plate,
      label,
      tagText,
      width: cardW,
      height: cardH,
      resolved: false,
      stampedCorrectly: false,
    };

    container.on('pointerdown', () => {
      if (this.screenMode === 'playing' && !this.paused && !card.resolved) {
        this.stampCard(card);
      }
    });

    this.cards.push(card);
  }

  private drawCardPlate(
    g: Phaser.GameObjects.Graphics,
    w: number,
    h: number,
    state: 'idle' | 'crowned' | 'jester' | 'passed_ok' | 'missed'
  ): void {
    g.clear();
    const x = -w / 2;
    const y = -h / 2;

    let fillColor = 0xfdf5e2;
    let borderColor = 0xb88935;
    let borderWidth = 2.5;

    if (state === 'crowned') {
      fillColor = 0xfff8dc;
      borderColor = 0xe6b432;
      borderWidth = 3.5;
    } else if (state === 'jester') {
      fillColor = 0xfce6dc;
      borderColor = 0xa82534;
      borderWidth = 3;
    } else if (state === 'passed_ok') {
      fillColor = 0xedf6ec;
      borderColor = 0x2d7a4d;
      borderWidth = 2.5;
    } else if (state === 'missed') {
      fillColor = 0xe9eef7;
      borderColor = 0x3b6394;
      borderWidth = 2.5;
    }

    // Subtle warm drop shadow
    g.fillStyle(0x2d1a0b, 0.16);
    g.fillRoundedRect(x + 3, y + 4, w, h, 12);

    // Illuminated plaque fill
    g.fillStyle(fillColor, 0.96);
    g.fillRoundedRect(x, y, w, h, 12);

    // Gold/status frame
    g.lineStyle(borderWidth, borderColor, 1);
    g.strokeRoundedRect(x, y, w, h, 12);

    // Subtle inner rule
    g.lineStyle(1, borderColor, 0.35);
    g.strokeRoundedRect(x + 4, y + 4, w - 8, h - 8, 9);
  }

  private getGateCandidateCard(): WordCard | null {
    let best: WordCard | null = null;
    let bestDist = Infinity;
    for (const card of this.cards) {
      if (card.resolved) continue;
      const dist = Math.abs(card.container.x - this.gateX);
      const maxReach = this.gateHalfW + card.width * 0.45;
      if (dist <= maxReach && dist < bestDist) {
        best = card;
        bestDist = dist;
      }
    }
    return best;
  }

  stampGate(): boolean {
    if (this.screenMode !== 'playing' || this.paused) return false;
    // Prefer a card inside the gate; otherwise stamp the nearest visible unresolved card on the scroll
    let target = this.getGateCandidateCard();
    if (!target) {
      let bestDist = Infinity;
      for (const card of this.cards) {
        if (card.resolved) continue;
        if (card.container.x < 0 || card.container.x > this.viewW) continue;
        const dist = Math.abs(card.container.x - this.gateX);
        if (dist < bestDist) {
          bestDist = dist;
          target = card;
        }
      }
    }
    if (target) {
      this.stampCard(target);
      return true;
    }
    // Empty stamp slam at gate for tactile feedback
    this.animateStampSlam(this.gateX, this.scrollY - 6);
    playSfx('page_click', { volume: 0.45 });
    return false;
  }

  private animateStampSlam(targetX: number, targetY: number): void {
    this.stampBusy = true;
    this.tweens.killTweensOf(this.goldenStamp);
    const baseScale = this.goldenStamp.scaleX;

    this.tweens.chain({
      targets: this.goldenStamp,
      tweens: [
        {
          x: targetX,
          y: targetY + 14,
          scaleX: baseScale * 1.12,
          scaleY: baseScale * 0.88,
          duration: 85,
          ease: 'Cubic.easeIn',
        },
        {
          y: targetY - 12,
          scaleX: baseScale * 0.96,
          scaleY: baseScale * 1.05,
          duration: 95,
          ease: 'Back.easeOut',
        },
        {
          x: this.stampRestX,
          y: this.stampRestY,
          scaleX: baseScale,
          scaleY: baseScale,
          duration: 180,
          ease: 'Quad.easeOut',
          onComplete: () => {
            this.stampBusy = false;
          },
        },
      ],
    });
  }

  private stampCard(card: WordCard): void {
    if (card.resolved) return;
    card.resolved = true;
    this.resolvedCount++;
    this.totalAttemptedInRun++;

    this.animateStampSlam(card.container.x, card.container.y);

    if (card.prompt.shouldCapitalize) {
      // CORRECT: Crown with capital letters!
      card.stampedCorrectly = true;
      this.correctCount++;
      this.totalCorrectInRun++;
      this.streak++;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }

      const streakBonus = Math.min(this.streak - 1, 5) * 25;
      const pts = 100 + streakBonus;
      this.score += pts;

      // Transform text into capitalized royal gold-burgundy lettering
      card.label.setText(card.prompt.capitalized);
      card.label.setColor('#6e1320');
      card.tagText.setText(card.prompt.category).setColor('#8c5d12').setAlpha(1);
      this.drawCardPlate(card.plate, card.width, card.height, 'crowned');

      // Pop golden crown emblem onto top of the card
      const crownScale = this.viewH < 460 ? 0.16 : 0.21;
      const crown = this.add
        .image(0, -card.height * 0.52, 'crown_seal')
        .setOrigin(0.5, 0.5)
        .setScale(0.01);
      card.container.add(crown);
      card.badgeSprite = crown;

      this.tweens.add({
        targets: crown,
        scaleX: crownScale,
        scaleY: crownScale,
        duration: 240,
        ease: 'Back.easeOut',
      });

      this.tweens.add({
        targets: card.container,
        scaleX: 1.07,
        scaleY: 1.07,
        duration: 110,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      // Sparkle burst & floating score
      this.sparkleEmitter.explode(this.streak >= STREAK_HALO_THRESHOLD ? 20 : 12, card.container.x, card.container.y - 10);
      this.spawnFloatingText(
        card.container.x,
        card.container.y - card.height * 0.65,
        streakBonus > 0 ? `+${pts} Royal Streak!` : `+${pts}`,
        '#ffe47a'
      );

      playSfx('stamp_correct', { jitter: 0.04 });
      if (this.streak >= STREAK_HALO_THRESHOLD && this.streak % 3 === 0) {
        this.haloPulse = 1;
        playSfx('streak_halo', { volume: 0.72 });
        this.bounceScribe();
      }
      navigator.vibrate?.(15);
    } else {
      // OVER-CAPITALIZED COMMON NOUN: Ring Jester's Bell + paper crinkle + gentle tooltip!
      this.streak = 0;
      this.drawCardPlate(card.plate, card.width, card.height, 'jester');
      card.label.setColor('#7d1d29');
      card.tagText.setText('Stays Lowercase').setColor('#8a202d').setAlpha(1);

      const bellScale = this.viewH < 460 ? 0.17 : 0.22;
      const bell = this.add
        .image(card.width * 0.42, -card.height * 0.44, 'jester_bell')
        .setOrigin(0.5, 0.5)
        .setScale(bellScale);
      card.container.add(bell);
      card.badgeSprite = bell;

      // Playful jester's bell shake
      this.tweens.add({
        targets: bell,
        angle: { from: -22, to: 22 },
        duration: 90,
        repeat: 4,
        yoyo: true,
        ease: 'Sine.easeInOut',
        onComplete: () => bell.setAngle(0),
      });

      this.tweens.add({
        targets: card.container,
        angle: { from: -3, to: 3 },
        duration: 75,
        repeat: 3,
        yoyo: true,
        onComplete: () => card.container.setAngle(0),
      });

      playSfx('jester_bell', { volume: 0.85 });
      this.gameEvents.emit('tooltip', {
        kind: 'jester',
        text: card.prompt.reason,
      });
    }

    this.emitHud();
    this.checkRoundCompletion();
  }

  private resolvePassedCard(card: WordCard): void {
    if (card.resolved) return;
    card.resolved = true;
    this.resolvedCount++;
    this.totalAttemptedInRun++;

    if (!card.prompt.shouldCapitalize) {
      // Correctly let common noun pass lowercase!
      this.correctCount++;
      this.totalCorrectInRun++;
      this.streak++;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }
      const pts = 50;
      this.score += pts;

      this.drawCardPlate(card.plate, card.width, card.height, 'passed_ok');
      card.tagText.setText('Lowercase ✓').setColor('#1e663d').setAlpha(1);
      this.spawnFloatingText(card.container.x, card.container.y - card.height * 0.55, `+${pts}`, '#a8f0c0');
      playSfx('page_click', { volume: 0.65, rate: 1.15 });

      if (this.streak >= STREAK_HALO_THRESHOLD && this.streak % 3 === 0) {
        this.haloPulse = 1;
        playSfx('streak_halo', { volume: 0.65 });
        this.bounceScribe();
      }
    } else {
      // Missed a word that needed capitalization — gentle learning cue
      this.streak = 0;
      this.drawCardPlate(card.plate, card.width, card.height, 'missed');
      card.label.setText(card.prompt.capitalized).setColor('#234775');
      card.tagText.setText('Needed Capital').setColor('#2c558a').setAlpha(1);

      playSfx('missed_chime', { volume: 0.72 });
      this.gameEvents.emit('tooltip', {
        kind: 'missed',
        text: card.prompt.reason,
      });
    }

    this.emitHud();
    this.checkRoundCompletion();
  }

  private bounceScribe(): void {
    if (!this.royalScribe.visible) return;
    const baseY = this.viewH + 4;
    this.tweens.killTweensOf(this.royalScribe);
    this.royalScribe.y = baseY;
    this.tweens.add({
      targets: this.royalScribe,
      y: baseY - 14,
      duration: 140,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: this.viewH < 460 ? '18px' : '22px',
        color,
        stroke: '#261208',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 820,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private checkRoundCompletion(): void {
    const cfg = ROUNDS[this.roundIndex];
    if (this.resolvedCount >= cfg.words.length && this.roundEndDelay < 0) {
      this.roundEndDelay = 1.1; // Brief celebratory glide before decree summary
    }
  }

  private finishRound(): void {
    const cfg = ROUNDS[this.roundIndex];
    const isFinal = this.roundIndex >= ROUNDS.length - 1;
    const accuracy =
      cfg.words.length > 0 ? Math.round((this.correctCount / cfg.words.length) * 100) : 100;

    this.screenMode = isFinal ? 'gameover' : 'round_summary';
    playSfx('round_fanfare', { volume: 0.85 });

    this.gameEvents.emit('roundComplete', {
      roundIndex: this.roundIndex,
      totalRounds: ROUNDS.length,
      roundTitle: cfg.title,
      score: this.score,
      accuracy,
      bestStreak: this.bestStreak,
      correctCount: this.correctCount,
      totalCount: cfg.words.length,
      isFinal,
    });
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    let stampPressed = false;
    let startPressed = false;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) stampPressed = true;
      if (pad.buttons[9]?.pressed) startPressed = true;
    }

    if (stampPressed && !this.prevGamepadStamp) {
      if (this.screenMode === 'playing' && !this.paused) {
        this.stampGate();
      }
    }
    if (startPressed && !this.prevGamepadStart) {
      if (this.screenMode === 'title' || this.screenMode === 'gameover') {
        this.startNewGame();
      } else if (this.screenMode === 'round_summary') {
        this.startNextRound();
      }
    }
    this.prevGamepadStamp = stampPressed;
    this.prevGamepadStart = startPressed;
  }

  override update(_time: number, delta: number): void {
    this.pollGamepad();
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  stepSimulation(dt: number): void {
    this.elapsedTime += dt;
    if (this.haloPulse > 0) {
      this.haloPulse = Math.max(0, this.haloPulse - dt * 1.8);
    }

    // Gentle idle bob of the golden stamp when hovering
    if (!this.stampBusy) {
      this.goldenStamp.x = this.stampRestX;
      this.goldenStamp.y = this.stampRestY + Math.sin(this.elapsedTime * 3.1) * 5;
    }

    // Ambient gentle parchment scroll on title / summary screens
    if (this.screenMode !== 'playing') {
      this.parchmentScroll.tilePositionX += 24 * dt;
      this.drawGateAndHalo();
      return;
    }

    const cfg = ROUNDS[this.roundIndex];
    const scrollPxPerSec = cfg.scrollSpeed * this.speedScale;
    const dx = scrollPxPerSec * dt;

    // Roll the seamless parchment scroll from right to left
    this.parchmentScroll.tilePositionX += dx / this.parchmentScroll.tileScaleX;

    // Spawn upcoming words with consistent spacing
    if (this.pendingPrompts.length > 0) {
      this.spawnTimerPx += dx;
      const neededSpacing = cfg.spawnSpacing * this.speedScale;
      if (this.spawnTimerPx >= neededSpacing) {
        this.spawnTimerPx -= neededSpacing;
        const nextPrompt = this.pendingPrompts.shift()!;
        this.spawnWordCard(nextPrompt);
      }
    }

    // Advance cards along the scroll
    const passThresholdX = this.gateX - this.gateHalfW - 18;
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const card = this.cards[i];
      card.container.x -= dx;

      if (!card.resolved && card.container.x + card.width * 0.35 < passThresholdX) {
        this.resolvePassedCard(card);
      }

      if (card.container.x < -card.width - 80) {
        card.container.destroy();
        this.cards.splice(i, 1);
      }
    }

    // Update gate highlight and golden halo
    this.drawGateAndHalo();

    // Finish round after short celebratory glide
    if (this.roundEndDelay >= 0) {
      this.roundEndDelay -= dt;
      if (this.roundEndDelay <= 0) {
        this.roundEndDelay = -1;
        this.finishRound();
      }
    }
  }

  getActiveWordCount(): number {
    return this.cards.length;
  }

  getGatePosition(): { x: number; y: number } {
    return { x: this.gateX, y: this.scrollY };
  }
}
