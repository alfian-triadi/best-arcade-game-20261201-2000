// Neon Harvest — entities. One clear job: the things that fall, burst and
// float. Each factory makes a plain object; update and draw live in world.js
// and render.js so an entity never decides the rules.
import { COLORS, VIEW_W, VIEW_H } from './config.js';
import { rangeRandom } from './random.js';

// A falling light-orb: the thing you catch. kind: 'orb' | 'gold'.
export function makeOrb(rng, wave, kind = 'orb') {
  const speed = 150 + wave * 20 + rangeRandom(rng, 0, 70);
  return {
    kind: 'faller',
    type: kind,
    x: rangeRandom(rng, 40, VIEW_W - 40),
    y: -24,
    r: kind === 'gold' ? 17 : 13,
    vy: speed,
    sway: rangeRandom(rng, 0, Math.PI * 2),
    swaySpeed: rangeRandom(rng, 0.8, 1.8),
    swayAmp: rangeRandom(rng, 12, 34),
    spin: rangeRandom(rng, 0, Math.PI * 2),
    dead: false,
  };
}

// A void shard: the thing you dodge. Spins as it falls.
export function makeShard(rng, wave) {
  const speed = 165 + wave * 22 + rangeRandom(rng, 0, 80);
  return {
    kind: 'faller',
    type: 'shard',
    x: rangeRandom(rng, 40, VIEW_W - 40),
    y: -28,
    r: 16,
    vy: speed,
    sway: rangeRandom(rng, 0, Math.PI * 2),
    swaySpeed: rangeRandom(rng, 1.2, 2.4),
    swayAmp: rangeRandom(rng, 8, 26),
    spin: rangeRandom(rng, 0, Math.PI * 2),
    spinSpeed: rangeRandom(rng, 2.5, 5) * (rng() < 0.5 ? -1 : 1),
    dead: false,
  };
}

// A shield star: catch it and one shard hit is forgiven.
export function makeStar(rng, wave) {
  return {
    kind: 'faller',
    type: 'star',
    x: rangeRandom(rng, 60, VIEW_W - 60),
    y: -24,
    r: 15,
    vy: 130 + wave * 12,
    sway: rangeRandom(rng, 0, Math.PI * 2),
    swaySpeed: 1.4,
    swayAmp: 22,
    spin: 0,
    spinSpeed: 3,
    dead: false,
  };
}

// A burst of sparks when something is caught or hits.
export function makeBurst(x, y, color, count, speed = 260) {
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.65);
    parts.push({
      kind: 'particle',
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 60,
      life: 0.5 + Math.random() * 0.35,
      maxLife: 0.85,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
  return parts;
}

// Engine trail behind the harvester drone.
export function makeTrail(x, y) {
  return {
    kind: 'particle',
    x: x + (Math.random() - 0.5) * 30,
    y,
    vx: (Math.random() - 0.5) * 30,
    vy: 120 + Math.random() * 80,
    life: 0.35,
    maxLife: 0.35,
    size: 2 + Math.random() * 2.5,
    color: COLORS.player,
  };
}

// A floating score label that rises and fades.
export function makePopup(x, y, text, color) {
  return { kind: 'popup', x, y, text, color, life: 0.9, maxLife: 0.9 };
}

// The parallax starfield: three layers of drifting, twinkling stars.
export function makeStarfield(rng) {
  const layers = [];
  const counts = [70, 46, 26];
  const speeds = [12, 26, 48];
  const sizes = [1.2, 1.8, 2.6];
  for (let l = 0; l < 3; l += 1) {
    const stars = [];
    for (let i = 0; i < counts[l]; i += 1) {
      stars.push({
        x: rng() * VIEW_W,
        y: rng() * VIEW_H,
        tw: rng() * Math.PI * 2,
        twSpeed: 0.6 + rng() * 1.8,
      });
    }
    layers.push({ stars, speed: speeds[l], size: sizes[l] });
  }
  return layers;
}
