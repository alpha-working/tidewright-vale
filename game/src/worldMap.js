// worldMap.js — the vale itself: six districts, one canal, five tide-beacons.
// Tidewright Vale is a hand-placed world (not a random field): every district has its
// own roof colour, ground tint, landmark silhouette and reason to travel there, and
// the road + canal network is the route the quest, minimap and compass all read from.
export const WORLD = { w: 3600, h: 2600, name: 'Tidewright Vale' };
export const VIEW = { w: 1280, h: 480 };

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;

// Six districts. `beacon` districts hold one of the five tide-beacons; Ember Quay is home.
export const DISTRICTS = [
  { id: 'quay',    name: 'Ember Quay',       x: 540,  y: 1960, r: 430, roof: '#b5502e', roof2: '#8f3c22', wall: '#f2ddba', ground: '#7fa653', icon: 'anchor',  tag: 'Home port · skiff dock' },
  { id: 'fen',     name: 'Glassreed Fen',    x: 760,  y: 720,  r: 470, roof: '#3f7d6b', roof2: '#2e5f50', wall: '#e6ecd2', ground: '#6f9a5e', icon: 'reed',    tag: 'Beacon I · the drowned chapel' },
  { id: 'market',  name: 'Mossmarket',       x: 1560, y: 1820, r: 500, roof: '#7a4a8c', roof2: '#5d376e', wall: '#f4e3c8', ground: '#86a856', icon: 'stall',   tag: 'Beacon II · clocktower square' },
  { id: 'cinder',  name: 'Cinder Steps',     x: 2180, y: 880,  r: 480, roof: '#4a4e69', roof2: '#353951', wall: '#e8d9c4', ground: '#8a9a5b', icon: 'steps',   tag: 'Beacon III · terraced kilns' },
  { id: 'observ',  name: 'Auric Observatory',x: 2960, y: 620,  r: 460, roof: '#c9973f', roof2: '#a87c2c', wall: '#f7ecd2', ground: '#7d9c5f', icon: 'dome',    tag: 'Beacon IV · star dome' },
  { id: 'light',   name: 'Saltwind Light',   x: 3180, y: 1980, r: 470, roof: '#2e6f8e', roof2: '#21546d', wall: '#eef3ea', ground: '#93a95e', icon: 'tower',   tag: 'Beacon V · the great lighthouse' },
];
export const districtById = id => DISTRICTS.find(d => d.id === id);

// The five beacons: the one system the whole world answers to. Each needs tide-shards
// (found along routes and given by keepers) and each, once lit, throws a light-beam
// toward the next unlit beacon — the world itself draws your next route.
export const BEACONS = [
  { id: 'fen',    district: 'fen',    name: 'Fen Chapel Beacon',    x: 760,  y: 560,  shards: 1, hue: '#7fe3c0', keeper: 'Sister Pell' },
  { id: 'market', district: 'market', name: 'Clocktower Beacon',    x: 1560, y: 1660, shards: 2, hue: '#ffd166', keeper: 'Master Bram' },
  { id: 'cinder', district: 'cinder', name: 'Kiln Steps Beacon',    x: 2180, y: 720,  shards: 2, hue: '#ff9e6b', keeper: 'Kiln-mother Sava' },
  { id: 'observ', district: 'observ', name: 'Star Dome Beacon',     x: 2960, y: 470,  shards: 3, hue: '#b8a7ff', keeper: 'Astronomer Ilo' },
  { id: 'light',  district: 'light',  name: 'Saltwind Beacon',      x: 3180, y: 1820, shards: 3, hue: '#8fd8ff', keeper: 'Warden Marisol' },
];

// Roads: polylines a traveller can actually follow. The golden route ribbon is drawn
// along these segments (routeRibbon.js), never as a straight line through houses.
export const ROADS = [
  [{x:540,y:1960},{x:900,y:1900},{x:1200,y:1860},{x:1560,y:1820}],                       // quay -> market
  [{x:540,y:1960},{x:620,y:1500},{x:700,y:1100},{x:760,y:720}],                          // quay -> fen
  [{x:760,y:720},{x:1200,y:760},{x:1700,y:820},{x:2180,y:880}],                          // fen -> cinder
  [{x:1560,y:1820},{x:1750,y:1400},{x:1980,y:1100},{x:2180,y:880}],                      // market -> cinder
  [{x:2180,y:880},{x:2560,y:740},{x:2960,y:620}],                                        // cinder -> observatory
  [{x:1560,y:1820},{x:2100,y:1900},{x:2620,y:1940},{x:3180,y:1980}],                     // market -> lighthouse
  [{x:2960,y:620},{x:3080,y:1200},{x:3180,y:1980}],                                      // observatory -> lighthouse
  [{x:760,y:720},{x:1100,y:1250},{x:1560,y:1820}],                                       // fen -> market (causeway)
];
// The canal: the skiff's road. Board at any dock, sail the whole vale.
export const CANAL = [
  {x:420,y:2320},{x:700,y:2140},{x:1150,y:2080},{x:1560,y:2060},{x:2050,y:2140},
  {x:2620,y:2180},{x:3180,y:2220},{x:3440,y:2050},
];
export const CANAL_NORTH = [
  {x:1150,y:2080},{x:1300,y:1600},{x:1450,y:1150},{x:1750,y:900},{x:2180,y:1020},{x:2560,y:900},{x:2960,y:800},
];
export const DOCKS = [
  { id:'quay', x:700, y:2140, name:'Ember Quay dock' }, { id:'market', x:1560, y:2060, name:'Mossmarket dock' },
  { id:'fen', x:1300, y:1600, name:'Causeway dock' },   { id:'cinder', x:2180, y:1020, name:'Kiln dock' },
  { id:'light', x:3180, y:2220, name:'Saltwind dock' },
];
export const BRIDGES = [
  { x: 1200, y: 1860, a: 0.1 }, { x: 1750, y: 1400, a: 1.2 }, { x: 2620, y: 1940, a: 0.05 }, { x: 1450, y: 1150, a: 1.35 },
];

function scatter(rng, cx, cy, r, n, minGap, avoid) {
  const out = [];
  for (let i = 0; i < n * 6 && out.length < n; i++) {
    const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r;
    const p = { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.82 };
    if (p.x < 90 || p.y < 90 || p.x > WORLD.w - 90 || p.y > WORLD.h - 90) continue;
    if (avoid && avoid(p)) continue;
    if (out.some(q => Math.hypot(q.x - p.x, q.y - p.y) < minGap)) continue;
    out.push(p);
  }
  return out;
}
export function distanceToPolyline(p, line) {
  let best = 1e9;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], dx = b.x - a.x, dy = b.y - a.y;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    best = Math.min(best, Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t)));
  }
  return best;
}
export const nearRoad = p => ROADS.some(r => distanceToPolyline(p, r) < 78);
export const nearWater = p => distanceToPolyline(p, CANAL) < 105 || distanceToPolyline(p, CANAL_NORTH) < 95;
export const onWater = p => distanceToPolyline(p, CANAL) < 62 || distanceToPolyline(p, CANAL_NORTH) < 54;

// Build the static population of the vale once, deterministically.
export function buildWorld() {
  const rng = seededRandom(20261224);
  const buildings = [], trees = [], lamps = [], stalls = [], rocks = [], flowers = [], crates = [];
  for (const d of DISTRICTS) {
    const spots = scatter(rng, d.x, d.y, d.r * 0.78, 26, 118, p => nearRoad(p) || nearWater(p) || dist(p, d) < 150);
    for (const p of spots) buildings.push({
      x: p.x, y: p.y, w: 74 + rng() * 54, h: 58 + rng() * 40, district: d.id,
      roof: rng() < 0.5 ? d.roof : d.roof2, wall: d.wall, seed: rng(),
      chimney: rng() < 0.55, awning: rng() < 0.4,
    });
    for (const p of scatter(rng, d.x, d.y, d.r, 16, 70, p => nearRoad(p) || nearWater(p)))
      trees.push({ x: p.x, y: p.y, s: 0.8 + rng() * 0.7, hue: rng(), pine: d.id === 'cinder' || d.id === 'observ' });
    if (d.id === 'market' || d.id === 'quay')
      for (const p of scatter(rng, d.x, d.y, 240, 9, 92, p => nearWater(p)))
        stalls.push({ x: p.x, y: p.y, c: ['#c94f4f','#e0a33e','#4f8fc9','#6aa84f','#8c5aa8'][Math.floor(rng()*5)], seed: rng() });
    for (const p of scatter(rng, d.x, d.y, d.r * 0.9, 10, 60, p => nearWater(p)))
      crates.push({ x: p.x, y: p.y, s: 14 + rng() * 12, a: rng() * 0.8 - 0.4 });
  }
  // Wilds between districts: forest belts, rock outcrops, flower meadows.
  for (const p of scatter(rng, 1800, 1300, 1650, 300, 86, p => nearRoad(p) || nearWater(p) || DISTRICTS.some(d => dist(p, d) < d.r * 0.62)))
    trees.push({ x: p.x, y: p.y, s: 0.75 + rng() * 0.85, hue: rng(), pine: p.y < 1000 && rng() < 0.6 });
  for (const p of scatter(rng, 1800, 1300, 1600, 90, 120, p => nearRoad(p) || nearWater(p)))
    rocks.push({ x: p.x, y: p.y, s: 16 + rng() * 30, seed: rng() });
  for (const p of scatter(rng, 1800, 1300, 1650, 260, 54, p => nearWater(p)))
    flowers.push({ x: p.x, y: p.y, c: ['#ffd166','#ff8fab','#c3a6ff','#ffffff','#ff9e6b'][Math.floor(rng()*5)], seed: rng() });
  // Lantern posts line every road — at dusk the route itself glows.
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const a = road[i], b = road[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.floor(len / 230);
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1), side = k % 2 ? 1 : -1;
      const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
      lamps.push({ x: a.x + (b.x - a.x) * t + nx * 52 * side, y: a.y + (b.y - a.y) * t + ny * 52 * side });
    }
  }
  // Tide-shards: the collectible that powers beacons, placed ON routes so travelling pays.
  const shards = [];
  const shardSpots = [
    [900,1900],[1200,1860],[620,1500],[700,1100],[1200,760],[1700,820],[1750,1400],[1980,1100],
    [2560,740],[2100,1900],[2620,1940],[3080,1200],[1100,1250],[1150,2080],[2050,2140],[1450,1150],
    [760,900],[1560,1980],[2180,1060],[2960,820],[3180,2140],[540,1760],
  ];
  shardSpots.forEach(([x, y], i) => shards.push({ id: i, x: x + (rng() - 0.5) * 60, y: y + (rng() - 0.5) * 60, taken: false }));
  // Mire-wisps haunt the fen and the canal banks; lantern pulse drives them off.
  const wisps = [];
  for (let i = 0; i < 16; i++) {
    const home = i < 6 ? { x: 760, y: 720 } : i < 11 ? { x: 1450, y: 1250 } : { x: 2620, y: 1500 };
    wisps.push({ x: home.x + (rng() - 0.5) * 700, y: home.y + (rng() - 0.5) * 520, hx: home.x, hy: home.y, phase: rng() * 9, hp: 2, flee: 0 });
  }
  return { buildings, trees, lamps, stalls, rocks, flowers, crates, shards, wisps };
}

export function collide(world, p, r) {
  p.x = clamp(p.x, 60, WORLD.w - 60); p.y = clamp(p.y, 60, WORLD.h - 60);
  for (const b of world.buildings) {
    if (Math.abs(p.x - b.x) < b.w / 2 + r && Math.abs(p.y - b.y) < b.h / 2 + r * 0.7) {
      const dx = p.x - b.x, dy = p.y - b.y;
      if (Math.abs(dx) / b.w > Math.abs(dy) / b.h) p.x = b.x + Math.sign(dx || 1) * (b.w / 2 + r);
      else p.y = b.y + Math.sign(dy || 1) * (b.h / 2 + r * 0.7);
    }
  }
  for (const b of BEACONS) {
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < 46 + r && d > 0.01) { p.x = b.x + (p.x - b.x) / d * (46 + r); p.y = b.y + (p.y - b.y) / d * (46 + r); }
  }
}
