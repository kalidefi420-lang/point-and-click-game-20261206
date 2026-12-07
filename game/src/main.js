// Boot and the one loop: the game moves between title, play, menu, win
// and lose screens. The storm clock ticks only while playing; the loop
// paints every frame and the dialogue bar announces each change.
//
// ?shot=cover|puzzle|npc|win stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
// A debug handle, window.__game, exposes the state and the real
// hotspot actions so the game can be play-tested from the console.
import {
  SCREEN_LOSE,
  SCREEN_MENU,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { createState, say } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { useHotspot } from './puzzles.js';
import { stormArrives } from './puzzles.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);

let screen = SCREEN_TITLE;
let previousScreen = SCREEN_PLAY;
let lastTick = performance.now();

/** Announce a change for screen readers and the status line. */
function announce(message) {
  status.textContent = message;
}

/** Start a fresh evening from the title screen. */
function startGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  state.started = true;
  screen = SCREEN_PLAY;
  announce('Playing. Relight the lamp before the storm hits.');
}

/** Restart after a win or a loss. */
function restartGame() {
  startGame();
}

function openMenu() {
  if (screen !== SCREEN_PLAY) return;
  previousScreen = SCREEN_PLAY;
  screen = SCREEN_MENU;
  announce('Paused. Menu open.');
}

function closeMenu() {
  screen = previousScreen;
  announce('Playing.');
}

/** One hotspot used, by mouse, by keyboard, or by a test. `item` is an
 * inventory item held for this use; otherwise the selected strip item. */
function onHotspot(id, item = null) {
  if (screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (screen === SCREEN_WIN || screen === SCREEN_LOSE) {
    restartGame();
    return;
  }
  if (screen === SCREEN_MENU) {
    if (id === 'restart') restartGame();
    else closeMenu();
    return;
  }
  const before = state.scene;
  const result = useHotspot(state, id, item ?? state.selectedItem);
  if (state.scene !== before) input.clearSelection();
  if (state.won) screen = SCREEN_WIN;
  else if (state.lost) screen = SCREEN_LOSE;
  announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
  return result;
}

/** An inventory item clicked in the strip: hold it or put it away. */
function onInventory(id) {
  if (screen !== SCREEN_PLAY) return;
  state.selectedItem = state.selectedItem === id ? null : id;
  if (state.selectedItem) {
    say(state, 'Nia', `Holding the ${id}. Click a hotspot to use it there.`);
  }
}

/** Enter/Space with nothing selected: begin, or restart after an end. */
function onConfirm() {
  if (screen === SCREEN_TITLE) startGame();
  else if (screen === SCREEN_WIN || screen === SCREEN_LOSE) restartGame();
  else if (screen === SCREEN_MENU) closeMenu();
}

function onEscape() {
  if (screen === SCREEN_PLAY) openMenu();
  else if (screen === SCREEN_MENU) closeMenu();
}

const input = createInput(canvas, state, {
  onHotspot,
  onInventory,
  onConfirm,
  onEscape,
});

/** Clicks on the overlay buttons (title, win, lose, menu). */
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
  if (screen === SCREEN_TITLE) {
    if (x >= VIEW_WIDTH / 2 - 90 && x <= VIEW_WIDTH / 2 + 90 && y >= 326 && y <= 366) startGame();
  } else if (screen === SCREEN_WIN) {
    if (x >= VIEW_WIDTH / 2 - 90 && x <= VIEW_WIDTH / 2 + 90 && y >= 286 && y <= 326) restartGame();
  } else if (screen === SCREEN_LOSE) {
    if (x >= VIEW_WIDTH / 2 - 90 && x <= VIEW_WIDTH / 2 + 90 && y >= 250 && y <= 290) restartGame();
  } else if (screen === SCREEN_MENU) {
    if (x >= VIEW_WIDTH / 2 - 190 && x <= VIEW_WIDTH / 2 - 10 && y >= 246 && y <= 286) restartGame();
    else if (x >= VIEW_WIDTH / 2 + 10 && x <= VIEW_WIDTH / 2 + 190 && y >= 246 && y <= 286) closeMenu();
  }
});

/** The debug handle: state, screens and the real actions, for tests. */
window.__game = {
  state,
  screen: () => screen,
  useHotspot: (id, item) => onHotspot(id, item),
  useItemOn: (item, id) => onHotspot(id, item),
  start: startGame,
  restart: restartGame,
  setStormLeft(seconds) {
    state.stormLeft = seconds;
  },
};

/** One animation frame: tick the storm clock, then paint. */
function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min((now - lastTick) / 1000, 0.25);
  lastTick = now;
  if (screen === SCREEN_PLAY && state.started && !state.won && !state.lost) {
    state.elapsed += delta;
    state.stormLeft -= delta;
    if (state.stormLeft <= 0) {
      state.stormLeft = 0;
      stormArrives(state);
      screen = SCREEN_LOSE;
      announce(state.dialogue.text);
    }
  }
  renderer.draw(state, screen, now / 1000);
}

function runShot(name) {
  const staged = stageShot(name, state);
  state.started = true;
  screen = staged.screen;
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else {
  announce('The Last Lamp of Kalapana. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}
