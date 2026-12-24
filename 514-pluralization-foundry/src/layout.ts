import { GATES } from './data/words';

export interface GateLayout {
  index: number;
  x: number; // gate machine center X
  y: number; // gate machine center Y
  entryX: number; // chute entry point X
  exitX: number; // plural clone exit X
  btnX: number; // clickable button center X
  btnY: number; // clickable button center Y
  btnW: number;
  btnH: number;
  scale: number;
}

export interface FoundryLayout {
  width: number;
  height: number;
  isCompact: boolean;
  hudTop: number;
  hudHeight: number;
  hudLeftSafe: number;
  beltStartX: number;
  beltEndX: number;
  beltY: number;
  beltHeight: number;
  diverterX: number;
  diverterY: number;
  diverterScale: number;
  crateScale: number;
  crateWidth: number;
  crateHeight: number;
  gates: GateLayout[];
  memoZoneMinX: number;
  memoZoneMaxX: number;
  memoScale: number;
  cannonLeftX: number;
  cannonRightX: number;
  cannonY: number;
  cannonScale: number;
}

export function computeFoundryLayout(width: number, height: number): FoundryLayout {
  const isCompact = height < 480 || width < 760;
  const hudTop = isCompact ? 8 : 14;
  const hudHeight = isCompact ? 42 : 52;
  // Clear top-left host Play menu on compact/phone viewports
  const hudLeftSafe = isCompact ? 64 : 20;

  const playTop = hudTop + hudHeight + (isCompact ? 10 : 18);
  const playBottom = height - (isCompact ? 14 : 24);
  const playH = Math.max(220, playBottom - playTop);
  const centerY = playTop + playH * 0.5;

  const diverterX = Math.round(width * (isCompact ? 0.43 : 0.44));
  const diverterY = Math.round(centerY);

  const beltStartX = 0;
  const beltEndX = diverterX;
  const beltY = diverterY;
  const beltHeight = Math.round(Math.min(isCompact ? 76 : 112, playH * 0.24));

  // Scale crate cleanly to belt height (word_crate.png is 512x256, body is 308x217)
  const crateTargetH = Math.round(beltHeight * 0.92);
  const crateScale = crateTargetH / 217;
  const crateWidth = Math.round(308 * crateScale);
  const crateHeight = Math.round(217 * crateScale);

  const diverterTarget = Math.round(Math.min(beltHeight * 1.15, isCompact ? 82 : 116));
  const diverterScale = diverterTarget / 247;

  // 5 forge gates fanned nicely along the right side
  const gateCount = GATES.length;
  const gateSpacing = playH / gateCount;
  const btnW = Math.round(Math.min(isCompact ? 148 : 196, width * (isCompact ? 0.21 : 0.175)));
  const btnH = Math.round(Math.max(44, Math.min(isCompact ? 50 : 74, gateSpacing - (isCompact ? 6 : 12))));

  const gateMachineX = Math.round(width * (isCompact ? 0.61 : 0.625));
  const btnCenterX = Math.round(
    Math.min(width - btnW * 0.5 - (isCompact ? 12 : 24), gateMachineX + (isCompact ? 96 : 138))
  );
  const gateScale = Math.min(isCompact ? 0.27 : 0.36, (gateSpacing * 0.66) / 220);

  const gates: GateLayout[] = [];
  for (let i = 0; i < gateCount; i++) {
    const gy = Math.round(playTop + gateSpacing * (i + 0.5));
    // Gentle curved arc so outer gates sit slightly left of center gate for sleek fan look
    const norm = (i - (gateCount - 1) / 2) / ((gateCount - 1) / 2); // -1..1
    const arcOffset = Math.round((1 - norm * norm) * (isCompact ? 14 : 26));
    const gx = gateMachineX + arcOffset;
    gates.push({
      index: i,
      x: gx,
      y: gy,
      entryX: gx - Math.round(52 * gateScale),
      exitX: Math.min(width - 28, btnCenterX + btnW * 0.48),
      btnX: btnCenterX,
      btnY: gy,
      btnW,
      btnH,
      scale: gateScale,
    });
  }

  const memoZoneMinX = Math.round(width * 0.09);
  const memoZoneMaxX = Math.round(diverterX - crateWidth * 0.45);
  const memoScale = Math.min(isCompact ? 0.42 : 0.58, (beltHeight * 1.45) / 279);

  const cannonScale = isCompact ? 0.28 : 0.4;
  const cannonLeftX = isCompact ? 34 : 52;
  const cannonRightX = width - (isCompact ? 34 : 52);
  const cannonY = height - (isCompact ? 26 : 42);

  return {
    width,
    height,
    isCompact,
    hudTop,
    hudHeight,
    hudLeftSafe,
    beltStartX,
    beltEndX,
    beltY,
    beltHeight,
    diverterX,
    diverterY,
    diverterScale,
    crateScale,
    crateWidth,
    crateHeight,
    gates,
    memoZoneMinX,
    memoZoneMaxX,
    memoScale,
    cannonLeftX,
    cannonRightX,
    cannonY,
    cannonScale,
  };
}
