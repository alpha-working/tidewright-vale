// minimapHud.js — every navigation layer in one place: compass strip, circular
// minimap, quest tracker, parchment world map, journal, dialogue and title.
// The screenshots must prove map + route + task without a caption, so these panels
// are drawn like a shipped game's UI: framed, labelled, icon-led, never debug text.
import { WORLD, DISTRICTS, BEACONS, ROADS, CANAL, CANAL_NORTH, clamp } from './worldMap.js';
import { bearingLabel } from './routeRibbon.js';
import { JOURNAL_ENTRIES, DISTRICT_LORE, HERO } from './landmarkLore.js';

export const INK = '#f4ead2', GOLD = '#ffd166', PANEL = 'rgba(18,30,44,0.86)';
export function panel(ctx, x, y, w, h, r = 12) {
  ctx.fillStyle = PANEL; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, r - 3); ctx.stroke();
}
export function text(ctx, s, x, y, size = 15, color = INK, align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, Math.max(0, (w - 3) * clamp(frac, 0, 1)), 10, 5); ctx.fill();
  text(ctx, label, x + w / 2, y + 11, 10.5, '#fff', 'center', true);
}

export function drawHud(ctx, S) {
  const { player, lit, shards, target, routeLen, stormLeft, district, mode, t } = S;
  // Top-left: portrait medallion + vitals.
  panel(ctx, 14, 12, 252, 74);
  ctx.save();
  ctx.beginPath(); ctx.arc(52, 49, 27, 0, 7); ctx.clip();
  const pg = ctx.createLinearGradient(25, 22, 79, 76);
  pg.addColorStop(0, '#3d7ea6'); pg.addColorStop(1, '#1d4258');
  ctx.fillStyle = pg; ctx.fillRect(25, 22, 54, 54);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(52, 50, 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0a33e'; ctx.beginPath(); ctx.arc(52, 44, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(52, 42, 18, 5);
  ctx.fillStyle = '#2e6f8e'; ctx.beginPath(); ctx.moveTo(34, 76); ctx.quadraticCurveTo(52, 58, 70, 76); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e0a33e'; ctx.fillRect(40, 62, 24, 7);
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(52, 49, 27, 0, 7); ctx.stroke();
  text(ctx, `${HERO.name} · ${HERO.title}`, 88, 34, 15.5, INK, 'left', true);
  bar(ctx, 88, 42, 162, player.hp / player.maxHp, '#e4572e', `♥ ${Math.ceil(player.hp)} / ${player.maxHp}`);
  bar(ctx, 88, 60, 162, player.stamina, '#7fc96b', mode === 'skiff' ? '⛵ WIND-SKIFF' : 'STAMINA');
  // Top-centre: compass strip with target diamond.
  panel(ctx, 440, 12, 400, 46);
  const dirs = ['W', 'NW', 'N', 'NE', 'E', 'SE', 'S', 'SW'];
  dirs.forEach((d, i) => text(ctx, d, 472 + i * 48, 40, d.length === 1 ? 17 : 13, d === 'N' ? GOLD : 'rgba(244,234,210,0.75)', 'center', d === 'N'));
  if (target) {
    const a = Math.atan2(target.x - player.x, -(target.y - player.y));
    // Amplitude capped inside the W/SW labels (472..808) so the diamond
    // never sits on top of a direction letter; dark outline keeps it
    // legible when it passes over one.
    const cx = 640 + Math.sin(a) * 146;
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.moveTo(cx, 21); ctx.lineTo(cx + 7, 31); ctx.lineTo(cx, 41); ctx.lineTo(cx - 7, 31); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(18,30,44,0.9)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // Quest tracker, right under the minimap.
  panel(ctx, 946, 176, 320, 118);
  text(ctx, '✦ THE FIVE BEACONS', 966, 202, 16, GOLD, 'left', true);
  BEACONS.forEach((b, i) => {
    const y = 224 + i * 15.5, isLit = lit.has(b.id), isTarget = target && target.id === b.id;
    ctx.fillStyle = isLit ? b.hue : isTarget ? GOLD : 'rgba(244,234,210,0.4)';
    ctx.beginPath(); ctx.arc(976, y - 4.5, isTarget ? 6 : 4.6, 0, 7); ctx.fill();
    text(ctx, `${isLit ? '✓' : isTarget ? '➤' : '○'} ${b.name}`, 990, y, 13.5, isLit ? '#bfe8c8' : isTarget ? '#fff' : 'rgba(244,234,210,0.72)', 'left', isTarget);
    text(ctx, isLit ? 'LIT' : `${b.shards} ◆`, 1246, y, 12.5, isLit ? '#bfe8c8' : GOLD, 'right', true);
  });
  // Storm countdown + shard purse, top-right of tracker block.
  const mm = Math.floor(stormLeft / 60), ss = Math.floor(stormLeft % 60);
  panel(ctx, 946, 306, 320, 44);
  text(ctx, `⛈ STORM IN ${mm}:${String(ss).padStart(2, '0')}`, 966, 334, 17, stormLeft < 120 ? '#ff9e6b' : INK, 'left', true);
  text(ctx, `◆ ${shards} tide-shards`, 1246, 334, 15, '#aee6ff', 'right', true);
  if (target) {
    panel(ctx, 14, 96, 356, 58);
    text(ctx, `➤ RELIGHT: ${target.name}`, 30, 120, 15.5, '#fff', 'left', true);
    text(ctx, `${Math.round(routeLen / 10)} paces ${bearingLabel(player, target)} · needs ${target.shards} ◆ · keeper ${target.keeper}`, 30, 141, 13, 'rgba(244,234,210,0.85)');
  }
  // District banner, bottom-left.
  if (district) {
    panel(ctx, 14, 404, 330, 62);
    text(ctx, `⌂ ${district.name.toUpperCase()}`, 30, 430, 17, GOLD, 'left', true);
    text(ctx, district.tag, 30, 451, 13, 'rgba(244,234,210,0.88)');
  }
  // Hotbar: the verbs of the game, always visible.
  const verbs = [['WASD', 'Move'], ['E', 'Talk / Light'], ['F', 'Skiff'], ['SPACE', 'Pulse'], ['M', 'Map'], ['J', 'Journal']];
  panel(ctx, 392, 420, 496, 50);
  verbs.forEach(([k, v], i) => {
    const x = 404 + i * 80;
    ctx.fillStyle = 'rgba(255,209,102,0.16)'; ctx.beginPath(); ctx.roundRect(x, 428, 70, 34, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.stroke();
    text(ctx, k, x + 35, 443, 12.5, GOLD, 'center', true);
    text(ctx, v, x + 35, 457, 11, INK, 'center');
  });
  drawMinimap(ctx, S);
  if (S.toast) {
    const a = clamp(S.toast.ttl, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    panel(ctx, 340, 368, 600, 42);
    text(ctx, S.toast.msg, 640, 395, 17, '#fff', 'center', true);
    ctx.restore();
  }
  if (S.prompt) {
    panel(ctx, 440, 362, 400, 40);
    text(ctx, S.prompt, 640, 388, 16, GOLD, 'center', true);
  }
}

export function drawMinimap(ctx, S) {
  const { player, lit, target, route } = S;
  // Circle sits clear of both the title (top) and the "M — full map" hint
  // (bottom): radius 56 centred at y=94 leaves a readable band for each,
  // instead of the hint being swallowed by the circle's lower rim.
  const cx = 1139, cy = 94, R = 56;
  panel(ctx, 1012, 8, 254, 168);
  text(ctx, 'TIDEWRIGHT VALE', 1139, 29, 13.5, GOLD, 'center', true);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
  ctx.fillStyle = '#5d8a4e'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  const sx = p => cx + (p.x / WORLD.w - 0.5) * (R * 2 - 14);
  const sy = p => cy + (p.y / WORLD.h - 0.5) * (R * 2 - 14);
  ctx.strokeStyle = '#3d97a8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const line of [CANAL, CANAL_NORTH]) { ctx.beginPath(); line.forEach((p, i) => i ? ctx.lineTo(sx(p), sy(p)) : ctx.moveTo(sx(p), sy(p))); ctx.stroke(); }
  ctx.strokeStyle = '#e3d0a8'; ctx.lineWidth = 3;
  for (const road of ROADS) { ctx.beginPath(); road.forEach((p, i) => i ? ctx.lineTo(sx(p), sy(p)) : ctx.moveTo(sx(p), sy(p))); ctx.stroke(); }
  if (route) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.setLineDash([6, 4]);
    ctx.beginPath(); route.forEach((p, i) => i ? ctx.lineTo(sx(p), sy(p)) : ctx.moveTo(sx(p), sy(p))); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const d of DISTRICTS) { ctx.fillStyle = d.roof; ctx.beginPath(); ctx.arc(sx(d), sy(d), 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke(); }
  for (const b of BEACONS) {
    const isLit = lit.has(b.id);
    ctx.fillStyle = isLit ? b.hue : '#2b2b2b';
    ctx.beginPath(); ctx.moveTo(sx(b), sy(b) - 8); ctx.lineTo(sx(b) + 6, sy(b) + 4); ctx.lineTo(sx(b) - 6, sy(b) + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = target && target.id === b.id ? GOLD : '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // Player arrow
  ctx.save(); ctx.translate(sx(player), sy(player)); ctx.rotate(player.angle + Math.PI / 2);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e6f8e'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  // North tick on the rim itself, clear of the panel title above it.
  ctx.fillStyle = 'rgba(18,30,44,0.9)'; ctx.beginPath(); ctx.arc(cx, cy - R, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4; ctx.stroke();
  text(ctx, 'N', cx, cy - R + 4, 11, GOLD, 'center', true);
  // Hint on its own pill in the clear band under the circle.
  ctx.fillStyle = 'rgba(255,209,102,0.16)'; ctx.beginPath(); ctx.roundRect(1079, 154, 120, 17, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, 'M — full map', 1139, 166.5, 11.5, INK, 'center', true);
}

// Full parchment map: the screenshot that proves "a map, a route, landmarks, a task".
export function drawWorldMap(ctx, S) {
  const { player, lit, target, route, shards, stormLeft } = S;
  ctx.fillStyle = 'rgba(10,18,28,0.72)'; ctx.fillRect(0, 0, 1280, 480);
  // Parchment sheet
  const px = 56, py = 26, pw = 1168, ph = 428;
  const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  pg.addColorStop(0, '#f2e2bc'); pg.addColorStop(0.55, '#ecd9ac'); pg.addColorStop(1, '#e2c892');
  ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,98,56,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(px + 10, py + 10, pw - 20, ph - 20, 10); ctx.stroke();
  const mx = p => px + 46 + (p.x / WORLD.w) * 760;
  const my = p => py + 58 + (p.y / WORLD.h) * 322;
  text(ctx, '✦  MAP OF TIDEWRIGHT VALE  ✦', px + 426, py + 42, 25, '#5a3d1c', 'center', true);
  // Terrain washes
  for (const d of DISTRICTS) {
    const rg = ctx.createRadialGradient(mx(d), my(d), 6, mx(d), my(d), 92);
    rg.addColorStop(0, d.ground + 'aa'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(mx(d), my(d), 92, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#3d97a8'; ctx.lineCap = 'round';
  for (const line of [CANAL, CANAL_NORTH]) {
    ctx.lineWidth = 13; ctx.beginPath(); line.forEach((p, i) => i ? ctx.lineTo(mx(p), my(p)) : ctx.moveTo(mx(p), my(p))); ctx.stroke();
    ctx.strokeStyle = '#7fc4d4'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#3d97a8';
  }
  ctx.strokeStyle = '#b89a6d'; ctx.lineWidth = 7;
  for (const road of ROADS) { ctx.beginPath(); road.forEach((p, i) => i ? ctx.lineTo(mx(p), my(p)) : ctx.moveTo(mx(p), my(p))); ctx.stroke(); }
  if (route) {
    ctx.strokeStyle = '#d35400'; ctx.lineWidth = 6.5; ctx.setLineDash([14, 8]);
    ctx.beginPath(); route.forEach((p, i) => i ? ctx.lineTo(mx(p), my(p)) : ctx.moveTo(mx(p), my(p))); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Ink trees + hills so the parchment reads as a surveyed world, not a diagram.
  ctx.fillStyle = 'rgba(90,130,80,0.75)';
  for (let i = 0; i < 90; i++) {
    const x = px + 60 + ((i * 137) % 730), y = py + 70 + ((i * 89) % 300);
    ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x - 6, y + 4); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(61,151,168,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const x = px + 90 + i * 62, y = py + 388; ctx.beginPath(); ctx.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  // District + landmark icons with labels
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.roof;
    ctx.beginPath(); ctx.moveTo(mx(d) - 15, my(d) + 4); ctx.lineTo(mx(d), my(d) - 14); ctx.lineTo(mx(d) + 15, my(d) + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = d.wall; ctx.fillRect(mx(d) - 11, my(d) + 4, 22, 13);
    text(ctx, d.name, mx(d), my(d) + 36, 15, '#4a3013', 'center', true);
  }
  for (const b of BEACONS) {
    const isLit = lit.has(b.id), isT = target && target.id === b.id;
    ctx.fillStyle = isLit ? '#e0a33e' : '#6b5a44';
    ctx.beginPath(); ctx.moveTo(mx(b), my(b) - 26); ctx.lineTo(mx(b) + 10, my(b) - 4); ctx.lineTo(mx(b) - 10, my(b) - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = isLit ? '#fff3c4' : '#cbb98d'; ctx.beginPath(); ctx.arc(mx(b), my(b) - 30, isLit ? 8 : 5, 0, 7); ctx.fill();
    if (isT) { ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx(b), my(b) - 14, 24, 0, 7); ctx.stroke(); }
    text(ctx, isLit ? '✓ LIT' : `${b.shards} ◆`, mx(b) + 30, my(b) - 12, 13, isLit ? '#3f7d3a' : '#8a4a2e', 'left', true);
  }
  // Player marker
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(mx(player), my(player), 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, 'WREN', mx(player), my(player) - 16, 13, '#c0392b', 'center', true);
  // Compass rose
  const rx = px + 770, ry = py + 96;
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rx, ry, 34, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, L = i % 2 ? 20 : 32;
    ctx.fillStyle = i === 0 ? '#c0392b' : '#8a6238';
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.sin(a) * L, ry - Math.cos(a) * L);
    ctx.lineTo(rx + Math.sin(a + 0.32) * 9, ry - Math.cos(a + 0.32) * 9); ctx.closePath(); ctx.fill();
  }
  text(ctx, 'N', rx, ry - 42, 17, '#c0392b', 'center', true);
  // Task ledger, right column
  const lx = px + 842;
  ctx.strokeStyle = 'rgba(138,98,56,0.55)'; ctx.beginPath(); ctx.moveTo(lx - 22, py + 40); ctx.lineTo(lx - 22, py + ph - 40); ctx.stroke();
  text(ctx, 'THE TASK', lx, py + 66, 20, '#5a3d1c', 'left', true);
  text(ctx, 'Relight five beacons', lx, py + 90, 14.5, '#6b4a24');
  text(ctx, 'before the storm.', lx, py + 108, 14.5, '#6b4a24');
  BEACONS.forEach((b, i) => {
    const y = py + 142 + i * 34, isLit = lit.has(b.id);
    text(ctx, `${isLit ? '✓' : '○'} ${b.name}`, lx, y, 14.5, isLit ? '#3f7d3a' : '#4a3013', 'left', !isLit);
    text(ctx, isLit ? 'burning bright' : `keeper ${b.keeper} · ${b.shards} ◆`, lx + 20, y + 16, 12, '#8a6a44');
  });
  const mm = Math.floor(stormLeft / 60), ss = Math.floor(stormLeft % 60);
  text(ctx, `⛈ Storm in ${mm}:${String(ss).padStart(2, '0')}`, lx, py + 332, 16, '#8a3b2e', 'left', true);
  text(ctx, `◆ ${shards} tide-shards carried`, lx, py + 356, 14.5, '#2e6f8e', 'left', true);
  text(ctx, '— — golden route to next beacon', lx, py + 382, 12.5, '#8a6238');
  text(ctx, 'M / Esc — close map', px + 426, py + ph - 18, 13, '#8a6a44', 'center');
}

export function drawJournal(ctx, S) {
  ctx.fillStyle = 'rgba(10,18,28,0.72)'; ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 240, 36, 800, 408, 16);
  text(ctx, '📖  WREN’S JOURNAL', 640, 82, 26, GOLD, 'center', true);
  JOURNAL_ENTRIES.forEach(([h, body], i) => {
    const y = 122 + i * 50;
    text(ctx, h, 292, y, 16, GOLD, 'left', true);
    text(ctx, body, 292, y + 21, 13.5, INK);
  });
  text(ctx, `Beacons lit: ${S.lit.size} / 5   ·   Tide-shards: ${S.shards}   ·   J / Esc — close`, 640, 428, 14, 'rgba(244,234,210,0.8)', 'center');
}

export function drawDialogue(ctx, dlg) {
  panel(ctx, 190, 330, 900, 128, 14);
  ctx.fillStyle = dlg.color; ctx.beginPath(); ctx.arc(252, 394, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(252, 388, 16, 0, 7); ctx.fill();
  ctx.fillStyle = dlg.color; ctx.beginPath(); ctx.arc(252, 380, 17, Math.PI, 0); ctx.fill();
  text(ctx, dlg.name, 306, 372, 19, GOLD, 'left', true);
  // Wrap body to ~72 chars
  const words = dlg.line.split(' '); let line = '', y = 400;
  for (const w of words) {
    if ((line + ' ' + w).length > 74) { text(ctx, line, 306, y, 16.5, INK); y += 24; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) text(ctx, line, 306, y, 16.5, INK);
  text(ctx, 'E / click — continue', 1058, 442, 12.5, 'rgba(244,234,210,0.7)', 'right');
}

export function drawTitle(ctx, S) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, 'rgba(10,24,40,0.25)'); g.addColorStop(0.72, 'rgba(10,24,40,0.55)'); g.addColorStop(1, 'rgba(10,24,40,0.88)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 480);
  text(ctx, '✦  A STORM IS COMING TO THE VALE  ✦', 640, 92, 16, GOLD, 'center', true);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  text(ctx, 'TIDEWRIGHT VALE', 640, 158, 74, '#fdf3d8', 'center', true);
  ctx.restore();
  text(ctx, 'Cross six districts on foot and by wind-skiff. Follow the golden route.', 640, 196, 19, INK, 'center');
  text(ctx, 'Relight the five tide-beacons before the storm takes the vale.', 640, 222, 19, INK, 'center');
  const pulse = 0.75 + Math.sin(S.t * 3) * 0.25;
  ctx.save(); ctx.globalAlpha = pulse;
  panel(ctx, 470, 262, 340, 58, 14);
  text(ctx, '▶  BEGIN THE CROSSING', 640, 299, 21, GOLD, 'center', true);
  ctx.restore();
  text(ctx, 'WASD move · Shift sprint · E talk / light · F skiff · Space pulse · M map · J journal · click to set course', 640, 362, 14.5, 'rgba(244,234,210,0.92)', 'center');
  text(ctx, 'An original open-world courier adventure — Ember Quay to Saltwind Light', 640, 392, 13.5, 'rgba(244,234,210,0.7)', 'center');
}
export { DISTRICT_LORE };
