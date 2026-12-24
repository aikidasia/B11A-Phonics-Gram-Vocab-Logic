import Phaser from 'phaser';
import { IconId } from './types';

const ICON_SIZE = 128;

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke = '#2c1a0e',
  lw = 4
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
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
  stroke = '#2c1a0e',
  lw = 4
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, fill: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(-22, 6, 18, 0, Math.PI * 2);
  ctx.arc(0, -6, 23, 0, Math.PI * 2);
  ctx.arc(24, 5, 17, 0, Math.PI * 2);
  ctx.rect(-22, 2, 46, 22);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 4 / scale;
  ctx.beginPath();
  ctx.arc(-22, 6, 18, Math.PI * 0.5, Math.PI * 1.65);
  ctx.arc(0, -6, 23, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(24, 5, 17, Math.PI * 1.35, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function renderIcon(ctx: CanvasRenderingContext2D, id: IconId): void {
  ctx.clearRect(0, 0, ICON_SIZE, ICON_SIZE);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft circular storybook backing medallion
  drawCircle(ctx, 64, 64, 56, '#f4e7c6', '#c69a47', 4);

  switch (id) {
    case 'sun_ocean': {
      // Sun rays + bright sun
      ctx.strokeStyle = '#e58e1a';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 24, 42 + Math.sin(a) * 24);
        ctx.lineTo(64 + Math.cos(a) * 33, 42 + Math.sin(a) * 33);
        ctx.stroke();
      }
      drawCircle(ctx, 64, 42, 18, '#ffd23f', '#2c1a0e', 4);
      // Ocean waves
      ctx.beginPath();
      ctx.moveTo(22, 82);
      ctx.quadraticCurveTo(36, 70, 50, 82);
      ctx.quadraticCurveTo(64, 94, 78, 82);
      ctx.quadraticCurveTo(92, 70, 106, 82);
      ctx.lineTo(106, 102);
      ctx.lineTo(22, 102);
      ctx.closePath();
      ctx.fillStyle = '#2b95d6';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'vapor': {
      // Water puddle at bottom
      ctx.beginPath();
      ctx.ellipse(64, 96, 36, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#38a3e0';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Rising wavy steam arrows
      for (const ox of [42, 64, 86]) {
        ctx.beginPath();
        ctx.moveTo(ox, 84);
        ctx.bezierCurveTo(ox - 10, 68, ox + 10, 54, ox, 34);
        ctx.strokeStyle = '#4aa8c9';
        ctx.lineWidth = 6;
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(ox - 7, 42);
        ctx.lineTo(ox, 30);
        ctx.lineTo(ox + 7, 42);
        ctx.strokeStyle = '#2c1a0e';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }

    case 'clouds': {
      drawCloud(ctx, 56, 54, 0.95, '#d9eef7');
      drawCloud(ctx, 74, 74, 0.85, '#ffffff');
      break;
    }

    case 'rain_garden': {
      drawCloud(ctx, 64, 38, 0.8, '#9ec4d9');
      // Raindrops
      ctx.strokeStyle = '#2b88c9';
      ctx.lineWidth = 4.5;
      for (const rx of [44, 64, 84]) {
        ctx.beginPath();
        ctx.moveTo(rx, 60);
        ctx.lineTo(rx - 4, 74);
        ctx.stroke();
      }
      // Little green sprout at bottom
      ctx.strokeStyle = '#2b8a3e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(64, 104);
      ctx.lineTo(64, 82);
      ctx.stroke();
      ctx.fillStyle = '#51cf66';
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(54, 86, 10, 6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(74, 86, 10, 6, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'timer': {
      // Kitchen timer clock with red X
      drawCircle(ctx, 64, 66, 32, '#fff8e8', '#2c1a0e', 4.5);
      drawRoundedRect(ctx, 54, 24, 20, 10, 4, '#d9483b');
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(64, 66);
      ctx.lineTo(64, 46);
      ctx.moveTo(64, 66);
      ctx.lineTo(80, 66);
      ctx.stroke();
      // Red slash/X badge
      drawCircle(ctx, 90, 90, 16, '#d9483b', '#2c1a0e', 3.5);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(83, 83);
      ctx.lineTo(97, 97);
      ctx.moveTo(97, 83);
      ctx.lineTo(83, 97);
      ctx.stroke();
      break;
    }

    case 'cookies_oven': {
      // Oven door
      drawRoundedRect(ctx, 26, 36, 76, 62, 10, '#cf6a3a');
      drawRoundedRect(ctx, 36, 52, 56, 36, 6, '#3b2416');
      // Glowing warm interior + dark cookies
      drawRoundedRect(ctx, 40, 56, 48, 28, 4, '#ff922b', '#2c1a0e', 2.5);
      drawCircle(ctx, 54, 72, 7, '#4a2b18', '#2c1a0e', 2);
      drawCircle(ctx, 74, 72, 7, '#4a2b18', '#2c1a0e', 2);
      // Wisp of smoke
      ctx.strokeStyle = '#777';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(56, 34);
      ctx.quadraticCurveTo(48, 24, 58, 18);
      ctx.moveTo(74, 34);
      ctx.quadraticCurveTo(82, 24, 72, 18);
      ctx.stroke();
      break;
    }

    case 'smoke_alarm': {
      drawCircle(ctx, 64, 64, 28, '#f1f3f5', '#2c1a0e', 4.5);
      drawCircle(ctx, 64, 64, 10, '#e03131', '#2c1a0e', 3);
      // Loud sound waves
      ctx.strokeStyle = '#e03131';
      ctx.lineWidth = 4.5;
      for (const r of [38, 47]) {
        ctx.beginPath();
        ctx.arc(64, 64, r, -0.5, 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(64, 64, r, Math.PI - 0.5, Math.PI + 0.5);
        ctx.stroke();
      }
      break;
    }

    case 'open_window': {
      // Sky frame
      drawRoundedRect(ctx, 30, 28, 68, 70, 6, '#8ce0ff');
      // Window shutters opened wide
      drawRoundedRect(ctx, 20, 28, 18, 70, 4, '#b86b35');
      drawRoundedRect(ctx, 90, 28, 18, 70, 4, '#b86b35');
      // Fresh breeze swirls
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(42, 52);
      ctx.quadraticCurveTo(64, 42, 82, 52);
      ctx.moveTo(42, 72);
      ctx.quadraticCurveTo(64, 62, 82, 72);
      ctx.stroke();
      break;
    }

    case 'flower': {
      // Green stem
      ctx.strokeStyle = '#2f9e44';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.lineTo(64, 104);
      ctx.stroke();
      // Petals
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        drawCircle(ctx, 64 + Math.cos(a) * 20, 52 + Math.sin(a) * 20, 13, '#ff6b9d', '#2c1a0e', 3.5);
      }
      drawCircle(ctx, 64, 52, 13, '#ffd43b', '#2c1a0e', 3.5);
      break;
    }

    case 'bee': {
      // Wings
      ctx.fillStyle = '#e7f5ff';
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(54, 44, 14, 10, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(72, 44, 14, 10, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Striped body
      ctx.beginPath();
      ctx.ellipse(64, 68, 28, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fcc419';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2c1a0e';
      ctx.fillRect(54, 50, 7, 36);
      ctx.fillRect(68, 50, 7, 36);
      // Eye
      drawCircle(ctx, 46, 64, 3.5, '#2c1a0e', '#2c1a0e', 0);
      break;
    }

    case 'pollen': {
      // Golden pollen puffs + sparkles
      drawCircle(ctx, 64, 64, 16, '#ffd43b', '#2c1a0e', 3.5);
      drawCircle(ctx, 40, 54, 11, '#fab005', '#2c1a0e', 3);
      drawCircle(ctx, 88, 56, 12, '#ffe066', '#2c1a0e', 3);
      drawCircle(ctx, 50, 86, 10, '#ffe066', '#2c1a0e', 3);
      drawCircle(ctx, 80, 84, 11, '#fab005', '#2c1a0e', 3);
      drawCircle(ctx, 64, 38, 9, '#fff3bf', '#2c1a0e', 2.5);
      break;
    }

    case 'apple': {
      // Red apple
      ctx.beginPath();
      ctx.arc(54, 70, 24, 0, Math.PI * 2);
      ctx.arc(74, 70, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#e03131';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 48);
      ctx.bezierCurveTo(44, 38, 26, 56, 36, 84);
      ctx.bezierCurveTo(44, 102, 58, 98, 64, 92);
      ctx.bezierCurveTo(70, 98, 84, 102, 92, 84);
      ctx.bezierCurveTo(102, 56, 84, 38, 64, 48);
      ctx.fillStyle = '#e03131';
      ctx.fill();
      ctx.stroke();
      // Stem & leaf
      ctx.strokeStyle = '#5c341d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(64, 48);
      ctx.lineTo(66, 30);
      ctx.stroke();
      ctx.fillStyle = '#40c057';
      ctx.beginPath();
      ctx.ellipse(78, 36, 11, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 'passing_cloud': {
      drawCloud(ctx, 64, 62, 1.05, '#e9ecef');
      // Motion lines
      ctx.strokeStyle = '#868e96';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(20, 56);
      ctx.lineTo(34, 56);
      ctx.moveTo(16, 68);
      ctx.lineTo(30, 68);
      ctx.stroke();
      break;
    }

    case 'squirrel': {
      // Fluffy tail
      ctx.beginPath();
      ctx.ellipse(82, 58, 18, 28, 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#b85d28';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Body & head
      drawCircle(ctx, 56, 76, 18, '#cf7038', '#2c1a0e', 4);
      drawCircle(ctx, 52, 48, 14, '#cf7038', '#2c1a0e', 4);
      drawCircle(ctx, 47, 45, 3, '#2c1a0e', '#2c1a0e', 0);
      break;
    }

    case 'rain_hill': {
      // Bare brown hill
      ctx.beginPath();
      ctx.moveTo(20, 100);
      ctx.quadraticCurveTo(64, 46, 108, 100);
      ctx.closePath();
      ctx.fillStyle = '#a86b3c';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Heavy rain
      drawCloud(ctx, 64, 34, 0.72, '#829ab1');
      ctx.strokeStyle = '#1c7ed6';
      ctx.lineWidth = 4;
      for (const rx of [42, 56, 70, 84]) {
        ctx.beginPath();
        ctx.moveTo(rx, 50);
        ctx.lineTo(rx - 5, 66);
        ctx.stroke();
      }
      break;
    }

    case 'wash_soil': {
      // Sloped brown dirt sliding down with water streaks
      ctx.beginPath();
      ctx.moveTo(22, 40);
      ctx.lineTo(104, 92);
      ctx.lineTo(22, 96);
      ctx.closePath();
      ctx.fillStyle = '#9c5c2b';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Rolling pebbles
      drawCircle(ctx, 68, 56, 8, '#7a441d', '#2c1a0e', 3);
      drawCircle(ctx, 84, 68, 9, '#7a441d', '#2c1a0e', 3);
      drawCircle(ctx, 94, 82, 7, '#4dabf7', '#2c1a0e', 3);
      break;
    }

    case 'muddy_stream': {
      // Swirly brown-tan river
      ctx.beginPath();
      ctx.moveTo(20, 62);
      ctx.quadraticCurveTo(44, 48, 64, 62);
      ctx.quadraticCurveTo(84, 76, 108, 62);
      ctx.lineTo(108, 92);
      ctx.quadraticCurveTo(84, 106, 64, 92);
      ctx.quadraticCurveTo(44, 78, 20, 92);
      ctx.closePath();
      ctx.fillStyle = '#9c6631';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Muddy ripples
      ctx.strokeStyle = '#d4a373';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(36, 74);
      ctx.lineTo(56, 74);
      ctx.moveTo(68, 82);
      ctx.lineTo(90, 82);
      ctx.stroke();
      break;
    }

    case 'fish': {
      // Clear blue pool + bright orange fish
      ctx.beginPath();
      ctx.ellipse(64, 64, 40, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#a5d8ff';
      ctx.fill();
      // Fish tail
      ctx.beginPath();
      ctx.moveTo(78, 64);
      ctx.lineTo(98, 48);
      ctx.lineTo(98, 80);
      ctx.closePath();
      ctx.fillStyle = '#ff922b';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Fish body
      ctx.beginPath();
      ctx.ellipse(58, 64, 24, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ff922b';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 46, 60, 3.5, '#2c1a0e', '#2c1a0e', 0);
      break;
    }

    case 'frog': {
      // Cute green frog
      drawCircle(ctx, 50, 46, 10, '#51cf66', '#2c1a0e', 3.5);
      drawCircle(ctx, 78, 46, 10, '#51cf66', '#2c1a0e', 3.5);
      drawCircle(ctx, 50, 46, 4, '#2c1a0e', '#2c1a0e', 0);
      drawCircle(ctx, 78, 46, 4, '#2c1a0e', '#2c1a0e', 0);
      ctx.beginPath();
      ctx.ellipse(64, 72, 28, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#40c057';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'raincoat': {
      // Yellow hooded raincoat
      drawCircle(ctx, 64, 42, 16, '#ffd43b', '#2c1a0e', 4);
      ctx.beginPath();
      ctx.moveTo(46, 54);
      ctx.lineTo(82, 54);
      ctx.lineTo(92, 98);
      ctx.lineTo(36, 98);
      ctx.closePath();
      ctx.fillStyle = '#ffd43b';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(64, 54);
      ctx.lineTo(64, 98);
      ctx.stroke();
      break;
    }

    case 'flood_road': {
      // Road flooded with blue puddles
      ctx.beginPath();
      ctx.moveTo(42, 30);
      ctx.lineTo(86, 30);
      ctx.lineTo(106, 98);
      ctx.lineTo(22, 98);
      ctx.closePath();
      ctx.fillStyle = '#8b5e3c';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(64, 76, 34, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#339af0';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'stuck_wagon': {
      // Wooden wagon tilted in brown mud
      ctx.save();
      ctx.translate(64, 62);
      ctx.rotate(-0.18);
      drawRoundedRect(ctx, -30, -20, 60, 28, 6, '#c97a3b');
      drawCircle(ctx, -18, 12, 12, '#7c4a2a', '#2c1a0e', 4);
      drawCircle(ctx, 18, 12, 12, '#7c4a2a', '#2c1a0e', 4);
      ctx.restore();
      // Mud blob over bottom
      ctx.beginPath();
      ctx.ellipse(64, 90, 38, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6e4220';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      break;
    }

    case 'flat_stones': {
      // Neat cobblestone pattern
      drawRoundedRect(ctx, 26, 44, 34, 22, 8, '#adb5bd');
      drawRoundedRect(ctx, 64, 44, 38, 22, 8, '#ced4da');
      drawRoundedRect(ctx, 22, 70, 42, 22, 8, '#ced4da');
      drawRoundedRect(ctx, 68, 70, 36, 22, 8, '#868e96');
      break;
    }

    case 'market_cart': {
      // Smooth rolling cart with motion lines
      drawRoundedRect(ctx, 34, 40, 58, 30, 6, '#e09145');
      drawCircle(ctx, 48, 78, 13, '#7c4a2a', '#2c1a0e', 4);
      drawCircle(ctx, 78, 78, 13, '#7c4a2a', '#2c1a0e', 4);
      // Green road line
      ctx.strokeStyle = '#2f9e44';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(22, 94);
      ctx.lineTo(106, 94);
      ctx.stroke();
      break;
    }

    case 'town_clock': {
      drawCircle(ctx, 64, 64, 34, '#fff4d6', '#875b14', 6);
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.lineTo(64, 38);
      ctx.moveTo(64, 64);
      ctx.lineTo(64, 44);
      ctx.stroke();
      break;
    }

    case 'warm_bread': {
      ctx.beginPath();
      ctx.ellipse(64, 70, 36, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e09f3e';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Score marks
      ctx.strokeStyle = '#9c5c1a';
      ctx.lineWidth = 4;
      for (const ox of [48, 64, 80]) {
        ctx.beginPath();
        ctx.moveTo(ox - 5, 58);
        ctx.lineTo(ox + 5, 68);
        ctx.stroke();
      }
      break;
    }

    case 'marble_ramp': {
      // Wooden ramp
      ctx.beginPath();
      ctx.moveTo(22, 42);
      ctx.lineTo(104, 88);
      ctx.lineTo(104, 100);
      ctx.lineTo(22, 56);
      ctx.closePath();
      ctx.fillStyle = '#b56e35';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Shiny blue glass marble
      drawCircle(ctx, 56, 46, 15, '#339af0', '#2c1a0e', 4);
      drawCircle(ctx, 51, 41, 4, '#ffffff', '#ffffff', 0);
      break;
    }

    case 'lever': {
      // Triangle fulcrum + brass lever bar
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.lineTo(44, 96);
      ctx.lineTo(84, 96);
      ctx.closePath();
      ctx.fillStyle = '#c9922c';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#e5a832';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(26, 74);
      ctx.lineTo(102, 46);
      ctx.stroke();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(26, 74);
      ctx.lineTo(102, 46);
      ctx.stroke();
      break;
    }

    case 'watering_can': {
      // Tilted watering can
      ctx.save();
      ctx.translate(64, 64);
      ctx.rotate(-0.35);
      drawRoundedRect(ctx, -22, -16, 40, 34, 8, '#38b2ac');
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(18, -4);
      ctx.lineTo(38, -16);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'water_seeds': {
      // Soil mound + water drops + seeds
      ctx.beginPath();
      ctx.ellipse(64, 90, 38, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7c4a2a';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Drops
      for (const rx of [48, 64, 80]) {
        drawCircle(ctx, rx, 48, 7, '#339af0', '#2c1a0e', 3);
      }
      drawCircle(ctx, 52, 88, 5, '#e9c46a', '#2c1a0e', 2);
      drawCircle(ctx, 74, 88, 5, '#e9c46a', '#2c1a0e', 2);
      break;
    }

    case 'sprouts': {
      // Lush green sprouts popping from soil
      ctx.beginPath();
      ctx.ellipse(64, 96, 36, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7c4a2a';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = '#2b8a3e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 92);
      ctx.lineTo(64, 48);
      ctx.stroke();
      ctx.fillStyle = '#51cf66';
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(48, 56, 16, 10, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(80, 56, 16, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'nap_cat': {
      // Curled sleeping orange cat
      ctx.beginPath();
      ctx.ellipse(66, 76, 30, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f59f00';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      drawCircle(ctx, 48, 62, 15, '#f59f00', '#2c1a0e', 4);
      // Zzz
      ctx.fillStyle = '#495057';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Zzz', 68, 44);
      break;
    }

    case 'street_bell': {
      // Distant bell
      ctx.beginPath();
      ctx.moveTo(64, 34);
      ctx.bezierCurveTo(42, 36, 38, 66, 32, 82);
      ctx.lineTo(96, 82);
      ctx.bezierCurveTo(90, 66, 86, 36, 64, 34);
      ctx.closePath();
      ctx.fillStyle = '#f5c95c';
      ctx.fill();
      ctx.strokeStyle = '#2c1a0e';
      ctx.lineWidth = 4;
      ctx.stroke();
      drawCircle(ctx, 64, 86, 8, '#875b14', '#2c1a0e', 3.5);
      break;
    }
  }
}

export function registerEventIcons(scene: Phaser.Scene): void {
  const allIcons: IconId[] = [
    'sun_ocean', 'vapor', 'clouds', 'rain_garden',
    'timer', 'cookies_oven', 'smoke_alarm', 'open_window',
    'flower', 'bee', 'pollen', 'apple', 'passing_cloud', 'squirrel',
    'rain_hill', 'wash_soil', 'muddy_stream', 'fish', 'frog', 'raincoat',
    'flood_road', 'stuck_wagon', 'flat_stones', 'market_cart', 'town_clock', 'warm_bread',
    'marble_ramp', 'lever', 'watering_can', 'water_seeds', 'sprouts', 'nap_cat', 'street_bell',
  ];

  for (const id of allIcons) {
    const key = `icon_${id}`;
    if (scene.textures.exists(key)) continue;
    const canvasTex = scene.textures.createCanvas(key, ICON_SIZE, ICON_SIZE);
    if (!canvasTex) continue;
    const ctx = canvasTex.getContext();
    renderIcon(ctx, id);
    canvasTex.refresh();
  }

  // Soft particle textures (spark & confetti)
  if (!scene.textures.exists('particle_spark')) {
    const c = scene.textures.createCanvas('particle_spark', 32, 32);
    if (c) {
      const ctx = c.getContext();
      const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
      grad.addColorStop(0, 'rgba(255, 255, 220, 1)');
      grad.addColorStop(0.5, 'rgba(255, 210, 80, 0.9)');
      grad.addColorStop(1, 'rgba(255, 160, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
      c.refresh();
    }
  }

  if (!scene.textures.exists('particle_confetti')) {
    const c = scene.textures.createCanvas('particle_confetti', 16, 16);
    if (c) {
      const ctx = c.getContext();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 4, 12, 8);
      c.refresh();
    }
  }
}
