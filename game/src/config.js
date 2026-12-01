// Neon Harvest — tuning and palette. One clear job: every number the game
// balances on lives here, so a tweak never means hunting through logic.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = VIEW_H - 84;

export const COLORS = {
  bgTop: '#0a1030',
  bgBottom: '#05060f',
  nebulaA: 'rgba(64, 32, 160, 0.20)',
  nebulaB: 'rgba(8, 120, 140, 0.16)',
  orb: '#2ee6ff',
  orbCore: '#e8feff',
  orbGreen: '#3dff9e',
  gold: '#ffd23d',
  goldCore: '#fff6c9',
  shard: '#ff3df0',
  shardCore: '#ffd7fb',
  star: '#8dff3d',
  player: '#ffe45e',
  playerGlow: 'rgba(255, 228, 94, 0.55)',
  hud: '#eaf6ff',
  hudDim: '#8fa8c8',
  danger: '#ff4d6d',
};

export const TUNING = {
  playerSpeed: 620, // px per second
  playerWidth: 104,
  playerHeight: 26,
  livesStart: 3,
  orbPoints: 10,
  goldPoints: 50,
  comboPerLevel: 4, // catches per +1 multiplier
  comboMax: 5,
  catchesPerWaveBase: 10,
  catchesPerWaveStep: 2,
  spawnIntervalStart: 0.85, // seconds between spawns at wave 1
  spawnIntervalMin: 0.30,
  spawnIntervalStep: 0.05, // faster each wave
  fallSpeedBase: 150,
  fallSpeedWave: 20,
  fallSpeedJitter: 70,
  shardChance: 0.20,
  shardChanceStep: 0.02, // more shards each wave
  goldChance: 0.045,
  starChance: 0.035,
  invulnerableSeconds: 1.6,
  shieldSeconds: 0, // shield lasts until it absorbs one hit
  shakeSeconds: 0.35,
};
