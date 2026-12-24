interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  shape: 'spark' | 'confetti' | 'star' | 'zigzag';
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export class FxCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private particles: Particle[] = [];
  private dust: DustMote[] = [];
  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.resize();
    this.initDust();
    window.addEventListener('resize', this.resize);
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private initDust(): void {
    this.dust = [];
    for (let i = 0; i < 24; i++) {
      this.dust.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 2.5,
        vx: 6 + Math.random() * 10,
        vy: -3 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  burstWeld(x: number, y: number): void {
    const colors = ['#1d9a8c', '#ffd166', '#f29f24', '#ffffff'];
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.25;
      const spd = 85 + Math.random() * 165;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        shape: i % 3 === 0 ? 'star' : 'spark',
      });
    }
  }

  burstClash(x: number, y: number): void {
    const colors = ['#e85d4a', '#f29f24', '#b93a2b'];
    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 130;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 6 + Math.random() * 5,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.25,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        shape: 'zigzag',
      });
    }
  }

  burstCelebration(): void {
    const colors = ['#1d9a8c', '#f29f24', '#e85d4a', '#ffd166', '#fdf6e6'];
    for (let i = 0; i < 56; i++) {
      const x = this.width * (0.15 + Math.random() * 0.7);
      const y = this.height * (0.15 + Math.random() * 0.25);
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const spd = 120 + Math.random() * 240;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.7,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        shape: i % 4 === 0 ? 'star' : 'confetti',
      });
    }
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    for (const d of this.dust) {
      d.x += d.vx * clampedDt;
      d.y += (d.vy + Math.sin(this.time * 1.4 + d.phase) * 4) * clampedDt;
      if (d.x > this.width + 10) d.x = -10;
      if (d.y < -10) d.y = this.height + 10;
      if (d.y > this.height + 10) d.y = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vy += (p.shape === 'confetti' ? 280 : 210) * clampedDt;
      p.vx *= 0.985;
      p.rotation += p.vRot * clampedDt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    this.render();
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle warm sunlit studio dust motes
    for (const d of this.dust) {
      const pulse = 0.22 + 0.16 * Math.sin(this.time * 2 + d.phase);
      ctx.fillStyle = `rgba(255, 241, 198, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active celebratory & editorial FX particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 1.5;

      if (p.shape === 'confetti') {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        ctx.strokeRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else if (p.shape === 'star') {
        this.drawStar(ctx, p.size);
        ctx.fill();
        ctx.stroke();
      } else if (p.shape === 'zigzag') {
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.4);
        ctx.lineTo(-p.size * 0.2, p.size * 0.4);
        ctx.lineTo(p.size * 0.3, -p.size * 0.4);
        ctx.lineTo(p.size, p.size * 0.4);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawStar(ctx: CanvasRenderingContext2D, r: number): void {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const a = (Math.PI * i) / 4;
      const sx = Math.cos(a) * rad;
      const sy = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
  }

  private loop = (ts: number): void => {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!this.paused) {
      this.step(dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
  }
}
