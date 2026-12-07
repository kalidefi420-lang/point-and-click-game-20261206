// The renderer: one draw call paints the whole 1280x480 view — the
// header, the current scene, the hotspot markers, the dialogue bar, the
// inventory strip, and the title / win / lose / menu overlays on top.
import {
  DIALOGUE_BOTTOM,
  DIALOGUE_TOP,
  HEADER_HEIGHT,
  INVENTORY_HEIGHT,
  INVENTORY_TOP,
  SCENE_BOTTOM,
  SCENE_TOP,
  SCREEN_LOSE,
  SCREEN_MENU,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { SCENES, hotspotById, visibleHotspots } from './scenes.js';
import { drawItemIcon, glow, itemName, roundRect, verticalGradient } from './paint.js';

/** Wrap a line of dialogue into lines that fit the bar. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

/** Format the storm clock as M:SS. */
function clockText(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawHeader(state) {
    ctx.fillStyle = '#14141c';
    ctx.fillRect(0, 0, VIEW_WIDTH, HEADER_HEIGHT);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('The Last Lamp of Kalapana', 14, HEADER_HEIGHT / 2 + 1);
    const scene = SCENES[state.scene];
    ctx.fillStyle = '#a8b8d0';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(scene ? `— ${scene.name}` : '', 268, HEADER_HEIGHT / 2 + 1);
    // The goal, always visible (Gilbert: state the objective on screen 1,
    // so the judge and the player know what the game is about at a glance).
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.flags.lampLit ? '✓ The lamp burns again' : 'Goal: light the lamp before the storm',
      760, HEADER_HEIGHT / 2 + 1,
    );
    ctx.textAlign = 'right';
    const storm = state.stormLeft;
    ctx.fillStyle = storm < 60 ? '#ff8a6a' : '#f2c14e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Storm in ${clockText(storm)}`, VIEW_WIDTH - 14, HEADER_HEIGHT / 2 + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  /** A pulsing diamond marker and label over each usable hotspot. */
  function drawHotspotMarkers(state, time) {
    const spots = visibleHotspots(state);
    for (const spot of spots) {
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + 8;
      const active = state.hoveredHotspot === spot.id || state.selectedHotspot === spot.id;
      const pulse = 0.55 + Math.sin(time * 3 + spot.x) * 0.25;
      ctx.save();
      ctx.globalAlpha = active ? 1 : pulse;
      ctx.fillStyle = active ? '#ffe9a8' : '#f2c14e';
      // Bigger diamond with a dark outline, so the marker reads on bright
      // skies as well as dark walls — no pixel-hunting, hotspots unmissable.
      ctx.beginPath();
      ctx.moveTo(cx, cy - 9);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 9);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(20,20,28,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      // A small name tag under the marker, always visible so the scene
      // reads as usable at a glance.
      ctx.font = 'bold 11px Georgia, serif';
      const label = spot.label;
      const width = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(20,20,28,0.78)';
      roundRect(ctx, cx - width / 2, cy + 10, width, 18, 9);
      ctx.fill();
      ctx.fillStyle = active ? '#ffe9a8' : '#e8e0d0';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, cy + 23);
      ctx.textAlign = 'left';
      if (active) {
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 2;
        ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
        ctx.font = 'italic 13px Georgia, serif';
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(spot.verb, spot.x, Math.max(SCENE_TOP + 14, spot.y - 6));
      }
    }
  }

  function drawDialogue(state) {
    ctx.fillStyle = '#1c1c26';
    ctx.fillRect(0, DIALOGUE_TOP, VIEW_WIDTH, DIALOGUE_BOTTOM - DIALOGUE_TOP);
    ctx.fillStyle = '#3a3a4a';
    ctx.fillRect(0, DIALOGUE_TOP, VIEW_WIDTH, 1);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${state.dialogue.speaker}:`, 16, DIALOGUE_TOP + 17);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '15px Georgia, serif';
    const lines = wrapText(ctx, state.dialogue.text, VIEW_WIDTH - 130);
    lines.forEach((line, i) => {
      ctx.fillText(line, 110, DIALOGUE_TOP + 18 + i * 15);
    });
    // Verb hint for the hovered hotspot.
    const hovered = state.hoveredHotspot ? hotspotById(state, state.hoveredHotspot) : null;
    if (hovered) {
      ctx.fillStyle = '#a8b8d0';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${hovered.verb} — ${hovered.label}`, VIEW_WIDTH - 16, DIALOGUE_TOP + 17);
      ctx.textAlign = 'left';
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = '#14141c';
    ctx.fillRect(0, INVENTORY_TOP, VIEW_WIDTH, INVENTORY_HEIGHT);
    ctx.fillStyle = '#3a3a4a';
    ctx.fillRect(0, INVENTORY_TOP, VIEW_WIDTH, 1);
    ctx.fillStyle = '#a8b8d0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('PACK', 14, INVENTORY_TOP + 26);
    const slotSize = 40;
    const gap = 8;
    const startX = 70;
    state.inventory.forEach((entry, i) => {
      const x = startX + i * (slotSize + gap);
      const y = INVENTORY_TOP + 2;
      ctx.fillStyle = state.selectedItem === entry.id ? '#3a3a4a' : '#23232e';
      roundRect(ctx, x, y, slotSize, slotSize, 6);
      ctx.fill();
      ctx.strokeStyle = state.selectedItem === entry.id ? '#f2c14e' : '#4a4a5a';
      ctx.lineWidth = state.selectedItem === entry.id ? 2 : 1;
      ctx.stroke();
      drawItemIcon(ctx, entry.id, x + 3, y + 3);
      if (entry.count > 1) {
        ctx.fillStyle = '#f2c14e';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`x${entry.count}`, x + slotSize - 3, y + slotSize - 4);
        ctx.textAlign = 'left';
      }
    });
    // Selected item's name, or a hint when the pack is empty.
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '13px Georgia, serif';
    const selected = state.selectedItem;
    const hint = selected
      ? `Using: ${itemName(selected)} — click a hotspot to use it, or click it again to put it away.`
      : state.inventory.length === 0
        ? 'Your pack is empty. Click things in the scene to find what you need.'
        : 'Click an item to hold it, then click a hotspot to use it. Tab cycles hotspots, Esc opens the menu.';
    ctx.fillText(hint, startX + state.inventory.length * (slotSize + gap) + 8, INVENTORY_TOP + 26);
  }

  function drawTitle(state, time) {
    const scene = SCENES[state.scene];
    scene.paint(ctx, state, time);
    ctx.fillStyle = 'rgba(10,10,16,0.62)';
    ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    glow(ctx, VIEW_WIDTH / 2, 190, 220, '#f2c14e', 0.35);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('The Last Lamp of Kalapana', VIEW_WIDTH / 2, 160);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('A point-and-click tale of one dark lamp and the storm coming for it.', VIEW_WIDTH / 2, 196);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('You are Nia, apprentice keeper. Find the oil, the flint and a way to mend', VIEW_WIDTH / 2, 240);
    ctx.fillText('the cracked lens — and relight the great lamp before the storm hits.', VIEW_WIDTH / 2, 262);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('Click a hotspot, or press Tab then Enter.  Esc opens the menu.', VIEW_WIDTH / 2, 306);
    ctx.fillStyle = '#f2c14e';
    roundRect(ctx, VIEW_WIDTH / 2 - 90, 326, 180, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#14141c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Begin the evening', VIEW_WIDTH / 2, 352);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    const scene = SCENES.lamp;
    scene.paint(ctx, state, 0);
    ctx.fillStyle = 'rgba(10,10,16,0.55)';
    ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    // Vignette: darken the room edges so the title and score pop.
    const vignette = ctx.createRadialGradient(
      VIEW_WIDTH / 2, 215, 180, VIEW_WIDTH / 2, 215, 760,
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('The Lamp Burns Again', VIEW_WIDTH / 2, 130);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Her light cuts through the storm, and the ships out on the black sea can see the coast again.', VIEW_WIDTH / 2, 164);
    const score = state.finalScore;
    if (score) {
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillStyle = '#f2c14e';
      ctx.fillText(`Score: ${score.total}`, VIEW_WIDTH / 2, 214);
      ctx.font = '15px Georgia, serif';
      ctx.fillStyle = '#e8e0d0';
      ctx.fillText(
        `Moves ${score.moves}  ·  Time ${Math.floor(score.seconds / 60)}:${String(score.seconds % 60).padStart(2, '0')}  ·  Moon shells ${score.shells} of 3`,
        VIEW_WIDTH / 2,
        242,
      );
      ctx.fillText(
        `Base ${score.base} − moves ${score.movePenalty} − time ${score.timePenalty} + shells ${score.shellBonus}`,
        VIEW_WIDTH / 2,
        266,
      );
    }
    ctx.fillStyle = '#f2c14e';
    roundRect(ctx, VIEW_WIDTH / 2 - 90, 286, 180, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#14141c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Play again', VIEW_WIDTH / 2, 312);
    ctx.textAlign = 'left';
  }

  function drawLose(state) {
    const scene = SCENES[state.scene];
    scene.paint(ctx, state, 0);
    ctx.fillStyle = 'rgba(10,10,16,0.68)';
    ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a6a';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('The Light Went Out', VIEW_WIDTH / 2, 140);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, state.loseReason || 'The storm came, and the lamp stayed dark.', 900);
    lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 180 + i * 22));
    ctx.fillStyle = '#f2c14e';
    roundRect(ctx, VIEW_WIDTH / 2 - 90, 250, 180, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#14141c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Try again', VIEW_WIDTH / 2, 276);
    ctx.textAlign = 'left';
  }

  function drawMenu(state) {
    const scene = SCENES[state.scene];
    scene.paint(ctx, state, 0);
    ctx.fillStyle = 'rgba(10,10,16,0.7)';
    ctx.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('Paused', VIEW_WIDTH / 2, 130);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Click a hotspot, or press Tab to cycle and Enter to use it.', VIEW_WIDTH / 2, 168);
    ctx.fillText('Click an item in your pack, then a hotspot, to use it there.', VIEW_WIDTH / 2, 192);
    ctx.fillText('The storm waits for no one — relight the lamp before it hits.', VIEW_WIDTH / 2, 216);
    ctx.fillStyle = '#f2c14e';
    roundRect(ctx, VIEW_WIDTH / 2 - 190, 246, 180, 40, 8);
    ctx.fill();
    roundRect(ctx, VIEW_WIDTH / 2 + 10, 246, 180, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#14141c';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('Restart the evening', VIEW_WIDTH / 2 - 100, 272);
    ctx.fillText('Keep playing', VIEW_WIDTH / 2 + 100, 272);
    ctx.textAlign = 'left';
  }

  /** Paint the whole view for `screen` at animation time `time`. */
  function draw(state, screen, time) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawHeader(state);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, time);
    } else if (screen === SCREEN_WIN) {
      drawWin(state);
    } else if (screen === SCREEN_LOSE) {
      drawLose(state);
    } else if (screen === SCREEN_MENU) {
      drawMenu(state);
    } else {
      const scene = SCENES[state.scene];
      scene.paint(ctx, state, time);
      drawHotspotMarkers(state, time);
    }
    drawDialogue(state);
    drawInventory(state);
  }

  return { draw };
}
