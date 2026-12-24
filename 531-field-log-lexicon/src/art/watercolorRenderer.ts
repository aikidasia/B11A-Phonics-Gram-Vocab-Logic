import type { SketchId } from '../types';

interface SketchState {
  sketchId: SketchId | null;
  reveal: number; // 0..1
  wrongCross: number; // 0..1
  isWrong: boolean;
}

const INK = '#3b2818';
const INK_SOFT = 'rgba(59, 40, 24, 0.55)';
const RED_INK = '#b83227';

function washCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.42
): void {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.1, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(0.78, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function washEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
  alpha = 0.45
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPaperBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  // Subtle cream parchment wash
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, '#fcf6e6');
  bg.addColorStop(1, '#f1e3c4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Delicate hand-drawn margin frame corners
  ctx.save();
  ctx.strokeStyle = 'rgba(122, 92, 58, 0.35)';
  ctx.lineWidth = 1.25;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.restore();
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = 'rgba(110, 82, 50, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, -6, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Tiny compass rose pencil guide
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(5, -6);
  ctx.lineTo(0, 14);
  ctx.lineTo(-5, -6);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.lineTo(20, -6);
  ctx.stroke();

  ctx.fillStyle = 'rgba(102, 74, 44, 0.55)';
  ctx.font = 'italic 12px Spectral, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Awaiting field sketch...', 0, 48);
  ctx.restore();
}

function drawIllustration(ctx: CanvasRenderingContext2D, id: SketchId): void {
  // Normalized coordinate space: 220 x 156 centered at (110, 78)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;

  switch (id) {
    case 'bark_tree': {
      washCircle(ctx, 110, 76, 56, '#c7b88a', 0.38);
      washEllipse(ctx, 112, 82, 34, 52, 0.04, '#8b5e3c', 0.52);
      washEllipse(ctx, 140, 96, 18, 12, -0.3, '#5d8a4d', 0.45);
      // Trunk
      ctx.beginPath();
      ctx.moveTo(82, 24);
      ctx.quadraticCurveTo(86, 78, 78, 134);
      ctx.moveTo(138, 24);
      ctx.quadraticCurveTo(132, 78, 142, 134);
      ctx.stroke();
      // Bark ridges
      ctx.lineWidth = 1.5;
      for (const x of [94, 108, 122]) {
        ctx.beginPath();
        ctx.moveTo(x, 30);
        ctx.quadraticCurveTo(x + 4, 60, x - 3, 90);
        ctx.quadraticCurveTo(x + 3, 110, x - 2, 130);
        ctx.stroke();
      }
      // Peeling bark strip curling off right side
      ctx.fillStyle = '#c58f5b';
      ctx.beginPath();
      ctx.moveTo(128, 56);
      ctx.quadraticCurveTo(156, 62, 152, 86);
      ctx.quadraticCurveTo(140, 82, 128, 78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tiny beetle on trunk
      ctx.fillStyle = '#2d4739';
      ctx.beginPath();
      ctx.ellipse(106, 86, 5, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bark_dog': {
      washCircle(ctx, 102, 84, 52, '#e3a668', 0.42);
      washCircle(ctx, 154, 48, 24, '#f2cc8f', 0.4);
      // Fox/hound head
      ctx.fillStyle = '#d48244';
      ctx.beginPath();
      ctx.moveTo(74, 114);
      ctx.quadraticCurveTo(72, 68, 92, 54);
      ctx.lineTo(100, 34);
      ctx.lineTo(114, 52);
      ctx.lineTo(132, 56);
      ctx.lineTo(136, 70);
      ctx.lineTo(118, 76);
      ctx.lineTo(130, 88);
      ctx.lineTo(114, 96);
      ctx.quadraticCurveTo(110, 116, 116, 124);
      ctx.stroke();
      // Eye & nose
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(108, 62, 2.5, 0, Math.PI * 2);
      ctx.arc(135, 62, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Sound waves "WOOF!"
      ctx.strokeStyle = '#9c4a2d';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(140, 64, 14 + i * 9, -0.7, 0.55);
        ctx.stroke();
      }
      break;
    }

    case 'bark_shout': {
      washCircle(ctx, 110, 78, 52, '#e8b982', 0.38);
      // Megaphone
      ctx.fillStyle = '#d4a359';
      ctx.beginPath();
      ctx.moveTo(64, 72);
      ctx.lineTo(126, 44);
      ctx.lineTo(126, 112);
      ctx.lineTo(64, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(74, 86);
      ctx.lineTo(70, 112);
      ctx.lineTo(84, 112);
      ctx.lineTo(86, 90);
      ctx.stroke();
      // Shout lines
      for (const dy of [-22, 0, 22]) {
        ctx.beginPath();
        ctx.moveTo(138, 78 + dy * 0.4);
        ctx.lineTo(164, 78 + dy);
        ctx.stroke();
      }
      break;
    }

    case 'spring_water': {
      washEllipse(ctx, 110, 108, 66, 26, 0, '#5aa9c7', 0.52);
      washCircle(ctx, 108, 66, 40, '#8cc49e', 0.35);
      // Mossy rocks
      ctx.fillStyle = '#8b8378';
      ctx.beginPath();
      ctx.moveTo(46, 106);
      ctx.quadraticCurveTo(64, 52, 108, 56);
      ctx.quadraticCurveTo(154, 52, 174, 106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bubbling water stream
      ctx.strokeStyle = '#2d7fa3';
      ctx.lineWidth = 2.4;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(110 + dx * 0.4, 72);
        ctx.quadraticCurveTo(110 + dx * 1.4, 92, 110 + dx * 2, 114);
        ctx.stroke();
      }
      // Ripples
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(110, 114, 38, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(110, 114, 20, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'spring_coil': {
      washCircle(ctx, 110, 78, 50, '#d9b566', 0.38);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#5c4b37';
      for (let i = 0; i < 6; i++) {
        const y = 34 + i * 17;
        ctx.beginPath();
        ctx.ellipse(110, y, 28, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'spring_season': {
      washCircle(ctx, 110, 78, 52, '#f5d782', 0.4);
      washCircle(ctx, 110, 96, 36, '#8abf75', 0.35);
      // Stem & leaves
      ctx.strokeStyle = '#3d6e35';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(110, 128);
      ctx.quadraticCurveTo(106, 98, 110, 68);
      ctx.stroke();
      ctx.fillStyle = '#6da358';
      ctx.beginPath();
      ctx.ellipse(92, 106, 16, 7, -0.5, 0, Math.PI * 2);
      ctx.ellipse(128, 102, 16, 7, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tulip petals
      ctx.fillStyle = '#e06d53';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.arc(110, 56, 18, 0, Math.PI);
      ctx.lineTo(94, 42);
      ctx.lineTo(104, 52);
      ctx.lineTo(110, 36);
      ctx.lineTo(116, 52);
      ctx.lineTo(126, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'spring_leap': {
      washCircle(ctx, 110, 78, 52, '#8ac786', 0.42);
      // Dashed jump arc
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = INK_SOFT;
      ctx.beginPath();
      ctx.moveTo(48, 118);
      ctx.quadraticCurveTo(108, 32, 168, 112);
      ctx.stroke();
      ctx.restore();
      // Tiny frog silhouette mid-leap
      ctx.fillStyle = '#5c9452';
      ctx.beginPath();
      ctx.ellipse(112, 66, 18, 12, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(96, 72);
      ctx.lineTo(82, 86);
      ctx.lineTo(96, 84);
      ctx.stroke();
      break;
    }

    case 'bat_animal': {
      washCircle(ctx, 110, 72, 54, '#6b7fa6', 0.35);
      // Crescent moon
      ctx.fillStyle = '#f2d388';
      ctx.beginPath();
      ctx.arc(154, 42, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e7dec5';
      ctx.beginPath();
      ctx.arc(161, 39, 13, 0, Math.PI * 2);
      ctx.fill();
      // Bat wings
      ctx.fillStyle = '#5c4638';
      ctx.beginPath();
      ctx.moveTo(110, 68);
      ctx.quadraticCurveTo(78, 42, 46, 66);
      ctx.quadraticCurveTo(64, 78, 66, 94);
      ctx.quadraticCurveTo(84, 82, 98, 92);
      ctx.lineTo(110, 98);
      ctx.lineTo(122, 92);
      ctx.quadraticCurveTo(136, 82, 154, 94);
      ctx.quadraticCurveTo(156, 78, 174, 66);
      ctx.quadraticCurveTo(142, 42, 110, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ears & cute eyes
      ctx.beginPath();
      ctx.moveTo(103, 68);
      ctx.lineTo(100, 56);
      ctx.lineTo(108, 64);
      ctx.moveTo(117, 68);
      ctx.lineTo(120, 56);
      ctx.lineTo(112, 64);
      ctx.stroke();
      ctx.fillStyle = '#fcf6e6';
      ctx.beginPath();
      ctx.arc(106, 73, 2, 0, Math.PI * 2);
      ctx.arc(114, 73, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bat_club': {
      washCircle(ctx, 110, 78, 52, '#deb878', 0.4);
      ctx.save();
      ctx.translate(110, 78);
      ctx.rotate(-0.6);
      ctx.fillStyle = '#c48d4e';
      ctx.beginPath();
      ctx.moveTo(-58, -4);
      ctx.lineTo(38, -11);
      ctx.quadraticCurveTo(56, -11, 56, 0);
      ctx.quadraticCurveTo(56, 11, 38, 11);
      ctx.lineTo(-58, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Baseball
      ctx.fillStyle = '#faf5e8';
      ctx.beginPath();
      ctx.arc(146, 102, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bat_swat':
    case 'bat_blink': {
      washCircle(ctx, 110, 78, 50, '#d9c39e', 0.42);
      // Expressive blinking eye or swat arc
      ctx.fillStyle = '#faf6eb';
      ctx.beginPath();
      ctx.moveTo(58, 78);
      ctx.quadraticCurveTo(110, 40, 162, 78);
      ctx.quadraticCurveTo(110, 116, 58, 78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a7862';
      ctx.beginPath();
      ctx.arc(110, 78, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(110, 78, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'seal_wax_close': {
      washCircle(ctx, 110, 78, 54, '#e6cc99', 0.4);
      // Parchment envelope
      ctx.fillStyle = '#f5e7c4';
      ctx.fillRect(52, 46, 116, 72);
      ctx.strokeRect(52, 46, 116, 72);
      ctx.beginPath();
      ctx.moveTo(52, 46);
      ctx.lineTo(110, 88);
      ctx.lineTo(168, 46);
      ctx.stroke();
      // Crimson wax seal being pressed
      washCircle(ctx, 110, 88, 18, '#b83227', 0.65);
      ctx.fillStyle = '#b83227';
      ctx.beginPath();
      ctx.arc(110, 88, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Brass signet ring pressing from above
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath();
      ctx.ellipse(126, 68, 12, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'seal_mammal': {
      washEllipse(ctx, 110, 98, 62, 28, 0, '#6ba3be', 0.48);
      ctx.fillStyle = '#7b8b94';
      ctx.beginPath();
      ctx.moveTo(64, 108);
      ctx.quadraticCurveTo(82, 54, 112, 56);
      ctx.quadraticCurveTo(132, 58, 130, 86);
      ctx.quadraticCurveTo(154, 96, 162, 112);
      ctx.lineTo(64, 112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(118, 68, 2.5, 0, Math.PI * 2);
      ctx.arc(128, 72, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'seal_emblem':
    case 'seal_coat': {
      washCircle(ctx, 110, 78, 46, '#c95f49', 0.4);
      ctx.fillStyle = '#b83227';
      ctx.beginPath();
      ctx.arc(110, 78, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f2d388';
      ctx.beginPath();
      ctx.arc(110, 78, 22, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'crane_stretch': {
      washCircle(ctx, 110, 78, 54, '#e0b379', 0.38);
      // Canyon rim cliff
      ctx.fillStyle = '#b87a4b';
      ctx.beginPath();
      ctx.moveTo(38, 132);
      ctx.lineTo(38, 92);
      ctx.lineTo(116, 92);
      ctx.lineTo(126, 132);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Explorer leaning forward with pith helmet & binoculars
      ctx.fillStyle = '#5c7a56';
      ctx.beginPath();
      ctx.ellipse(98, 80, 14, 18, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stretched neck & head
      ctx.fillStyle = '#e8c49a';
      ctx.beginPath();
      ctx.arc(124, 60, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pith helmet
      ctx.fillStyle = '#d9c598';
      ctx.beginPath();
      ctx.ellipse(122, 52, 18, 6, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sight lines looking down canyon
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#3b6a82';
      ctx.beginPath();
      ctx.moveTo(136, 64);
      ctx.lineTo(174, 108);
      ctx.moveTo(136, 64);
      ctx.lineTo(178, 86);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'crane_bird': {
      washCircle(ctx, 110, 78, 52, '#8cb8c4', 0.38);
      // Long legs
      ctx.beginPath();
      ctx.moveTo(104, 88);
      ctx.lineTo(100, 130);
      ctx.moveTo(114, 88);
      ctx.lineTo(118, 114);
      ctx.lineTo(106, 116);
      ctx.stroke();
      // Body & graceful S-neck
      ctx.fillStyle = '#f5f2e8';
      ctx.beginPath();
      ctx.ellipse(106, 80, 22, 13, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(122, 74);
      ctx.quadraticCurveTo(134, 58, 124, 40);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(126, 38);
      ctx.lineTo(146, 42);
      ctx.stroke();
      break;
    }

    case 'crane_machine':
    case 'crane_hoist': {
      washCircle(ctx, 110, 78, 52, '#e3be68', 0.36);
      ctx.strokeStyle = '#b57b24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(76, 130);
      ctx.lineTo(76, 38);
      ctx.lineTo(156, 38);
      ctx.moveTo(76, 56);
      ctx.lineTo(106, 38);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(144, 38);
      ctx.lineTo(144, 86);
      ctx.stroke();
      ctx.fillStyle = '#c48f5a';
      ctx.fillRect(130, 86, 28, 22);
      ctx.strokeRect(130, 86, 28, 22);
      break;
    }

    case 'watch_guard': {
      washCircle(ctx, 110, 74, 56, '#394c6e', 0.42);
      washCircle(ctx, 110, 88, 34, '#f5c767', 0.6);
      // Glowing camp lantern
      ctx.fillStyle = '#f7d97e';
      ctx.fillRect(96, 66, 28, 38);
      ctx.strokeRect(96, 66, 28, 38);
      ctx.fillStyle = '#4a3d31';
      ctx.beginPath();
      ctx.moveTo(90, 66);
      ctx.lineTo(110, 50);
      ctx.lineTo(130, 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(92, 104, 36, 8);
      ctx.strokeRect(92, 104, 36, 8);
      // Stars overhead
      ctx.fillStyle = '#fcf6e6';
      for (const [sx, sy] of [[62, 42], [152, 38], [164, 62], [74, 60]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'watch_clock': {
      washCircle(ctx, 110, 80, 48, '#e3be68', 0.42);
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath();
      ctx.arc(110, 82, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fcf6e6';
      ctx.beginPath();
      ctx.arc(110, 82, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(110, 82);
      ctx.lineTo(110, 64);
      ctx.moveTo(110, 82);
      ctx.lineTo(124, 88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(110, 40, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'watch_observe':
    case 'watch_step': {
      washCircle(ctx, 110, 78, 50, '#8cb89b', 0.38);
      // Binoculars
      ctx.fillStyle = '#4a433d';
      ctx.beginPath();
      ctx.arc(88, 82, 20, 0, Math.PI * 2);
      ctx.arc(132, 82, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7bb0c9';
      ctx.beginPath();
      ctx.arc(88, 82, 13, 0, Math.PI * 2);
      ctx.arc(132, 82, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'scale_climb': {
      washCircle(ctx, 110, 78, 56, '#9cb6c9', 0.38);
      // Sheer granite peak
      ctx.fillStyle = '#918b84';
      ctx.beginPath();
      ctx.moveTo(46, 134);
      ctx.lineTo(94, 34);
      ctx.lineTo(126, 52);
      ctx.lineTo(172, 134);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Climbing rope & tiny climber
      ctx.strokeStyle = '#c45c3e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 40);
      ctx.quadraticCurveTo(106, 76, 120, 116);
      ctx.stroke();
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath();
      ctx.arc(108, 76, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'scale_fish':
    case 'scale_scrape': {
      washEllipse(ctx, 110, 78, 58, 34, 0, '#72aec4', 0.42);
      ctx.fillStyle = '#89b8c7';
      ctx.beginPath();
      ctx.ellipse(104, 78, 38, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(140, 78);
      ctx.lineTo(164, 60);
      ctx.lineTo(160, 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Overlapping scales
      ctx.lineWidth = 1.4;
      for (const sx of [90, 102, 114]) {
        ctx.beginPath();
        ctx.arc(sx, 78, 7, -1.1, 1.1);
        ctx.stroke();
      }
      break;
    }

    case 'scale_weigh': {
      washCircle(ctx, 110, 78, 52, '#dfc07a', 0.38);
      ctx.beginPath();
      ctx.moveTo(110, 36);
      ctx.lineTo(110, 124);
      ctx.moveTo(86, 124);
      ctx.lineTo(134, 124);
      ctx.moveTo(64, 52);
      ctx.lineTo(156, 52);
      ctx.stroke();
      // Hanging pans
      for (const px of [64, 156]) {
        ctx.beginPath();
        ctx.moveTo(px, 52);
        ctx.lineTo(px - 14, 92);
        ctx.moveTo(px, 52);
        ctx.lineTo(px + 14, 92);
        ctx.stroke();
        ctx.fillStyle = '#d4a64a';
        ctx.beginPath();
        ctx.arc(px, 92, 16, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'current_river': {
      washEllipse(ctx, 110, 86, 68, 42, -0.08, '#4a9bbf', 0.48);
      // Swirling river lines
      ctx.strokeStyle = '#1f5e7a';
      ctx.lineWidth = 2.2;
      for (const y of [56, 76, 98, 116]) {
        ctx.beginPath();
        ctx.moveTo(42, y);
        ctx.bezierCurveTo(84, y - 14, 136, y + 14, 178, y - 4);
        ctx.stroke();
      }
      // Small wooden raft
      ctx.fillStyle = '#b57c46';
      ctx.strokeStyle = INK;
      ctx.save();
      ctx.translate(110, 78);
      ctx.rotate(-0.15);
      ctx.fillRect(-20, -10, 40, 20);
      ctx.strokeRect(-20, -10, 40, 20);
      ctx.restore();
      break;
    }

    case 'current_electric': {
      washCircle(ctx, 110, 78, 50, '#f2d06b', 0.48);
      ctx.fillStyle = '#f5c242';
      ctx.beginPath();
      ctx.moveTo(118, 30);
      ctx.lineTo(84, 82);
      ctx.lineTo(108, 82);
      ctx.lineTo(98, 128);
      ctx.lineTo(138, 72);
      ctx.lineTo(112, 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'current_today':
    case 'current_map': {
      washCircle(ctx, 110, 78, 50, '#d9b589', 0.38);
      ctx.fillStyle = '#faf4e6';
      ctx.fillRect(72, 42, 76, 76);
      ctx.strokeRect(72, 42, 76, 76);
      ctx.fillStyle = '#b84637';
      ctx.fillRect(72, 42, 76, 20);
      ctx.strokeRect(72, 42, 76, 20);
      ctx.fillStyle = INK;
      ctx.font = 'bold 18px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('NOW', 110, 96);
      break;
    }

    case 'pitch_tent': {
      washEllipse(ctx, 110, 108, 66, 24, 0, '#78a363', 0.45);
      washCircle(ctx, 110, 62, 44, '#e6b87d', 0.35);
      // Canvas A-frame tent
      ctx.fillStyle = '#efe2c0';
      ctx.beginPath();
      ctx.moveTo(110, 40);
      ctx.lineTo(58, 114);
      ctx.lineTo(162, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tent opening
      ctx.fillStyle = '#5c4938';
      ctx.beginPath();
      ctx.moveTo(110, 68);
      ctx.lineTo(92, 114);
      ctx.lineTo(128, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Guy ropes & stakes
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(58, 114);
      ctx.lineTo(44, 120);
      ctx.moveTo(162, 114);
      ctx.lineTo(176, 120);
      ctx.stroke();
      break;
    }

    case 'pitch_tar': {
      washCircle(ctx, 110, 78, 48, '#7a7570', 0.38);
      ctx.fillStyle = '#8c7a66';
      ctx.fillRect(78, 56, 64, 62);
      ctx.strokeRect(78, 56, 64, 62);
      // Thick black pitch dripping over rim
      ctx.fillStyle = '#262321';
      ctx.beginPath();
      ctx.ellipse(110, 56, 32, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(92, 58);
      ctx.quadraticCurveTo(96, 94, 104, 86);
      ctx.quadraticCurveTo(108, 72, 114, 98);
      ctx.quadraticCurveTo(122, 82, 126, 60);
      ctx.fill();
      break;
    }

    case 'pitch_music': {
      washCircle(ctx, 110, 78, 50, '#d9a3b8', 0.36);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(86, 98, 11, 8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(134, 86, 11, 8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(95, 96);
      ctx.lineTo(95, 46);
      ctx.lineTo(143, 36);
      ctx.lineTo(143, 84);
      ctx.stroke();
      break;
    }

    case 'pitch_throw': {
      washCircle(ctx, 110, 78, 50, '#96bdd4', 0.38);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(46, 106);
      ctx.quadraticCurveTo(104, 38, 158, 66);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#a3998b';
      ctx.beginPath();
      ctx.arc(158, 66, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'pound_rain': {
      washCircle(ctx, 110, 74, 56, '#6d8ca8', 0.42);
      // Tin cabin roof
      ctx.fillStyle = '#8b99a3';
      ctx.beginPath();
      ctx.moveTo(44, 116);
      ctx.lineTo(110, 72);
      ctx.lineTo(176, 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Heavy slanted rain streaks
      ctx.strokeStyle = '#2d5c82';
      ctx.lineWidth = 2.2;
      for (const [rx, ry] of [
        [68, 34], [92, 26], [116, 30], [140, 28], [160, 40],
        [78, 60], [104, 52], [130, 56], [150, 68],
      ]) {
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 20);
        ctx.stroke();
      }
      break;
    }

    case 'pound_weight': {
      washCircle(ctx, 110, 82, 48, '#a69d92', 0.4);
      ctx.fillStyle = '#4c4946';
      ctx.beginPath();
      ctx.moveTo(76, 118);
      ctx.lineTo(86, 62);
      ctx.lineTo(134, 62);
      ctx.lineTo(144, 118);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(110, 52, 12, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#f5e7c4';
      ctx.font = 'bold 16px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('1 LB', 110, 98);
      break;
    }

    case 'pound_kennel':
    case 'pound_grind': {
      washCircle(ctx, 110, 82, 48, '#c7a47b', 0.4);
      // Stone mortar & pestle
      ctx.fillStyle = '#8f877d';
      ctx.beginPath();
      ctx.arc(110, 84, 32, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b5ab9e';
      ctx.save();
      ctx.translate(124, 66);
      ctx.rotate(0.45);
      ctx.fillRect(-6, -24, 12, 44);
      ctx.strokeRect(-6, -24, 12, 44);
      ctx.restore();
      break;
    }
  }
}

export class WatercolorSketchCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: SketchState = {
    sketchId: null,
    reveal: 0,
    wrongCross: 0,
    isWrong: false,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for watercolor sketch canvas.');
    }
    this.ctx = ctx;
    this.render();
  }

  public clear(): void {
    this.state = { sketchId: null, reveal: 0, wrongCross: 0, isWrong: false };
    this.render();
  }

  public showSketch(sketchId: SketchId, isWrong: boolean): void {
    this.state = {
      sketchId,
      reveal: 0.05,
      wrongCross: 0,
      isWrong,
    };
    this.render();
  }

  public update(dt: number): void {
    let dirty = false;
    if (this.state.sketchId && this.state.reveal < 1) {
      this.state.reveal = Math.min(1, this.state.reveal + dt * 2.6);
      dirty = true;
    }
    if (this.state.isWrong && this.state.reveal >= 0.72 && this.state.wrongCross < 1) {
      this.state.wrongCross = Math.min(1, this.state.wrongCross + dt * 3.4);
      dirty = true;
    }
    if (dirty) {
      this.render();
    }
  }

  public render(): void {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;
    drawPaperBackdrop(ctx, w, h);

    if (!this.state.sketchId) {
      drawPlaceholder(ctx, w, h);
      return;
    }

    ctx.save();
    // Smooth watercolor brush wipe from left-to-right + gentle alpha fade
    ctx.beginPath();
    ctx.rect(0, 0, w * Math.min(1, this.state.reveal * 1.15), h);
    ctx.clip();
    ctx.globalAlpha = Math.min(1, this.state.reveal * 1.25);
    ctx.scale(w / 220, h / 156);
    drawIllustration(ctx, this.state.sketchId);
    ctx.restore();

    // Red-ink hand-drawn X scribble when the sense was wrong
    if (this.state.isWrong && this.state.wrongCross > 0) {
      const p = this.state.wrongCross;
      ctx.save();
      ctx.strokeStyle = RED_INK;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.85;
      const p1 = Math.min(1, p * 2);
      ctx.beginPath();
      ctx.moveTo(w * 0.22, h * 0.2);
      ctx.lineTo(w * (0.22 + 0.56 * p1), h * (0.2 + 0.6 * p1));
      ctx.stroke();

      if (p > 0.5) {
        const p2 = (p - 0.5) * 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.78, h * 0.2);
        ctx.lineTo(w * (0.78 - 0.56 * p2), h * (0.2 + 0.6 * p2));
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
