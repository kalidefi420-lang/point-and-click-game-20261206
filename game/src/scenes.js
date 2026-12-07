// The three scenes of the game and the hotspots in them. Each scene
// paints its own picture in code (walls, sea, lamp room) and lists the
// things Nia can click: each hotspot has a rect, a label, a verb and a
// visibility rule, so the renderer can show what answers back.
import {
  SCENE_BOTTOM,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  SCENE_TOP,
  VIEW_WIDTH,
} from './config.js';
import { drawGull, drawMaro, drawNia, glow, verticalGradient } from './paint.js';

/** Rain streaks over a scene, for the storm outside the windows. */
function drawRain(ctx, time, x0, y0, x1, y1, count) {
  ctx.save();
  ctx.strokeStyle = 'rgba(174,194,224,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const seed = i * 97.3;
    const x = x0 + ((seed * 1.7 + time * 60) % (x1 - x0));
    const y = y0 + ((seed * 2.3 + time * 260) % (y1 - y0));
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 12);
  }
  ctx.stroke();
  ctx.restore();
}

/** A flickering fire in the cottage hearth. */
function drawFire(ctx, x, y, time) {
  const flicker = 1 + Math.sin(time * 9) * 0.08 + Math.sin(time * 23) * 0.05;
  glow(ctx, x, y - 20, 90 * flicker, '#ff9a3c', 0.55);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.quadraticCurveTo(x - 30, y - 34 * flicker, x, y - 52 * flicker);
  ctx.quadraticCurveTo(x + 30, y - 34 * flicker, x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e86a2a';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.quadraticCurveTo(x - 18, y - 22 * flicker, x, y - 34 * flicker);
  ctx.quadraticCurveTo(x + 18, y - 22 * flicker, x + 16, y);
  ctx.closePath();
  ctx.fill();
  // Hearth stones.
  ctx.fillStyle = '#6b6258';
  ctx.fillRect(x - 44, y - 4, 88, 10);
  ctx.fillStyle = '#8a8074';
  ctx.fillRect(x - 48, y - 58, 10, 64);
  ctx.fillRect(x + 38, y - 58, 10, 64);
}

/** The keeper's cottage interior: hearth, window, table, cupboard, door. */
function paintCottage(ctx, state, time) {
  const f = state.flags;
  // Wooden walls: planks with varied shade, grain lines and knots.
  verticalGradient(ctx, 0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP, '#7d5c39', '#5a4026');
  for (let x = 0, i = 0; x < VIEW_WIDTH; x += 64, i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,170,0.05)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(x, SCENE_TOP, 64, SCENE_BOTTOM - SCENE_TOP);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, SCENE_TOP, 2, SCENE_BOTTOM - SCENE_TOP);
    // Grain: two wavy vertical lines per plank.
    ctx.strokeStyle = 'rgba(60,38,18,0.35)';
    ctx.lineWidth = 1;
    for (const gx of [x + 20, x + 44]) {
      ctx.beginPath();
      ctx.moveTo(gx, SCENE_TOP + 8);
      ctx.bezierCurveTo(gx + 4, 140, gx - 4, 230, gx + 2, 326);
      ctx.stroke();
    }
    // A knot on some planks.
    if (i % 3 === 1) {
      ctx.strokeStyle = 'rgba(60,38,18,0.5)';
      ctx.beginPath();
      ctx.ellipse(x + 32, 150 + (i % 4) * 36, 5, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Floor: planks with varied shade, board seams and grain.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 330, VIEW_WIDTH, SCENE_BOTTOM - 330);
  for (let y = 330, j = 0; y < SCENE_BOTTOM; y += 16, j += 1) {
    ctx.fillStyle = j % 2 === 0 ? 'rgba(255,220,170,0.05)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y, VIEW_WIDTH, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y, VIEW_WIDTH, 1);
    ctx.strokeStyle = 'rgba(60,38,18,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 9);
    ctx.bezierCurveTo(320, y + 6, 700, y + 12, 1280, y + 8);
    ctx.stroke();
  }
  // Warm fire glow pooling on the floor and wall by the hearth.
  glow(ctx, 320, 340, 150, '#ff9a3c', 0.30);
  glow(ctx, 320, 240, 120, '#ff9a3c', 0.18);
  // Cool moonlight shaft from the storm window onto the floor.
  ctx.fillStyle = 'rgba(150,180,230,0.10)';
  ctx.beginPath();
  ctx.moveTo(70, 180);
  ctx.lineTo(200, 180);
  ctx.lineTo(330, 396);
  ctx.lineTo(150, 396);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(200,220,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(110, 180);
  ctx.lineTo(170, 180);
  ctx.lineTo(250, 396);
  ctx.lineTo(190, 396);
  ctx.closePath();
  ctx.fill();
  // Rug: woven, with a patterned border, diamonds and fringe.
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.ellipse(660, 362, 112, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a83a48';
  ctx.beginPath();
  ctx.ellipse(660, 362, 100, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(660, 362, 88, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  for (let i = 0; i < 8; i += 1) {
    const dx = 590 + i * 20;
    const dy = 362 + (i % 2 === 0 ? -6 : 6);
    ctx.beginPath();
    ctx.moveTo(dx, dy - 4);
    ctx.lineTo(dx + 4, dy);
    ctx.lineTo(dx, dy + 4);
    ctx.lineTo(dx - 4, dy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#e8e0d0';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i += 1) {
    const fx = 548 + i * 4;
    ctx.beginPath();
    ctx.moveTo(fx, 360);
    ctx.lineTo(fx - 2, 368);
    ctx.stroke();
    const gx = 772 - i * 4;
    ctx.beginPath();
    ctx.moveTo(gx, 360);
    ctx.lineTo(gx + 2, 368);
    ctx.stroke();
  }
  if (f.shellCottage) {
    ctx.fillStyle = '#f2d8e8';
    ctx.beginPath();
    ctx.arc(700, 356, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window with the storm outside and a pale moon behind the cloud.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(46, 56, 178, 128);
  verticalGradient(ctx, 54, 64, 162, 112, '#3c4a63', '#1c2438');
  glow(ctx, 180, 96, 34, '#dfe8f5', 0.7);
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.arc(180, 96, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,140,170,0.6)';
  ctx.beginPath();
  ctx.arc(186, 92, 4, 0, Math.PI * 2);
  ctx.arc(174, 100, 3, 0, Math.PI * 2);
  ctx.fill();
  drawRain(ctx, time, 54, 64, 216, 176, 14);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(135, 64);
  ctx.lineTo(135, 176);
  ctx.moveTo(54, 120);
  ctx.lineTo(216, 120);
  ctx.stroke();
  // Hearth and fire.
  drawFire(ctx, 320, 330, time);
  // Maro by the fire.
  drawMaro(ctx, 440, 352, 1.15);
  // Table with the cloth — and a candle, a mug, a book and a bowl
  // sitting on top of it.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(760, 268, 170, 14);
  ctx.fillRect(776, 282, 12, 70);
  ctx.fillRect(902, 282, 12, 70);
  ctx.fillStyle = '#54381f';
  ctx.fillRect(760, 268, 170, 3);
  if (!f.clothTaken) {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(790, 268);
    ctx.quadraticCurveTo(845, 250, 900, 268);
    ctx.lineTo(895, 268);
    ctx.quadraticCurveTo(845, 258, 795, 268);
    ctx.fill();
    ctx.fillStyle = '#c9c2b2';
    ctx.fillRect(790, 262, 110, 6);
  }
  // Lit candle in a brass holder, left end of the table.
  glow(ctx, 786, 246, 26, '#ffb85c', 0.5);
  ctx.fillStyle = '#c9a24e';
  ctx.fillRect(780, 258, 12, 6);
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(782, 240, 8, 18);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(786, 230);
  ctx.quadraticCurveTo(792, 236, 786, 242);
  ctx.quadraticCurveTo(780, 236, 786, 230);
  ctx.fill();
  // A blue mug and an open book.
  ctx.fillStyle = '#3f6ea5';
  ctx.fillRect(820, 246, 18, 22);
  ctx.strokeStyle = '#3f6ea5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(842, 257, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#d8c9a8';
  ctx.beginPath();
  ctx.moveTo(856, 268);
  ctx.lineTo(856, 252);
  ctx.quadraticCurveTo(872, 248, 884, 254);
  ctx.lineTo(884, 268);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(860, 258);
  ctx.lineTo(880, 258);
  ctx.moveTo(860, 263);
  ctx.lineTo(880, 263);
  ctx.stroke();
  // A small wooden bowl of apples by the cupboard end.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(912, 264, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94a3c';
  ctx.beginPath();
  ctx.arc(906, 258, 5, 0, Math.PI * 2);
  ctx.arc(918, 257, 5, 0, Math.PI * 2);
  ctx.fill();
  // Cupboard, locked until the key opens it.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(920, 110, 150, 240);
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 3;
  ctx.strokeRect(920, 110, 150, 240);
  ctx.beginPath();
  ctx.moveTo(995, 110);
  ctx.lineTo(995, 350);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(985, 235, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1005, 235, 5, 0, Math.PI * 2);
  ctx.fill();
  if (f.cupboardOpen) {
    ctx.fillStyle = '#2c1e10';
    ctx.fillRect(928, 118, 60, 100);
    if (!f.oilTaken) {
      ctx.fillStyle = '#3f6ea5';
      ctx.fillRect(940, 170, 36, 44);
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('OIL', 944, 196);
    }
  }
  // Hooked pole hanging by the door, until Nia takes it.
  if (!f.hookTaken) {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1092, 140);
    ctx.lineTo(1112, 232);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1110, 226, 8, Math.PI * 0.1, Math.PI * 1.1);
    ctx.stroke();
  }
  // Door to the cliff path.
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(1150, 170, 130, 210);
  ctx.fillStyle = '#1c2438';
  ctx.fillRect(1162, 182, 106, 90);
  drawRain(ctx, time, 1162, 182, 1268, 272, 6);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(1252, 300, 5, 0, Math.PI * 2);
  ctx.fill();
  // Nia, standing on the rug.
  drawNia(ctx, 640, 380, 1.05, 1);
}

/** The cliff path: dusk sky, sea, lighthouse tower, pine, crevice. */
function paintCliff(ctx, state, time) {
  const f = state.flags;
  // Dusk sky: violet overhead, pink band, amber at the horizon.
  const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_TOP + 180);
  sky.addColorStop(0, '#3d2f55');
  sky.addColorStop(0.45, '#6a4a68');
  sky.addColorStop(0.75, '#c96a4a');
  sky.addColorStop(1, '#e89a52');
  ctx.fillStyle = sky;
  ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, 180);
  // A few early stars high up, away from the sun.
  ctx.fillStyle = 'rgba(232,238,247,0.85)';
  for (const [sx, sy, sr] of [[60, 60, 1.6], [110, 48, 1.2], [920, 52, 1.5], [990, 76, 1.2], [1180, 56, 1.6], [520, 44, 1.2]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Low sun, half swallowed by storm cloud.
  glow(ctx, 300, 150, 70, '#f2a54e', 0.8);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(300, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  // Layered storm clouds, soft-edged, drifting across the sun.
  ctx.fillStyle = 'rgba(60,60,70,0.85)';
  ctx.beginPath();
  ctx.ellipse(360, 130, 120, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(180, 100, 100, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,70,90,0.7)';
  ctx.beginPath();
  ctx.ellipse(640, 84, 150, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1020, 96, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(233,154,82,0.5)';
  ctx.beginPath();
  ctx.ellipse(300, 178, 190, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  drawGull(ctx, 700, 110, 1);
  drawGull(ctx, 760, 90, 0.8);
  drawGull(ctx, 840, 130, 1.1);
  // Sea: deep gradient, two layers of waves, whitecaps, and the sun's
  // gold reflection column under it.
  verticalGradient(ctx, 0, 214, VIEW_WIDTH, 90, '#2c4a6e', '#16283e');
  ctx.fillStyle = 'rgba(242,165,78,0.35)';
  for (let i = 0; i < 5; i += 1) {
    const y = 222 + i * 14;
    const w = 46 - i * 6;
    ctx.fillRect(300 - w / 2 + Math.sin(time * 2 + i) * 6, y, w, 3);
  }
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 232 + i * 11;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 16) {
      const wave = Math.sin((x + time * 40 + i * 53) / 42) * 3;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Second, finer wave layer travelling the other way.
  ctx.strokeStyle = 'rgba(180,205,235,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i += 1) {
    const y = 238 + i * 12;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 20) {
      const wave = Math.sin((x - time * 55 + i * 71) / 30) * 2.5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Whitecaps breaking where the sea meets the cliff base.
  ctx.strokeStyle = 'rgba(240,248,255,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const wx = 60 + i * 140;
    const wy = 292 + Math.sin(i * 2.1) * 6;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 14, wy - 5, wx + 30, wy);
    ctx.stroke();
  }
  // Cliff rock the path runs along.
  ctx.fillStyle = '#4a3f38';
  ctx.beginPath();
  ctx.moveTo(0, 396);
  ctx.lineTo(0, 300);
  ctx.quadraticCurveTo(320, 268, 640, 296);
  ctx.quadraticCurveTo(960, 322, 1280, 290);
  ctx.lineTo(1280, 396);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4f45';
  ctx.beginPath();
  ctx.moveTo(0, 396);
  ctx.lineTo(0, 330);
  ctx.quadraticCurveTo(400, 306, 800, 330);
  ctx.lineTo(1280, 320);
  ctx.lineTo(1280, 396);
  ctx.closePath();
  ctx.fill();
  // Pine tree with resin.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(158, 210, 14, 100);
  ctx.fillStyle = '#2c5a34';
  ctx.beginPath();
  ctx.moveTo(165, 90);
  ctx.lineTo(110, 200);
  ctx.lineTo(220, 200);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(165, 130);
  ctx.lineTo(122, 226);
  ctx.lineTo(208, 226);
  ctx.closePath();
  ctx.fill();
  if (!f.resinTaken) {
    ctx.fillStyle = '#d98e2b';
    ctx.beginPath();
    ctx.arc(178, 250, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rock crevice holding the flint.
  ctx.fillStyle = '#2c2622';
  ctx.beginPath();
  ctx.moveTo(560, 300);
  ctx.lineTo(600, 268);
  ctx.lineTo(650, 300);
  ctx.lineTo(630, 330);
  ctx.lineTo(580, 330);
  ctx.closePath();
  ctx.fill();
  if (!f.flintTaken) {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.moveTo(596, 296);
    ctx.lineTo(606, 288);
    ctx.lineTo(616, 296);
    ctx.lineTo(612, 308);
    ctx.lineTo(600, 310);
    ctx.closePath();
    ctx.fill();
  }
  // Loose rock with a hidden shell behind it.
  ctx.fillStyle = '#6b5a4c';
  ctx.beginPath();
  ctx.moveTo(800, 340);
  ctx.lineTo(830, 296);
  ctx.lineTo(872, 300);
  ctx.lineTo(890, 340);
  ctx.closePath();
  ctx.fill();
  if (f.shellCliff) {
    ctx.fillStyle = '#f2d8e8';
    ctx.beginPath();
    ctx.arc(852, 348, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lighthouse tower, lamp dark for now.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(1050, 380);
  ctx.lineTo(1075, 120);
  ctx.lineTo(1155, 120);
  ctx.lineTo(1180, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.moveTo(1056, 330);
  ctx.lineTo(1174, 330);
  ctx.lineTo(1170, 356);
  ctx.lineTo(1060, 356);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(1068, 88, 94, 36);
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : '#3c4250';
  ctx.fillRect(1076, 94, 78, 24);
  if (f.lampLit) glow(ctx, 1115, 106, 60, '#ffe9a8', 0.9);
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.moveTo(1062, 88);
  ctx.lineTo(1168, 88);
  ctx.lineTo(1152, 66);
  ctx.lineTo(1078, 66);
  ctx.closePath();
  ctx.fill();
  // Door at the tower's foot.
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(1096, 300, 38, 80);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(1128, 342, 4, 0, Math.PI * 2);
  ctx.fill();
  // Path back to the cottage, far left.
  ctx.fillStyle = '#7a6a58';
  ctx.beginPath();
  ctx.moveTo(0, 396);
  ctx.lineTo(0, 330);
  ctx.lineTo(90, 322);
  ctx.lineTo(110, 396);
  ctx.closePath();
  ctx.fill();
  drawRain(ctx, time, 0, SCENE_TOP, VIEW_WIDTH, 240, 26);
  drawNia(ctx, 430, 372, 1.05, 1);
}

/** The lamp room at the top of the tower: brass lamp, cracked lens, sea. */
function paintLamp(ctx, state, time) {
  const f = state.flags;
  verticalGradient(ctx, 0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP, '#3c3a4a', '#23222e');
  // Round windows showing the storm.
  for (const wx of [180, 1100]) {
    ctx.fillStyle = '#14141c';
    ctx.beginPath();
    ctx.arc(wx, 160, 84, 0, Math.PI * 2);
    ctx.fill();
    verticalGradient(ctx, wx - 72, 88, 144, 144, '#3c4a63', '#1c2438');
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, 160, 72, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#3c4a63';
    ctx.fillRect(wx - 72, 88, 144, 144);
    drawRain(ctx, time, wx - 72, 88, wx + 72, 232, 10);
    ctx.restore();
    ctx.strokeStyle = '#6b5a3c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(wx, 160, 76, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Windowsill shell, left window.
  if (f.shellLamp) {
    ctx.fillStyle = '#f2d8e8';
    ctx.beginPath();
    ctx.arc(180, 246, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass lamp in the middle, on its pedestal.
  ctx.fillStyle = '#6b5a3c';
  ctx.fillRect(600, 330, 90, 56);
  ctx.fillStyle = '#8a6a3c';
  ctx.fillRect(588, 316, 114, 16);
  ctx.fillStyle = '#c9a24e';
  ctx.beginPath();
  ctx.moveTo(612, 316);
  ctx.lineTo(618, 210);
  ctx.lineTo(672, 210);
  ctx.lineTo(678, 316);
  ctx.closePath();
  ctx.fill();
  // The great lens: cracked until mended, glowing once lit.
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : '#bcd0e0';
  ctx.beginPath();
  ctx.arc(645, 160, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(645, 160, 52, 0, Math.PI * 2);
  ctx.stroke();
  if (f.lampLit) {
    glow(ctx, 645, 160, 150, '#ffe9a8', 0.85);
    // Beams radiate from the lamp — but only where no text ever sits:
    // two shallow wedges clipped to the top strip above the title
    // (y 34–88; the title glyphs start at ~y 95), and a pool of light
    // on the floor below the button (y 336–396). Nothing crosses the
    // title, the score lines or the button text.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, SCENE_TOP, VIEW_WIDTH, 54);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,233,168,0.55)';
    ctx.beginPath();
    ctx.moveTo(645, 160);
    ctx.lineTo(60, 34);
    ctx.lineTo(240, 34);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(645, 160);
    ctx.lineTo(1220, 34);
    ctx.lineTo(1040, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,233,168,0.30)';
    ctx.beginPath();
    ctx.ellipse(645, 372, 130, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (!f.lensMended) {
    ctx.strokeStyle = '#4a4a55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(645, 112);
    ctx.lineTo(628, 150);
    ctx.lineTo(650, 168);
    ctx.lineTo(636, 200);
    ctx.moveTo(620, 130);
    ctx.lineTo(660, 150);
    ctx.moveTo(672, 130);
    ctx.lineTo(640, 172);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(217,142,43,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(645, 112);
    ctx.lineTo(628, 150);
    ctx.lineTo(650, 168);
    ctx.lineTo(636, 200);
    ctx.stroke();
  }
  // Oil reservoir beside the lamp, with a level that rises when poured.
  ctx.fillStyle = '#3f6ea5';
  ctx.fillRect(730, 300, 70, 66);
  ctx.fillStyle = '#2c4a6e';
  ctx.fillRect(730, 300, 70, f.oilPoured ? 20 : 52);
  ctx.fillStyle = '#c9a24e';
  ctx.fillRect(756, 282, 18, 20);
  ctx.fillStyle = '#e8e0d0';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('OIL', 748, 390);
  // Stairs down, far left.
  ctx.fillStyle = '#4a3f38';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(30 + i * 4, 300 + i * 16, 110 - i * 8, 14);
  }
  // Nia stands left of the lamp so her head never grazes the win
  // screen's score lines (v2 fix: she was at x 480, under the text).
  drawNia(ctx, 415, 380, 1.05, 1);
}

// ---- Hotspots ---------------------------------------------------------

/** Hotspot rects are canvas coordinates; `when` hides one until it matters. */
export const SCENES = {
  [SCENE_COTTAGE]: {
    name: "Keeper's Cottage",
    paint: paintCottage,
    hotspots: [
      { id: 'window', label: 'Storm window', verb: 'Look out', x: 50, y: 60, w: 170, h: 120 },
      { id: 'fireplace', label: 'Hearth fire', verb: 'Warm hands', x: 250, y: 170, w: 150, h: 210 },
      { id: 'maro', label: 'Old keeper Maro', verb: 'Talk', x: 400, y: 210, w: 110, h: 170 },
      { id: 'rug', label: 'Woven rug', verb: 'Lift', x: 560, y: 330, w: 200, h: 56 },
      { id: 'table', label: 'Table', verb: 'Take cloth', x: 760, y: 240, w: 170, h: 140 },
      { id: 'cupboard', label: 'Cupboard', verb: 'Open', x: 920, y: 110, w: 150, h: 240 },
      { id: 'hook', label: 'Hooked pole', verb: 'Take', x: 1078, y: 130, w: 48, h: 110, when: (s) => !s.flags.hookTaken },
      { id: 'door', label: 'Door to the cliff', verb: 'Go outside', x: 1150, y: 170, w: 130, h: 210 },
    ],
  },
  [SCENE_CLIFF]: {
    name: 'Cliff Path',
    paint: paintCliff,
    hotspots: [
      { id: 'pine', label: 'Old pine', verb: 'Gather resin', x: 100, y: 90, w: 130, h: 220 },
      { id: 'crevice', label: 'Rock crevice', verb: 'Reach in', x: 540, y: 260, w: 130, h: 80 },
      { id: 'rock', label: 'Loose rock', verb: 'Look behind', x: 790, y: 290, w: 110, h: 60 },
      { id: 'sea', label: 'The sea', verb: 'Look', x: 300, y: 220, w: 300, h: 80 },
      { id: 'tower-door', label: 'Lighthouse door', verb: 'Climb up', x: 1090, y: 290, w: 60, h: 90 },
      { id: 'cottage-door', label: 'Path to the cottage', verb: 'Go inside', x: 0, y: 320, w: 110, h: 76 },
    ],
  },
  [SCENE_LAMP]: {
    name: 'Lamp Room',
    paint: paintLamp,
    hotspots: [
      { id: 'windowsill', label: 'Windowsill', verb: 'Look', x: 100, y: 200, w: 160, h: 90 },
      { id: 'stairs', label: 'Stairs down', verb: 'Go down', x: 24, y: 290, w: 130, h: 96 },
      { id: 'lens', label: 'Cracked lens', verb: 'Mend', x: 590, y: 105, w: 110, h: 110 },
      { id: 'lamp', label: 'The great lamp', verb: 'Light it', x: 580, y: 210, w: 130, h: 120 },
      { id: 'reservoir', label: 'Oil reservoir', verb: 'Pour oil', x: 724, y: 276, w: 82, h: 100 },
    ],
  },
};

/** The hotspots of a scene that are visible right now. */
export function visibleHotspots(state) {
  const scene = SCENES[state.scene];
  if (!scene) return [];
  return scene.hotspots.filter((h) => !h.when || h.when(state));
}

/** Find a hotspot by id in the current scene. */
export function hotspotById(state, id) {
  return visibleHotspots(state).find((h) => h.id === id) ?? null;
}

/** The hotspot at canvas point (x, y), or null. */
export function hotspotAt(state, x, y) {
  return visibleHotspots(state).find((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) ?? null;
}
