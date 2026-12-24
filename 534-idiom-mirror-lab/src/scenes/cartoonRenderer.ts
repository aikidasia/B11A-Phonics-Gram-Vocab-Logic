import Phaser from 'phaser';

const INK = 0x2b1b12;

function drawStar(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  color: number,
  alpha = 1,
): void {
  g.fillStyle(color, alpha);
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fillPath();
}

function drawCharacterHead(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  skin: number,
  hair: number,
  expression: 'surprised' | 'happy' | 'sleepy' | 'proud' | 'nervous',
): void {
  // Hair back
  g.fillStyle(hair, 1);
  g.fillCircle(x, y - r * 0.14, r * 1.08);
  // Face
  g.fillStyle(skin, 1);
  g.lineStyle(3, INK, 1);
  g.fillCircle(x, y, r);
  g.strokeCircle(x, y, r);
  // Hair bangs
  g.fillStyle(hair, 1);
  g.fillEllipse(x, y - r * 0.78, r * 1.75, r * 0.68);
  // Cheeks
  g.fillStyle(0xf28b82, 0.45);
  g.fillCircle(x - r * 0.52, y + r * 0.22, r * 0.18);
  g.fillCircle(x + r * 0.52, y + r * 0.22, r * 0.18);

  // Eyes
  g.fillStyle(INK, 1);
  if (expression === 'sleepy') {
    g.lineStyle(3, INK, 1);
    g.beginPath();
    g.moveTo(x - r * 0.42, y - r * 0.05);
    g.lineTo(x - r * 0.15, y - r * 0.05);
    g.moveTo(x + r * 0.15, y - r * 0.05);
    g.lineTo(x + r * 0.42, y - r * 0.05);
    g.strokePath();
  } else {
    const eyeR = expression === 'surprised' ? r * 0.16 : r * 0.12;
    g.fillCircle(x - r * 0.32, y - r * 0.08, eyeR);
    g.fillCircle(x + r * 0.32, y - r * 0.08, eyeR);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(x - r * 0.35, y - r * 0.12, eyeR * 0.42);
    g.fillCircle(x + r * 0.29, y - r * 0.12, eyeR * 0.42);
  }

  // Mouth
  g.lineStyle(3, INK, 1);
  if (expression === 'surprised') {
    g.fillStyle(0x9b2c2c, 1);
    g.fillEllipse(x, y + r * 0.38, r * 0.34, r * 0.42);
    g.strokeEllipse(x, y + r * 0.38, r * 0.34, r * 0.42);
  } else if (expression === 'happy' || expression === 'proud') {
    g.beginPath();
    g.arc(x, y + r * 0.2, r * 0.32, 0.2, Math.PI - 0.2, false);
    g.strokePath();
  } else if (expression === 'nervous') {
    g.beginPath();
    g.moveTo(x - r * 0.28, y + r * 0.36);
    g.lineTo(x - r * 0.1, y + r * 0.28);
    g.lineTo(x + r * 0.1, y + r * 0.38);
    g.lineTo(x + r * 0.28, y + r * 0.3);
    g.strokePath();
  } else {
    g.beginPath();
    g.arc(x, y + r * 0.42, r * 0.18, Math.PI + 0.3, -0.3, false);
    g.strokePath();
  }
}

let activeHalfW = 175;
let activeHalfH = 160;

function drawBackdrop(
  g: Phaser.GameObjects.Graphics,
  topColor: number,
  bottomColor: number,
  floorColor: number,
  floorY = 82,
  halfW = activeHalfW,
  halfH = activeHalfH,
): void {
  g.fillGradientStyle(topColor, topColor, bottomColor, bottomColor, 1);
  g.fillRect(-halfW, -halfH, halfW * 2, halfH * 2);
  g.fillStyle(floorColor, 1);
  g.fillRect(-halfW, floorY, halfW * 2, Math.max(0, halfH - floorY));
  g.lineStyle(3, INK, 0.35);
  g.beginPath();
  g.moveTo(-halfW, floorY);
  g.lineTo(halfW, floorY);
  g.strokePath();
}

/**
 * Draws an animated 2D storybook cartoon inside a normalized canvas
 * centered at (0,0), filling [-halfW..halfW] x [-halfH..halfH].
 */
export function drawIdiomCartoon(
  g: Phaser.GameObjects.Graphics,
  idiomId: string,
  mode: 'literal' | 'figurative',
  t: number,
  halfW = 175,
  halfH = 160,
): void {
  activeHalfW = halfW;
  activeHalfH = halfH;
  g.clear();

  switch (idiomId) {
    case 'spill_the_beans':
      if (mode === 'literal') drawSpillBeansLiteral(g, t);
      else drawSpillBeansFigurative(g, t);
      break;
    case 'break_a_leg':
      if (mode === 'literal') drawBreakLegLiteral(g, t);
      else drawBreakLegFigurative(g, t);
      break;
    case 'piece_of_cake':
      if (mode === 'literal') drawPieceOfCakeLiteral(g, t);
      else drawPieceOfCakeFigurative(g, t);
      break;
    case 'cat_out_of_bag':
      if (mode === 'literal') drawCatOutOfBagLiteral(g, t);
      else drawCatOutOfBagFigurative(g, t);
      break;
    case 'under_the_weather':
      if (mode === 'literal') drawUnderWeatherLiteral(g, t);
      else drawUnderWeatherFigurative(g, t);
      break;
    case 'hit_nail_on_head':
      if (mode === 'literal') drawHitNailLiteral(g, t);
      else drawHitNailFigurative(g, t);
      break;
    case 'actions_louder_words':
      if (mode === 'literal') drawActionsLiteral(g, t);
      else drawActionsFigurative(g, t);
      break;
    case 'count_chickens':
      if (mode === 'literal') drawCountChickensLiteral(g, t);
      else drawCountChickensFigurative(g, t);
      break;
    case 'penny_saved':
      if (mode === 'literal') drawPennySavedLiteral(g, t);
      else drawPennySavedFigurative(g, t);
      break;
    case 'bite_the_bullet':
      if (mode === 'literal') drawBiteBulletLiteral(g, t);
      else drawBiteBulletFigurative(g, t);
      break;
    default:
      drawSpillBeansLiteral(g, t);
      break;
  }
}

/* 1. SPILL THE BEANS */
function drawSpillBeansLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfff3d6, 0xf7d9a8, 0xd89f64, 86);
  // Table edge
  g.fillStyle(0x9e5e32, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-170, 52, 340, 26, 6);
  g.strokeRoundedRect(-170, 52, 340, 26, 6);

  // Surprised character on left
  const bob = Math.sin(t * 5) * 4;
  g.fillStyle(0x2e86ab, 1);
  g.fillRoundedRect(-135, -18 + bob, 56, 72, 18);
  g.strokeRoundedRect(-135, -18 + bob, 56, 72, 18);
  drawCharacterHead(g, -107, -48 + bob, 28, 0xf6c59f, 0x4a2c1d, 'surprised');

  // Tipped giant glass jar
  const wobble = Math.sin(t * 7) * 0.06;
  const jx = -24;
  const jy = 20 + Math.sin(t * 6) * 3;
  g.fillStyle(0xc8eef7, 0.85);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(jx - 38, jy - 34, 84, 62, 16);
  g.strokeRoundedRect(jx - 38, jy - 34, 84, 62, 16);
  // Jar rim
  g.fillStyle(0x9bd7e6, 1);
  g.fillRoundedRect(jx + 36, jy - 26, 16, 46, 6);
  g.strokeRoundedRect(jx + 36, jy - 26, 16, 46, 6);
  // Glass highlight
  g.fillStyle(0xffffff, 0.55);
  g.fillRoundedRect(jx - 26, jy - 24, 48, 10, 5);

  // Tumbling bouncing colorful cartoon beans
  const beanColors = [0xd9534f, 0x5cb85c, 0xf0ad4e, 0x9b59b6, 0xe67e22, 0x2ecc71];
  for (let i = 0; i < 12; i++) {
    const phase = (t * 2.4 + i * 0.27) % 1;
    const bx = 26 + phase * 125 + Math.sin(i * 2.1) * 14;
    const arc = Math.abs(Math.sin(phase * Math.PI * 2.3 + wobble)) * (58 - phase * 24);
    const by = 48 - arc + (i % 3) * 12;
    g.fillStyle(beanColors[i % beanColors.length], 1);
    g.lineStyle(2.5, INK, 1);
    g.fillEllipse(bx, by, 18, 12);
    g.strokeEllipse(bx, by, 18, 12);
    g.fillStyle(0xffffff, 0.65);
    g.fillCircle(bx - 3, by - 2, 2.5);
  }
}

function drawSpillBeansFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xffe8d6, 0xfad2e1, 0xd4a373, 88);
  // Party banner
  g.lineStyle(3, INK, 0.7);
  g.beginPath();
  g.moveTo(-165, -105);
  g.lineTo(0, -82);
  g.lineTo(165, -105);
  g.strokePath();
  const pennantColors = [0xe74c3c, 0xf1c40f, 0x1abc9c, 0x9b59b6, 0x3498db];
  for (let i = 0; i < 5; i++) {
    const px = -120 + i * 60;
    const py = -96 + Math.abs(i - 2) * -4 + 8;
    g.fillStyle(pennantColors[i], 1);
    g.fillTriangle(px - 16, py, px + 16, py, px, py + 28);
  }

  // Two whispering friends on left
  g.fillStyle(0x3b82f6, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-124, 8, 52, 78, 16);
  g.strokeRoundedRect(-124, 8, 52, 78, 16);
  drawCharacterHead(g, -98, -22, 24, 0xf6c59f, 0x3e2723, 'surprised');

  // Birthday cake on table
  g.fillStyle(0xfff8e7, 1);
  g.fillRoundedRect(-28, 34, 62, 46, 8);
  g.strokeRoundedRect(-28, 34, 62, 46, 8);
  g.fillStyle(0xff8fab, 1);
  g.fillRoundedRect(-30, 28, 66, 14, 6);
  // Candles
  for (let c = -1; c <= 1; c++) {
    g.fillStyle(0x4cc9f0, 1);
    g.fillRect(c * 16 - 2, 10, 6, 18);
    const flicker = Math.sin(t * 14 + c) * 2;
    g.fillStyle(0xffbe0b, 1);
    g.fillCircle(c * 16 + 1, 5 + flicker * 0.4, 5);
  }

  // Surprised birthday friend peeking in on right
  const peek = Math.sin(t * 3.5) * 5;
  g.fillStyle(0x10b981, 1);
  g.fillRoundedRect(72 + peek, 6, 54, 80, 16);
  g.strokeRoundedRect(72 + peek, 6, 54, 80, 16);
  drawCharacterHead(g, 99 + peek, -24, 25, 0xd49a6a, 0x1f140e, 'happy');

  // Confetti sparkles
  for (let i = 0; i < 8; i++) {
    const cx = -110 + i * 32;
    const cy = -55 + ((t * 40 + i * 29) % 110);
    drawStar(g, cx, cy, 6, 3, 4, pennantColors[i % pennantColors.length], 0.9);
  }
}

/* 2. BREAK A LEG */
function drawBreakLegLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0x2b193d, 0x4b285c, 0x9c6644, 78);
  // Spotlight cone
  g.fillStyle(0xfff3b0, 0.24);
  g.fillTriangle(0, -150, -110, 95, 110, 95);
  // Red velvet curtains
  g.fillStyle(0xa4161a, 1);
  g.fillRect(-185, -160, 42, 245);
  g.fillRect(143, -160, 42, 245);
  // Stage boards
  g.lineStyle(2, 0x5c3a21, 0.5);
  for (let x = -140; x <= 140; x += 45) {
    g.beginPath();
    g.moveTo(x, 78);
    g.lineTo(x * 1.25, 150);
    g.strokePath();
  }

  // Dramatic actor bowing with oversized white plaster cast + crutch
  const hop = Math.abs(Math.sin(t * 4)) * 7;
  g.fillStyle(0x6c5ce7, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-30, -24 - hop, 60, 68, 16);
  g.strokeRoundedRect(-30, -24 - hop, 60, 68, 16);
  drawCharacterHead(g, 0, -56 - hop, 26, 0xf6c59f, 0x6c3d1e, 'proud');

  // Standing leg
  g.fillStyle(0x2d3436, 1);
  g.fillRoundedRect(-22, 40 - hop, 16, 42, 6);
  g.strokeRoundedRect(-22, 40 - hop, 16, 42, 6);

  // Oversized comical white plaster cast sticking out
  g.fillStyle(0xf8f9fa, 1);
  g.fillRoundedRect(4, 34 - hop, 54, 24, 10);
  g.strokeRoundedRect(4, 34 - hop, 54, 24, 10);
  g.fillStyle(0xf8f9fa, 1);
  g.fillRoundedRect(42, 18 - hop, 22, 38, 9);
  g.strokeRoundedRect(42, 18 - hop, 22, 38, 9);

  // Wooden crutch
  g.lineStyle(6, 0xd4a373, 1);
  g.beginPath();
  g.moveTo(-46, -12 - hop);
  g.lineTo(-56, 82);
  g.strokePath();
  g.fillStyle(0x8d5524, 1);
  g.fillRoundedRect(-62, -18 - hop, 32, 10, 4);

  // Sparkle stars around spotlight
  drawStar(g, -68, -68 + Math.sin(t * 5) * 4, 9, 4, 4, 0xffd166, 0.9);
  drawStar(g, 74, -52 + Math.cos(t * 5) * 4, 8, 3.5, 4, 0xffd166, 0.9);
}

function drawBreakLegFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0x241638, 0x563270, 0xb07d52, 82);
  // Warm golden stage glow on right
  g.fillStyle(0xffd166, 0.28);
  g.fillCircle(95, 10, 110);

  // Cheering friend giving thumbs-up
  const cheer = Math.sin(t * 6) * 5;
  g.fillStyle(0x00b894, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-115, 2 + cheer * 0.4, 52, 78, 16);
  g.strokeRoundedRect(-115, 2 + cheer * 0.4, 52, 78, 16);
  drawCharacterHead(g, -89, -28 + cheer * 0.4, 24, 0xd49a6a, 0x2d1b12, 'happy');
  // Raised thumb
  g.fillStyle(0xd49a6a, 1);
  g.fillCircle(-48, -10 - cheer, 11);
  g.strokeCircle(-48, -10 - cheer, 11);

  // Confident performer stepping onto lit stage
  const stride = Math.sin(t * 4) * 4;
  g.fillStyle(0xe17055, 1);
  g.fillRoundedRect(38, -6 + stride, 56, 84, 16);
  g.strokeRoundedRect(38, -6 + stride, 56, 84, 16);
  drawCharacterHead(g, 66, -38 + stride, 25, 0xf6c59f, 0x3b2314, 'proud');

  // Floating applause stars
  for (let i = 0; i < 5; i++) {
    const sx = -20 + i * 32;
    const sy = -78 + Math.sin(t * 5 + i) * 10;
    drawStar(g, sx, sy, 10, 4.5, 5, 0xffd166, 0.95);
  }
}

/* 3. PIECE OF CAKE */
function drawPieceOfCakeLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xdff6ff, 0xffe5ec, 0xc98a5b, 70);
  // Classroom desk surface
  g.fillStyle(0xd49b6a, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-155, 42, 310, 62, 10);
  g.strokeRoundedRect(-155, 42, 310, 62, 10);

  // Open math notebook under the cake
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(-125, 24, 140, 48, 4);
  g.strokeRoundedRect(-125, 24, 140, 48, 4);
  g.lineStyle(2, 0x6c9bd2, 0.65);
  for (let y = 36; y <= 62; y += 10) {
    g.beginPath();
    g.moveTo(-115, y);
    g.lineTo(-65, y);
    g.strokePath();
  }

  // Giant delicious frosted cake slice bouncing gently on the desk
  const bounce = Math.abs(Math.sin(t * 3.5)) * 8;
  const cy = 20 - bounce;
  // Sponge layers
  g.fillStyle(0xffe082, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-45, cy - 48, 128, 72, 10);
  g.strokeRoundedRect(-45, cy - 48, 128, 72, 10);
  // Jam stripe
  g.fillStyle(0xff5c8a, 1);
  g.fillRect(-43, cy - 16, 124, 12);
  // Creamy top frosting
  g.fillStyle(0xfff0f5, 1);
  g.fillRoundedRect(-50, cy - 60, 138, 22, 10);
  g.strokeRoundedRect(-50, cy - 60, 138, 22, 10);
  // Cherry on top
  g.fillStyle(0xe63946, 1);
  g.fillCircle(20, cy - 72, 14);
  g.strokeCircle(20, cy - 72, 14);
  g.fillStyle(0xffffff, 0.7);
  g.fillCircle(15, cy - 76, 4);

  // Pencil resting on right
  g.fillStyle(0xf9c74f, 1);
  g.fillRoundedRect(95, 56, 44, 10, 3);
  g.strokeRoundedRect(95, 56, 44, 10, 3);
}

function drawPieceOfCakeFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xe3f6f5, 0xfefae0, 0xd4a373, 80);
  // Happy relaxed student at desk
  const sway = Math.sin(t * 3) * 3;
  g.fillStyle(0x4ea8de, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-115, 2 + sway, 62, 76, 18);
  g.strokeRoundedRect(-115, 2 + sway, 62, 76, 18);
  drawCharacterHead(g, -84, -30 + sway, 26, 0xc68642, 0x22150c, 'happy');

  // Floating A+ quiz paper with glowing green checkmarks
  const lift = Math.sin(t * 4) * 5;
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(8, -68 + lift, 118, 132, 10);
  g.strokeRoundedRect(8, -68 + lift, 118, 132, 10);

  // Checkmarks
  g.lineStyle(5, 0x2ecc71, 1);
  for (let i = 0; i < 3; i++) {
    const y = -36 + i * 32 + lift;
    g.beginPath();
    g.moveTo(26, y);
    g.lineTo(36, y + 10);
    g.lineTo(56, y - 10);
    g.strokePath();
    g.lineStyle(3, 0x95a5a6, 0.7);
    g.beginPath();
    g.moveTo(68, y);
    g.lineTo(108, y);
    g.strokePath();
    g.lineStyle(5, 0x2ecc71, 1);
  }

  // Celebratory stars
  drawStar(g, 110, -82 + lift, 12, 5, 5, 0xffbe0b, 0.95);
  drawStar(g, -18, -76 - lift * 0.5, 9, 4, 5, 0x2ecc71, 0.9);
}

/* 4. LET THE CAT OUT OF THE BAG */
function drawCatOutOfBagLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xe8f8f5, 0xfef5e7, 0xcfa574, 86);
  // Canvas satchel bag
  g.fillStyle(0xb97a56, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-72, 4, 144, 86, 20);
  g.strokeRoundedRect(-72, 4, 144, 86, 20);
  // Satchel rim
  g.fillStyle(0x8d5524, 1);
  g.fillEllipse(0, 8, 130, 26);
  g.strokeEllipse(0, 8, 130, 26);

  // Mischievous striped cat springing upward out of the bag!
  const pop = Math.abs(Math.sin(t * 4.2)) * 28;
  const cy = -28 - pop;
  // Cat ears
  g.fillStyle(0xf39c12, 1);
  g.fillTriangle(-32, cy - 16, -12, cy - 48, -2, cy - 18);
  g.strokeTriangle(-32, cy - 16, -12, cy - 48, -2, cy - 18);
  g.fillTriangle(32, cy - 16, 12, cy - 48, 2, cy - 18);
  g.strokeTriangle(32, cy - 16, 12, cy - 48, 2, cy - 18);
  // Cat head + torso
  g.fillRoundedRect(-30, cy - 8, 60, 56, 22);
  g.strokeRoundedRect(-30, cy - 8, 60, 56, 22);
  g.fillCircle(0, cy - 12, 30);
  g.strokeCircle(0, cy - 12, 30);
  // Eyes & cute nose
  g.fillStyle(0x2ecc71, 1);
  g.fillCircle(-11, cy - 16, 6);
  g.fillCircle(11, cy - 16, 6);
  g.fillStyle(INK, 1);
  g.fillCircle(-11, cy - 16, 3);
  g.fillCircle(11, cy - 16, 3);
  g.fillStyle(0xff8fab, 1);
  g.fillTriangle(-5, cy - 6, 5, cy - 6, 0, cy);

  // Flying yarn ball
  const yx = 96 + Math.sin(t * 5) * 14;
  const yy = -36 + Math.cos(t * 5) * 16;
  g.fillStyle(0xe74c3c, 1);
  g.fillCircle(yx, yy, 16);
  g.strokeCircle(yx, yy, 16);
}

function drawCatOutOfBagFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfdf2e9, 0xe8daef, 0xd4a373, 86);
  // Kid blurting out a surprise while holding wrapped gift box
  const bounce = Math.sin(t * 5) * 3;
  g.fillStyle(0x8e44ad, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-120, 6 + bounce, 54, 78, 16);
  g.strokeRoundedRect(-120, 6 + bounce, 54, 78, 16);
  drawCharacterHead(g, -93, -24 + bounce, 24, 0xf6c59f, 0x5c3a21, 'surprised');

  // Wrapped surprise gift box in center
  g.fillStyle(0x1abc9c, 1);
  g.fillRoundedRect(-26, 20, 58, 58, 8);
  g.strokeRoundedRect(-26, 20, 58, 58, 8);
  g.fillStyle(0xf1c40f, 1);
  g.fillRect(-3, 20, 12, 58);
  g.fillRect(-26, 43, 58, 12);

  // Smiling friend hearing the surprise
  g.fillStyle(0xe67e22, 1);
  g.fillRoundedRect(66, 6 - bounce * 0.5, 54, 78, 16);
  g.strokeRoundedRect(66, 6 - bounce * 0.5, 54, 78, 16);
  drawCharacterHead(g, 93, -24 - bounce * 0.5, 24, 0xd49a6a, 0x2c1b12, 'happy');

  // Speech burst bubble with exclamation
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(-44, -92, 92, 42, 16);
  g.strokeRoundedRect(-44, -92, 92, 42, 16);
  drawStar(g, 0, -71, 11, 5, 5, 0xf39c12, 1);
}

/* 5. UNDER THE WEATHER */
function drawUnderWeatherLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xd6eaf8, 0xeaf2f8, 0x95a5a6, 86);
  // Person holding a bright yellow umbrella indoors
  g.fillStyle(0x5dade2, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-28, 16, 56, 70, 16);
  g.strokeRoundedRect(-28, 16, 56, 70, 16);
  drawCharacterHead(g, 0, -14, 24, 0xf6c59f, 0x3b2314, 'sleepy');

  // Yellow umbrella canopy
  g.fillStyle(0xf4d03f, 1);
  g.beginPath();
  g.arc(0, -32, 54, Math.PI, 0, false);
  g.closePath();
  g.fillPath();
  g.strokePath();

  // Personal floating gray raincloud right overhead!
  const drift = Math.sin(t * 2.5) * 8;
  g.fillStyle(0x7f8c8d, 1);
  g.fillCircle(-32 + drift, -92, 24);
  g.fillCircle(0 + drift, -104, 30);
  g.fillCircle(34 + drift, -92, 24);
  g.fillRoundedRect(-46 + drift, -92, 92, 26, 12);

  // Falling cartoon raindrops
  g.fillStyle(0x3498db, 0.9);
  for (let i = 0; i < 6; i++) {
    const rx = -34 + i * 14 + drift * 0.5;
    const ry = -62 + ((t * 110 + i * 24) % 92);
    g.fillEllipse(rx, ry, 6, 12);
  }
}

function drawUnderWeatherFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfff3e2, 0xfdebd0, 0xc39b77, 84);
  // Cozy sofa
  g.fillStyle(0xc0392b, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-125, 2, 250, 82, 18);
  g.strokeRoundedRect(-125, 2, 250, 82, 18);

  // Snuggled kid tucked under warm teal patchwork quilt
  drawCharacterHead(g, -46, -12, 26, 0xd49a6a, 0x1e130c, 'sleepy');
  g.fillStyle(0x1abc9c, 1);
  g.fillRoundedRect(-86, 14, 155, 62, 18);
  g.strokeRoundedRect(-86, 14, 155, 62, 18);

  // Warm steaming mug of tea on side table
  g.fillStyle(0xf9e79f, 1);
  g.fillRoundedRect(88, 30, 34, 34, 6);
  g.strokeRoundedRect(88, 30, 34, 34, 6);
  g.lineStyle(3, 0xffffff, 0.8);
  for (let s = 0; s < 2; s++) {
    const sy = 16 - ((t * 28 + s * 16) % 28);
    g.beginPath();
    g.arc(100 + s * 10, sy, 6, 0.5, Math.PI - 0.5);
    g.strokePath();
  }

  // Floating warm care heart
  const hy = -68 + Math.sin(t * 3.5) * 6;
  g.fillStyle(0xff6b81, 0.9);
  g.fillCircle(-6, hy, 12);
  g.fillCircle(10, hy, 12);
  g.fillTriangle(-17, hy + 4, 21, hy + 4, 2, hy + 24);
}

/* 6. HIT THE NAIL ON THE HEAD */
function drawHitNailLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfef9e7, 0xf9e79f, 0xb9770e, 78);
  // Sturdy wooden plank
  g.fillStyle(0xd39c62, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-145, 52, 290, 44, 8);
  g.strokeRoundedRect(-145, 52, 290, 44, 8);

  // Oversized shiny nail
  const hitPhase = Math.max(0, Math.sin(t * 5));
  const nailSink = hitPhase > 0.85 ? 10 : 0;
  g.fillStyle(0x95a5a6, 1);
  g.fillRect(-10, -18 + nailSink, 20, 72 - nailSink);
  g.strokeRect(-10, -18 + nailSink, 20, 72 - nailSink);
  g.fillStyle(0xbdc3c7, 1);
  g.fillRoundedRect(-30, -30 + nailSink, 60, 14, 6);
  g.strokeRoundedRect(-30, -30 + nailSink, 60, 14, 6);

  // Swinging cartoon wooden mallet
  const swing = Math.sin(t * 5) * 34;
  const mx = 22;
  const my = -68 + swing;
  g.fillStyle(0x8e5a2b, 1);
  g.fillRoundedRect(mx - 48, my - 24, 72, 42, 10);
  g.strokeRoundedRect(mx - 48, my - 24, 72, 42, 10);
  g.fillStyle(0xd4a373, 1);
  g.fillRoundedRect(mx + 20, my - 8, 72, 14, 6);
  g.strokeRoundedRect(mx + 20, my - 8, 72, 14, 6);

  // Comic impact stars when mallet strikes!
  if (hitPhase > 0.72) {
    drawStar(g, -46, -24, 13, 5, 5, 0xffbe0b, 1);
    drawStar(g, 46, -24, 13, 5, 5, 0xff595e, 1);
  }
}

function drawHitNailFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xe8f8f5, 0xd1f2eb, 0xb88b58, 86);
  // Classroom whiteboard
  g.fillStyle(0xffffff, 1);
  g.lineStyle(4, 0x8d5524, 1);
  g.fillRoundedRect(-120, -96, 175, 118, 8);
  g.strokeRoundedRect(-120, -96, 175, 118, 8);

  // Glowing lightbulb eureka!
  const pulse = 1 + Math.sin(t * 6) * 0.12;
  g.fillStyle(0xfff3b0, 0.45);
  g.fillCircle(-32, -40, 36 * pulse);
  g.fillStyle(0xffd166, 1);
  g.lineStyle(3, INK, 1);
  g.fillCircle(-32, -42, 22);
  g.strokeCircle(-32, -42, 22);
  g.fillStyle(0x95a5a6, 1);
  g.fillRoundedRect(-42, -20, 20, 12, 4);

  // Proud student pointing to the exact answer
  g.fillStyle(0x2ecc71, 1);
  g.fillRoundedRect(64, 4, 54, 80, 16);
  g.strokeRoundedRect(64, 4, 54, 80, 16);
  drawCharacterHead(g, 91, -28, 25, 0xf6c59f, 0x3b2314, 'proud');

  drawStar(g, 18, -76, 10, 4, 5, 0xffbe0b, 0.95);
  drawStar(g, -86, -72, 8, 3.5, 5, 0x1abc9c, 0.95);
}

/* 7. ACTIONS SPEAK LOUDER THAN WORDS */
function drawActionsLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfef9e7, 0xeafaf1, 0xc39b77, 84);
  // Tiny shouter with a colossal red megaphone on left
  g.fillStyle(0xe74c3c, 1);
  g.lineStyle(3, INK, 1);
  g.fillTriangle(-98, -2, -24, -44, -24, 38);
  g.strokeTriangle(-98, -2, -24, -44, -24, 38);
  drawCharacterHead(g, -118, -8, 18, 0xf6c59f, 0x3b2314, 'surprised');
  // Sound rings pulsing out
  const ring = (t * 28) % 24;
  g.lineStyle(3, 0xe74c3c, 1 - ring / 24);
  g.beginPath();
  g.arc(-16, -2, 16 + ring, -0.7, 0.7);
  g.strokePath();

  // Quiet helper stacking a tall sturdy wooden tower on right
  const lift = Math.abs(Math.sin(t * 3.5)) * 12;
  g.fillStyle(0x27ae60, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(40, 12, 46, 72, 14);
  g.strokeRoundedRect(40, 12, 46, 72, 14);
  drawCharacterHead(g, 63, -18, 22, 0xd49a6a, 0x24160d, 'happy');

  // Stacked blocks
  const blockCols = [0xf39c12, 0x3498db, 0x9b59b6];
  for (let b = 0; b < 3; b++) {
    g.fillStyle(blockCols[b], 1);
    g.fillRoundedRect(98, 54 - b * 28 - (b === 2 ? lift : 0), 42, 26, 5);
    g.strokeRoundedRect(98, 54 - b * 28 - (b === 2 ? lift : 0), 42, 26, 5);
  }
}

function drawActionsFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xe8f8f5, 0xfef9e7, 0xc99c6e, 86);
  // Two friends cleaning up art room together with broom & sparkles
  const sweep = Math.sin(t * 5) * 10;
  g.fillStyle(0x16a085, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-96, 8, 52, 76, 16);
  g.strokeRoundedRect(-96, 8, 52, 76, 16);
  drawCharacterHead(g, -70, -24, 24, 0xf6c59f, 0x4a2c1d, 'happy');

  // Broom sweeping
  g.lineStyle(5, 0x8d5524, 1);
  g.beginPath();
  g.moveTo(-40, 8);
  g.lineTo(-10 + sweep, 78);
  g.strokePath();
  g.fillStyle(0xf4d03f, 1);
  g.fillTriangle(-24 + sweep, 82, 4 + sweep, 82, -10 + sweep, 62);

  // Grateful coach cheering
  g.fillStyle(0x2980b9, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(54, 4, 54, 80, 16);
  g.strokeRoundedRect(54, 4, 54, 80, 16);
  drawCharacterHead(g, 81, -28, 24, 0xc68642, 0x1e130c, 'proud');

  drawStar(g, 14, -56, 11, 4.5, 5, 0x2ecc71, 0.95);
  drawStar(g, -18, -32, 8, 3.5, 4, 0xffbe0b, 0.9);
}

/* 8. DON'T COUNT YOUR CHICKENS BEFORE THEY HATCH */
function drawCountChickensLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfff8dc, 0xfdebd0, 0x82b366, 82);
  // Cozy woven straw nest
  g.fillStyle(0xd4a373, 1);
  g.lineStyle(3, INK, 1);
  g.fillEllipse(0, 62, 190, 56);
  g.strokeEllipse(0, 62, 190, 56);

  // 3 wobbling speckled unhatched eggs
  for (let i = -1; i <= 1; i++) {
    const wob = Math.sin(t * 5 + i * 1.4) * 4;
    const ex = i * 48 + wob;
    const ey = 34;
    g.fillStyle(0xfffdf5, 1);
    g.fillEllipse(ex, ey, 36, 48);
    g.strokeEllipse(ex, ey, 36, 48);
    g.fillStyle(0xd4a373, 0.7);
    g.fillCircle(ex - 6, ey - 4, 3);
    g.fillCircle(ex + 7, ey + 6, 3.5);
  }

  // Dreamy thought bubble above with imaginary yellow chicks
  const floatY = Math.sin(t * 3) * 5;
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(-12, -16 + floatY * 0.4, 7);
  g.fillCircle(6, -34 + floatY * 0.6, 10);
  g.fillEllipse(18, -82 + floatY, 150, 68);
  g.strokeEllipse(18, -82 + floatY, 150, 68);

  // Two cute little yellow thought-chicks
  for (let c = 0; c < 2; c++) {
    const cx = -10 + c * 52;
    const cy = -82 + floatY;
    g.fillStyle(0xffd166, 1);
    g.fillCircle(cx, cy, 16);
    g.strokeCircle(cx, cy, 16);
    g.fillStyle(0xf39c12, 1);
    g.fillTriangle(cx + 12, cy - 3, cx + 22, cy + 1, cx + 12, cy + 5);
    g.fillStyle(INK, 1);
    g.fillCircle(cx + 5, cy - 4, 2.5);
  }
}

function drawCountChickensFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xd6eaf8, 0xe8f8f5, 0x58b368, 74);
  // Soccer goal net on right
  g.lineStyle(4, 0xffffff, 1);
  g.strokeRect(66, -12, 74, 86);
  // Focused player kicking ball toward goal
  const kick = Math.sin(t * 4) * 8;
  g.fillStyle(0xe67e22, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-114, 0, 50, 74, 15);
  g.strokeRoundedRect(-114, 0, 50, 74, 15);
  drawCharacterHead(g, -89, -30, 23, 0xf6c59f, 0x3b2314, 'proud');

  // Soccer ball bouncing in mid-air before the goal
  const bx = -12 + ((t * 50) % 72);
  const by = 48 - Math.abs(Math.sin(t * 5)) * 34;
  g.fillStyle(0xffffff, 1);
  g.fillCircle(bx, by, 16);
  g.strokeCircle(bx, by, 16);
  g.fillStyle(INK, 1);
  g.fillCircle(bx, by, 5);

  // Focus stars
  drawStar(g, -40 + kick * 0.2, -62, 10, 4.5, 5, 0xffd166, 0.9);
}

/* 9. A PENNY SAVED IS A PENNY EARNED */
function drawPennySavedLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfff0f5, 0xfdebd0, 0xc99c6e, 86);
  // Cheerful pink piggy bank wearing a tiny golden crown
  const hop = Math.abs(Math.sin(t * 3.2)) * 5;
  g.fillStyle(0xff9eb5, 1);
  g.lineStyle(3, INK, 1);
  g.fillEllipse(0, 22 - hop, 142, 98);
  g.strokeEllipse(0, 22 - hop, 142, 98);
  // Snout
  g.fillStyle(0xff7597, 1);
  g.fillEllipse(-72, 22 - hop, 28, 36);
  g.strokeEllipse(-72, 22 - hop, 28, 36);
  // Legs
  g.fillStyle(0xff9eb5, 1);
  g.fillRoundedRect(-44, 58 - hop, 22, 28, 8);
  g.strokeRoundedRect(-44, 58 - hop, 22, 28, 8);
  g.fillRoundedRect(24, 58 - hop, 22, 28, 8);
  g.strokeRoundedRect(24, 58 - hop, 22, 28, 8);
  // Eye
  g.fillStyle(INK, 1);
  g.fillCircle(-36, 4 - hop, 5);
  // Coin slot
  g.fillRoundedRect(-16, -24 - hop, 32, 7, 3);
  // Tiny crown
  g.fillStyle(0xffd166, 1);
  g.fillTriangle(-44, -22 - hop, -36, -42 - hop, -28, -22 - hop);
  g.fillTriangle(-32, -22 - hop, -22, -44 - hop, -14, -22 - hop);

  // Gleaming copper penny arcing cleanly into the slot!
  const p = (t * 1.1) % 1;
  const cx = 84 - p * 84;
  const cy = -92 + Math.pow(p * 1.4 - 0.5, 2) * 110;
  g.fillStyle(0xd97706, 1);
  g.fillCircle(cx, cy, 15);
  g.strokeCircle(cx, cy, 15);
  g.fillStyle(0xfbbf24, 1);
  g.fillCircle(cx, cy, 9);
}

function drawPennySavedFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0x1b263b, 0x415a77, 0x778da9, 84);
  // Twinkling stars in night sky (dreaming of telescope!)
  drawStar(g, -96, -86, 8, 3.5, 4, 0xffd166, 0.8 + Math.sin(t * 4) * 0.2);
  drawStar(g, 88, -78, 10, 4, 4, 0xffd166, 0.8 + Math.cos(t * 3) * 0.2);

  // Glass savings jar filling with golden coins
  g.fillStyle(0xc8eef7, 0.85);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-48, -26, 96, 110, 16);
  g.strokeRoundedRect(-48, -26, 96, 110, 16);
  g.fillStyle(0xd4a373, 1);
  g.fillRoundedRect(-42, -40, 84, 16, 6);
  g.strokeRoundedRect(-42, -40, 84, 16, 6);

  // Coins stacked inside jar
  for (let i = 0; i < 6; i++) {
    g.fillStyle(0xfbbf24, 1);
    g.fillEllipse(-14 + (i % 2) * 28, 66 - Math.floor(i / 2) * 18, 28, 14);
    g.strokeEllipse(-14 + (i % 2) * 28, 66 - Math.floor(i / 2) * 18, 28, 14);
  }

  // Telescope dream icon glowing on right
  g.lineStyle(8, 0xe9c46a, 1);
  g.beginPath();
  g.moveTo(74, 14);
  g.lineTo(132, -26);
  g.strokePath();
  g.lineStyle(4, 0x2b1b12, 1);
  g.beginPath();
  g.moveTo(96, 2);
  g.lineTo(84, 74);
  g.moveTo(96, 2);
  g.lineTo(114, 74);
  g.strokePath();
}

/* 10. BITE THE BULLET */
function drawBiteBulletLiteral(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xede7f6, 0xd1c4e9, 0x9575cd, 86);
  // Comical cartoon knight helmet + nervous face chomping a shiny brass capsule
  const shake = Math.sin(t * 14) * 2.5;
  g.fillStyle(0x78909c, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-42, 4, 84, 82, 18);
  g.strokeRoundedRect(-42, 4, 84, 82, 18);
  drawCharacterHead(g, 0 + shake, -32, 30, 0xf6c59f, 0x4a2c1d, 'nervous');

  // Knight plume on top
  g.fillStyle(0xe74c3c, 1);
  g.fillEllipse(0 + shake, -76, 36, 24);
  g.strokeEllipse(0 + shake, -76, 36, 24);

  // Oversized shiny brass-and-silver cartoon capsule held near mouth
  const bob = Math.sin(t * 5) * 4;
  g.fillStyle(0xd4a017, 1);
  g.fillRoundedRect(-28, -14 + bob, 68, 26, 13);
  g.strokeRoundedRect(-28, -14 + bob, 68, 26, 13);
  g.fillStyle(0xbdc3c7, 1);
  g.fillRoundedRect(14, -14 + bob, 26, 26, 12);
  g.strokeRoundedRect(14, -14 + bob, 26, 26, 12);

  // Cartoon sweat drop
  g.fillStyle(0x4cc9f0, 1);
  g.fillCircle(42, -48 + ((t * 25) % 16), 6);
}

function drawBiteBulletFigurative(g: Phaser.GameObjects.Graphics, t: number): void {
  drawBackdrop(g, 0xfef9e7, 0xe8f8f5, 0xc99c6e, 86);
  // Determined kid bravely conquering a tidy stack of chore boxes with sparkles
  const cheer = Math.sin(t * 4.5) * 4;
  g.fillStyle(0x8e44ad, 1);
  g.lineStyle(3, INK, 1);
  g.fillRoundedRect(-96, 4 - cheer * 0.4, 54, 80, 16);
  g.strokeRoundedRect(-96, 4 - cheer * 0.4, 54, 80, 16);
  drawCharacterHead(g, -69, -28 - cheer * 0.4, 25, 0xd49a6a, 0x2b1b12, 'proud');

  // Neatly stacked colorful storage bins
  g.fillStyle(0x3498db, 1);
  g.fillRoundedRect(24, 34, 86, 48, 8);
  g.strokeRoundedRect(24, 34, 86, 48, 8);
  g.fillStyle(0x2ecc71, 1);
  g.fillRoundedRect(34, -12, 66, 44, 8);
  g.strokeRoundedRect(34, -12, 66, 44, 8);

  // Sparkling clean gleam stars
  drawStar(g, 66, -42 + cheer, 13, 5, 5, 0xffd166, 1);
  drawStar(g, 118, 6 - cheer, 9, 4, 4, 0x1abc9c, 0.95);
  drawStar(g, 12, -16 + cheer * 0.5, 8, 3.5, 4, 0xffd166, 0.9);
}
