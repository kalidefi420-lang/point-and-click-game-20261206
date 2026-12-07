// Mouse and keyboard input. The canvas is a fixed 1280x480 view scaled
// to the window; every pointer position is mapped back into view
// coordinates. Hover shows a label and a pointer cursor; Tab cycles the
// hotspots; Enter/Space uses the selected one; Esc opens the menu.
import { INVENTORY_TOP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { hotspotAt, visibleHotspots } from './scenes.js';

/** Map a pointer event to canvas coordinates in the 1280x480 view. */
function toView(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_WIDTH / rect.width;
  const scaleY = VIEW_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** The inventory slot (item id) at a view point, or null. */
function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_TOP) return null;
  const slotSize = 40;
  const gap = 8;
  const startX = 14;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const slotX = startX + i * (slotSize + gap);
    if (x >= slotX && x < slotX + slotSize && y >= INVENTORY_TOP + 2 && y < INVENTORY_TOP + 2 + slotSize) {
      return state.inventory[i].id;
    }
  }
  return null;
}

/**
 * Wire up the canvas. `handlers` carries the game's answers:
 * onHotspot(id), onInventory(id), onConfirm(), onMenu(), onEscape().
 * Returns an object the main loop polls for the keyboard-selected
 * hotspot, and a function to detach the listeners.
 */
export function createInput(canvas, state, handlers) {
  let selectedIndex = -1;

  function updateHover(point) {
    const hotspot = hotspotAt(state, point.x, point.y);
    state.hoveredHotspot = hotspot ? hotspot.id : null;
    const slot = inventorySlotAt(state, point.x, point.y);
    canvas.style.cursor = hotspot || slot ? 'pointer' : 'default';
  }

  function onMouseMove(event) {
    updateHover(toView(canvas, event));
  }

  function onClick(event) {
    const point = toView(canvas, event);
    const slot = inventorySlotAt(state, point.x, point.y);
    if (slot) {
      handlers.onInventory(slot);
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      selectedIndex = visibleHotspots(state).findIndex((h) => h.id === hotspot.id);
      handlers.onHotspot(hotspot.id);
    } else {
      state.selectedItem = null;
    }
  }

  function cycleHotspots(direction) {
    const spots = visibleHotspots(state);
    if (spots.length === 0) return;
    selectedIndex = (selectedIndex + direction + spots.length) % spots.length;
    const hotspot = spots[selectedIndex];
    state.selectedHotspot = hotspot.id;
    state.hoveredHotspot = hotspot.id;
  }

  function onKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleHotspots(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const spots = visibleHotspots(state);
      const hotspot = state.selectedHotspot
        ? spots.find((h) => h.id === state.selectedHotspot)
        : spots[selectedIndex] ?? spots[0];
      if (hotspot) handlers.onHotspot(hotspot.id);
      else handlers.onConfirm();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      handlers.onEscape();
    }
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  return {
    /** The hotspot the keyboard has selected, if any. */
    selectedHotspot() {
      return state.selectedHotspot;
    },
    /** Clear the keyboard selection (on scene change). */
    clearSelection() {
      selectedIndex = -1;
      state.selectedHotspot = null;
    },
    detach() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
