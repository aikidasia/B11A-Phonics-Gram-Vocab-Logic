interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class DeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private deskImg = new Image();
  private compassImg = new Image();
  private inkwellImg = new Image();
  private stampImg = new Image();
  private imagesLoaded = {
    desk: false,
    compass: false,
    inkwell: false,
    stamp: false,
  };
  private motes: DustMote[] = [];
  private sparkles: Sparkle[] = [];
  private elapsed = 0;
  private width = 1280;
  private height = 720;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for desk canvas.');
    }
    this.ctx = ctx;
    this.loadImages();
    this.seedMotes();
    this.resize();
  }

  private loadImages(): void {
    this.deskImg.onload = () => {
      this.imagesLoaded.desk = true;
    };
    this.deskImg.src = 'assets/backgrounds/explorer_desk.png';

    this.compassImg.onload = () => {
      this.imagesLoaded.compass = true;
    };
    this.compassImg.src = 'assets/sprites/brass_compass.png';

    this.inkwellImg.onload = () => {
      this.imagesLoaded.inkwell = true;
    };
    this.inkwellImg.src = 'assets/sprites/inkwell_pen.png';

    this.stampImg.onload = () => {
      this.imagesLoaded.stamp = true;
    };
    this.stampImg.src = 'assets/sprites/archivist_stamp.png';
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.009,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public burstVerified(normX = 0.34, normY = 0.55): void {
    const cx = this.width * normX;
    const cy = this.height * normY;
    const colors = ['#2f9e5b', '#e6b84c', '#58c97e', '#fff3c4'];
    for (let i = 0; i < 26; i++) {
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 145;
      this.sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        color: colors[i % colors.length],
        size: 3 + Math.random() * 4.5,
      });
    }
  }

  public update(dt: number): void {
    this.elapsed += dt;
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.05) m.y = 1.05;
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 180 * dt;
      s.vx *= 0.96;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Warm walnut fallback fill
    ctx.fillStyle = '#2d1c12';
    ctx.fillRect(0, 0, w, h);

    // Draw cover-fitted wooden explorer desk backdrop
    if (this.imagesLoaded.desk) {
      const imgRatio = this.deskImg.width / this.deskImg.height;
      const viewRatio = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = w / imgRatio;
        dy = (h - dh) * 0.5;
      } else {
        dw = h * imgRatio;
        dx = (w - dw) * 0.5;
      }
      ctx.drawImage(this.deskImg, dx, dy, dw, dh);
    }

    // Subtle breathing warm lantern pool in the center of the desk
    const pulse = 0.96 + 0.04 * Math.sin(this.elapsed * 1.1);
    const lamp = ctx.createRadialGradient(
      w * 0.48,
      h * 0.46,
      w * 0.06,
      w * 0.48,
      h * 0.46,
      Math.max(w, h) * 0.65 * pulse
    );
    lamp.addColorStop(0, 'rgba(255, 224, 158, 0.14)');
    lamp.addColorStop(0.55, 'rgba(255, 198, 118, 0.03)');
    lamp.addColorStop(1, 'rgba(18, 9, 4, 0.42)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);

    // Decorative top-down desk props anchored cleanly in outer corners on wide viewports
    const propScale = Math.min(w, h) / 720;
    if (w >= 760) {
      if (this.imagesLoaded.compass) {
        const size = Math.max(72, Math.min(118, 108 * propScale));
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(this.compassImg, 16, h - size - 14, size, size);
        ctx.restore();
      }
      if (this.imagesLoaded.inkwell) {
        const size = Math.max(76, Math.min(126, 118 * propScale));
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(this.inkwellImg, w - size - 14, h - size - 10, size, size);
        ctx.restore();
      }
      if (this.imagesLoaded.stamp && w >= 1020) {
        const size = Math.max(66, Math.min(102, 92 * propScale));
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(this.stampImg, w - size - 18, 68, size, size);
        ctx.restore();
      }
    }

    // Gentle sunlit golden dust motes
    for (const m of this.motes) {
      const shimmer = 0.65 + 0.35 * Math.sin(this.elapsed * 1.6 + m.phase);
      ctx.fillStyle = `rgba(255, 236, 185, ${(m.alpha * shimmer).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Celebratory verified ink/gold sparkles
    for (const s of this.sparkles) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
