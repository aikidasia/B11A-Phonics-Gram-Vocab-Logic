import Phaser from 'phaser';

export interface SoundRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
  speed: number;
}

export class ComicVfxSystem {
  private ripples: SoundRipple[] = [];
  private gfx: Phaser.GameObjects.Graphics;
  private electricGfx: Phaser.GameObjects.Graphics;

  constructor(private scene: Phaser.Scene) {
    this.gfx = scene.add.graphics().setDepth(45);
    this.electricGfx = scene.add.graphics().setDepth(35);
  }

  spawnSoundRipples(x: number, y: number, maxRadius = 115, colors = [0x00e5ff, 0xffe600, 0xff1e7a]): void {
    colors.forEach((color, idx) => {
      this.ripples.push({
        x,
        y,
        radius: 14 + idx * 14,
        maxRadius: maxRadius + idx * 18,
        color,
        alpha: 0.95,
        lineWidth: 5 - idx * 0.8,
        speed: 185 + idx * 24,
      });
    });
  }

  spawnPopCallout(x: number, y: number, text: string, bgColor = '#ffe600', textColor = '#111111'): void {
    const label = this.scene.add
      .text(x, y, text, {
        fontFamily: 'Bangers, cursive',
        fontSize: '26px',
        color: textColor,
        backgroundColor: bgColor,
        padding: { left: 10, right: 10, top: 4, bottom: 4 },
        stroke: '#111111',
        strokeThickness: bgColor === '#111111' ? 0 : 1,
      })
      .setOrigin(0.5)
      .setDepth(80)
      .setAngle(Phaser.Math.Between(-6, 6))
      .setScale(0.3);

    this.scene.tweens.add({
      targets: label,
      scale: 1.08,
      y: y - 34,
      duration: 210,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: label,
          y: y - 64,
          alpha: 0,
          duration: 580,
          delay: 320,
          ease: 'Cubic.easeIn',
          onComplete: () => label.destroy(),
        });
      },
    });
  }

  clearElectric(): void {
    this.electricGfx.clear();
  }

  /**
   * Draws crackling electric lightning surge energy around an energized comic panel.
   */
  drawElectricPanelFrame(
    x: number,
    y: number,
    w: number,
    h: number,
    timeSec: number,
    intensity = 1
  ): void {
    const g = this.electricGfx;
    const pad = 4;
    const left = x - pad;
    const right = x + w + pad;
    const top = y - pad;
    const bottom = y + h + pad;

    // Outer neon cyan glow
    g.lineStyle(9 * intensity, 0x00e5ff, 0.28 + 0.14 * Math.sin(timeSec * 14));
    g.strokeRect(left - 2, top - 2, w + pad * 2 + 4, h + pad * 2 + 4);

    // Jagged lightning bolts along each edge
    const drawBoltEdge = (x1: number, y1: number, x2: number, y2: number, seedOffset: number) => {
      const steps = 11;
      const dx = (x2 - x1) / steps;
      const dy = (y2 - y1) / steps;
      const nx = -dy;
      const ny = dx;
      const len = Math.hypot(nx, ny) || 1;
      const ux = nx / len;
      const uy = ny / len;

      const pts: { x: number; y: number }[] = [];
      const phase = Math.floor(timeSec * 18) + seedOffset;
      for (let i = 0; i <= steps; i++) {
        let jitter = 0;
        if (i > 0 && i < steps) {
          const hash = Math.sin((i * 19.31 + phase * 7.13) * 1.7);
          jitter = hash * 6.5 * intensity;
        }
        pts.push({
          x: x1 + dx * i + ux * jitter,
          y: y1 + dy * i + uy * jitter,
        });
      }

      // Electric yellow outer bolt
      g.lineStyle(4.5 * intensity, 0xffe600, 0.95);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      // White-cyan hot electric core
      g.lineStyle(2 * intensity, 0xffffff, 0.95);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
    };

    drawBoltEdge(left, top, right, top, 1);
    drawBoltEdge(right, top, right, bottom, 3);
    drawBoltEdge(right, bottom, left, bottom, 5);
    drawBoltEdge(left, bottom, left, top, 7);

    // Corner electric spark ticks
    const corners = [
      [left, top, -1, -1],
      [right, top, 1, -1],
      [right, bottom, 1, 1],
      [left, bottom, -1, 1],
    ];
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 22);
    g.lineStyle(3 * intensity, 0x00e5ff, 0.9);
    for (const [cx, cy, sx, sy] of corners) {
      const len = 10 * intensity * pulse;
      g.lineBetween(cx, cy, cx + sx * len, cy + sy * len * 0.4);
      g.lineBetween(cx, cy, cx + sx * len * 0.4, cy + sy * len);
    }
  }

  update(dt: number): void {
    this.gfx.clear();
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += r.speed * dt;
      const t = Phaser.Math.Clamp(r.radius / r.maxRadius, 0, 1);
      r.alpha = 1 - t;
      if (t >= 1) {
        this.ripples.splice(i, 1);
        continue;
      }

      // Draw bold comic soundwave ring + outer black ink accent
      this.gfx.lineStyle(r.lineWidth + 2.5, 0x111111, r.alpha * 0.75);
      this.gfx.strokeCircle(r.x, r.y, r.radius);
      this.gfx.lineStyle(r.lineWidth, r.color, r.alpha);
      this.gfx.strokeCircle(r.x, r.y, r.radius);

      // Comic sound arcs on left/right
      this.gfx.lineStyle(3, 0xffffff, r.alpha * 0.8);
      this.gfx.beginPath();
      this.gfx.arc(r.x, r.y, r.radius + 6, -0.5, 0.5);
      this.gfx.strokePath();
      this.gfx.beginPath();
      this.gfx.arc(r.x, r.y, r.radius + 6, Math.PI - 0.5, Math.PI + 0.5);
      this.gfx.strokePath();
    }
  }

  destroy(): void {
    this.ripples = [];
    this.gfx.destroy();
    this.electricGfx.destroy();
  }
}
