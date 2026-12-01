// Neon Harvest — screenshot scenes. One clear job: build deterministic,
// real renders of the game's own code for screenshots/ . Each scene drives
// the real world with the real spawn and update functions, then fast-forwards
// a fixed number of frames, so the picture is the game itself, not a mock.
import { GROUND_Y, TUNING, VIEW_W } from './config.js';
import { makeOrb, makeShard, makeStar } from './entities.js';
import { gameOver, startGame, update } from './world.js';

// A do-nothing input: scenes never read the keyboard.
const NULL_INPUT = {
  left: false,
  right: false,
  mouseX: null,
  mouseActive: false,
  consumeStart: () => false,
  consumePause: () => false,
  consumeMute: () => false,
  consumeRestart: () => false,
};

function fastForward(world, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) update(world, NULL_INPUT, 1 / 60);
}

function scatter(world, count, kinds) {
  for (let i = 0; i < count; i += 1) {
    const kind = kinds[i % kinds.length];
    if (kind === 'shard') world.fallers.push(makeShard(world.rng, world.wave));
    else if (kind === 'star') world.fallers.push(makeStar(world.rng, world.wave));
    else world.fallers.push(makeOrb(world.rng, world.wave, kind));
  }
  // Spread them down the screen instead of all at the top, below the HUD.
  for (const f of world.fallers) {
    f.y = 130 + world.rng() * 360;
  }
}

export function setupShot(world, mode) {
  if (mode === 'title') {
    world.state = 'title';
    fastForward(world, 3);
    return;
  }
  if (mode === 'play') {
    startGame(world);
    world.score = 1240;
    world.wave = 3;
    world.combo = 9;
    world.catches = 21;
    world.catchesThisWave = 6;
    world.caughtTotal = 21;
    world.player.x = VIEW_W / 2 - 120;
    world.waveBannerText = 'WAVE 3';
    world.waveBannerUntil = world.time + 1.4;
    scatter(world, 9, ['orb', 'orb', 'orb', 'gold', 'shard', 'orb', 'shard', 'orb', 'orb']);
    fastForward(world, 0.9);
    return;
  }
  if (mode === 'wave') {
    startGame(world);
    world.score = 4860;
    world.wave = 5;
    world.combo = 17;
    world.catches = 46;
    world.catchesThisWave = 9;
    world.caughtTotal = 46;
    world.lives = 2;
    world.shield = true;
    world.player.x = VIEW_W / 2 + 180;
    world.waveBannerUntil = world.time + 1.2;
    world.waveBannerText = 'WAVE 5 — FASTER!';
    scatter(world, 12, ['orb', 'shard', 'orb', 'gold', 'orb', 'shard', 'star', 'orb', 'orb', 'shard', 'orb', 'gold']);
    fastForward(world, 0.7);
    return;
  }
  if (mode === 'end') {
    startGame(world);
    world.score = 7320;
    world.wave = 6;
    world.catches = 87;
    world.caughtTotal = 87;
    world.missedTotal = 14;
    world.lives = 0;
    world.player.x = VIEW_W / 2 + 40;
    scatter(world, 5, ['orb', 'orb', 'shard', 'orb', 'gold']);
    fastForward(world, 0.5);
    gameOver(world);
    return;
  }
  // Unknown mode: leave the title screen up.
  world.state = 'title';
  fastForward(world, 2);
}

// Exposed for the play-test harness only: force the real hit path.
export function debugHitByShard(world) {
  world.invulnerableUntil = 0;
  world.shield = false;
  const shard = makeShard(world.rng, world.wave);
  shard.x = world.player.x;
  shard.y = GROUND_Y;
  world.fallers.push(shard);
  update(world, NULL_INPUT, 1 / 60);
}

export { TUNING };
