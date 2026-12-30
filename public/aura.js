// The air around a champion in fine gear: a ring of runes on the ground, a shine behind, and what the set is made of drifting past. Feet at 0,0, one side view unit to a pixel.
import { ITEMS } from './story.js';
import { colorsOf } from './gear.js';
import { ramp, mix, paint, at, ff, glow, dot, fill, line } from './mobkit.js';
import { drawFire } from './summons.js';
import { feather, crystal, petal, cog, leaf } from './regalia.js';
const { sin, cos, PI } = Math, TAU = PI * 2, tint = (c) => ramp(mix(c, '#06040c', 0.7), c, mix(c, '#ffffff', 0.7));
// what each of the six sets is made of, fighter by fighter: c cogs, z lightning, g gold, f fire, l leaves, p petals, d shadow, s soul fire, i ice, k stars, h light, b bats, w water, r stone, m mist, v glory (rays of light and falling feathers), u wisteria (blossoming vines wound round the fighter), x deep frost (a snowflake frozen into the ground, cold mist and circling snow)
const OF = ['cczgzf', 'lpggdf', 'ssssss', 'ffffff', 'iiiiix', 'lllklu', 'hhphhh', 'dlpbmd', 'cccczz', 'rwszzz', 'wwwgww', 'bbdbdb', 'llplkl', 'cgckkk', 'lwpgzh', 'ppkgdk', 'hhhgzv', 'rlkgdg'];
const RISE = { f: 1, g: 0.6, h: 0.6, k: 0.4, d: 0.7, w: 0.6, z: 0.9, r: 0.5, c: 0.4, b: 0.5, v: -0.35, x: -0.32, u: -0.34, i: -0.4, l: -0.5, p: -0.5 }; // up, or falling
const flake = (r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, P = (q) => `${(cos(a) * q * r).toFixed(1)} ${(sin(a) * q * r).toFixed(1)}`; d += `M0 0L${P(1)}`; for (const [q, l] of [[0.42, 0.26], [0.68, 0.3]]) for (const m of [-1, 1]) d += `M${P(q)}l${(cos(a + m) * l * r).toFixed(1)} ${(sin(a + m) * l * r).toFixed(1)}`; } return d; };
const kept = new Map();
function bit(kind, color) { // one small picture for each stuff and colour
  const key = kind + color; let c = kept.get(key); if (c) return c; const S = tint(color);
  c = paint(80, 80, kind === 'x' ? 1.6 : 1, ['#ffffff', color, '#ffffff'], () => at(0, -10, 1, () => {
    if (kind === 'x') { const d = flake(17); line(d, '#7fd8ff70', 3.4); line(d, '#f2fdff', 1.1); dot(0, 0, 1.8, '#ffffff'); } else if (kind === 'i') crystal(0, 12, 0.3, 26, 6, S); else if (kind === 'l') leaf(0, 12, 0.3, 0.8, S); else if (kind === 'p') petal(5, 11, S, S); else if (kind === 'u') ff('M0 11C-9 5 -11 -5 -3 -11C-1 -8 1 -8 3 -11C11 -5 9 5 0 11Z', S, 4, [['M0 10C-3 3 -2 -4 0 -8', S[2], 1.2], ['M-6 -3C-7 1 -5 5 -3 7', S[6], 1.6]], 3, 1); else if (kind === 'c') cog(12, S, S); else if (kind === 'v') feather(0, 14, 0.25, 30, 5.5, ramp('#a87a2a', '#fff4d0', '#ffffff'), S);
    else if (kind === 'b') ff('M0 6C-6 2 -8 4 -12 8C-13 2 -18 0 -24 2C-18 -10 -10 -10 -4 -4L-3 -9L0 -6L3 -9L4 -4C10 -10 18 -10 24 2C18 0 13 2 12 8C8 4 6 2 0 6Z', S, 2, [], 2, 1);
    else if (kind === 'k') ff('M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z', S, 5, [], 0, 0.8); else if (kind === 'r') ff('M-8 6L-10 -4L-2 -9L8 -6L9 4L2 9Z', S, 3, [], 3, 1.2); else if (kind !== 'd') { dot(0, 0, 2.6, '#ffffff'); }
    if (kind === 'd') { const D = tint(mix(color, '#0a0618', 0.7)); for (const [x, y, q] of [[0, 0, 12], [-8, 5, 8], [8, 4, 8], [2, -9, 7]]) { dot(x, y, q, D[2] + '70'); } } glow(0, 0, kind === 'd' ? 20 : 26, color, kind === 'd' ? 0.25 : 0.7);
  })); kept.set(key, c); return c;
}
const shines = new Map(), shine = (color) => { let c = shines.get(color); if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, color + 'c0'); d.addColorStop(0.4, color + '55'); d.addColorStop(1, color + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); shines.set(color, c); } return c; };
const facts = new Map();
function read(gear) { const key = gear.join(); let q = facts.get(key); if (q) return q; let w = 0, best = null; for (const id of gear) if (id >= 0 && ITEMS[id]) { w += [0, 0, 0, 0.8, 2.2, 4][ITEMS[id].set]; if (!best || ITEMS[id].set > best.set) best = ITEMS[id]; } q = { w: w / 16, kind: best && OF[best.cls][best.set], color: best && colorsOf(best.id).G, big: best?.cls === 17 }; if (facts.size > 400) facts.clear(); facts.set(key, q); return q; }
// Mist: long soft wisps that roll round the feet and thin out as they climb. Half of them pass behind the fighter, half in front.
function mist(g, R, H, color, time, a, front, count = 24) {
  const pic = shine(mix(color, '#ffffff', 0.6)); for (let i = front ? 1 : 0; i < count; i += 2) {
    const low = i < 14, q = time * (low ? 0.28 : 0.16) + i * 0.6180, u = q - Math.floor(q), side = i % 4 < 2 ? 1 : -1, x = (low ? (u - 0.5) * 2.5 * side : sin(i * 2.4 + time * 0.7) * 0.75) * R, y = low ? -6 - (i % 3) * 5 + sin(time * 1.3 + i) * 3 : -u * H * 0.8, W = R * (low ? 1.9 : 1.2 + u * 0.7), h = R * (low ? 0.66 : 0.62);
    g.globalAlpha = a * sin(u * PI) * (low ? (front ? 0.8 : 1) : front ? 0.34 : 0.85); g.save(); g.translate(x, y); g.rotate(sin(time * 0.8 + i) * 0.16 + (low ? 0 : side * 0.5)); g.drawImage(pic, -W / 2, -h / 2, W, h); g.restore();
  }
}
// Soul fire: long streams that wind up round the fighter like smoke, a dark edge, a coloured body and a white heart, with thin strands that peel off. The far side of each turn is drawn behind the fighter.
const inks = new Map();
function soulfire(g, R, H, color, w, time, a, front) {
  let C = inks.get(color); if (!C) inks.set(color, C = [mix(color, '#02100e', 0.78), color, mix(color, '#ffffff', 0.45), '#ffffff']);
  const n = w > 0.8 ? 3 : w > 0.4 ? 2 : 1, op = g.globalCompositeOperation, N = 72;
  for (let i = 0; i < n * 3; i++) { // each stream has two thin strands beside it
    const m = i % n, strand = Math.floor(i / n), life = (time * 0.17 + m / n + strand * 0.045) % 1, len = strand ? 0.5 : 0.72, turn = 1.7 * TAU, wide = R * (strand ? 0.03 : 0.085) * (0.8 + w * 0.35), P = [];
    for (let k = 0; k <= N; k++) { const q = k / N, v = life * (1 + len) - q * len, th = v * turn + m * 2.1 + strand * 0.35 + time * 0.5, r = R * (1.28 - v * 0.42 + (strand ? 0.13 * sin(q * 9 + time * 2 + strand * 2) : 0.05 * sin(q * 7 - time * 3))); P.push([cos(th) * r, -v * H * 0.66 + sin(th) * r * 0.27 - 3 + (strand ? sin(q * 7 + time * 2.4 + strand) * R * 0.08 : 0), sin(th), v < 0 || v > 1 ? 0 : wide * sin(PI * Math.min(1, q * 1.02) ** 0.55) * Math.min(1, v * 7, (1 - v) * 4) * (1 + 0.14 * sin(q * 26 - time * 9)) * Math.min(1, 0.12 + Math.abs(sin(th)) * 1.9)]); }
    const runs = []; let run = null; for (let k = 0; k <= N; k++) { if (P[k][2] > 0 === front && P[k][3] > 0.05) (run ||= (runs.push([]), runs[runs.length - 1])).push(k); else run = null; }
    for (const [c, fat, al, how] of [[1, 2.1, 0.2, 'lighter'], [0, 1.4, 0.55, op], [1, 1, 0.85, op], [2, 0.58, 0.9, op], [3, 0.24, 0.95, op]]) { if (strand && (c === 3 || fat > 2)) continue; g.globalCompositeOperation = how; g.globalAlpha = a * al * (front ? 0.92 : 0.8); g.fillStyle = C[c]; g.beginPath();
      for (const K of runs) { if (K.length < 2) continue; const L = [], M = []; for (const k of [...(K[0] ? [K[0] - 1] : []), ...K, ...(K[K.length - 1] < N ? [K[K.length - 1] + 1] : [])]) { const A = P[Math.max(0, k - 1)], B = P[Math.min(N, k + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, h = P[k][3] * fat; L.push([P[k][0] - dy / l * h, P[k][1] + dx / l * h]); M.unshift([P[k][0] + dy / l * h, P[k][1] - dx / l * h]); } [...L, ...M].forEach(([x, y], z) => z ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); } g.fill(); }
    if (!strand && P[2][2] > 0 === front && P[2][3] > 0.05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.8; const b = R * 0.3; g.drawImage(shine(color), P[2][0] - b, P[2][1] - b, b * 2, b * 2); }
  }
  g.globalCompositeOperation = op;
}
// Wisteria: ribbons of lilac light wind up round the fighter in slow turns, hung with small trusses of blossom that sway and shine. The far side of each turn is drawn behind the fighter.
const LILAC = '#b58cff', trusses = [];
function truss(i) { // one hanging cluster: open pale flowers at the top, tight violet buds at the tip
  return trusses[i] ??= paint(64, 134, 1.5, ['#ffffff', '#3a1a7a', '#f0dcff'], () => { let q = 91 + i * 57; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, V = ramp('#2a1060', '#8a5ae8', '#e0c8ff'), P = ramp('#4a2a8a', '#c4a0ff', '#ffffff'), L = ramp('#0c2a14', '#4a8a3a', '#c0ec88'), n = 19, len = 88 + i * 9;
    glow(0, -46, 40, LILAC, 0.5); line(`M0 -96Q${3 - i * 3} -50 0 ${len - 96}`, '#3a5a2a', 2);
    for (let k = n; k >= 0; k--) { const u = k / n, y = -88 + u * (len - 4), w = 15 * (1 - u) ** 1.05 * (0.82 + 0.18 * sin(k * 2.3)) + 0.6, m = Math.max(1, Math.round(w / 2.7)); for (let j = 0; j < m; j++) { const x = m < 2 ? 0 : (j / (m - 1) * 2 - 1) * w + (r() - 0.5) * 3, z = (0.74 - u * 0.36) * (0.8 + r() * 0.4), S = r() > u * 1.15 ? P : V; at(x, y + (r() - 0.5) * 5, z, () => { ff('M0 7C-7 6 -9 -1 -5 -6C-3 -8 -1 -7 0 -5C1 -7 3 -8 5 -6C9 -1 7 6 0 7Z', S, 4, [], 2, 0.55); if (u < 0.6 && r() < 0.5) { ff('M0 6C-3 4 -3 0 0 -1C3 0 3 4 0 6Z', V, 4, [], 1, 0); dot(0, 0.4, 1, '#fff0c0'); } }, (x / 15) * 0.7 + (r() - 0.5) * 0.9); } }
    for (const [x, a, k] of [[-5, -2.2, 0.6], [6, 2.1, 0.62], [0, -0.7, 0.46]]) leaf(x, -92, a, k, L);
  });
}
function wisteria(g, R, H, size, time, a, front) {
  const op = g.globalCompositeOperation, N = 46; g.lineCap = g.lineJoin = 'round';
  for (let m = 0; m < 2; m++) { const at01 = (v) => { const th = v * 1.3 * TAU + m * PI + 0.5 + sin(time * 0.35) * 0.35, r = R * (1.42 - v * 0.22 + 0.05 * sin(v * 17 + m)); return [cos(th) * r, -4 * size - v * H * 1.02 + sin(th) * r * 0.24, sin(th)]; };
    const runs = []; let run = null; for (let i = 0; i <= N; i++) { const p = at01(i / N); if (p[2] > 0 === front) (run ||= (runs.push([]), runs[runs.length - 1])).push([...p, i / N]); else run = null; }
    const see = (v) => a * (front ? Math.max(0, Math.min(1, (0.3 - v) * 7)) : 1); // in front only round the shins, so the fighter stays clear to see
    for (const [c, w, al, how] of [[LILAC, 9, 0.16, 'lighter'], [LILAC, 3.4, 0.6, op], ['#f4e8ff', 1.3, 0.95, op]]) { g.globalCompositeOperation = how; g.strokeStyle = c; for (const Q of runs) for (let i = 1; i < Q.length; i++) { const v = Q[i][3], thin = sin(Math.min(1, v * 1.04) * PI) ** 0.5; if (!see(v)) continue; g.globalAlpha = see(v) * al; g.lineWidth = (0.3 + w * thin) * size * 0.8; g.beginPath(); g.moveTo(Q[i - 1][0], Q[i - 1][1]); g.lineTo(Q[i][0], Q[i][1]); g.stroke(); } } g.globalCompositeOperation = op;
    for (let i = 0; i < 13; i++) { const v = 0.07 + i * 0.072, [x, y, z] = at01(v); if (z > 0 !== front || !see(v)) continue; const k = size * (0.21 + ((i * 5 + m * 3) % 4) * 0.045) * (front ? 0.85 : 1.1) * Math.min(1, 0.6 + v * 1.5), c = truss((i + m) % 3); g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = see(v) * (0.55 + 0.15 * sin(time * 2 + i)); const b = 62 * k; g.drawImage(shine(LILAC), -b, -b * 0.4, b * 2, b * 2.6); g.globalCompositeOperation = op; g.globalAlpha = see(v); g.rotate(sin(time * 1.3 + i * 1.7 + m) * 0.11); g.drawImage(c, -32 * k, -8 * k, 64 * k, 134 * k); g.restore(); }
  }
  g.globalCompositeOperation = op; g.globalAlpha = a;
}
// Deep frost: a great snowflake of ice spread over the ground, feathered like frost on a window; cold mist rolling low; and a snow wind that circles the fighter, its far side behind them.
let rime = null;
function frostGround(g, R, a) {
  if (!rime) { rime = document.createElement('canvas'); rime.width = rime.height = 512; const q = rime.getContext('2d'); q.translate(256, 256); q.lineCap = 'round'; const d = q.createRadialGradient(0, 0, 0, 0, 0, 250); d.addColorStop(0, '#dff8ffb0'); d.addColorStop(0.5, '#8fdcff66'); d.addColorStop(1, '#5ac8ff00'); q.fillStyle = d; q.fillRect(-256, -256, 512, 512);
    let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, E = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, l = 150 + 62 * Math.abs(cos(a * 3)) ** 3 + r() * 26; E.push([cos(a) * l, sin(a) * l]); } // a sheet of clear ice with a broken edge
    const sheet = () => { q.beginPath(); E.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); }; sheet(); const I = q.createRadialGradient(0, 0, 20, 0, 0, 230); I.addColorStop(0, '#e8fbffc8'); I.addColorStop(0.55, '#7fd0f0a0'); I.addColorStop(1, '#3a9ad070'); q.fillStyle = I; q.fill(); q.lineJoin = 'round'; q.strokeStyle = '#f4feff'; q.lineWidth = 3; q.stroke();
    for (let i = 0; i < 36; i += 2) { const [x, y] = E[i], u = 0.45 + r() * 0.2, [X, Y] = E[(i + 2) % 36]; q.fillStyle = i % 4 ? '#ffffff30' : '#1a6aa030'; q.beginPath(); q.moveTo(0, 0); q.lineTo(x, y); q.lineTo(X * u, Y * u); q.fill(); }
    const F = new Path2D(), T = new Path2D(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = cos(a), n = sin(a); F.moveTo(0, 0); F.lineTo(c * 226, n * 226); for (const [u, l] of [[70, 34], [112, 58], [154, 46], [192, 24]]) for (const m of [-1, 1]) { const b = a + m * PI / 3, x = c * u, y = n * u; F.moveTo(x, y); F.lineTo(x + cos(b) * l, y + sin(b) * l); for (const k of [0.5, 0.75]) { T.moveTo(x + cos(b) * l * k, y + sin(b) * l * k); T.lineTo(x + cos(b) * l * k + c * l * 0.32, y + sin(b) * l * k + n * l * 0.32); } } } // the great snowflake
    for (const [P, c, w] of [[F, '#1f7fb880', 13], [F, '#c8f4ff', 6], [T, '#c8f4ff', 3], [F, '#ffffff', 2.4]]) { q.strokeStyle = c; q.lineWidth = w; q.stroke(P); } }
  g.save(); g.scale(1, 0.33); g.rotate(0.2); g.globalAlpha = a; const r = R * 1.75; g.drawImage(rime, -r, -r, r * 2, r * 2); g.restore();
}
function snowWind(g, R, H, size, time, a, front) {
  const pic = shine('#d8f6ff'), at01 = (v, m, wide) => { const th = v * 1.5 * TAU + m * TAU / 3 + time * 0.9, r = R * (1.55 - v * 0.4) * wide; return [cos(th) * r, -v * H * 1.05 + sin(th) * r * 0.25 - 4 * size, sin(th)]; }, see = (v) => sin(v * PI) ** 0.6 * (front ? Math.max(0.12, 1 - v * 1.7) : 1); g.lineCap = 'butt';
  for (let m = 0; m < 3; m++) for (const [c, w, al] of [['#bfeeff', 7, 0.13], ['#ffffff', 1.6, 0.6]]) { g.strokeStyle = c; let was = at01(0, m, 1); for (let i = 1; i <= 40; i++) { const v = i / 40, p = at01(v, m, 1); if (p[2] > 0 === front) { const gust = Math.max(0, sin(v * 9 - time * 2.6 + m * 2)) * Math.min(1, Math.abs(p[2]) * 1.6); if (gust > 0.03) { g.globalAlpha = a * al * see(v) * gust; g.lineWidth = w * size * (0.4 + gust * 0.6); g.beginPath(); g.moveTo(was[0], was[1]); g.lineTo(p[0], p[1]); g.stroke(); } } was = p; } } // gusts of wind
  g.fillStyle = '#ffffff'; for (let i = 0; i < 84; i++) { const r = (k) => { const x = sin(i * 12.9898 + k * 78.233) * 43758.5; return x - Math.floor(x); }, v = (time * (0.09 + r(1) * 0.07) + r(2)) % 1, [x, y, z] = at01(v, i % 3 + (r(3) - 0.5) * 1.3, 0.85 + r(4) * 0.35); if (z > 0 !== front) continue; const q = (0.6 + r(5) ** 3 * 1.7) * size, al = a * see(v), Y = y + (r(6) - 0.5) * 30 * size;
    g.globalAlpha = al * 0.55; g.drawImage(pic, x - q * 3.6, Y - q * 3.6, q * 7.2, q * 7.2); g.globalAlpha = al; g.beginPath(); g.arc(x, Y, q * 0.75, 0, TAU); g.fill(); }
}
// Glory: shafts of light that turn slowly behind the fighter, broad and thin by turns.
const beam = new Map();
function glory(g, R, H, color, time, a) {
  let c = beam.get(color); if (!c) { c = document.createElement('canvas'); c.width = 256; c.height = 64; const q = c.getContext('2d'), d = q.createLinearGradient(0, 0, 256, 0); d.addColorStop(0, '#ffffffd0'); d.addColorStop(0.35, mix(color, '#ffffff', 0.45) + '90'); d.addColorStop(1, color + '00'); q.fillStyle = d; q.beginPath(); q.moveTo(0, 30); q.lineTo(256, 0); q.lineTo(256, 64); q.lineTo(0, 34); q.fill(); beam.set(color, c); }
  g.save(); g.translate(0, -H * 0.72); for (let i = 0; i < 16; i++) { const l = R * (i % 2 ? 2.1 : 2.75) * (1 + 0.07 * sin(time * 1.7 + i * 2.3)), h = R * (i % 2 ? 0.34 : 0.62); g.globalAlpha = a * (0.42 + 0.16 * sin(time * 1.3 + i * 1.9)); g.save(); g.rotate(time * 0.1 + i / 16 * TAU); g.drawImage(c, 0, -h / 2, l, h); g.restore(); } g.restore();
}
export function aura(g, gear, time, size, front, still) {
  const { w, kind, color: own, big } = read(gear); if (!w) return; const color = kind === 'u' ? LILAC : own; const a = g.globalAlpha, R = (big ? 84 : 48) * size, H = (big ? 100 : 124) * size, op = g.globalCompositeOperation; g.save();
  if (!front) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.3 + w * 0.45) * (0.88 + sin(time * 2.6) * 0.12); g.drawImage(shine(color), -R * 1.9, -H * 1.16, R * 3.8, H * 1.5);
    if (kind === 'x') { g.globalCompositeOperation = op; frostGround(g, R, a); snowWind(g, R, H, size, time, a, false); mist(g, R, H, color, time, a * 0.7, false, 14); }
    else if (w > 0.24) { // runes on the ground
      g.globalCompositeOperation = op;
      g.globalAlpha = a * (0.35 + w * 0.6); g.strokeStyle = color; for (const [k, l] of [[1, 2.2], [0.78, 1]]) { g.lineWidth = l * size; g.beginPath(); g.ellipse(0, 0, R * 1.12 * k, R * 0.36 * k, 0, 0, TAU); g.stroke(); }
      const n = 6 + Math.round(w * 6), q = time * 0.5; g.lineWidth = 1.7 * size; g.beginPath(); for (let i = 0; i < n; i++) { const u = q + i / n * TAU, v = u + 0.16, P = (z, k) => [cos(z) * R * 1.12 * k, sin(z) * R * 0.36 * k]; g.moveTo(...P(u, 0.82)); g.lineTo(...P(v, 0.96)); g.lineTo(...P(u + 0.3, 0.84)); g.moveTo(...P(u, 1.03)); g.lineTo(...P(u, 1.16)); } g.stroke();
    }
    if (kind === 'v') { g.globalCompositeOperation = op; glory(g, R, H, color, still ? 0 : time, a); }
    if (kind === 'm') { g.globalCompositeOperation = op; mist(g, R, H, color, time, a, false); }
    if (kind === 'u') { g.globalCompositeOperation = op; wisteria(g, R, H, size, time, a, false); }
    if (kind === 's') { g.globalCompositeOperation = op; soulfire(g, R, H, color, w, still ? 3 : time, a, false); }
    if (w > 0.45 && kind === 'f' && !still) { g.globalCompositeOperation = op; g.globalAlpha = a * 0.9; for (let i = 0; i < 11; i++) { const j = i % 2 ? 10 - (i >> 1) : i >> 1, u = j / 5 - 1; if (j === 5) continue; drawFire(g, u * R * 1.02, -(1 - u * u) * 9 * size, (8 + w * 7 - Math.abs(u) * 3 + (i % 2) * 2) * size, time + j * 0.37); } }
    g.restore(); return;
  }
  if (kind === 'm') { mist(g, R, H, color, time, a, true); g.restore(); return; }
  if (kind === 's') { soulfire(g, R, H, color, w, still ? 3 : time, a, true); g.restore(); return; }
  if (kind === 'u') wisteria(g, R, H, size, time, a, true);
  if (kind === 'x') { mist(g, R, H, color, time, a * 0.6, true, 14); snowWind(g, R, H, size, time, a, true); g.globalAlpha = a; }
  if (still) { g.restore(); return; }
  if (kind === 'z') { // lightning runs over the armour
    g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; const n = 1 + Math.round(w * 3), f = Math.floor(time * 11); for (let i = 0; i < n; i++) { const s = f * 3.7 + i * 17.3, r = (k) => { const x = sin(s * 12.9898 + k * 78.233) * 43758.5; return x - Math.floor(x); }; if (r(9) < 0.35) continue; let x = (r(1) - 0.5) * R * 2, y = -r(2) * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r(k + 3) - 0.5) * 44 * size; y += (r(k + 13) - 0.35) * 36 * size; g.lineTo(x, y); } g.globalAlpha = a * 0.5; g.strokeStyle = color; g.lineWidth = 2.6 * size; g.stroke(); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 0.9 * size; g.stroke(); }
    g.globalCompositeOperation = op;
  }
  const p = bit(kind, color), n = (kind === 'u' ? 9 : 3) + Math.round(w * 7), v = RISE[kind]; if ('fghkwz'.includes(kind)) g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const u = (time * (0.16 + (i % 4) * 0.035) * Math.abs(v) * 1.6 + i * 0.618) % 1, y = -(v > 0 ? u : 1 - u) * H * 1.05, x = (i % 2 ? 1 : -1) * R * (0.62 + (i % 3) * 0.26 + sin(i * 2.4 + time * 0.8) * 0.2), q = (11 + (i % 3) * 5) * size * (kind === 'd' ? 2 : kind === 'b' ? 1.35 : kind === 'u' ? 0.62 : kind === 'x' ? 0.55 : 1);
    g.globalAlpha = a * Math.min(1, u * 5, (1 - u) * 3) * 0.95; g.save(); g.translate(x, y); if ('cipklrux'.includes(kind)) g.rotate(time * (i % 2 ? 1 : -1) + i); else if (kind === 'v') g.rotate(sin(time * 1.4 + i * 2) * 0.8 + (i % 2 ? 1.2 : -1.2)); else if (kind === 'b') g.scale(1, 0.75 + sin(time * 14 + i) * 0.35); g.drawImage(p, -q, -q, q * 2, q * 2); g.restore();
  }
  g.restore();
}
