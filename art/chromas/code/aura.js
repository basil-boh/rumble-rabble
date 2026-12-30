// The air around a champion in fine gear: a ring of runes on the ground, a shine behind, and what the set is made of drifting past. Feet at 0,0, one side view unit to a pixel.
import { ITEMS } from './story.js';
import { colorsOf } from './gear.js';
import { ramp, mix, paint, at, ff, glow, dot, skull, fill } from './mobkit.js';
import { drawFire } from './summons.js';
import { crystal, petal, cog, leaf } from './regalia.js';
const { sin, cos, PI } = Math, TAU = PI * 2, tint = (c) => ramp(mix(c, '#06040c', 0.7), c, mix(c, '#ffffff', 0.7));
// what each of the six sets is made of, fighter by fighter: c cogs, z lightning, g gold, f fire, l leaves, p petals, d shadow, s souls, i ice, k stars, h light, b bats, w water, r stone
const OF = ['cczgzf', 'lpggdf', 'ssssds', 'ffffff', 'iiiiii', 'lllkfl', 'hhphhh', 'dlpbsd', 'cccczz', 'rwszzz', 'wwwgsw', 'bbdbdb', 'llplkl', 'cgckkk', 'lwpgzh', 'ppkgdk', 'hhhgzf', 'rlkgdf'];
const RISE = { f: 1, s: 0.8, g: 0.6, h: 0.6, k: 0.4, d: 0.7, w: 0.6, z: 0.9, r: 0.5, c: 0.4, b: 0.5, i: -0.4, l: -0.5, p: -0.5 }; // up, or falling
const kept = new Map();
function bit(kind, color) { // one small picture for each stuff and colour
  const key = kind + color; let c = kept.get(key); if (c) return c; const S = tint(color);
  c = paint(80, 80, 1, ['#ffffff', color, '#ffffff'], () => at(0, -10, 1, () => {
    if (kind === 'i') crystal(0, 12, 0.3, 26, 6, S); else if (kind === 'l') leaf(0, 12, 0.3, 0.8, S); else if (kind === 'p') petal(5, 11, S, S); else if (kind === 'c') cog(12, S, S);
    else if (kind === 's') { fill('M-9 0C-8 14 -4 22 6 30C2 18 10 12 9 -2Z', color + '88'); skull(0, 0, 0.75, S); } else if (kind === 'b') ff('M0 6C-6 2 -8 4 -12 8C-13 2 -18 0 -24 2C-18 -10 -10 -10 -4 -4L-3 -9L0 -6L3 -9L4 -4C10 -10 18 -10 24 2C18 0 13 2 12 8C8 4 6 2 0 6Z', S, 2, [], 2, 1);
    else if (kind === 'k') ff('M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z', S, 5, [], 0, 0.8); else if (kind === 'r') ff('M-8 6L-10 -4L-2 -9L8 -6L9 4L2 9Z', S, 3, [], 3, 1.2); else if (kind !== 'd') { dot(0, 0, 2.6, '#ffffff'); }
    if (kind === 'd') { const D = tint(mix(color, '#0a0618', 0.7)); for (const [x, y, q] of [[0, 0, 12], [-8, 5, 8], [8, 4, 8], [2, -9, 7]]) { dot(x, y, q, D[2] + '70'); } } glow(0, 0, kind === 'd' ? 20 : 26, color, kind === 'd' ? 0.25 : 0.7);
  })); kept.set(key, c); return c;
}
const shines = new Map(), shine = (color) => { let c = shines.get(color); if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, color + 'c0'); d.addColorStop(0.4, color + '55'); d.addColorStop(1, color + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); shines.set(color, c); } return c; };
const facts = new Map();
function read(gear) { const key = gear.join(); let q = facts.get(key); if (q) return q; let w = 0, best = null; for (const id of gear) if (id >= 0 && ITEMS[id]) { w += ITEMS[id].cls === 0 ? [0, 0, 0, 0.8, 2.2, 4][ITEMS[id].set] : Math.max(0, ITEMS[id].set - 1); if (!best || ITEMS[id].set > best.set) best = ITEMS[id]; } q = { w: w / 16, kind: best && OF[best.cls][best.set], color: best && colorsOf(best.id).G, big: best?.cls === 17 }; if (facts.size > 400) facts.clear(); facts.set(key, q); return q; }
export function aura(g, gear, time, size, front, still) {
  const { w, kind, color, big } = read(gear); if (!w) return; const a = g.globalAlpha, R = (big ? 84 : 48) * size, H = (big ? 100 : 124) * size, op = g.globalCompositeOperation; g.save();
  if (!front) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.3 + w * 0.45) * (0.88 + sin(time * 2.6) * 0.12); g.drawImage(shine(color), -R * 1.9, -H * 1.16, R * 3.8, H * 1.5);
    if (w > 0.24) { // runes on the ground
      g.globalCompositeOperation = op;
      g.globalAlpha = a * (0.35 + w * 0.6); g.strokeStyle = color; for (const [k, l] of [[1, 2.2], [0.78, 1]]) { g.lineWidth = l * size; g.beginPath(); g.ellipse(0, 0, R * 1.12 * k, R * 0.36 * k, 0, 0, TAU); g.stroke(); }
      const n = 6 + Math.round(w * 6), q = time * 0.5; g.lineWidth = 1.7 * size; g.beginPath(); for (let i = 0; i < n; i++) { const u = q + i / n * TAU, v = u + 0.16, P = (z, k) => [cos(z) * R * 1.12 * k, sin(z) * R * 0.36 * k]; g.moveTo(...P(u, 0.82)); g.lineTo(...P(v, 0.96)); g.lineTo(...P(u + 0.3, 0.84)); g.moveTo(...P(u, 1.03)); g.lineTo(...P(u, 1.16)); } g.stroke();
    }
    if (w > 0.45 && kind === 'f' && !still) { g.globalCompositeOperation = op; g.globalAlpha = a * 0.9; for (let i = 0; i < 11; i++) { const j = i % 2 ? 10 - (i >> 1) : i >> 1, u = j / 5 - 1; if (j === 5) continue; drawFire(g, u * R * 1.02, -(1 - u * u) * 9 * size, (8 + w * 7 - Math.abs(u) * 3 + (i % 2) * 2) * size, time + j * 0.37); } }
    g.restore(); return;
  }
  if (still) { g.restore(); return; }
  if (kind === 'z') { // lightning runs over the armour
    g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; const n = 1 + Math.round(w * 3), f = Math.floor(time * 11); for (let i = 0; i < n; i++) { const s = f * 3.7 + i * 17.3, r = (k) => { const x = sin(s * 12.9898 + k * 78.233) * 43758.5; return x - Math.floor(x); }; if (r(9) < 0.35) continue; let x = (r(1) - 0.5) * R * 2, y = -r(2) * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r(k + 3) - 0.5) * 44 * size; y += (r(k + 13) - 0.35) * 36 * size; g.lineTo(x, y); } g.globalAlpha = a * 0.5; g.strokeStyle = color; g.lineWidth = 2.6 * size; g.stroke(); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 0.9 * size; g.stroke(); }
    g.globalCompositeOperation = op;
  }
  const p = bit(kind, color), n = 3 + Math.round(w * 7), v = RISE[kind]; if ('fghkwz'.includes(kind)) g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const u = (time * (0.16 + (i % 4) * 0.035) * Math.abs(v) * 1.6 + i * 0.618) % 1, y = -(v > 0 ? u : 1 - u) * H * 1.05, x = (i % 2 ? 1 : -1) * R * (0.62 + (i % 3) * 0.26 + sin(i * 2.4 + time * 0.8) * 0.2), q = (11 + (i % 3) * 5) * size * (kind === 'd' ? 2 : kind === 's' || kind === 'b' ? 1.35 : 1);
    g.globalAlpha = a * Math.min(1, u * 5, (1 - u) * 3) * 0.95; g.save(); g.translate(x, y); if ('cipklr'.includes(kind)) g.rotate(time * (i % 2 ? 1 : -1) + i); else if (kind === 'b') g.scale(1, 0.75 + sin(time * 14 + i) * 0.35); g.drawImage(p, -q, -q, q * 2, q * 2); g.restore();
  }
  g.restore();
}
