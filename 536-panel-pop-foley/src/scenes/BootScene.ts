import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Studio background
    this.load.image('studio_bg', 'assets/backgrounds/studio_bg.png');

    // Comic panel backdrops
    this.load.image('panel_hero_lightning', 'assets/panels/hero_lightning.png');
    this.load.image('panel_hero_whoosh', 'assets/panels/hero_whoosh.png');
    this.load.image('panel_hero_boing', 'assets/panels/hero_boing.png');
    this.load.image('panel_kitchen_sizzle', 'assets/panels/kitchen_sizzle.png');
    this.load.image('panel_kitchen_splash', 'assets/panels/kitchen_splash.png');
    this.load.image('panel_space_bg', 'assets/panels/space_bg.png');
    this.load.image('panel_jungle_bg', 'assets/panels/jungle_bg.png');

    // Pop-art burst stickers
    this.load.image('burst_yellow', 'assets/sprites/burst_yellow.png');
    this.load.image('burst_magenta', 'assets/sprites/burst_magenta.png');
    this.load.image('burst_cyan', 'assets/sprites/burst_cyan.png');

    // Animated panel foreground action sprites
    this.load.image('act_lightning', 'assets/sprites/act_lightning.png');
    this.load.image('act_whoosh', 'assets/sprites/act_whoosh.png');
    this.load.image('act_boing', 'assets/sprites/act_boing.png');
    this.load.image('act_sizzle', 'assets/sprites/act_sizzle.png');
    this.load.image('act_kitchen_splash', 'assets/sprites/act_kitchen_splash.png');
    this.load.image('act_pop', 'assets/sprites/act_pop.png');
    this.load.image('act_zap', 'assets/sprites/act_zap.png');
    this.load.image('act_kaboom', 'assets/sprites/act_kaboom.png');
    this.load.image('act_clang', 'assets/sprites/act_clang.png');
    this.load.image('act_roar', 'assets/sprites/act_roar.png');
    this.load.image('act_buzz', 'assets/sprites/act_buzz.png');
    this.load.image('act_jungle_splash', 'assets/sprites/act_jungle_splash.png');
  }

  create(): void {
    // Wait for offline @font-face comic fonts before entering StudioScene
    const go = () => {
      this.scene.start('StudioScene');
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go).catch(go);
    } else {
      go();
    }
  }
}
