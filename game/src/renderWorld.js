// renderWorld.js — painterly procedural art. The static vale (terrain, roads, canal,
// plazas) is pre-rendered once to an offscreen canvas and blitted per frame with
// viewport culling; buildings, trees and landmarks are y-sorted so the character
// walks behind roofs and in front of fences like a proper top-down world.
import { WORLD, DISTRICTS, BEACONS, ROADS, CANAL, CANAL_NORTH, BRIDGES, seededRandom, clamp } from './worldMap.js';

let staticLayer = null;
export function buildStaticLayer(world) {
  const c = document.createElement('canvas'); c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d'), rng = seededRandom(777);
  // Base meadow with large soft tonal patches (never a flat green rectangle).
  const base = g.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  base.addColorStop(0, '#7cab58'); base.addColorStop(0.5, '#86b25e'); base.addColorStop(1, '#749c52');
  g.fillStyle = base; g.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 420; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h, r = 60 + rng() * 220;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    const tone = rng() < 0.5 ? 'rgba(255,240,170,0.10)' : 'rgba(40,90,40,0.12)';
    rg.addColorStop(0, tone); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  // District ground tints + plaza discs.
  for (const d of DISTRICTS) {
    const rg = g.createRadialGradient(d.x, d.y, 40, d.x, d.y, d.r);
    rg.addColorStop(0, d.ground + 'dd'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
    g.fillStyle = '#d9c49a'; g.beginPath(); g.ellipse(d.x, d.y + 30, 190, 128, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(150,120,75,0.55)'; g.lineWidth = 3;
    for (let r = 46; r < 190; r += 36) { g.beginPath(); g.ellipse(d.x, d.y + 30, r, r * 0.67, 0, 0, 7); g.stroke(); }
    // Plaza centrepiece: fountain ring (market/quay) or standing stones.
    g.fillStyle = '#9db8c4'; g.beginPath(); g.ellipse(d.x, d.y + 30, 44, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#cfe8f2'; g.beginPath(); g.ellipse(d.x, d.y + 26, 34, 22, 0, 0, 7); g.fill();
    g.fillStyle = '#8a97a3'; g.fillRect(d.x - 5, d.y - 6, 10, 30);
  }
  // Hills shading in the north-east, fen pools in the north-west.
  for (let i = 0; i < 60; i++) {
    const x = 1900 + rng() * 1600, y = 120 + rng() * 900;
    g.fillStyle = 'rgba(90,100,70,0.20)';
    g.beginPath(); g.ellipse(x, y, 90 + rng() * 130, 34 + rng() * 40, rng() * 0.6 - 0.3, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) {
    const x = 180 + rng() * 1100, y = 180 + rng() * 1050;
    g.fillStyle = 'rgba(110,180,175,0.5)';
    g.beginPath(); g.ellipse(x, y, 40 + rng() * 90, 18 + rng() * 34, rng(), 0, 7); g.fill();
  }
  // Canal: dark bed, teal water, pale banks. Drawn wide so the skiff reads as a vehicle on a road of water.
  const strokeLine = (line, w, style) => {
    g.beginPath(); line.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
    g.strokeStyle = style; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  };
  for (const line of [CANAL, CANAL_NORTH]) {
    strokeLine(line, 168, '#cbb98d'); strokeLine(line, 146, '#2e7d8c'); strokeLine(line, 122, '#3d97a8');
    strokeLine(line, 60, 'rgba(140,220,225,0.35)');
  }
  // Roads: packed earth with cobble speckle and pale edges.
  for (const road of ROADS) {
    strokeLine(road, 92, '#b89a6d'); strokeLine(road, 76, '#d9c49a'); strokeLine(road, 58, '#e3d0a8');
  }
  g.fillStyle = 'rgba(150,120,75,0.5)';
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const a = road[i], b = road[i + 1], n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 26);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      g.beginPath(); g.ellipse(a.x + (b.x - a.x) * t + (rng() - 0.5) * 52, a.y + (b.y - a.y) * t + (rng() - 0.5) * 52, 7 + rng() * 7, 5 + rng() * 5, rng() * 3, 0, 7); g.fill();
    }
  }
  // Bridges over the canal: planks + rails.
  for (const br of BRIDGES) {
    g.save(); g.translate(br.x, br.y); g.rotate(br.a);
    g.fillStyle = '#8a6238'; g.fillRect(-95, -34, 190, 68);
    g.fillStyle = '#a87c4a';
    for (let x = -95; x < 95; x += 19) g.fillRect(x, -34, 15, 68);
    g.fillStyle = '#6e4c28'; g.fillRect(-95, -42, 190, 9); g.fillRect(-95, 33, 190, 9);
    g.restore();
  }
  // Flower meadows + grass tufts baked in.
  for (const f of world.flowers) {
    g.fillStyle = f.c;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(f.x + (rng() - 0.5) * 30, f.y + (rng() - 0.5) * 20, 3.2, 0, 7); g.fill(); }
  }
  g.strokeStyle = 'rgba(60,110,50,0.55)'; g.lineWidth = 2;
  for (let i = 0; i < 2600; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 8, y - 7 - rng() * 8); g.stroke();
  }
  // World edge: misty treeline frame so the vale feels bounded, not clipped.
  const edge = g.createLinearGradient(0, 0, 0, WORLD.h);
  g.strokeStyle = 'rgba(30,60,40,0.9)'; g.lineWidth = 90; g.strokeRect(0, 0, WORLD.w, WORLD.h);
  staticLayer = c;
  return c;
}

export function drawTerrain(ctx, cam, t) {
  if (!staticLayer) return;
  ctx.drawImage(staticLayer, cam.x, cam.y, 1280, 480, 0, 0, 1280, 480);
  // Animated water sparkle + drifting cloud shadows (cheap, alive).
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const rng = seededRandom(42);
  for (let i = 0; i < 90; i++) {
    const line = i % 2 ? CANAL : CANAL_NORTH;
    const seg = Math.floor(rng() * (line.length - 1)), tt = (rng() + t * 0.02) % 1;
    const x = line[seg].x + (line[seg + 1].x - line[seg].x) * tt - cam.x;
    const y = line[seg].y + (line[seg + 1].y - line[seg].y) * tt - cam.y + Math.sin(t * 2 + i) * 8;
    if (x > -40 && x < 1320 && y > -20 && y < 500) ctx.fillRect(x, y, 16 + (i % 5) * 5, 2.4);
  }
  for (let i = 0; i < 5; i++) {
    const x = ((i * 613 + t * 17) % 1700) - 220, y = 40 + i * 96 + Math.sin(t * 0.3 + i) * 14;
    const rg = ctx.createRadialGradient(x, y, 10, x, y, 230);
    rg.addColorStop(0, 'rgba(30,50,70,0.13)'); rg.addColorStop(1, 'rgba(30,50,70,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(x, y, 240, 90, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,45,30,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
export function drawBuilding(ctx, b, cam, t, night) {
  const x = b.x - cam.x, y = b.y - cam.y;
  if (x < -160 || x > 1440 || y < -180 || y > 620) return;
  shadow(ctx, x + 10, y + b.h / 2 + 8, b.w * 0.58, 16);
  ctx.fillStyle = b.wall; ctx.fillRect(x - b.w / 2, y - b.h / 2, b.w, b.h);
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(x - b.w / 2, y + b.h / 2 - 12, b.w, 12);
  // Roof: two-tone gable with ridge + shingle lines.
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(x - b.w / 2 - 9, y - b.h / 2 + 6); ctx.lineTo(x, y - b.h / 2 - 34); ctx.lineTo(x + b.w / 2 + 9, y - b.h / 2 + 6);
  ctx.lineTo(x + b.w / 2, y - b.h / 2 + 18); ctx.lineTo(x - b.w / 2, y - b.h / 2 + 18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - b.w / 2 + i * 4, y - b.h / 2 + 18 - i * 7); ctx.lineTo(x + b.w / 2 - i * 4, y - b.h / 2 + 18 - i * 7); ctx.stroke();
  }
  if (b.chimney) {
    ctx.fillStyle = '#9a8a7a'; ctx.fillRect(x + b.w * 0.22, y - b.h / 2 - 30, 13, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + b.w * 0.22 + 7 + Math.sin(t + i + b.seed * 9) * 4, y - b.h / 2 - 38 - i * 13, 6 + i * 3, 0, 7); ctx.fill(); }
  }
  // Door + windows (lit at night — the vale glows back).
  ctx.fillStyle = '#6e4c28'; ctx.fillRect(x - 9, y + b.h / 2 - 30, 18, 30);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 5, y + b.h / 2 - 15, 2.4, 0, 7); ctx.fill();
  for (const sx of [-0.3, 0.3]) {
    ctx.fillStyle = night > 0.35 ? '#ffd98a' : '#bfe0ea';
    ctx.fillRect(x + sx * b.w - 8, y - 6, 16, 18);
    ctx.strokeStyle = '#6e4c28'; ctx.lineWidth = 2; ctx.strokeRect(x + sx * b.w - 8, y - 6, 16, 18);
    ctx.beginPath(); ctx.moveTo(x + sx * b.w, y - 6); ctx.lineTo(x + sx * b.w, y + 12); ctx.stroke();
  }
  if (b.awning) {
    ctx.fillStyle = b.roof;
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f4ead2' : b.roof; ctx.fillRect(x - b.w / 2 + i * b.w / 5, y + b.h / 2 - 38, b.w / 5, 12); }
  }
}
export function drawTree(ctx, tr, cam, t) {
  const x = tr.x - cam.x, y = tr.y - cam.y;
  if (x < -90 || x > 1370 || y < -120 || y > 580) return;
  const s = tr.s, sway = Math.sin(t * 1.1 + tr.x * 0.01) * 2.2;
  shadow(ctx, x + 8, y + 6, 30 * s, 10 * s);
  ctx.fillStyle = '#6e4c28'; ctx.fillRect(x - 4 * s, y - 16 * s, 8 * s, 20 * s);
  if (tr.pine) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#2e5f46', '#35704f', '#3f8259'][i];
      const w = (46 - i * 11) * s, yy = y - 14 * s - i * 24 * s;
      ctx.beginPath(); ctx.moveTo(x - w / 2 + sway, yy); ctx.lineTo(x + sway, yy - 34 * s); ctx.lineTo(x + w / 2 + sway, yy); ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ['#3f7d3a', '#4c8f42', '#5da34e', '#6fb45a'];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + tr.hue * 3;
      ctx.fillStyle = greens[i % 4];
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20 * s + sway, y - 34 * s + Math.sin(a) * 13 * s, (19 + (i % 3) * 5) * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,170,0.35)';
    ctx.beginPath(); ctx.arc(x - 12 * s + sway, y - 48 * s, 13 * s, 0, 7); ctx.fill();
    if (tr.hue > 0.72) { ctx.fillStyle = '#e4572e'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 2.4) * 24 * s, y - 32 * s + Math.sin(i * 2.4) * 14 * s, 3.4, 0, 7); ctx.fill(); } }
  }
}
export function drawStall(ctx, st, cam) {
  const x = st.x - cam.x, y = st.y - cam.y;
  if (x < -90 || x > 1370 || y < -90 || y > 570) return;
  shadow(ctx, x + 6, y + 22, 44, 12);
  ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 38, y - 2, 76, 26);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f4ead2' : st.c; ctx.fillRect(x - 44 + i * 15, y - 34, 15, 20); }
  ctx.fillStyle = '#6e4c28'; ctx.fillRect(x - 42, y - 16, 5, 40); ctx.fillRect(x + 37, y - 16, 5, 40);
  const goods = ['#e4572e', '#ffd166', '#6aa84f', '#c94f8c'];
  for (let i = 0; i < 8; i++) { ctx.fillStyle = goods[i % 4]; ctx.beginPath(); ctx.arc(x - 30 + i * 9, y + 8 + (i % 2) * 7, 5, 0, 7); ctx.fill(); }
}
export function drawLamp(ctx, l, cam, night) {
  const x = l.x - cam.x, y = l.y - cam.y;
  if (x < -60 || x > 1340 || y < -80 || y > 560) return;
  ctx.fillStyle = '#3d3428'; ctx.fillRect(x - 2.5, y - 34, 5, 36);
  const glow = 0.35 + night * 0.65;
  const rg = ctx.createRadialGradient(x, y - 40, 2, x, y - 40, 44);
  rg.addColorStop(0, `rgba(255,214,120,${0.75 * glow})`); rg.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 40, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 6, y - 48, 12, 15);
  ctx.strokeStyle = '#3d3428'; ctx.lineWidth = 2; ctx.strokeRect(x - 6, y - 48, 12, 15);
  ctx.fillStyle = '#3d3428'; ctx.beginPath(); ctx.moveTo(x - 9, y - 48); ctx.lineTo(x, y - 57); ctx.lineTo(x + 9, y - 48); ctx.closePath(); ctx.fill();
}

// Landmarks: each beacon tower has a distinct silhouette — chapel, clocktower,
// kiln chimney, star dome, lighthouse — so screenshots read without captions.
export function drawBeacon(ctx, b, cam, lit, t, night, isTarget) {
  const x = b.x - cam.x, y = b.y - cam.y;
  if (x < -220 || x > 1500 || y < -320 || y > 700) return;
  shadow(ctx, x + 16, y + 14, 74, 20);
  // Stone terrace
  ctx.fillStyle = '#b8a888'; ctx.beginPath(); ctx.ellipse(x, y + 8, 86, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#cbb98d'; ctx.beginPath(); ctx.ellipse(x, y + 2, 70, 27, 0, 0, 7); ctx.fill();
  const stone = '#e9dfc9', trim = b.hue;
  if (b.id === 'fen') { // drowned chapel
    ctx.fillStyle = stone; ctx.fillRect(x - 34, y - 118, 68, 118);
    ctx.fillStyle = '#3f7d6b'; ctx.beginPath(); ctx.moveTo(x - 44, y - 112); ctx.lineTo(x, y - 168); ctx.lineTo(x + 44, y - 112); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e5f50'; ctx.fillRect(x - 4, y - 196, 8, 34); ctx.fillRect(x - 14, y - 186, 28, 7);
    ctx.fillStyle = lit ? '#ffe9a8' : '#9db8c4';
    ctx.beginPath(); ctx.arc(x, y - 78, 17, Math.PI, 0); ctx.fillRect(x - 17, y - 78, 34, 42); ctx.fill();
  } else if (b.id === 'market') { // clocktower
    ctx.fillStyle = stone; ctx.fillRect(x - 30, y - 140, 60, 140);
    ctx.fillStyle = '#7a4a8c'; ctx.beginPath(); ctx.moveTo(x - 40, y - 134); ctx.lineTo(x, y - 182); ctx.lineTo(x + 40, y - 134); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e0'; ctx.beginPath(); ctx.arc(x, y - 104, 23, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d376e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 104); ctx.lineTo(x + Math.sin(t * 0.2) * 13, y - 104 - Math.cos(t * 0.2) * 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 104); ctx.lineTo(x + 15, y - 96); ctx.stroke();
  } else if (b.id === 'cinder') { // kiln chimney on terraces
    for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#a87c5a', '#b98a64', '#c99a72'][i]; ctx.fillRect(x - 62 + i * 12, y - 26 - i * 26, 124 - i * 24, 28); }
    ctx.fillStyle = '#8a5a3c'; ctx.fillRect(x - 20, y - 178, 40, 110);
    ctx.fillStyle = '#6e4530'; ctx.fillRect(x - 26, y - 188, 52, 16);
    ctx.fillStyle = lit ? '#ffb37a' : '#5a4636'; ctx.fillRect(x - 12, y - 96, 24, 34);
  } else if (b.id === 'observ') { // star dome
    ctx.fillStyle = stone; ctx.fillRect(x - 46, y - 92, 92, 92);
    ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(x, y - 92, 52, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(120,85,20,0.6)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x + i * 18, y - 92, 52 - Math.abs(i) * 9, Math.PI, 0); ctx.stroke(); }
    ctx.save(); ctx.translate(x + 26, y - 128); ctx.rotate(-0.6);
    ctx.fillStyle = '#4a4e69'; ctx.fillRect(-6, -52, 12, 58); ctx.fillStyle = '#ffd166'; ctx.fillRect(-8, -58, 16, 10); ctx.restore();
  } else { // Saltwind lighthouse: striped, tallest thing in the vale
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#e4572e' : '#fdf6e0'; const w = 62 - i * 5; ctx.fillRect(x - w / 2, y - 26 - i * 23, w, 23); }
    ctx.fillStyle = '#2e3d4d'; ctx.fillRect(x - 24, y - 178, 48, 14);
    ctx.fillStyle = '#2e3d4d'; ctx.beginPath(); ctx.moveTo(x - 26, y - 178); ctx.lineTo(x, y - 206); ctx.lineTo(x + 26, y - 178); ctx.closePath(); ctx.fill();
  }
  // The beacon flame itself: brazier at the top, beam when lit.
  const fy = b.id === 'light' ? y - 168 : b.id === 'market' ? y - 190 : b.id === 'fen' ? y - 176 : b.id === 'cinder' ? y - 198 : y - 158;
  ctx.fillStyle = '#3d3428'; ctx.fillRect(x - 13, fy + 8, 26, 9);
  if (lit) {
    const fl = 1 + Math.sin(t * 7 + x) * 0.14;
    const rg = ctx.createRadialGradient(x, fy, 2, x, fy, 120);
    rg.addColorStop(0, 'rgba(255,240,190,0.95)'); rg.addColorStop(0.25, trim + 'aa'); rg.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, fy, 120, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.moveTo(x - 11 * fl, fy + 9); ctx.quadraticCurveTo(x, fy - 34 * fl, x + 11 * fl, fy + 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.moveTo(x - 6, fy + 9); ctx.quadraticCurveTo(x, fy - 18 * fl, x + 6, fy + 9); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(120,130,140,0.8)';
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.8) * 5, fy - 12, 8, 0, 7); ctx.fill();
    if (isTarget) {
      // Keep the marker clear of the compass strip / minimap panels that
      // are drawn over the world: clamp into the open band of the screen.
      const mx = clamp(x, 92, 928), my = Math.max(fy - 34 + Math.sin(t * 3) * 4, 78);
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      const mw = ctx.measureText('▼ RELIGHT').width + 18;
      ctx.fillStyle = 'rgba(20,32,44,0.72)';
      ctx.beginPath(); ctx.roundRect(mx - mw / 2, my - 17, mw, 23, 7); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillText('▼ RELIGHT', mx, my);
    }
  }
  // Name plate under every landmark, clamped on-screen and above the
  // toast/hotbar band. Queued for the label pass (drawBeaconLabels) so
  // stalls/NPCs drawn later in the y-sort can never eat its first letters.
  ctx.font = 'bold 14px Georgia, serif';
  const label = b.name.toUpperCase();
  const w = ctx.measureText(label).width + 22;
  const px = clamp(x, w / 2 + 8, 1280 - w / 2 - 8);
  const py = clamp(y + 26, 64, 338);
  // A plate that would slide under a HUD panel is skipped entirely:
  // half a landmark name peeking from behind the minimap reads as a bug.
  const hud = [[14, 12, 252, 74], [14, 96, 356, 58], [440, 12, 400, 46],
    [1012, 8, 254, 168], [946, 176, 320, 174]];
  const blocked = hud.some(([hx, hy, hw, hh]) =>
    px + w / 2 > hx && px - w / 2 < hx + hw && py + 24 > hy && py < hy + hh);
  if (!blocked) beaconLabels.push({ label, w, px, py, lit, trim });
}
const beaconLabels = [];
export function drawBeaconLabels(ctx) {
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  for (const L of beaconLabels) {
    ctx.fillStyle = 'rgba(20,32,44,0.88)';
    ctx.beginPath(); ctx.roundRect(L.px - L.w / 2, L.py, L.w, 24, 7); ctx.fill();
    ctx.strokeStyle = L.lit ? L.trim : 'rgba(255,209,102,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = L.lit ? '#ffe9a8' : '#f4ead2'; ctx.fillText(L.label, L.px, L.py + 16);
  }
  beaconLabels.length = 0;
}
export function drawBeaconBeams(ctx, cam, litSet, t) {
  // Lit beacons throw beams toward the next unlit one: the world draws the route.
  const lit = BEACONS.filter(b => litSet.has(b.id));
  const next = BEACONS.find(b => !litSet.has(b.id));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const b of lit) {
    const x = b.x - cam.x, y = b.y - cam.y - 190;
    const ang = next ? Math.atan2(next.y - 190 - (b.y - 190), next.x - b.x) : t * 0.25;
    const len = 1500, spread = 0.055;
    const grad = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    grad.addColorStop(0, 'rgba(255,238,180,0.34)'); grad.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len);
    ctx.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export { clamp };
