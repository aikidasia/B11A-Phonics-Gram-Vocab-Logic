import Phaser from 'phaser';

export interface TrackPose {
  x: number;
  y: number;
  angle: number;
}

export const WORLD_W = 1280;
export const WORLD_H = 720;

export const MAIN_START_X = -160;
export const JUNCTION_X = 465;
export const MAIN_Y = 360;
export const BRANCH_YS = [188, 360, 532] as const;
export const SIGN_X = 975;
export const BRANCH_END_X = 1440;

const CURVE_END_X = 760;

interface SamplePoint {
  x: number;
  y: number;
  dist: number;
  angle: number;
}

export class TrackGeometry {
  private readonly branchSamples: SamplePoint[][] = [];
  private readonly branchLengths: number[] = [];

  constructor() {
    for (let b = 0; b < 3; b++) {
      const pts = this.buildBranchSamples(b);
      this.branchSamples.push(pts);
      this.branchLengths.push(pts[pts.length - 1].dist);
    }
  }

  public getMainLength(): number {
    return JUNCTION_X - MAIN_START_X;
  }

  public getBranchLength(branch: number): number {
    return this.branchLengths[branch] ?? 900;
  }

  private buildBranchSamples(branch: number): SamplePoint[] {
    const targetY = BRANCH_YS[branch];
    const raw: { x: number; y: number }[] = [];

    if (branch === 1) {
      // Straight middle track
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        raw.push({
          x: JUNCTION_X + (BRANCH_END_X - JUNCTION_X) * t,
          y: MAIN_Y,
        });
      }
    } else {
      // Smooth cubic Bezier curve from junction to branch lane, then straight out
      const p0 = { x: JUNCTION_X, y: MAIN_Y };
      const p1 = { x: JUNCTION_X + 135, y: MAIN_Y };
      const p2 = { x: CURVE_END_X - 135, y: targetY };
      const p3 = { x: CURVE_END_X, y: targetY };

      const curveSteps = 44;
      for (let i = 0; i <= curveSteps; i++) {
        const t = i / curveSteps;
        const u = 1 - t;
        const x =
          u * u * u * p0.x +
          3 * u * u * t * p1.x +
          3 * u * t * t * p2.x +
          t * t * t * p3.x;
        const y =
          u * u * u * p0.y +
          3 * u * u * t * p1.y +
          3 * u * t * t * p2.y +
          t * t * t * p3.y;
        raw.push({ x, y });
      }
      const straightSteps = 24;
      for (let i = 1; i <= straightSteps; i++) {
        const t = i / straightSteps;
        raw.push({
          x: CURVE_END_X + (BRANCH_END_X - CURVE_END_X) * t,
          y: targetY,
        });
      }
    }

    const out: SamplePoint[] = [];
    let acc = 0;
    for (let i = 0; i < raw.length; i++) {
      if (i > 0) {
        acc += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
      }
      const prev = raw[Math.max(0, i - 1)];
      const next = raw[Math.min(raw.length - 1, i + 1)];
      const angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      out.push({ x: raw[i].x, y: raw[i].y, dist: acc, angle });
    }
    return out;
  }

  /**
   * Sample position & tangent angle along the full route (incoming main track + chosen branch).
   * `s` is distance in world pixels from MAIN_START_X (s = 0 is MAIN_START_X; s = getMainLength() is JUNCTION_X).
   */
  public sampleRoute(s: number, branch: number): TrackPose {
    const mainLen = this.getMainLength();
    if (s <= mainLen) {
      return {
        x: MAIN_START_X + s,
        y: MAIN_Y,
        angle: 0,
      };
    }

    const branchDist = s - mainLen;
    const pts = this.branchSamples[branch] ?? this.branchSamples[1];
    if (branchDist <= 0) {
      return { x: pts[0].x, y: pts[0].y, angle: pts[0].angle };
    }
    const last = pts[pts.length - 1];
    if (branchDist >= last.dist) {
      const extra = branchDist - last.dist;
      return {
        x: last.x + Math.cos(last.angle) * extra,
        y: last.y + Math.sin(last.angle) * extra,
        angle: last.angle,
      };
    }

    // Binary search for segment
    let lo = 0;
    let hi = pts.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].dist <= branchDist) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const segLen = Math.max(0.0001, b.dist - a.dist);
    const t = (branchDist - a.dist) / segLen;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      angle: Phaser.Math.Angle.RotateTo(a.angle, b.angle, Math.abs(Phaser.Math.Angle.Wrap(b.angle - a.angle)) * t),
    };
  }

  /** Maintenance trolley siding curve (t in [0, 1] from parked spur up to near junction). */
  public sampleMaintenanceSiding(t: number): TrackPose {
    const clamped = Phaser.Math.Clamp(t, 0, 1);
    const x0 = 265;
    const y0 = 595;
    const x1 = 445;
    const y1 = 455;
    const x = x0 + (x1 - x0) * clamped;
    const y = y0 + (y1 - y0) * clamped;
    const angle = Math.atan2(y1 - y0, x1 - x0);
    return { x, y, angle };
  }

  /** Draw static gravel ballast, wooden sleepers, and steel rails for the entire switchyard. */
  public drawStaticTracks(g: Phaser.GameObjects.Graphics): void {
    g.clear();

    const mainPts: SamplePoint[] = [];
    const mainSteps = 26;
    for (let i = 0; i <= mainSteps; i++) {
      const x = MAIN_START_X + ((JUNCTION_X - MAIN_START_X) * i) / mainSteps;
      mainPts.push({ x, y: MAIN_Y, dist: x - MAIN_START_X, angle: 0 });
    }

    // Maintenance siding spur (drawn underneath)
    const sidingPts: SamplePoint[] = [];
    for (let i = 0; i <= 14; i++) {
      const p = this.sampleMaintenanceSiding(i / 14);
      sidingPts.push({ ...p, dist: i * 18 });
    }
    this.drawTrackSegment(g, sidingPts, 0x9b8e7b, 0x6f4a2e, 0x7c838a, 14);

    // Ballast & sleepers for all 3 branches first, then main
    for (let b = 0; b < 3; b++) {
      this.drawBallast(g, this.branchSamples[b], 54);
    }
    this.drawBallast(g, mainPts, 54);

    for (let b = 0; b < 3; b++) {
      this.drawSleepers(g, this.branchSamples[b], 22, 42, 7);
    }
    this.drawSleepers(g, mainPts, 22, 42, 7);

    // Steel rails
    for (let b = 0; b < 3; b++) {
      this.drawRails(g, this.branchSamples[b], 15, 0x4b555f, 0xc7d2dc, 4.5);
    }
    this.drawRails(g, mainPts, 15, 0x4b555f, 0xc7d2dc, 4.5);

    // Brass junction plate underneath the 3-way frog
    g.fillStyle(0x4c3723, 0.92);
    g.fillRoundedRect(JUNCTION_X - 24, MAIN_Y - 34, 62, 68, 10);
    g.lineStyle(3, 0xd8a84e, 1);
    g.strokeRoundedRect(JUNCTION_X - 24, MAIN_Y - 34, 62, 68, 10);

    // Brass rivets on junction plate
    g.fillStyle(0xf5d482, 1);
    const rivets = [
      [JUNCTION_X - 15, MAIN_Y - 25],
      [JUNCTION_X + 29, MAIN_Y - 25],
      [JUNCTION_X - 15, MAIN_Y + 25],
      [JUNCTION_X + 29, MAIN_Y + 25],
    ];
    for (const [rx, ry] of rivets) {
      g.fillCircle(rx, ry, 3);
    }
  }

  /** Draw dynamic brass/gold rail highlight & animated switch tongues for the selected branch. */
  public drawActiveSwitch(
    g: Phaser.GameObjects.Graphics,
    selectedBranch: number | null,
    pulseAlpha: number
  ): void {
    g.clear();
    if (selectedBranch === null || selectedBranch < 0 || selectedBranch > 2) {
      // Draw neutral switch tongues pointing straight
      this.drawSwitchTongues(g, 1, 0x9aa3ab);
      return;
    }

    const pts = this.branchSamples[selectedBranch];
    // Warm golden glow along the chosen track
    g.lineStyle(22, 0xf6c453, 0.22 + pulseAlpha * 0.14);
    g.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    });
    g.strokePath();

    // Gleaming brass active rails
    this.drawRails(g, pts, 15, 0xb87a1c, 0xffe596, 4.5);

    // Switch tongues locked toward the selected branch
    this.drawSwitchTongues(g, selectedBranch, 0xffd56b);
  }

  private drawSwitchTongues(g: Phaser.GameObjects.Graphics, branch: number, color: number): void {
    const target = this.branchSamples[branch][4];
    const angle = Math.atan2(target.y - MAIN_Y, target.x - JUNCTION_X);
    const len = 46;
    const nx = -Math.sin(angle) * 14;
    const ny = Math.cos(angle) * 14;

    g.lineStyle(5, 0x3b2615, 0.9);
    g.lineBetween(JUNCTION_X - 10, MAIN_Y - 15, JUNCTION_X + Math.cos(angle) * len - nx, MAIN_Y + Math.sin(angle) * len - ny);
    g.lineBetween(JUNCTION_X - 10, MAIN_Y + 15, JUNCTION_X + Math.cos(angle) * len + nx, MAIN_Y + Math.sin(angle) * len + ny);

    g.lineStyle(3.2, color, 1);
    g.lineBetween(JUNCTION_X - 10, MAIN_Y - 15, JUNCTION_X + Math.cos(angle) * len - nx, MAIN_Y + Math.sin(angle) * len - ny);
    g.lineBetween(JUNCTION_X - 10, MAIN_Y + 15, JUNCTION_X + Math.cos(angle) * len + nx, MAIN_Y + Math.sin(angle) * len + ny);
  }

  private drawTrackSegment(
    g: Phaser.GameObjects.Graphics,
    pts: SamplePoint[],
    ballastColor: number,
    sleeperColor: number,
    railColor: number,
    railOffset: number
  ): void {
    g.lineStyle(42, ballastColor, 0.72);
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();

    this.drawSleepers(g, pts, 20, 34, 6, sleeperColor);
    this.drawRails(g, pts, railOffset, 0x454c54, railColor, 3.5);
  }

  private drawBallast(g: Phaser.GameObjects.Graphics, pts: SamplePoint[], width: number): void {
    // Soft shadow
    g.lineStyle(width + 8, 0x1b2c15, 0.34);
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y + 4) : g.lineTo(p.x, p.y + 4)));
    g.strokePath();

    // Outer gravel bed
    g.lineStyle(width, 0x9b907d, 0.92);
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();

    // Inner lighter gravel crown
    g.lineStyle(width - 14, 0xb5aa96, 0.75);
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();
  }

  private drawSleepers(
    g: Phaser.GameObjects.Graphics,
    pts: SamplePoint[],
    spacing: number,
    tieLength: number,
    tieThickness: number,
    color = 0x5c3a21
  ): void {
    const total = pts[pts.length - 1].dist;
    const half = tieLength / 2;

    for (let d = 10; d < total; d += spacing) {
      const p = this.sampleList(pts, d);
      const nx = -Math.sin(p.angle) * half;
      const ny = Math.cos(p.angle) * half;

      // Dark wood tie
      g.lineStyle(tieThickness, color, 1);
      g.lineBetween(p.x - nx, p.y - ny, p.x + nx, p.y + ny);

      // Subtle warm top highlight
      g.lineStyle(2, 0x7e5232, 0.75);
      g.lineBetween(p.x - nx * 0.85, p.y - ny * 0.85, p.x + nx * 0.85, p.y + ny * 0.85);
    }
  }

  private drawRails(
    g: Phaser.GameObjects.Graphics,
    pts: SamplePoint[],
    offset: number,
    outerColor: number,
    innerColor: number,
    thickness: number
  ): void {
    for (const side of [-1, 1]) {
      g.lineStyle(thickness + 1.5, outerColor, 1);
      g.beginPath();
      pts.forEach((p, i) => {
        const ox = -Math.sin(p.angle) * offset * side;
        const oy = Math.cos(p.angle) * offset * side;
        if (i === 0) g.moveTo(p.x + ox, p.y + oy);
        else g.lineTo(p.x + ox, p.y + oy);
      });
      g.strokePath();

      g.lineStyle(thickness * 0.55, innerColor, 0.95);
      g.beginPath();
      pts.forEach((p, i) => {
        const ox = -Math.sin(p.angle) * offset * side;
        const oy = Math.cos(p.angle) * offset * side;
        if (i === 0) g.moveTo(p.x + ox, p.y + oy);
        else g.lineTo(p.x + ox, p.y + oy);
      });
      g.strokePath();
    }
  }

  private sampleList(pts: SamplePoint[], dist: number): SamplePoint {
    let lo = 0;
    let hi = pts.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].dist <= dist) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const t = (dist - a.dist) / Math.max(0.0001, b.dist - a.dist);
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      dist,
      angle: a.angle,
    };
  }
}
