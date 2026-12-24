import Phaser from 'phaser';
import { PuppetMood, SpeakerId } from '../types';

const MOOD_FRAME: Record<PuppetMood, number> = {
  idle: 0,
  talking: 1,
  happy: 2,
  confused: 3,
};

export interface StageSceneEvents {
  onReady?: () => void;
}

export class StageScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private spotlightGraphics!: Phaser.GameObjects.Graphics;
  private barnaby!: Phaser.GameObjects.Sprite;
  private pip!: Phaser.GameObjects.Sprite;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private bubbleContainer!: Phaser.GameObjects.Container;
  private bubbleBg!: Phaser.GameObjects.Graphics;
  private bubbleSpeakerLabel!: Phaser.GameObjects.Text;
  private bubbleText!: Phaser.GameObjects.Text;

  private activeSpeaker: SpeakerId = 'pip';
  private barnabyMood: PuppetMood = 'idle';
  private pipMood: PuppetMood = 'idle';
  private isSpeaking = false;
  private speakTimer = 0;
  private simTime = 0;
  private spotlightPulse = 0;
  private bubbleVisible = false;
  private bubbleStr = '';
  private bubbleGold = false;

  // Cached layout anchor positions
  private stageCenterY = 260;
  private barnabyBaseX = 320;
  private pipBaseX = 960;
  private puppetBaseY = 340;
  private puppetScale = 0.5;
  private stageHeightRatio = 0.56;

  private onReadyCb?: () => void;

  constructor(events?: StageSceneEvents) {
    super({ key: 'StageScene' });
    this.onReadyCb = events?.onReady;
  }

  preload(): void {
    this.load.image('stage_bg', 'assets/backgrounds/stage_bg.png');
    this.load.spritesheet('barnaby', 'assets/sprites/barnaby_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('pip', 'assets/sprites/pip_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    // Reset per-run state cleanly
    this.simTime = 0;
    this.isSpeaking = false;
    this.speakTimer = 0;
    this.spotlightPulse = 0;
    this.barnabyMood = 'idle';
    this.pipMood = 'idle';

    // Generate soft golden star spark texture once (persists across restarts)
    if (!this.textures.exists('gold_spark')) {
      const canvasTex = this.textures.createCanvas('gold_spark', 32, 32);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
        grad.addColorStop(0.35, 'rgba(255, 214, 92, 0.95)');
        grad.addColorStop(0.7, 'rgba(255, 168, 38, 0.35)');
        grad.addColorStop(1, 'rgba(255, 140, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        // Crisp 4-point star highlight
        ctx.fillStyle = '#fffbe6';
        ctx.beginPath();
        ctx.moveTo(16, 2);
        ctx.lineTo(19, 13);
        ctx.lineTo(30, 16);
        ctx.lineTo(19, 19);
        ctx.lineTo(16, 30);
        ctx.lineTo(13, 19);
        ctx.lineTo(2, 16);
        ctx.lineTo(13, 13);
        ctx.closePath();
        ctx.fill();
        canvasTex.refresh();
      }
    }

    // Background image
    this.bg = this.add.image(0, 0, 'stage_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Golden spotlight cones (additive blend)
    this.spotlightGraphics = this.add.graphics().setDepth(2);
    this.spotlightGraphics.setBlendMode(Phaser.BlendModes.ADD);

    // Barnaby the Bear (stage left, facing right)
    this.barnaby = this.add
      .sprite(0, 0, 'barnaby', 0)
      .setOrigin(0.5, 0.88)
      .setDepth(4);

    // Pip the Fox (stage right, flipped to face left toward Barnaby)
    this.pip = this.add
      .sprite(0, 0, 'pip', 0)
      .setOrigin(0.5, 0.88)
      .setFlipX(true)
      .setDepth(4);

    // Spotlight spark particle emitter
    this.sparkEmitter = this.add.particles(0, 0, 'gold_spark', {
      speed: { min: 70, max: 240 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.0, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 650, max: 1200 },
      gravityY: 160,
      rotate: { min: 0, max: 360 },
      blendMode: 'ADD',
      emitting: false,
    });
    this.sparkEmitter.setDepth(8);

    // Stage live speech bubble container
    this.bubbleContainer = this.add.container(0, 0).setDepth(10).setVisible(false);
    this.bubbleBg = this.add.graphics();
    this.bubbleSpeakerLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#8c2d19',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);
    this.bubbleText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        color: '#2b1810',
        align: 'center',
        wordWrap: { width: 320 },
      })
      .setOrigin(0.5, 0.5);
    this.bubbleContainer.add([this.bubbleBg, this.bubbleSpeakerLabel, this.bubbleText]);

    // Initial layout & resize listener (cleaned up on shutdown)
    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.onReadyCb?.();
  }

  public setStageHeightRatio(ratio: number): void {
    this.stageHeightRatio = ratio;
    if (this.bg) {
      this.layout(this.scale.width, this.scale.height);
    }
  }

  private layout(width: number, height: number): void {
    if (!this.bg || !this.barnaby || !this.pip) return;

    const isCompactPhone = height < 460 || width < 640;
    // Top region visible above the teleprompter desk
    const visibleStageH = height * this.stageHeightRatio;

    // Fit stage background nicely across the full viewport while framing the stage ledge cleanly
    const bgScaleX = width / 2048;
    const bgScaleY = Math.max(visibleStageH * 1.14, height * 0.62) / 1024;
    const bgScale = Math.max(bgScaleX, bgScaleY);
    this.bg.setScale(bgScale);
    this.bg.setPosition(width * 0.5, visibleStageH * 0.52);

    // Position puppets resting behind the wooden puppet-stage ledge
    this.stageCenterY = visibleStageH * 0.52;
    this.puppetBaseY = visibleStageH * (isCompactPhone ? 0.98 : 0.94);

    const spread = Math.min(width * 0.25, isCompactPhone ? 180 : 285);
    this.barnabyBaseX = width * 0.5 - spread;
    this.pipBaseX = width * 0.5 + spread;

    // Responsive puppet scale (preserving 1:1 uniform scale across frames)
    const targetPuppetHeight = Phaser.Math.Clamp(visibleStageH * (isCompactPhone ? 0.72 : 0.66), 130, 290);
    this.puppetScale = targetPuppetHeight / 512;

    this.barnaby.setScale(this.puppetScale);
    this.pip.setScale(this.puppetScale);

    this.updatePuppetPositions();
    this.redrawSpotlights(width, visibleStageH);
    this.redrawSpeechBubble(width, visibleStageH);
  }

  public setCuePresentation(speaker: SpeakerId, spokenBubble: string, showBubble = true): void {
    this.activeSpeaker = speaker;
    this.barnabyMood = 'idle';
    this.pipMood = 'idle';
    this.isSpeaking = false;
    this.bubbleStr = spokenBubble;
    this.bubbleGold = false;
    this.bubbleVisible = showBubble;

    if (this.barnaby && this.pip) {
      this.barnaby.setFrame(MOOD_FRAME.idle);
      this.pip.setFrame(MOOD_FRAME.idle);
      this.redrawSpotlights(this.scale.width, this.scale.height * this.stageHeightRatio);
      this.redrawSpeechBubble(this.scale.width, this.scale.height * this.stageHeightRatio);
    }
  }

  public setMoods(barnaby: PuppetMood, pip: PuppetMood): void {
    this.barnabyMood = barnaby;
    this.pipMood = pip;
    if (this.barnaby) this.barnaby.setFrame(MOOD_FRAME[barnaby]);
    if (this.pip) this.pip.setFrame(MOOD_FRAME[pip]);
  }

  public getMoods(): { barnaby: PuppetMood; pip: PuppetMood } {
    return { barnaby: this.barnabyMood, pip: this.pipMood };
  }

  public playSuccessPerformance(speaker: SpeakerId, completedLine: string): void {
    this.activeSpeaker = speaker;
    this.isSpeaking = true;
    this.speakTimer = 1.65;
    this.spotlightPulse = 1.0;
    this.bubbleStr = completedLine;
    this.bubbleGold = true;
    this.bubbleVisible = true;

    // Listener cheers happily while speaker performs!
    if (speaker === 'barnaby') {
      this.barnabyMood = 'talking';
      this.pipMood = 'happy';
    } else {
      this.pipMood = 'talking';
      this.barnabyMood = 'happy';
    }

    if (this.barnaby && this.pip) {
      this.barnaby.setFrame(MOOD_FRAME[this.barnabyMood]);
      this.pip.setFrame(MOOD_FRAME[this.pipMood]);
      this.redrawSpeechBubble(this.scale.width, this.scale.height * this.stageHeightRatio);

      // Burst golden spotlight sparks framing above the speaking puppet!
      const sx = speaker === 'barnaby' ? this.barnabyBaseX : this.pipBaseX;
      const sy = this.puppetBaseY - 310 * this.puppetScale;
      this.sparkEmitter.explode(24, sx, sy);
    }
  }

  public playConfusedReaction(speaker: SpeakerId): void {
    this.isSpeaking = false;
    if (speaker === 'barnaby') {
      this.barnabyMood = 'confused';
      this.pipMood = 'idle';
    } else {
      this.pipMood = 'confused';
      this.barnabyMood = 'idle';
    }
    if (this.barnaby) this.barnaby.setFrame(MOOD_FRAME[this.barnabyMood]);
    if (this.pip) this.pip.setFrame(MOOD_FRAME[this.pipMood]);
  }

  public playCurtainCallCelebration(): void {
    this.isSpeaking = false;
    this.barnabyMood = 'happy';
    this.pipMood = 'happy';
    this.bubbleVisible = false;
    this.spotlightPulse = 1.2;

    if (this.barnaby && this.pip) {
      this.barnaby.setFrame(MOOD_FRAME.happy);
      this.pip.setFrame(MOOD_FRAME.happy);
      this.bubbleContainer.setVisible(false);

      const midX = this.scale.width * 0.5;
      const y = this.puppetBaseY - 110;
      this.sparkEmitter.explode(24, this.barnabyBaseX, y);
      this.sparkEmitter.explode(24, this.pipBaseX, y);
      this.sparkEmitter.explode(28, midX, y - 35);
    }
  }

  public hideSpeechBubble(): void {
    this.bubbleVisible = false;
    if (this.bubbleContainer) {
      this.bubbleContainer.setVisible(false);
    }
  }

  /** Deterministic step helper used by both Phaser update and window.game.sim(). */
  public step(dtSeconds: number): void {
    if (!this.barnaby || !this.pip) return;
    this.simTime += dtSeconds;

    if (this.spotlightPulse > 0) {
      this.spotlightPulse = Math.max(0, this.spotlightPulse - dtSeconds * 0.85);
      this.redrawSpotlights(this.scale.width, this.scale.height * this.stageHeightRatio);
    }

    if (this.isSpeaking) {
      this.speakTimer -= dtSeconds;
      const mouthOpen = Math.floor(this.simTime * 8) % 2 === 0;
      const activeSprite = this.activeSpeaker === 'barnaby' ? this.barnaby : this.pip;
      if (this.speakTimer > 0) {
        activeSprite.setFrame(mouthOpen ? MOOD_FRAME.talking : MOOD_FRAME.idle);
      } else {
        this.isSpeaking = false;
        this.barnabyMood = 'happy';
        this.pipMood = 'happy';
        this.barnaby.setFrame(MOOD_FRAME.happy);
        this.pip.setFrame(MOOD_FRAME.happy);
      }
    }

    this.updatePuppetPositions();
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.step(dt);
  }

  private updatePuppetPositions(): void {
    const t = this.simTime;

    // Gentle theatrical hand-puppet bobbing + energetic bounce when talking/happy
    const bSpeak = this.isSpeaking && this.activeSpeaker === 'barnaby';
    const pSpeak = this.isSpeaking && this.activeSpeaker === 'pip';

    const bBob = bSpeak
      ? Math.abs(Math.sin(t * 11)) * -12
      : this.barnabyMood === 'happy'
        ? Math.abs(Math.sin(t * 7)) * -8
        : Math.sin(t * 2.1) * 4;
    const pBob = pSpeak
      ? Math.abs(Math.sin(t * 11.5)) * -12
      : this.pipMood === 'happy'
        ? Math.abs(Math.sin(t * 7.2 + 0.6)) * -8
        : Math.sin(t * 2.3 + 1.4) * 4;

    const bTilt = bSpeak
      ? Math.sin(t * 9) * 0.06
      : this.barnabyMood === 'confused'
        ? -0.07
        : Math.sin(t * 1.4) * 0.02;
    const pTilt = pSpeak
      ? Math.sin(t * 9.5) * 0.06
      : this.pipMood === 'confused'
        ? 0.07
        : Math.sin(t * 1.5 + 1.1) * 0.02;

    this.barnaby.setPosition(this.barnabyBaseX, this.puppetBaseY + bBob);
    this.barnaby.setRotation(bTilt);

    this.pip.setPosition(this.pipBaseX, this.puppetBaseY + pBob);
    this.pip.setRotation(pTilt);
  }

  private redrawSpotlights(width: number, visibleStageH: number): void {
    if (!this.spotlightGraphics) return;
    this.spotlightGraphics.clear();

    const activeX = this.activeSpeaker === 'barnaby' ? this.barnabyBaseX : this.pipBaseX;
    const otherX = this.activeSpeaker === 'barnaby' ? this.pipBaseX : this.barnabyBaseX;
    const topY = -20;
    const floorY = visibleStageH * 1.05;
    const coneHalfW = Math.min(width * 0.2, 220);

    // Main golden spotlight on active speaker
    const mainAlpha = 0.17 + this.spotlightPulse * 0.14;
    this.spotlightGraphics.fillStyle(0xffd269, mainAlpha);
    this.spotlightGraphics.beginPath();
    this.spotlightGraphics.moveTo(activeX - 24, topY);
    this.spotlightGraphics.lineTo(activeX + 24, topY);
    this.spotlightGraphics.lineTo(activeX + coneHalfW, floorY);
    this.spotlightGraphics.lineTo(activeX - coneHalfW, floorY);
    this.spotlightGraphics.closePath();
    this.spotlightGraphics.fillPath();

    // Inner bright core beam
    this.spotlightGraphics.fillStyle(0xfff1b8, mainAlpha * 0.65);
    this.spotlightGraphics.beginPath();
    this.spotlightGraphics.moveTo(activeX - 10, topY);
    this.spotlightGraphics.lineTo(activeX + 10, topY);
    this.spotlightGraphics.lineTo(activeX + coneHalfW * 0.52, floorY);
    this.spotlightGraphics.lineTo(activeX - coneHalfW * 0.52, floorY);
    this.spotlightGraphics.closePath();
    this.spotlightGraphics.fillPath();

    // Soft ambient fill on listening puppet
    this.spotlightGraphics.fillStyle(0xffd98a, 0.06 + this.spotlightPulse * 0.08);
    this.spotlightGraphics.beginPath();
    this.spotlightGraphics.moveTo(otherX - 18, topY);
    this.spotlightGraphics.lineTo(otherX + 18, topY);
    this.spotlightGraphics.lineTo(otherX + coneHalfW * 0.72, floorY);
    this.spotlightGraphics.lineTo(otherX - coneHalfW * 0.72, floorY);
    this.spotlightGraphics.closePath();
    this.spotlightGraphics.fillPath();
  }

  private redrawSpeechBubble(width: number, visibleStageH: number): void {
    if (!this.bubbleContainer) return;
    if (!this.bubbleVisible || !this.bubbleStr) {
      this.bubbleContainer.setVisible(false);
      return;
    }

    const isCompact = visibleStageH < 240 || width < 640;
    const maxTextW = Math.min(width * 0.44, isCompact ? 260 : 340);

    this.bubbleSpeakerLabel.setFontSize(isCompact ? 11 : 13);
    this.bubbleSpeakerLabel.setText(
      this.activeSpeaker === 'barnaby' ? 'BARNABY SAYS' : 'PIP SAYS'
    );

    this.bubbleText.setFontSize(isCompact ? 15 : 19);
    this.bubbleText.setWordWrapWidth(maxTextW, true);
    this.bubbleText.setText(this.bubbleStr);

    const padX = isCompact ? 16 : 22;
    const padY = isCompact ? 10 : 14;
    const labelH = this.bubbleSpeakerLabel.height + 4;
    const bw = Math.max(this.bubbleText.width + padX * 2, isCompact ? 150 : 200);
    const bh = labelH + this.bubbleText.height + padY * 2;

    this.bubbleBg.clear();
    // Soft warm drop shadow
    this.bubbleBg.fillStyle(0x1a0906, 0.35);
    this.bubbleBg.fillRoundedRect(-bw / 2 + 3, -bh / 2 + 4, bw, bh, 16);

    // Cream parchment fill (warmer gold tint when solved!)
    this.bubbleBg.fillStyle(this.bubbleGold ? 0xfff5d1 : 0xfdf6e7, 0.96);
    this.bubbleBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);

    // Border
    this.bubbleBg.lineStyle(this.bubbleGold ? 3 : 2, this.bubbleGold ? 0xe5a935 : 0x9b5a32, 1);
    this.bubbleBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);

    // Pointer tail toward the active puppet
    const tailDir = this.activeSpeaker === 'barnaby' ? -1 : 1;
    const tailX = tailDir * Math.min(bw * 0.28, 60);
    this.bubbleBg.fillStyle(this.bubbleGold ? 0xfff5d1 : 0xfdf6e7, 0.96);
    this.bubbleBg.beginPath();
    this.bubbleBg.moveTo(tailX - 10, bh / 2 - 2);
    this.bubbleBg.lineTo(tailX + 10, bh / 2 - 2);
    this.bubbleBg.lineTo(tailX + tailDir * 14, bh / 2 + 12);
    this.bubbleBg.closePath();
    this.bubbleBg.fillPath();

    this.bubbleSpeakerLabel.setPosition(0, -bh / 2 + padY - 2);
    this.bubbleText.setPosition(0, -bh / 2 + padY + labelH + this.bubbleText.height / 2);

    // Place bubble centered in the upper-middle stage between puppets, shifted slightly toward speaker
    const anchorX = Phaser.Math.Clamp(
      width * 0.5 + (this.activeSpeaker === 'barnaby' ? -width * 0.05 : width * 0.05),
      bw / 2 + 18,
      width - bw / 2 - 18
    );
    const anchorY = Phaser.Math.Clamp(
      visibleStageH * (isCompact ? 0.36 : 0.33),
      bh / 2 + (isCompact ? 42 : 58),
      visibleStageH - bh / 2 - 26
    );

    this.bubbleContainer.setPosition(anchorX, anchorY);
    this.bubbleContainer.setVisible(true);
  }
}
