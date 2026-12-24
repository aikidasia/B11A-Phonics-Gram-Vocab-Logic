import { POV_MAP, POV_MODES } from './scenesData';
import type { PovMode, ScreenMode } from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export class MonitorRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images: Record<string, HTMLImageElement> = {};
  private loaded = false;

  private activePov: PovMode = 'first';
  private screenMode: ScreenMode = 'title';
  private time = 0;
  private switchFlash = 0;
  private stampProgress = 0;
  private stampActive = false;
  private shakeTimer = 0;
  private wrongFlash = 0;
  private takeNumber = 1;
  private particles: Particle[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private width = 640;
  private height = 360;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for studio monitor');
    }
    this.ctx = ctx;
    this.setupResize();
  }

  async loadAssets(): Promise<void> {
    if (this.loaded) return;
    const manifest: Record<string, string> = {
      bg_first: 'assets/backgrounds/pov_first_person.png',
      bg_second: 'assets/backgrounds/pov_second_person.png',
      bg_third_limited: 'assets/backgrounds/pov_third_limited.png',
      bg_third_omniscient: 'assets/backgrounds/pov_third_omniscient.png',
      bg_studio: 'assets/backgrounds/studio_backdrop.png',
      spr_hands: 'assets/sprites/pov_hands.png',
      spr_front: 'assets/sprites/actor_front.png',
      spr_shoulder: 'assets/sprites/actor_shoulder.png',
      spr_topdown: 'assets/sprites/actor_topdown.png',
    };

    await Promise.all(
      Object.entries(manifest).map(
        ([key, src]) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          })
      )
    );
    this.loaded = true;
  }

  private setupResize(): void {
    const updateSize = () => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      const targetW = Math.round(this.width * dpr);
      const targetH = Math.round(this.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => updateSize());
      this.resizeObserver.observe(this.canvas);
    }
    window.addEventListener('resize', updateSize);
  }

  setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
  }

  setTakeNumber(num: number): void {
    this.takeNumber = num;
  }

  setCamera(pov: PovMode, withFlash = true): void {
    if (this.activePov !== pov && withFlash) {
      this.switchFlash = 1.0;
    }
    this.activePov = pov;
  }

  triggerStamp(): void {
    this.stampActive = true;
    this.stampProgress = 0;
    this.shakeTimer = 0.28;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const colors = ['#34d399', '#fbbf24', '#38bdf8', '#a7f3d0', '#ffffff'];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
      const speed = 70 + Math.random() * 170;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
      });
    }
  }

  clearStamp(): void {
    this.stampActive = false;
    this.stampProgress = 0;
  }

  triggerWrongPulse(): void {
    this.wrongFlash = 1.0;
    this.shakeTimer = 0.18;
  }

  update(dt: number): void {
    this.time += dt;
    if (this.switchFlash > 0) {
      this.switchFlash = Math.max(0, this.switchFlash - dt * 4.5);
    }
    if (this.wrongFlash > 0) {
      this.wrongFlash = Math.max(0, this.wrongFlash - dt * 2.4);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.stampActive && this.stampProgress < 1) {
      this.stampProgress = Math.min(1, this.stampProgress + dt * 4.2);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (w < 10 || h < 10) return;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Subtle camera shake on stamp or wrong pulse
    if (this.shakeTimer > 0) {
      const mag = this.shakeTimer * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // On title screen, gently cycle through all 4 camera feeds every 3.5 seconds
    const displayPov: PovMode =
      this.screenMode === 'title'
        ? POV_MODES[Math.floor(this.time / 3.5) % POV_MODES.length].id
        : this.activePov;

    this.drawPovFeed(ctx, w, h, displayPov);
    this.drawViewfinderOverlay(ctx, w, h, displayPov);

    // Camera switch static/white wipe
    if (this.switchFlash > 0) {
      ctx.fillStyle = `rgba(220, 245, 255, ${this.switchFlash * 0.45})`;
      ctx.fillRect(0, 0, w, h);
      // Horizontal scan bar
      const barY = (1 - this.switchFlash) * h;
      ctx.fillStyle = `rgba(56, 189, 248, ${this.switchFlash * 0.65})`;
      ctx.fillRect(0, barY - 6, w, 12);
    }

    // Wrong guess soft amber-coral border pulse
    if (this.wrongFlash > 0) {
      ctx.strokeStyle = `rgba(251, 113, 133, ${this.wrongFlash * 0.85})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    }

    // Celebratory particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Green DIRECTOR'S CUT stamp
    if (this.stampActive) {
      this.drawDirectorsCutStamp(ctx, w, h);
    }

    ctx.restore();
  }

  private drawCoverImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement | undefined,
    w: number,
    h: number,
    zoom = 1.04,
    panX = 0,
    panY = 0
  ): void {
    if (!img || !img.complete || img.naturalWidth === 0) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let drawW = w * zoom;
    let drawH = h * zoom;
    if (imgRatio > boxRatio) {
      drawH = h * zoom;
      drawW = drawH * imgRatio;
    } else {
      drawW = w * zoom;
      drawH = drawW / imgRatio;
    }
    const dx = (w - drawW) * 0.5 + panX;
    const dy = (h - drawH) * 0.5 + panY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  private drawPovFeed(ctx: CanvasRenderingContext2D, w: number, h: number, pov: PovMode): void {
    const t = this.time;

    if (pov === 'first') {
      // Gentle handheld eye-level breathing sway
      const panX = Math.sin(t * 0.9) * 6;
      const panY = Math.cos(t * 1.3) * 4;
      this.drawCoverImage(ctx, this.images.bg_first, w, h, 1.07, panX, panY);

      // Subtle warm flashlight glow beam in center-right
      const grad = ctx.createRadialGradient(w * 0.56, h * 0.45, 10, w * 0.56, h * 0.45, w * 0.32);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Foreground explorer hands (bobbing gently at bottom)
      const hands = this.images.spr_hands;
      if (hands && hands.complete) {
        const scale = Math.min(w / 520, h / 340) * 0.92;
        const dw = hands.naturalWidth * scale;
        const dh = hands.naturalHeight * scale;
        const hx = w * 0.5 - dw * 0.5 + Math.sin(t * 1.4) * 5;
        const hy = h - dh * 0.86 + Math.abs(Math.sin(t * 1.6)) * 6;
        ctx.drawImage(hands, hx, hy, dw, dh);
      }

      // Subtle eye-frame vignette + label pill
      this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, '"I / WE" — THROUGH MY OWN EYES', '#38bdf8');
    } else if (pov === 'second') {
      const panX = Math.sin(t * 0.6) * 4;
      this.drawCoverImage(ctx, this.images.bg_second, w, h, 1.05, panX, 0);

      // Friendly actor center-stage looking straight at camera & pointing at YOU
      const actor = this.images.spr_front;
      if (actor && actor.complete) {
        const targetH = h * 0.78;
        const scale = targetH / actor.naturalHeight;
        const dw = actor.naturalWidth * scale;
        const dh = actor.naturalHeight * scale;
        const ax = w * 0.5 - dw * 0.5;
        const ay = h - dh * 0.94 + Math.sin(t * 2.2) * 3;
        ctx.drawImage(actor, ax, ay, dw, dh);
      }

      // Pulsing fourth-wall direct-address focus rings
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
      ctx.save();
      ctx.strokeStyle = `rgba(244, 114, 182, ${0.4 + pulse * 0.45})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, Math.min(w, h) * (0.24 + pulse * 0.03), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, '"YOU" — SPEAKING STRAIGHT TO YOU', '#f472b6');
    } else if (pov === 'third_limited') {
      const panX = Math.sin(t * 0.5) * 4;
      this.drawCoverImage(ctx, this.images.bg_third_limited, w, h, 1.06, panX, 0);

      // Distant unreadable student silhouette with "?" (hidden mind!)
      const sx = w * 0.68;
      const sy = h * 0.56;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.arc(sx, sy - 26, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(sx - 16, sy - 11, 32, 46, 10);
      ctx.fill();
      // "?" bubble above distant character
      this.drawThoughtBubble(ctx, sx + 22, sy - 44, '?', '#64748b', false, t);
      ctx.restore();

      // Foreground shoulder-cam character in warm spotlight
      const shoulder = this.images.spr_shoulder;
      if (shoulder && shoulder.complete) {
        const targetH = h * 0.8;
        const scale = targetH / shoulder.naturalHeight;
        const dw = shoulder.naturalWidth * scale;
        const dh = shoulder.naturalHeight * scale;
        const ax = w * 0.34 - dw * 0.5;
        const ay = h - dh * 0.92 + Math.sin(t * 1.8) * 2.5;
        ctx.drawImage(shoulder, ax, ay, dw, dh);

        // Single glowing golden thought bubble above ONLY this character
        this.drawThoughtBubble(ctx, w * 0.34 + dw * 0.45, ay + dh * 0.16, '💭', '#fbbf24', true, t);
      }

      this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, 'SHOULDER CAM — ONLY ONE CHARACTER\'S MIND', '#fbbf24');
    } else {
      // Third-Person Omniscient: Overhead drone slow circular drift
      const panX = Math.sin(t * 0.45) * 8;
      const panY = Math.cos(t * 0.45) * 5;
      this.drawCoverImage(ctx, this.images.bg_third_omniscient, w, h, 1.08, panX, panY);

      const topSpr = this.images.spr_topdown;
      const spots = [
        { x: 0.25, y: 0.46, rot: 0.2, icon: '💭', color: '#34d399' },
        { x: 0.53, y: 0.62, rot: -0.35, icon: '💡', color: '#fbbf24' },
        { x: 0.76, y: 0.42, rot: 2.8, icon: '⭐', color: '#38bdf8' },
      ];
      for (let i = 0; i < spots.length; i++) {
        const sp = spots[i];
        const px = w * sp.x;
        const py = h * sp.y;

        // Glowing radar aura ring under each character
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.4);
        ctx.save();
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = 0.45 + pulse * 0.4;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, Math.min(w, h) * (0.095 + pulse * 0.025), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (topSpr && topSpr.complete) {
          const size = Math.min(w, h) * 0.19;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(sp.rot + Math.sin(t * 1.2 + i) * 0.08);
          ctx.drawImage(topSpr, -size * 0.5, -size * 0.5, size, size);
          ctx.restore();
        }

        this.drawThoughtBubble(ctx, px + 26, py - 24, sp.icon, sp.color, true, t + i);
      }

      this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, 'OVERHEAD DRONE — KNOWS EVERYONE\'S THOUGHTS', '#34d399');
    }
  }

  private drawThoughtBubble(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    symbol: string,
    color: string,
    glow: boolean,
    t: number
  ): void {
    const bob = Math.sin(t * 2.8) * 3;
    ctx.save();
    ctx.translate(x, y + bob);
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small trailing dots
    ctx.beginPath();
    ctx.arc(-15, 14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 0, 1);
    ctx.restore();
  }

  private drawPovCalloutBadge(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string,
    accent: string
  ): void {
    ctx.save();
    const fontSize = Math.max(10, Math.min(12.5, this.width * 0.022));
    ctx.font = `bold ${fontSize}px "Chakra Petch", sans-serif`;
    const tw = ctx.measureText(text).width;
    const padX = 12;
    const bw = Math.min(this.width - 28, tw + padX * 2);
    const bh = fontSize + 12;

    ctx.fillStyle = 'rgba(11, 17, 30, 0.82)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5, bw - 12);
    ctx.restore();
  }

  private drawViewfinderOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    pov: PovMode
  ): void {
    const meta = POV_MAP[pov];

    // Subtle dark edge vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,6,23,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal broadcast scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // Viewfinder corner brackets
    const m = 12;
    const len = Math.min(22, w * 0.045);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(m, m + len);
    ctx.lineTo(m, m);
    ctx.lineTo(m + len, m);
    // Top-right
    ctx.moveTo(w - m - len, m);
    ctx.lineTo(w - m, m);
    ctx.lineTo(w - m, m + len);
    // Bottom-left
    ctx.moveTo(m, h - m - len);
    ctx.lineTo(m, h - m);
    ctx.lineTo(m + len, h - m);
    // Bottom-right
    ctx.moveTo(w - m - len, h - m);
    ctx.lineTo(w - m, h - m);
    ctx.lineTo(w - m, h - m - len);
    ctx.stroke();

    // Top-left REC tally pill
    const blink = Math.floor(this.time * 2) % 2 === 0;
    ctx.fillStyle = 'rgba(11, 17, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(18, 16, 86, 22, 4);
    ctx.fill();

    ctx.fillStyle = this.stampActive ? '#34d399' : blink ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(30, 27, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.stampActive ? 'LOCKED' : 'LIVE REC', 40, 27.5);

    // Top-right Camera Lens spec pill
    ctx.fillStyle = 'rgba(11, 17, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(w - 134, 16, 116, 22, 4);
    ctx.fill();
    ctx.fillStyle = meta.accentColor;
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${meta.camCode} ${meta.lensSpec.split(' ')[0]}`, w - 24, 27.5);

    // Bottom timecode bar
    const secs = Math.floor(this.time) % 60;
    const mins = Math.floor(this.time / 60) % 60;
    const frames = Math.floor((this.time * 24) % 24);
    const tc = `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;

    ctx.fillStyle = 'rgba(11, 17, 30, 0.76)';
    ctx.beginPath();
    ctx.roundRect(18, h - 36, 118, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`TC ${tc}`, 25, h - 25.5);

    ctx.fillStyle = 'rgba(11, 17, 30, 0.76)';
    ctx.beginPath();
    ctx.roundRect(w - 110, h - 36, 92, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'right';
    ctx.fillText(`TAKE ${String(this.takeNumber).padStart(2, '0')}`, w - 24, h - 25.5);
  }

  private drawDirectorsCutStamp(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Elastic slam scale from 2.2 -> 1.0
    const p = this.stampProgress;
    const scale = p < 1 ? 1 + (1 - p) * (1 - p) * 1.25 : 1;
    const alpha = Math.min(1, p * 2.5);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.rotate(-0.11);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const bw = Math.min(w * 0.74, 290);
    const bh = 74;

    ctx.fillStyle = 'rgba(6, 78, 59, 0.9)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 6, -bh * 0.5 + 6, bw - 12, bh - 12, 6);
    ctx.stroke();

    ctx.fillStyle = '#ecfdf5';
    ctx.font = `bold ${Math.max(18, Math.min(24, bw * 0.088))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("DIRECTOR'S CUT", 0, -6);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('★ APPROVED PERSPECTIVE ★', 0, 17);

    ctx.restore();
  }

  dispose(): void {
    this.resizeObserver?.disconnect();
  }
}
