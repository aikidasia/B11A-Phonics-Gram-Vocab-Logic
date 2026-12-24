interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = ['#f4c44e', '#38a169', '#e05a47', '#fff8e8', '#4aa3df', '#d97736'];

export class DeskCanvasFx {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private dust: DustMote[] = [];
  private confetti: ConfettiPiece[] = [];
  private sparkles: SparkleParticle[] = [];
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private onResizeBound: () => void;

  constructor(bgCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!bgCtx || !fxCtx) {
      throw new Error('Could not initialize 2D desk canvas contexts');
    }
    this.bgCtx = bgCtx;
    this.fxCtx = fxCtx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/desk_bg.png';

    this.initDust();
    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
    this.resize();
  }

  private initDust(): void {
    this.dust = [];
    for (let i = 0; i < 28; i++) {
      this.dust.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        vx: 0.004 + Math.random() * 0.008,
        vy: -0.003 + Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.22,
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);

    for (const [canvas, ctx] of [
      [this.bgCanvas, this.bgCtx],
      [this.fxCanvas, this.fxCtx],
    ] as const) {
      canvas.width = Math.floor(this.width * this.dpr);
      canvas.height = Math.floor(this.height * this.dpr);
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  public burstSparkles(clientX: number, clientY: number, color = '#f7d16c', count = 20): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 80 + Math.random() * 150;
      this.sparkles.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#fff6d6' : color,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.3,
      });
    }
  }

  public burstConfetti(originX?: number, originY?: number): void {
    const cx = originX ?? this.width * 0.45;
    const cy = originY ?? this.height * 0.45;
    this.triggerShake(0.3, 6);
    for (let i = 0; i < 95; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
      const speed = 200 + Math.random() * 420;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 100,
        w: 8 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 0,
        maxLife: 1.9 + Math.random() * 1.1,
      });
    }
  }

  public triggerShake(duration = 0.2, intensity = 5): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.time += clamped;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - clamped);
    }

    for (const m of this.dust) {
      m.x = (m.x + m.vx * clamped) % 1;
      m.y = (m.y + m.vy * clamped + 1) % 1;
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += clamped;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * clamped;
      s.y += s.vy * clamped;
      s.vx *= Math.pow(0.08, clamped);
      s.vy *= Math.pow(0.08, clamped);
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += clamped;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.x += c.vx * clamped;
      c.y += c.vy * clamped;
      c.vy += 460 * clamped;
      c.vx *= Math.pow(0.45, clamped);
      c.rot += c.vrot * clamped;
    }
  }

  public render(): void {
    this.renderBackdrop();
    this.renderForegroundFx();
  }

  private renderBackdrop(): void {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.3);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (viewRatio > imgRatio) {
        drawH = w / imgRatio;
        offsetY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgRatio;
        offsetX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
    } else {
      const fallback = ctx.createRadialGradient(w * 0.2, h * 0.15, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      fallback.addColorStop(0, '#8d5730');
      fallback.addColorStop(0.55, '#593118');
      fallback.addColorStop(1, '#2b160a');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, w, h);
    }

    // Soft breathing golden desk lamp light pool from top-left
    const pulse = 0.94 + Math.sin(this.time * 1.4) * 0.06;
    const lampGrad = ctx.createRadialGradient(
      w * 0.14,
      h * 0.08,
      20,
      w * 0.25,
      h * 0.22,
      Math.max(w, h) * 0.72 * pulse,
    );
    lampGrad.addColorStop(0, 'rgba(255, 224, 150, 0.22)');
    lampGrad.addColorStop(0.45, 'rgba(255, 195, 110, 0.08)');
    lampGrad.addColorStop(1, 'rgba(25, 10, 4, 0.28)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, w, h);

    // Floating warm dust motes
    for (const m of this.dust) {
      const twinkle = 0.55 + 0.45 * Math.sin(this.time * 1.8 + m.phase);
      const px = m.x * w;
      const py = m.y * h;
      const lampBoost = Math.max(0.25, 1 - (px / w) * 0.65);
      ctx.fillStyle = `rgba(255, 238, 190, ${m.alpha * twinkle * lampBoost})`;
      ctx.beginPath();
      ctx.arc(px, py, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderForegroundFx(): void {
    const ctx = this.fxCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Pin-lock sparkles
    for (const s of this.sparkles) {
      const t = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, t);
      ctx.translate(s.x, s.y);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      const r = s.size * (0.4 + 0.6 * t);
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.35;
        const ang = (k * Math.PI) / 4;
        if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Celebratory confetti burst on top of portfolio & stamp
    for (const c of this.confetti) {
      const fade = Math.min(1, (c.maxLife - c.life) / 0.45);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
  }

  public dispose(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
