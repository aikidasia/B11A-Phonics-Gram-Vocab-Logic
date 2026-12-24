import { LockedLink, NEON_PALETTES, NeonColorKey, SnapBackEffect } from './types';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface ActiveDragState {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: NeonColorKey;
  snappedTarget?: { x: number; y: number } | null;
}

export interface PinAnchor {
  x: number;
  y: number;
}

export class LaserBoardRenderer {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;

  private bgImage: HTMLImageElement | null = null;
  private magImage: HTMLImageElement | null = null;
  private stampImage: HTMLImageElement | null = null;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  private motes: DustMote[] = [];
  private sparks: SparkParticle[] = [];
  private snapBacks: SnapBackEffect[] = [];

  private elapsed = 0;

  constructor(bgCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!bgCtx || !fxCtx) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.bgCtx = bgCtx;
    this.fxCtx = fxCtx;

    this.initDustMotes();
    this.loadImages();
    this.resize();
  }

  private loadImages(): void {
    const load = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.src = src;
    };
    load('assets/backgrounds/corkboard_bg.png', (img) => {
      this.bgImage = img;
    });
    load('assets/sprites/magnifying_glass.png', (img) => {
      this.magImage = img;
    });
    load('assets/sprites/ink_stamp.png', (img) => {
      this.stampImage = img;
    });
  }

  private initDustMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.0 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.009,
        alpha: 0.14 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);

    for (const canvas of [this.bgCanvas, this.fxCanvas]) {
      canvas.width = Math.round(this.width * this.dpr);
      canvas.height = Math.round(this.height * this.dpr);
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
    }

    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public spawnSparks(x: number, y: number, color: string, count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 70 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.28,
        color,
        size: 2.0 + Math.random() * 2.6,
      });
    }
  }

  public addSnapBack(fromX: number, fromY: number, toX: number, toY: number): void {
    this.snapBacks.push({
      fromX,
      fromY,
      toX,
      toY,
      startTime: this.elapsed,
      duration: 0.36,
    });
    this.spawnSparks(toX, toY, '#ff3b5c', 14);
  }

  public step(
    dt: number,
    lockedLinks: LockedLink[],
    anchors: Map<string, PinAnchor>,
    activeDrag: ActiveDragState | null,
    hintPair: { fromId: string; toId: string } | null
  ): void {
    this.elapsed += dt;

    // Update dust motes
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.92;
      s.vy *= 0.92;
    }

    // Prune completed snap-backs
    for (let i = this.snapBacks.length - 1; i >= 0; i--) {
      if (this.elapsed - this.snapBacks[i].startTime >= this.snapBacks[i].duration) {
        this.snapBacks.splice(i, 1);
      }
    }

    this.renderBackground();
    this.renderLasersAndFx(lockedLinks, anchors, activeDrag, hintPair);
  }

  private renderBackground(): void {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
      // Cover-fit corkboard background
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        offsetY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        offsetX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, '#6e492d');
      grad.addColorStop(0.65, '#3b2416');
      grad.addColorStop(1, '#1b0f0a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle warm desk-lamp cone breathing
    const lampPulse = 0.06 + Math.sin(this.elapsed * 0.9) * 0.015;
    const lampGrad = ctx.createRadialGradient(w * 0.5, h * 0.28, 30, w * 0.5, h * 0.45, Math.max(w, h) * 0.65);
    lampGrad.addColorStop(0, `rgba(255, 214, 138, ${lampPulse})`);
    lampGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.06)');
    lampGrad.addColorStop(1, 'rgba(8, 5, 4, 0.48)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative desk props on wider viewports so they never crowd cards on phones
    if (w >= 960 && h >= 540) {
      const propSize = Math.min(118, w * 0.092);
      if (this.magImage && this.magImage.complete) {
        ctx.save();
        ctx.globalAlpha = 0.86;
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.translate(w - propSize * 0.62, h - propSize * 0.62);
        ctx.rotate(-0.34);
        ctx.drawImage(this.magImage, -propSize * 0.5, -propSize * 0.5, propSize, propSize);
        ctx.restore();
      }
      if (this.stampImage && this.stampImage.complete) {
        ctx.save();
        ctx.globalAlpha = 0.84;
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 7;
        ctx.translate(propSize * 0.64, h - propSize * 0.6);
        ctx.rotate(0.18);
        ctx.drawImage(this.stampImage, -propSize * 0.48, -propSize * 0.48, propSize * 0.96, propSize * 0.96);
        ctx.restore();
      }
    }

    // Floating warm dust motes
    for (const m of this.motes) {
      const shimmer = 0.6 + 0.4 * Math.sin(this.elapsed * 2.1 + m.phase);
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 232, 184, ${m.alpha * shimmer})`;
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawLaserCurve(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    strokeColor: string,
    glowColor: string,
    sagFactor: number,
    pulsePhase: number,
    isDashed = false,
    alpha = 1
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const midX = (x1 + x2) * 0.5;
    // Graceful upward arch so neon yarn clears text cleanly, plus gentle sway
    const sway = Math.sin(this.elapsed * 2.6 + pulsePhase) * Math.min(4, dist * 0.012);
    const lift = Math.min(76, Math.max(38, dist * sagFactor * 1.45));
    const ctrlY = Math.min(y1, y2) - lift + sway;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isDashed) {
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -this.elapsed * 34;
    }

    // Outer neon bloom
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = isDashed ? 5 : 9;
    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 16;
    ctx.stroke();

    // Crisp colored core
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isDashed ? 2.5 : 3.4;
    ctx.shadowBlur = 8;
    ctx.stroke();

    // Bright white filament inside locked/active beams
    if (!isDashed) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.25;
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Traveling neon pulse bead along the quadratic curve
      const t = (this.elapsed * 0.65 + pulsePhase * 0.3) % 1;
      const inv = 1 - t;
      const px = inv * inv * x1 + 2 * inv * t * midX + t * t * x2;
      const py = inv * inv * y1 + 2 * inv * t * ctrlY + t * t * y2;

      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 12;
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pin socket glowing endpoints
    for (const [ex, ey] of [
      [x1, y1],
      [x2, y2],
    ]) {
      ctx.beginPath();
      ctx.fillStyle = strokeColor;
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 10;
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 0;
      ctx.arc(ex, ey, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderLasersAndFx(
    lockedLinks: LockedLink[],
    anchors: Map<string, PinAnchor>,
    activeDrag: ActiveDragState | null,
    hintPair: { fromId: string; toId: string } | null
  ): void {
    const ctx = this.fxCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Optional hint guide dashed beam
    if (hintPair) {
      const a = anchors.get(hintPair.fromId);
      const b = anchors.get(hintPair.toId);
      if (a && b) {
        const pulse = 0.45 + 0.35 * Math.sin(this.elapsed * 6);
        this.drawLaserCurve(
          ctx,
          a.x,
          a.y,
          b.x,
          b.y,
          '#ffcf33',
          'rgba(255, 207, 51, 0.65)',
          0.22,
          0,
          true,
          pulse
        );
      }
    }

    // 2. Locked neon laser-yarn links
    lockedLinks.forEach((link, idx) => {
      const a = anchors.get(link.pronounId);
      const b = anchors.get(link.nounId);
      if (!a || !b) return;
      const pal = NEON_PALETTES[link.color];
      this.drawLaserCurve(ctx, a.x, a.y, b.x, b.y, pal.stroke, pal.glow, 0.19, idx * 1.7);
    });

    // 3. Active dragging / tethered laser beam
    if (activeDrag) {
      const pal = NEON_PALETTES[activeDrag.color];
      const tx = activeDrag.snappedTarget ? activeDrag.snappedTarget.x : activeDrag.toX;
      const ty = activeDrag.snappedTarget ? activeDrag.snappedTarget.y : activeDrag.toY;
      this.drawLaserCurve(ctx, activeDrag.fromX, activeDrag.fromY, tx, ty, pal.stroke, pal.glow, 0.14, 0.5);
    }

    // 4. Red snap-back recoil beams
    for (const snap of this.snapBacks) {
      const progress = Math.min(1, (this.elapsed - snap.startTime) / snap.duration);
      // Elastic retract back to source
      const retract = 1 - Math.pow(progress, 1.5);
      const curX = snap.fromX + (snap.toX - snap.fromX) * retract;
      const curY = snap.fromY + (snap.toY - snap.fromY) * retract;
      const alpha = Math.max(0, 1 - progress);
      this.drawLaserCurve(
        ctx,
        snap.fromX,
        snap.fromY,
        curX,
        curY,
        '#ff3b5c',
        'rgba(255, 59, 92, 0.85)',
        0.1,
        progress * 10,
        false,
        alpha
      );
    }

    // 5. Spark particles
    for (const s of this.sparks) {
      const alpha = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
