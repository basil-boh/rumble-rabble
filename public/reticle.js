// Where a held ability will go. plan() works it out from the rules of the fight, so what you see is what it does (test/reticle.js fires
// every ability and compares); paint() draws it as an arrow, a fan, a row or a landing spot.
import { CLASSES, PREVIEW, DASH, DASH_CUTS, BLINK, DT, R, target } from './sim.js';
import { W, H, solid, collide } from './map.js';
const TAU = Math.PI * 2, INK = '#1d2a2b';

// How far a shot gets before a wall or the edge of the arena stops it. Shots touch a wall once their middle does, and move in steps of v * DT, so a fast one can clip past a corner.
export function reach(p, a, { len, v = 120, ghost }) {
  const c = Math.cos(a), s = Math.sin(a), step = v * DT; let d = 26;
  while (d < len) { d += step; const x = p.x + c * d, y = p.y + s * d; if (ghost ? x < 0 || y < 0 || x > W || y > H : solid(x, y)) { while (d > 26 && solid(p.x + c * d, p.y + s * d)) d -= 1; break; } }
  return Math.min(d, len);
}
const inside = (p, a, d) => ({ x: Math.max(20, Math.min(W - 20, p.x + Math.cos(a) * d)), y: Math.max(20, Math.min(H - 20, p.y + Math.sin(a) * d)) });
// A dash slides along walls, so it is walked through step by step.
function dash(p, a, [v, t]) { const o = { x: p.x, y: p.y }; for (let left = t; left > 0; left -= DT) { o.x += Math.cos(a) * v * DT; o.y += Math.sin(a) * v * DT; collide(o, R); } return o; }
function blink(p, a, d) { const o = inside(p, a, Math.min(BLINK, d)); for (let k = Math.hypot(o.x - p.x, o.y - p.y); k > 0 && solid(o.x, o.y); k -= 10) { o.x = p.x + Math.cos(a) * k; o.y = p.y + Math.sin(a) * k; } collide(o, R); return o; }

export function plan(s, me, n, at) {
  const p = s.f[me], a = at.a, v = PREVIEW[p.cls][n], pick = (far) => target(s, { ...p, in: { ...p.in, a, d: at.d } }, me, far);
  if (n === 3) {
    const far = { 7: 360, 15: 430 }[p.cls]; if (far) { const o = pick(far); if (o && o.e.k !== 'dragon' && o.e.k !== 'morrakh') return { k: 'target', far, o }; }
    if (p.cls === 16) { const to = inside(p, a, Math.min(320, at.d)); collide(to, R); return { k: 'spot', far: 320, r: 95, ...to }; }
    if (!DASH[p.cls]) return { k: 'spot', far: BLINK, r: R + 6, ...blink(p, a, at.d) };
    return { k: 'dash', w: DASH_CUTS.includes(p.cls) ? 84 : 34, ...dash(p, a, DASH[p.cls]) };
  }
  if (!v) return null;
  if (v.k === 'line') { const d = reach(p, a, v); return { k: 'line', a, d, w: v.w, r: v.r, floor: v.floor, from: v.from ?? 30, cut: d < v.len }; }
  if (v.k === 'rays') return { k: 'rays', w: v.w, rays: v.at.map((q) => ({ a: a + q, d: reach(p, a + q, v) })) };
  if (v.k === 'cone') { const rays = []; for (let i = 0; i <= 28; i++) { const q = a - v.a + v.a * 2 * i / 28; rays.push({ a: q, d: reach(p, q, v) }); } return { k: 'cone', rays }; }
  if (v.k === 'target') return { k: 'target', far: v.far, o: pick(v.far) };
  const to = inside(p, a, Math.min(v.far, at.d)); if (v.body) collide(to, v.body); return { k: 'spot', far: v.far, r: v.r, ...to };
}

// ---------- drawing ----------
const RISE = 30; // walls stand up from the floor and are painted after this, so a tip right behind one would be lost
const hidden = (x, y) => solid(x, y) || solid(x, y + RISE);
// Pulls a tip back until it shows, but never far.
function shown(x, y, a, d) { const c = Math.cos(a), s = Math.sin(a); let q = d; while (q > 34 && d - q < 56 && hidden(x + c * q, y + s * q)) q -= 2; return hidden(x + c * q, y + s * q) ? d : q; }
const two = (g, c, w) => { g.lineJoin = 'round'; g.strokeStyle = INK + 'b0'; g.lineWidth = w + 3.5; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };

// An arrow along the x axis: as wide as what it hits, its tip exactly where it ends, fading out towards the fighter.
function arrow(g, from, to, w, c, time) {
  const half = w / 2, wing = half + Math.min(Math.max(7, Math.min(16, w * 0.3)), (to - from) * 0.2), head = Math.min(wing * 1.15, (to - from) * 0.7), neck = to - head;
  const shape = () => { g.beginPath(); g.moveTo(from, -half); g.lineTo(neck, -half); g.lineTo(neck, -wing); g.lineTo(to, 0); g.lineTo(neck, wing); g.lineTo(neck, half); g.lineTo(from, half); };
  const fade = (color, low, high) => { const q = g.createLinearGradient(from, 0, Math.min(to, from + 170), 0); q.addColorStop(0, color + low); q.addColorStop(1, color + high); return q; };
  g.lineJoin = 'round'; g.lineCap = 'butt'; shape(); g.fillStyle = fade(c, '18', '70'); g.fill(); g.strokeStyle = fade(INK, '00', 'e0'); g.lineWidth = 8; g.stroke(); g.strokeStyle = fade(c, '30', 'ff'); g.lineWidth = 3.5; g.stroke();
  const gap = 74, b = Math.min(half * 0.6, 13); g.lineWidth = 3; g.strokeStyle = c; g.beginPath(); // small marks running towards the tip
  for (let x = from + 22 + (time * 90) % gap; x < neck - b - 6; x += gap) { g.moveTo(x - b * 0.7, -b); g.lineTo(x, 0); g.lineTo(x - b * 0.7, b); } g.globalAlpha = 0.75; g.stroke(); g.globalAlpha = 1;
}
function footing(g, x, y, r, c, time) { disc(g, x, y, r); g.fillStyle = c + '38'; g.fill(); two(g, c, 3); if (r > 60) { g.setLineDash([r * 0.3, r * 0.3]); g.lineDashOffset = -time * 20; disc(g, x, y, r * 0.8); g.strokeStyle = c + '80'; g.lineWidth = 2; g.stroke(); g.setLineDash([]); } g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fillStyle = c; g.fill(); }

export function paint(g, s, me, n, at, time) {
  const q = plan(s, me, n, at), p = s.f[me]; if (!q) return; const c = p.cd[n] > 0 ? '#aab5ba' : '#ffe27a', up = p.y - 20; // shots fly 20 above the floor. Grey: still cooling down
  g.save();
  if (q.k === 'line') {
    const y = q.floor ? p.y : up; if (q.r) { footing(g, p.x + Math.cos(q.a) * q.d, p.y + Math.sin(q.a) * q.d, q.r, c, time); }
    g.translate(p.x, y); g.rotate(q.a); arrow(g, Math.min(q.from, q.d - 14), q.cut ? shown(p.x, y, q.a, q.d) : q.d, q.w, c, time);
  } else if (q.k === 'rays') {
    for (const r of q.rays) { g.save(); g.translate(p.x, up); g.rotate(r.a); arrow(g, Math.min(84, r.d - 14), shown(p.x, up, r.a, r.d), q.w, c, time); g.restore(); }
  } else if (q.k === 'cone') {
    const edge = (k) => q.rays.forEach((r, i) => g[i || k ? 'lineTo' : 'moveTo'](p.x + Math.cos(r.a) * r.d, p.y + Math.sin(r.a) * r.d)), far = Math.max(...q.rays.map((r) => r.d));
    const f = g.createRadialGradient(p.x, p.y, 20, p.x, p.y, far); f.addColorStop(0, c + '10'); f.addColorStop(1, c + '58'); g.beginPath(); g.moveTo(p.x, p.y); edge(1); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = c + '70'; g.lineWidth = 2; g.stroke(); g.beginPath(); edge(0); two(g, c, 4);
  } else if (q.k === 'dash') {
    const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > 46) { g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(q.y - p.y, q.x - p.x)); arrow(g, 24, d - R - 2, q.w, c, time); g.restore(); } footing(g, q.x, q.y, R, c, time);
  } else {
    g.setLineDash([10, 9]); disc(g, p.x, p.y, q.far); g.strokeStyle = c + '90'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    if (q.k === 'spot') footing(g, q.x, q.y, q.r, c, time); else if (q.o) { disc(g, q.o.x, q.o.y, Math.max(34, q.o.r + 12)); g.fillStyle = '#ff4b4b40'; g.fill(); two(g, '#ff4b4b', 4); }
  }
  g.restore();
}
