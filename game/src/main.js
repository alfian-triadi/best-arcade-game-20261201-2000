// Neon Harvest — boot and loop. One clear job: size the canvas, run the
// frame loop, and hand the world to the renderer. Screenshot scenes are
// chosen by ?shot=title|play|wave|end&seed=N.
import { VIEW_H, VIEW_W } from './config.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { debugHitByShard, setupShot } from './shots.js';
import { createWorld, update } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261202;
const shotMode = params.get('shot');

const world = createWorld(seed);
const input = createInput(canvas);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

const statusEl = document.getElementById('status');
function announce() {
  if (!statusEl) return;
  statusEl.textContent =
    world.state === 'play'
      ? `Score ${world.score}, wave ${world.wave}, ${world.lives} lives.`
      : world.state === 'over'
        ? `Game over. Final score ${world.score}.`
        : 'Neon Harvest. Press space to start.';
}

let last = performance.now();
let lastAnnounce = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(world, input, dt);
  render(ctx, world);
  if (now - lastAnnounce > 1000) {
    lastAnnounce = now;
    announce();
  }
  requestAnimationFrame(frame);
}

if (shotMode) {
  // Deterministic scene: build it from the real game, render one frame,
  // and tell the screenshot runner the picture is ready. No audio here:
  // shots never take a user gesture, and sound is not part of the picture.
  setupShot(world, shotMode);
  render(ctx, world);
  window.__neonHarvest = {
    state: world.state,
    score: world.score,
    lives: world.lives,
    wave: world.wave,
    combo: world.combo,
    world,
    debug: { hitByShard: () => debugHitByShard(world) },
  };
  window.__neonShotReady = true;
} else {
  window.__neonHarvest = {
    get state() {
      return world.state;
    },
    get score() {
      return world.score;
    },
    get lives() {
      return world.lives;
    },
    get wave() {
      return world.wave;
    },
    get combo() {
      return world.combo;
    },
    get fallers() {
      return world.fallers.length;
    },
    get frame() {
      return world.frame;
    },
    world,
    debug: { hitByShard: () => debugHitByShard(world) },
  };
  requestAnimationFrame(frame);
}
