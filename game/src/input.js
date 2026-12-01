// Neon Harvest — input. One clear job: turn keyboard and mouse into one
// simple state the world reads each frame. No game logic lives here.
import { initAudio } from './audio.js';

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false,
    right: false,
    mouseX: null, // logical x the mouse wants, null when the mouse is idle
    mouseActive: false,
    pressedStart: false, // Space / Enter / click: start or restart
    pressedPause: false,
    pressedMute: false,
    pressedRestart: false,
  };

  function updateDirectional() {
    state.left = keys.has('ArrowLeft') || keys.has('KeyA');
    state.right = keys.has('ArrowRight') || keys.has('KeyD');
  }

  window.addEventListener('keydown', (event) => {
    initAudio(); // Browsers only allow sound after a gesture.
    if (event.repeat) return;
    keys.add(event.code);
    updateDirectional();
    if (event.code === 'Space' || event.code === 'Enter') {
      state.pressedStart = true;
      event.preventDefault();
    }
    if (event.code === 'KeyP') state.pressedPause = true;
    if (event.code === 'KeyM') state.pressedMute = true;
    if (event.code === 'KeyR') state.pressedRestart = true;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    updateDirectional();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    updateDirectional();
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offsetX = (rect.width - 1280 * scale) / 2;
    state.mouseX = (event.clientX - rect.left - offsetX) / scale;
    state.mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    initAudio();
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offsetX = (rect.width - 1280 * scale) / 2;
    state.mouseX = (event.clientX - rect.left - offsetX) / scale;
    state.mouseActive = true;
    state.pressedStart = true;
  });

  // The world consumes these one-shot flags each frame, so a press fires once.
  state.consumeStart = () => {
    const v = state.pressedStart;
    state.pressedStart = false;
    return v;
  };
  state.consumePause = () => {
    const v = state.pressedPause;
    state.pressedPause = false;
    return v;
  };
  state.consumeMute = () => {
    const v = state.pressedMute;
    state.pressedMute = false;
    return v;
  };
  state.consumeRestart = () => {
    const v = state.pressedRestart;
    state.pressedRestart = false;
    return v;
  };

  return state;
}
