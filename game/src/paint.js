// Canvas painting helpers: every picture in the game is drawn here in
// code — gradient skies, wooden walls, the sea, the two characters and
// the inventory icons. No image files, no network, no fonts beyond the
// system stack.
import { ITEM_NAMES } from './config.js';

/** Fill a rectangle with a vertical gradient between two colours. */
export function verticalGradient(ctx, x, y, w, h, top, bottom) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial glow (firelight, lamplight, the moon). */
export function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Rounded rectangle path, for panels and buttons. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Nia, the apprentice keeper: teal cloak, dark hair in a long braid, a
// satchel on a strap, boots — a person, not a dot, even at 300px.
// `x, y` is the ground under her feet; `scale` sizes her. She stands
// about 118 units tall at scale 1 (v1 was ~70). */
export function drawNia(ctx, x, y, scale, facing) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Soft shadow under her boots.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -1 * s, 22 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(-14 * s, -10 * s, 11 * s, 10 * s);
  ctx.fillRect(3 * s, -10 * s, 11 * s, 10 * s);
  // Cloak: flared, with a darker shaded side and a gold hem.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-20 * s, -8 * s);
  ctx.quadraticCurveTo(-26 * s, -52 * s, -12 * s, -94 * s);
  ctx.lineTo(12 * s, -94 * s);
  ctx.quadraticCurveTo(26 * s, -52 * s, 20 * s, -8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#256863';
  ctx.beginPath();
  ctx.moveTo(6 * s, -92 * s);
  ctx.quadraticCurveTo(20 * s, -52 * s, 16 * s, -8 * s);
  ctx.lineTo(8 * s, -8 * s);
  ctx.quadraticCurveTo(12 * s, -52 * s, 4 * s, -92 * s);
  ctx.closePath();
  ctx.fill();
  // Gold hem and belt with a brass buckle.
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(-19 * s, -12 * s);
  ctx.quadraticCurveTo(0, -8 * s, 19 * s, -12 * s);
  ctx.stroke();
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(-17 * s, -46 * s, 34 * s, 7 * s);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-4 * s, -48 * s, 8 * s, 11 * s);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(-2 * s, -45 * s, 4 * s, 5 * s);
  // Sleeves: one arm down, one hand on the satchel strap.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-12 * s, -90 * s);
  ctx.quadraticCurveTo(-24 * s, -66 * s, -18 * s, -44 * s);
  ctx.lineTo(-10 * s, -46 * s);
  ctx.quadraticCurveTo(-14 * s, -66 * s, -6 * s, -86 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(-16 * s, -42 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  // Satchel strap across the cloak and the satchel at her hip.
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(-10 * s, -92 * s);
  ctx.lineTo(14 * s, -44 * s);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(10 * s, -50 * s, 14 * s, 16 * s);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(10 * s, -50 * s, 14 * s, 5 * s);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(17 * s, -42 * s, 2 * s, 0, Math.PI * 2);
  ctx.fill();
  // Collar and clasp at the neck.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-8 * s, -94 * s);
  ctx.lineTo(0, -86 * s);
  ctx.lineTo(8 * s, -94 * s);
  ctx.closePath();
  ctx.fill();
  // Head: warm face, dark eyes, a small smile, blush.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -106 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(-4.5 * s, -107 * s, 1.6 * s, 0, Math.PI * 2);
  ctx.arc(4.5 * s, -107 * s, 1.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.arc(0, -102 * s, 3.5 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(224,120,90,0.55)';
  ctx.beginPath();
  ctx.arc(-8 * s, -101 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.arc(8 * s, -101 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Hair: dark cap, a bun, and a long braid down her back.
  ctx.fillStyle = '#2e2013';
  ctx.beginPath();
  ctx.arc(0, -109 * s, 13.5 * s, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-6 * s, -120 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13 * s, -110 * s, 4 * s, 22 * s);
  ctx.fillRect(9 * s, -110 * s, 4 * s, 22 * s);
  ctx.fillStyle = '#2e2013';
  ctx.beginPath();
  ctx.moveTo(13 * s, -104 * s);
  ctx.quadraticCurveTo(20 * s, -84 * s, 14 * s, -66 * s);
  ctx.lineTo(9 * s, -68 * s);
  ctx.quadraticCurveTo(14 * s, -84 * s, 9 * s, -102 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(10 * s, -68 * s, 6 * s, 3 * s);
  ctx.restore();
}

/** Old keeper Maro, seated on a stool by the fire: grey beard, brown
// coat with brass buttons, a flat cap, bushy brows, a walking stick —
// a face that has watched fifty storms. About 108 units tall at
// scale 1 (v1 was ~70). */
export function drawMaro(ctx, x, y, scale) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  // Soft shadow and the stool he sits on.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -1 * s, 26 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-20 * s, -22 * s, 40 * s, 8 * s);
  ctx.fillRect(-16 * s, -14 * s, 6 * s, 14 * s);
  ctx.fillRect(10 * s, -14 * s, 6 * s, 14 * s);
  // Seated body: heavy brown coat, darker shaded side, brass buttons.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-24 * s, -20 * s);
  ctx.quadraticCurveTo(-30 * s, -52 * s, -14 * s, -72 * s);
  ctx.lineTo(14 * s, -72 * s);
  ctx.quadraticCurveTo(30 * s, -52 * s, 24 * s, -20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#54381f';
  ctx.beginPath();
  ctx.moveTo(8 * s, -70 * s);
  ctx.quadraticCurveTo(24 * s, -52 * s, 20 * s, -20 * s);
  ctx.lineTo(10 * s, -20 * s);
  ctx.quadraticCurveTo(14 * s, -50 * s, 4 * s, -70 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  for (const by of [-62, -48, -34]) {
    ctx.beginPath();
    ctx.arc(0, by * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Coat collar and a woollen scarf.
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.moveTo(-12 * s, -72 * s);
  ctx.lineTo(0, -62 * s);
  ctx.lineTo(12 * s, -72 * s);
  ctx.closePath();
  ctx.fill();
  // Arms: one hand on his knee, one gripping the walking stick.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-14 * s, -68 * s);
  ctx.quadraticCurveTo(-28 * s, -48 * s, -20 * s, -28 * s);
  ctx.lineTo(-12 * s, -30 * s);
  ctx.quadraticCurveTo(-18 * s, -48 * s, -8 * s, -64 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(-19 * s, -27 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Walking stick with a curved top, gripped in his right hand.
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(30 * s, -78 * s);
  ctx.quadraticCurveTo(38 * s, -84 * s, 34 * s, -70 * s);
  ctx.lineTo(36 * s, 0);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(34 * s, -62 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Head: weathered face, bushy white brows, kind eyes.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -86 * s, 14 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.arc(-5 * s, -88 * s, 1.7 * s, 0, Math.PI * 2);
  ctx.arc(5 * s, -88 * s, 1.7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(-9 * s, -93 * s);
  ctx.lineTo(-1 * s, -92 * s);
  ctx.moveTo(1 * s, -92 * s);
  ctx.lineTo(9 * s, -93 * s);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.arc(0, -80 * s, 4 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // Full grey beard, down to his chest.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-12 * s, -80 * s);
  ctx.quadraticCurveTo(-14 * s, -58 * s, 0, -52 * s);
  ctx.quadraticCurveTo(14 * s, -58 * s, 12 * s, -80 * s);
  ctx.quadraticCurveTo(6 * s, -74 * s, 0, -76 * s);
  ctx.quadraticCurveTo(-6 * s, -74 * s, -12 * s, -80 * s);
  ctx.fill();
  // Flat cap with a brim.
  ctx.fillStyle = '#4a3b2a';
  ctx.beginPath();
  ctx.arc(0, -94 * s, 14.5 * s, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15 * s, -96 * s, 30 * s, 4 * s);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-2 * s, -104 * s, 4 * s, 4 * s);
  ctx.restore();
}

/** A small gull, two strokes and a body, for the cliff sky. */
export function drawGull(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(-3, -5, 0, 0);
  ctx.quadraticCurveTo(3, -5, 8, 0);
  ctx.stroke();
  ctx.restore();
}

/** Draw one inventory item's icon inside a 34x34 box at (x, y).
// v2: icons are scaled up ~18% and each shape carries a dark outline,
// so they read clearly in the strip even at 300px. */
export function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.translate(17, 17);
  ctx.scale(1.18, 1.18);
  ctx.translate(-17, -17);
  ctx.lineJoin = 'round';
  if (id === 'key') {
    ctx.strokeStyle = '#f2c14e';
    ctx.fillStyle = '#f2c14e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 10, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, 15);
    ctx.lineTo(26, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, 21);
    ctx.lineTo(26, 16);
    ctx.moveTo(24, 24);
    ctx.lineTo(29, 19);
    ctx.stroke();
  } else if (id === 'hook') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 4);
    ctx.lineTo(26, 28);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(24, 22, 6, Math.PI * 0.1, Math.PI * 1.1);
    ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(6, 8);
    ctx.quadraticCurveTo(17, 2, 28, 8);
    ctx.quadraticCurveTo(30, 20, 26, 28);
    ctx.quadraticCurveTo(17, 32, 8, 28);
    ctx.quadraticCurveTo(4, 18, 6, 8);
    ctx.fill();
    ctx.strokeStyle = '#7a9cc6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 16);
    ctx.lineTo(26, 16);
    ctx.moveTo(8, 22);
    ctx.lineTo(26, 22);
    ctx.stroke();
  } else if (id === 'resin') {
    ctx.fillStyle = '#d98e2b';
    ctx.beginPath();
    ctx.moveTo(17, 4);
    ctx.quadraticCurveTo(28, 16, 26, 26);
    ctx.quadraticCurveTo(17, 32, 8, 26);
    ctx.quadraticCurveTo(6, 16, 17, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(13, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#3f6ea5';
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(24, 10);
    ctx.lineTo(26, 30);
    ctx.lineTo(8, 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(14, 4, 6, 6);
    ctx.beginPath();
    ctx.moveTo(24, 12);
    ctx.quadraticCurveTo(32, 14, 30, 20);
    ctx.quadraticCurveTo(28, 16, 24, 16);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('OIL', 11, 23);
  } else if (id === 'flint') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(18, 5);
    ctx.lineTo(28, 12);
    ctx.lineTo(26, 26);
    ctx.lineTo(12, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a8a96';
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.lineTo(18, 8);
    ctx.lineTo(22, 13);
    ctx.lineTo(15, 17);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'shell') {
    ctx.fillStyle = '#f2d8e8';
    ctx.beginPath();
    ctx.moveTo(17, 8);
    ctx.quadraticCurveTo(28, 8, 28, 18);
    ctx.quadraticCurveTo(28, 28, 17, 30);
    ctx.quadraticCurveTo(6, 28, 6, 18);
    ctx.quadraticCurveTo(6, 8, 17, 8);
    ctx.fill();
    ctx.strokeStyle = '#c98aa8';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(17, 10);
      ctx.lineTo(10 + i * 3.5, 28);
      ctx.stroke();
    }
  }
  // Dark outline ring so the icon pops off the slot at any size.
  ctx.strokeStyle = 'rgba(20,20,28,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(17, 17, 15.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The item's name, for the strip label and tooltips. */
export function itemName(id) {
  return ITEM_NAMES[id] ?? id;
}
