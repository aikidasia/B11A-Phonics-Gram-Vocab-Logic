import Phaser from 'phaser';
import { BASE_WORDS, COMPOUND_RECIPES } from '../data/puzzles';

const INK = '#1b2845';
const SIZE = 128;

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke = INK,
  lw = 4,
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke = INK,
  lw = 4,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number,
  fill: string,
  lw = 4,
): void {
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(rot) * r;
    const y = cy + Math.sin(rot) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawIconArt(ctx: CanvasRenderingContext2D, id: string): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (id) {
    case 'sun': {
      // Rays
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34);
        ctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 9;
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      drawCircle(ctx, 64, 64, 29, '#facc15', INK, 4.5);
      drawCircle(ctx, 56, 56, 7, '#fef08a', INK, 0);
      // Cute smile
      drawCircle(ctx, 55, 62, 3, INK, INK, 0);
      drawCircle(ctx, 73, 62, 3, INK, INK, 0);
      ctx.beginPath();
      ctx.arc(64, 66, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'flower': {
      // Stem & leaf
      ctx.beginPath();
      ctx.moveTo(64, 70);
      ctx.lineTo(64, 114);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#16a34a';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(80, 96, 15, 7, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Petals
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        drawCircle(ctx, 64 + Math.cos(a) * 24, 48 + Math.sin(a) * 24, 15, '#f472b6', INK, 4);
      }
      drawCircle(ctx, 64, 48, 16, '#fde047', INK, 4);
      break;
    }

    case 'rain': {
      // Fluffy cloud
      ctx.fillStyle = '#93c5fd';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(44, 48, 20, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(64, 38, 22, Math.PI, Math.PI * 2);
      ctx.arc(84, 48, 19, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Drops
      for (const [dx, dy] of [[42, 84], [64, 92], [86, 84]]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 12);
        ctx.quadraticCurveTo(dx + 11, dy + 4, dx, dy + 13);
        ctx.quadraticCurveTo(dx - 11, dy + 4, dx, dy - 12);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      break;
    }

    case 'coat': {
      // Yellow coat silhouette
      ctx.beginPath();
      ctx.moveTo(46, 26);
      ctx.lineTo(82, 26);
      ctx.lineTo(106, 62);
      ctx.lineTo(92, 72);
      ctx.lineTo(84, 56);
      ctx.lineTo(88, 108);
      ctx.lineTo(40, 108);
      ctx.lineTo(44, 56);
      ctx.lineTo(36, 72);
      ctx.lineTo(22, 62);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Collar & buttons
      ctx.beginPath();
      ctx.moveTo(64, 34);
      ctx.lineTo(64, 108);
      ctx.lineWidth = 3.5;
      ctx.stroke();
      for (const by of [52, 70, 88]) {
        drawCircle(ctx, 56, by, 3.5, '#b45309', INK, 2);
      }
      break;
    }

    case 'snow': {
      // Snowflake crystal
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 9;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
        ctx.stroke();
      }
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const bx = 64 + Math.cos(a) * 28;
        const by = 64 + Math.sin(a) * 28;
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * 14, by + Math.sin(a + 0.65) * 14);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * 14, by + Math.sin(a - 0.65) * 14);
        ctx.stroke();
      }
      drawCircle(ctx, 64, 64, 10, '#ffffff', INK, 3.5);
      break;
    }

    case 'man': {
      // Friendly person icon
      drawRoundedRect(ctx, 36, 66, 56, 44, 22, '#6366f1', INK, 4.5);
      drawCircle(ctx, 64, 42, 23, '#fed7aa', INK, 4.5);
      // Hair cap
      ctx.beginPath();
      ctx.arc(64, 38, 23, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fillStyle = '#78350f';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 56, 42, 3, INK, INK, 0);
      drawCircle(ctx, 72, 42, 3, INK, INK, 0);
      ctx.beginPath();
      ctx.arc(64, 47, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'flash': {
      // Lightning bolt
      ctx.beginPath();
      ctx.moveTo(74, 14);
      ctx.lineTo(34, 66);
      ctx.lineTo(62, 66);
      ctx.lineTo(50, 114);
      ctx.lineTo(96, 54);
      ctx.lineTo(68, 54);
      ctx.closePath();
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'light': {
      // Glowing lightbulb
      drawCircle(ctx, 64, 52, 29, '#fef08a', INK, 4.5);
      drawRoundedRect(ctx, 50, 78, 28, 22, 6, '#94a3b8', INK, 4);
      drawRoundedRect(ctx, 54, 98, 20, 10, 4, '#64748b', INK, 3.5);
      // Filament
      ctx.beginPath();
      ctx.moveTo(56, 62);
      ctx.lineTo(60, 48);
      ctx.lineTo(64, 56);
      ctx.lineTo(68, 48);
      ctx.lineTo(72, 62);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#d97706';
      ctx.stroke();
      break;
    }

    case 'pan': {
      // Frying pan
      ctx.beginPath();
      ctx.moveTo(78, 72);
      ctx.lineTo(114, 96);
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#475569';
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawCircle(ctx, 54, 60, 36, '#334155', INK, 4.5);
      drawCircle(ctx, 54, 60, 26, '#64748b', INK, 3);
      break;
    }

    case 'cake': {
      // Frosted cake slice / cake
      drawRoundedRect(ctx, 26, 54, 76, 50, 10, '#fde68a', INK, 4.5);
      // Frosting drip
      ctx.beginPath();
      ctx.moveTo(26, 64);
      ctx.quadraticCurveTo(38, 78, 50, 64);
      ctx.quadraticCurveTo(64, 80, 78, 64);
      ctx.quadraticCurveTo(90, 76, 102, 64);
      ctx.lineTo(102, 54);
      ctx.lineTo(26, 54);
      ctx.closePath();
      ctx.fillStyle = '#f472b6';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Cherry
      drawCircle(ctx, 64, 42, 11, '#ef4444', INK, 3.5);
      break;
    }

    case 'bird': {
      // Cheerful bluebird
      ctx.beginPath();
      ctx.ellipse(62, 68, 34, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(30, 68);
      ctx.lineTo(14, 54);
      ctx.lineTo(18, 78);
      ctx.closePath();
      ctx.fillStyle = '#0284c7';
      ctx.fill();
      ctx.stroke();
      // Wing
      ctx.beginPath();
      ctx.ellipse(54, 70, 18, 12, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#7dd3fc';
      ctx.fill();
      ctx.stroke();
      // Beak & eye
      ctx.beginPath();
      ctx.moveTo(92, 58);
      ctx.lineTo(112, 66);
      ctx.lineTo(92, 74);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 82, 58, 4.5, INK, INK, 0);
      break;
    }

    case 'house': {
      drawRoundedRect(ctx, 30, 56, 68, 54, 6, '#fef3c7', INK, 4.5);
      // Roof
      ctx.beginPath();
      ctx.moveTo(18, 60);
      ctx.lineTo(64, 20);
      ctx.lineTo(110, 60);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Door & window
      drawRoundedRect(ctx, 52, 76, 24, 34, 6, '#b45309', INK, 3.5);
      drawCircle(ctx, 64, 44, 8, '#93c5fd', INK, 3);
      break;
    }

    case 'sail': {
      // Mast
      ctx.beginPath();
      ctx.moveTo(46, 16);
      ctx.lineTo(46, 112);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#92400e';
      ctx.stroke();
      // Triangular billowing sail
      ctx.beginPath();
      ctx.moveTo(50, 22);
      ctx.quadraticCurveTo(104, 54, 96, 98);
      ctx.lineTo(50, 98);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Red stripe
      ctx.beginPath();
      ctx.moveTo(52, 66);
      ctx.lineTo(94, 66);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#ef4444';
      ctx.stroke();
      break;
    }

    case 'boat': {
      // Wooden boat hull
      ctx.beginPath();
      ctx.moveTo(16, 64);
      ctx.lineTo(112, 64);
      ctx.lineTo(96, 98);
      ctx.lineTo(32, 98);
      ctx.closePath();
      ctx.fillStyle = '#d97706';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Bench & waves
      drawRoundedRect(ctx, 36, 54, 56, 10, 4, '#f59e0b', INK, 3.5);
      ctx.beginPath();
      ctx.moveTo(18, 106);
      ctx.quadraticCurveTo(40, 96, 64, 106);
      ctx.quadraticCurveTo(88, 116, 110, 106);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();
      break;
    }

    case 'bow': {
      // Ribbon bow
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.bezierCurveTo(20, 22, 16, 96, 64, 64);
      ctx.bezierCurveTo(112, 22, 108, 96, 64, 64);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Tails
      ctx.beginPath();
      ctx.moveTo(58, 68);
      ctx.lineTo(38, 108);
      ctx.lineTo(52, 100);
      ctx.lineTo(62, 74);
      ctx.moveTo(70, 68);
      ctx.lineTo(90, 108);
      ctx.lineTo(76, 100);
      ctx.lineTo(66, 74);
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 64, 64, 12, '#f87171', INK, 4);
      break;
    }

    case 'star': {
      drawStarShape(ctx, 64, 64, 5, 48, 22, '#facc15', 4.5);
      drawCircle(ctx, 55, 60, 3, INK, INK, 0);
      drawCircle(ctx, 73, 60, 3, INK, INK, 0);
      break;
    }

    case 'fish': {
      // Tail
      ctx.beginPath();
      ctx.moveTo(36, 64);
      ctx.lineTo(14, 42);
      ctx.lineTo(14, 86);
      ctx.closePath();
      ctx.fillStyle = '#fb923c';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Body
      ctx.beginPath();
      ctx.ellipse(68, 64, 38, 25, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.stroke();
      // Stripe & eye
      ctx.beginPath();
      ctx.moveTo(64, 41);
      ctx.lineTo(64, 87);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#fed7aa';
      ctx.stroke();
      drawCircle(ctx, 88, 58, 4.5, INK, INK, 0);
      break;
    }

    case 'cup': {
      // Handle
      ctx.beginPath();
      ctx.arc(92, 68, 16, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#14b8a6';
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Body
      drawRoundedRect(ctx, 30, 40, 62, 62, 12, '#2dd4bf', INK, 4.5);
      // Rim highlight
      drawRoundedRect(ctx, 26, 36, 70, 12, 6, '#99f6e4', INK, 4);
      break;
    }

    case 'hat': {
      // Brim
      ctx.beginPath();
      ctx.ellipse(64, 86, 48, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6366f1';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Crown
      drawRoundedRect(ctx, 38, 34, 52, 50, 16, '#818cf8', INK, 4.5);
      drawRoundedRect(ctx, 38, 68, 52, 12, 3, '#facc15', INK, 3.5);
      break;
    }

    case 'ball': {
      drawCircle(ctx, 64, 64, 42, '#ef4444', INK, 4.5);
      ctx.beginPath();
      ctx.arc(64, 64, 42, -0.5, 0.8);
      ctx.lineTo(64, 64);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 64, 64, 11, '#ffffff', INK, 3.5);
      break;
    }

    case 'fire': {
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.bezierCurveTo(100, 48, 102, 92, 64, 110);
      ctx.bezierCurveTo(26, 92, 28, 48, 64, 16);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(64, 46);
      ctx.bezierCurveTo(84, 68, 82, 96, 64, 104);
      ctx.bezierCurveTo(46, 96, 44, 68, 64, 46);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      break;
    }

    case 'moon': {
      ctx.beginPath();
      ctx.arc(64, 64, 40, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.quadraticCurveTo(54, 64, 64 + Math.cos(0.25 * Math.PI) * 40, 64 + Math.sin(0.25 * Math.PI) * 40);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'butter': {
      drawRoundedRect(ctx, 22, 46, 84, 42, 8, '#fde047', INK, 4.5);
      drawRoundedRect(ctx, 28, 38, 72, 16, 6, '#fef08a', INK, 4);
      break;
    }

    case 'fly': {
      // Cute cartoon buzzing fly
      ctx.beginPath();
      ctx.ellipse(48, 42, 20, 12, -0.5, 0, Math.PI * 2);
      ctx.ellipse(80, 42, 20, 12, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(64, 72, 24, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 56, 66, 6, '#ffffff', INK, 2.5);
      drawCircle(ctx, 72, 66, 6, '#ffffff', INK, 2.5);
      break;
    }

    case 'dog': {
      // Floppy ears
      drawRoundedRect(ctx, 22, 46, 20, 44, 10, '#92400e', INK, 4);
      drawRoundedRect(ctx, 86, 46, 20, 44, 10, '#92400e', INK, 4);
      drawCircle(ctx, 64, 64, 34, '#d97706', INK, 4.5);
      drawCircle(ctx, 64, 74, 14, '#fef3c7', INK, 3);
      drawCircle(ctx, 64, 68, 6, INK, INK, 0);
      drawCircle(ctx, 52, 54, 4.5, INK, INK, 0);
      drawCircle(ctx, 76, 54, 4.5, INK, INK, 0);
      break;
    }

    case 'tree': {
      drawRoundedRect(ctx, 54, 72, 20, 40, 4, '#92400e', INK, 4);
      drawCircle(ctx, 44, 62, 22, '#16a34a', INK, 4);
      drawCircle(ctx, 84, 62, 22, '#16a34a', INK, 4);
      drawCircle(ctx, 64, 42, 26, '#22c55e', INK, 4.5);
      break;
    }

    case 'glasses': {
      drawRoundedRect(ctx, 18, 48, 38, 32, 10, '#38bdf8', INK, 4.5);
      drawRoundedRect(ctx, 72, 48, 38, 32, 10, '#38bdf8', INK, 4.5);
      ctx.beginPath();
      ctx.moveTo(56, 60);
      ctx.lineTo(72, 60);
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'drop': {
      ctx.beginPath();
      ctx.moveTo(64, 18);
      ctx.quadraticCurveTo(104, 68, 64, 108);
      ctx.quadraticCurveTo(24, 68, 64, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawCircle(ctx, 54, 72, 7, '#e0f2fe', INK, 0);
      break;
    }

    case 'flake': {
      drawStarShape(ctx, 64, 64, 6, 44, 16, '#bae6fd', 4);
      drawCircle(ctx, 64, 64, 10, '#ffffff', INK, 3);
      break;
    }

    case 'gold': {
      // Gold bar
      ctx.beginPath();
      ctx.moveTo(32, 48);
      ctx.lineTo(96, 48);
      ctx.lineTo(110, 88);
      ctx.lineTo(18, 88);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(40, 58);
      ctx.lineTo(88, 58);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#fef9c3';
      ctx.stroke();
      break;
    }

    case 'bowl': {
      ctx.beginPath();
      ctx.arc(64, 56, 42, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = '#06b6d4';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawRoundedRect(ctx, 20, 48, 88, 14, 6, '#67e8f9', INK, 4);
      break;
    }

    case 'jelly': {
      // Jar of purple jelly
      drawRoundedRect(ctx, 34, 38, 60, 68, 14, '#a855f7', INK, 4.5);
      drawRoundedRect(ctx, 38, 24, 52, 16, 6, '#facc15', INK, 4);
      drawRoundedRect(ctx, 44, 58, 40, 26, 6, '#fef3c7', INK, 3);
      break;
    }

    case 'tea': {
      // Teabag with leaf
      drawRoundedRect(ctx, 36, 48, 56, 60, 10, '#fef3c7', INK, 4.5);
      ctx.beginPath();
      ctx.moveTo(64, 48);
      ctx.quadraticCurveTo(64, 24, 92, 24);
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawRoundedRect(ctx, 84, 16, 20, 18, 4, '#22c55e', INK, 3);
      break;
    }

    // ==================== COMPOUND INVENTIONS ====================

    case 'sunflower': {
      ctx.beginPath();
      ctx.moveTo(64, 66);
      ctx.lineTo(64, 114);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#16a34a';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.save();
        ctx.translate(64 + Math.cos(a) * 28, 50 + Math.sin(a) * 28);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.restore();
      }
      drawCircle(ctx, 64, 50, 20, '#78350f', INK, 4.5);
      drawCircle(ctx, 57, 48, 2.5, '#fef08a', INK, 0);
      drawCircle(ctx, 71, 48, 2.5, '#fef08a', INK, 0);
      break;
    }

    case 'raincoat': {
      // Hood + bright yellow raincoat with blue raindrops
      drawCircle(ctx, 64, 30, 18, '#facc15', INK, 4);
      drawIconArt(ctx, 'coat');
      drawCircle(ctx, 24, 30, 6, '#38bdf8', INK, 2.5);
      drawCircle(ctx, 104, 36, 6, '#38bdf8', INK, 2.5);
      break;
    }

    case 'snowman': {
      drawCircle(ctx, 64, 92, 24, '#ffffff', INK, 4);
      drawCircle(ctx, 64, 62, 18, '#ffffff', INK, 4);
      drawCircle(ctx, 64, 38, 14, '#ffffff', INK, 4);
      // Scarf
      drawRoundedRect(ctx, 48, 48, 32, 8, 4, '#ef4444', INK, 3);
      // Top hat
      drawRoundedRect(ctx, 46, 20, 36, 7, 3, '#1e293b', INK, 3);
      drawRoundedRect(ctx, 52, 8, 24, 14, 3, '#1e293b', INK, 3);
      // Carrot nose
      ctx.beginPath();
      ctx.moveTo(64, 38);
      ctx.lineTo(80, 41);
      ctx.lineTo(64, 44);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'flashlight': {
      // Light beam
      ctx.beginPath();
      ctx.moveTo(74, 40);
      ctx.lineTo(118, 14);
      ctx.lineTo(118, 72);
      ctx.lineTo(74, 66);
      ctx.closePath();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.fill();
      // Body
      ctx.save();
      ctx.translate(54, 68);
      ctx.rotate(-0.45);
      drawRoundedRect(ctx, -38, -14, 60, 28, 8, '#ef4444', INK, 4.5);
      drawRoundedRect(ctx, 14, -20, 20, 40, 6, '#facc15', INK, 4.5);
      drawCircle(ctx, -6, 0, 5, '#1e293b', INK, 2);
      ctx.restore();
      break;
    }

    case 'pancake': {
      // Plate
      ctx.beginPath();
      ctx.ellipse(64, 96, 48, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Stack of 3 pancakes
      for (const py of [84, 70, 56]) {
        ctx.beginPath();
        ctx.ellipse(64, py, 36, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      // Butter pat
      drawRoundedRect(ctx, 52, 42, 24, 14, 4, '#fef08a', INK, 3.5);
      break;
    }

    case 'birdhouse': {
      drawRoundedRect(ctx, 36, 52, 56, 56, 6, '#d97706', INK, 4.5);
      ctx.beginPath();
      ctx.moveTo(24, 56);
      ctx.lineTo(64, 20);
      ctx.lineTo(104, 56);
      ctx.closePath();
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawCircle(ctx, 64, 72, 13, '#1e293b', INK, 3.5);
      drawRoundedRect(ctx, 52, 92, 24, 7, 3, '#fde047', INK, 3);
      break;
    }

    case 'sailboat': {
      // Sail
      ctx.beginPath();
      ctx.moveTo(60, 16);
      ctx.lineTo(100, 70);
      ctx.lineTo(60, 70);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(54, 24);
      ctx.lineTo(28, 70);
      ctx.lineTo(54, 70);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.stroke();
      // Hull
      ctx.beginPath();
      ctx.moveTo(18, 76);
      ctx.lineTo(110, 76);
      ctx.lineTo(94, 102);
      ctx.lineTo(34, 102);
      ctx.closePath();
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'rainbow': {
      const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
      colors.forEach((c, idx) => {
        ctx.beginPath();
        ctx.arc(64, 92, 48 - idx * 6.5, Math.PI, Math.PI * 2);
        ctx.lineWidth = 7.5;
        ctx.strokeStyle = c;
        ctx.stroke();
      });
      // Fluffy clouds at ends
      drawCircle(ctx, 26, 92, 14, '#ffffff', INK, 3.5);
      drawCircle(ctx, 102, 92, 14, '#ffffff', INK, 3.5);
      break;
    }

    case 'starfish': {
      drawStarShape(ctx, 64, 64, 5, 48, 22, '#fb923c', 4.5);
      drawCircle(ctx, 56, 58, 3.5, INK, INK, 0);
      drawCircle(ctx, 72, 58, 3.5, INK, INK, 0);
      ctx.beginPath();
      ctx.arc(64, 66, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      break;
    }

    case 'cupcake': {
      // Wrapper
      ctx.beginPath();
      ctx.moveTo(34, 68);
      ctx.lineTo(94, 68);
      ctx.lineTo(84, 108);
      ctx.lineTo(44, 108);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Frosting swirl
      drawCircle(ctx, 48, 60, 16, '#f472b6', INK, 4);
      drawCircle(ctx, 80, 60, 16, '#f472b6', INK, 4);
      drawCircle(ctx, 64, 48, 20, '#f9a8d4', INK, 4);
      // Cherry
      drawCircle(ctx, 64, 28, 9, '#ef4444', INK, 3.5);
      break;
    }

    case 'butterfly': {
      ctx.beginPath();
      ctx.ellipse(40, 50, 24, 18, -0.35, 0, Math.PI * 2);
      ctx.ellipse(88, 50, 24, 18, 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(44, 80, 18, 14, 0.35, 0, Math.PI * 2);
      ctx.ellipse(84, 80, 18, 14, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, 58, 36, 12, 58, 6, '#1e293b', INK, 3.5);
      break;
    }

    case 'sunglasses': {
      drawRoundedRect(ctx, 16, 46, 40, 34, 10, '#1e293b', INK, 4.5);
      drawRoundedRect(ctx, 72, 46, 40, 34, 10, '#1e293b', INK, 4.5);
      ctx.beginPath();
      ctx.moveTo(56, 58);
      ctx.lineTo(72, 58);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();
      break;
    }

    default: {
      // Clean fallback blueprint invention badge for any bonus compound
      drawCircle(ctx, 64, 64, 44, '#38bdf8', INK, 4.5);
      drawStarShape(ctx, 64, 64, 6, 30, 15, '#fde047', 3.5);
      break;
    }
  }

  ctx.restore();
}

export function generateAllWorkshopTextures(scene: Phaser.Scene): void {
  // Base word icons
  for (const id of Object.keys(BASE_WORDS)) {
    const key = `icon_${id}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, SIZE, SIZE);
      if (tex) {
        drawIconArt(tex.context, id);
        tex.refresh();
      }
    }
  }

  // Compound invention icons
  for (const recipe of COMPOUND_RECIPES) {
    const key = `compound_${recipe.id}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, SIZE, SIZE);
      if (tex) {
        drawIconArt(tex.context, recipe.id);
        tex.refresh();
      }
    }
  }

  // Spark particle texture (32x32)
  if (!scene.textures.exists('fx_spark')) {
    const tex = scene.textures.createCanvas('fx_spark', 32, 32);
    if (tex) {
      const ctx = tex.context;
      drawStarShape(ctx, 16, 16, 4, 14, 5, '#fef08a', 0);
      drawCircle(ctx, 16, 16, 5, '#ffffff', INK, 0);
      tex.refresh();
    }
  }

  // Comical smoke puff texture (64x64)
  if (!scene.textures.exists('fx_smoke')) {
    const tex = scene.textures.createCanvas('fx_smoke', 64, 64);
    if (tex) {
      const ctx = tex.context;
      drawCircle(ctx, 32, 34, 18, '#cbd5e1', INK, 3);
      drawCircle(ctx, 20, 32, 13, '#e2e8f0', INK, 3);
      drawCircle(ctx, 44, 32, 13, '#e2e8f0', INK, 3);
      drawCircle(ctx, 32, 22, 14, '#f1f5f9', INK, 3);
      tex.refresh();
    }
  }

  // Star icon texture (64x64)
  if (!scene.textures.exists('ui_star')) {
    const tex = scene.textures.createCanvas('ui_star', 64, 64);
    if (tex) {
      drawStarShape(tex.context, 32, 32, 5, 27, 12, '#facc15', 3.5);
      tex.refresh();
    }
  }
}
