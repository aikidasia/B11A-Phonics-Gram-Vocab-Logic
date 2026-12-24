import { RING_META } from './fables';
import type { RingType } from './types';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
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
  size: number;
  color: string;
}

interface PulseWave {
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export interface CompassMetrics {
  cx: number;
  cy: number;
  outerRadius: number;
  topicMaxR: number;
  summaryMaxR: number;
  themeMaxR: number;
}

export class CompassCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private deskImg: HTMLImageElement | null = null;
  private compassImg: HTMLImageElement | null = null;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private elapsed = 0;
  private needleAngle = -Math.PI / 2;
  private targetNeedleAngle = -Math.PI / 2;
  private wobbleTime = 0;
  private calibrationGlow = 0;
  private hoveredRing: RingType | null = null;
  private activeDragOrSelection = false;
  private ringCounts: Record<RingType, { placed: number; total: number }> = {
    topic: { placed: 0, total: 1 },
    summary: { placed: 0, total: 1 },
    theme: { placed: 0, total: 1 },
  };
  private ringFlash: Record<RingType, number> = {
    topic: 0,
    summary: 0,
    theme: 0,
  };
  private ringErrorFlash: Record<RingType, number> = {
    topic: 0,
    summary: 0,
    theme: 0,
  };

  private metrics: CompassMetrics = {
    cx: 860,
    cy: 380,
    outerRadius: 230,
    topicMaxR: 84,
    summaryMaxR: 152,
    themeMaxR: 230,
  };

  private motes: DustMote[] = [];
  private sparkles: Sparkle[] = [];
  private pulses: PulseWave[] = [];
  private compassZoneEl: HTMLElement | null = null;

  constructor(canvas: HTMLCanvasElement, compassZoneEl: HTMLElement | null) {
    this.canvas = canvas;
    this.compassZoneEl = compassZoneEl;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.initMotes();
    this.loadImages();
    this.resize();
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.009,
        r: 1.1 + Math.random() * 2.1,
        alpha: 0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private loadImages(): void {
    const desk = new Image();
    desk.src = 'assets/backgrounds/curator_desk.png';
    desk.onload = () => {
      this.deskImg = desk;
    };

    const compass = new Image();
    compass.src = 'assets/sprites/brass_compass.png';
    compass.onload = () => {
      this.compassImg = compass;
    };
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.updateCompassMetrics();
  }

  public updateCompassMetrics(): void {
    if (this.compassZoneEl) {
      const rect = this.compassZoneEl.getBoundingClientRect();
      if (rect.width > 80 && rect.height > 80) {
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxR = Math.min(rect.width, rect.height) * 0.465;
        const outerRadius = Math.max(96, Math.min(275, maxR));
        this.metrics = {
          cx,
          cy,
          outerRadius,
          topicMaxR: outerRadius * 0.37,
          summaryMaxR: outerRadius * 0.675,
          themeMaxR: outerRadius * 1.0,
        };
        return;
      }
    }

    const cx = this.width * 0.67;
    const cy = this.height * 0.52;
    const outerRadius = Math.max(100, Math.min(this.width * 0.24, this.height * 0.37, 260));
    this.metrics = {
      cx,
      cy,
      outerRadius,
      topicMaxR: outerRadius * 0.37,
      summaryMaxR: outerRadius * 0.675,
      themeMaxR: outerRadius * 1.0,
    };
  }

  public getMetrics(): CompassMetrics {
    return this.metrics;
  }

  public hitTestRing(clientX: number, clientY: number): RingType | null {
    const dx = clientX - this.metrics.cx;
    const dy = clientY - this.metrics.cy;
    const dist = Math.hypot(dx, dy);
    // Slight forgiving outer margin (1.06x) for comfortable touch drops on Theme ring
    if (dist > this.metrics.themeMaxR * 1.06) return null;
    if (dist <= this.metrics.topicMaxR) return 'topic';
    if (dist <= this.metrics.summaryMaxR) return 'summary';
    return 'theme';
  }

  public setHoveredRing(ring: RingType | null, activeSelection: boolean): void {
    this.hoveredRing = ring;
    this.activeDragOrSelection = activeSelection;
    if (ring === 'topic') {
      this.targetNeedleAngle = -Math.PI * 0.5;
    } else if (ring === 'summary') {
      this.targetNeedleAngle = -Math.PI * 0.12;
    } else if (ring === 'theme') {
      this.targetNeedleAngle = Math.PI * 0.25;
    }
  }

  public setRingCounts(counts: Record<RingType, { placed: number; total: number }>): void {
    this.ringCounts = counts;
  }

  public triggerCorrectFeedback(ring: RingType, clientX?: number, clientY?: number): void {
    this.ringFlash[ring] = 1.0;
    const { cx, cy, topicMaxR, summaryMaxR, themeMaxR } = this.metrics;
    const targetR =
      ring === 'topic'
        ? topicMaxR * 0.65
        : ring === 'summary'
          ? (topicMaxR + summaryMaxR) * 0.5
          : (summaryMaxR + themeMaxR) * 0.5;

    this.pulses.push({
      radius: targetR * 0.85,
      maxRadius: targetR * 1.32,
      alpha: 0.9,
      color: RING_META[ring].color,
      lineWidth: 5,
    });

    const sx = clientX ?? cx;
    const sy = clientY ?? cy;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const spd = 45 + Math.random() * 115;
      this.sparkles.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 2.2 + Math.random() * 3.2,
        color: i % 2 === 0 ? '#ffe794' : RING_META[ring].color,
      });
    }
  }

  public triggerWrongFeedback(ring: RingType): void {
    this.wobbleTime = 0.42;
    this.ringErrorFlash[ring] = 1.0;
  }

  public triggerCalibrationPulse(): void {
    this.calibrationGlow = 1.6;
    const { cx, cy, outerRadius } = this.metrics;
    for (let i = 0; i < 3; i++) {
      this.pulses.push({
        radius: outerRadius * (0.18 + i * 0.22),
        maxRadius: outerRadius * (1.42 + i * 0.16),
        alpha: 0.95 - i * 0.15,
        color: '#ffdf78',
        lineWidth: 6 - i,
      });
    }
    for (let i = 0; i < 42; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = outerRadius * (0.2 + Math.random() * 0.78);
      const spd = 30 + Math.random() * 120;
      this.sparkles.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.55,
        size: 2.5 + Math.random() * 3.8,
        color: i % 3 === 0 ? '#fff4cc' : '#ffd25a',
      });
    }
  }

  public step(dt: number): void {
    const safeDt = Math.min(dt, 0.05);
    this.elapsed += safeDt;

    // Gentle idle drift when no ring hovered
    if (!this.hoveredRing) {
      this.targetNeedleAngle = -Math.PI / 2 + Math.sin(this.elapsed * 0.75) * 0.28;
    }
    // Smooth shortest-angle interpolation
    let diff = this.targetNeedleAngle - this.needleAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.needleAngle += diff * Math.min(1, safeDt * 7.5);

    if (this.wobbleTime > 0) {
      this.wobbleTime = Math.max(0, this.wobbleTime - safeDt);
    }
    if (this.calibrationGlow > 0) {
      this.calibrationGlow = Math.max(0, this.calibrationGlow - safeDt * 0.95);
    }

    for (const r of ['topic', 'summary', 'theme'] as RingType[]) {
      if (this.ringFlash[r] > 0) {
        this.ringFlash[r] = Math.max(0, this.ringFlash[r] - safeDt * 1.8);
      }
      if (this.ringErrorFlash[r] > 0) {
        this.ringErrorFlash[r] = Math.max(0, this.ringErrorFlash[r] - safeDt * 2.2);
      }
    }

    // Dust motes
    for (const m of this.motes) {
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    // Pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += (p.maxRadius - p.radius) * Math.min(1, safeDt * 4.5) + 45 * safeDt;
      p.alpha -= safeDt * 1.15;
      if (p.alpha <= 0.01) {
        this.pulses.splice(i, 1);
      }
    }

    // Sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += safeDt;
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      s.vx *= 0.96;
      s.vy *= 0.96;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx);
    this.drawMotes(ctx);
    this.drawCompass(ctx);
    this.drawPulsesAndSparkles(ctx);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    if (this.deskImg && this.deskImg.complete && this.deskImg.naturalWidth > 0) {
      const imgRatio = this.deskImg.naturalWidth / this.deskImg.naturalHeight;
      const viewRatio = this.width / this.height;
      let dw = this.width;
      let dh = this.height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = this.width / imgRatio;
        dy = (this.height - dh) * 0.5;
      } else {
        dw = this.height * imgRatio;
        dx = (this.width - dw) * 0.5;
      }
      ctx.drawImage(this.deskImg, dx, dy, dw, dh);
    } else {
      const grad = ctx.createRadialGradient(
        this.width * 0.45,
        this.height * 0.35,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, '#4a2e1b');
      grad.addColorStop(1, '#1d110a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Subtle warm candlelight ambient vignette
    const vig = ctx.createRadialGradient(
      this.metrics.cx,
      this.metrics.cy,
      this.metrics.outerRadius * 0.25,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.85
    );
    vig.addColorStop(0, 'rgba(255, 214, 130, 0.08)');
    vig.addColorStop(0.6, 'rgba(24, 13, 6, 0.12)');
    vig.addColorStop(1, 'rgba(12, 6, 3, 0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawMotes(ctx: CanvasRenderingContext2D): void {
    for (const m of this.motes) {
      const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * 1.9 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 146, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    }
  }

  private drawCompass(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, outerRadius, topicMaxR, summaryMaxR, themeMaxR } = this.metrics;
    const wobbleOffset =
      this.wobbleTime > 0 ? Math.sin(this.wobbleTime * 48) * 7 * (this.wobbleTime / 0.42) : 0;

    ctx.save();
    ctx.translate(cx + wobbleOffset, cy);

    // Warm ambient aura behind compass (amplifies on calibration)
    const glowStrength = 0.22 + Math.min(0.45, this.calibrationGlow * 0.32);
    const aura = ctx.createRadialGradient(0, 0, outerRadius * 0.5, 0, 0, outerRadius * 1.24);
    aura.addColorStop(0, `rgba(255, 210, 102, ${glowStrength.toFixed(3)})`);
    aura.addColorStop(0.7, `rgba(214, 152, 54, ${(glowStrength * 0.35).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // Soft grounded desk shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(4, 10, outerRadius * 1.01, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8, 4, 2, 0.52)';
    ctx.filter = 'blur(10px)';
    ctx.fill();
    ctx.restore();

    // Base ornate brass compass sprite
    if (this.compassImg && this.compassImg.complete && this.compassImg.naturalWidth > 0) {
      ctx.save();
      // Subtle slow mechanical breathing rotation on outer base
      ctx.rotate(Math.sin(this.elapsed * 0.25) * 0.015);
      const size = outerRadius * 2.04;
      ctx.drawImage(this.compassImg, -size * 0.5, -size * 0.5, size, size);
      ctx.restore();
    } else {
      // Fallback rings while image loads
      ctx.beginPath();
      ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#3a291a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#d8a64a';
      ctx.stroke();
    }

    // Concentric interactive ring bands (subtle tinted enamel + hover/flash highlights)
    this.drawRingBand(ctx, summaryMaxR, themeMaxR * 0.94, 'theme');
    this.drawRingBand(ctx, topicMaxR, summaryMaxR, 'summary');
    this.drawRingBand(ctx, 0, topicMaxR, 'topic');

    // Crisp brass divider circles between the 3 concentric rings
    for (const r of [topicMaxR, summaryMaxR, themeMaxR * 0.94]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(246, 206, 122, 0.78)';
      ctx.lineWidth = Math.max(1.5, outerRadius * 0.01);
      ctx.stroke();
    }

    // Rotating subtle brass needle at the very center
    ctx.save();
    ctx.rotate(this.needleAngle);
    const nLen = topicMaxR * 0.78;
    const nWid = Math.max(4, outerRadius * 0.028);
    // North golden pointer
    ctx.beginPath();
    ctx.moveTo(nLen, 0);
    ctx.lineTo(0, -nWid);
    ctx.lineTo(-nLen * 0.38, 0);
    ctx.lineTo(0, nWid);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 224, 130, 0.88)';
    ctx.fill();
    ctx.strokeStyle = '#4e300d';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Center jewel pin
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, outerRadius * 0.03), 0, Math.PI * 2);
    ctx.fillStyle = '#fff0bc';
    ctx.fill();
    ctx.strokeStyle = '#5c3911';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Clear high-contrast ring plaques so labels are always immediately readable
    this.drawRingLabelPlaque(ctx, 'theme', 0, -(summaryMaxR + themeMaxR * 0.94) * 0.5);
    this.drawRingLabelPlaque(ctx, 'summary', 0, -(topicMaxR + summaryMaxR) * 0.5);
    this.drawRingLabelPlaque(ctx, 'topic', 0, topicMaxR * 0.42);

    // Subtle bottom-arc ring completion pips
    this.drawRingProgressPips(ctx, 'theme', (summaryMaxR + themeMaxR * 0.94) * 0.5);
    this.drawRingProgressPips(ctx, 'summary', (topicMaxR + summaryMaxR) * 0.5);
    this.drawRingProgressPips(ctx, 'topic', topicMaxR * 0.76);

    ctx.restore();
  }

  private drawRingBand(
    ctx: CanvasRenderingContext2D,
    innerR: number,
    outerR: number,
    ring: RingType
  ): void {
    const isHovered = this.hoveredRing === ring;
    const flash = this.ringFlash[ring];
    const errFlash = this.ringErrorFlash[ring];
    const counts = this.ringCounts[ring];
    const isComplete = counts.total > 0 && counts.placed >= counts.total;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0) {
      ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    }
    ctx.closePath();

    // Subtle base tint to differentiate the 3 concentric rings cleanly
    if (ring === 'topic') {
      ctx.fillStyle = 'rgba(42, 24, 10, 0.42)';
    } else if (ring === 'summary') {
      ctx.fillStyle = 'rgba(13, 46, 50, 0.42)';
    } else {
      ctx.fillStyle = 'rgba(54, 34, 8, 0.36)';
    }
    ctx.fill();

    // Hover / Drag-over highlight
    if (isHovered) {
      const pulse = 0.24 + 0.08 * Math.sin(this.elapsed * 8);
      ctx.fillStyle =
        ring === 'summary'
          ? `rgba(116, 224, 214, ${(pulse + (this.activeDragOrSelection ? 0.14 : 0)).toFixed(3)})`
          : `rgba(255, 218, 112, ${(pulse + (this.activeDragOrSelection ? 0.14 : 0)).toFixed(3)})`;
      ctx.fill();

      ctx.strokeStyle = RING_META[ring].color;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else if (this.activeDragOrSelection) {
      // Gentle inviting shimmer when a card is selected or dragged
      const invite = 0.06 + 0.04 * Math.sin(this.elapsed * 4.5);
      ctx.fillStyle = `rgba(255, 226, 150, ${invite.toFixed(3)})`;
      ctx.fill();
    }

    // Calibrated ring subtle golden sheen
    if (isComplete || this.calibrationGlow > 0) {
      const sheen = isComplete ? 0.14 : 0;
      const calib = Math.min(0.35, this.calibrationGlow * 0.22);
      ctx.fillStyle = `rgba(255, 218, 104, ${(sheen + calib).toFixed(3)})`;
      ctx.fill();
    }

    // Correct drop flash
    if (flash > 0) {
      ctx.fillStyle = `rgba(255, 236, 148, ${(flash * 0.48).toFixed(3)})`;
      ctx.fill();
    }

    // Gentle mistake coral/amber flash
    if (errFlash > 0) {
      ctx.fillStyle = `rgba(232, 108, 84, ${(errFlash * 0.42).toFixed(3)})`;
      ctx.fill();
    }

    ctx.restore();
  }

  private drawRingLabelPlaque(
    ctx: CanvasRenderingContext2D,
    ring: RingType,
    x: number,
    y: number
  ): void {
    const meta = RING_META[ring];
    const scale = Math.max(0.68, Math.min(1.05, this.metrics.outerRadius / 225));
    const isHovered = this.hoveredRing === ring;
    const titleSize = Math.round(13.5 * scale);
    const subSize = Math.round(10.5 * scale);
    const showSub = this.metrics.outerRadius >= 155;

    ctx.save();
    ctx.translate(x, y);

    ctx.font = `700 ${titleSize}px "Spectral", Georgia, serif`;
    const titleW = ctx.measureText(meta.label).width;
    ctx.font = `400 ${subSize}px "Spectral", Georgia, serif`;
    const subW = showSub ? ctx.measureText(meta.shortDesc).width : 0;

    const padX = Math.round(10 * scale);
    const padY = Math.round(4 * scale);
    const boxW = Math.max(titleW, subW) + padX * 2;
    const boxH = showSub ? titleSize + subSize + padY * 2 + 2 : titleSize + padY * 2;

    // Dark warm ink plaque with brass border
    const r = boxH * 0.45;
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, r);
    ctx.fillStyle = isHovered ? 'rgba(40, 24, 11, 0.95)' : 'rgba(26, 16, 9, 0.88)';
    ctx.fill();
    ctx.lineWidth = isHovered ? 2 : 1.25;
    ctx.strokeStyle = isHovered ? '#ffe28a' : meta.color;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isHovered ? '#fff6d6' : meta.color;
    ctx.font = `700 ${titleSize}px "Spectral", Georgia, serif`;
    ctx.fillText(meta.label, 0, showSub ? -subSize * 0.52 : 0.5);

    if (showSub) {
      ctx.fillStyle = 'rgba(244, 232, 206, 0.92)';
      ctx.font = `400 ${subSize}px "Spectral", Georgia, serif`;
      ctx.fillText(meta.shortDesc, 0, titleSize * 0.54);
    }

    ctx.restore();
  }

  private drawRingProgressPips(ctx: CanvasRenderingContext2D, ring: RingType, radius: number): void {
    const counts = this.ringCounts[ring];
    if (counts.total <= 0) return;

    const pipR = Math.max(3.6, this.metrics.outerRadius * 0.022);
    const spacingAng = Math.max(0.12, (pipR * 3.1) / Math.max(radius, 30));
    const startAng = Math.PI * 0.5 - ((counts.total - 1) * spacingAng) * 0.5;

    for (let i = 0; i < counts.total; i++) {
      const ang = startAng + i * spacingAng;
      const px = Math.cos(ang) * radius;
      const py = Math.sin(ang) * radius;
      const filled = i < counts.placed;

      ctx.beginPath();
      ctx.arc(px, py, pipR, 0, Math.PI * 2);
      ctx.fillStyle = filled ? '#ffe082' : 'rgba(22, 13, 7, 0.78)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = filled ? '#fff8dc' : RING_META[ring].color;
      ctx.stroke();
    }
  }

  private drawPulsesAndSparkles(ctx: CanvasRenderingContext2D): void {
    const { cx, cy } = this.metrics;
    ctx.save();
    for (const p of this.pulses) {
      ctx.beginPath();
      ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.lineWidth = p.lineWidth;
      ctx.stroke();
    }

    for (const s of this.sparkles) {
      const t = s.life / s.maxLife;
      const alpha = Math.sin(Math.PI * (1 - t));
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
