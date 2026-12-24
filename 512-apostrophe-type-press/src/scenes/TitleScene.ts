import Phaser from 'phaser';
import { sound } from '../audio/sound';
import { getCachedRecords } from '../storage';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gearLeft!: Phaser.GameObjects.Image;
  private gearRight!: Phaser.GameObjects.Image;
  private press!: Phaser.GameObjects.Image;
  private typesetter!: Phaser.GameObjects.Sprite;
  private newspaper!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private titleGroup!: Phaser.GameObjects.Container;
  private startBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private dustMotes: { sprite: Phaser.GameObjects.Arc; speedY: number; phase: number }[] = [];
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.starting = false;
    this.dustMotes = [];

    // Background workshop
    this.bg = this.add.image(0, 0, 'printshop_bg').setOrigin(0.5);

    // Subtle warm darkening layer so title plaque & press pop
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0x160f0a, 0.32).setOrigin(0.5);

    // Animated brass gears behind the press
    this.gearLeft = this.add.image(0, 0, 'brass_gear').setOrigin(0.5);
    this.gearRight = this.add.image(0, 0, 'brass_gear').setOrigin(0.5);

    // Miniature brass press & typesetter & newspaper preview
    this.press = this.add.image(0, 0, 'press_frame').setOrigin(0.5);
    this.typesetter = this.add.sprite(0, 0, 'typesetter', 0).setOrigin(0.5, 1);
    this.newspaper = this.add.image(0, 0, 'newspaper_sheet').setOrigin(0.5);

    // Warm golden workshop dust motes
    for (let i = 0; i < 16; i++) {
      const mote = this.add.circle(
        Phaser.Math.Between(0, this.scale.width),
        Phaser.Math.Between(0, this.scale.height),
        Phaser.Math.Between(2, 4),
        0xf5d487,
        Phaser.Math.FloatBetween(0.18, 0.45)
      );
      this.dustMotes.push({
        sprite: mote,
        speedY: Phaser.Math.FloatBetween(6, 16),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    this.buildTitleUI();
    this.layout(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard start
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.beginGame();
      } else if (ev.code === 'KeyM') {
        this.handleToggleMute();
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
    });

    // Update global state handle
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.phase = 'rolling_in';
    }
  }

  private buildTitleUI(): void {
    const records = getCachedRecords();
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    this.titleGroup = this.add.container(0, 0);

    // Vintage brass & cream newspaper header card
    const cardW = 540;
    const cardH = records.bestScore > 0 ? 228 : 196;
    const shadow = this.add.rectangle(4, 6, cardW, cardH, 0x0e0906, 0.55);
    const outerBrass = this.add
      .rectangle(0, 0, cardW, cardH, 0x2b1e16, 0.94)
      .setStrokeStyle(4, 0xd4a24c);
    const innerTrim = this.add
      .rectangle(0, 0, cardW - 14, cardH - 14, 0x000000, 0)
      .setStrokeStyle(1.5, 0x8f6626);

    const kicker = this.add
      .text(0, -cardH / 2 + 24, '★  THE DAILY CONTRACTION WORKSHOP  ★', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f0c869',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -cardH / 2 + 64, 'APOSTROPHE TYPE PRESS', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#f6eedb',
        stroke: '#1a110b',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const divider = this.add.rectangle(0, -cardH / 2 + 95, cardW - 70, 2, 0xd4a24c, 0.7);

    const instructions = this.add
      .text(
        0,
        -cardH / 2 + 128,
        isCoarse
          ? '1. Tap extra letters to POP them out!\n2. Slide & STAMP the apostrophe in the gap!'
          : '1. Click extra letters to POP them out!\n2. Slide & STAMP the apostrophe in the gap!',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#eddcc0',
          align: 'center',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    this.titleGroup.add([shadow, outerBrass, innerTrim, kicker, title, divider, instructions]);

    if (records.bestScore > 0) {
      const recordText = this.add
        .text(
          0,
          cardH / 2 - 26,
          `BEST SCORE: ${records.bestScore}   •   PAPERS PRINTED: ${records.bestPapers}`,
          {
            fontFamily: 'Space Mono, monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#f0c869',
          }
        )
        .setOrigin(0.5);
      this.titleGroup.add(recordText);
    }

    // Big tactile brass Start button
    this.startBtn = this.add.container(0, 0);
    const btnW = 264;
    const btnH = 62;
    const btnShadow = this.add.rectangle(0, 5, btnW, btnH, 0x140c06, 0.7);
    const btnBg = this.add
      .rectangle(0, 0, btnW, btnH, 0xc98a2c)
      .setStrokeStyle(3, 0xfae09a);
    const btnHighlight = this.add.rectangle(0, -btnH / 2 + 8, btnW - 16, 10, 0xfbe6ab, 0.25);
    const btnText = this.add
      .text(0, 1, 'START PRESS', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#1e1208',
      })
      .setOrigin(0.5);

    this.startBtn.add([btnShadow, btnBg, btnHighlight, btnText]);
    this.startBtn.setSize(btnW, btnH);
    this.startBtn.setInteractive({ useHandCursor: true });

    this.startBtn.on('pointerover', () => {
      btnBg.setFillStyle(0xdca03c);
      this.tweens.add({ targets: this.startBtn, scale: 1.04, duration: 100 });
    });
    this.startBtn.on('pointerout', () => {
      btnBg.setFillStyle(0xc98a2c);
      this.tweens.add({ targets: this.startBtn, scale: 1.0, duration: 100 });
    });
    this.startBtn.on('pointerdown', () => {
      this.beginGame();
    });

    // Gentle pulse on Start button
    this.tweens.add({
      targets: btnHighlight,
      alpha: { from: 0.18, to: 0.42 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // Mute button top-right
    this.muteBtn = this.add.container(0, 0);
    const muteBg = this.add
      .rectangle(0, 0, 48, 48, 0x2b1e16, 0.9)
      .setStrokeStyle(2, 0xd4a24c);
    this.muteLabel = this.add
      .text(0, 0, sound.isMuted() ? 'OFF' : 'SFX', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: sound.isMuted() ? '#b98968' : '#f0c869',
      })
      .setOrigin(0.5);
    this.muteBtn.add([muteBg, this.muteLabel]);
    this.muteBtn.setSize(48, 48);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => this.handleToggleMute());
  }

  private handleToggleMute(): void {
    const muted = sound.toggleMute();
    this.muteLabel.setText(muted ? 'OFF' : 'SFX');
    this.muteLabel.setColor(muted ? '#b98968' : '#f0c869');
  }

  public beginGame(): void {
    if (this.starting) return;
    this.starting = true;
    sound.unlockAndStartBgm();
    sound.playBell();
    this.scene.start('PlayScene');
  }

  private layout(w: number, h: number): void {
    // Cover background seamlessly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);

    const compact = h < 480 || w < 700;
    const uiScale = Phaser.Math.Clamp(Math.min(w / 1024, h / 640), 0.62, 1.05);

    // Position decorative press, gears, typesetter, and newspaper around the workbench
    const benchY = h * (compact ? 0.78 : 0.74);
    const pressScale = uiScale * (compact ? 0.66 : 0.78);

    this.press.setPosition(w * 0.5, benchY).setScale(pressScale);

    const gearScale = pressScale * 0.48;
    this.gearLeft
      .setPosition(this.press.x - 175 * pressScale, this.press.y - 35 * pressScale)
      .setScale(gearScale);
    this.gearRight
      .setPosition(this.press.x + 175 * pressScale, this.press.y - 35 * pressScale)
      .setScale(gearScale);

    const sideOffset = Math.min(w * 0.34, 340 * uiScale);
    this.typesetter
      .setPosition(w * 0.5 - sideOffset, h * (compact ? 0.90 : 0.85))
      .setScale(uiScale * (compact ? 0.48 : 0.60))
      .setVisible(w >= 540);

    this.newspaper
      .setPosition(w * 0.5 + sideOffset, benchY + 28 * uiScale)
      .setScale(uiScale * (compact ? 0.42 : 0.54))
      .setVisible(w >= 540);

    // Title card centered upper-middle, Start button right below
    const titleScale = Phaser.Math.Clamp(Math.min((w - 32) / 560, (h * 0.46) / 228), 0.55, 1.0);
    this.titleGroup.setPosition(w / 2, h * (compact ? 0.30 : 0.31)).setScale(titleScale);

    const btnScale = Phaser.Math.Clamp(uiScale, 0.75, 1.05);
    this.startBtn.setPosition(w / 2, h * (compact ? 0.76 : 0.73)).setScale(btnScale);

    this.muteBtn.setPosition(w - 40, 38);
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.gearLeft.rotation += dt * 0.45;
    this.gearRight.rotation -= dt * 0.45;

    for (const m of this.dustMotes) {
      m.sprite.y -= m.speedY * dt;
      m.sprite.x += Math.sin(_time * 0.001 + m.phase) * 8 * dt;
      if (m.sprite.y < -10) {
        m.sprite.y = this.scale.height + 10;
        m.sprite.x = Phaser.Math.Between(0, this.scale.width);
      }
    }
  }
}
