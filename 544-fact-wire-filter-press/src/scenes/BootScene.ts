import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('newsroom_desk', 'assets/backgrounds/newsroom_desk.png');
    this.load.image('conveyor_belt', 'assets/sprites/conveyor_belt.png');
    this.load.image('fact_stamp', 'assets/sprites/fact_stamp.png');
    this.load.spritesheet('editor_portraits', 'assets/sprites/editor_expressions_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    // Enable hardware repeat on the seamless conveyor texture so TileSprite scrolls seamlessly
    const beltTex = this.textures.get('conveyor_belt');
    const source = beltTex?.source?.[0] as { glTexture?: { wrapS?: number; wrapT?: number } } | undefined;
    if (source?.glTexture) {
      source.glTexture.wrapS = Phaser.Textures.WrapMode.REPEAT;
      source.glTexture.wrapT = Phaser.Textures.WrapMode.REPEAT;
    }

    this.scene.start('DeskScene');
  }
}
