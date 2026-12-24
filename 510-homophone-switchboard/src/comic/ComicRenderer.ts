import Phaser from 'phaser';
import { ComicSceneId } from '../types';

export type ComicMode = 'intended' | 'mistake' | 'success';

const W = 360;
const H = 260;

export class ComicRenderer {
  public readonly container: Phaser.GameObjects.Container;
  private gfx: Phaser.GameObjects.Graphics;
  private fxGfx: Phaser.GameObjects.Graphics;
  private bannerBg: Phaser.GameObjects.Graphics;
  private bannerText: Phaser.GameObjects.Text;
  private captionText: Phaser.GameObjects.Text;
  private badgeText: Phaser.GameObjects.Text;

  private comicId: ComicSceneId = 'bare_feet';
  private mode: ComicMode = 'intended';
  private wrongWord = '';
  private gagHeadline = '';
  private gagSubline = '';
  private elapsed = 0;
  private modeTimer = 0;

  private sparkles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    phase: number;
  }> = [];

  constructor(scene: Phaser.Scene) {
    this.container = scene.add.container(0, 0);

    // Outer brass & cream comic frame drawn behind art
    this.gfx = scene.add.graphics();
    this.fxGfx = scene.add.graphics();
    this.bannerBg = scene.add.graphics();

    this.badgeText = scene.add
      .text(0, -H / 2 + 16, 'INTENDED SCENE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#2c1a0e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.bannerText = scene.add
      .text(0, -H / 2 + 54, '', {
        fontFamily: 'Spectral, serif',
        fontSize: '24px',
        color: '#8f1d14',
        fontStyle: 'bold',
        stroke: '#fff7d6',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.captionText = scene.add
      .text(0, H / 2 - 18, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#2c1a0e',
        align: 'center',
        wordWrap: { width: W - 26 },
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.container.add([
      this.gfx,
      this.fxGfx,
      this.bannerBg,
      this.badgeText,
      this.bannerText,
      this.captionText,
    ]);

    this.initSparkles();
    this.redraw();
  }

  private initSparkles(): void {
    this.sparkles = [];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (i % 3) * 0.15;
      const speed = 55 + (i % 4) * 35;
      this.sparkles.push({
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + (i % 3) * 3,
        phase: i * 0.45,
      });
    }
  }

  public setDispatch(comicId: ComicSceneId): void {
    this.comicId = comicId;
    this.mode = 'intended';
    this.wrongWord = '';
    this.gagHeadline = '';
    this.gagSubline = '';
    this.modeTimer = 0;
    this.bannerText.setVisible(false);
    this.captionText.setVisible(false);
    this.badgeText.setText('INTENDED SCENE');
    this.redraw();
  }

  public triggerMistake(wrongWord: string, headline: string, subline: string): void {
    this.mode = 'mistake';
    this.wrongWord = wrongWord.toLowerCase();
    this.gagHeadline = headline;
    this.gagSubline = subline;
    this.modeTimer = 0;
    this.badgeText.setText('LITERAL MIX-UP!');
    this.bannerText.setText(headline).setVisible(true);
    this.captionText.setText(subline).setVisible(true);
    this.redraw();
  }

  public clearMistake(): void {
    if (this.mode === 'mistake') {
      this.mode = 'intended';
      this.wrongWord = '';
      this.modeTimer = 0;
      this.badgeText.setText('INTENDED SCENE');
      this.bannerText.setVisible(false);
      this.captionText.setVisible(false);
      this.redraw();
    }
  }

  public triggerSuccess(): void {
    this.mode = 'success';
    this.modeTimer = 0;
    this.badgeText.setText('TELEGRAM MATCHED!');
    this.bannerText.setVisible(false);
    this.captionText.setVisible(false);
    for (const s of this.sparkles) {
      s.x = 0;
      s.y = 0;
    }
    this.redraw();
  }

  public update(dt: number): void {
    this.elapsed += dt;
    this.modeTimer += dt;
    if (this.mode === 'success') {
      for (const s of this.sparkles) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
    }
    this.redraw();
  }

  public getBaseSize(): { width: number; height: number } {
    return { width: W, height: H };
  }

  private redraw(): void {
    const g = this.gfx;
    const fx = this.fxGfx;
    const bg = this.bannerBg;
    g.clear();
    fx.clear();
    bg.clear();

    const left = -W / 2;
    const top = -H / 2;

    // Outer brass frame shadow
    g.fillStyle(0x140b05, 0.55);
    g.fillRoundedRect(left - 8, top - 6, W + 20, H + 20, 14);

    // Warm brass bezel
    g.fillStyle(0xb98d3c, 1);
    g.fillRoundedRect(left - 10, top - 10, W + 20, H + 20, 12);
    g.lineStyle(2, 0x5c3c14, 1);
    g.strokeRoundedRect(left - 10, top - 10, W + 20, H + 20, 12);

    // Corner brass rivets
    const rivets = [
      [left - 4, top - 4],
      [left + W + 4, top - 4],
      [left - 4, top + H + 4],
      [left + W + 4, top + H + 4],
    ];
    for (const [rx, ry] of rivets) {
      g.fillStyle(0xf5d68a, 1);
      g.fillCircle(rx, ry, 3.2);
      g.lineStyle(1, 0x5c3c14, 1);
      g.strokeCircle(rx, ry, 3.2);
    }

    // Cream comic panel mat
    g.fillStyle(0xfdf5df, 1);
    g.fillRoundedRect(left, top, W, H, 6);

    // Inner artwork box
    const pad = 10;
    const ix = left + pad;
    const iy = top + 28;
    const iw = W - pad * 2;
    const ih = H - 38;

    // Sky / panel backdrop
    const skyColor =
      this.mode === 'success'
        ? 0xffe859
        : this.mode === 'mistake'
          ? 0xffebd1
          : this.getDefaultSkyColor();
    g.fillStyle(skyColor, 1);
    g.fillRect(ix, iy, iw, ih);

    // Celebratory spinning sunburst in success mode
    if (this.mode === 'success') {
      const rays = 14;
      const rot = this.elapsed * 0.9;
      g.fillStyle(0xfff59d, 0.72);
      const cx = 0;
      const cy = iy + ih * 0.5;
      const maxX = iw * 0.5;
      const maxY = ih * 0.5;
      for (let i = 0; i < rays; i++) {
        const a0 = rot + (i * Math.PI * 2) / rays;
        const a1 = a0 + Math.PI / rays;
        const x0 = cx + Phaser.Math.Clamp(Math.cos(a0) * 185, -maxX, maxX);
        const y0 = cy + Phaser.Math.Clamp(Math.sin(a0) * 185, -maxY, maxY);
        const x1 = cx + Phaser.Math.Clamp(Math.cos(a1) * 185, -maxX, maxX);
        const y1 = cy + Phaser.Math.Clamp(Math.sin(a1) * 185, -maxY, maxY);
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(x0, y0);
        g.lineTo(x1, y1);
        g.closePath();
        g.fillPath();
      }
    }

    // Draw the active comic scene
    this.drawComicArt(g, ix, iy, iw, ih);

    // Mask any art strokes/ellipses that extend beyond the inner comic frame
    g.fillStyle(0xfdf5df, 1);
    g.fillRect(left, top, W, iy - top);
    g.fillRect(left, iy + ih, W, top + H - (iy + ih));
    g.fillRect(left, top, ix - left, H);
    g.fillRect(ix + iw, top, left + W - (ix + iw), H);

    // Re-draw brass bezel outer edge cleanly over any masked edges
    g.lineStyle(3, 0xb98d3c, 1);
    g.strokeRoundedRect(left - 2, top - 2, W + 4, H + 4, 7);

    // Crisp comic-book ink border around art frame
    g.lineStyle(3, 0x24150b, 1);
    g.strokeRect(ix, iy, iw, ih);

    // Top header ribbon
    const ribbonColor =
      this.mode === 'success'
        ? 0xffda3d
        : this.mode === 'mistake'
          ? 0xf2796b
          : 0xeed8a8;
    bg.fillStyle(ribbonColor, 1);
    bg.fillRoundedRect(-98, top + 6, 196, 20, 5);
    bg.lineStyle(1.5, 0x3b2412, 1);
    bg.strokeRoundedRect(-98, top + 6, 196, 20, 5);

    // Mistake bottom caption plate & starburst
    if (this.mode === 'mistake') {
      const pop = Math.min(1, this.modeTimer * 7);
      const bounce = 1 + Math.sin(this.modeTimer * 18) * 0.04 * Math.max(0, 1 - this.modeTimer * 0.6);
      this.bannerText.setPosition(0, top + 46).setScale(pop * bounce * 0.9);

      // Spiky starburst behind headline
      fx.fillStyle(0xffe14d, 0.96);
      fx.lineStyle(2.5, 0x8f1d14, 1);
      const bx = 0;
      const by = top + 46;
      const spikes = 14;
      fx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const angle = (i * Math.PI) / spikes;
        const rx = i % 2 === 0 ? 112 * pop : 90 * pop;
        const ry = i % 2 === 0 ? 22 * pop : 15 * pop;
        const px = bx + Math.cos(angle) * rx;
        const py = by + Math.sin(angle) * ry;
        if (i === 0) fx.moveTo(px, py);
        else fx.lineTo(px, py);
      }
      fx.closePath();
      fx.fillPath();
      fx.strokePath();

      // Caption strip at bottom
      bg.fillStyle(0xfff7df, 0.96);
      bg.fillRoundedRect(ix + 6, top + H - 34, iw - 12, 28, 6);
      bg.lineStyle(2, 0x8f1d14, 1);
      bg.strokeRoundedRect(ix + 6, top + H - 34, iw - 12, 28, 6);
    }

    // Success celebratory yellow flash + sparkles
    if (this.mode === 'success') {
      const flashAlpha = Math.max(0, 0.72 - this.modeTimer * 1.4);
      if (flashAlpha > 0.01) {
        fx.fillStyle(0xfff059, flashAlpha);
        fx.fillRect(ix, iy, iw, ih);
      }
      for (const s of this.sparkles) {
        const life = Math.max(0, 1 - this.modeTimer * 0.75);
        if (life <= 0) continue;
        const px = Phaser.Math.Clamp(s.x, ix + 10, ix + iw - 10);
        const py = Phaser.Math.Clamp(s.y + 12, iy + 10, iy + ih - 10);
        const sz = s.size * (0.65 + 0.35 * Math.sin(this.elapsed * 14 + s.phase)) * life;
        this.drawStar(fx, px, py, sz, 0xfff8b0, 0xd48b00);
      }
    }
  }

  private getDefaultSkyColor(): number {
    switch (this.comicId) {
      case 'brave_knight':
        return 0xd6ecfa;
      case 'blue_sea':
      case 'sailors_there':
        return 0xcceeff;
      case 'write_card':
        return 0xf3e4c6;
      case 'lunch_pear':
        return 0xfff0cc;
      default:
        return 0xd9f0ff;
    }
  }

  private drawStar(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    fill: number,
    stroke: number,
  ): void {
    g.fillStyle(fill, 1);
    g.lineStyle(1.5, stroke, 1);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.38;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private drawComicArt(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
  ): void {
    const t = this.elapsed;
    const isMistake = this.mode === 'mistake';
    const isSuccess = this.mode === 'success';
    const cx = ix + iw * 0.5;
    const cy = iy + ih * 0.5;
    const groundY = iy + ih - 44;

    switch (this.comicId) {
      case 'bare_feet':
        this.drawBareFeetScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'flower_pot':
        this.drawFlowerPotScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'brave_knight':
        this.drawKnightScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'puppy_tail':
        this.drawPuppyTailScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'lunch_pear':
        this.drawLunchPearScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess);
        break;
      case 'blue_sea':
        this.drawBlueSeaScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'write_card':
        this.drawWriteCardScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess);
        break;
      case 'picnic_their':
        this.drawPicnicScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'twins_park':
        this.drawTwinsParkScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
      case 'sailors_there':
        this.drawSailorsScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
        break;
    }
  }

  // 1. BARE / BEAR FEET
  private drawBareFeetScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Rolling hills & trail
    g.fillStyle(0x88c474, 1);
    g.fillEllipse(ix + 96, groundY + 4, 170, 76);
    g.fillEllipse(ix + iw - 96, groundY + 8, 170, 80);
    g.fillStyle(0xd9b37c, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2, 0x4f3a1f, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    // Sun
    g.fillStyle(0xffd94a, 1);
    g.fillCircle(ix + iw - 42, iy + 32, 18);

    const step = Math.sin(t * 5) * 4;
    const bounce = Math.abs(Math.cos(t * 5)) * 4 + (isSuccess ? Math.abs(Math.sin(t * 10)) * 8 : 0);

    // Hiker legs
    g.lineStyle(10, 0x3b6e9c, 1);
    g.lineBetween(cx - 18, groundY - 62 - bounce, cx - 24, groundY - 12 - step);
    g.lineBetween(cx + 18, groundY - 62 - bounce, cx + 24, groundY - 12 + step);

    // Hiker torso & backpack
    g.fillStyle(0xb55336, 1);
    g.fillRoundedRect(cx - 42, groundY - 115 - bounce, 24, 48, 8);
    g.lineStyle(2, 0x24150b, 1);
    g.strokeRoundedRect(cx - 42, groundY - 115 - bounce, 24, 48, 8);

    g.fillStyle(0x4c9a6a, 1);
    g.fillRoundedRect(cx - 26, groundY - 118 - bounce, 52, 58, 12);
    g.strokeRoundedRect(cx - 26, groundY - 118 - bounce, 52, 58, 12);

    // Hiker head & hat
    g.fillStyle(0xf5c89e, 1);
    g.fillCircle(cx + 2, groundY - 138 - bounce, 22);
    g.strokeCircle(cx + 2, groundY - 138 - bounce, 22);

    // Hat
    g.fillStyle(0x8c5a32, 1);
    g.fillEllipse(cx + 2, groundY - 154 - bounce, 54, 12);
    g.fillRoundedRect(cx - 14, groundY - 170 - bounce, 32, 18, 6);
    g.strokeRoundedRect(cx - 14, groundY - 170 - bounce, 32, 18, 6);

    // Face
    g.fillStyle(0x24150b, 1);
    if (isMistake) {
      g.fillCircle(cx - 5, groundY - 140 - bounce, 3.5);
      g.fillCircle(cx + 10, groundY - 140 - bounce, 3.5);
      g.fillEllipse(cx + 3, groundY - 128 - bounce, 12, 10);
    } else {
      g.fillCircle(cx - 5, groundY - 140 - bounce, 2.5);
      g.fillCircle(cx + 10, groundY - 140 - bounce, 2.5);
      g.lineStyle(2, 0x24150b, 1);
      g.beginPath();
      g.arc(cx + 3, groundY - 134 - bounce, 8, 0.15, Math.PI - 0.15);
      g.strokePath();
    }

    // FEET: Bare toes vs GIANT SHAGGY BEAR PAWS!
    if (isMistake) {
      const pawBounce = Math.sin(t * 16) * 5;
      const drawBearPaw = (px: number, py: number) => {
        g.fillStyle(0x6b3e1e, 1);
        g.fillEllipse(px, py, 56, 36);
        g.lineStyle(2.5, 0x24150b, 1);
        g.strokeEllipse(px, py, 56, 36);
        // Shaggy fur tufts & big claws
        for (let c = -1; c <= 1; c++) {
          g.fillStyle(0xf5e8c8, 1);
          g.fillTriangle(
            px + 20 + c * 6,
            py + 2 + c * 5,
            px + 34 + c * 5,
            py + 10 + c * 5,
            px + 18 + c * 4,
            py + 12 + c * 5,
          );
          g.strokeTriangle(
            px + 20 + c * 6,
            py + 2 + c * 5,
            px + 34 + c * 5,
            py + 10 + c * 5,
            px + 18 + c * 4,
            py + 12 + c * 5,
          );
        }
      };
      drawBearPaw(cx - 28, groundY - 4 - pawBounce);
      drawBearPaw(cx + 30, groundY - 2 + pawBounce);
    } else {
      // Cute bare feet with wiggling toes
      const toeWiggle = Math.sin(t * 9) * 2;
      const drawBareFoot = (fx: number, fy: number) => {
        g.fillStyle(0xf5c89e, 1);
        g.fillEllipse(fx + 6, fy, 30, 14);
        g.lineStyle(2, 0x24150b, 1);
        g.strokeEllipse(fx + 6, fy, 30, 14);
        for (let i = 0; i < 4; i++) {
          g.fillCircle(fx + 18 + i * 2.5, fy - 3 + i * 2 + (i === 0 ? toeWiggle : 0), 3.2);
        }
      };
      drawBareFoot(cx - 26, groundY - 6 - step);
      drawBareFoot(cx + 22, groundY - 6 + step);
    }
  }

  // 2. FLOWER / FLOUR POT
  private drawFlowerPotScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Wooden windowsill
    g.fillStyle(0x9c683a, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2.5, 0x24150b, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    // Terracotta pot
    g.fillStyle(0xc95d32, 1);
    g.beginPath();
    g.moveTo(cx - 42, groundY - 56);
    g.lineTo(cx + 42, groundY - 56);
    g.lineTo(cx + 30, groundY + 2);
    g.lineTo(cx - 30, groundY + 2);
    g.closePath();
    g.fillPath();
    g.strokePath();

    g.fillStyle(0xd96e43, 1);
    g.fillRoundedRect(cx - 48, groundY - 68, 96, 16, 5);
    g.strokeRoundedRect(cx - 48, groundY - 68, 96, 16, 5);

    if (isMistake) {
      // Giant baker's sack of FLOUR erupting out of the pot with white powder clouds!
      const puff = Math.sin(t * 14) * 6;
      g.fillStyle(0xffffff, 0.9);
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + t * 2;
        const r = 42 + (i % 3) * 14 + puff;
        g.fillCircle(cx + Math.cos(ang) * r, groundY - 108 + Math.sin(ang) * 26, 18 + (i % 2) * 8);
      }
      g.fillStyle(0xf5efe0, 1);
      g.fillRoundedRect(cx - 38, groundY - 146 + puff * 0.4, 76, 82, 18);
      g.lineStyle(2.5, 0x24150b, 1);
      g.strokeRoundedRect(cx - 38, groundY - 146 + puff * 0.4, 76, 82, 18);
      // Red ribbon around sack
      g.fillStyle(0xc94338, 1);
      g.fillRect(cx - 34, groundY - 116 + puff * 0.4, 68, 16);
    } else {
      // Swaying bright yellow daisy/sunflower + animated water droplets
      const sway = Math.sin(t * 3.5) * 10 + (isSuccess ? Math.sin(t * 12) * 8 : 0);
      g.lineStyle(7, 0x3b8c47, 1);
      g.lineBetween(cx, groundY - 66, cx + sway, groundY - 134);

      // Leaves
      g.fillStyle(0x4ead5b, 1);
      g.fillEllipse(cx - 18 + sway * 0.4, groundY - 96, 28, 13);
      g.fillEllipse(cx + 18 + sway * 0.4, groundY - 92, 28, 13);

      // Petals
      const fx = cx + sway;
      const fy = groundY - 138;
      g.fillStyle(0xffd23f, 1);
      g.lineStyle(2, 0x24150b, 1);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10 + t * 0.4;
        g.fillEllipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 18, 11);
        g.strokeEllipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 18, 11);
      }
      g.fillStyle(0x7a481e, 1);
      g.fillCircle(fx, fy, 15);
      g.strokeCircle(fx, fy, 15);

      // Watering can spout & droplets on top-left
      const dropPhase = (t * 2.2) % 1;
      g.fillStyle(0x4eb4f5, 1);
      for (let d = 0; d < 3; d++) {
        const p = (dropPhase + d * 0.33) % 1;
        g.fillCircle(cx - 72 + p * 54, iy + 36 + p * 74, 4);
      }
      g.fillStyle(0x3a7ca5, 1);
      g.fillRoundedRect(ix + 18, iy + 18, 48, 30, 8);
      g.lineStyle(2, 0x24150b, 1);
      g.strokeRoundedRect(ix + 18, iy + 18, 48, 30, 8);
      g.lineStyle(6, 0x3a7ca5, 1);
      g.lineBetween(ix + 64, iy + 28, ix + 88, iy + 38);
    }
  }

  // 3. BRAVE KNIGHT / NIGHT
  private drawKnightScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Meadow
    g.fillStyle(0x6db562, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2, 0x24150b, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    const gallop = Math.sin(t * 7) * 5;
    const bounce = Math.abs(Math.sin(t * 7)) * 5 + (isSuccess ? 6 : 0);

    // White horse body
    g.fillStyle(0xf8f6f0, 1);
    g.lineStyle(2.5, 0x24150b, 1);
    g.fillRoundedRect(cx - 56, groundY - 76 - bounce, 108, 42, 18);
    g.strokeRoundedRect(cx - 56, groundY - 76 - bounce, 108, 42, 18);

    // Horse neck & head
    g.fillRoundedRect(cx + 30, groundY - 116 - bounce, 28, 52, 10);
    g.strokeRoundedRect(cx + 30, groundY - 116 - bounce, 28, 52, 10);
    g.fillEllipse(cx + 58, groundY - 110 - bounce, 36, 22);
    g.strokeEllipse(cx + 58, groundY - 110 - bounce, 36, 22);
    g.fillStyle(0x24150b, 1);
    g.fillCircle(cx + 62, groundY - 113 - bounce, 2.5);

    // Horse legs
    g.lineStyle(8, 0xf8f6f0, 1);
    g.lineBetween(cx - 38, groundY - 36 - bounce, cx - 44 + gallop, groundY + 2);
    g.lineBetween(cx - 20, groundY - 36 - bounce, cx - 18 - gallop, groundY + 2);
    g.lineBetween(cx + 22, groundY - 36 - bounce, cx + 26 - gallop, groundY + 2);
    g.lineBetween(cx + 38, groundY - 36 - bounce, cx + 44 + gallop, groundY + 2);

    if (isMistake) {
      // Giant dark-blue NIGHT sky cloud + snoring crescent moon riding the saddle!
      g.fillStyle(0x1b2a52, 1);
      g.fillEllipse(cx - 6, groundY - 120 - bounce, 92, 68);
      g.lineStyle(2.5, 0x24150b, 1);
      g.strokeEllipse(cx - 6, groundY - 120 - bounce, 92, 68);

      // Crescent moon
      g.fillStyle(0xffe169, 1);
      g.fillCircle(cx - 10, groundY - 122 - bounce, 22);
      g.fillStyle(0x1b2a52, 1);
      g.fillCircle(cx + 2, groundY - 126 - bounce, 18);

      // Twinkling stars around the snoring night
      this.drawStar(g, cx - 34, groundY - 134 - bounce, 7, 0xfff59d, 0x1b2a52);
      this.drawStar(g, cx + 20, groundY - 106 - bounce, 6, 0xfff59d, 0x1b2a52);
    } else {
      // Shining silver KNIGHT with red plume & shield
      const plume = Math.sin(t * 10) * 5;
      // Red cape
      g.fillStyle(0xc93b32, 1);
      g.fillTriangle(
        cx - 18,
        groundY - 122 - bounce,
        cx - 68,
        groundY - 84 - bounce + plume,
        cx - 24,
        groundY - 76 - bounce,
      );
      // Armored torso
      g.fillStyle(0xb8c4cf, 1);
      g.lineStyle(2.5, 0x24150b, 1);
      g.fillRoundedRect(cx - 24, groundY - 124 - bounce, 36, 48, 10);
      g.strokeRoundedRect(cx - 24, groundY - 124 - bounce, 36, 48, 10);
      // Helmet & visor
      g.fillCircle(cx - 6, groundY - 140 - bounce, 18);
      g.strokeCircle(cx - 6, groundY - 140 - bounce, 18);
      g.fillStyle(0x24150b, 1);
      g.fillRect(cx - 4, groundY - 143 - bounce, 14, 5);
      // Red plume
      g.fillStyle(0xd9382e, 1);
      g.fillEllipse(cx - 18, groundY - 156 - bounce + plume * 0.4, 28, 11);
      // Gold shield
      g.fillStyle(0xe8b948, 1);
      g.fillRoundedRect(cx - 8, groundY - 114 - bounce, 22, 28, 6);
      g.strokeRoundedRect(cx - 8, groundY - 114 - bounce, 22, 28, 6);
    }
  }

  // 4. PUPPY TAIL / TALE
  private drawPuppyTailScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Grass
    g.fillStyle(0x7ac26b, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2, 0x24150b, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    const wag = Math.sin(t * 14) * 18;
    const hop = isSuccess ? Math.abs(Math.sin(t * 10)) * 10 : Math.abs(Math.sin(t * 4)) * 3;

    // Puppy body
    g.fillStyle(0xd99b52, 1);
    g.lineStyle(2.5, 0x24150b, 1);
    g.fillEllipse(cx + 8, groundY - 46 - hop, 88, 48);
    g.strokeEllipse(cx + 8, groundY - 46 - hop, 88, 48);

    // Cute dark spot
    g.fillStyle(0x7a481e, 1);
    g.fillCircle(cx + 4, groundY - 52 - hop, 14);

    // Legs
    g.fillStyle(0xd99b52, 1);
    g.fillRoundedRect(cx - 24, groundY - 28 - hop, 14, 30, 5);
    g.strokeRoundedRect(cx - 24, groundY - 28 - hop, 14, 30, 5);
    g.fillRoundedRect(cx + 26, groundY - 28 - hop, 14, 30, 5);
    g.strokeRoundedRect(cx + 26, groundY - 28 - hop, 14, 30, 5);

    // Head & floppy ear
    g.fillCircle(cx + 46, groundY - 74 - hop, 26);
    g.strokeCircle(cx + 46, groundY - 74 - hop, 26);
    g.fillStyle(0x7a481e, 1);
    g.fillEllipse(cx + 30, groundY - 70 - hop, 15, 28);
    g.strokeEllipse(cx + 30, groundY - 70 - hop, 15, 28);
    // Eye & nose
    g.fillStyle(0x24150b, 1);
    g.fillCircle(cx + 54, groundY - 78 - hop, 3);
    g.fillCircle(cx + 68, groundY - 72 - hop, 4.5);

    if (isMistake) {
      // Open fairy-TALE storybook stuck to the puppy's backside, flapping wildly!
      const flap = Math.sin(t * 18) * 10;
      const bx = cx - 56;
      const by = groundY - 66 - hop;
      g.fillStyle(0x9e2b25, 1);
      g.fillRoundedRect(bx - 32, by - 26 + flap * 0.4, 62, 44, 5);
      g.strokeRoundedRect(bx - 32, by - 26 + flap * 0.4, 62, 44, 5);
      g.fillStyle(0xfff9e6, 1);
      g.fillRect(bx - 28, by - 22 + flap * 0.4, 26, 36);
      g.fillRect(bx + 1, by - 22 - flap * 0.4, 26, 36);
      g.lineStyle(1.5, 0x24150b, 1);
      g.strokeRect(bx - 28, by - 22 + flap * 0.4, 26, 36);
      g.strokeRect(bx + 1, by - 22 - flap * 0.4, 26, 36);
    } else {
      // Fluffy wagging tail + happy motion arcs
      g.lineStyle(12, 0xd99b52, 1);
      g.lineBetween(cx - 32, groundY - 52 - hop, cx - 58, groundY - 82 - hop + wag);
      g.fillStyle(0xfff1cf, 1);
      g.fillCircle(cx - 58, groundY - 82 - hop + wag, 9);
      g.lineStyle(2, 0x24150b, 1);
      g.strokeCircle(cx - 58, groundY - 82 - hop + wag, 9);
      // Motion lines
      g.lineStyle(2, 0x5c3c14, 0.7);
      g.lineBetween(cx - 76, groundY - 94 - hop, cx - 84, groundY - 82 - hop);
      g.lineBetween(cx - 76, groundY - 68 - hop, cx - 84, groundY - 76 - hop);
    }
  }

  // 5. LUNCH PEAR / PAIR
  private drawLunchPearScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    cy: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Checkered picnic table cloth
    g.fillStyle(0xf5d6b8, 1);
    g.fillRect(ix, cy + 28, iw, iy + ih - (cy + 28));
    g.lineStyle(2, 0x24150b, 1);
    g.lineBetween(ix, cy + 28, ix + iw, cy + 28);

    // Open vintage tin lunchbox
    g.fillStyle(0x3a6e9c, 1);
    g.lineStyle(2.5, 0x24150b, 1);
    // Open lid behind
    g.fillRoundedRect(cx - 78, cy - 66, 156, 62, 12);
    g.strokeRoundedRect(cx - 78, cy - 66, 156, 62, 12);
    // Bottom tray
    g.fillStyle(0x285175, 1);
    g.fillRoundedRect(cx - 82, cy - 8, 164, 62, 10);
    g.strokeRoundedRect(cx - 82, cy - 8, 164, 62, 10);
    // Inner cream liner
    g.fillStyle(0xfcf4de, 1);
    g.fillRoundedRect(cx - 72, cy - 2, 144, 46, 6);

    const bob = Math.sin(t * 4.5) * 4 + (isSuccess ? Math.abs(Math.sin(t * 10)) * 7 : 0);

    if (isMistake) {
      // A matching PAIR of squeaky red sneakers crammed into the lunchbox!
      const wobble = Math.sin(t * 16) * 5;
      const drawSneaker = (sx: number, sy: number, flip: number) => {
        g.fillStyle(0xd9382e, 1);
        g.lineStyle(2.5, 0x24150b, 1);
        g.fillRoundedRect(sx - 28, sy - 16, 56, 30, 10);
        g.strokeRoundedRect(sx - 28, sy - 16, 56, 30, 10);
        g.fillStyle(0xffffff, 1);
        g.fillRect(sx - 28, sy + 6, 56, 8);
        g.strokeRect(sx - 28, sy + 6, 56, 8);
        g.fillCircle(sx + 20 * flip, sy + 4, 9);
      };
      drawSneaker(cx - 32, cy - 6 + wobble, -1);
      drawSneaker(cx + 32, cy - 2 - wobble, 1);
    } else {
      // Shiny plump green PEAR with stem and leaf
      const py = cy + 6 - bob;
      g.fillStyle(0x7ac74f, 1);
      g.lineStyle(2.5, 0x24150b, 1);
      g.fillCircle(cx, py + 12, 28);
      g.fillCircle(cx, py - 14, 18);
      g.strokeCircle(cx, py + 12, 28);
      g.strokeCircle(cx, py - 14, 18);
      // Blend pear body smoothly
      g.fillStyle(0x7ac74f, 1);
      g.fillEllipse(cx, py + 2, 44, 44);
      // Glossy highlight
      g.fillStyle(0xd4f5a8, 0.85);
      g.fillEllipse(cx - 10, py + 6, 8, 16);
      // Stem & leaf
      g.lineStyle(4, 0x5c3c14, 1);
      g.lineBetween(cx, py - 30, cx + 4, py - 46);
      g.fillStyle(0x3b8c47, 1);
      g.fillEllipse(cx + 15, py - 40, 20, 10);
    }
  }

  // 6. BLUE SEA / SEE
  private drawBlueSeaScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    const bob = Math.sin(t * 3.5) * 6 + (isSuccess ? Math.abs(Math.sin(t * 9)) * 6 : 0);

    // Sailboat
    const bx = cx + Math.sin(t * 1.4) * 14;
    const by = groundY - 20 + bob;
    // Mast & sails
    g.lineStyle(4, 0x5c3c14, 1);
    g.lineBetween(bx, by - 16, bx, by - 96);
    g.fillStyle(0xfff9e6, 1);
    g.lineStyle(2, 0x24150b, 1);
    g.fillTriangle(bx + 2, by - 94, bx + 54, by - 26, bx + 2, by - 26);
    g.strokeTriangle(bx + 2, by - 94, bx + 54, by - 26, bx + 2, by - 26);
    g.fillStyle(0xd94b3d, 1);
    g.fillTriangle(bx - 2, by - 84, bx - 40, by - 28, bx - 2, by - 28);
    g.strokeTriangle(bx - 2, by - 84, bx - 40, by - 28, bx - 2, by - 28);
    // Hull
    g.fillStyle(0x8c4a27, 1);
    g.beginPath();
    g.moveTo(bx - 52, by - 18);
    g.lineTo(bx + 54, by - 18);
    g.lineTo(bx + 36, by + 10);
    g.lineTo(bx - 38, by + 10);
    g.closePath();
    g.fillPath();
    g.strokePath();

    if (isMistake) {
      // Giant cartoon EYEBALLS floating in place of the water, blinking and staring!
      const blink = Math.sin(t * 6) > 0.88 ? 0.15 : 1;
      const lookX = Math.sin(t * 3) * 8;
      const drawEye = (ex: number, ey: number) => {
        g.fillStyle(0xffffff, 1);
        g.lineStyle(3, 0x24150b, 1);
        g.fillEllipse(ex, ey, 78, 56 * blink);
        g.strokeEllipse(ex, ey, 78, 56 * blink);
        if (blink > 0.3) {
          g.fillStyle(0x3a86c8, 1);
          g.fillCircle(ex + lookX, ey - 4, 16);
          g.fillStyle(0x140b05, 1);
          g.fillCircle(ex + lookX, ey - 4, 8);
          g.fillStyle(0xffffff, 1);
          g.fillCircle(ex + lookX - 4, ey - 9, 3.5);
        }
      };
      drawEye(cx - 56, groundY + 4);
      drawEye(cx + 56, groundY + 4);
    } else {
      // Sparkling blue ocean waves
      g.fillStyle(0x2d88c4, 1);
      g.fillRect(ix, groundY - 4, iw, iy + ih - (groundY - 4));
      g.fillStyle(0x4ea8e0, 1);
      for (let w = 0; w < 8; w++) {
        const wx = ix + ((w * 54 + t * 28) % (iw + 40)) - 20;
        g.fillEllipse(wx, groundY + 2, 56, 18);
      }
      g.fillStyle(0x1c699e, 1);
      for (let w = 0; w < 7; w++) {
        const wx = ix + ((w * 60 - t * 20 + 400) % (iw + 40)) - 20;
        g.fillEllipse(wx, groundY + 24, 62, 16);
      }
    }
  }

  // 7. WRITE / RIGHT CARD
  private drawWriteCardScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    cy: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    // Vintage cream postcard on desk
    g.fillStyle(0xfff9e8, 1);
    g.lineStyle(2.5, 0x24150b, 1);
    g.fillRoundedRect(cx - 108, cy - 64, 216, 128, 6);
    g.strokeRoundedRect(cx - 108, cy - 64, 216, 128, 6);

    // Postage stamp in corner
    g.fillStyle(0xd96b52, 1);
    g.fillRect(cx + 68, cy - 52, 26, 30);
    g.lineStyle(1.5, 0x24150b, 1);
    g.strokeRect(cx + 68, cy - 52, 26, 30);

    // Signature lines
    g.lineStyle(2, 0x8f7a60, 0.7);
    g.lineBetween(cx - 88, cy + 4, cx + 48, cy + 4);
    g.lineBetween(cx - 88, cy + 32, cx + 48, cy + 32);

    if (isMistake) {
      // Giant green "TURN RIGHT ->" traffic arrow slams onto the card!
      const slam = Math.sin(t * 16) * 5;
      g.fillStyle(0x288c4b, 1);
      g.lineStyle(3, 0x24150b, 1);
      g.fillRoundedRect(cx - 84 + slam, cy - 36, 168, 72, 10);
      g.strokeRoundedRect(cx - 84 + slam, cy - 36, 168, 72, 10);
      // Big bold white right arrow
      g.fillStyle(0xffffff, 1);
      g.fillRect(cx - 56 + slam, cy - 11, 74, 22);
      g.fillTriangle(
        cx + 14 + slam,
        cy - 26,
        cx + 62 + slam,
        cy,
        cx + 14 + slam,
        cy + 26,
      );
    } else {
      // Animated fountain pen writing a wavy cursive signature
      const progress = (t * 0.7) % 1;
      const penX = cx - 76 + progress * 108;
      const penY = cy - 4 + Math.sin(progress * Math.PI * 8) * 6;

      // Cursive ink trail
      g.lineStyle(3, 0x1d3557, 1);
      g.beginPath();
      const steps = Math.max(2, Math.floor(progress * 24));
      for (let i = 0; i <= steps; i++) {
        const p = i / 24;
        const sx = cx - 76 + p * 108;
        const sy = cy - 4 + Math.sin(p * Math.PI * 8) * 6;
        if (i === 0) g.moveTo(sx, sy);
        else g.lineTo(sx, sy);
      }
      g.strokePath();

      // Fountain pen angled at tip
      const lift = isSuccess ? -6 : 0;
      g.lineStyle(9, 0x2b3a4a, 1);
      g.lineBetween(penX + 4, penY - 6 + lift, penX + 54, penY - 64 + lift);
      g.fillStyle(0xd9a63c, 1);
      g.fillTriangle(penX, penY + lift, penX + 12, penY - 6 + lift, penX + 6, penY - 16 + lift);
    }
  }

  // 8. TONGUE TWISTER #1: THEY'RE / THEIR / THERE PICNIC
  private drawPicnicScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    g.fillStyle(0x7ac26b, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2, 0x24150b, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    const bob = Math.abs(Math.sin(t * 5)) * 5 + (isSuccess ? 6 : 0);

    // Friend 1 (left) & Friend 2 (right)
    const drawFriend = (fx: number, shirt: number) => {
      g.fillStyle(shirt, 1);
      g.lineStyle(2, 0x24150b, 1);
      g.fillRoundedRect(fx - 18, groundY - 78 - bob, 36, 46, 10);
      g.strokeRoundedRect(fx - 18, groundY - 78 - bob, 36, 46, 10);
      g.lineStyle(6, 0x3b4d6b, 1);
      g.lineBetween(fx - 8, groundY - 32 - bob, fx - 10, groundY + 2);
      g.lineBetween(fx + 8, groundY - 32 - bob, fx + 10, groundY + 2);
      g.fillStyle(0xf5c89e, 1);
      g.lineStyle(2, 0x24150b, 1);
      g.fillCircle(fx, groundY - 98 - bob, 18);
      g.strokeCircle(fx, groundY - 98 - bob, 18);
      g.fillStyle(0x24150b, 1);
      g.fillCircle(fx - 5, groundY - 100 - bob, 2.2);
      g.fillCircle(fx + 5, groundY - 100 - bob, 2.2);
    };

    if (isMistake && this.wrongWord === 'there') {
      // Giant wooden signpost walking with the picnic basket!
      const sway = Math.sin(t * 14) * 8;
      g.fillStyle(0x8c5a32, 1);
      g.lineStyle(2.5, 0x24150b, 1);
      g.fillRect(cx - 8 + sway, groundY - 134, 16, 136);
      g.strokeRect(cx - 8 + sway, groundY - 134, 16, 136);
      g.fillStyle(0xf2d394, 1);
      g.fillRoundedRect(cx - 64 + sway, groundY - 122, 128, 30, 6);
      g.strokeRoundedRect(cx - 64 + sway, groundY - 122, 128, 30, 6);
    } else {
      drawFriend(cx - 58, 0xc94338);
      drawFriend(cx + 58, 0x34689c);
    }

    // Shared picnic basket in the middle
    const basketY = groundY - 46 - bob;
    g.lineStyle(4, 0x7a481e, 1);
    g.beginPath();
    g.arc(cx, basketY, 22, Math.PI, 0);
    g.strokePath();
    g.fillStyle(0xd99b52, 1);
    g.lineStyle(2.5, 0x24150b, 1);
    g.fillRoundedRect(cx - 32, basketY, 64, 34, 8);
    g.strokeRoundedRect(cx - 32, basketY, 64, 34, 8);
    // Red checkered cloth peeking out
    g.fillStyle(0xd94338, 1);
    g.fillRect(cx - 28, basketY - 2, 56, 8);

    if (isMistake && this.wrongWord !== 'there') {
      // Comical floating tags / tiny clones popping out of the basket
      const pop = Math.abs(Math.sin(t * 14)) * 14;
      g.fillStyle(0xffe14d, 1);
      g.lineStyle(2, 0x24150b, 1);
      g.fillCircle(cx - 14, basketY - 18 - pop, 12);
      g.strokeCircle(cx - 14, basketY - 18 - pop, 12);
      g.fillCircle(cx + 14, basketY - 18 - pop, 12);
      g.strokeCircle(cx + 14, basketY - 18 - pop, 12);
    }
  }

  // 9. TONGUE TWISTER #2: TWO / TO / TOO TWINS AT THE PARK
  private drawTwinsParkScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    g.fillStyle(0x7ac26b, 1);
    g.fillRect(ix, groundY, iw, iy + ih - groundY);
    g.lineStyle(2, 0x24150b, 1);
    g.lineBetween(ix, groundY, ix + iw, groundY);

    // Park archway on right
    g.lineStyle(6, 0x4f7a44, 1);
    g.lineBetween(ix + iw - 74, groundY, ix + iw - 74, groundY - 88);
    g.lineBetween(ix + iw - 20, groundY, ix + iw - 20, groundY - 88);
    g.beginPath();
    g.arc(ix + iw - 47, groundY - 88, 27, Math.PI, 0);
    g.strokePath();

    const walk = Math.abs(Math.sin(t * 6)) * 5 + (isSuccess ? 6 : 0);

    // Identical Twins
    const drawTwin = (tx: number) => {
      g.fillStyle(0xe89b3c, 1);
      g.lineStyle(2, 0x24150b, 1);
      g.fillRoundedRect(tx - 14, groundY - 64 - walk, 28, 38, 8);
      g.strokeRoundedRect(tx - 14, groundY - 64 - walk, 28, 38, 8);
      g.lineStyle(5, 0x3b4d6b, 1);
      g.lineBetween(tx - 6, groundY - 26 - walk, tx - 8, groundY + 2);
      g.lineBetween(tx + 6, groundY - 26 - walk, tx + 8, groundY + 2);
      g.fillStyle(0xf5c89e, 1);
      g.lineStyle(2, 0x24150b, 1);
      g.fillCircle(tx, groundY - 80 - walk, 15);
      g.strokeCircle(tx, groundY - 80 - walk, 15);
    };
    drawTwin(cx - 56);
    drawTwin(cx - 14);

    // Cute small dog trotting behind
    g.fillStyle(0x8c5a32, 1);
    g.lineStyle(2, 0x24150b, 1);
    g.fillEllipse(cx - 104, groundY - 18 - walk * 0.7, 34, 20);
    g.strokeEllipse(cx - 104, groundY - 18 - walk * 0.7, 34, 20);
    g.fillCircle(cx - 88, groundY - 28 - walk * 0.7, 11);
    g.strokeCircle(cx - 88, groundY - 28 - walk * 0.7, 11);

    if (isMistake) {
      const bounce = Math.abs(Math.sin(t * 14)) * 12;
      if (this.wrongWord === 'too') {
        // Giant swarm of balloons lifting them up!
        const colors = [0xd94338, 0x3a86c8, 0xffd23f, 0x7ac74f, 0x9c4dcc];
        for (let i = 0; i < 5; i++) {
          g.fillStyle(colors[i], 1);
          g.fillCircle(cx - 60 + i * 24, groundY - 134 - bounce - (i % 2) * 10, 16);
          g.lineStyle(2, 0x24150b, 1);
          g.strokeCircle(cx - 60 + i * 24, groundY - 134 - bounce - (i % 2) * 10, 16);
        }
      } else {
        // Giant wooden numeral / postage block bonking down
        g.fillStyle(0xffe14d, 1);
        g.lineStyle(3, 0x8f1d14, 1);
        g.fillRoundedRect(cx - 28, groundY - 136 - bounce, 64, 52, 10);
        g.strokeRoundedRect(cx - 28, groundY - 136 - bounce, 64, 52, 10);
      }
    }
  }

  // 10. GRAND FINALE: THEY'RE / THEIR / THERE SAILORS
  private drawSailorsScene(
    g: Phaser.GameObjects.Graphics,
    ix: number,
    iy: number,
    iw: number,
    ih: number,
    cx: number,
    groundY: number,
    t: number,
    isMistake: boolean,
    isSuccess: boolean,
  ): void {
    const bob = Math.sin(t * 3.8) * 5 + (isSuccess ? 6 : 0);

    // Distant island on the right with a bright red X ("over there!")
    g.fillStyle(0xebcf82, 1);
    g.lineStyle(2, 0x24150b, 1);
    g.fillEllipse(ix + iw - 54, groundY - 4, 88, 36);
    g.strokeEllipse(ix + iw - 54, groundY - 4, 88, 36);
    // Palm tree
    g.lineStyle(5, 0x7a481e, 1);
    g.lineBetween(ix + iw - 58, groundY - 14, ix + iw - 48, groundY - 64);
    g.fillStyle(0x4ead5b, 1);
    g.fillEllipse(ix + iw - 62, groundY - 64, 30, 11);
    g.fillEllipse(ix + iw - 36, groundY - 62, 30, 11);
    // Red X marker
    g.lineStyle(4, 0xc93b32, 1);
    g.lineBetween(ix + iw - 74, groundY - 16, ix + iw - 62, groundY - 4);
    g.lineBetween(ix + iw - 62, groundY - 16, ix + iw - 74, groundY - 4);

    // Red sailboat on the left with two waving sailors
    const bx = cx - 44;
    const by = groundY - 14 + bob;
    g.lineStyle(4, 0x5c3c14, 1);
    g.lineBetween(bx, by - 16, bx, by - 88);
    g.fillStyle(0xfff9e6, 1);
    g.lineStyle(2, 0x24150b, 1);
    g.fillTriangle(bx + 2, by - 86, bx + 46, by - 26, bx + 2, by - 26);
    g.strokeTriangle(bx + 2, by - 86, bx + 46, by - 26, bx + 2, by - 26);

    // Two sailors
    for (const sx of [bx - 22, bx + 12]) {
      g.fillStyle(0xf5c89e, 1);
      g.fillCircle(sx, by - 32, 10);
      g.strokeCircle(sx, by - 32, 10);
      g.fillStyle(0xffffff, 1);
      g.fillRect(sx - 9, by - 44, 18, 6);
    }

    // Red hull
    g.fillStyle(0xc93b32, 1);
    g.beginPath();
    g.moveTo(bx - 48, by - 18);
    g.lineTo(bx + 48, by - 18);
    g.lineTo(bx + 34, by + 8);
    g.lineTo(bx - 36, by + 8);
    g.closePath();
    g.fillPath();
    g.strokePath();

    if (isMistake) {
      // Spinning confusion whirlpool & giant arrow sign in the boat!
      const spin = Math.sin(t * 18) * 10;
      g.fillStyle(0xf2d394, 1);
      g.lineStyle(2.5, 0x8f1d14, 1);
      g.fillRoundedRect(bx - 44 + spin, by - 72, 88, 26, 6);
      g.strokeRoundedRect(bx - 44 + spin, by - 72, 88, 26, 6);
    }

    // Ocean waves
    g.fillStyle(0x2d88c4, 1);
    g.fillRect(ix, groundY - 2, iw, iy + ih - (groundY - 2));
    g.fillStyle(0x4ea8e0, 1);
    for (let w = 0; w < 8; w++) {
      const wx = ix + ((w * 54 + t * 26) % (iw + 40)) - 20;
      g.fillEllipse(wx, groundY + 4, 54, 16);
    }
  }
}
