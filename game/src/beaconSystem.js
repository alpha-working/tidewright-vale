// beaconSystem.js — the quest engine: storm clock, day/night, weather, beacon
// lighting, scoring, and procedural audio (chimes, waves, wind — no audio files).
import { BEACONS, clamp } from './worldMap.js';
import { rankFor } from './landmarkLore.js';

export function nextBeacon(lit) { return BEACONS.find(b => !lit.has(b.id)) || null; }
export function nearestUnlit(lit, from) {
  const rest = BEACONS.filter(b => !lit.has(b.id));
  if (!rest.length) return null;
  return rest.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0];
}
// Day cycle tied to the storm clock: golden afternoon -> dusk -> storm night.
export function daylight(stormFrac) { // 1 = full day, 0 = night
  return clamp(0.25 + stormFrac * 0.95, 0.12, 1);
}
export function drawSkyTint(ctx, stormFrac, t) {
  const night = 1 - daylight(stormFrac);
  if (night > 0.03) {
    ctx.fillStyle = `rgba(16,26,58,${(night * 0.42).toFixed(3)})`;
    ctx.fillRect(0, 0, 1280, 480);
    // Stars fade in; fireflies take over the meadows.
    ctx.fillStyle = 'rgba(255,248,220,0.9)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % 1280, y = (i * 97) % 300;
      ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i)));
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 34; i++) {
      const x = (i * 211 + Math.sin(t * 0.7 + i * 2.1) * 46 + 1280) % 1280;
      const y = 300 + ((i * 61) % 160) + Math.cos(t * 0.9 + i) * 16;
      ctx.fillStyle = `rgba(255,232,150,${(night * (0.4 + 0.6 * Math.abs(Math.sin(t * 2.3 + i * 1.7)))).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
  }
  // Storm edge: rain streaks strengthen as the countdown dies.
  const rain = clamp(1 - stormFrac * 1.6, 0, 1);
  if (rain > 0.05) {
    ctx.strokeStyle = `rgba(190,220,240,${(rain * 0.5).toFixed(3)})`; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 110 * rain; i++) {
      const x = (i * 149 + t * 620) % 1340 - 30, y = (i * 83 + t * 880) % 520 - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 19);
    }
    ctx.stroke();
  }
  // Vignette for a shipped-game frame.
  const vg = ctx.createRadialGradient(640, 240, 330, 640, 240, 760);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,14,24,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 480);
}

export function scoreRun(S) {
  const litFrac = S.lit.size / 5;
  const timeFrac = clamp(S.stormLeft / S.stormTotal, 0, 1);
  const hpFrac = clamp(S.player.hp / S.player.maxHp, 0, 1);
  const score = Math.round(litFrac * 6000 + timeFrac * 2500 + hpFrac * 1000 + S.shardsCollected * 40 + S.wispsScattered * 60);
  return { score, rank: rankFor(litFrac * 0.7 + timeFrac * 0.3), litFrac, timeFrac };
}

// ---- Procedural audio: WebAudio only, started on first input. ----
let AC = null, master = null;
export function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination);
    // Gentle canal waves: filtered noise loop.
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = AC.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    const g = AC.createGain(); g.gain.value = 0.035;
    const lfo = AC.createOscillator(); lfo.frequency.value = 0.14;
    const lfoG = AC.createGain(); lfoG.gain.value = 0.02;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(master); src.start(); lfo.start();
  } catch (e) { AC = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), now = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g); g.connect(master); o.start(now); o.stop(now + dur);
}
export const sfx = {
  shard() { tone(1318, 0.22, 'sine', 0.14); setTimeout(() => tone(1760, 0.3, 'sine', 0.12), 70); },
  beacon() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.18), i * 130)); },
  pulse() { tone(340, 0.34, 'sine', 0.16, 420); },
  hurt() { tone(180, 0.25, 'sawtooth', 0.1, -90); },
  talk() { tone(740, 0.12, 'triangle', 0.1); },
  sail() { tone(392, 0.4, 'triangle', 0.12, 130); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.9, 'triangle', 0.18), i * 160)); },
  lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.8, 'triangle', 0.15), i * 220)); },
};
