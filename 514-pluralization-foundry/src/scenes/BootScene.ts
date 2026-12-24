import Phaser from 'phaser';
import { foundryAudio } from '../audio/sfx';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.5;
    this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0xe9f2ec);
    this.add
      .text(cx, cy, 'PLURALIZATION FOUNDRY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#2c3e3a',
      })
      .setOrigin(0.5);

    this.load.image('foundry_floor', 'assets/backgrounds/foundry_floor.png');
    this.load.image('word_crate', 'assets/sprites/word_crate.png');
    this.load.image('forge_gate', 'assets/sprites/forge_gate.png');
    this.load.image('memo_slip', 'assets/sprites/memo_slip.png');
    this.load.image('diverter_hub', 'assets/sprites/diverter_hub.png');
    this.load.image('confetti_cannon', 'assets/sprites/confetti_cannon.png');
  }

  public create(): void {
    // Pre-generate crisp particle textures (guard against restart duplicate)
    if (!this.textures.exists('spark_circle')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 11);
      g.generateTexture('spark_circle', 24, 24);
      g.destroy();
    }

    if (!this.textures.exists('spark_star')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      const cx = 16;
      const cy = 16;
      const spikes = 4;
      const outerR = 14;
      const innerR = 5;
      g.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fillPath();
      g.generateTexture('spark_star', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('confetti_rect')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(2, 4, 16, 10, 3);
      g.generateTexture('confetti_rect', 20, 18);
      g.destroy();
    }

    // Start preloading BGM in background
    foundryAudio.preloadBgm();

    // Ensure custom fonts are explicitly loaded before rendering FoundryScene text
    let launched = false;
    const launch = () => {
      if (launched) return;
      launched = true;
      this.scene.start('FoundryScene');
    };

    if (document.fonts && typeof document.fonts.load === 'function') {
      Promise.all([
        document.fonts.load('400 28px LilitaOne'),
        document.fonts.load('400 18px VarelaRound'),
        document.fonts.ready,
      ]).then(launch, launch);
      // Safety timeout in case font loading stalls
      this.time.delayedCall(600, launch);
    } else {
      launch();
    }
  }
}
