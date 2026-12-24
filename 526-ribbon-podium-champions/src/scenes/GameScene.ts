import Phaser from 'phaser';
import type { AthleteId, ChoiceKind, RoundSpec } from '../types';

interface ConfettiPiece {
  rect: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  rotSpeed: number;
  wobblePhase: number;
  wobbleSpeed: number;
  life: number;
  maxLife: number;
  isGold: boolean;
}

interface FloatingNote {
  text: Phaser.GameObjects.Text;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  baseX: number;
  phase: number;
}

interface CrowdSpark {
  dot: Phaser.GameObjects.Arc;
  baseY: number;
  phase: number;
  speed: number;
}

export class GameScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private podium!: Phaser.GameObjects.Image;
  private owl!: Phaser.GameObjects.Image;
  private owlBubbleBg!: Phaser.GameObjects.Graphics;
  private owlBubbleText!: Phaser.GameObjects.Text;
  private owlBubbleContainer!: Phaser.GameObjects.Container;
  private trophySprite!: Phaser.GameObjects.Image;
  private spotlightRing!: Phaser.GameObjects.Ellipse;
  private hootBeam!: Phaser.GameObjects.Graphics;
  private podiumTagBg!: Phaser.GameObjects.Graphics;
  private podiumTagText!: Phaser.GameObjects.Text;
  private podiumTagContainer!: Phaser.GameObjects.Container;
  private bonusHalo!: Phaser.GameObjects.Arc;

  private athleteSprites: Phaser.GameObjects.Image[] = [];
  private athleteBaseY: number[] = [];
  private awardedRibbon: Phaser.GameObjects.Image | null = null;

  private confetti: ConfettiPiece[] = [];
  private floatingNotes: FloatingNote[] = [];
  private crowdSparks: CrowdSpark[] = [];

  private currentRound: RoundSpec | null = null;
  private simTime = 0;
  private celebrationTimer = 0;
  private hootBeamTimer = 0;
  private crowdCheerTimer = 0;
  private isTitleShowcase = true;

  private podiumRect = new Phaser.Geom.Rectangle(0, 0, 300, 180);
  private resizeHandler?: () => void;

  private onSceneReady?: () => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  setReadyCallback(cb: () => void): void {
    this.onSceneReady = cb;
  }

  preload(): void {
    this.load.image('stadium', 'assets/backgrounds/stadium.png');
    this.load.image('podium', 'assets/sprites/podium.png');
    this.load.image('owl_guru', 'assets/sprites/owl_guru.png');
    this.load.image('athlete_cheetah', 'assets/sprites/athlete_cheetah.png');
    this.load.image('athlete_frog', 'assets/sprites/athlete_frog.png');
    this.load.image('athlete_bear', 'assets/sprites/athlete_bear.png');
    this.load.image('athlete_peacock', 'assets/sprites/athlete_peacock.png');
    this.load.image('gold_trophy', 'assets/sprites/gold_trophy.png');
    this.load.image('ribbon_badge', 'assets/sprites/ribbon_badge.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.athleteSprites = [];
    this.athleteBaseY = [];
    this.confetti = [];
    this.floatingNotes = [];
    this.crowdSparks = [];
    this.awardedRibbon = null;
    this.simTime = 0;
    this.celebrationTimer = 0;
    this.hootBeamTimer = 0;
    this.crowdCheerTimer = 0;
    this.isTitleShowcase = true;

    // 1. Stadium Background
    this.bg = this.add.image(0, 0, 'stadium').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Subtle animated stadium spectators in the bleachers
    const crowdColors = [0xff5c5c, 0xffd23f, 0x4ecdc4, 0xff9f1c, 0xa26bfa, 0x6ef08b];
    for (let i = 0; i < 28; i++) {
      const dot = this.add
        .circle(0, 0, 5, crowdColors[i % crowdColors.length], 0.92)
        .setStrokeStyle(1.5, 0x1a2742, 0.75)
        .setDepth(2);
      this.crowdSparks.push({
        dot,
        baseY: 0,
        phase: i * 0.45,
        speed: 3.5 + (i % 4) * 0.7,
      });
    }

    // 3. Bonus Round Golden Halo behind podium
    this.bonusHalo = this.add
      .circle(0, 0, 140, 0xffe45e, 0.24)
      .setDepth(4)
      .setVisible(false);

    // 4. Owl Hoot Beam (shines down onto 1st place podium when multiplier activates)
    this.hootBeam = this.add.graphics().setDepth(18).setAlpha(0);

    // 5. Podium
    this.podium = this.add.image(0, 0, 'podium').setOrigin(0.5, 1).setDepth(6);

    // 6. 1st-place spotlight ring
    this.spotlightRing = this.add
      .ellipse(0, 0, 108, 22, 0xffe566, 0.35)
      .setStrokeStyle(2.5, 0xfff3a1, 0.9)
      .setDepth(7);

    // 7. Gold Trophy (shown during Gold Trophy Bonus Rounds)
    this.trophySprite = this.add
      .image(0, 0, 'gold_trophy')
      .setOrigin(0.5, 1)
      .setDepth(11)
      .setVisible(false);

    // 8. Grammar Guru Owl
    this.owl = this.add.image(0, 0, 'owl_guru').setOrigin(0.5, 1).setDepth(12);

    // Owl Speech Bubble
    this.owlBubbleBg = this.add.graphics();
    this.owlBubbleText = this.add
      .text(0, 0, 'Hoo-ray! Ready\nfor grammar gold?', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#172645',
        align: 'center',
        wordWrap: { width: 150 },
      })
      .setOrigin(0.5, 0.5);
    this.owlBubbleContainer = this.add
      .container(0, 0, [this.owlBubbleBg, this.owlBubbleText])
      .setDepth(16);

    // Podium Group-Size Tag
    this.podiumTagBg = this.add.graphics();
    this.podiumTagText = this.add
      .text(0, 0, 'PODIUM SHOWCASE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#fffef5',
        stroke: '#10203e',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);
    this.podiumTagContainer = this.add
      .container(0, 0, [this.podiumTagBg, this.podiumTagText])
      .setDepth(15);

    // Initial showcase cast for title screen
    this.populateShowcaseAthletes(['cheetah', 'frog', 'bear']);
    this.setOwlSpeech('Hoo-ray! Let the\nGrammar Games begin!');
    this.layoutScene();

    this.resizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.onSceneReady?.();
  }

  private populateShowcaseAthletes(ids: AthleteId[]): void {
    this.clearAthletes();
    ids.forEach((id) => {
      const sprite = this.add
        .image(0, 0, `athlete_${id}`)
        .setOrigin(0.5, 0.99)
        .setDepth(9);
      this.athleteSprites.push(sprite);
      this.athleteBaseY.push(0);
    });
  }

  private clearAthletes(): void {
    for (const sp of this.athleteSprites) {
      sp.destroy();
    }
    this.athleteSprites = [];
    this.athleteBaseY = [];
    if (this.awardedRibbon) {
      this.awardedRibbon.destroy();
      this.awardedRibbon = null;
    }
  }

  showTitleShowcase(): void {
    this.isTitleShowcase = true;
    this.currentRound = null;
    this.trophySprite.setVisible(false);
    this.bonusHalo.setVisible(false);
    this.populateShowcaseAthletes(['cheetah', 'frog', 'bear']);
    this.setPodiumTag('OLYMPIC CREATURE SHOWCASE', 0x1b3870);
    this.setOwlSpeech('Hoo-ray! Ready\nfor grammar gold?');
    this.layoutScene();
  }

  loadRound(round: RoundSpec, multiplier: number): void {
    this.isTitleShowcase = false;
    this.currentRound = round;
    this.celebrationTimer = 0;

    this.populateShowcaseAthletes(round.athletes);
    this.trophySprite.setVisible(Boolean(round.isBonus));
    this.bonusHalo.setVisible(Boolean(round.isBonus));

    if (round.isBonus) {
      this.setPodiumTag('★ GOLD TROPHY BONUS ROUND ★', 0xb36200);
      this.setOwlSpeech('Gold Trophy Round!\nIrregulars = 2× pts!');
    } else if (round.groupSize === 2) {
      this.setPodiumTag('2 CONTENDERS • COMPARATIVE', 0x1e5bc6);
      this.setOwlSpeech(
        multiplier > 1
          ? `×${multiplier} Star Streak!\nCompare 2 athletes!`
          : `Compare 2 athletes!\nCheck the syllables!`
      );
    } else {
      this.setPodiumTag('3 CONTENDERS • SUPERLATIVE', 0x7e2cb8);
      this.setOwlSpeech(
        multiplier > 1
          ? `×${multiplier} Star Streak!\nCrown 1 of 3!`
          : `3 contenders! Pick\nthe superlative!`
      );
    }

    this.layoutScene();

    // Gentle pop-in entrance for contenders
    this.athleteSprites.forEach((sp, idx) => {
      const targetScale = sp.scaleX;
      sp.setScale(targetScale * 0.65);
      this.tweens.add({
        targets: sp,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 260,
        delay: idx * 55,
        ease: 'Back.easeOut',
      });
    });
  }

  setOwlSpeech(message: string): void {
    if (!this.owlBubbleText) return;
    this.owlBubbleText.setText(message);
    const padX = 12;
    const padY = 8;
    const w = Math.max(122, this.owlBubbleText.width + padX * 2);
    const h = Math.max(40, this.owlBubbleText.height + padY * 2);
    this.owlBubbleBg.clear();
    this.owlBubbleBg.fillStyle(0xfffdf2, 0.96);
    this.owlBubbleBg.lineStyle(2.5, 0x1b3159, 1);
    this.owlBubbleBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.owlBubbleBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    // Speech pointer triangle
    this.owlBubbleBg.fillStyle(0xfffdf2, 1);
    this.owlBubbleBg.fillTriangle(-6, h / 2 - 1, 8, h / 2 - 1, 2, h / 2 + 10);
    this.owlBubbleBg.lineStyle(2, 0x1b3159, 1);
    this.owlBubbleBg.lineBetween(-6, h / 2, 2, h / 2 + 10);
    this.owlBubbleBg.lineBetween(8, h / 2, 2, h / 2 + 10);
  }

  private setPodiumTag(text: string, colorHex: number): void {
    if (!this.podiumTagText) return;
    this.podiumTagText.setText(text);
    const w = this.podiumTagText.width + 26;
    const h = 30;
    this.podiumTagBg.clear();
    this.podiumTagBg.fillStyle(colorHex, 0.94);
    this.podiumTagBg.lineStyle(2.5, 0xf7c948, 1);
    this.podiumTagBg.fillRoundedRect(-w / 2, -h / 2, w, h, 15);
    this.podiumTagBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 15);
  }

  isPointOverPodium(clientX: number, clientY: number): boolean {
    const rect = this.game.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * this.scale.width;
    const y = ((clientY - rect.top) / rect.height) * this.scale.height;
    return this.podiumRect.contains(x, y);
  }

  playCorrectCeremony(
    pointsAwarded: number,
    multiplier: number,
    triggerOwlBeam: boolean
  ): void {
    this.celebrationTimer = 2.6;
    this.crowdCheerTimer = 2.6;

    const winner = this.athleteSprites[0];
    if (!winner) return;

    const chestX = winner.x;
    const chestY = winner.y - winner.displayHeight * 0.42;

    // 1. Fly award ribbon smoothly onto the winning athlete's chest
    if (this.awardedRibbon) {
      this.awardedRibbon.destroy();
    }
    const startX = this.scale.width * 0.5;
    const startY = this.scale.height * 0.82;
    const ribbonScale = Math.max(0.18, this.podium.scaleX * 0.34);
    this.awardedRibbon = this.add
      .image(startX, startY, 'ribbon_badge')
      .setScale(ribbonScale * 1.35)
      .setDepth(20);

    this.tweens.add({
      targets: this.awardedRibbon,
      x: chestX,
      y: chestY,
      scaleX: ribbonScale,
      scaleY: ribbonScale,
      angle: 360,
      duration: 420,
      ease: 'Back.easeOut',
    });

    // 2. Joyful victory hop on winning athlete
    const baseY = this.athleteBaseY[0] ?? winner.y;
    this.tweens.add({
      targets: winner,
      y: baseY - Math.min(36, this.scale.height * 0.06),
      duration: 210,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeOut',
    });

    // 3. Confetti burst + sparkling gold paper shower!
    this.spawnConfettiAndGoldPaper(chestX, chestY - 25);

    // 4. Floating score popup
    const scoreStr =
      multiplier > 1 ? `+${pointsAwarded} (×${multiplier}!)` : `+${pointsAwarded}`;
    const pop = this.add
      .text(chestX, chestY - 58, scoreStr, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#ffe866',
        stroke: '#10203e',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(26);

    this.tweens.add({
      targets: pop,
      y: pop.y - 64,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => pop.destroy(),
    });

    // 5. Owl Hoot Beam when star multiplier activates!
    if (triggerOwlBeam) {
      this.triggerOwlHootBeam(multiplier);
    } else {
      this.setOwlSpeech('Hoo-hoo! Exact\ngrammar ribbon!');
    }
  }

  private triggerOwlHootBeam(multiplier: number): void {
    this.hootBeamTimer = 2.4;
    this.setOwlSpeech(`HOO-HOOT! ×${multiplier}\nSTAR MULTIPLIER!`);

    // Owl excited flap hop
    const owlStartY = this.owl.y;
    this.tweens.add({
      targets: this.owl,
      y: owlStartY - 18,
      duration: 180,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeOut',
    });

    // Draw bright golden-white beam shining down onto the winning 1st-place podium
    this.redrawHootBeam();
    this.hootBeam.setAlpha(0);
    this.tweens.add({
      targets: this.hootBeam,
      alpha: 0.78,
      duration: 240,
      yoyo: true,
      hold: 1550,
      ease: 'Sine.easeInOut',
    });

    // Floating musical notes rising from the winning podium
    const winner = this.athleteSprites[0];
    const originX = winner ? winner.x : this.podium.x;
    const originY = winner ? winner.y - 24 : this.podium.y - this.podium.displayHeight;
    const symbols = ['♪', '♫', '★', '♪', '♫', '★', '♪', '♫'];
    const noteColors = ['#ffe866', '#72f2eb', '#ff94c2', '#ffffff', '#ffd166'];

    symbols.forEach((sym, idx) => {
      const note = this.add
        .text(originX + (idx - 3.5) * 22, originY - idx * 8, sym, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${22 + (idx % 3) * 5}px`,
          color: noteColors[idx % noteColors.length],
          stroke: '#14264a',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(24);

      this.floatingNotes.push({
        text: note,
        vx: (Math.random() - 0.5) * 24,
        vy: -(52 + Math.random() * 44),
        life: 0,
        maxLife: 1.7 + Math.random() * 0.6,
        baseX: note.x,
        phase: idx * 0.9,
      });
    });
  }

  private redrawHootBeam(): void {
    const winner = this.athleteSprites[0];
    const cx = winner ? winner.x : this.podium.x;
    const bottomY = this.podium.y - this.podium.displayHeight * 0.88;
    const topW = Math.max(54, this.podium.displayWidth * 0.22);
    const botW = Math.max(115, this.podium.displayWidth * 0.44);

    this.hootBeam.clear();
    // Outer soft golden beam
    this.hootBeam.fillStyle(0xffe875, 0.36);
    this.hootBeam.beginPath();
    this.hootBeam.moveTo(cx - topW / 2, 0);
    this.hootBeam.lineTo(cx + topW / 2, 0);
    this.hootBeam.lineTo(cx + botW / 2, bottomY + 30);
    this.hootBeam.lineTo(cx - botW / 2, bottomY + 30);
    this.hootBeam.closePath();
    this.hootBeam.fillPath();

    // Inner bright white-gold core
    this.hootBeam.fillStyle(0xffffff, 0.42);
    this.hootBeam.beginPath();
    this.hootBeam.moveTo(cx - topW * 0.28, 0);
    this.hootBeam.lineTo(cx + topW * 0.28, 0);
    this.hootBeam.lineTo(cx + botW * 0.26, bottomY + 20);
    this.hootBeam.lineTo(cx - botW * 0.26, bottomY + 20);
    this.hootBeam.closePath();
    this.hootBeam.fillPath();
  }

  playWrongRibbonBounce(kind: ChoiceKind): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const targetX = this.podium.x;
    const targetY = this.podium.y - this.podium.displayHeight * 0.72;
    const ribbonScale = Math.max(0.18, this.podium.scaleX * 0.34);

    const bounced = this.add
      .image(w * 0.5, h * 0.8, 'ribbon_badge')
      .setScale(ribbonScale)
      .setDepth(22);

    // Phase 1: Fly to podium, then Phase 2: Springy boing bounce right off!
    this.tweens.add({
      targets: bounced,
      x: targetX,
      y: targetY,
      duration: 210,
      ease: 'Quad.easeOut',
      onComplete: () => {
        // Playful squash on impact
        bounced.setScale(ribbonScale * 1.28, ribbonScale * 0.72);
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.tweens.add({
          targets: bounced,
          x: targetX + dir * Math.min(260, w * 0.3),
          y: targetY - 60,
          angle: dir * 320,
          scaleX: ribbonScale * 0.9,
          scaleY: ribbonScale * 0.9,
          duration: 320,
          ease: 'Sine.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: bounced,
              y: h + 60,
              angle: dir * 680,
              alpha: 0,
              duration: 420,
              ease: 'Quad.easeIn',
              onComplete: () => bounced.destroy(),
            });
          },
        });
      },
    });

    if (kind === 'double_comparative') {
      this.cameras.main.shake(220, 0.008);
      this.setOwlSpeech('TWEET! Foul!\nNever mix -er + more!');
      const foulText = this.add
        .text(targetX, targetY - 45, 'WHISTLE FOUL!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '26px',
          color: '#ff5247',
          stroke: '#ffffff',
          strokeThickness: 6,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(26);

      this.tweens.add({
        targets: foulText,
        y: foulText.y - 46,
        alpha: 0,
        duration: 1050,
        ease: 'Cubic.easeOut',
        onComplete: () => foulText.destroy(),
      });
    } else {
      this.setOwlSpeech('Boing! Check the\npodium count & syllables!');
      const boingText = this.add
        .text(targetX, targetY - 40, 'BOING!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '24px',
          color: '#ffd166',
          stroke: '#162442',
          strokeThickness: 5,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(26);

      this.tweens.add({
        targets: boingText,
        y: boingText.y - 40,
        alpha: 0,
        duration: 850,
        ease: 'Cubic.easeOut',
        onComplete: () => boingText.destroy(),
      });
    }
  }

  private spawnConfettiAndGoldPaper(cx: number, cy: number): void {
    const w = this.scale.width;
    const festiveColors = [0xff4d6d, 0xffd166, 0x06d6a0, 0x118ab2, 0xb565f7, 0xffffff];
    const goldColors = [0xffe566, 0xffc300, 0xfff3a1, 0xf7b801];

    // 1. Burst confetti around podium
    for (let i = 0; i < 34; i++) {
      const angle = Phaser.Math.FloatBetween(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = Phaser.Math.FloatBetween(140, 320);
      const rect = this.add
        .rectangle(
          cx + Phaser.Math.FloatBetween(-26, 26),
          cy,
          Phaser.Math.Between(8, 13),
          Phaser.Math.Between(5, 9),
          festiveColors[i % festiveColors.length]
        )
        .setDepth(23);

      this.confetti.push({
        rect,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotSpeed: Phaser.Math.FloatBetween(-8, 8),
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: Phaser.Math.FloatBetween(4, 8),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(1.6, 2.5),
        isGold: false,
      });
    }

    // 2. Sparkling gold paper raining down from top of stadium
    for (let i = 0; i < 36; i++) {
      const rect = this.add
        .rectangle(
          Phaser.Math.FloatBetween(w * 0.1, w * 0.9),
          Phaser.Math.FloatBetween(-90, -10),
          Phaser.Math.Between(9, 15),
          Phaser.Math.Between(6, 11),
          goldColors[i % goldColors.length]
        )
        .setDepth(24);

      this.confetti.push({
        rect,
        vx: Phaser.Math.FloatBetween(-28, 28),
        vy: Phaser.Math.FloatBetween(90, 170),
        rotSpeed: Phaser.Math.FloatBetween(-6, 6),
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: Phaser.Math.FloatBetween(3.5, 6.5),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(2.1, 3.0),
        isGold: true,
      });
    }
  }

  layoutScene(): void {
    if (!this.bg || !this.podium) return;
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Scale stadium background to cover viewport cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve bottom space for the announcer console & ribbon rack (compact on short phones)
    const isShort = h < 460;
    const bottomReserve = isShort ? 132 : Math.min(205, Math.max(168, h * 0.29));
    const topReserve = isShort ? 52 : 70;
    const stageH = Math.max(160, h - bottomReserve - topReserve);

    // 2. Position podium centered horizontally, slightly left of Owl Guru
    const podiumX = w < 640 ? w * 0.46 : w * 0.45;
    const podiumBottomY = topReserve + stageH * 0.94;
    const maxPodiumW = Math.min(w * 0.56, 460);
    const maxPodiumH = stageH * 0.46;
    const podiumScale = Math.min(maxPodiumW / 512, maxPodiumH / 256);

    this.podium.setPosition(podiumX, podiumBottomY).setScale(podiumScale);

    const podW = 512 * podiumScale;
    const podH = 256 * podiumScale;
    const podLeft = podiumX - podW * 0.5;
    const podTop = podiumBottomY - podH;

    this.podiumRect.setTo(podLeft - 24, podTop - podH * 0.9, podW + 48, podH * 1.9);

    // Exact tier top-centers from podium.png metadata (512x256):
    // 1st (center): x=0.50, y=21/256=0.082
    // 2nd (left):   x=86/512=0.168, y=88/256=0.344
    // 3rd (right):  x=426/512=0.832, y=130/256=0.508
    const tierSlots = [
      { x: podLeft + podW * 0.5, y: podTop + podH * 0.1 },
      { x: podLeft + podW * 0.168, y: podTop + podH * 0.365 },
      { x: podLeft + podW * 0.832, y: podTop + podH * 0.53 },
    ];

    // Spotlight ring sits on top of 1st-place tier
    this.spotlightRing
      .setPosition(tierSlots[0].x, tierSlots[0].y + 2)
      .setDisplaySize(podW * 0.28, Math.max(14, podH * 0.1));

    // Bonus golden halo behind 1st-place athlete
    this.bonusHalo
      .setPosition(tierSlots[0].x, tierSlots[0].y - podH * 0.42)
      .setRadius(Math.max(70, podW * 0.32));

    // Uniform athlete scale so all creatures match cleanly above podium
    const desiredAthleteH = Math.min(stageH * 0.52, podH * 1.15);
    const athleteScale = desiredAthleteH / 320; // opaque character height is ~315px inside 512px canvas

    this.athleteSprites.forEach((sp, idx) => {
      const slot = tierSlots[idx] ?? tierSlots[0];
      sp.setPosition(slot.x, slot.y).setScale(athleteScale);
      this.athleteBaseY[idx] = slot.y;
    });

    // Gold Trophy beside podium left during bonus rounds
    const trophyScale = podiumScale * 0.72;
    this.trophySprite
      .setPosition(podLeft - Math.max(26, podW * 0.12), podiumBottomY - 6)
      .setScale(trophyScale);

    // Grammar Guru Owl on the right side of the field
    const owlX = Math.min(w - 72, podLeft + podW + Math.max(66, w * 0.11));
    const owlScale = athleteScale * 0.98;
    this.owl.setPosition(owlX, podiumBottomY + 2).setScale(owlScale);

    const owlTopY = podiumBottomY - 318 * owlScale;
    this.owlBubbleContainer.setPosition(
      Math.min(w - 86, Math.max(owlX - 10, podLeft + podW + 20)),
      Math.max(topReserve + 32, owlTopY - 26)
    );

    // Podium Tag sits just under podium front edge
    this.podiumTagContainer.setPosition(podiumX, podiumBottomY + 14);
    this.podiumTagContainer.setVisible(!isShort);

    // Place stadium bleacher spectators across the mid-bleacher band
    const bleacherY = h * 0.52;
    this.crowdSparks.forEach((cs, idx) => {
      const frac = (idx + 0.5) / this.crowdSparks.length;
      const x = w * (0.06 + frac * 0.88);
      const rowOffset = (idx % 3) * (isShort ? 9 : 14);
      const curve = Math.sin(frac * Math.PI) * (isShort ? 12 : 24);
      cs.baseY = bleacherY - rowOffset + curve;
      cs.dot.setPosition(x, cs.baseY);
    });

    if (this.hootBeamTimer > 0) {
      this.redrawHootBeam();
    }
  }

  stepSimulation(dt: number): void {
    this.simTime += dt;

    // 1. Gentle idle breathing/bobbing for athletes & owl
    if (this.celebrationTimer <= 0) {
      this.athleteSprites.forEach((sp, idx) => {
        const baseY = this.athleteBaseY[idx];
        if (baseY !== undefined) {
          const amp = idx === 0 ? 4.5 : 2.5;
          sp.y = baseY - Math.abs(Math.sin(this.simTime * (2.6 + idx * 0.4) + idx)) * amp;
        }
      });
    } else {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    }

    if (this.spotlightRing) {
      const pulse = 1 + Math.sin(this.simTime * 4.2) * 0.06;
      this.spotlightRing.setScale(pulse, pulse);
    }

    if (this.bonusHalo && this.bonusHalo.visible) {
      const bPulse = 1 + Math.sin(this.simTime * 3.4) * 0.08;
      this.bonusHalo.setScale(bPulse);
    }

    // 2. Cheering crowd wave
    const cheerBoost = this.crowdCheerTimer > 0 ? 1 : 0;
    if (this.crowdCheerTimer > 0) {
      this.crowdCheerTimer = Math.max(0, this.crowdCheerTimer - dt);
    }
    for (const cs of this.crowdSparks) {
      const hopAmp = cheerBoost ? 11 : 2.2;
      const spd = cheerBoost ? cs.speed * 2.5 : cs.speed * 0.7;
      cs.dot.y = cs.baseY - Math.abs(Math.sin(this.simTime * spd + cs.phase)) * hopAmp;
    }

    // 3. Confetti & sparkling gold paper physics
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.rect.destroy();
        this.confetti.splice(i, 1);
        continue;
      }
      p.vy += (p.isGold ? 75 : 320) * dt;
      p.rect.x += (p.vx + Math.sin(this.simTime * p.wobbleSpeed + p.wobblePhase) * 32) * dt;
      p.rect.y += p.vy * dt;
      p.rect.rotation += p.rotSpeed * dt;
      // Sparkle shimmer on gold paper
      if (p.isGold) {
        p.rect.scaleX = 0.35 + 0.65 * Math.abs(Math.cos(this.simTime * 9 + p.wobblePhase));
      }
      const fade = 1 - Math.max(0, (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3));
      p.rect.setAlpha(fade);
    }

    // 4. Floating musical notes from Owl Hoot Beam
    for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
      const n = this.floatingNotes[i];
      n.life += dt;
      if (n.life >= n.maxLife) {
        n.text.destroy();
        this.floatingNotes.splice(i, 1);
        continue;
      }
      n.text.y += n.vy * dt;
      n.text.x = n.baseX + Math.sin(this.simTime * 4.5 + n.phase) * 18;
      const alpha = 1 - Math.max(0, (n.life - n.maxLife * 0.6) / (n.maxLife * 0.4));
      n.text.setAlpha(alpha);
    }

    if (this.hootBeamTimer > 0) {
      this.hootBeamTimer = Math.max(0, this.hootBeamTimer - dt);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
