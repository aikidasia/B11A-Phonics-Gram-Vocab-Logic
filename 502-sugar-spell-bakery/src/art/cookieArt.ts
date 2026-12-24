import Phaser from 'phaser';
import { CVC_WORDS } from '../data/cvcWords';

const TEX_SIZE = 256;
const CX = 128;
const CY = 128;
const OUTLINE = '#5c3424';

/**
 * Generates crisp, storybook-styled 256×256 frosted sugar-cookie illustrations
 * for every CVC word in our dictionary and caches them in Phaser's TextureManager.
 * Also generates soft particle textures (flour puff, golden star, sparkle dot).
 */
export function ensureBakeryTextures(scene: Phaser.Scene): void {
  ensureParticleTextures(scene);
  for (const entry of CVC_WORDS) {
    const key = getCookieTextureKey(entry.word);
    if (!scene.textures.exists(key)) {
      createCookieTexture(scene, key, entry.word, false);
    }
  }
  if (!scene.textures.exists('cookie_golden_ring')) {
    createGoldenRingTexture(scene);
  }
}

export function getCookieTextureKey(word: string): string {
  return `cookie_${word.toLowerCase()}`;
}

function ensureParticleTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('fx_flour')) {
    const ct = scene.textures.createCanvas('fx_flour', 64, 64);
    if (ct) {
      const ctx = ct.getContext();
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255, 252, 245, 0.96)');
      grad.addColorStop(0.55, 'rgba(255, 246, 232, 0.72)');
      grad.addColorStop(1, 'rgba(255, 244, 226, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 30, 0, Math.PI * 2);
      ctx.fill();
      ct.refresh();
    }
  }

  if (!scene.textures.exists('fx_star')) {
    const ct = scene.textures.createCanvas('fx_star', 64, 64);
    if (ct) {
      const ctx = ct.getContext();
      ctx.translate(32, 32);
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#d48b24';
      ctx.lineWidth = 3;
      drawStarPath(ctx, 0, 0, 5, 24, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9d6';
      drawStarPath(ctx, 0, 0, 5, 12, 5);
      ctx.fill();
      ct.refresh();
    }
  }

  if (!scene.textures.exists('fx_sparkle')) {
    const ct = scene.textures.createCanvas('fx_sparkle', 32, 32);
    if (ct) {
      const ctx = ct.getContext();
      ctx.translate(16, 16);
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(2, -2, 14, 0);
      ctx.quadraticCurveTo(2, 2, 0, 14);
      ctx.quadraticCurveTo(-2, 2, -14, 0);
      ctx.quadraticCurveTo(-2, -2, 0, -14);
      ctx.closePath();
      ctx.fill();
      ct.refresh();
    }
  }
}

function createGoldenRingTexture(scene: Phaser.Scene): void {
  const ct = scene.textures.createCanvas('cookie_golden_ring', 256, 256);
  if (!ct) return;
  const ctx = ct.getContext();
  const grad = ctx.createRadialGradient(128, 128, 60, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255, 232, 122, 0)');
  grad.addColorStop(0.55, 'rgba(255, 214, 82, 0.55)');
  grad.addColorStop(0.85, 'rgba(255, 190, 48, 0.35)');
  grad.addColorStop(1, 'rgba(255, 190, 48, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  ct.refresh();
}

function createCookieTexture(
  scene: Phaser.Scene,
  key: string,
  word: string,
  golden: boolean
): void {
  const ct = scene.textures.createCanvas(key, TEX_SIZE, TEX_SIZE);
  if (!ct) return;
  const ctx = ct.getContext();
  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Warm scalloped sugar-cookie biscuit base
  drawCookieBase(ctx, golden);

  // 2. Bespoke frosted icing artwork for this CVC word
  ctx.save();
  drawWordIllustration(ctx, word);
  ctx.restore();

  ct.refresh();
}

function drawCookieBase(ctx: CanvasRenderingContext2D, golden: boolean): void {
  // Soft drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(92, 52, 36, 0.16)';
  ctx.beginPath();
  ctx.arc(CX, CY + 8, 102, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scalloped cookie edge
  const scallops = 16;
  const outerR = 102;
  const innerR = 94;
  ctx.beginPath();
  for (let i = 0; i < scallops; i++) {
    const a1 = (i / scallops) * Math.PI * 2;
    const aMid = ((i + 0.5) / scallops) * Math.PI * 2;
    const a2 = ((i + 1) / scallops) * Math.PI * 2;
    const x1 = CX + Math.cos(a1) * innerR;
    const y1 = CY + Math.sin(a1) * innerR;
    const xm = CX + Math.cos(aMid) * (outerR + 4);
    const ym = CY + Math.sin(aMid) * (outerR + 4);
    const x2 = CX + Math.cos(a2) * innerR;
    const y2 = CY + Math.sin(a2) * innerR;
    if (i === 0) ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(xm, ym, x2, y2);
  }
  ctx.closePath();

  const biscuitGrad = ctx.createRadialGradient(CX - 22, CY - 26, 15, CX, CY, 106);
  if (golden) {
    biscuitGrad.addColorStop(0, '#ffe89a');
    biscuitGrad.addColorStop(0.7, '#f2b84b');
    biscuitGrad.addColorStop(1, '#cf8824');
  } else {
    biscuitGrad.addColorStop(0, '#f4d09b');
    biscuitGrad.addColorStop(0.75, '#dda566');
    biscuitGrad.addColorStop(1, '#bc7d42');
  }
  ctx.fillStyle = biscuitGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Cream royal icing center disc
  ctx.beginPath();
  ctx.arc(CX, CY, 83, 0, Math.PI * 2);
  const icingGrad = ctx.createRadialGradient(CX - 18, CY - 22, 8, CX, CY, 85);
  icingGrad.addColorStop(0, '#fffdf9');
  icingGrad.addColorStop(1, '#fff3e2');
  ctx.fillStyle = icingGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 175, 134, 0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
): void {
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  ctx.beginPath();
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawCuteEyes(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  r = 5.5
): void {
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(x1, y, r, 0, Math.PI * 2);
  ctx.arc(x2, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x1 - r * 0.3, y - r * 0.35, r * 0.38, 0, Math.PI * 2);
  ctx.arc(x2 - r * 0.3, y - r * 0.35, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlush(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number, r = 9): void {
  ctx.fillStyle = 'rgba(255, 148, 166, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x1, y, r, r * 0.65, 0, 0, Math.PI * 2);
  ctx.ellipse(x2, y, r, r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawWordIllustration(ctx: CanvasRenderingContext2D, word: string): void {
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;

  switch (word) {
    case 'cat':
    case 'pet': {
      // Adorable orange tabby cat face
      // Ears
      ctx.fillStyle = word === 'cat' ? '#f7b267' : '#d8b498';
      ctx.beginPath();
      ctx.moveTo(80, 108);
      ctx.lineTo(74, 62);
      ctx.lineTo(112, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(176, 108);
      ctx.lineTo(182, 62);
      ctx.lineTo(144, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pink inner ears
      ctx.fillStyle = '#ffb5c5';
      ctx.beginPath();
      ctx.moveTo(85, 98);
      ctx.lineTo(81, 74);
      ctx.lineTo(102, 88);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(171, 98);
      ctx.lineTo(175, 74);
      ctx.lineTo(154, 88);
      ctx.closePath();
      ctx.fill();
      // Head
      ctx.fillStyle = word === 'cat' ? '#f7b267' : '#d8b498';
      ctx.beginPath();
      ctx.ellipse(CX, 134, 54, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Forehead stripes
      ctx.strokeStyle = '#c97b36';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(CX, 91);
      ctx.lineTo(CX, 105);
      ctx.moveTo(CX - 14, 93);
      ctx.lineTo(CX - 10, 105);
      ctx.moveTo(CX + 14, 93);
      ctx.lineTo(CX + 10, 105);
      ctx.stroke();
      // Face
      drawCuteEyes(ctx, 106, 150, 128, 6);
      drawBlush(ctx, 92, 164, 142, 9);
      // Nose + mouth
      ctx.fillStyle = '#ff7b9c';
      ctx.beginPath();
      ctx.moveTo(CX - 6, 137);
      ctx.lineTo(CX + 6, 137);
      ctx.lineTo(CX, 144);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX - 7, 147, 7, 0, Math.PI * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX + 7, 147, 7, Math.PI * 0.1, Math.PI);
      ctx.stroke();
      // Whiskers
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64, 134); ctx.lineTo(88, 137);
      ctx.moveTo(66, 148); ctx.lineTo(88, 145);
      ctx.moveTo(192, 134); ctx.lineTo(168, 137);
      ctx.moveTo(190, 148); ctx.lineTo(168, 145);
      ctx.stroke();
      break;
    }

    case 'hat': {
      // Cute pastel sun/party hat with ribbon & flower
      // Brim
      ctx.fillStyle = '#f8d27d';
      ctx.beginPath();
      ctx.ellipse(CX, 156, 70, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crown
      ctx.fillStyle = '#fae09e';
      ctx.beginPath();
      ctx.moveTo(84, 150);
      ctx.quadraticCurveTo(86, 82, CX, 82);
      ctx.quadraticCurveTo(170, 82, 172, 150);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ribbon band
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.ellipse(CX, 146, 44, 11, 0, 0, Math.PI);
      ctx.lineTo(172, 132);
      ctx.ellipse(CX, 132, 44, 10, 0, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Little mint bow
      ctx.fillStyle = '#8ce0c5';
      ctx.beginPath();
      ctx.arc(154, 138, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bat': {
      // Cute friendly purple bat with scalloped wings
      ctx.fillStyle = '#9c89d9';
      // Left wing
      ctx.beginPath();
      ctx.moveTo(106, 128);
      ctx.quadraticCurveTo(68, 86, 56, 118);
      ctx.quadraticCurveTo(72, 128, 66, 146);
      ctx.quadraticCurveTo(84, 138, 94, 152);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(150, 128);
      ctx.quadraticCurveTo(188, 86, 200, 118);
      ctx.quadraticCurveTo(184, 128, 190, 146);
      ctx.quadraticCurveTo(172, 138, 162, 152);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ears
      ctx.fillStyle = '#7e6bc4';
      ctx.beginPath();
      ctx.moveTo(104, 104); ctx.lineTo(96, 72); ctx.lineTo(120, 94); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(152, 104); ctx.lineTo(160, 72); ctx.lineTo(136, 94); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Body
      ctx.beginPath();
      ctx.ellipse(CX, 132, 32, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 115, 141, 124, 5.5);
      drawBlush(ctx, 104, 152, 136, 7);
      // Tiny cute smile
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(CX, 138, 8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'mat':
    case 'rug': {
      // Cozy woven welcome mat / pastel rug with fringe
      const mainCol = word === 'mat' ? '#e6a66c' : '#8fd3c8';
      const stripeCol = word === 'mat' ? '#ff99a8' : '#ffd275';
      // Fringe
      ctx.strokeStyle = '#c58b55';
      ctx.lineWidth = 4;
      for (let y = 96; y <= 160; y += 12) {
        ctx.beginPath();
        ctx.moveTo(56, y); ctx.lineTo(72, y);
        ctx.moveTo(184, y); ctx.lineTo(200, y);
        ctx.stroke();
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = mainCol;
      roundRectPath(ctx, 68, 88, 120, 80, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = stripeCol;
      ctx.fillRect(82, 102, 92, 14);
      ctx.fillRect(82, 140, 92, 14);
      ctx.fillStyle = '#fff9ee';
      drawStarPath(ctx, CX, 128, 5, 13, 6);
      ctx.fill();
      break;
    }

    case 'rat': {
      // Cute cozy gray-lavender mouse/rat with big round ears
      ctx.fillStyle = '#b9b4c7';
      ctx.beginPath();
      ctx.arc(88, 92, 24, 0, Math.PI * 2);
      ctx.arc(168, 92, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffc0d0';
      ctx.beginPath();
      ctx.arc(88, 92, 14, 0, Math.PI * 2);
      ctx.arc(168, 92, 14, 0, Math.PI * 2);
      ctx.fill();
      // Face
      ctx.fillStyle = '#c8c3d6';
      ctx.beginPath();
      ctx.ellipse(CX, 138, 46, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 110, 146, 130, 5.5);
      drawBlush(ctx, 96, 160, 144, 8);
      ctx.fillStyle = '#ff7fa3';
      ctx.beginPath();
      ctx.ellipse(CX, 146, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'map': {
      // Folded treasure map with dotted trail and red X
      ctx.fillStyle = '#f9e6b8';
      ctx.beginPath();
      ctx.moveTo(68, 86);
      ctx.lineTo(108, 78);
      ctx.lineTo(148, 88);
      ctx.lineTo(188, 80);
      ctx.lineTo(188, 168);
      ctx.lineTo(148, 176);
      ctx.lineTo(108, 166);
      ctx.lineTo(68, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Fold creases
      ctx.strokeStyle = 'rgba(130, 92, 54, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(108, 78); ctx.lineTo(108, 166);
      ctx.moveTo(148, 88); ctx.lineTo(148, 176);
      ctx.stroke();
      // Dotted trail
      ctx.strokeStyle = '#6c9a8b';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(84, 150);
      ctx.quadraticCurveTo(118, 118, 156, 126);
      ctx.stroke();
      ctx.setLineDash([]);
      // Red X
      ctx.strokeStyle = '#e55b5b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(152, 114); ctx.lineTo(174, 136);
      ctx.moveTo(174, 114); ctx.lineTo(152, 136);
      ctx.stroke();
      break;
    }

    case 'cap': {
      // Pastel baseball cap
      ctx.fillStyle = '#69b4e8';
      ctx.beginPath();
      ctx.arc(118, 144, 48, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Brim
      ctx.fillStyle = '#ff928b';
      ctx.beginPath();
      ctx.moveTo(146, 144);
      ctx.quadraticCurveTo(194, 142, 196, 156);
      ctx.quadraticCurveTo(174, 164, 134, 156);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Button on top
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(118, 94, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'tap': {
      // Water faucet tap with sparkling blue droplet
      ctx.fillStyle = '#b9c6d4';
      roundRectPath(ctx, 74, 102, 82, 24, 10);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 138, 102, 26, 42, 10);
      ctx.fill();
      ctx.stroke();
      // Handle
      ctx.fillStyle = '#ff8fab';
      roundRectPath(ctx, 88, 76, 52, 14, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b9c6d4';
      ctx.fillRect(108, 90, 12, 12);
      ctx.strokeRect(108, 90, 12, 12);
      // Water drop
      ctx.fillStyle = '#69c8f5';
      ctx.beginPath();
      ctx.moveTo(151, 150);
      ctx.quadraticCurveTo(167, 174, 151, 184);
      ctx.quadraticCurveTo(135, 174, 151, 150);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'van':
    case 'bus':
    case 'cab': {
      const bodyCol = word === 'van' ? '#95d9c3' : word === 'bus' ? '#ffd15c' : '#ffdf6b';
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, 62, 98, 132, 60, 16);
      ctx.fill();
      ctx.stroke();
      // Windows
      ctx.fillStyle = '#d7f2ff';
      roundRectPath(ctx, 74, 108, 32, 24, 6); ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 114, 108, 32, 24, 6); ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 154, 108, 28, 24, 6); ctx.fill(); ctx.stroke();
      // Taxi top sign for cab
      if (word === 'cab') {
        ctx.fillStyle = '#ffffff';
        roundRectPath(ctx, 110, 82, 36, 16, 5);
        ctx.fill();
        ctx.stroke();
      }
      // Wheels
      ctx.fillStyle = '#5c4b47';
      ctx.beginPath();
      ctx.arc(92, 162, 16, 0, Math.PI * 2);
      ctx.arc(164, 162, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5e4';
      ctx.beginPath();
      ctx.arc(92, 162, 7, 0, Math.PI * 2);
      ctx.arc(164, 162, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pan': {
      // Frying pan with cute sunny-side-up egg
      ctx.fillStyle = '#6c7585';
      roundRectPath(ctx, 146, 118, 48, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(112, 128, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4e5663';
      ctx.beginPath();
      ctx.arc(112, 128, 36, 0, Math.PI * 2);
      ctx.fill();
      // Egg white & yolk
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.ellipse(110, 128, 24, 20, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffbe3d';
      ctx.beginPath();
      ctx.arc(114, 126, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'can': {
      // Shiny tin soup/peach can with label
      ctx.fillStyle = '#c9d4de';
      roundRectPath(ctx, 88, 82, 80, 96, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8f7a';
      ctx.fillRect(88, 108, 80, 44);
      ctx.strokeRect(88, 108, 80, 44);
      ctx.fillStyle = '#ffe588';
      ctx.beginPath();
      ctx.arc(CX, 130, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5edf4';
      ctx.beginPath();
      ctx.ellipse(CX, 84, 40, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'fan': {
      // Cute pastel hand/desk fan
      ctx.fillStyle = '#8ad8c4';
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(CX, 116);
        ctx.rotate((i * Math.PI) / 2 + 0.4);
        ctx.beginPath();
        ctx.ellipse(0, -24, 14, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#ffdf78';
      ctx.beginPath();
      ctx.arc(CX, 116, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stand
      ctx.fillStyle = '#ffb3c1';
      roundRectPath(ctx, 118, 152, 20, 22, 6); ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 94, 170, 68, 14, 7); ctx.fill(); ctx.stroke();
      break;
    }

    case 'jam': {
      // Berry jam jar with gingham lid
      ctx.fillStyle = '#d94d78';
      roundRectPath(ctx, 86, 98, 84, 80, 18);
      ctx.fill();
      ctx.stroke();
      // Label
      ctx.fillStyle = '#fff7e8';
      roundRectPath(ctx, 100, 122, 56, 36, 8);
      ctx.fill();
      ctx.stroke();
      // Berry icon
      ctx.fillStyle = '#ff5e84';
      ctx.beginPath();
      ctx.arc(CX, 142, 11, 0, Math.PI * 2);
      ctx.fill();
      // Lid
      ctx.fillStyle = '#ff9eb5';
      roundRectPath(ctx, 80, 78, 96, 24, 10);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'ham': {
      // Cute cartoon glazed ham slice
      ctx.fillStyle = '#f28482';
      ctx.beginPath();
      ctx.ellipse(CX, 130, 56, 42, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb5a7';
      ctx.beginPath();
      ctx.ellipse(CX, 130, 44, 30, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.ellipse(116, 128, 14, 10, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bag': {
      // Cute pastel shopping/gift bag
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(CX, 98, 22, Math.PI, 0);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.fillStyle = '#f7a8b8';
      roundRectPath(ctx, 82, 98, 92, 80, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe588';
      drawStarPath(ctx, CX, 138, 5, 18, 8);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'tag': {
      // Gift tag with string
      ctx.fillStyle = '#a3e4d7';
      ctx.beginPath();
      ctx.moveTo(86, 98);
      ctx.lineTo(128, 72);
      ctx.lineTo(170, 98);
      ctx.lineTo(170, 178);
      ctx.lineTo(86, 178);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff8ee';
      ctx.beginPath();
      ctx.arc(CX, 96, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8fab';
      drawStarPath(ctx, CX, 140, 5, 18, 8);
      ctx.fill();
      break;
    }

    case 'bed':
    case 'cot': {
      // Cozy pastel bed with pillow & quilt
      ctx.fillStyle = '#c88d5c';
      roundRectPath(ctx, 64, 92, 16, 82, 6); ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 176, 114, 16, 60, 6); ctx.fill(); ctx.stroke();
      // Mattress
      ctx.fillStyle = '#fff9f0';
      roundRectPath(ctx, 78, 122, 100, 34, 8); ctx.fill(); ctx.stroke();
      // Pillow
      ctx.fillStyle = '#ffe8a3';
      roundRectPath(ctx, 82, 106, 36, 20, 9); ctx.fill(); ctx.stroke();
      // Blanket
      ctx.fillStyle = word === 'bed' ? '#ff9eb5' : '#95d9c3';
      roundRectPath(ctx, 108, 118, 70, 38, 10); ctx.fill(); ctx.stroke();
      break;
    }

    case 'red': {
      // Glossy red strawberry / red paint splat heart
      ctx.fillStyle = '#f25757';
      ctx.beginPath();
      ctx.moveTo(CX, 176);
      ctx.bezierCurveTo(64, 144, 68, 86, 104, 86);
      ctx.bezierCurveTo(118, 86, CX, 102, CX, 102);
      ctx.bezierCurveTo(CX, 102, 138, 86, 152, 86);
      ctx.bezierCurveTo(188, 86, 192, 144, CX, 176);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(104, 112, 10, 16, -0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'web': {
      // Cute cozy spiderweb
      ctx.strokeStyle = '#7c8b9c';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.lineTo(CX + Math.cos(a) * 62, CY + Math.sin(a) * 62);
        ctx.stroke();
      }
      for (const r of [22, 40, 56]) {
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (i * Math.PI) / 4;
          const x = CX + Math.cos(a) * r;
          const y = CY + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'pen': {
      // Diagonal pastel fountain/click pen
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(-0.7);
      ctx.fillStyle = '#74c0fc';
      roundRectPath(ctx, -56, -14, 90, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.moveTo(34, -14);
      ctx.lineTo(66, 0);
      ctx.lineTo(34, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.moveTo(54, -5);
      ctx.lineTo(66, 0);
      ctx.lineTo(54, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'hen': {
      // Plump cozy farm hen
      ctx.fillStyle = '#f28482';
      ctx.beginPath();
      ctx.arc(118, 80, 10, 0, Math.PI * 2);
      ctx.arc(132, 78, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.ellipse(CX, 134, 48, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing
      ctx.fillStyle = '#f6d899';
      ctx.beginPath();
      ctx.ellipse(144, 142, 24, 16, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Beak
      ctx.fillStyle = '#ffaa3b';
      ctx.beginPath();
      ctx.moveTo(86, 122);
      ctx.lineTo(68, 130);
      ctx.lineTo(86, 138);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 102, 102, 118, 5.5);
      break;
    }

    case 'ten':
    case 'six': {
      // Big bubbly frosted number cookie!
      ctx.font = '900 84px "Lilita One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = word === 'ten' ? '#6ec5b8' : '#ff8fab';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 8;
      const numStr = word === 'ten' ? '10' : '6';
      ctx.strokeText(numStr, CX, CY + 6);
      ctx.fillText(numStr, CX, CY + 6);
      break;
    }

    case 'net': {
      // Butterfly net
      ctx.strokeStyle = '#b97a45';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(76, 178);
      ctx.lineTo(132, 124);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = 'rgba(184, 234, 219, 0.85)';
      ctx.beginPath();
      ctx.ellipse(148, 106, 36, 26, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'jet': {
      // Cute pastel jet plane
      ctx.fillStyle = '#8ecae6';
      ctx.beginPath();
      ctx.ellipse(CX, 128, 56, 20, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wings
      ctx.fillStyle = '#ff99a8';
      ctx.beginPath();
      ctx.moveTo(116, 120);
      ctx.lineTo(100, 78);
      ctx.lineTo(136, 110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(122, 140);
      ctx.lineTo(148, 176);
      ctx.lineTo(146, 130);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Window
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(154, 118, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'gem': {
      // Sparkling pastel diamond gem
      ctx.fillStyle = '#80e5ff';
      ctx.beginPath();
      ctx.moveTo(92, 92);
      ctx.lineTo(164, 92);
      ctx.lineTo(186, 120);
      ctx.lineTo(CX, 178);
      ctx.lineTo(70, 120);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c5f4ff';
      ctx.beginPath();
      ctx.moveTo(108, 92);
      ctx.lineTo(148, 92);
      ctx.lineTo(154, 120);
      ctx.lineTo(102, 120);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'pig':
    case 'hog': {
      // Adorable pink pig face
      const col = word === 'pig' ? '#ffb3c6' : '#d99982';
      // Ears
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(86, 94, 18, 22, -0.4, 0, Math.PI * 2);
      ctx.ellipse(170, 94, 18, 22, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.beginPath();
      ctx.arc(CX, 134, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 108, 148, 120, 6);
      // Snout
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.ellipse(CX, 146, 24, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.ellipse(120, 146, 4, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(136, 146, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'wig': {
      // Fluffy curly pastel lavender wig
      ctx.fillStyle = '#c89ef5';
      const puffs = [
        [CX, 98, 30], [96, 108, 26], [160, 108, 26],
        [84, 136, 24], [172, 136, 24], [90, 160, 20], [166, 160, 20],
      ];
      for (const [x, y, r] of puffs) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Center face cutout silhouette
      ctx.fillStyle = '#fff3e2';
      ctx.beginPath();
      ctx.ellipse(CX, 142, 26, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pin': {
      // Cute sewing pin with red round head
      ctx.strokeStyle = '#9eaab8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(86, 174);
      ctx.lineTo(154, 106);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = '#ff6b7a';
      ctx.beginPath();
      ctx.arc(158, 100, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(151, 93, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'fin': {
      // Playful ocean shark/dolphin fin on waves
      ctx.fillStyle = '#6ec6e6';
      ctx.beginPath();
      ctx.moveTo(86, 152);
      ctx.quadraticCurveTo(106, 78, 164, 86);
      ctx.quadraticCurveTo(146, 126, 166, 152);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#4ea8de';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(70, 156);
      ctx.quadraticCurveTo(98, 142, 128, 156);
      ctx.quadraticCurveTo(158, 170, 186, 156);
      ctx.stroke();
      break;
    }

    case 'bin': {
      // Cute mint storage bin
      ctx.fillStyle = '#8ee3c8';
      ctx.beginPath();
      ctx.moveTo(84, 96);
      ctx.lineTo(172, 96);
      ctx.lineTo(162, 174);
      ctx.lineTo(94, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#66c7aa';
      roundRectPath(ctx, 76, 84, 104, 16, 8);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'lid': {
      // Pot lid with round knob
      ctx.fillStyle = '#ff9eb5';
      ctx.beginPath();
      ctx.arc(CX, 98, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b9c6d4';
      ctx.beginPath();
      ctx.ellipse(CX, 144, 64, 24, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 60, 140, 136, 14, 7);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bib': {
      // Cute baby bib with heart
      ctx.fillStyle = '#a8e6cf';
      ctx.beginPath();
      ctx.arc(CX, 134, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3e2';
      ctx.beginPath();
      ctx.arc(CX, 96, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8fab';
      drawStarPath(ctx, CX, 144, 5, 16, 7);
      ctx.fill();
      break;
    }

    case 'dog':
    case 'pup': {
      // Adorable floppy-eared puppy/dog
      const fur = word === 'dog' ? '#d49a6a' : '#f2c68f';
      const ear = word === 'dog' ? '#8c5838' : '#b87a48';
      // Floppy ears
      ctx.fillStyle = ear;
      ctx.beginPath();
      ctx.ellipse(78, 132, 18, 36, 0.25, 0, Math.PI * 2);
      ctx.ellipse(178, 132, 18, 36, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.ellipse(CX, 130, 48, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 108, 148, 122, 6);
      drawBlush(ctx, 94, 162, 138, 8);
      // Nose & happy tongue
      ctx.fillStyle = '#ff7b9c';
      ctx.beginPath();
      ctx.ellipse(CX, 158, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.ellipse(CX, 138, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'log': {
      // Cozy wooden log with rings & little sprout
      ctx.fillStyle = '#a46c43';
      roundRectPath(ctx, 68, 108, 120, 54, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0cfa0';
      ctx.beginPath();
      ctx.ellipse(166, 135, 18, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#c48d56';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(166, 135, 9, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Little green leaf
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = '#7bc96f';
      ctx.beginPath();
      ctx.ellipse(106, 94, 16, 9, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'pot': {
      // Cozy cooking pot with steam
      ctx.fillStyle = '#ff8fab';
      roundRectPath(ctx, 82, 104, 92, 66, 16);
      ctx.fill();
      ctx.stroke();
      // Handles
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(78, 122, 12, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(178, 122, 12, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      // Lid
      ctx.lineWidth = 4;
      ctx.fillStyle = '#ffb3c6';
      roundRectPath(ctx, 76, 92, 104, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX, 84, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'dot': {
      // Playful polka dots cluster
      const dots: Array<[number, number, number, string]> = [
        [CX, CY, 34, '#ff7b9c'],
        [86, 102, 14, '#74c0fc'],
        [170, 106, 12, '#ffe066'],
        [92, 164, 12, '#8ce0c5'],
        [168, 160, 14, '#c89ef5'],
      ];
      for (const [x, y, r, col] of dots) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'hot': {
      // Steaming warm cocoa cup with wavy steam
      ctx.strokeStyle = '#ff8c61';
      ctx.lineWidth = 5;
      for (const sx of [108, CX, 148]) {
        ctx.beginPath();
        ctx.moveTo(sx, 98);
        ctx.quadraticCurveTo(sx - 8, 86, sx, 74);
        ctx.stroke();
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = '#ff7b6b';
      roundRectPath(ctx, 88, 108, 80, 62, 16);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'box': {
      // Cute wrapped gift box with bow
      ctx.fillStyle = '#ffd97d';
      roundRectPath(ctx, 84, 102, 88, 72, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff7b9c';
      ctx.fillRect(118, 102, 20, 72);
      ctx.fillRect(84, 128, 88, 20);
      ctx.strokeRect(118, 102, 20, 72);
      // Bow
      ctx.beginPath();
      ctx.ellipse(112, 92, 18, 12, -0.3, 0, Math.PI * 2);
      ctx.ellipse(144, 92, 18, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'fox': {
      // Clever cute orange fox face
      ctx.fillStyle = '#f78c40';
      // Tall pointy ears
      ctx.beginPath();
      ctx.moveTo(82, 114); ctx.lineTo(74, 66); ctx.lineTo(116, 92); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(174, 114); ctx.lineTo(182, 66); ctx.lineTo(140, 92); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Face diamond
      ctx.beginPath();
      ctx.moveTo(74, 126);
      ctx.quadraticCurveTo(CX, 84, 182, 126);
      ctx.quadraticCurveTo(164, 174, CX, 176);
      ctx.quadraticCurveTo(92, 174, 74, 126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream cheeks
      ctx.fillStyle = '#fff7e8';
      ctx.beginPath();
      ctx.ellipse(98, 152, 22, 16, 0.3, 0, Math.PI * 2);
      ctx.ellipse(158, 152, 22, 16, -0.3, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEyes(ctx, 106, 150, 128, 6);
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(CX, 162, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mop': {
      // Cute mop with fluffy yarn head
      ctx.strokeStyle = '#c88d5c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(CX, 72);
      ctx.lineTo(CX, 134);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = '#a8e6cf';
      ctx.beginPath();
      ctx.moveTo(96, 130);
      ctx.lineTo(160, 130);
      ctx.lineTo(176, 174);
      ctx.lineTo(80, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'top': {
      // Striped spinning top toy
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.moveTo(76, 126);
      ctx.lineTo(180, 126);
      ctx.lineTo(CX, 182);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.ellipse(CX, 126, 52, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#74c0fc';
      roundRectPath(ctx, 118, 84, 20, 42, 8);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'pop': {
      // Sweet pastel popsicle
      ctx.fillStyle = '#e6b882';
      roundRectPath(ctx, 118, 146, 20, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff85a1';
      roundRectPath(ctx, 94, 78, 68, 76, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(96, 114, 64, 18);
      break;
    }

    case 'cob': {
      // Sweet yellow corn cob with green husks
      ctx.fillStyle = '#ffd449';
      ctx.beginPath();
      ctx.ellipse(CX, 122, 26, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7bd389';
      ctx.beginPath();
      ctx.ellipse(104, 146, 16, 32, -0.45, 0, Math.PI * 2);
      ctx.ellipse(152, 146, 16, 32, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'pod': {
      // Three smiling green peas in a pod
      ctx.fillStyle = '#72cc82';
      ctx.beginPath();
      ctx.ellipse(CX, 134, 62, 24, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a8f0b0';
      for (const px of [96, CX, 160]) {
        ctx.beginPath();
        ctx.arc(px, 130, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'cup':
    case 'mug': {
      // Cozy pastel teacup / cocoa mug with handle
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(166, 132, 18, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.strokeStyle = word === 'cup' ? '#8ce0c5' : '#ff99a8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(166, 132, 18, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.fillStyle = word === 'cup' ? '#8ce0c5' : '#ff99a8';
      roundRectPath(ctx, 84, 100, 82, 70, 18);
      ctx.fill();
      ctx.stroke();
      // Cute heart/star on cup
      ctx.fillStyle = '#fff9ee';
      drawStarPath(ctx, 125, 136, 5, 16, 7);
      ctx.fill();
      break;
    }

    case 'bug': {
      // Cute red spotted ladybug
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.ellipse(CX, 138, 44, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#5c3d38';
      ctx.beginPath();
      ctx.arc(CX, 98, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Center line & spots
      ctx.beginPath();
      ctx.moveTo(CX, 98);
      ctx.lineTo(CX, 180);
      ctx.stroke();
      ctx.fillStyle = '#5c3d38';
      for (const [sx, sy] of [[106, 126], [150, 126], [108, 154], [148, 154]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'jug': {
      // Cozy milk jug
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(164, 134, 18, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.fillStyle = '#a9def9';
      ctx.beginPath();
      ctx.ellipse(124, 146, 38, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 104, 84, 40, 36, 10);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'sun': {
      // Smiling golden sun
      ctx.fillStyle = '#ffbe3d';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.arc(CX + Math.cos(a) * 56, CY + Math.sin(a) * 56, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(CX, CY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEyes(ctx, 112, 144, 122, 5.5);
      drawBlush(ctx, 100, 156, 134, 8);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX, 132, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'bun': {
      // Warm glazed bakery bun with sesame seeds
      ctx.fillStyle = '#e8a864';
      ctx.beginPath();
      ctx.ellipse(CX, 138, 56, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5dc';
      for (const [sx, sy] of [[104, 118], [128, 112], [150, 120], [116, 132], [140, 134]]) {
        ctx.beginPath();
        ctx.ellipse(sx, sy, 6, 3.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'nut': {
      // Cute acorn nut
      ctx.fillStyle = '#d99a5b';
      ctx.beginPath();
      ctx.ellipse(CX, 142, 36, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8d5b3c';
      ctx.beginPath();
      ctx.ellipse(CX, 110, 44, 22, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 122, 76, 12, 16, 5);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'hut': {
      // Cozy little thatched cottage hut
      ctx.fillStyle = '#f6d8ae';
      roundRectPath(ctx, 88, 124, 80, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c88d5c';
      roundRectPath(ctx, 114, 142, 28, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e69f56';
      ctx.beginPath();
      ctx.moveTo(72, 128);
      ctx.lineTo(CX, 78);
      ctx.lineTo(184, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'tub': {
      // Bubbly pastel bathtub
      ctx.fillStyle = '#d8f3ff';
      for (const [bx, by, br] of [[96, 108, 16], [122, 100, 20], [150, 108, 16]]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ffb3c6';
      roundRectPath(ctx, 72, 118, 112, 48, 22);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cub': {
      // Adorable baby bear cub
      ctx.fillStyle = '#b97a4b';
      ctx.beginPath();
      ctx.arc(88, 94, 18, 0, Math.PI * 2);
      ctx.arc(168, 94, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX, 134, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2cfa8';
      ctx.beginPath();
      ctx.ellipse(CX, 146, 22, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      drawCuteEyes(ctx, 108, 148, 124, 6);
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.ellipse(CX, 140, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sub': {
      // Playful yellow submarine
      ctx.fillStyle = '#ffd15c';
      roundRectPath(ctx, 116, 86, 24, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(CX, 134, 58, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8ecae6';
      for (const px of [100, CX, 156]) {
        ctx.beginPath();
        ctx.arc(px, 134, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    default: {
      // Charming frosted star/sprinkle sugar cookie for any experimental valid CVC word!
      ctx.fillStyle = '#ffb5c5';
      drawStarPath(ctx, CX, CY, 5, 56, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9ee';
      drawStarPath(ctx, CX, CY, 5, 32, 16);
      ctx.fill();
      // Colorful sprinkles
      const sprinkleCols = ['#ffe066', '#8ce0c5', '#74c0fc', '#ff7b9c'];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        ctx.fillStyle = sprinkleCols[i % sprinkleCols.length];
        ctx.beginPath();
        ctx.arc(CX + Math.cos(a) * 64, CY + Math.sin(a) * 64, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
}
