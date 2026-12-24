import type { ReelData } from './types';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface TimelineRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class TimelineCanvas {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private stageEl: HTMLElement | null = null;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  private bgImage: HTMLImageElement | null = null;
  private storyboardImages = new Map<string, HTMLImageElement>();

  private currentReel: ReelData | null = null;
  private locked = false;
  private lockProgress = 0; // 0..1 animation
  private wrongPulse = 0; // 0..1 decay
  private elapsed = 0;
  private isTitleMode = true;

  private playhead = 0.22; // normalized 0..1
  private targetPlayhead: number | null = null;
  private draggingPlayhead = false;
  private lastScrubTickBucket = -1;

  private sparks: Spark[] = [];
  private onScrubTick?: () => void;

  constructor(canvas: HTMLCanvasElement, stageEl: HTMLElement | null, onScrubTick?: () => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D context for timeline canvas');
    }
    this.ctx = context;
    this.stageEl = stageEl;
    this.onScrubTick = onScrubTick;

    this.loadImage('assets/backgrounds/studio_desk.png').then((img) => {
      this.bgImage = img;
    });

    this.bindPointerEvents();
    this.resize();
  }

  preloadStoryboards(paths: string[]): void {
    for (const path of paths) {
      if (this.storyboardImages.has(path)) continue;
      this.loadImage(path).then((img) => {
        if (img) this.storyboardImages.set(path, img);
      });
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  setTitleMode(active: boolean): void {
    this.isTitleMode = active;
  }

  setReel(reel: ReelData): void {
    this.currentReel = reel;
    this.locked = false;
    this.lockProgress = 0;
    this.wrongPulse = 0;
    this.targetPlayhead = null;
    this.sparks = [];
    this.playhead = reel.aspect === 'progressive'
      ? Math.max(0.06, reel.timeline.actionStart - 0.04)
      : Math.max(0.06, reel.timeline.checkpointPos - 0.06);
  }

  triggerLockSuccess(): void {
    this.locked = true;
    this.lockProgress = 0;
    if (this.currentReel) {
      this.playhead = this.currentReel.aspect === 'progressive'
        ? this.currentReel.timeline.actionStart
        : this.currentReel.timeline.checkpointPos;
      this.targetPlayhead = this.currentReel.aspect === 'progressive'
        ? Math.min(0.95, this.currentReel.timeline.actionEnd + 0.04)
        : Math.min(0.95, this.currentReel.timeline.referencePos + 0.04);
    }
    this.spawnLockBurst();
  }

  triggerWrongPulse(): void {
    this.wrongPulse = 1.0;
  }

  getPlayhead(): number {
    return this.playhead;
  }

  private getStageRect(): TimelineRect {
    if (this.stageEl && !this.isTitleMode) {
      const r = this.stageEl.getBoundingClientRect();
      if (r.width > 120 && r.height > 80) {
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      }
    }
    // Fallback / Title mode centered timeline preview rect
    const padX = Math.max(24, this.width * 0.07);
    const h = Math.min(340, this.height * 0.48);
    const y = (this.height - h) * 0.52;
    return { x: padX, y, w: this.width - padX * 2, h };
  }

  private getTrackBounds(stage: TimelineRect): { left: number; right: number; top: number; bottom: number } {
    const padX = Math.max(18, Math.min(44, stage.w * 0.04));
    const padY = Math.max(8, Math.min(18, stage.h * 0.05));
    return {
      left: stage.x + padX,
      right: stage.x + stage.w - padX,
      top: stage.y + padY,
      bottom: stage.y + stage.h - padY,
    };
  }

  private bindPointerEvents(): void {
    const updateFromClientX = (clientX: number) => {
      const stage = this.getStageRect();
      const b = this.getTrackBounds(stage);
      const trackW = Math.max(1, b.right - b.left);
      const norm = Math.max(0.02, Math.min(0.98, (clientX - b.left) / trackW));
      this.playhead = norm;
      this.targetPlayhead = null;
      const bucket = Math.floor(norm * 24);
      if (bucket !== this.lastScrubTickBucket) {
        this.lastScrubTickBucket = bucket;
        this.onScrubTick?.();
      }
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.isTitleMode) return;
      const stage = this.getStageRect();
      if (e.clientY >= stage.y && e.clientY <= stage.y + stage.h && e.clientX >= stage.x && e.clientX <= stage.x + stage.w) {
        this.draggingPlayhead = true;
        this.canvas.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.draggingPlayhead) return;
      updateFromClientX(e.clientX);
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.draggingPlayhead) return;
      this.draggingPlayhead = false;
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private spawnLockBurst(): void {
    const stage = this.getStageRect();
    const b = this.getTrackBounds(stage);
    const trackW = b.right - b.left;
    const reel = this.currentReel;
    if (!reel) return;

    const cx = reel.aspect === 'progressive'
      ? b.left + ((reel.timeline.actionStart + reel.timeline.actionEnd) * 0.5) * trackW
      : b.left + reel.timeline.checkpointPos * trackW;
    const cy = b.top + (b.bottom - b.top) * 0.48;

    const palette = ['#34d399', '#6ee7b7', '#22d3ee', '#fef08a'];
    for (let i = 0; i < 34; i++) {
      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.25;
      const speed = 70 + Math.random() * 190;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 36,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 3.5,
        color: palette[i % palette.length],
      });
    }
  }

  update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.elapsed += clampedDt;

    if (this.isTitleMode) {
      this.playhead = 0.5 + Math.sin(this.elapsed * 0.55) * 0.34;
    } else if (this.locked) {
      this.lockProgress = Math.min(1, this.lockProgress + clampedDt * 2.4);
      if (this.targetPlayhead !== null) {
        const diff = this.targetPlayhead - this.playhead;
        this.playhead += diff * Math.min(1, clampedDt * 4.5);
        if (Math.abs(diff) < 0.004) {
          this.playhead = this.targetPlayhead;
          this.targetPlayhead = null;
        }
      }
    }

    if (this.wrongPulse > 0) {
      this.wrongPulse = Math.max(0, this.wrongPulse - clampedDt * 2.2);
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += clampedDt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vy += 220 * clampedDt;
      s.vx *= 0.96;
    }
  }

  render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Dark slate/charcoal studio backdrop
    this.drawBackdrop(ctx);

    // 2. Timeline suite panel
    const stage = this.getStageRect();
    this.drawTimelineSuite(ctx, stage);

    // 3. Particles
    for (const s of this.sparks) {
      const alpha = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        drawY = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        drawX = (this.width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    // Subtle dark vignette so timeline bars stay luminous
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      this.width * 0.1,
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.72
    );
    grad.addColorStop(0, 'rgba(13, 21, 36, 0.35)');
    grad.addColorStop(1, 'rgba(7, 10, 18, 0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle technical grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(this.width, y + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTimelineSuite(ctx: CanvasRenderingContext2D, stage: TimelineRect): void {
    const b = this.getTrackBounds(stage);
    const panelW = b.right - b.left;
    const panelH = b.bottom - b.top;
    if (panelW < 100 || panelH < 70) return;

    const compact = panelH < 210;

    // Outer recessed editing monitor card
    ctx.save();
    this.roundRect(ctx, b.left, b.top, panelW, panelH, 14);
    ctx.fillStyle = 'rgba(15, 23, 38, 0.86)';
    ctx.fill();

    // Subtle border pulse on wrong or lock
    if (this.locked) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
      ctx.lineWidth = 2;
    } else if (this.wrongPulse > 0.01) {
      ctx.strokeStyle = `rgba(251, 113, 133, ${0.35 + this.wrongPulse * 0.55})`;
      ctx.lineWidth = 2;
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.25;
    }
    ctx.stroke();
    ctx.restore();

    const innerLeft = b.left + 14;
    const innerRight = b.right - 14;
    const trackW = innerRight - innerLeft;

    // Vertical layout zones
    const rulerH = compact ? 26 : 34;
    const rulerY = b.top + 6;
    const tracksTop = rulerY + rulerH + 4;
    const tracksH = b.bottom - tracksTop - 10;

    const track1Y = tracksTop + tracksH * 0.06;
    const track1H = tracksH * 0.52;
    const track2Y = tracksTop + tracksH * 0.66;
    const track2H = tracksH * 0.28;

    // Draw PAST / NOW / FUTURE shaded bands
    const nowX = innerLeft + trackW * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.03)';
    ctx.fillRect(innerLeft, tracksTop, trackW * 0.5, tracksH);
    ctx.fillStyle = 'rgba(167, 139, 250, 0.035)';
    ctx.fillRect(nowX, tracksTop, trackW * 0.5, tracksH);
    ctx.restore();

    // Track lane backgrounds
    ctx.save();
    this.roundRect(ctx, innerLeft, track1Y, trackW, track1H, 8);
    ctx.fillStyle = 'rgba(10, 15, 26, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();

    this.roundRect(ctx, innerLeft, track2Y, trackW, track2H, 8);
    ctx.fillStyle = 'rgba(10, 15, 26, 0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
    ctx.stroke();
    ctx.restore();

    // Subtle track lane labels (left side)
    ctx.save();
    ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('V1 · ACTION CLIP', innerLeft + 10, track1Y + 6);
    ctx.fillText('A1 · REFERENCE', innerLeft + 10, track2Y + 6);
    ctx.restore();

    // Ruler ticks & PAST / NOW / FUTURE headers
    this.drawTimecodeRuler(ctx, innerLeft, rulerY, trackW, rulerH, nowX, compact);

    // Vertical NOW anchor line
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(nowX, rulerY + rulerH);
    ctx.lineTo(nowX, b.bottom - 8);
    ctx.stroke();
    ctx.restore();

    // Draw active reel geometry (or ambient demo geometry on Title screen)
    const reel = this.currentReel;
    if (this.isTitleMode) {
      this.drawTitleAmbientTracks(ctx, innerLeft, trackW, track1Y, track1H, track2Y, track2H, compact);
    } else if (reel) {
      this.drawReelGeometry(ctx, reel, innerLeft, trackW, track1Y, track1H, track2Y, track2H, compact);
    }

    // Playhead scrubber
    const phX = innerLeft + this.playhead * trackW;
    this.drawPlayhead(ctx, phX, rulerY + 2, b.bottom - 6, compact);
  }

  private drawTimecodeRuler(
    ctx: CanvasRenderingContext2D,
    left: number,
    y: number,
    w: number,
    h: number,
    nowX: number,
    compact: boolean
  ): void {
    ctx.save();
    // Bottom ruler line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y + h);
    ctx.lineTo(left + w, y + h);
    ctx.stroke();

    // Tick marks
    const ticks = 40;
    for (let i = 0; i <= ticks; i++) {
      const tx = left + (w * i) / ticks;
      const major = i % 5 === 0;
      const tickH = major ? 9 : 4;
      ctx.strokeStyle = major ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.2)';
      ctx.beginPath();
      ctx.moveTo(tx, y + h - tickH);
      ctx.lineTo(tx, y + h);
      ctx.stroke();
    }

    // Zone labels: PAST, NOW, FUTURE
    ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
    ctx.textBaseline = 'middle';

    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText('◀  PAST', left + 8, y + h * 0.42);

    ctx.textAlign = 'right';
    ctx.fillText('FUTURE  ▶', left + w - 8, y + h * 0.42);

    // NOW pill
    const pillW = compact ? 46 : 56;
    const pillH = compact ? 18 : 22;
    this.roundRect(ctx, nowX - pillW * 0.5, y + (h - pillH) * 0.35, pillW, pillH, 99);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.font = `700 ${compact ? 10 : 12}px "SpaceMono", monospace`;
    ctx.fillText('NOW', nowX, y + (h - pillH) * 0.35 + pillH * 0.52);

    ctx.restore();
  }

  private drawTitleAmbientTracks(
    ctx: CanvasRenderingContext2D,
    left: number,
    w: number,
    t1Y: number,
    t1H: number,
    t2Y: number,
    t2H: number,
    compact: boolean
  ): void {
    // Show a glowing Cyan Progressive ribbon on the left and a glowing Amber Perfect checkpoint on the right
    const rx1 = left + w * 0.14;
    const rx2 = left + w * 0.42;
    const ry = t1Y + t1H * 0.28;
    const rh = t1H * 0.52;
    this.drawProgressiveRibbon(ctx, rx1, rx2, ry, rh, 'ONGOING RIBBON', false, compact, null);

    const cx = left + w * 0.64;
    const refX = left + w * 0.83;
    this.drawPerfectCheckpoint(ctx, cx, refX, t1Y, t1H, t2Y + t2H * 0.5, 'PINNED CHECKPOINT', false, compact, null);
  }

  private drawReelGeometry(
    ctx: CanvasRenderingContext2D,
    reel: ReelData,
    left: number,
    w: number,
    t1Y: number,
    t1H: number,
    t2Y: number,
    t2H: number,
    compact: boolean
  ): void {
    const refX = left + reel.timeline.referencePos * w;
    const refCenterY = t2Y + t2H * 0.55;
    const sbImg = this.storyboardImages.get(reel.storyboardPath) || null;

    // Draw Reference Event Marker on Track 2 + vertical guide line
    ctx.save();
    const refColor = reel.referenceIsNow ? '#f8fafc' : '#a78bfa';
    ctx.strokeStyle = reel.referenceIsNow ? 'rgba(248,250,252,0.5)' : 'rgba(167,139,250,0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(refX, t1Y + 4);
    ctx.lineTo(refX, refCenterY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Reference anchor diamond on Track 2
    ctx.fillStyle = refColor;
    ctx.shadowColor = refColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(refX, refCenterY - 8);
    ctx.lineTo(refX + 8, refCenterY);
    ctx.lineTo(refX, refCenterY + 8);
    ctx.lineTo(refX - 8, refCenterY);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Reference label pill
    ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
    const labelText = reel.referenceLabel.toUpperCase();
    const tw = ctx.measureText(labelText).width;
    const pillW = tw + 22;
    const pillH = compact ? 22 : 26;
    let pillX = refX - pillW * 0.5;
    pillX = Math.max(left + 8, Math.min(left + w - pillW - 8, pillX));
    const pillY = refCenterY - pillH * 0.5;

    // Offset pill slightly right or left of diamond so diamond stays visible
    const placeRight = refX + 14 + pillW < left + w - 6;
    const finalPillX = placeRight ? refX + 14 : refX - 14 - pillW;
    this.roundRect(ctx, finalPillX, pillY, pillW, pillH, 6);
    ctx.fillStyle = reel.referenceIsNow ? 'rgba(30, 41, 59, 0.96)' : 'rgba(46, 32, 84, 0.92)';
    ctx.fill();
    ctx.strokeStyle = refColor;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, finalPillX + pillW * 0.5, pillY + pillH * 0.52);
    ctx.restore();

    // Draw Target Action on Track 1
    if (reel.aspect === 'progressive') {
      const rx1 = left + reel.timeline.actionStart * w;
      const rx2 = left + reel.timeline.actionEnd * w;
      const ry = t1Y + (compact ? 22 : 26);
      const rh = Math.max(38, t1H - (compact ? 30 : 38));
      this.drawProgressiveRibbon(ctx, rx1, rx2, ry, rh, reel.actionLabel, this.locked, compact, sbImg);
    } else {
      const cx = left + reel.timeline.checkpointPos * w;
      this.drawPerfectCheckpoint(ctx, cx, refX, t1Y, t1H, refCenterY, reel.actionLabel, this.locked, compact, sbImg);
    }
  }

  private drawProgressiveRibbon(
    ctx: CanvasRenderingContext2D,
    x1: number,
    x2: number,
    y: number,
    h: number,
    label: string,
    locked: boolean,
    compact: boolean,
    sbImg: HTMLImageElement | null
  ): void {
    const rw = Math.max(90, x2 - x1);
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2);
    const mainColor = locked ? '#34d399' : '#22d3ee';
    const fillStart = locked ? 'rgba(16, 185, 129, 0.42)' : 'rgba(6, 182, 212, 0.34)';
    const fillEnd = locked ? 'rgba(52, 211, 153, 0.20)' : 'rgba(56, 189, 248, 0.16)';

    ctx.save();
    // Luminous outer glow
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = locked ? 24 : 14 + pulse * 6;
    this.roundRect(ctx, x1, y, rw, h, 10);
    const grad = ctx.createLinearGradient(x1, y, x2, y);
    grad.addColorStop(0, fillEnd);
    grad.addColorStop(0.5, fillStart);
    grad.addColorStop(1, fillEnd);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = locked ? 2.6 : 2;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Clip inside ribbon for sprocket holes & animated flowing wave
    ctx.save();
    this.roundRect(ctx, x1, y, rw, h, 10);
    ctx.clip();

    // Film sprocket perforations along top & bottom edge
    const sprocketGap = 18;
    const offset = (this.elapsed * (locked ? 48 : 26)) % sprocketGap;
    ctx.fillStyle = locked ? 'rgba(167, 243, 208, 0.45)' : 'rgba(165, 243, 252, 0.35)';
    for (let sx = x1 - sprocketGap + offset; sx < x2 + sprocketGap; sx += sprocketGap) {
      ctx.fillRect(sx, y + 3, 7, 3.5);
      ctx.fillRect(sx, y + h - 6.5, 7, 3.5);
    }

    // Flowing sine wave indicating continuous ongoing motion
    ctx.strokeStyle = locked ? 'rgba(110, 231, 183, 0.7)' : 'rgba(103, 232, 249, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let px = x1; px <= x2; px += 4) {
      const waveY = y + h * 0.5 + Math.sin((px - x1) * 0.045 - this.elapsed * 4.2) * (h * 0.14);
      if (px === x1) ctx.moveTo(px, waveY);
      else ctx.lineTo(px, waveY);
    }
    ctx.stroke();
    ctx.restore();

    // Left & right duration chevrons
    ctx.fillStyle = mainColor;
    ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('◀', x1 + 6, y + h * 0.5);
    ctx.textAlign = 'right';
    ctx.fillText('▶', x2 - 6, y + h * 0.5);

    // Embedded storyboard frame thumbnail + caption inside ribbon
    const maxThumbH = Math.max(24, h - 22);
    const maxThumbW = Math.max(44, rw * 0.42);
    let thumbW = Math.round(maxThumbH * (16 / 9));
    let thumbH = maxThumbH;
    if (thumbW > maxThumbW) {
      thumbW = Math.round(maxThumbW);
      thumbH = Math.max(22, Math.round(thumbW * (9 / 16)));
    }
    const showThumb = sbImg && rw >= 140;

    if (showThumb && sbImg) {
      const tx = x1 + 20;
      const ty = y + (h - thumbH) * 0.5;
      this.drawStoryboardThumb(ctx, sbImg, tx, ty, thumbW, thumbH, mainColor);

      // Action label to the right of thumbnail
      const textX = tx + thumbW + 10;
      const availW = x2 - textX - 18;
      if (availW > 42) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = `700 ${compact ? 11 : 14}px "ChakraPetch", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, textX, y + h * (compact ? 0.38 : 0.37), availW);

        ctx.fillStyle = locked ? '#6ee7b7' : '#67e8f9';
        ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
        ctx.fillText(locked ? 'SYNC LOCKED' : 'ONGOING RIBBON', textX, y + h * (compact ? 0.70 : 0.66), availW);
      }
    } else {
      // Centered label when ribbon is narrower
      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${compact ? 11 : 14}px "ChakraPetch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, (x1 + x2) * 0.5, y + h * 0.38, rw - 32);

      ctx.fillStyle = locked ? '#6ee7b7' : '#67e8f9';
      ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
      ctx.fillText(locked ? 'SYNC LOCKED' : 'ONGOING', (x1 + x2) * 0.5, y + h * 0.68, rw - 32);
    }

    ctx.restore();
  }

  private drawPerfectCheckpoint(
    ctx: CanvasRenderingContext2D,
    cx: number,
    refX: number,
    t1Y: number,
    t1H: number,
    refCenterY: number,
    label: string,
    locked: boolean,
    compact: boolean,
    sbImg: HTMLImageElement | null
  ): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.4);
    const mainColor = locked ? '#34d399' : '#fbbf24';
    const softColor = locked ? 'rgba(52, 211, 153, 0.28)' : 'rgba(251, 191, 36, 0.25)';

    const pinY = t1Y + t1H * 0.66;

    ctx.save();
    // Glowing completion arc connecting checkpoint -> reference anchor ("COMPLETED BEFORE")
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = locked ? 2.5 : 2;
    ctx.setLineDash(locked ? [] : [6, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, pinY);
    const midX = (cx + refX) * 0.5;
    const arcY = Math.min(pinY, refCenterY) - (compact ? 12 : 18);
    ctx.quadraticCurveTo(midX, arcY, refX - 10, pinY + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead pointing into reference line
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(refX - 4, pinY + 8);
    ctx.lineTo(refX - 14, pinY + 3);
    ctx.lineTo(refX - 14, pinY + 13);
    ctx.closePath();
    ctx.fill();

    // Pinned checkpoint diamond beacon
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = locked ? 22 : 12 + pulse * 8;
    ctx.fillStyle = softColor;
    ctx.beginPath();
    ctx.arc(cx, pinY, compact ? 14 : 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mainColor;
    const r = compact ? 8 : 10;
    ctx.beginPath();
    ctx.moveTo(cx, pinY - r);
    ctx.lineTo(cx + r, pinY);
    ctx.lineTo(cx, pinY + r);
    ctx.lineTo(cx - r, pinY);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Storyboard card pinned neatly above/beside the checkpoint
    const cardH = Math.max(36, Math.min(compact ? 42 : 66, t1H * 0.62));
    const thumbH = cardH - 10;
    const thumbW = Math.round(thumbH * (16 / 9));

    ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
    const labelW = ctx.measureText(label).width;
    const subText = locked ? 'SYNC LOCKED' : 'COMPLETED PIN';
    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    const subW = ctx.measureText(subText).width;
    const textColW = Math.max(labelW, subW) + 14;
    const cardW = (sbImg ? thumbW + 14 : 10) + textColW + 8;

    const cardX = Math.max(24, cx - cardW * 0.36);
    const cardY = Math.max(t1Y + 4, pinY - cardH - (compact ? 10 : 14));

    // Stem connecting card to checkpoint diamond
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, pinY - r);
    ctx.lineTo(cx, cardY + cardH);
    ctx.stroke();

    this.roundRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    let textX = cardX + 10;
    if (sbImg) {
      this.drawStoryboardThumb(ctx, sbImg, cardX + 5, cardY + 5, thumbW, thumbH, mainColor);
      textX = cardX + thumbW + 14;
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, textX, cardY + cardH * 0.36);

    ctx.fillStyle = mainColor;
    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillText(subText, textX, cardY + cardH * 0.70);

    // "BEFORE" micro-badge clearly visible below the arc midpoint
    const badgeText = locked ? 'LOCKED ✓' : 'BEFORE ▶';
    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    const bw = ctx.measureText(badgeText).width + 12;
    const bh = compact ? 16 : 19;
    const badgeY = pinY + (compact ? 14 : 18);
    this.roundRect(ctx, midX - bw * 0.5, badgeY - bh * 0.5, bw, bh, 99);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = mainColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, midX, badgeY + 0.5);

    ctx.restore();
  }

  private drawStoryboardThumb(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    borderColor: string
  ): void {
    ctx.save();
    this.roundRect(ctx, x, y, w, h, 5);
    ctx.clip();
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x, y, w, h);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    ctx.save();
    this.roundRect(ctx, x, y, w, h, 5);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayhead(ctx: CanvasRenderingContext2D, x: number, topY: number, bottomY: number, compact: boolean): void {
    const color = this.locked ? '#34d399' : '#f8fafc';
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x, topY + 12);
    ctx.lineTo(x, bottomY);
    ctx.stroke();

    // Scrubber handle pentagon at top
    const hw = compact ? 7 : 9;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - hw, topY);
    ctx.lineTo(x + hw, topY);
    ctx.lineTo(x + hw, topY + 7);
    ctx.lineTo(x, topY + 14);
    ctx.lineTo(x - hw, topY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}
