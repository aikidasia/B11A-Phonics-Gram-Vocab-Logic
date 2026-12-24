import Phaser from 'phaser';

const INK = '#1b2845';
export const SCENARIO_TEX_W = 512;
export const SCENARIO_TEX_H = 256;

function drawDottedNeed(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#fde047';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px LilitaOne, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', x, y + 2);
  ctx.restore();
}

export function renderScenarioArt(
  scene: Phaser.Scene,
  textureKey: string,
  scenarioId: string,
  solved: boolean,
): void {
  let tex: Phaser.Textures.CanvasTexture | null = null;
  if (scene.textures.exists(textureKey)) {
    tex = scene.textures.get(textureKey) as Phaser.Textures.CanvasTexture;
  } else {
    tex = scene.textures.createCanvas(textureKey, SCENARIO_TEX_W, SCENARIO_TEX_H);
  }
  if (!tex) return;

  const ctx = tex.context;
  const W = SCENARIO_TEX_W;
  const H = SCENARIO_TEX_H;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (scenarioId) {
    case 'sunflower': {
      // Sunny sky + grassy garden + terracotta pot
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#60a5fa');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // Smiling sun in corner
      ctx.beginPath();
      ctx.arc(82, 58, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Grass
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, 186, W, 70);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 186);
      ctx.lineTo(W, 186);
      ctx.stroke();
      // Terracotta pot
      ctx.beginPath();
      ctx.moveTo(212, 174);
      ctx.lineTo(300, 174);
      ctx.lineTo(286, 232);
      ctx.lineTo(226, 232);
      ctx.closePath();
      ctx.fillStyle = '#ea580c';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(204, 162, 104, 16);
      ctx.strokeRect(204, 162, 104, 16);

      if (!solved) {
        drawDottedNeed(ctx, 256, 102, 44);
      } else {
        // Tall blooming sunflower!
        ctx.beginPath();
        ctx.moveTo(256, 162);
        ctx.lineTo(256, 86);
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#15803d';
        ctx.stroke();
        for (let i = 0; i < 14; i++) {
          const a = (i * Math.PI * 2) / 14;
          ctx.save();
          ctx.translate(256 + Math.cos(a) * 34, 78 + Math.sin(a) * 34);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#facc15';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = INK;
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(256, 78, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'raincoat': {
      // Stormy sky + raindrops + little character
      ctx.fillStyle = solved ? '#64748b' : '#475569';
      ctx.fillRect(0, 0, W, H);
      // Dark clouds
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      for (const cx of [110, 256, 400]) {
        ctx.beginPath();
        ctx.arc(cx - 30, 44, 24, 0, Math.PI * 2);
        ctx.arc(cx, 34, 30, 0, Math.PI * 2);
        ctx.arc(cx + 30, 44, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rain streaks
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      for (let rx = 40; rx < W; rx += 46) {
        ctx.beginPath();
        ctx.moveTo(rx, 74);
        ctx.lineTo(rx - 10, 108);
        ctx.moveTo(rx + 20, 118);
        ctx.lineTo(rx + 10, 152);
        ctx.stroke();
      }
      // Wet pavement
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 198, W, 58);
      // Explorer head
      ctx.beginPath();
      ctx.arc(256, 118, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#fed7aa';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();

      if (!solved) {
        drawDottedNeed(ctx, 256, 174, 38);
      } else {
        // Bright yellow raincoat + hood!
        ctx.beginPath();
        ctx.arc(256, 116, 26, Math.PI, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(232, 138);
        ctx.lineTo(280, 138);
        ctx.lineTo(298, 214);
        ctx.lineTo(214, 214);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'snowman': {
      // Winter wonderland
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#3b82f6');
      sky.addColorStop(1, '#dbeafe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // Snowy hill
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(256, 240, 320, 76, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Pine trees on sides
      for (const tx of [74, 438]) {
        ctx.beginPath();
        ctx.moveTo(tx, 90);
        ctx.lineTo(tx + 44, 186);
        ctx.lineTo(tx - 44, 186);
        ctx.closePath();
        ctx.fillStyle = '#15803d';
        ctx.fill();
        ctx.stroke();
      }
      if (!solved) {
        drawDottedNeed(ctx, 256, 132, 48);
      } else {
        for (const [cy, r] of [[186, 32], [136, 24], [96, 18]]) {
          ctx.beginPath();
          ctx.arc(256, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(236, 112, 40, 10);
        ctx.strokeRect(236, 112, 40, 10);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(238, 66, 36, 16);
        ctx.fillRect(230, 78, 52, 6);
      }
      break;
    }

    case 'flashlight': {
      // Dark rocky cave
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      // Cave arch
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(256, 236, 200, Math.PI, Math.PI * 2);
      ctx.fill();
      if (!solved) {
        // Two glowing curious eyes in the dark
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(366, 116, 7, 0, Math.PI * 2);
        ctx.arc(390, 116, 7, 0, Math.PI * 2);
        ctx.fill();
        drawDottedNeed(ctx, 178, 146, 44);
      } else {
        // Bright golden flashlight beam revealing treasure chest!
        ctx.beginPath();
        ctx.moveTo(186, 134);
        ctx.lineTo(464, 34);
        ctx.lineTo(464, 224);
        ctx.lineTo(186, 166);
        ctx.closePath();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.fill();
        // Flashlight
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.fillRect(104, 136, 76, 28);
        ctx.strokeRect(104, 136, 76, 28);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(172, 130, 18, 40);
        ctx.strokeRect(172, 130, 18, 40);
        // Treasure chest revealed
        ctx.fillStyle = '#b45309';
        ctx.fillRect(344, 136, 86, 54);
        ctx.strokeRect(344, 136, 86, 54);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(352, 122, 70, 18);
        ctx.strokeRect(352, 122, 70, 18);
      }
      break;
    }

    case 'pancake': {
      // Cozy kitchen diner table
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 176, W, 80);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 176);
      ctx.lineTo(W, 176);
      ctx.stroke();
      // Empty breakfast plate
      ctx.beginPath();
      ctx.ellipse(256, 198, 92, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      if (!solved) {
        drawDottedNeed(ctx, 256, 126, 44);
      } else {
        for (const py of [184, 164, 144, 124]) {
          ctx.beginPath();
          ctx.ellipse(256, py, 64, 18, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(236, 102, 40, 18);
        ctx.strokeRect(236, 102, 40, 18);
      }
      break;
    }

    case 'birdhouse': {
      // Sunny sky + tree branch + bluebird
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 0, W, H);
      // Tree trunk & branch
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.fillRect(0, 0, 74, H);
      ctx.beginPath();
      ctx.moveTo(64, 152);
      ctx.lineTo(410, 134);
      ctx.lineWidth = 22;
      ctx.strokeStyle = '#78350f';
      ctx.stroke();
      // Little bluebird waiting
      ctx.beginPath();
      ctx.ellipse(152, 126, 24, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (!solved) {
        drawDottedNeed(ctx, 294, 92, 44);
      } else {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(256, 76, 76, 68);
        ctx.strokeRect(256, 76, 76, 68);
        ctx.beginPath();
        ctx.moveTo(242, 80);
        ctx.lineTo(294, 34);
        ctx.lineTo(346, 80);
        ctx.closePath();
        ctx.fillStyle = '#16a34a';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(294, 104, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
      }
      break;
    }

    case 'sailboat': {
      // Ocean breeze scene
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, W, H);
      // Waves
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 166, W, 90);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 4;
      for (let wx = 20; wx < W; wx += 90) {
        ctx.beginPath();
        ctx.arc(wx, 184, 24, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      }
      if (!solved) {
        drawDottedNeed(ctx, 256, 122, 46);
      } else {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(256, 44);
        ctx.lineTo(324, 134);
        ctx.lineTo(256, 134);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(248, 56);
        ctx.lineTo(202, 134);
        ctx.lineTo(248, 134);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(186, 142);
        ctx.lineTo(334, 142);
        ctx.lineTo(310, 178);
        ctx.lineTo(210, 178);
        ctx.closePath();
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'rainbow': {
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 0, W, H);
      // Green rolling hills
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(140, 246, 200, 74, 0, Math.PI, Math.PI * 2);
      ctx.ellipse(380, 246, 210, 82, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      if (!solved) {
        drawDottedNeed(ctx, 256, 108, 46);
      } else {
        const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
        colors.forEach((c, idx) => {
          ctx.beginPath();
          ctx.arc(256, 206, 148 - idx * 12, Math.PI, Math.PI * 2);
          ctx.lineWidth = 13;
          ctx.strokeStyle = c;
          ctx.stroke();
        });
      }
      break;
    }

    case 'starfish': {
      // Underwater seabed
      const sea = ctx.createLinearGradient(0, 0, 0, H);
      sea.addColorStop(0, '#0284c7');
      sea.addColorStop(1, '#0369a1');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, W, H);
      // Sand floor
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, 184, W, 72);
      // Bubbles
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 3;
      for (const [bx, by, br] of [[92, 64, 10], [114, 102, 7], [412, 72, 12], [386, 120, 8]]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (!solved) {
        drawDottedNeed(ctx, 256, 166, 44);
      } else {
        // Happy orange starfish
        let rot = -Math.PI / 2;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 52 : 22;
          const x = 256 + Math.cos(rot) * r;
          const y = 166 + Math.sin(rot) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          rot += Math.PI / 5;
        }
        ctx.closePath();
        ctx.fillStyle = '#fb923c';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      break;
    }

    case 'cupcake': {
      // Birthday party table
      ctx.fillStyle = '#fce7f3';
      ctx.fillRect(0, 0, W, H);
      // Balloons
      const balloons: [number, number, string][] = [
        [86, 72, '#ef4444'],
        [426, 72, '#3b82f6'],
        [386, 98, '#facc15'],
      ];
      for (const [bx, by, c] of balloons) {
        ctx.beginPath();
        ctx.ellipse(bx, by, 22, 28, 0, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      // Cake stand
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.fillRect(184, 192, 144, 14);
      ctx.strokeRect(184, 192, 144, 14);
      ctx.fillRect(242, 206, 28, 34);
      ctx.strokeRect(242, 206, 28, 34);
      if (!solved) {
        drawDottedNeed(ctx, 256, 134, 44);
      } else {
        ctx.beginPath();
        ctx.moveTo(212, 136);
        ctx.lineTo(300, 136);
        ctx.lineTo(286, 192);
        ctx.lineTo(226, 192);
        ctx.closePath();
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(234, 126, 22, 0, Math.PI * 2);
        ctx.arc(278, 126, 22, 0, Math.PI * 2);
        ctx.arc(256, 108, 26, 0, Math.PI * 2);
        ctx.fillStyle = '#f472b6';
        ctx.fill();
        ctx.stroke();
        // Candle
        ctx.fillStyle = '#fde047';
        ctx.fillRect(251, 66, 10, 26);
        ctx.strokeRect(251, 66, 10, 26);
        ctx.beginPath();
        ctx.arc(256, 58, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
  tex.refresh();
}
