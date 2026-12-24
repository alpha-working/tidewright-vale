// routeRibbon.js — the golden route: a real path along roads and canal, recomputed
// whenever the target beacon changes. Navigation is layered on purpose: landmark
// silhouettes first, the ribbon second, compass/minimap/map as recovery tools.
import { ROADS, CANAL, CANAL_NORTH, clamp } from './worldMap.js';

// Waypoint graph built from every road/canal vertex, edges between neighbours.
function buildGraph() {
  const nodes = [], key = p => Math.round(p.x) + ',' + Math.round(p.y), index = new Map();
  const add = p => {
    const k = key(p);
    if (!index.has(k)) { index.set(k, nodes.length); nodes.push({ x: p.x, y: p.y, edges: [] }); }
    return index.get(k);
  };
  for (const line of [...ROADS, CANAL, CANAL_NORTH]) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = add(line[i]), b = add(line[i + 1]);
      const w = Math.hypot(line[i].x - line[i + 1].x, line[i].y - line[i + 1].y);
      nodes[a].edges.push([b, w]); nodes[b].edges.push([a, w]);
    }
  }
  // Stitch near vertices (road ends meet canal docks, causeways meet squares).
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
    if (d < 420 && !nodes[i].edges.some(([e]) => e === j)) {
      nodes[i].edges.push([j, d]); nodes[j].edges.push([i, d]);
    }
  }
  return nodes;
}
const GRAPH = buildGraph();
function nearestNode(p) {
  let best = 0, bd = 1e18;
  GRAPH.forEach((n, i) => { const d = (n.x - p.x) ** 2 + (n.y - p.y) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
// Dijkstra over the waypoint graph; returns world-space polyline player -> target.
export function computeRoute(from, to) {
  const start = nearestNode(from), goal = nearestNode(to);
  const distA = new Array(GRAPH.length).fill(Infinity), prev = new Array(GRAPH.length).fill(-1);
  distA[start] = 0;
  const open = new Set([start]);
  while (open.size) {
    let u = -1, bd = Infinity;
    for (const i of open) if (distA[i] < bd) { bd = distA[i]; u = i; }
    open.delete(u);
    if (u === goal) break;
    for (const [v, w] of GRAPH[u].edges) {
      if (distA[u] + w < distA[v]) { distA[v] = distA[u] + w; prev[v] = u; open.add(v); }
    }
  }
  const path = [];
  for (let u = goal; u !== -1; u = prev[u]) path.unshift({ x: GRAPH[u].x, y: GRAPH[u].y });
  return [{ x: from.x, y: from.y }, ...path, { x: to.x, y: to.y }];
}
export function routeLength(route) {
  let s = 0;
  for (let i = 0; i < route.length - 1; i++) s += Math.hypot(route[i + 1].x - route[i].x, route[i + 1].y - route[i].y);
  return s;
}
export function bearingLabel(from, to) {
  const a = Math.atan2(to.x - from.x, -(to.y - from.y));
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return names[Math.round(((a * 180 / Math.PI) + 360) % 360 / 45) % 8];
}

// Draw the ribbon: dashed gold with marching chevrons, visible at thumbnail size.
export function drawRouteRibbon(ctx, route, cam, t) {
  if (!route || route.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, style] of [[13, 'rgba(90,55,10,0.35)'], [8, 'rgba(255,209,102,0.92)']]) {
    ctx.beginPath();
    route.forEach((p, i) => i ? ctx.lineTo(p.x - cam.x, p.y - cam.y) : ctx.moveTo(p.x - cam.x, p.y - cam.y));
    ctx.strokeStyle = style; ctx.lineWidth = w; ctx.setLineDash([26, 20]);
    ctx.lineDashOffset = -t * 46; ctx.stroke();
  }
  ctx.setLineDash([]);
  // Destination pin: pulsing ring + diamond, readable from across the screen.
  const end = route[route.length - 1], ex = end.x - cam.x, ey = end.y - cam.y;
  const pulse = 26 + Math.sin(t * 3.2) * 6;
  ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ex, ey, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(ex, ey - 44); ctx.lineTo(ex + 13, ey - 26); ctx.lineTo(ex, ey - 10); ctx.lineTo(ex - 13, ey - 26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5410'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
export { clamp };
