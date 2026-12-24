interface InkBlot {
  x: number;
  y: number;
  baseR: number;
  seed: number;
  age: number;
  droplets: { dx: number; dy: number; r: number }[];
  lobes: number[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

export class DeskFxCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private blots: InkBlot[] = [];
  private particles: Particle[] = [];
  private dust: DustMote[] = [];
  private urgentAlpha = 0;
  private clockTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D FX canvas context');
    }
    this.ctx = ctx;
    this.resize();
    this.initDust();
  }

  private initDust(): void {
    this.dust = [];
    for (let i = 0; i < 24; i++) {
      this.dust.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 8,
        alpha: 0.14 + Math.random() * 0.24,
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  clearBlots(): void {
    this.blots = [];
  }

  setUrgentPulse(intensity: number): void {
    this.urgentAlpha = Math.max(0, Math.min(1, intensity));
  }

  /** Splash a dynamic ink blot onto one of the viewport corners/edges */
  addInkSplatter(stressRatio: number): void {
    const cornerIdx = this.blots.length % 4;
    const marginX = Math.min(110, this.width * 0.12);
    const marginY = Math.min(95, this.height * 0.14);

    let x = marginX;
    let y = marginY;
    if (cornerIdx === 0) {
      x = 24 + Math.random() * marginX;
      y = 24 + Math.random() * marginY;
    } else if (cornerIdx === 1) {
      x = this.width - (24 + Math.random() * marginX);
      y = 24 + Math.random() * marginY;
    } else if (cornerIdx === 2) {
      x = 24 + Math.random() * marginX;
      y = this.height - (24 + Math.random() * marginY);
    } else {
      x = this.width - (24 + Math.random() * marginX);
      y = this.height - (24 + Math.random() * marginY);
    }

    const baseR = 26 + stressRatio * 28 + Math.random() * 14;
    const lobes: number[] = [];
    for (let i = 0; i < 12; i++) {
      lobes.push(0.68 + Math.random() * 0.62);
    }

    const droplets: { dx: number; dy: number; r: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = baseR * (1.1 + Math.random() * 1.15);
      droplets.push({
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist,
        r: 2.5 + Math.random() * 6.5,
      });
    }

    this.blots.push({
      x,
      y,
      baseR,
      seed: Math.random() * 100,
      age: 0,
      droplets,
      lobes,
    });

    // Dark ink burst particles
    for (let i = 0; i < 16; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 170;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? '#1b2038' : '#121216',
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  /** Celebratory editorial stamp burst on verified fact */
  spawnVerifiedBurst(clientX?: number, clientY?: number): void {
    const cx = clientX ?? this.width * 0.5;
    const cy = clientY ?? this.height * 0.52;
    const colors = ['#1f7a4c', '#e0a73b', '#2b9348', '#f6d57a', '#1d6b7a'];
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 85 + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.55 + Math.random() * 0.3,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 10,
      });
    }
  }

  update(dt: number): void {
    this.clockTime += dt;

    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -10) {
        d.y = this.height + 10;
        d.x = Math.random() * this.width;
      }
      if (d.x < -10) d.x = this.width + 10;
      if (d.x > this.width + 10) d.x = -10;
    }

    for (const b of this.blots) {
      b.age = Math.min(1, b.age + dt * 4.2);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.rot += p.vrot * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Subtle warm lamp dust motes
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(255, 240, 200, ${d.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Urgent red deadline vignette flash
    if (this.urgentAlpha > 0.01) {
      const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 10.5);
      const edgeAlpha = this.urgentAlpha * (0.18 + pulse * 0.24);
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        Math.min(this.width, this.height) * 0.34,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, 'rgba(200, 30, 20, 0)');
      grad.addColorStop(1, `rgba(205, 34, 24, ${edgeAlpha.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 3. Accumulated corner ink splatters
    for (const b of this.blots) {
      const scale = 0.35 + 0.65 * Math.min(1, b.age);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(scale, scale);

      ctx.fillStyle = 'rgba(18, 22, 34, 0.86)';
      ctx.beginPath();
      const count = b.lobes.length;
      for (let i = 0; i <= count; i++) {
        const idx = i % count;
        const ang = (Math.PI * 2 * i) / count;
        const r = b.baseR * b.lobes[idx];
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          const prevAng = (Math.PI * 2 * (i - 0.5)) / count;
          const midR = b.baseR * 0.85;
          ctx.quadraticCurveTo(
            Math.cos(prevAng) * midR,
            Math.sin(prevAng) * midR,
            px,
            py
          );
        }
      }
      ctx.closePath();
      ctx.fill();

      // Glossy highlight inside wet ink
      ctx.fillStyle = 'rgba(120, 145, 200, 0.16)';
      ctx.beginPath();
      ctx.ellipse(-b.baseR * 0.22, -b.baseR * 0.24, b.baseR * 0.26, b.baseR * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Surrounding droplets
      ctx.fillStyle = 'rgba(18, 22, 34, 0.82)';
      for (const drop of b.droplets) {
        ctx.beginPath();
        ctx.arc(drop.dx, drop.dy, drop.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 4. Active particles (stamp confetti & ink bursts)
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.72);
      ctx.restore();
    }
  }
}
