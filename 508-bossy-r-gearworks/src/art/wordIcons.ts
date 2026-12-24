import Phaser from 'phaser';

/**
 * Generates crisp, charming storybook 96x96 icon textures for each word in the word bank
 * so every word cart displays an unmistakable visual cue alongside the incomplete word.
 */
export function registerWordIconTextures(scene: Phaser.Scene): void {
  const ids = [
    'car', 'star', 'shark', 'farm', 'park', 'barn',
    'fork', 'corn', 'horn', 'storm',
    'fern', 'herd', 'germ',
    'bird', 'girl', 'shirt',
    'surf', 'turn',
  ];

  for (const id of ids) {
    const key = `icon_${id}`;
    if (scene.textures.exists(key)) continue;
    const tex = scene.textures.createCanvas(key, 96, 96);
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 96, 96);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Soft circular cream medallion backdrop for crisp icon contrast
    ctx.fillStyle = '#fff9eb';
    ctx.strokeStyle = '#c49553';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(48, 48, 43, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawIcon(ctx, id);
    ctx.restore();
    tex.refresh();
  }
}

function drawIcon(ctx: CanvasRenderingContext2D, id: string): void {
  const ink = '#3b210e';

  switch (id) {
    case 'car': {
      // Cute red toy car
      ctx.fillStyle = '#d93d32';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(16, 44, 64, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(26, 44);
      ctx.lineTo(34, 27);
      ctx.lineTo(62, 27);
      ctx.lineTo(70, 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Window
      ctx.fillStyle = '#b9e8ff';
      ctx.beginPath();
      ctx.moveTo(31, 42);
      ctx.lineTo(37, 31);
      ctx.lineTo(59, 31);
      ctx.lineTo(65, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wheels
      for (const wx of [30, 66]) {
        ctx.fillStyle = '#332822';
        ctx.beginPath();
        ctx.arc(wx, 66, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f5c758';
        ctx.beginPath();
        ctx.arc(wx, 66, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'star': {
      ctx.fillStyle = '#ffcb3d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 32 : 14;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const x = 48 + Math.cos(a) * r;
        const y = 50 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sparkle eyes
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(42, 47, 2.5, 0, Math.PI * 2);
      ctx.arc(54, 47, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'shark': {
      // Water wave
      ctx.fillStyle = '#48b1d9';
      ctx.beginPath();
      ctx.arc(48, 72, 26, Math.PI, 0);
      ctx.fill();
      // Shark body + dorsal fin
      ctx.fillStyle = '#6f8ea6';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(18, 56);
      ctx.quadraticCurveTo(42, 34, 78, 52);
      ctx.quadraticCurveTo(54, 72, 18, 56);
      ctx.fill();
      ctx.stroke();
      // Dorsal fin
      ctx.beginPath();
      ctx.moveTo(42, 44);
      ctx.lineTo(50, 22);
      ctx.lineTo(58, 43);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(22, 55);
      ctx.lineTo(13, 41);
      ctx.lineTo(15, 65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(64, 51, 2.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'farm':
    case 'barn': {
      // Green hill
      ctx.fillStyle = '#6db34a';
      ctx.beginPath();
      ctx.ellipse(48, 74, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Red barn
      ctx.fillStyle = '#cc392c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, 68);
      ctx.lineTo(24, 44);
      ctx.lineTo(34, 28);
      ctx.lineTo(48, 22);
      ctx.lineTo(62, 28);
      ctx.lineTo(72, 44);
      ctx.lineTo(72, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White X door
      ctx.fillStyle = '#f8ecd4';
      ctx.fillRect(38, 46, 20, 22);
      ctx.strokeRect(38, 46, 20, 22);
      ctx.beginPath();
      ctx.moveTo(38, 46);
      ctx.lineTo(58, 68);
      ctx.moveTo(58, 46);
      ctx.lineTo(38, 68);
      ctx.stroke();
      if (id === 'farm') {
        // Golden sun
        ctx.fillStyle = '#ffcf40';
        ctx.beginPath();
        ctx.arc(73, 25, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'park': {
      // Grass + tree + wooden bench
      ctx.fillStyle = '#73bd51';
      ctx.beginPath();
      ctx.ellipse(48, 72, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = '#8b572a';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.fillRect(28, 46, 10, 24);
      ctx.strokeRect(28, 46, 10, 24);
      // Canopy
      ctx.fillStyle = '#479c43';
      ctx.beginPath();
      ctx.arc(33, 36, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Park bench
      ctx.fillStyle = '#c27b38';
      ctx.fillRect(48, 56, 26, 7);
      ctx.strokeRect(48, 56, 26, 7);
      ctx.beginPath();
      ctx.moveTo(52, 63);
      ctx.lineTo(52, 72);
      ctx.moveTo(70, 63);
      ctx.lineTo(70, 72);
      ctx.stroke();
      break;
    }

    case 'fork': {
      ctx.strokeStyle = ink;
      ctx.fillStyle = '#c7d3db';
      ctx.lineWidth = 3;
      // Handle
      ctx.beginPath();
      ctx.roundRect(43, 46, 10, 32, 5);
      ctx.fill();
      ctx.stroke();
      // Neck
      ctx.beginPath();
      ctx.roundRect(33, 36, 30, 14, 6);
      ctx.fill();
      ctx.stroke();
      // 4 tines
      for (const tx of [35, 43, 51, 59]) {
        ctx.beginPath();
        ctx.moveTo(tx, 38);
        ctx.lineTo(tx, 18);
        ctx.lineWidth = 4;
        ctx.strokeStyle = ink;
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#dde7ed';
        ctx.stroke();
      }
      break;
    }

    case 'corn': {
      // Cob
      ctx.fillStyle = '#f6c93b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(48, 44, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Kernel grid
      ctx.strokeStyle = '#c48d18';
      ctx.lineWidth = 1.6;
      for (let y = 30; y <= 58; y += 7) {
        ctx.beginPath();
        ctx.moveTo(36, y);
        ctx.lineTo(60, y);
        ctx.stroke();
      }
      // Green husks
      ctx.fillStyle = '#5ab046';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(48, 74);
      ctx.quadraticCurveTo(22, 64, 28, 38);
      ctx.quadraticCurveTo(38, 58, 48, 66);
      ctx.quadraticCurveTo(58, 58, 68, 38);
      ctx.quadraticCurveTo(74, 64, 48, 74);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'horn': {
      // Brass bugle horn
      ctx.fillStyle = '#f2b838';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, 54);
      ctx.lineTo(58, 40);
      ctx.lineTo(72, 24);
      ctx.lineTo(78, 54);
      ctx.lineTo(58, 50);
      ctx.lineTo(24, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Loop
      ctx.beginPath();
      ctx.arc(46, 56, 10, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'storm': {
      // Storm cloud
      ctx.fillStyle = '#6c7c91';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(36, 40, 14, 0, Math.PI * 2);
      ctx.arc(52, 34, 17, 0, Math.PI * 2);
      ctx.arc(64, 42, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Lightning bolt
      ctx.fillStyle = '#ffd53d';
      ctx.beginPath();
      ctx.moveTo(50, 46);
      ctx.lineTo(40, 62);
      ctx.lineTo(49, 62);
      ctx.lineTo(43, 78);
      ctx.lineTo(60, 57);
      ctx.lineTo(51, 57);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'fern': {
      ctx.strokeStyle = '#2d7a36';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(48, 76);
      ctx.quadraticCurveTo(46, 48, 52, 20);
      ctx.stroke();
      ctx.fillStyle = '#53b54c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = 66 - i * 10;
        const span = 20 - i * 2.5;
        ctx.beginPath();
        ctx.ellipse(48 - span * 0.65, y, span * 0.6, 5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(48 + span * 0.65, y - 2, span * 0.6, 5, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'herd': {
      // Two cute spotted cows side-by-side
      const drawCow = (cx: number, cy: number, s: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-18, -10, 32, 20, 8);
        ctx.fill();
        ctx.stroke();
        // Spots
        ctx.fillStyle = '#40342e';
        ctx.beginPath();
        ctx.arc(-6, -2, 5, 0, Math.PI * 2);
        ctx.arc(6, 3, 4, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(16, -6, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Pink snout
        ctx.fillStyle = '#f7b2be';
        ctx.beginPath();
        ctx.ellipse(19, -2, 5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCow(35, 38, 0.78);
      drawCow(55, 62, 0.85);
      break;
    }

    case 'germ': {
      // Cute lime-green cartoon germ
      ctx.fillStyle = '#7ed957';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(48 + Math.cos(a) * 18, 48 + Math.sin(a) * 18);
        ctx.lineTo(48 + Math.cos(a) * 29, 48 + Math.sin(a) * 29);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(48, 48, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Goofy eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(41, 45, 5, 0, Math.PI * 2);
      ctx.arc(55, 45, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(42, 45, 2.2, 0, Math.PI * 2);
      ctx.arc(56, 45, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bird': {
      // Cheerful bluebird
      ctx.fillStyle = '#3ea6e8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(46, 52, 20, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing
      ctx.fillStyle = '#2579b8';
      ctx.beginPath();
      ctx.ellipse(42, 54, 12, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#3ea6e8';
      ctx.beginPath();
      ctx.arc(60, 38, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Beak
      ctx.fillStyle = '#ff9c24';
      ctx.beginPath();
      ctx.moveTo(70, 35);
      ctx.lineTo(82, 40);
      ctx.lineTo(70, 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(63, 36, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'girl': {
      // Smiling girl portrait
      ctx.fillStyle = '#6b3e26';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      // Pigtails
      ctx.beginPath();
      ctx.arc(24, 42, 11, 0, Math.PI * 2);
      ctx.arc(72, 42, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Face
      ctx.fillStyle = '#ffd5b4';
      ctx.beginPath();
      ctx.arc(48, 50, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair bangs
      ctx.fillStyle = '#6b3e26';
      ctx.beginPath();
      ctx.arc(48, 44, 22, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Eyes + smile
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(40, 50, 2.6, 0, Math.PI * 2);
      ctx.arc(56, 50, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48, 54, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'shirt': {
      ctx.fillStyle = '#48a899';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(34, 24);
      ctx.lineTo(18, 36);
      ctx.lineTo(26, 48);
      ctx.lineTo(32, 44);
      ctx.lineTo(32, 74);
      ctx.lineTo(64, 74);
      ctx.lineTo(64, 44);
      ctx.lineTo(70, 48);
      ctx.lineTo(78, 36);
      ctx.lineTo(62, 24);
      ctx.quadraticCurveTo(48, 34, 34, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Collar stripe
      ctx.fillStyle = '#ffe07d';
      ctx.fillRect(34, 52, 28, 7);
      break;
    }

    case 'surf': {
      // Ocean wave
      ctx.fillStyle = '#33a8d8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 68);
      ctx.quadraticCurveTo(36, 44, 56, 56);
      ctx.quadraticCurveTo(70, 62, 80, 52);
      ctx.lineTo(80, 74);
      ctx.lineTo(16, 74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Surfboard
      ctx.save();
      ctx.translate(48, 44);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-3, -24, 6, 48);
      ctx.restore();
      break;
    }

    case 'turn': {
      // Curved golden turnaround arrow
      ctx.strokeStyle = ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(48, 48, 22, -Math.PI * 0.75, Math.PI * 0.85);
      ctx.stroke();
      ctx.strokeStyle = '#ff9f2e';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(48, 48, 22, -Math.PI * 0.75, Math.PI * 0.85);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = '#ff9f2e';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, 34);
      ctx.lineTo(39, 20);
      ctx.lineTo(41, 41);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
}
