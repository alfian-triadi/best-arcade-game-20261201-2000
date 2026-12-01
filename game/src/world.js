// Neon Harvest — the world. One clear job: the rules. Spawning, movement,
// catching, combos, waves, lives, scoring and game over all live here;
// drawing lives in render.js and sound lives in audio.js.
import { COLORS, GROUND_Y, TUNING, VIEW_H, VIEW_W } from './config.js';
import { mulberry32, rangeRandom } from './random.js';
import {
  makeBurst,
  makeOrb,
  makePopup,
  makeShard,
  makeStar,
  makeStarfield,
  makeTrail,
} from './entities.js';
import {
  isMuted,
  playCatch,
  playGameOver,
  playGold,
  playHit,
  playMiss,
  playStar,
  playStart,
  playWave,
  toggleMute,
} from './audio.js';

export const BEST_KEY = 'neon-harvest-best';

export function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Best score is a nicety; a blocked store must never break play.
  }
}

export function createWorld(seed = 20261202) {
  const rng = mulberry32(seed);
  const world = {
    state: 'title', // title | play | paused | over
    seed,
    rng,
    time: 0,
    score: 0,
    best: loadBest(),
    lives: TUNING.livesStart,
    wave: 1,
    combo: 0,
    catches: 0,
    catchesThisWave: 0,
    caughtTotal: 0,
    missedTotal: 0,
    shield: false,
    invulnerableUntil: 0,
    shakeUntil: 0,
    shakeMag: 0,
    spawnTimer: 0.6,
    waveBannerUntil: 0,
    waveBannerText: '',
    player: { x: VIEW_W / 2, y: GROUND_Y, vx: 0, tilt: 0 },
    fallers: [],
    particles: [],
    popups: [],
    starfield: makeStarfield(rng),
    attractTimer: 0.4,
    muted: isMuted(),
    frame: 0,
  };
  return world;
}

export function multiplier(world) {
  return Math.min(1 + Math.floor(world.combo / TUNING.comboPerLevel), TUNING.comboMax);
}

export function catchesToNextWave(world) {
  return TUNING.catchesPerWaveBase + world.wave * TUNING.catchesPerWaveStep;
}

function spawnFaller(world) {
  const { rng } = world;
  const roll = rng();
  const shardChance = Math.min(
    TUNING.shardChance + (world.wave - 1) * TUNING.shardChanceStep,
    0.38,
  );
  if (world.wave >= 2 && roll < TUNING.starChance) {
    world.fallers.push(makeStar(rng, world.wave));
  } else if (roll < TUNING.starChance + TUNING.goldChance) {
    world.fallers.push(makeOrb(rng, world.wave, 'gold'));
  } else if (roll < TUNING.starChance + TUNING.goldChance + shardChance) {
    world.fallers.push(makeShard(rng, world.wave));
  } else {
    world.fallers.push(makeOrb(rng, world.wave, 'orb'));
  }
}

function spawnInterval(world) {
  return Math.max(
    TUNING.spawnIntervalStart - (world.wave - 1) * TUNING.spawnIntervalStep,
    TUNING.spawnIntervalMin,
  );
}

export function startGame(world) {
  world.state = 'play';
  world.score = 0;
  world.lives = TUNING.livesStart;
  world.wave = 1;
  world.combo = 0;
  world.catches = 0;
  world.catchesThisWave = 0;
  world.caughtTotal = 0;
  world.missedTotal = 0;
  world.shield = false;
  world.invulnerableUntil = 0;
  world.shakeUntil = 0;
  world.fallers = [];
  world.particles = [];
  world.popups = [];
  world.spawnTimer = 0.5;
  world.waveBannerUntil = world.time + 1.6;
  world.waveBannerText = 'WAVE 1 — CATCH THE LIGHT';
  world.player.x = VIEW_W / 2;
  world.player.vx = 0;
  playStart();
}

export function gameOver(world) {
  world.state = 'over';
  world.shakeUntil = 0;
  if (world.score > world.best) {
    world.best = world.score;
    saveBest(world.best);
  }
  world.particles.push(...makeBurst(world.player.x, world.player.y, COLORS.player, 42, 340));
  world.particles.push(...makeBurst(world.player.x, world.player.y, COLORS.danger, 26, 260));
  playGameOver();
}

function catchFaller(world, faller) {
  const mult = multiplier(world);
  if (faller.type === 'orb') {
    world.combo += 1;
    world.catches += 1;
    world.catchesThisWave += 1;
    world.caughtTotal += 1;
    const gained = TUNING.orbPoints * mult;
    world.score += gained;
    world.particles.push(...makeBurst(faller.x, faller.y, COLORS.orb, 12));
    world.popups.push(makePopup(faller.x, faller.y - 10, `+${gained}`, COLORS.orb));
    playCatch(world.combo);
    if (world.catchesThisWave >= catchesToNextWave(world)) {
      world.wave += 1;
      world.catchesThisWave = 0;
      world.waveBannerUntil = world.time + 1.6;
      world.waveBannerText = `WAVE ${world.wave} — FASTER!`;
      playWave();
    }
  } else if (faller.type === 'gold') {
    world.combo += 1;
    world.catches += 1;
    world.catchesThisWave += 1;
    world.caughtTotal += 1;
    const gained = TUNING.goldPoints * mult;
    world.score += gained;
    world.particles.push(...makeBurst(faller.x, faller.y, COLORS.gold, 20, 320));
    world.popups.push(makePopup(faller.x, faller.y - 10, `+${gained} GOLD!`, COLORS.gold));
    playGold();
    if (world.catchesThisWave >= catchesToNextWave(world)) {
      world.wave += 1;
      world.catchesThisWave = 0;
      world.waveBannerUntil = world.time + 1.6;
      world.waveBannerText = `WAVE ${world.wave} — FASTER!`;
      playWave();
    }
  } else if (faller.type === 'star') {
    world.shield = true;
    world.particles.push(...makeBurst(faller.x, faller.y, COLORS.star, 18, 300));
    world.popups.push(makePopup(faller.x, faller.y - 10, 'SHIELD UP!', COLORS.star));
    playStar();
  }
}

function hitByShard(world, faller) {
  if (world.time < world.invulnerableUntil) return;
  if (world.shield) {
    world.shield = false;
    world.particles.push(...makeBurst(faller.x, faller.y, COLORS.star, 22, 300));
    world.popups.push(makePopup(world.player.x, world.player.y - 40, 'SHIELD SAVED YOU!', COLORS.star));
    playStar();
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.shakeUntil = world.time + TUNING.shakeSeconds;
  world.shakeMag = 10;
  world.invulnerableUntil = world.time + TUNING.invulnerableSeconds;
  world.particles.push(...makeBurst(faller.x, faller.y, COLORS.shard, 26, 320));
  world.popups.push(makePopup(world.player.x, world.player.y - 40, 'HIT!', COLORS.danger));
  playHit();
  if (world.lives <= 0) gameOver(world);
}

function updateFallers(world, dt) {
  const p = world.player;
  const catchTop = p.y - 34;
  const catchBottom = p.y + 16;
  for (const f of world.fallers) {
    f.y += f.vy * dt;
    f.x += Math.sin(f.sway + world.time * f.swaySpeed) * f.swayAmp * dt * 2;
    f.spin += (f.spinSpeed || 1.5) * dt;
    if (f.x < 20) f.x = 20;
    if (f.x > VIEW_W - 20) f.x = VIEW_W - 20;
    // Caught by the harvester?
    if (f.y + f.r >= catchTop && f.y - f.r <= catchBottom && Math.abs(f.x - p.x) <= TUNING.playerWidth / 2 + f.r * 0.5) {
      if (f.type === 'shard') hitByShard(world, f);
      else catchFaller(world, f);
      f.dead = true;
      continue;
    }
    // Fell past the harvester.
    if (f.y - f.r > VIEW_H + 10) {
      f.dead = true;
      if (f.type === 'orb' || f.type === 'gold') {
        if (world.combo > 0) {
          world.popups.push(makePopup(f.x, VIEW_H - 120, 'COMBO LOST', COLORS.hudDim));
          playMiss();
        }
        world.combo = 0;
        world.missedTotal += 1;
      }
    }
  }
  world.fallers = world.fallers.filter((f) => !f.dead);
}

function updatePlayer(world, input, dt) {
  const p = world.player;
  const prevX = p.x;
  if (input.mouseActive && input.mouseX !== null) {
    // Mouse steers: glide toward the pointer, keyboard overrides while held.
    const target = Math.max(TUNING.playerWidth / 2, Math.min(VIEW_W - TUNING.playerWidth / 2, input.mouseX));
    if (input.left || input.right) {
      input.mouseActive = false;
    } else {
      p.x += (target - p.x) * Math.min(1, dt * 14);
    }
  }
  if (input.left) p.x -= TUNING.playerSpeed * dt;
  if (input.right) p.x += TUNING.playerSpeed * dt;
  p.x = Math.max(TUNING.playerWidth / 2, Math.min(VIEW_W - TUNING.playerWidth / 2, p.x));
  p.vx = (p.x - prevX) / Math.max(dt, 0.0001);
  p.tilt = Math.max(-0.28, Math.min(0.28, p.vx * 0.00045));
  if (Math.abs(p.vx) > 40) {
    world.particles.push(makeTrail(p.x, p.y + 16));
  }
}

function updateParticles(world, dt) {
  for (const pt of world.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 320 * dt;
    pt.life -= dt;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);
  for (const pop of world.popups) {
    pop.y -= 46 * dt;
    pop.life -= dt;
  }
  world.popups = world.popups.filter((pop) => pop.life > 0);
}

function updateStarfield(world, dt) {
  for (const layer of world.starfield) {
    for (const s of layer.stars) {
      s.y += layer.speed * dt;
      s.tw += s.twSpeed * dt;
      if (s.y > VIEW_H + 2) {
        s.y = -2;
        s.x = world.rng() * VIEW_W;
      }
    }
  }
}

// The attract mode behind the title screen: orbs drift down, nothing scores.
function updateAttract(world, dt) {
  world.attractTimer -= dt;
  if (world.attractTimer <= 0) {
    world.attractTimer = rangeRandom(world.rng, 0.25, 0.6);
    const kind = world.rng() < 0.12 ? 'gold' : 'orb';
    const orb = makeOrb(world.rng, 1, kind);
    orb.vy *= 0.55;
    world.fallers.push(orb);
  }
  for (const f of world.fallers) {
    f.y += f.vy * dt;
    f.x += Math.sin(f.sway + world.time * f.swaySpeed) * f.swayAmp * dt * 2;
    if (f.y - f.r > VIEW_H + 10) f.dead = true;
  }
  world.fallers = world.fallers.filter((f) => !f.dead);
  // The drone hovers, gently, waiting for its pilot.
  world.player.x = VIEW_W / 2 + Math.sin(world.time * 0.7) * 60;
  world.player.tilt = Math.cos(world.time * 0.7) * 0.08;
}

export function update(world, input, dt) {
  world.time += dt;
  world.frame += 1;
  updateStarfield(world, dt);
  updateParticles(world, dt);

  if (input.consumeMute()) {
    world.muted = toggleMute();
  }

  if (world.state === 'title') {
    updateAttract(world, dt);
    if (input.consumeStart()) startGame(world);
    return;
  }

  if (world.state === 'over') {
    if (input.consumeStart() || input.consumeRestart()) startGame(world);
    return;
  }

  if (world.state === 'paused') {
    if (input.consumePause() || input.consumeStart()) world.state = 'play';
    return;
  }

  // state === 'play'
  if (input.consumePause()) {
    world.state = 'paused';
    return;
  }
  updatePlayer(world, input, dt);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    world.spawnTimer = spawnInterval(world) * rangeRandom(world.rng, 0.75, 1.25);
    spawnFaller(world);
    // Waves get crowded: an extra faller at higher waves.
    if (world.wave >= 4 && world.rng() < 0.3) spawnFaller(world);
  }
  updateFallers(world, dt);
}
