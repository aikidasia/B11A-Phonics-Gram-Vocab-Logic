import Phaser from 'phaser';
import { SoundCategory } from '../types';

function makeCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, w, h);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  canvasTex.refresh();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Generates crisp sunlit-countryside vector wooden plank textures (128x128 power-of-two)
 * pre-rendered with their sound letters and 1-SOUND / 2-SOUNDS badge for every sound code,
 * visually distinguishing Fused Digraphs (single solid golden-oak plank with brass center clasp)
 * from Twin Blends (two parallel split-seam pine planks with a visible center groove).
 */
export function generatePlankTextures(scene: Phaser.Scene): void {
  const soundDefs: Array<{ code: string; category: SoundCategory }> = [
    { code: 'sh', category: 'digraph' },
    { code: 'ch', category: 'digraph' },
    { code: 'th', category: 'digraph' },
    { code: 'wh', category: 'digraph' },
    { code: 'bl', category: 'blend' },
    { code: 'cr', category: 'blend' },
    { code: 'st', category: 'blend' },
  ];

  const createLabeledPlank = (code: string, category: SoundCategory, luminous: boolean) => {
    const key = luminous ? `plank_${code}_glow` : `plank_${code}`;
    makeCanvasTexture(scene, key, 128, 128, (ctx) => {
      const px = 8;
      const py = 20;
      const pw = 112;
      const ph = 88;

      if (luminous) {
        ctx.save();
        ctx.shadowColor = category === 'digraph' ? '#ffe066' : '#80e5ff';
        ctx.shadowBlur = 14;
        roundRect(ctx, px, py, pw, ph, 14);
        ctx.fillStyle = category === 'digraph' ? 'rgba(255, 224, 102, 0.55)' : 'rgba(128, 229, 255, 0.55)';
        ctx.fill();
        ctx.restore();
      }

      if (category === 'digraph') {
        // FUSED DIGRAPH: One continuous, solid golden-oak plank
        const grad = ctx.createLinearGradient(0, py, 0, py + ph);
        grad.addColorStop(0, luminous ? '#ffe594' : '#f7ca6d');
        grad.addColorStop(0.5, luminous ? '#f5b841' : '#e09a38');
        grad.addColorStop(1, '#ba721f');

        roundRect(ctx, px, py, pw, ph, 16);
        ctx.fillStyle = grad;
        ctx.fill();

        // Warm wood grain curves
        ctx.strokeStyle = 'rgba(110, 58, 14, 0.22)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 4; i++) {
          const gy = py + 16 + i * 18;
          ctx.beginPath();
          ctx.moveTo(px + 10, gy);
          ctx.quadraticCurveTo(px + pw * 0.5, gy + (i % 2 === 0 ? 5 : -4), px + pw - 10, gy);
          ctx.stroke();
        }

        // Outer border
        roundRect(ctx, px, py, pw, ph, 16);
        ctx.strokeStyle = luminous ? '#fff4b8' : '#5e3414';
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Brass "fused" clasp bands across top & bottom center
        ctx.fillStyle = '#ffe999';
        ctx.strokeStyle = '#7c4a12';
        ctx.lineWidth = 2.5;
        roundRect(ctx, px + pw / 2 - 15, py - 4, 30, 12, 5);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, px + pw / 2 - 15, py + ph - 8, 30, 12, 5);
        ctx.fill();
        ctx.stroke();

        // Corner brass rivets
        ctx.fillStyle = '#fff1b3';
        for (const [rx, ry] of [
          [px + 14, py + 14],
          [px + pw - 14, py + 14],
          [px + 14, py + ph - 14],
          [px + pw - 14, py + ph - 14],
        ]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // SEPARABLE BLEND: Two twin split-seam pine planks bound by sky-blue ties
        const halfW = (pw - 6) / 2;
        const leftX = px;
        const rightX = px + halfW + 6;

        const drawHalf = (hx: number, lighter: boolean) => {
          const grad = ctx.createLinearGradient(0, py, 0, py + ph);
          grad.addColorStop(0, lighter ? '#f6d8a6' : '#ecc68c');
          grad.addColorStop(0.55, lighter ? '#dfa964' : '#d29852');
          grad.addColorStop(1, '#a96e32');

          roundRect(ctx, hx, py, halfW, ph, 10);
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = 'rgba(98, 56, 20, 0.22)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            const gy = py + 20 + i * 22;
            ctx.beginPath();
            ctx.moveTo(hx + 6, gy);
            ctx.lineTo(hx + halfW - 6, gy + (i % 2 === 0 ? 3 : -3));
            ctx.stroke();
          }

          roundRect(ctx, hx, py, halfW, ph, 10);
          ctx.strokeStyle = luminous ? '#c7f2ff' : '#2c5f82';
          ctx.lineWidth = 4;
          ctx.stroke();
        };

        drawHalf(leftX, true);
        drawHalf(rightX, false);

        // Twin sky-blue rope ties bridging the split seam
        ctx.fillStyle = '#73c6f2';
        ctx.strokeStyle = '#255373';
        ctx.lineWidth = 2;
        roundRect(ctx, px + halfW - 3, py + 10, 12, 9, 3);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, px + halfW - 3, py + ph - 19, 12, 9, 3);
        ctx.fill();
        ctx.stroke();

        // Center seam shadow
        ctx.fillStyle = '#3b2412';
        ctx.fillRect(px + halfW + 1.5, py + 22, 3, ph - 44);
      }

      // Draw crisp sound letters directly onto the plank texture
      ctx.save();
      ctx.font = 'bold 40px LilitaOne, "Arial Rounded MT Bold", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#fff8e1';
      ctx.fillStyle = '#3d200a';

      const textY = luminous ? 64 : 56;
      if (category === 'digraph') {
        ctx.strokeText(code, 64, textY);
        ctx.fillText(code, 64, textY);
      } else {
        // Draw each blend letter centered on its own twin plank half!
        ctx.strokeText(code[0], 37, textY);
        ctx.fillText(code[0], 37, textY);
        ctx.strokeText(code[1], 91, textY);
        ctx.fillText(code[1], 91, textY);
      }

      // Small 1-SOUND / 2-SOUNDS badge pill on unplaced planks
      if (!luminous) {
        const pillW = 68;
        const pillH = 18;
        const pillX = 64 - pillW / 2;
        const pillY = 82;
        roundRect(ctx, pillX, pillY, pillW, pillH, 6);
        ctx.fillStyle = category === 'digraph' ? '#fff3c4' : '#dff4ff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = category === 'digraph' ? '#8c5319' : '#255373';
        ctx.stroke();

        ctx.font = 'bold 11px VarelaRound, sans-serif';
        ctx.fillStyle = category === 'digraph' ? '#5e3414' : '#1b4f72';
        ctx.fillText(category === 'digraph' ? '1 SOUND' : '2 SOUNDS', 64, pillY + pillH / 2 + 0.5);
      }
      ctx.restore();
    });
  };

  for (const s of soundDefs) {
    createLabeledPlank(s.code, s.category, false);
    createLabeledPlank(s.code, s.category, true);
  }

  // Soft sunlit sparkle particle (32x32 power of two)
  makeCanvasTexture(scene, 'sparkle_star', 32, 32, (ctx) => {
    ctx.translate(16, 16);
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 14 : 5;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  });
}

/**
 * Generates crisp 128x128 storybook vector illustrations for all 17 travel words.
 */
export function generateWordIconTextures(scene: Phaser.Scene): void {
  const stroke = '#4a2c17';

  const drawIcon = (key: string, fn: (ctx: CanvasRenderingContext2D) => void) => {
    makeCanvasTexture(scene, key, 128, 128, (ctx) => {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      fn(ctx);
      ctx.restore();
    });
  };

  // SHIP (sh + ip)
  drawIcon('icon_ship', (ctx) => {
    // Water wave
    ctx.fillStyle = '#53b7e8';
    ctx.beginPath();
    ctx.ellipse(64, 98, 46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hull
    ctx.fillStyle = '#b9652b';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, 74);
    ctx.lineTo(106, 74);
    ctx.lineTo(92, 98);
    ctx.lineTo(36, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mast
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(61, 20, 6, 54);
    // Main sail
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.moveTo(67, 24);
    ctx.quadraticCurveTo(104, 45, 98, 68);
    ctx.lineTo(67, 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Front sail
    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.moveTo(61, 30);
    ctx.lineTo(32, 66);
    ctx.lineTo(61, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pennant
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.moveTo(64, 16);
    ctx.lineTo(84, 22);
    ctx.lineTo(64, 28);
    ctx.closePath();
    ctx.fill();
  });

  // SHOP (sh + op)
  drawIcon('icon_shop', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Building
    ctx.fillStyle = '#fff0cc';
    roundRect(ctx, 24, 48, 80, 56, 6);
    ctx.fill();
    ctx.stroke();
    // Awning stripes
    const colors = ['#e74c3c', '#ffffff', '#e74c3c', '#ffffff', '#e74c3c'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.moveTo(18 + i * 18.4, 30);
      ctx.lineTo(18 + (i + 1) * 18.4, 30);
      ctx.lineTo(18 + (i + 1) * 18.4, 52);
      ctx.arc(18 + (i + 0.5) * 18.4, 52, 9.2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Door
    ctx.fillStyle = '#8b5a2b';
    roundRect(ctx, 36, 66, 24, 38, 4);
    ctx.fill();
    ctx.stroke();
    // Window
    ctx.fillStyle = '#7ad0f5';
    roundRect(ctx, 68, 66, 26, 22, 4);
    ctx.fill();
    ctx.stroke();
  });

  // SHELL (sh + ell)
  drawIcon('icon_shell', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffbfa8';
    ctx.beginPath();
    ctx.moveTo(64, 98);
    ctx.quadraticCurveTo(18, 84, 22, 52);
    ctx.quadraticCurveTo(36, 22, 64, 24);
    ctx.quadraticCurveTo(92, 22, 106, 52);
    ctx.quadraticCurveTo(110, 84, 64, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ridges
    ctx.strokeStyle = '#d4745c';
    ctx.lineWidth = 3;
    for (const tx of [34, 48, 64, 80, 94]) {
      ctx.beginPath();
      ctx.moveTo(64, 94);
      ctx.lineTo(tx, 34);
      ctx.stroke();
    }
    // Base hinge
    ctx.fillStyle = '#f29b82';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3.5;
    roundRect(ctx, 48, 92, 32, 14, 6);
    ctx.fill();
    ctx.stroke();
  });

  // CHICK (ch + ick)
  drawIcon('icon_chick', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Feet
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(54, 94); ctx.lineTo(54, 108); ctx.lineTo(44, 108);
    ctx.moveTo(74, 94); ctx.lineTo(74, 108); ctx.lineTo(84, 108);
    ctx.stroke();
    // Body
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffe047';
    ctx.beginPath();
    ctx.arc(64, 66, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Wing
    ctx.fillStyle = '#f7c52b';
    ctx.beginPath();
    ctx.ellipse(42, 70, 13, 18, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tuft
    ctx.fillStyle = '#ffe047';
    ctx.beginPath();
    ctx.moveTo(58, 34); ctx.quadraticCurveTo(64, 16, 70, 34);
    ctx.fill();
    ctx.stroke();
    // Eyes
    ctx.fillStyle = '#2d1c10';
    ctx.beginPath();
    ctx.arc(54, 56, 4.5, 0, Math.PI * 2);
    ctx.arc(76, 56, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#ff8c24';
    ctx.beginPath();
    ctx.moveTo(58, 64);
    ctx.lineTo(72, 64);
    ctx.lineTo(65, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // CHEST (ch + est)
  drawIcon('icon_chest', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#a85f27';
    roundRect(ctx, 22, 40, 84, 62, 10);
    ctx.fill();
    ctx.stroke();
    // Lid split
    ctx.fillStyle = '#c97836';
    roundRect(ctx, 20, 34, 88, 28, 10);
    ctx.fill();
    ctx.stroke();
    // Gold bands
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(34, 34, 10, 68);
    ctx.strokeRect(34, 34, 10, 68);
    ctx.fillRect(84, 34, 10, 68);
    ctx.strokeRect(84, 34, 10, 68);
    // Lock
    roundRect(ctx, 56, 54, 16, 20, 4);
    ctx.fill();
    ctx.stroke();
  });

  // CHAIR (ch + air)
  drawIcon('icon_chair', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#c57b3b';
    // Backrest
    roundRect(ctx, 36, 22, 56, 42, 8);
    ctx.fill();
    ctx.stroke();
    // Seat
    roundRect(ctx, 28, 64, 72, 16, 6);
    ctx.fill();
    ctx.stroke();
    // Legs
    ctx.fillStyle = '#9b5a23';
    ctx.fillRect(36, 80, 10, 30);
    ctx.strokeRect(36, 80, 10, 30);
    ctx.fillRect(82, 80, 10, 30);
    ctx.strokeRect(82, 80, 10, 30);
  });

  // THUMB (th + umb)
  drawIcon('icon_thumb', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Sleeve cuff
    ctx.fillStyle = '#4e9af1';
    roundRect(ctx, 18, 56, 22, 44, 6);
    ctx.fill();
    ctx.stroke();
    // Hand & big thumbs-up!
    ctx.fillStyle = '#ffcf9e';
    ctx.beginPath();
    ctx.moveTo(40, 60);
    ctx.lineTo(54, 44);
    ctx.quadraticCurveTo(56, 20, 68, 22);
    ctx.quadraticCurveTo(78, 24, 74, 48);
    ctx.lineTo(96, 48);
    ctx.quadraticCurveTo(106, 48, 106, 58);
    ctx.quadraticCurveTo(106, 68, 102, 72);
    ctx.quadraticCurveTo(104, 82, 96, 86);
    ctx.quadraticCurveTo(96, 98, 84, 98);
    ctx.lineTo(40, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Highlight arrow pointing to thumb
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(65, 34, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // THORN (th + orn)
  drawIcon('icon_thorn', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Rose stem
    ctx.fillStyle = '#4aa842';
    ctx.beginPath();
    ctx.moveTo(54, 108);
    ctx.lineTo(66, 24);
    ctx.lineTo(76, 26);
    ctx.lineTo(66, 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Prominent sharp thorns
    ctx.fillStyle = '#7bd15a';
    ctx.beginPath();
    ctx.moveTo(60, 68); ctx.lineTo(30, 56); ctx.lineTo(58, 82); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(71, 56); ctx.lineTo(98, 44); ctx.lineTo(69, 70); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Rose bud top
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(71, 28, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // WHALE (wh + ale)
  drawIcon('icon_whale', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Water spout
    ctx.strokeStyle = '#56c2f5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(56, 42); ctx.quadraticCurveTo(54, 22, 40, 24);
    ctx.moveTo(56, 42); ctx.quadraticCurveTo(58, 22, 72, 24);
    ctx.stroke();
    // Body
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#4592d6';
    ctx.beginPath();
    ctx.moveTo(22, 76);
    ctx.quadraticCurveTo(20, 40, 62, 42);
    ctx.quadraticCurveTo(92, 44, 96, 68);
    ctx.lineTo(112, 54);
    ctx.lineTo(110, 74);
    ctx.lineTo(116, 86);
    ctx.lineTo(94, 80);
    ctx.quadraticCurveTo(70, 96, 34, 94);
    ctx.quadraticCurveTo(22, 92, 22, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Belly
    ctx.fillStyle = '#d9f2ff';
    ctx.beginPath();
    ctx.ellipse(48, 86, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye
    ctx.fillStyle = '#1d2b3a';
    ctx.beginPath();
    ctx.arc(40, 68, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // WHEEL (wh + eel)
  drawIcon('icon_wheel', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Outer wooden rim
    ctx.fillStyle = '#c47b35';
    ctx.beginPath();
    ctx.arc(64, 64, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner cutout
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.arc(64, 64, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spokes
    ctx.strokeStyle = '#8d4f1d';
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(64 - Math.cos(a) * 31, 64 - Math.sin(a) * 31);
      ctx.lineTo(64 + Math.cos(a) * 31, 64 + Math.sin(a) * 31);
      ctx.stroke();
    }
    // Hub
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(64, 64, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // CRAB (cr + ab)
  drawIcon('icon_crab', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Legs
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(64 + dir * 24, 72 + i * 8);
        ctx.lineTo(64 + dir * 46, 78 + i * 10);
        ctx.stroke();
      }
    }
    // Claws
    ctx.fillStyle = '#e74c3c';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(64 + dir * 34, 42, 13, 0.3, Math.PI * 1.85);
      ctx.lineTo(64 + dir * 34, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Shell body
    ctx.fillStyle = '#f05442';
    ctx.beginPath();
    ctx.ellipse(64, 72, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(52, 50, 6, 0, Math.PI * 2);
    ctx.arc(76, 50, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(52, 50, 3, 0, Math.PI * 2);
    ctx.arc(76, 50, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // CROWN (cr + own)
  drawIcon('icon_crown', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(22, 92);
    ctx.lineTo(18, 42);
    ctx.lineTo(44, 62);
    ctx.lineTo(64, 28);
    ctx.lineTo(84, 62);
    ctx.lineTo(110, 42);
    ctx.lineTo(106, 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gems
    const gems = [
      { x: 42, y: 78, c: '#3498db' },
      { x: 64, y: 76, c: '#e74c3c' },
      { x: 86, y: 78, c: '#2ecc71' },
    ];
    for (const g of gems) {
      ctx.fillStyle = g.c;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  });

  // STAR (st + ar)
  drawIcon('icon_star', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffd53d';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 46 : 21;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = 64 + Math.cos(a) * r;
      const y = 66 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute eyes
    ctx.fillStyle = '#4a2c17';
    ctx.beginPath();
    ctx.arc(54, 64, 4, 0, Math.PI * 2);
    ctx.arc(74, 64, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // STAMP (st + amp)
  drawIcon('icon_stamp', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#fff9eb';
    roundRect(ctx, 24, 20, 80, 88, 6);
    ctx.fill();
    ctx.stroke();
    // Inner art
    ctx.fillStyle = '#6ec6f5';
    ctx.fillRect(34, 30, 60, 68);
    ctx.strokeRect(34, 30, 60, 68);
    // Sun & hills inside postage stamp
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(52, 48, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#53b85b';
    ctx.beginPath();
    ctx.moveTo(34, 98);
    ctx.quadraticCurveTo(64, 60, 94, 98);
    ctx.closePath();
    ctx.fill();
  });

  // STONE (st + one)
  drawIcon('icon_stone', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#9aa8b3';
    ctx.beginPath();
    ctx.moveTo(22, 84);
    ctx.quadraticCurveTo(18, 46, 52, 34);
    ctx.quadraticCurveTo(88, 28, 104, 58);
    ctx.quadraticCurveTo(110, 86, 84, 96);
    ctx.quadraticCurveTo(46, 102, 22, 84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Highlight facet
    ctx.fillStyle = '#c2ced6';
    ctx.beginPath();
    ctx.ellipse(54, 52, 20, 10, -0.25, 0, Math.PI * 2);
    ctx.fill();
  });

  // BLIMP (bl + imp)
  drawIcon('icon_blimp', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Fins
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.moveTo(86, 42); ctx.lineTo(108, 28); ctx.lineTo(104, 54); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(86, 74); ctx.lineTo(108, 88); ctx.lineTo(104, 62); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Gondola
    ctx.fillStyle = '#f39c12';
    roundRect(ctx, 48, 82, 28, 14, 4);
    ctx.fill();
    ctx.stroke();
    // Envelope
    ctx.fillStyle = '#58b4f0';
    ctx.beginPath();
    ctx.ellipse(60, 58, 44, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Yellow stripe
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(20, 52, 80, 11);
    ctx.strokeRect(20, 52, 80, 11);
  });

  // BLOCK (bl + ock)
  drawIcon('icon_block', (ctx) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    // Top face
    ctx.fillStyle = '#ff8a65';
    ctx.beginPath();
    ctx.moveTo(64, 22);
    ctx.lineTo(104, 42);
    ctx.lineTo(64, 62);
    ctx.lineTo(24, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Left face
    ctx.fillStyle = '#f4511e';
    ctx.beginPath();
    ctx.moveTo(24, 42);
    ctx.lineTo(64, 62);
    ctx.lineTo(64, 104);
    ctx.lineTo(24, 84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right face
    ctx.fillStyle = '#d84315';
    ctx.beginPath();
    ctx.moveTo(64, 62);
    ctx.lineTo(104, 42);
    ctx.lineTo(104, 84);
    ctx.lineTo(64, 104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Letter 'A' on left face
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A', 44, 82);
  });
}
