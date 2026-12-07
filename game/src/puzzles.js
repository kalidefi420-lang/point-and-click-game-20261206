// The puzzle logic: what happens when Nia uses a hotspot, with or
// without an inventory item in hand. Every step follows from the story
// — a key opens a cupboard, a pole reaches a crevice, resin and cloth
// mend a lens — never by trying everything on everything. This file
// also owns the win and the two honest ways to lose.
import {
  ITEM_CLOTH,
  ITEM_FLINT,
  ITEM_HOOK,
  ITEM_KEY,
  ITEM_OIL,
  ITEM_RESIN,
  ITEM_SHELL,
  MAX_FAILED_LIGHTS,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
} from './config.js';
import { talkToMaro } from './dialogue.js';
import { addItem, computeScore, countMove, hasItem, removeItem, say } from './state.js';
import { playClick, playLocked, playLose, playPickup, playWin } from './audio.js';

/** End the game in a win: lamp lit, score tallied, fanfare. */
function winGame(state) {
  state.flags.lampLit = true;
  state.won = true;
  state.finalScore = computeScore(state);
  say(
    state,
    'Nia',
    'She burns! The lamp is lit — her light cuts through the storm and the whole coast can see her again.',
  );
  playWin();
}

/** End the game in a loss, with the reason the player sees. */
function loseGame(state, reason) {
  state.lost = true;
  state.loseReason = reason;
  state.finalScore = computeScore(state);
  say(state, 'Nia', reason);
  playLose();
}

/** The storm clock hit zero. */
export function stormArrives(state) {
  if (state.won || state.lost) return;
  loseGame(
    state,
    'The storm hits the cliff — rain lashes the dark tower and the chance to light the lamp is gone. The coast stays dark tonight.',
  );
}

/** Try to light the lamp: needs oil poured, a mended lens and flint. */
function tryLightLamp(state) {
  const f = state.flags;
  if (!f.oilPoured) {
    f.failedLights += 1;
    say(state, 'Nia', 'Nothing to burn — the reservoir is empty. I must pour the oil in first.');
    return failLight(state);
  }
  if (!f.lensMended) {
    f.failedLights += 1;
    say(state, 'Nia', 'The flame catches, then dies against the cracked lens — the light scatters and will not hold. I must mend the lens first.');
    return failLight(state);
  }
  if (!hasItem(state, ITEM_FLINT)) {
    f.failedLights += 1;
    say(state, 'Nia', 'No spark. I need flint — there is some in the crevice on the cliff path.');
    return failLight(state);
  }
  winGame(state);
  return 'lit';
}

/** One failed lighting: a second and third chance, then the wick is ruined. */
function failLight(state) {
  playLocked();
  if (state.flags.failedLights >= MAX_FAILED_LIGHTS) {
    loseGame(
      state,
      'The wick is ruined — three snuffed flames have soaked it through. The lamp will not light tonight.',
    );
    return 'lost';
  }
  say(
    state,
    state.dialogue.speaker,
    `${state.dialogue.text} (${MAX_FAILED_LIGHTS - state.flags.failedLights} ${MAX_FAILED_LIGHTS - state.flags.failedLights === 1 ? 'chance' : 'chances'} left before the wick is ruined.)`,
  );
  return 'failed';
}

/** Use a hotspot in the cottage. */
function useCottage(state, id) {
  const f = state.flags;
  if (id === 'maro') {
    const result = talkToMaro(state);
    if (result === 'key') {
      addItem(state, ITEM_KEY);
      playPickup();
    } else {
      playClick();
    }
    return result;
  }
  if (id === 'window') {
    say(state, 'Nia', 'Black clouds over the sea, and the wind is rising. The storm will be here by dusk — the lamp must burn before then.');
    playClick();
    return 'look';
  }
  if (id === 'fireplace') {
    say(state, 'Nia', 'The hearth is warm, but the fire cannot light the great lamp. Only the lamp herself can warn the ships.');
    playClick();
    return 'look';
  }
  if (id === 'rug') {
    if (!f.shellCottage) {
      f.shellCottage = true;
      f.shellsFound += 1;
      addItem(state, ITEM_SHELL);
      say(state, 'Nia', 'Under the rug — a moon shell, pale as the lamp glass. The sea leaves one for every keeper. (Shell 1 of 3.)');
      playPickup();
      return 'shell';
    }
    say(state, 'Nia', 'Just the rug now. The shell is safe in my pocket.');
    playClick();
    return 'look';
  }
  if (id === 'table') {
    if (!f.clothTaken) {
      f.clothTaken = true;
      addItem(state, ITEM_CLOTH);
      say(state, 'Nia', 'A soft cloth, folded neat. Maro polishes the lens with one like this — it will do for mending the crack.');
      playPickup();
      return 'cloth';
    }
    say(state, 'Nia', 'The table is bare now. Maro\'s tea has gone cold beside the fire.');
    playClick();
    return 'look';
  }
  if (id === 'cupboard') {
    if (!f.cupboardOpen) {
      if (!hasItem(state, ITEM_KEY)) {
        say(state, 'Nia', 'Locked. The brass key hangs on Maro\'s belt — I should ask him about the lamp.');
        playLocked();
        return 'locked';
      }
      f.cupboardOpen = true;
      say(state, 'Nia', 'The brass key turns. Inside, behind the jars — the oil can, still full.');
      playClick();
      return 'opened';
    }
    if (!f.oilTaken) {
      f.oilTaken = true;
      addItem(state, ITEM_OIL);
      say(state, 'Nia', 'Lamp oil, heavy and sweet-smelling. This is what the great lamp drinks.');
      playPickup();
      return 'oil';
    }
    say(state, 'Nia', 'The cupboard is empty now, except for Maro\'s jars of pickled plums.');
    playClick();
    return 'look';
  }
  if (id === 'hook') {
    if (!f.hookTaken) {
      f.hookTaken = true;
      addItem(state, ITEM_HOOK);
      say(state, 'Nia', 'The hooked pole — long enough to reach into the rock crevice on the cliff path.');
      playPickup();
      return 'hook';
    }
    return 'look';
  }
  if (id === 'door') {
    state.scene = SCENE_CLIFF;
    say(state, 'Nia', 'Cold wind off the sea. The tower stands dark against the storm clouds.');
    playClick();
    return 'go-cliff';
  }
  return 'look';
}

/** Use a hotspot on the cliff path. */
function useCliff(state, id) {
  const f = state.flags;
  if (id === 'pine') {
    if (!f.resinTaken) {
      f.resinTaken = true;
      addItem(state, ITEM_RESIN);
      say(state, 'Nia', 'Golden resin, warm from the old pine. Maro says it seals a cracked lens like new glass.');
      playPickup();
      return 'resin';
    }
    say(state, 'Nia', 'The old pine creaks in the wind. No more resin worth taking.');
    playClick();
    return 'look';
  }
  if (id === 'crevice') {
    if (!f.flintTaken) {
      if (!hasItem(state, ITEM_HOOK)) {
        say(state, 'Nia', 'Something glints deep in the crevice — flint! But my arm will not reach it. The hooked pole by the cottage door could.');
        playLocked();
        return 'locked';
      }
      f.flintTaken = true;
      addItem(state, ITEM_FLINT);
      say(state, 'Nia', 'The pole hooks it — a flint stone, cold and sharp. One good strike and the lamp will catch.');
      playPickup();
      return 'flint';
    }
    say(state, 'Nia', 'The crevice is empty now. Only the wind lives in it.');
    playClick();
    return 'look';
  }
  if (id === 'rock') {
    if (!f.shellCliff) {
      f.shellCliff = true;
      f.shellsFound += 1;
      addItem(state, ITEM_SHELL);
      say(state, 'Nia', 'Behind the loose rock — another moon shell, washed up by the last storm. (Shell 2 of 3.)');
      playPickup();
      return 'shell';
    }
    say(state, 'Nia', 'Only the rock, and the sea beyond it.');
    playClick();
    return 'look';
  }
  if (id === 'sea') {
    say(state, 'Nia', 'Waves breaking white on the rocks below. Somewhere out there a ship is steering by a lamp that is dark.');
    playClick();
    return 'look';
  }
  if (id === 'tower-door') {
    state.scene = SCENE_LAMP;
    say(state, 'Nia', 'Up the winding stair, past the keeper\'s log and the spare wicks. The lamp room waits at the top.');
    playClick();
    return 'go-lamp';
  }
  if (id === 'cottage-door') {
    state.scene = SCENE_COTTAGE;
    say(state, 'Nia', 'Back inside, where the fire is warm and Maro is waiting.');
    playClick();
    return 'go-cottage';
  }
  return 'look';
}

/** Use a hotspot in the lamp room. */
function useLampRoom(state, id) {
  const f = state.flags;
  if (id === 'lens') {
    if (!f.lensMended) {
      if (!hasItem(state, ITEM_RESIN)) {
        say(state, 'Nia', 'The lens is cracked clean through — the light would scatter and die. Pine resin would seal it, if I had any.');
        playLocked();
        return 'locked';
      }
      if (!hasItem(state, ITEM_CLOTH)) {
        say(state, 'Nia', 'I have the resin, but the crack must be wiped clean and pressed smooth. I need a soft cloth — there is one on the cottage table.');
        playLocked();
        return 'locked';
      }
      f.lensMended = true;
      removeItem(state, ITEM_RESIN);
      removeItem(state, ITEM_CLOTH);
      say(state, 'Nia', 'Resin in the crack, cloth pressing it smooth — the lens is whole again, clear as still water.');
      playPickup();
      return 'mended';
    }
    say(state, 'Nia', 'The lens is whole and clear. She is ready to shine.');
    playClick();
    return 'look';
  }
  if (id === 'reservoir') {
    if (!f.oilPoured) {
      if (!hasItem(state, ITEM_OIL)) {
        say(state, 'Nia', 'The reservoir is empty. The oil can is locked in the cottage cupboard — Maro holds the key.');
        playLocked();
        return 'locked';
      }
      f.oilPoured = true;
      removeItem(state, ITEM_OIL);
      say(state, 'Nia', 'Oil poured slow and steady — the reservoir is full. Now she only needs a spark and a whole lens.');
      playPickup();
      return 'poured';
    }
    say(state, 'Nia', 'The reservoir is full. The lamp is thirsty no longer.');
    playClick();
    return 'look';
  }
  if (id === 'lamp') {
    return tryLightLamp(state);
  }
  if (id === 'windowsill') {
    if (!f.shellLamp) {
      f.shellLamp = true;
      f.shellsFound += 1;
      addItem(state, ITEM_SHELL);
      say(state, 'Nia', 'On the windowsill — a third moon shell, left here by some keeper long ago. (Shell 3 of 3.)');
      playPickup();
      return 'shell';
    }
    say(state, 'Nia', 'The window shows the storm rolling in. The light will have to answer it.');
    playClick();
    return 'look';
  }
  if (id === 'stairs') {
    state.scene = SCENE_CLIFF;
    say(state, 'Nia', 'Down the winding stair, back to the cliff path and the cold wind.');
    playClick();
    return 'go-cliff';
  }
  return 'look';
}

/**
 * Use the hotspot with this id in the current scene. `usedItem` is the
 * inventory item the player clicked first, if any — the game answers
 * honestly when the wrong tool is offered, and uses the right one.
 * Returns a short tag naming what happened (for tests and the log).
 */
export function useHotspot(state, id, usedItem = null) {
  if (state.won || state.lost) return 'ended';
  countMove(state);
  if (usedItem && !hasItem(state, usedItem)) return 'no-item';
  if (usedItem) {
    // The wrong tool on a puzzle: the game says so, plainly.
    const needs = { cupboard: ITEM_KEY, crevice: ITEM_HOOK, lens: ITEM_RESIN, reservoir: ITEM_OIL, lamp: ITEM_FLINT };
    if (needs[id] && needs[id] !== usedItem) {
      say(state, 'Nia', `That will not help here. ${id === 'cupboard' ? 'The cupboard needs its key.' : id === 'crevice' ? 'The crevice needs something long to reach with.' : id === 'lens' ? 'The lens needs resin and cloth.' : id === 'reservoir' ? 'The reservoir needs lamp oil.' : 'The lamp needs a spark.'}`);
      playLocked();
      return 'wrong-item';
    }
    state.selectedItem = null;
  }
  if (state.scene === SCENE_COTTAGE) return useCottage(state, id);
  if (state.scene === SCENE_CLIFF) return useCliff(state, id);
  return useLampRoom(state, id);
}

/** Use an inventory item on a hotspot: same as clicking the hotspot. */
export function useItemOn(state, itemId, hotspotId) {
  return useHotspot(state, hotspotId, itemId);
}
