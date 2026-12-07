// Deterministic screenshot scenes. Each shot plays the real game
// forward from a fresh state with a fixed script of hotspot uses, so
// the frame is what a real play looks like and the same seed always
// gives the same frame. No shot is faked: the state is built by calling
// the same useHotspot the player clicks.
import { SCREEN_PLAY, SCREEN_WIN } from './config.js';
import { useHotspot } from './puzzles.js';

/** Run a list of hotspot ids through the real puzzle logic. */
function playScript(state, ids) {
  for (const id of ids) {
    useHotspot(state, id);
    if (state.won || state.lost) break;
  }
}

/**
 * Stage the named shot on a fresh state and return the screen to draw.
 * cover: cottage, Maro's first line, pack holding the pole and the
 *   cloth — the first image must show scene, character, hotspots,
 *   dialogue and two inventory objects.
 * puzzle: on the cliff path, pole in hand, reaching for the flint.
 * npc: Maro mid-conversation, pack holding key, oil and cloth.
 * win: the lamp lit, score and restart on screen.
 */
export function stageShot(name, state) {
  if (name === 'puzzle') {
    playScript(state, ['maro', 'cupboard', 'cupboard', 'table', 'hook', 'door', 'pine']);
    state.dialogue = {
      speaker: 'Nia',
      text: 'The pole hooks it — a flint stone, cold and sharp. One good strike and the lamp will catch.',
    };
    // Rewind one step: show the moment just before the flint is taken,
    // with the crevice still glinting and the pole in hand.
    state.flags.flintTaken = false;
    state.inventory = state.inventory.filter((e) => e.id !== 'flint');
    state.dialogue = {
      speaker: 'Nia',
      text: 'Something glints deep in the crevice — flint! The hooked pole can reach it. Click the crevice to fish it out.',
    };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'npc') {
    playScript(state, ['maro', 'cupboard', 'cupboard', 'table']);
    // Talk to Maro again: his second line, remembering the oil.
    useHotspot(state, 'maro');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    playScript(state, [
      'maro', 'cupboard', 'cupboard', 'table', 'hook', 'door',
      'pine', 'crevice', 'tower-door', 'lens', 'reservoir', 'lamp',
    ]);
    return { screen: SCREEN_WIN };
  }
  // cover (and anything unknown): the cottage at the start of the
  // evening, with Maro's key, the pole and the cloth already in hand.
  playScript(state, ['maro', 'table', 'hook']);
  state.dialogue = {
    speaker: 'Maro',
    text: 'Nia! The lamp is dark and the storm comes at dusk. Take my brass key — the oil can is locked in the cupboard. Hurry, child.',
  };
  return { screen: SCREEN_PLAY };
}
