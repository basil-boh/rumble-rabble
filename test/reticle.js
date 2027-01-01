// The aiming preview must match the fight: fires every ability that has one, in the open and at walls, and compares where it really goes.
import assert from 'node:assert';
import { plan } from '../public/reticle.js';
import { makeFighter, makeState, step, noInput, CLASSES, PREVIEW, DASH, BITS } from '../public/sim.js';
import { solid, collide, MAPS } from '../public/map.js';
const ready = (c, map, x, y) => { const s = makeState([makeFighter('me', c), makeFighter('foe', 6)], 7, 'ffa', 1, map); while (s.phase !== 'fight') step(s); Object.assign(s.f[0], { x, y, cd: [0, 0, 0, 0, 0], cd2: 0 }); Object.assign(s.f[1], { x: 20, y: 20, dead: 99 }); return s; };
const spots = [[960, 640], [480, 90], [300, 500], [1500, 900]].map(([x, y]) => ({ x, y })), maps = Object.keys(MAPS).filter((m) => !MAPS[m].side);
let n = 0, worst = 0; const off = (real, shown, what, most) => { n++; const d = Math.abs(real - shown); worst = Math.max(worst, d); assert(d <= most, `${what}: really ${Math.round(real)}, shown ${Math.round(shown)}`); };
for (const map of maps) for (const at of spots) for (let c = 0; c < CLASSES.length; c++) for (const k of [1, 2, 3, 4]) for (let i = 0; i < 8; i++) {
  if (k !== 3 && !PREVIEW[c][k]) continue;
  const a = i * Math.PI / 4 + 0.2, o = { ...at }; makeState([makeFighter('a', c), makeFighter('b', 6)], 7, 'ffa', 1, map); for (let j = 0; j < 6; j++) collide(o, 20); if (solid(o.x, o.y)) continue;
  const s = ready(c, map, o.x, o.y), p = s.f[0], aim = { a, d: 340 }, q = plan(s, 0, k, aim), what = `${CLASSES[c].name} ${CLASSES[c].skills[k][0]} on ${map} at ${Math.round(o.x)},${Math.round(o.y)} towards ${a.toFixed(1)}`;
  p.in = { b: BITS[k], ...aim, g: 0 }; const far = new Map(); let zones = [], foot = null;
  for (let t = 0; t < 130; t++) {
    step(s); if (!t) { zones = s.zones.map((z) => ({ ...z })); foot = s.minions.filter((m) => m.o === 0).map((m) => ({ ...m })); } p.in = { ...noInput(), ...aim };
    for (const e of s.shots) far.set(e.id, e); if (q.k === 'dash' && t && p.dash <= 0) break; if (k === 3 && c === 16 && t && p.air <= 0) break; if (q.k === 'spot' && k === 3 && c !== 16) break;
  }
  const shots = [...far.values()].sort((x, y) => x.id - y.id).map((e) => Math.hypot(e.x - o.x, e.y - o.y)), v = PREVIEW[c][k];
  if (k !== 3 && (q.k === 'line' && !q.floor || q.k === 'rays')) { // a shot that starts right at a wall is gone at once
    const want = q.k === 'line' ? [q.d] : q.rays.map((r) => r.d); if (shots.length < want.length) { assert(Math.min(...want) < 45, `${what}: nothing flew`); continue; }
    want.forEach((d, j) => off(v.ghost ? Math.min(shots[j], d) : shots[j], d, what, 20));
  }
  else if (q.k === 'line') { const z = zones.at(-1); off(Math.hypot(z.x - o.x, z.y - o.y) + z.r, PREVIEW[c][k].len, what, 3); off(z.r * 2, q.w, what, 1); }
  else if (q.k === 'dash') off(Math.hypot(p.x - q.x, p.y - q.y), 0, what, 3);
  else if (q.k === 'spot') { const z = k === 3 ? p : k === 4 && c === 16 ? { x: p.ax || p.x, y: p.ay || p.y } : foot[0] ?? zones[0]; off(Math.hypot(z.x - q.x, z.y - q.y), 0, what, 3); if (zones[0]?.r && !foot[0] && k !== 3 && !(c === 0 && k === 4)) off(zones[0].r, q.r, what, 1); }
}
console.log(`${n} aimed abilities land where the preview says, at worst ${worst.toFixed(1)} off`);
