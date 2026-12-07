// Shared constants for The Last Lamp of Kalapana: canvas size, storm clock,
// scoring weights and the fail budget. One place, so the rules of the game
// are never scattered through the scenes.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 480;

// Layout bands inside the 1280x480 view.
export const HEADER_HEIGHT = 34;
export const SCENE_TOP = 34;
export const SCENE_BOTTOM = 396;
export const DIALOGUE_TOP = 396;
export const DIALOGUE_BOTTOM = 436;
export const INVENTORY_TOP = 436;
export const INVENTORY_HEIGHT = 44;

// The storm reaches the cliff this many seconds after play begins.
export const STORM_SECONDS = 300;
// Lighting the lamp with a missing piece snuffs the wick; this many
// failed attempts ruin it and end the game.
export const MAX_FAILED_LIGHTS = 3;

// Scoring: a perfect quick run scores near 1000; every move and every
// ten seconds cost a little, each hidden shell is worth a bonus.
export const SCORE_BASE = 1000;
export const SCORE_PER_MOVE = 4;
export const SCORE_PER_TEN_SECONDS = 3;
export const SCORE_PER_SHELL = 120;

// Screen names the renderer and the main loop agree on.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';
export const SCREEN_MENU = 'menu';

// Scene ids.
export const SCENE_COTTAGE = 'cottage';
export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP = 'lamp';

// Item ids. Every item is an object Nia carries; the strip draws them
// from drawItemIcon in paint.js.
export const ITEM_KEY = 'key';
export const ITEM_HOOK = 'hook';
export const ITEM_CLOTH = 'cloth';
export const ITEM_RESIN = 'resin';
export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';
export const ITEM_SHELL = 'shell';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass key',
  [ITEM_HOOK]: 'Hooked pole',
  [ITEM_CLOTH]: 'Soft cloth',
  [ITEM_RESIN]: 'Pine resin',
  [ITEM_OIL]: 'Lamp oil',
  [ITEM_FLINT]: 'Flint stone',
  [ITEM_SHELL]: 'Moon shell',
};
