// The game's mutable state: where Nia is, what she carries, what the
// world remembers. A fresh state is the same every time, so a screenshot
// staged from it is reproducible.
import {
  SCORE_BASE,
  SCORE_PER_MOVE,
  SCORE_PER_SHELL,
  SCORE_PER_TEN_SECONDS,
  SCENE_COTTAGE,
  STORM_SECONDS,
} from './config.js';

/** A brand-new game: cottage, empty pockets, Maro not yet spoken to. */
export function createState() {
  return {
    scene: SCENE_COTTAGE,
    // Inventory entries are { id, count } in the order they were picked up.
    inventory: [],
    // Which item the player has clicked on in the strip, or null.
    selectedItem: null,
    // Story flags: the memory of the game. Maro's dialogue reads these.
    flags: {
      maroMet: false,
      keyGiven: false,
      cupboardOpen: false,
      oilTaken: false,
      hookTaken: false,
      clothTaken: false,
      resinTaken: false,
      flintTaken: false,
      lensMended: false,
      oilPoured: false,
      lampLit: false,
      shellsFound: 0,
      failedLights: 0,
      shellCottage: false,
      shellCliff: false,
      shellLamp: false,
    },
    // Dialogue line currently shown in the dialogue bar.
    dialogue: {
      speaker: 'Nia',
      text: 'Dusk already. The lamp is dark and the storm is coming — I have to relight it.',
    },
    // Hovered / keyboard-selected hotspot id, for labels and the cursor.
    hoveredHotspot: null,
    selectedHotspot: null,
    // Play clock: seconds left before the storm hits; moves made; elapsed.
    stormLeft: STORM_SECONDS,
    moves: 0,
    elapsed: 0,
    started: false,
    won: false,
    lost: false,
    loseReason: '',
    // Score breakdown, filled in when the game ends.
    finalScore: null,
  };
}

/** Does the inventory hold at least one of this item? */
export function hasItem(state, id) {
  return state.inventory.some((entry) => entry.id === id);
}

/** Add an item (shells stack by count, everything else is unique). */
export function addItem(state, id) {
  const entry = state.inventory.find((e) => e.id === id);
  if (entry) {
    entry.count += 1;
    return;
  }
  state.inventory.push({ id, count: 1 });
}

/** Remove one of an item; shells keep their remaining count. */
export function removeItem(state, id) {
  const index = state.inventory.findIndex((e) => e.id === id);
  if (index === -1) return;
  const entry = state.inventory[index];
  entry.count -= 1;
  if (entry.count <= 0) state.inventory.splice(index, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Say something in the dialogue bar. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** Count a player move (a hotspot used, an item picked up). */
export function countMove(state) {
  state.moves += 1;
}

/** Work out the final score from moves, time and shells found. */
export function computeScore(state) {
  const timePenalty = Math.floor(state.elapsed / 10) * SCORE_PER_TEN_SECONDS;
  const score = Math.max(
    0,
    SCORE_BASE - state.moves * SCORE_PER_MOVE - timePenalty + state.flags.shellsFound * SCORE_PER_SHELL,
  );
  return {
    total: score,
    base: SCORE_BASE,
    movePenalty: state.moves * SCORE_PER_MOVE,
    timePenalty,
    shellBonus: state.flags.shellsFound * SCORE_PER_SHELL,
    shells: state.flags.shellsFound,
    moves: state.moves,
    seconds: Math.round(state.elapsed),
  };
}
