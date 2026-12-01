// Neon Harvest — rendering. One clear job: everything the eye sees. Canvas
// 2D only, every sprite drawn in code, so the game needs no image files.
import { COLORS, GROUND_Y, TUNING, VIEW_H, VIEW_W } from './config.js';
import { multiplier } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Two slow nebula glows, for depth behind the playfield.
  const neb1 = ctx.createRadialGradient(240, 150, 10, 240, 150, 420);
  neb1.addColorStop(0, COLORS.nebulaA);
  neb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const neb2 = ctx.createRadialGradient(1060, 560, 10, 1060, 560, 460);
  neb2.addColorStop(0, COLORS.nebulaB);
  neb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Starfield: twinkle by sine so stars breathe.
  for (const layer of world.starfield) {
    ctx.fillStyle = '#cfe6ff';
    for (const s of layer.stars) {
      ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(s.tw));
      ctx.fillRect(s.x, s.y, layer.size, layer.size);
    }
  }
  ctx.globalAlpha = 1;

  // Ground line: the harvester's rail.
  ctx.strokeStyle = 'rgba(46, 230, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 34);
  ctx.lineTo(VIEW_W, GROUND_Y + 34);
  ctx.stroke();
}

function drawOrb(ctx, f) {
  const gold = f.type === 'gold';
  const color = gold ? COLORS.gold : COLORS.orb;
  const core = gold ? COLORS.goldCore : COLORS.orbCore;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  const pulse = 1 + 0.08 * Math.sin(f.spin * 3);
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.r * pulse, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.r * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
  // Orbiting spark: makes the orb read as alive, not a flat dot.
  const ox = f.x + Math.cos(f.spin * 2.2) * (f.r + 6);
  const oy = f.y + Math.sin(f.spin * 2.2) * (f.r + 6);
  ctx.beginPath();
  ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
  ctx.restore();
}

function drawShard(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.spin);
  ctx.shadowColor = COLORS.shard;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(0, -f.r - 6);
  ctx.lineTo(f.r * 0.62, 0);
  ctx.lineTo(0, f.r + 6);
  ctx.lineTo(-f.r * 0.62, 0);
  ctx.closePath();
  ctx.fillStyle = COLORS.shard;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(0, -f.r * 0.4);
  ctx.lineTo(f.r * 0.25, 0);
  ctx.lineTo(0, f.r * 0.4);
  ctx.lineTo(-f.r * 0.25, 0);
  ctx.closePath();
  ctx.fillStyle = COLORS.shardCore;
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.spin * 0.6);
  ctx.shadowColor = COLORS.star;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.star;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? f.r + 5 : f.r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFallers(ctx, world) {
  for (const f of world.fallers) {
    if (f.type === 'orb' || f.type === 'gold') drawOrb(ctx, f);
    else if (f.type === 'shard') drawShard(ctx, f);
    else if (f.type === 'star') drawStar(ctx, f);
  }
}

function drawPlayer(ctx, world) {
  const p = world.player;
  const blink = world.time < world.invulnerableUntil && Math.floor(world.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tilt);
  if (blink) ctx.globalAlpha = 0.35;
  ctx.shadowColor = COLORS.player;
  ctx.shadowBlur = 22;
  // The harvester drone: a swept hull with a glowing catch-bay on top.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(46, 12);
  ctx.lineTo(28, 14);
  ctx.lineTo(-28, 14);
  ctx.lineTo(-46, 12);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1a2b4a';
  ctx.beginPath();
  ctx.arc(0, -2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.orb;
  ctx.beginPath();
  ctx.arc(0, -2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Catch-bay glow strip.
  ctx.fillStyle = 'rgba(46, 230, 255, 0.9)';
  ctx.fillRect(-34, -16, 68, 4);
  ctx.restore();

  // Shield ring, when a star is banked.
  if (world.shield) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = COLORS.star;
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(world.time * 5);
    ctx.lineWidth = 3;
    ctx.shadowColor = COLORS.star;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Segoe UI", Arial, sans-serif';
  for (const pop of world.popups) {
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
}

function drawLivesIcon(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alive ? 1 : 0.22;
  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(11, 7);
  ctx.lineTo(-11, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // SCORE, top center, big and unmissable.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('S C O R E', VIEW_W / 2, 30);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 40px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW_W / 2, 70);

  // Combo meter under the score.
  const mult = multiplier(world);
  if (world.combo >= 2) {
    const w = 150;
    const frac = Math.min(1, (world.combo % TUNING.comboPerLevel) / TUNING.comboPerLevel);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, VIEW_W / 2 - w / 2, 80, w, 8, 4);
    ctx.fill();
    ctx.fillStyle = mult >= 3 ? COLORS.gold : COLORS.orb;
    roundRect(ctx, VIEW_W / 2 - w / 2, 80, w * frac, 8, 4);
    ctx.fill();
    ctx.fillStyle = mult >= 3 ? COLORS.gold : COLORS.orb;
    ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`COMBO x${mult}  (${world.combo})`, VIEW_W / 2, 108);
  }

  // LIVES, top-left corner, as drone icons.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('L I V E S', 28, 30);
  for (let i = 0; i < TUNING.livesStart; i += 1) {
    drawLivesIcon(ctx, 44 + i * 32, 56, i < world.lives);
  }
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`BEST ${world.best}`, 28, 88);

  // WAVE, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('W A V E', VIEW_W - 28, 30);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 40px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(world.wave), VIEW_W - 28, 70);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
  if (world.state !== 'over') {
    ctx.fillText(`${world.catchesThisWave}/${world.wave * 2 + 10} to next wave`, VIEW_W - 28, 96);
  }

  if (world.muted) {
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MUTED (M)', VIEW_W - 28, VIEW_H - 20);
  }
}

function drawWaveBanner(ctx, world) {
  if (world.time >= world.waveBannerUntil) return;
  const remain = world.waveBannerUntil - world.time;
  const alpha = Math.min(1, remain / 0.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
  ctx.shadowColor = COLORS.orb;
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(world.waveBannerText, VIEW_W / 2, 250);
  ctx.restore();
}

function drawCenterPanel(ctx, lines) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 22, 0.72)';
  roundRect(ctx, VIEW_W / 2 - 360, 130, 720, 440, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46, 230, 255, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW_W / 2 - 360, 130, 720, 440, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    if (line.glow) {
      ctx.shadowColor = line.glow;
      ctx.shadowBlur = 24;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fillText(line.text, VIEW_W / 2, line.y);
  }
  ctx.restore();
}

function drawTitle(ctx, world) {
  drawCenterPanel(ctx, [
    { text: 'NEON HARVEST', font: 'bold 64px "Segoe UI", Arial, sans-serif', color: '#ffffff', y: 215, glow: COLORS.orb },
    { text: 'CATCH THE LIGHT  ·  DODGE THE VOID', font: 'bold 19px "Segoe UI", Arial, sans-serif', color: COLORS.orb, y: 258 },
    { text: 'Catch falling orbs to score. Golden cores are worth 5x.', font: '17px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 320 },
    { text: 'Dodge the spinning void shards — one hit costs a life.', font: '17px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 348 },
    { text: 'Chain catches to build your combo multiplier, up to x5.', font: '17px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 376 },
    { text: 'Grab a green star for a shield that forgives one hit.', font: '17px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 404 },
    { text: '← →  or  A D  or  MOUSE to fly', font: 'bold 18px "Segoe UI", Arial, sans-serif', color: COLORS.player, y: 452 },
    { text: 'P pause   ·   M mute', font: '15px "Segoe UI", Arial, sans-serif', color: COLORS.hudDim, y: 480 },
    { text: world.best > 0 ? `BEST SCORE: ${world.best}` : 'PRESS SPACE OR CLICK TO START', font: 'bold 21px "Segoe UI", Arial, sans-serif', color: '#ffffff', y: 528 },
  ]);
  if (world.best > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.orb;
    ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO START', VIEW_W / 2, 556);
  }
}

function drawPaused(ctx) {
  drawCenterPanel(ctx, [
    { text: 'PAUSED', font: 'bold 56px "Segoe UI", Arial, sans-serif', color: '#ffffff', y: 300, glow: COLORS.orb },
    { text: 'Press P or Space to keep playing', font: '18px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 360 },
  ]);
}

function drawGameOver(ctx, world) {
  const isBest = world.score >= world.best && world.score > 0;
  drawCenterPanel(ctx, [
    { text: 'GAME OVER', font: 'bold 60px "Segoe UI", Arial, sans-serif', color: COLORS.danger, y: 205, glow: COLORS.danger },
    { text: 'FINAL SCORE', font: 'bold 16px "Segoe UI", Arial, sans-serif', color: COLORS.hudDim, y: 268 },
    { text: String(world.score), font: 'bold 72px "Segoe UI", Arial, sans-serif', color: '#ffffff', y: 340, glow: COLORS.orb },
    { text: isBest ? '★ NEW BEST SCORE! ★' : `BEST SCORE: ${world.best}`, font: 'bold 19px "Segoe UI", Arial, sans-serif', color: isBest ? COLORS.gold : COLORS.hudDim, y: 384 },
    { text: `Reached WAVE ${world.wave}  ·  ${world.caughtTotal} orbs caught  ·  ${world.missedTotal} missed`, font: '17px "Segoe UI", Arial, sans-serif', color: COLORS.hud, y: 428 },
    { text: 'Press R or click to play again', font: 'bold 20px "Segoe UI", Arial, sans-serif', color: COLORS.orb, y: 500 },
  ]);
}

export function render(ctx, world) {
  ctx.save();
  // Screen shake on a hit: offset everything briefly.
  if (world.time < world.shakeUntil) {
    const mag = world.shakeMag * ((world.shakeUntil - world.time) / TUNING.shakeSeconds);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }
  drawBackground(ctx, world);
  drawFallers(ctx, world);
  drawPlayer(ctx, world);
  drawParticles(ctx, world);
  if (world.state === 'play' || world.state === 'paused') {
    drawHud(ctx, world);
    drawWaveBanner(ctx, world);
  }
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'paused') drawPaused(ctx);
  if (world.state === 'over') {
    drawHud(ctx, world);
    drawGameOver(ctx, world);
  }
  ctx.restore();
}
