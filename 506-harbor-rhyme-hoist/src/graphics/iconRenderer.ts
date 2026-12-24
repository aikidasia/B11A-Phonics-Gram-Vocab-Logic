import Phaser from 'phaser';

/**
 * Generates and caches crisp 128x128 storybook-style vector illustrations
 * for each Pre-K to Grade 1 vocabulary word so every crate's picture is
 * unmistakable and high-contrast.
 */
export function ensureCrateIconTexture(scene: Phaser.Scene, iconKey: string): string {
  const texKey = `icon_${iconKey}`;
  if (scene.textures.exists(texKey)) {
    return texKey;
  }

  const size = 128;
  const canvasTex = scene.textures.createCanvas(texKey, size, size);
  if (!canvasTex) return texKey;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, size, size);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  drawIcon(ctx, iconKey);
  canvasTex.refresh();
  return texKey;
}

function drawIcon(ctx: CanvasRenderingContext2D, key: string): void {
  const ink = '#243040';

  const circle = (x: number, y: number, r: number, fill: string, stroke = ink, lw = 4) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  const roundRect = (x: number, y: number, w: number, h: number, r: number, fill: string, lw = 4) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  switch (key) {
    case 'light': {
      // Glowing lightbulb
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + (i * Math.PI) / 5;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 34, 48 + Math.sin(a) * 34);
        ctx.lineTo(64 + Math.cos(a) * 46, 48 + Math.sin(a) * 46);
        ctx.stroke();
      }
      circle(64, 52, 26, '#fde047', ink, 4);
      roundRect(50, 72, 28, 20, 5, '#94a3b8', 4);
      roundRect(54, 92, 20, 10, 4, '#64748b', 4);
      circle(56, 44, 7, '#fef9c3', '', 0);
      break;
    }

    case 'night': {
      // Crescent moon + stars on dark sky badge
      circle(64, 64, 48, '#1e3a5f', ink, 4);
      ctx.beginPath();
      ctx.arc(58, 62, 28, 0.3, Math.PI * 1.85);
      ctx.arc(72, 56, 22, Math.PI * 1.75, 0.45, true);
      ctx.closePath();
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(88, 42, 4, '#fff', '', 0);
      circle(94, 68, 3.5, '#fef08a', '', 0);
      circle(78, 88, 3, '#fff', '', 0);
      break;
    }

    case 'kite': {
      // Diamond kite with tail & bows
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.lineTo(96, 52);
      ctx.lineTo(64, 88);
      ctx.lineTo(32, 52);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Quadrant colors
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.lineTo(96, 52);
      ctx.lineTo(64, 52);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(64, 52);
      ctx.lineTo(32, 52);
      ctx.lineTo(64, 88);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.lineTo(64, 88);
      ctx.moveTo(32, 52);
      ctx.lineTo(96, 52);
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(64, 88);
      ctx.quadraticCurveTo(82, 102, 58, 114);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(72, 100, 5, '#22c55e', ink, 2);
      break;
    }

    case 'bright': {
      // Radiant sunny star
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30);
        ctx.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
        ctx.stroke();
      }
      circle(64, 64, 28, '#fde047', ink, 4);
      circle(54, 58, 4, ink, '', 0);
      circle(74, 58, 4, ink, '', 0);
      ctx.beginPath();
      ctx.arc(64, 66, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      break;
    }

    case 'knight': {
      // Friendly knight helmet with red plume
      ctx.beginPath();
      ctx.ellipse(64, 28, 22, 14, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(36, 36, 56, 62, 22, '#cbd5e1', 4);
      roundRect(44, 58, 40, 14, 5, '#1e293b', 3);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64, 36);
      ctx.lineTo(64, 98);
      ctx.stroke();
      break;
    }

    case 'eight': {
      // Big bold number 8
      circle(64, 64, 48, '#e0f2fe', ink, 4);
      ctx.font = 'bold 76px "Lilita One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2563eb';
      ctx.fillText('8', 64, 67);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.strokeText('8', 64, 67);
      break;
    }

    case 'weight': {
      // Kettlebell weight
      ctx.beginPath();
      ctx.arc(64, 42, 18, Math.PI, 0);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 10;
      ctx.stroke();
      circle(64, 74, 30, '#334155', ink, 4);
      ctx.font = 'bold 24px "Lilita One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('10', 64, 76);
      break;
    }

    case 'cake': {
      // Birthday cake with candle
      roundRect(26, 58, 76, 46, 10, '#f472b6', 4);
      roundRect(26, 54, 76, 18, 8, '#fef3c7', 4);
      roundRect(58, 28, 12, 26, 3, '#38bdf8', 3);
      ctx.beginPath();
      ctx.ellipse(64, 20, 7, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(44, 82, 5, '#fde047', '', 0);
      circle(64, 84, 5, '#38bdf8', '', 0);
      circle(84, 82, 5, '#4ade80', '', 0);
      break;
    }

    case 'snake': {
      // Friendly green S-shaped snake
      ctx.beginPath();
      ctx.moveTo(32, 92);
      ctx.bezierCurveTo(24, 64, 96, 76, 86, 46);
      ctx.bezierCurveTo(80, 28, 44, 30, 44, 42);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      circle(44, 40, 15, '#22c55e', ink, 4);
      circle(39, 36, 3.5, '#fff', '', 0);
      circle(39, 36, 2, ink, '', 0);
      // Little red tongue
      ctx.beginPath();
      ctx.moveTo(29, 44);
      ctx.lineTo(18, 48);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 'lake': {
      // Blue lake with shoreline & reeds
      circle(64, 66, 44, '#86efac', ink, 4);
      ctx.beginPath();
      ctx.ellipse(64, 70, 34, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(46, 66);
      ctx.lineTo(66, 66);
      ctx.moveTo(58, 78);
      ctx.lineTo(80, 78);
      ctx.stroke();
      break;
    }

    case 'rake': {
      // Garden rake
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(32, 24);
      ctx.lineTo(74, 76);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(52, 92);
      ctx.lineTo(96, 60);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const px = 54 + i * 10;
        const py = 90 - i * 7.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 10, py + 14);
        ctx.stroke();
      }
      break;
    }

    case 'bake': {
      // Warm pie/muffin in oven mitt / baking pan
      roundRect(22, 62, 84, 36, 10, '#94a3b8', 4);
      ctx.beginPath();
      ctx.ellipse(64, 62, 36, 18, 0, Math.PI, 0);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Steam puffs
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.5;
      for (const sx of [48, 64, 80]) {
        ctx.beginPath();
        ctx.moveTo(sx, 38);
        ctx.quadraticCurveTo(sx - 5, 28, sx + 4, 20);
        ctx.stroke();
      }
      break;
    }

    case 'have': {
      // Gift box held
      roundRect(30, 48, 68, 56, 8, '#a855f7', 4);
      roundRect(58, 48, 12, 56, 2, '#facc15', 3);
      roundRect(30, 70, 68, 12, 2, '#facc15', 3);
      circle(54, 38, 11, '#facc15', ink, 3);
      circle(74, 38, 11, '#facc15', ink, 3);
      break;
    }

    case 'said': {
      // Speech bubble
      roundRect(22, 28, 84, 56, 18, '#fef08a', 4);
      ctx.beginPath();
      ctx.moveTo(42, 84);
      ctx.lineTo(32, 104);
      ctx.lineTo(60, 84);
      ctx.closePath();
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(48, 56, 5, ink, '', 0);
      circle(64, 56, 5, ink, '', 0);
      circle(80, 56, 5, ink, '', 0);
      break;
    }

    case 'crown': {
      // Golden royal crown
      ctx.beginPath();
      ctx.moveTo(22, 92);
      ctx.lineTo(28, 38);
      ctx.lineTo(48, 62);
      ctx.lineTo(64, 28);
      ctx.lineTo(80, 62);
      ctx.lineTo(100, 38);
      ctx.lineTo(106, 92);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(64, 74, 7, '#ef4444', ink, 2.5);
      circle(40, 76, 5.5, '#38bdf8', ink, 2.5);
      circle(88, 76, 5.5, '#22c55e', ink, 2.5);
      break;
    }

    case 'clown': {
      // Cheerful clown face
      circle(30, 52, 16, '#f97316', ink, 3.5);
      circle(98, 52, 16, '#f97316', ink, 3.5);
      circle(64, 66, 32, '#fef3c7', ink, 4);
      // Party hat
      ctx.beginPath();
      ctx.moveTo(42, 42);
      ctx.lineTo(64, 14);
      ctx.lineTo(86, 42);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(64, 66, 9, '#ef4444', ink, 3);
      circle(52, 54, 4, ink, '', 0);
      circle(76, 54, 4, ink, '', 0);
      ctx.beginPath();
      ctx.arc(64, 74, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'town': {
      // Two cozy colorful houses
      roundRect(22, 60, 40, 42, 4, '#f87171', 4);
      ctx.beginPath();
      ctx.moveTo(16, 62);
      ctx.lineTo(42, 36);
      ctx.lineTo(68, 62);
      ctx.closePath();
      ctx.fillStyle = '#b91c1c';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(62, 52, 44, 50, 4, '#60a5fa', 4);
      ctx.beginPath();
      ctx.moveTo(56, 54);
      ctx.lineTo(84, 28);
      ctx.lineTo(112, 54);
      ctx.closePath();
      ctx.fillStyle = '#1d4ed8';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(76, 76, 16, 26, 3, '#fde047', 3);
      roundRect(35, 78, 14, 24, 3, '#fef3c7', 3);
      break;
    }

    case 'gown': {
      // Pretty storybook dress/gown
      ctx.beginPath();
      ctx.moveTo(48, 24);
      ctx.lineTo(80, 24);
      ctx.lineTo(74, 52);
      ctx.lineTo(100, 104);
      ctx.lineTo(28, 104);
      ctx.lineTo(54, 52);
      ctx.closePath();
      ctx.fillStyle = '#ec4899';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(50, 48, 28, 8, 3, '#fde047', 2.5);
      break;
    }

    case 'down': {
      // Big bold downward arrow
      ctx.beginPath();
      ctx.moveTo(48, 22);
      ctx.lineTo(80, 22);
      ctx.lineTo(80, 66);
      ctx.lineTo(100, 66);
      ctx.lineTo(64, 108);
      ctx.lineTo(28, 66);
      ctx.lineTo(48, 66);
      ctx.closePath();
      ctx.fillStyle = '#14b8a6';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'snow': {
      // Cheerful snowman
      circle(64, 84, 24, '#f8fafc', ink, 4);
      circle(64, 46, 18, '#f8fafc', ink, 4);
      circle(58, 42, 3, ink, '', 0);
      circle(70, 42, 3, ink, '', 0);
      ctx.beginPath();
      ctx.moveTo(64, 48);
      ctx.lineTo(78, 52);
      ctx.lineTo(64, 54);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      roundRect(46, 60, 36, 8, 4, '#ef4444', 3);
      break;
    }

    case 'crow': {
      // Black crow bird
      ctx.beginPath();
      ctx.ellipse(68, 72, 28, 20, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(48, 48, 17, '#1e293b', ink, 4);
      ctx.beginPath();
      ctx.moveTo(32, 46);
      ctx.lineTo(16, 52);
      ctx.lineTo(32, 56);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(44, 44, 3.5, '#fde047', '', 0);
      break;
    }

    case 'cat': {
      // Orange tabby cat face
      ctx.beginPath();
      ctx.moveTo(32, 56);
      ctx.lineTo(28, 22);
      ctx.lineTo(56, 40);
      ctx.closePath();
      ctx.fillStyle = '#fb923c';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(96, 56);
      ctx.lineTo(100, 22);
      ctx.lineTo(72, 40);
      ctx.closePath();
      ctx.fillStyle = '#fb923c';
      ctx.fill();
      ctx.stroke();
      circle(64, 68, 34, '#fb923c', ink, 4);
      circle(52, 62, 4.5, ink, '', 0);
      circle(76, 62, 4.5, ink, '', 0);
      circle(64, 72, 4, '#f43f5e', '', 0);
      break;
    }

    case 'hat': {
      // Sun hat / sailor hat
      ctx.beginPath();
      ctx.ellipse(64, 82, 48, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(38, 36, 52, 44, 18, '#facc15', 4);
      roundRect(38, 66, 52, 12, 3, '#ef4444', 3);
      break;
    }

    case 'bat': {
      // Cute purple bat
      ctx.beginPath();
      ctx.moveTo(64, 58);
      ctx.quadraticCurveTo(32, 30, 14, 62);
      ctx.quadraticCurveTo(36, 76, 64, 72);
      ctx.quadraticCurveTo(92, 76, 114, 62);
      ctx.quadraticCurveTo(96, 30, 64, 58);
      ctx.fillStyle = '#7c3aed';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(64, 62, 18, '#6d28d9', ink, 4);
      circle(57, 58, 4, '#fde047', '', 0);
      circle(71, 58, 4, '#fde047', '', 0);
      break;
    }

    case 'mat': {
      // Welcome doormat
      roundRect(18, 42, 92, 48, 8, '#d97706', 4);
      roundRect(28, 52, 72, 28, 4, '#fef3c7', 3);
      break;
    }

    case 'rat': {
      // Cute gray mouse/rat
      circle(42, 38, 16, '#94a3b8', ink, 4);
      circle(86, 38, 16, '#94a3b8', ink, 4);
      circle(42, 38, 8, '#fda4af', '', 0);
      circle(86, 38, 8, '#fda4af', '', 0);
      circle(64, 68, 28, '#cbd5e1', ink, 4);
      circle(54, 62, 4, ink, '', 0);
      circle(74, 62, 4, ink, '', 0);
      circle(64, 74, 5, '#fb7185', '', 0);
      break;
    }

    case 'car': {
      // Cheerful red car
      roundRect(20, 58, 88, 32, 10, '#ef4444', 4);
      roundRect(38, 36, 52, 26, 10, '#ef4444', 4);
      roundRect(45, 42, 38, 16, 4, '#bae6fd', 3);
      circle(40, 92, 12, '#334155', ink, 4);
      circle(88, 92, 12, '#334155', ink, 4);
      break;
    }

    case 'cap': {
      // Baseball cap
      ctx.beginPath();
      ctx.arc(58, 70, 32, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(54, 64, 56, 14, 7, '#1d4ed8', 4);
      break;
    }

    case 'hop': {
      // Happy green frog hopping
      circle(46, 42, 12, '#22c55e', ink, 4);
      circle(82, 42, 12, '#22c55e', ink, 4);
      circle(46, 42, 5, '#fff', '', 0);
      circle(82, 42, 5, '#fff', '', 0);
      circle(46, 42, 2.5, ink, '', 0);
      circle(82, 42, 2.5, ink, '', 0);
      ctx.beginPath();
      ctx.ellipse(64, 72, 34, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'mop': {
      // Wooden mop
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(64, 18);
      ctx.lineTo(64, 76);
      ctx.stroke();
      roundRect(34, 74, 60, 28, 12, '#e2e8f0', 4);
      break;
    }

    case 'top': {
      // Spinning toy top
      roundRect(58, 18, 12, 20, 4, '#f59e0b', 3);
      ctx.beginPath();
      ctx.moveTo(26, 48);
      ctx.lineTo(102, 48);
      ctx.lineTo(64, 108);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(34, 54, 60, 12, 4, '#facc15', 3);
      break;
    }

    case 'pop': {
      // Lollipop / soda pop
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.lineTo(64, 110);
      ctx.stroke();
      circle(64, 48, 28, '#ec4899', ink, 4);
      circle(64, 48, 16, '#fbcfe8', '#ec4899', 4);
      break;
    }

    case 'stop': {
      // Red octagon stop sign
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = 64 + Math.cos(a) * 44;
        const py = 64 + Math.sin(a) * 44;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.font = 'bold 26px "Lilita One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('STOP', 64, 66);
      break;
    }

    case 'dog': {
      // Friendly puppy face
      ctx.beginPath();
      ctx.ellipse(30, 62, 12, 24, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#92400e';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(98, 62, 12, 24, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#92400e';
      ctx.fill();
      ctx.stroke();
      circle(64, 64, 30, '#d97706', ink, 4);
      circle(52, 58, 4.5, ink, '', 0);
      circle(76, 58, 4.5, ink, '', 0);
      circle(64, 70, 6, ink, '', 0);
      break;
    }

    case 'box': {
      // Cardboard parcel box
      roundRect(26, 30, 76, 68, 6, '#d97706', 4);
      roundRect(54, 30, 20, 26, 2, '#fef3c7', 3);
      break;
    }

    case 'bug': {
      // Red ladybug
      circle(64, 36, 16, '#1e293b', ink, 4);
      circle(64, 70, 30, '#ef4444', ink, 4);
      ctx.beginPath();
      ctx.moveTo(64, 40);
      ctx.lineTo(64, 100);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      circle(50, 62, 5, ink, '', 0);
      circle(78, 62, 5, ink, '', 0);
      circle(52, 82, 5, ink, '', 0);
      circle(76, 82, 5, ink, '', 0);
      break;
    }

    case 'mug': {
      // Cocoa mug
      ctx.beginPath();
      ctx.arc(92, 68, 16, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 10;
      ctx.stroke();
      roundRect(30, 42, 60, 56, 10, '#38bdf8', 4);
      roundRect(36, 46, 48, 12, 5, '#78350f', 2);
      break;
    }

    case 'rug': {
      // Striped woven rug
      roundRect(22, 36, 84, 56, 8, '#ec4899', 4);
      roundRect(30, 48, 68, 12, 3, '#fde047', 2);
      roundRect(30, 68, 68, 12, 3, '#38bdf8', 2);
      break;
    }

    case 'jug': {
      // Water jug
      ctx.beginPath();
      ctx.arc(88, 62, 16, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 9;
      ctx.stroke();
      roundRect(48, 22, 32, 16, 4, '#2563eb', 4);
      roundRect(32, 38, 64, 66, 22, '#93c5fd', 4);
      break;
    }

    case 'hug': {
      // Warm heart
      ctx.beginPath();
      ctx.moveTo(64, 100);
      ctx.bezierCurveTo(18, 70, 20, 30, 48, 30);
      ctx.bezierCurveTo(58, 30, 64, 40, 64, 46);
      ctx.bezierCurveTo(64, 40, 70, 30, 80, 30);
      ctx.bezierCurveTo(108, 30, 110, 70, 64, 100);
      ctx.closePath();
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'sun': {
      // Bright sun
      circle(64, 64, 28, '#facc15', ink, 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34);
        ctx.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
        ctx.stroke();
      }
      break;
    }

    case 'cup': {
      // Yellow trophy/drink cup
      roundRect(36, 40, 56, 62, 10, '#facc15', 4);
      roundRect(32, 36, 64, 12, 5, '#fef08a', 4);
      break;
    }

    case 'pin': {
      // Red pushpin
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.lineTo(64, 108);
      ctx.stroke();
      roundRect(38, 52, 52, 16, 6, '#ef4444', 4);
      roundRect(46, 26, 36, 30, 8, '#ef4444', 4);
      break;
    }

    case 'fin': {
      // Dolphin/shark fin on wave
      ctx.beginPath();
      ctx.moveTo(30, 92);
      ctx.quadraticCurveTo(44, 26, 86, 26);
      ctx.quadraticCurveTo(74, 62, 92, 92);
      ctx.closePath();
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'bin': {
      // Recycling bin
      roundRect(34, 42, 60, 62, 8, '#22c55e', 4);
      roundRect(28, 30, 72, 14, 5, '#16a34a', 4);
      break;
    }

    case 'win': {
      // Golden trophy
      roundRect(42, 92, 44, 14, 4, '#b45309', 4);
      roundRect(56, 72, 16, 22, 2, '#facc15', 3);
      roundRect(34, 26, 60, 48, 16, '#facc15', 4);
      break;
    }

    case 'tin': {
      // Silver tin can
      roundRect(36, 32, 56, 68, 10, '#cbd5e1', 4);
      roundRect(36, 52, 56, 26, 2, '#38bdf8', 3);
      break;
    }

    case 'pine': {
      // Pine tree
      roundRect(56, 86, 16, 22, 3, '#92400e', 4);
      ctx.beginPath();
      ctx.moveTo(64, 18);
      ctx.lineTo(98, 88);
      ctx.lineTo(30, 88);
      ctx.closePath();
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'bed': {
      // Cozy bed
      roundRect(20, 44, 14, 56, 4, '#92400e', 4);
      roundRect(94, 58, 14, 42, 4, '#92400e', 4);
      roundRect(30, 62, 68, 28, 6, '#38bdf8', 4);
      roundRect(34, 50, 26, 14, 6, '#ffffff', 3);
      break;
    }

    case 'red': {
      // Red paint splash circle
      circle(64, 64, 40, '#ef4444', ink, 4);
      circle(50, 50, 10, '#fca5a5', '', 0);
      break;
    }

    case 'sled': {
      // Winter sled
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(22, 88);
      ctx.lineTo(96, 88);
      ctx.quadraticCurveTo(110, 88, 106, 68);
      ctx.stroke();
      roundRect(26, 58, 68, 16, 6, '#ef4444', 4);
      break;
    }

    case 'shed': {
      // Garden shed
      roundRect(28, 54, 72, 50, 4, '#d97706', 4);
      ctx.beginPath();
      ctx.moveTo(20, 56);
      ctx.lineTo(64, 24);
      ctx.lineTo(108, 56);
      ctx.closePath();
      ctx.fillStyle = '#b45309',
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(52, 70, 24, 34, 3, '#fef3c7', 3);
      break;
    }

    case 'bead': {
      // Colorful bead necklace
      const colors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ec4899'];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        circle(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 12, colors[i], ink, 3);
      }
      break;
    }

    case 'fan': {
      // Desk fan
      roundRect(44, 96, 40, 12, 5, '#64748b', 4);
      circle(64, 56, 36, '#e0f2fe', ink, 4);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.ellipse(64 + Math.cos(a) * 16, 56 + Math.sin(a) * 16, 14, 8, a, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      circle(64, 56, 9, '#0284c7', ink, 3);
      break;
    }

    case 'van': {
      // Delivery van
      roundRect(18, 42, 92, 48, 10, '#22c55e', 4);
      roundRect(72, 50, 28, 20, 4, '#bae6fd', 3);
      circle(40, 92, 12, '#334155', ink, 4);
      circle(88, 92, 12, '#334155', ink, 4);
      break;
    }

    case 'pan': {
      // Frying pan
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(82, 64);
      ctx.lineTo(112, 64);
      ctx.stroke();
      circle(54, 64, 34, '#475569', ink, 4);
      circle(54, 64, 24, '#64748b', '', 0);
      break;
    }

    case 'can': {
      // Soup can
      roundRect(36, 28, 56, 74, 8, '#ef4444', 4);
      roundRect(36, 48, 56, 30, 2, '#fef3c7', 3);
      break;
    }

    case 'ant': {
      // Cute red ant
      circle(38, 64, 14, '#b91c1c', ink, 4);
      circle(64, 64, 12, '#dc2626', ink, 4);
      circle(90, 64, 16, '#b91c1c', ink, 4);
      circle(34, 60, 3, '#fff', '', 0);
      break;
    }

    default: {
      circle(64, 64, 32, '#38bdf8', ink, 4);
      break;
    }
  }
}
