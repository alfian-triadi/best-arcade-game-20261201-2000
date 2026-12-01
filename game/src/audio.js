// Neon Harvest — sound. One clear job: every beep and thud, synthesized live
// with WebAudio. No audio files, no network, nothing to load.
let audioCtx = null;
let muted = false;

export function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  } catch {
    audioCtx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, duration, type, volume, when = 0, slideTo = null) {
  if (!audioCtx || muted) return;
  try {
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

// Catch blip: pitch climbs with the combo, so a hot streak sounds hot.
export function playCatch(combo) {
  const base = 520 + Math.min(combo, 20) * 28;
  tone(base, 0.12, 'sine', 0.16, 0, base * 1.6);
  tone(base * 2, 0.08, 'triangle', 0.06);
}

export function playGold() {
  tone(880, 0.12, 'sine', 0.18, 0, 1320);
  tone(1320, 0.14, 'sine', 0.14, 0.09, 1760);
  tone(1760, 0.2, 'sine', 0.12, 0.18, 2349);
}

export function playStar() {
  tone(660, 0.1, 'triangle', 0.15, 0, 990);
  tone(990, 0.16, 'triangle', 0.13, 0.08, 1320);
}

export function playHit() {
  tone(160, 0.28, 'sawtooth', 0.22, 0, 55);
  tone(90, 0.22, 'square', 0.12, 0, 40);
}

export function playMiss() {
  tone(220, 0.16, 'sine', 0.07, 0, 140);
}

export function playWave() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.14, i * 0.08));
}

export function playGameOver() {
  const notes = [392, 330, 262, 196];
  notes.forEach((n, i) => tone(n, 0.3, 'triangle', 0.14, i * 0.16));
}

export function playStart() {
  tone(440, 0.1, 'triangle', 0.14, 0, 880);
  tone(880, 0.14, 'triangle', 0.12, 0.08, 1320);
}
