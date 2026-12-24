interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface InkBlot {
  x: number;
  y: number;
  r: number;
  targetR: number;
  alpha: number;
  decay: number;
}

interface ClueThread {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  active: boolean;
}

export class OverlayFX {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lensImg: HTMLImageElement;
  private lensLoaded = false;

  private pointerX = -200;
  private pointerY = -200;
  private smoothX = -200;
  private smoothY = -200;
  private lensVisible = false;
  private gildedLens = false;

  private sparkles: Sparkle[] = [];
  private blots: InkBlot[] = [];
  private thread: ClueThread = { x1: 0, y1: 0, x2: 0, y2: 0, progress: 0, active: false };
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D context for FX canvas');
    this.ctx = ctx;

    this.lensImg = new Image();
    this.lensImg.onload = () => {
      this.lensLoaded = true;
    };
    this.lensImg.src = 'assets/sprites/amber_lens.png';

    this.resize();
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.resize();
  };

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setGilded(enabled: boolean): void {
    this.gildedLens = enabled;
  }

  setPointer(x: number, y: number, visible: boolean): void {
    this.pointerX = x;
    this.pointerY = y;
    if (!this.lensVisible && visible) {
      this.smoothX = x;
      this.smoothY = y;
    }
    this.lensVisible = visible;
  }

  getPointer(): { x: number; y: number } {
    return { x: Math.round(this.smoothX), y: Math.round(this.smoothY) };
  }

  setClueThread(x1: number, y1: number, x2: number, y2: number): void {
    this.thread = { x1, y1, x2, y2, progress: 0, active: true };
    this.spawnGoldenBurst((x1 + x2) / 2, (y1 + y2) / 2, 18);
  }

  clearClueThread(): void {
    this.thread.active = false;
    this.thread.progress = 0;
  }

  spawnGoldenBurst(x: number, y: number, count = 20): void {
    const palette = ['#ffe899', '#f7b733', '#fff5d1', '#e0911f'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      const maxLife = 0.45 + Math.random() * 0.55;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: maxLife,
        maxLife,
        size: 2 + Math.random() * 3.5,
        color: palette[i % palette.length],
      });
    }
  }

  spawnInkSmudge(x: number, y: number, heavy = false): void {
    const count = heavy ? 12 : 4;
    for (let i = 0; i < count; i++) {
      const spread = heavy ? 160 : 45;
      this.blots.push({
        x: x + (Math.random() - 0.5) * spread * 2,
        y: y + (Math.random() - 0.5) * spread * 1.4,
        r: 4,
        targetR: heavy ? 34 + Math.random() * 58 : 14 + Math.random() * 20,
        alpha: heavy ? 0.72 : 0.45,
        decay: heavy ? 0.25 : 0.65,
      });
    }
  }

  clearBlots(): void {
    this.blots = [];
  }

  step(dtSec: number): void {
    this.time += dtSec;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // Smooth amber lens tracking
    const lerp = Math.min(1, dtSec * 18);
    this.smoothX += (this.pointerX - this.smoothX) * lerp;
    this.smoothY += (this.pointerY - this.smoothY) * lerp;

    // 1. Ink smudges
    for (let i = this.blots.length - 1; i >= 0; i--) {
      const b = this.blots[i];
      b.r += (b.targetR - b.r) * Math.min(1, dtSec * 9);
      b.alpha -= b.decay * dtSec;
      if (b.alpha <= 0.01) {
        this.blots.splice(i, 1);
        continue;
      }
      ctx.save();
      const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.15, b.x, b.y, b.r);
      grad.addColorStop(0, `rgba(28, 17, 11, ${b.alpha})`);
      grad.addColorStop(0.65, `rgba(48, 28, 18, ${b.alpha * 0.7})`);
      grad.addColorStop(1, 'rgba(48, 28, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Glowing golden clue-link thread connecting clue phrase to faded target word
    if (this.thread.active) {
      this.thread.progress = Math.min(1, this.thread.progress + dtSec * 2.4);
      const { x1, y1, x2, y2, progress } = this.thread;
      const mx = (x1 + x2) / 2;
      const arcLift = Math.max(36, Math.min(82, Math.hypot(x2 - x1, y2 - y1) * 0.25));
      const cy = Math.min(y1, y2) - arcLift;

      ctx.save();
      ctx.lineCap = 'round';

      // Outer amber glow
      ctx.strokeStyle = 'rgba(245, 179, 53, 0.35)';
      ctx.lineWidth = 10;
      this.strokePartialQuad(ctx, x1, y1, mx, cy, x2, y2, progress);

      // Crisp golden thread core
      ctx.strokeStyle = '#ffd873';
      ctx.lineWidth = 3;
      this.strokePartialQuad(ctx, x1, y1, mx, cy, x2, y2, progress);

      // Animated traveling golden light beads along the thread
      for (let k = 0; k < 3; k++) {
        const t = ((this.time * 0.65 + k / 3) % 1) * progress;
        const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
        const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
        ctx.fillStyle = '#fff9de';
        ctx.beginPath();
        ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Endpoint anchor pins
      for (const [px, py] of [
        [x1, y1],
        [x2, y2],
      ]) {
        ctx.fillStyle = '#f7b733';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff8dc';
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Golden sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life -= dtSec;
      if (s.life <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;
      s.vy += 120 * dtSec;
      const a = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Amber Highlighter Lens following cursor over manuscript
    if (this.lensVisible) {
      const lx = this.smoothX;
      const ly = this.smoothY;
      ctx.save();
      // Warm amber spotlight halo
      const haloR = this.gildedLens ? 62 : 46;
      const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, haloR);
      grad.addColorStop(0, this.gildedLens ? 'rgba(255, 219, 112, 0.36)' : 'rgba(245, 179, 53, 0.28)');
      grad.addColorStop(0.65, 'rgba(245, 166, 35, 0.12)');
      grad.addColorStop(1, 'rgba(245, 166, 35, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Draw actual generated amber_lens.png offset so the crystal glass centers on the pointer
      if (this.lensLoaded) {
        const drawSize = 72;
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.lensImg, lx - drawSize * 0.36, ly - drawSize * 0.32, drawSize, drawSize);
      }
      ctx.restore();
    }
  }

  private strokePartialQuad(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    cx: number,
    cy: number,
    x2: number,
    y2: number,
    progress: number,
  ): void {
    const steps = 24;
    const maxStep = Math.max(1, Math.floor(steps * progress));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i <= maxStep; i++) {
      const t = i / steps;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  destroy(): void {
    window.removeEventListener('resize', this.handleResize);
  }
}
