// Old keeper Maro's dialogue. He remembers what Nia has done: what he
// says depends on the story flags, so talking to him again after progress
// is a different conversation, not a repeat.
import { say } from './state.js';

/**
 * Talk to Maro. Returns the line spoken (also written to the dialogue
 * bar). The first talk hands over the brass key; later talks react to
 * the oil, the lens and the lamp.
 */
export function talkToMaro(state) {
  const f = state.flags;
  if (!f.keyGiven) {
    f.maroMet = true;
    f.keyGiven = true;
    say(
      state,
      'Maro',
      'Nia! The lamp is dark and the storm comes at dusk. Take my brass key — the oil can is locked in the cupboard. Hurry, child.',
    );
    return 'key';
  }
  if (!f.oilTaken) {
    say(state, 'Maro', 'The cupboard, Nia — the brass key opens it. The oil can is inside, behind the jars.');
    return 'hint-cupboard';
  }
  if (!f.flintTaken) {
    say(
      state,
      'Maro',
      'Oil, good. Now you need a spark. There is flint in the crevice on the cliff path — too deep for your hand, but the hooked pole by my door can reach it.',
    );
    return 'hint-flint';
  }
  if (!f.lensMended) {
    say(
      state,
      'Maro',
      'You have oil and flint — well done. But look at the lens: cracked in last week\'s gale. Pine resin and a soft cloth will mend it, if you are gentle.',
    );
    return 'hint-lens';
  }
  if (!f.lampLit) {
    say(
      state,
      'Maro',
      'Everything is ready, then. Pour the oil, strike the flint, and light her. I will watch the light from down here, the way I always have.',
    );
    return 'hint-light';
  }
  say(state, 'Maro', 'The lamp burns, Nia. The whole coast can see her. You are the keeper now.');
  return 'done';
}

/** Maro's one-line reaction when Nia shows him something she found. */
export function maroReact(state, what) {
  if (what === 'oil') {
    say(state, 'Maro', 'That oil smells of summers past. Mind you pour it slow — the reservoir drinks it fast.');
  } else if (what === 'flint') {
    say(state, 'Maro', 'A fine flint. One good strike and she will catch — if the lens is mended and the oil is in.');
  } else if (what === 'shell') {
    say(state, 'Maro', 'A moon shell. The sea leaves one for every keeper who stays through a storm.');
  }
}
