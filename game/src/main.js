// main.js — Tidewright Vale: an open-world courier adventure in one vale.
// You are Wren, tidewright courier. Five beacons have gone dark, a storm is coming,
// and the only way to save six districts is to cross the vale — on foot along the
// golden route, or by wind-skiff down the canal — gathering tide-shards and
// relighting every beacon before the countdown ends. Original world, art and names.
import { WORLD, VIEW, DISTRICTS, BEACONS, DOCKS, buildWorld, collide, onWater, clamp, dist } from './worldMap.js';
import { buildStaticLayer, drawTerrain, drawBuilding, drawTree, drawStall, drawLamp, drawBeacon, drawBeaconBeams, drawBeaconLabels } from './renderWorld.js';
import { drawPerson, drawSkiff, drawWisp, drawShard } from './characters.js';
import { drawHud, drawWorldMap, drawJournal, drawDialogue, drawTitle, panel, text, GOLD, INK } from './minimapHud.js';
import { computeRoute, routeLength } from './routeRibbon.js';
import { drawRouteRibbon } from './routeRibbon.js';
import { nextBeacon, nearestUnlit, daylight, drawSkyTint, scoreRun, initAudio, sfx } from './beaconSystem.js';
import { NPCS, KEEPER_LINES, NPC_CHATTER, HERO } from './landmarkLore.js';

const npcLabels = []; // nameplates collected per frame, drawn in the label pass
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = buildWorld();
buildStaticLayer(world);
const npcs = NPCS.map(n => ({ ...n, x: n.x, y: n.y, hx: n.x, hy: n.y, phase: Math.random() * 9, walk: 0 }));

const S = {
  mode: 'title', // title | play | map | journal | dialogue | win | lose
  t: 0, player: { x: 560, y: 1980, angle: -0.6, hp: 100, maxHp: 100, stamina: 1, walk: 0, facing: 1 },
  vehicle: 'foot', skiff: { x: 700, y: 2140, angle: 0.2 },
  lit: new Set(), shards: 1, shardsCollected: 0, wispsScattered: 0,
  stormTotal: 720, stormLeft: 720, route: null, routeLen: 0, target: null,
  district: DISTRICTS[0], toast: null, prompt: null, dlg: null, dlgQueue: [],
  pulse: 0, pulseCd: 0, hurtCd: 0, waypoint: null, ended: null, shot: null,
};
const keys = new Set();
function toast(msg, ttl = 3.4) { S.toast = { msg, ttl }; }
function refreshTarget() {
  S.target = nearestUnlit(S.lit, S.player);
  if (S.target) { S.route = computeRoute(S.player, S.target); S.routeLen = routeLength(S.route); }
  else { S.route = null; S.routeLen = 0; }
}
refreshTarget();

function startGame() {
  S.mode = 'play'; initAudio();
  toast('✦ Relight the five beacons before the storm — follow the golden route!', 4.5);
}
function lightBeacon(b) {
  if (S.shards < b.shards) { toast(`◆ ${b.name} needs ${b.shards} tide-shards — you carry ${S.shards}. Shards glow along the roads.`); return; }
  S.shards -= b.shards; S.lit.add(b.id); sfx.beacon();
  toast(`🔥 ${b.name} RELIT!  ${S.lit.size} / 5 beacons burning`, 4.2);
  refreshTarget();
  if (S.lit.size === 5) { S.mode = 'win'; S.ended = scoreRun(S); sfx.win(); }
}
function talkTo(npc) {
  const lines = KEEPER_LINES[npc.district] && npc.name === (BEACONS.find(b => b.district === npc.district)?.keeper || 'Harbourmaster Fen')
    ? KEEPER_LINES[npc.district]
    : KEEPER_LINES[npc.district] && npc.name === 'Harbourmaster Fen' ? KEEPER_LINES.quay
    : [[npc.name, NPC_CHATTER[npc.name] || 'Fine weather for a crossing, courier.']];
  S.dlgQueue = lines.map(([name, line]) => ({ name, line, color: npc.c }));
  S.dlg = S.dlgQueue.shift(); S.mode = 'dialogue'; sfx.talk();
}
function interact() {
  if (S.mode === 'dialogue') {
    S.dlg = S.dlgQueue.shift() || null;
    if (!S.dlg) S.mode = 'play';
    return;
  }
  if (S.mode !== 'play') return;
  for (const b of BEACONS) if (!S.lit.has(b.id) && dist(S.player, b) < 120) return lightBeacon(b);
  for (const n of npcs) if (dist(S.player, n) < 86) return talkTo(n);
}
function toggleSkiff() {
  if (S.vehicle === 'skiff') {
    S.vehicle = 'foot';
    S.player.x = S.skiff.x + 40; S.player.y = S.skiff.y - 70;
    toast('⚓ Ashore. The skiff waits at the dock.');
    return;
  }
  const dock = DOCKS.find(d => dist(S.player, d) < 190) || (dist(S.player, S.skiff) < 190 ? DOCKS[0] : null);
  if (dock) {
    S.vehicle = 'skiff'; S.skiff.x = dock.x; S.skiff.y = dock.y;
    S.player.x = dock.x; S.player.y = dock.y; sfx.sail();
    toast('⛵ Wind-skiff away! WASD sails the canal — F to come ashore.', 3.8);
  } else toast('⚓ Find a dock to board the wind-skiff (anchor marks on the map).');
}
function lanternPulse() {
  if (S.pulseCd > 0 || S.mode !== 'play') return;
  S.pulse = 1; S.pulseCd = 1.6; sfx.pulse();
  for (const w of world.wisps) {
    if (dist(S.player, w) < 210) {
      w.hp -= 1; w.flee = 2.4;
      if (w.hp <= 0) { w.hp = 2; w.x = w.hx + (Math.random() - 0.5) * 500; w.y = w.hy + (Math.random() - 0.5) * 400; S.wispsScattered++; toast('✨ Mire-wisp scattered!'); }
    }
  }
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k); initAudio();
  if (S.mode === 'title' && (k === 'enter' || k === ' ')) return startGame();
  if ((S.mode === 'win' || S.mode === 'lose') && k === 'r') return location.reload();
  if (k === 'm') S.mode = S.mode === 'map' ? 'play' : (S.mode === 'play' ? 'map' : S.mode);
  else if (k === 'j') S.mode = S.mode === 'journal' ? 'play' : (S.mode === 'play' ? 'journal' : S.mode);
  else if (k === 'escape') { if (['map', 'journal', 'dialogue'].includes(S.mode)) S.mode = 'play'; }
  else if (k === 'e') interact();
  else if (k === 'f' && S.mode === 'play') toggleSkiff();
  else if (k === ' ') lanternPulse();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  initAudio();
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * 1280 / r.width, my = (e.clientY - r.top) * 480 / r.height;
  if (S.mode === 'title') return startGame();
  if (S.mode === 'dialogue') return interact();
  if (S.mode === 'map' || S.mode === 'journal') { S.mode = 'play'; return; }
  if (S.mode === 'play') {
    const cam = camera();
    S.waypoint = { x: mx + cam.x, y: my + cam.y };
    toast('➤ Course set — Wren follows your click. WASD overrides.', 2);
  }
});

function camera() {
  return {
    x: clamp(S.player.x - VIEW.w / 2, 0, WORLD.w - VIEW.w),
    y: clamp(S.player.y - VIEW.h / 2, 0, WORLD.h - VIEW.h),
  };
}
function update(dt) {
  S.t += dt;
  if (S.toast) { S.toast.ttl -= dt; if (S.toast.ttl <= 0) S.toast = null; }
  S.pulseCd = Math.max(0, S.pulseCd - dt); S.hurtCd = Math.max(0, S.hurtCd - dt);
  S.pulse = Math.max(0, S.pulse - dt * 1.8);
  // NPCs amble around their posts in every mode (the vale lives behind panels).
  for (const n of npcs) {
    const a = S.t * 0.22 + n.phase;
    const nx = n.hx + Math.cos(a) * n.wander, ny = n.hy + Math.sin(a * 1.3) * n.wander * 0.6;
    n.walk += Math.hypot(nx - n.x, ny - n.y) * 0.09; n.x = nx; n.y = ny;
  }
  if (S.mode !== 'play') return;
  S.stormLeft -= dt;
  if (S.stormLeft <= 0) { S.stormLeft = 0; S.mode = 'lose'; S.ended = scoreRun(S); sfx.lose(); return; }
  // Movement: keyboard vector, or click-to-course waypoint.
  let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  if ((dx || dy) && S.waypoint) S.waypoint = null;
  if (!dx && !dy && S.waypoint) {
    const d = dist(S.player, S.waypoint);
    if (d < 26) S.waypoint = null;
    else { dx = (S.waypoint.x - S.player.x) / d; dy = (S.waypoint.y - S.player.y) / d; }
  }
  const sprint = keys.has('shift') && S.player.stamina > 0.02 && S.vehicle === 'foot';
  S.player.stamina = clamp(S.player.stamina + (sprint && (dx || dy) ? -dt * 0.34 : dt * 0.22), 0, 1);
  const speed = S.vehicle === 'skiff' ? 430 : sprint ? 330 : 218;
  if (dx || dy) {
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    const nx = S.player.x + dx * speed * dt, ny = S.player.y + dy * speed * dt;
    if (S.vehicle === 'skiff') {
      if (onWater({ x: nx, y: ny })) { S.player.x = nx; S.player.y = ny; }
      else if (onWater({ x: nx, y: S.player.y })) S.player.x = nx;
      else if (onWater({ x: S.player.x, y: ny })) S.player.y = ny;
      S.skiff.x = S.player.x; S.skiff.y = S.player.y;
      S.skiff.angle = Math.atan2(dy, dx);
    } else {
      S.player.x = nx; S.player.y = ny; collide(world, S.player, 20);
    }
    S.player.angle = Math.atan2(dy, dx);
    if (dx) S.player.facing = dx > 0 ? 1 : -1;
    S.player.walk += dt * (sprint ? 13 : 9.5);
    if (S.target && Math.random() < dt * 2) refreshTarget();
  }
  // District banner follows the nearest district heart.
  let best = null, bd = 1e9;
  for (const d of DISTRICTS) { const dd = dist(S.player, d); if (dd < bd) { bd = dd; best = d; } }
  S.district = bd < best.r + 260 ? best : null;
  // Shards, wisps, prompts.
  for (const s of world.shards) if (!s.taken && dist(S.player, s) < 52) {
    s.taken = true; S.shards++; S.shardsCollected++; sfx.shard();
    toast(`◆ Tide-shard gathered (${S.shards} carried)`, 2.2);
  }
  for (const w of world.wisps) {
    const d = dist(S.player, w);
    if (w.flee > 0) { w.flee -= dt; w.x += (w.x - S.player.x) / (d || 1) * 260 * dt; w.y += (w.y - S.player.y) / (d || 1) * 260 * dt; }
    else if (d < 300) { w.x += (S.player.x - w.x) / (d || 1) * 92 * dt; w.y += (S.player.y - w.y) / (d || 1) * 92 * dt; }
    else { w.x += Math.cos(S.t + w.phase) * 22 * dt; w.y += Math.sin(S.t * 0.8 + w.phase) * 22 * dt; }
    if (d < 46 && S.hurtCd <= 0 && S.vehicle === 'foot') {
      S.player.hp -= 9; S.hurtCd = 1.1; sfx.hurt();
      toast('👻 A mire-wisp chills you! Space — lantern pulse!', 2.4);
      if (S.player.hp <= 0) { S.player.hp = 55; S.player.x = 560; S.player.y = 1980; S.vehicle = 'foot'; toast('🌅 You wake at Ember Quay, lantern still lit. The vale believes in you.'); refreshTarget(); }
    }
  }
  S.prompt = null;
  for (const b of BEACONS) if (!S.lit.has(b.id) && dist(S.player, b) < 120) S.prompt = `E — Light the ${b.name} (${b.shards} ◆)`;
  if (!S.prompt) for (const n of npcs) if (dist(S.player, n) < 86) { S.prompt = `E — Talk to ${n.name}`; break; }
  if (!S.prompt && S.vehicle === 'foot' && DOCKS.some(d => dist(S.player, d) < 190)) S.prompt = 'F — Board the wind-skiff ⛵';
  if (!S.prompt && S.vehicle === 'skiff') S.prompt = 'F — Come ashore';
}

function drawWorld() {
  const cam = camera();
  const stormFrac = S.stormLeft / S.stormTotal;
  const night = 1 - daylight(stormFrac);
  drawTerrain(ctx, cam, S.t);
  if (S.route && S.mode !== 'title') drawRouteRibbon(ctx, S.route, cam, S.t);
  if (S.waypoint) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(S.waypoint.x - cam.x, S.waypoint.y - cam.y, 14 + Math.sin(S.t * 5) * 3, 0, 7); ctx.stroke();
  }
  // Y-sorted entity pass: stalls, crates, lamps, buildings, trees, beacons, people.
  const ents = [];
  for (const s of world.stalls) ents.push([s.y, () => drawStall(ctx, s, cam)]);
  for (const c of world.crates) ents.push([c.y, () => {
    const x = c.x - cam.x, y = c.y - cam.y;
    if (x < -40 || x > 1320 || y < -40 || y > 520) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(c.a);
    ctx.fillStyle = '#a87c4a'; ctx.fillRect(-c.s / 2, -c.s / 2, c.s, c.s);
    ctx.strokeStyle = '#6e4c28'; ctx.lineWidth = 2; ctx.strokeRect(-c.s / 2, -c.s / 2, c.s, c.s);
    ctx.beginPath(); ctx.moveTo(-c.s / 2, -c.s / 2); ctx.lineTo(c.s / 2, c.s / 2); ctx.stroke(); ctx.restore();
  }]);
  for (const r of world.rocks) ents.push([r.y, () => {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -70 || x > 1350 || y < -60 || y > 540) return;
    ctx.fillStyle = '#8a97a3';
    ctx.beginPath(); ctx.moveTo(x - r.s, y); ctx.lineTo(x - r.s * 0.4, y - r.s * 0.9); ctx.lineTo(x + r.s * 0.5, y - r.s * 0.7); ctx.lineTo(x + r.s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(x - r.s * 0.4, y - r.s * 0.9); ctx.lineTo(x + r.s * 0.5, y - r.s * 0.7); ctx.lineTo(x, y - r.s * 0.25); ctx.closePath(); ctx.fill();
  }]);
  for (const l of world.lamps) ents.push([l.y, () => drawLamp(ctx, l, cam, night)]);
  for (const b of world.buildings) ents.push([b.y + b.h / 2, () => drawBuilding(ctx, b, cam, S.t, night)]);
  for (const tr of world.trees) ents.push([tr.y, () => drawTree(ctx, tr, cam, S.t)]);
  for (const b of BEACONS) ents.push([b.y + 10, () => drawBeacon(ctx, b, cam, S.lit.has(b.id), S.t, night, S.target && S.target.id === b.id)]);
  for (const s of world.shards) if (!s.taken) ents.push([s.y, () => drawShard(ctx, s, cam, S.t)]);
  for (const n of npcs) ents.push([n.y, () => {
    drawPerson(ctx, n.x - cam.x, n.y - cam.y, { cloak: n.c, hat: n.c, hatKind: n.hat, walk: n.walk, facing: Math.cos(S.t * 0.22 + n.phase) > 0 ? 1 : -1, t: S.t });
    // Nameplate queued for the label pass only when it sits fully in the
    // open world area: an NPC at the frame edge or under a HUD panel
    // (vitals, compass, minimap, tracker, toast, district, hotbar) keeps
    // its sprite but no half-cut name.
    ctx.font = 'bold 12px Georgia, serif';
    const w = ctx.measureText(n.name).width + 14;
    const px = n.x - cam.x, py = n.y - cam.y - 104;
    const hud = [[14, 12, 252, 74], [14, 96, 356, 58], [440, 12, 400, 46],
      [1012, 8, 254, 168], [946, 176, 320, 174], [340, 362, 600, 54],
      [14, 398, 330, 68], [392, 414, 496, 56]];
    const blocked = px - w / 2 < 6 || px + w / 2 > 1274 || py < 62 || py > 398 ||
      hud.some(([hx, hy, hw, hh]) => px + w / 2 > hx && px - w / 2 < hx + hw && py + 19 > hy && py < hy + hh);
    if (!blocked) npcLabels.push({ name: n.name, w, px, py });
  }]);
  for (const w of world.wisps) ents.push([w.y, () => drawWisp(ctx, w, cam, S.t)]);
  if (S.vehicle === 'skiff') ents.push([S.skiff.y + 20, () => drawSkiff(ctx, S.skiff.x - cam.x, S.skiff.y - cam.y, S.skiff.angle, S.t, true)]);
  else {
    ents.push([S.skiff.y + 20, () => drawSkiff(ctx, S.skiff.x - cam.x, S.skiff.y - cam.y, S.skiff.angle, S.t, false)]);
    ents.push([S.player.y, () => drawPerson(ctx, S.player.x - cam.x, S.player.y - cam.y, {
      cloak: HERO.cloak, hat: '#e0a33e', hatKind: 'cap', scarf: '#e0a33e',
      facing: S.player.facing, walk: S.player.walk, scale: 1.12, lantern: true, t: S.t,
    })]);
  }
  ents.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  for (const L of npcLabels) {
    ctx.fillStyle = 'rgba(20,32,44,0.82)'; ctx.beginPath(); ctx.roundRect(L.px - L.w / 2, L.py, L.w, 19, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#f4ead2'; ctx.fillText(L.name, L.px, L.py + 14);
  }
  npcLabels.length = 0;
  drawBeaconLabels(ctx); // landmark plates last: never occluded by entities or nameplates
  // Lantern pulse ring
  if (S.pulse > 0) {
    ctx.strokeStyle = `rgba(255,225,150,${S.pulse.toFixed(2)})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(S.player.x - cam.x, S.player.y - cam.y - 24, (1 - S.pulse) * 215 + 24, 0, 7); ctx.stroke();
  }
  drawBeaconBeams(ctx, cam, S.lit, S.t);
  drawSkyTint(ctx, stormFrac, S.t);
  // Birds by day
  if (night < 0.5) {
    ctx.strokeStyle = 'rgba(40,60,80,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = (i * 197 + S.t * 42) % 1400 - 60, y = 52 + (i % 3) * 30 + Math.sin(S.t * 2 + i) * 7;
      const flap = Math.sin(S.t * 9 + i * 2) * 6;
      ctx.beginPath(); ctx.moveTo(x - 11, y + flap); ctx.quadraticCurveTo(x, y - 5, x + 2, y);
      ctx.quadraticCurveTo(x + 6, y - 5, x + 15, y + flap); ctx.stroke();
    }
  }
}

function drawEnd(win) {
  ctx.fillStyle = win ? 'rgba(12,30,34,0.66)' : 'rgba(14,18,34,0.78)'; ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 340, 66, 600, 348, 18);
  text(ctx, win ? '🔥 THE VALE BURNS BRIGHT' : '⛈ THE STORM TAKES THE VALE', 640, 130, 34, GOLD, 'center', true);
  text(ctx, win ? 'Five beacons answer each other across the water.' : `${S.lit.size} of 5 beacons held their districts.`, 640, 166, 17, INK, 'center');
  text(ctx, win ? 'Ships turn home. Mossmarket dances. Wren sleeps at last.' : 'The dark districts wait for the next courier.', 640, 190, 17, INK, 'center');
  const e = S.ended || scoreRun(S);
  text(ctx, `SCORE  ${e.score.toLocaleString('en-US')}`, 640, 248, 30, '#fff', 'center', true);
  text(ctx, `RANK  ${e.rank}`, 640, 286, 21, GOLD, 'center', true);
  text(ctx, `Beacons ${S.lit.size}/5 · Shards gathered ${S.shardsCollected} · Wisps scattered ${S.wispsScattered} · Storm margin ${Math.floor(S.stormLeft / 60)}:${String(Math.floor(S.stormLeft % 60)).padStart(2, '0')}`, 640, 326, 15, INK, 'center');
  text(ctx, 'Press R to cross the vale again', 640, 374, 16, 'rgba(244,234,210,0.85)', 'center');
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
  if (!S.shot) update(dt);
  drawWorld();
  if (S.mode === 'title') drawTitle(ctx, S);
  else if (S.mode === 'map') { drawHud(ctx, S); drawWorldMap(ctx, S); }
  else if (S.mode === 'journal') { drawHud(ctx, S); drawJournal(ctx, S); }
  else if (S.mode === 'dialogue') { drawHud(ctx, S); if (S.dlg) drawDialogue(ctx, S.dlg); }
  else if (S.mode === 'win') { drawHud(ctx, S); drawEnd(true); }
  else if (S.mode === 'lose') { drawHud(ctx, S); drawEnd(false); }
  else drawHud(ctx, S);
  requestAnimationFrame(frame);
}

// Screenshot scenes (?shot=cover|map|skiff|night): deterministic real renders of the
// game's own code, staged as a four-frame story — world, map, vehicle, reward.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  S.shot = shot; S.t = 12.5;
  if (shot === 'cover') {
    S.mode = 'play'; S.player.x = 1400; S.player.y = 1580; S.player.facing = 1; S.player.walk = 2.2;
    S.shards = 4; S.stormLeft = 642; toast('✦ Mossmarket ahead — the Clocktower Beacon waits', 9);
  } else if (shot === 'map') {
    S.mode = 'map'; S.player.x = 560; S.player.y = 1980; S.lit = new Set(['fen']); S.shards = 5; S.stormLeft = 588;
  } else if (shot === 'skiff') {
    S.mode = 'play'; S.vehicle = 'skiff'; S.player.x = 2620; S.player.y = 2180; S.skiff.x = 2620; S.skiff.y = 2180; S.skiff.angle = 0.12;
    S.lit = new Set(['fen', 'market']); S.shards = 6; S.stormLeft = 501;
    toast('⛵ Sailing the canal to Saltwind Light', 9);
  } else if (shot === 'night') {
    S.mode = 'play'; S.player.x = 2950; S.player.y = 1800; S.player.facing = 1; S.player.walk = 1.1;
    S.lit = new Set(['fen', 'market', 'cinder', 'observ']); S.shards = 3; S.stormLeft = 96;
    toast('🔥 Four beacons burn — one light remains', 9);
  }
  let bd = 1e9;
  for (const d of DISTRICTS) { const dd = dist(S.player, d); if (dd < bd) { bd = dd; S.district = d; } }
  refreshTarget();
  // Keep toast/prompt frozen for the capture.
  if (S.toast) S.toast.ttl = 9;
}
requestAnimationFrame(frame);
