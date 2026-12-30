// The Golem: a temple guardian of living stone, older than the forest on his back. Feet at 0,0, facing right.
import { mix, ramp, deep, at, line, fill, dot, ball, glow, ff, pose, turn, done, strike, step, g, wear, outfit } from './mobkit.js';
import { glassSeam, magmaChain } from './bedrock.js';
const GREY = ramp('#171c26', '#717c88', '#d9dfda'), WARM = ramp('#261c18', '#87776a', '#e6d8bc'), SLATE = ramp('#10141d', '#4c5868', '#a4b6c4'), RUIN = ramp('#2b2621', '#a89d85', '#f6eed6'), MOSS = ramp('#0d2010', '#48762a', '#c4e265'), LEAF = ramp('#0c2417', '#2f7440', '#a6dc72'), BARK = ramp('#1a0f0c', '#5f4634', '#b7966c'), HOT = ramp('#5c1402', '#ff8a14', '#ffe88c'), CAP = ramp('#33080a', '#b03a24', '#ffa05e'), CREAM = ramp('#4a3c30', '#c9b795', '#fff6dc'), INK = '#090a10';
// What he wears on his back decides how much grows on him: 2 a whole meadow, 1 a little moss, 0 nothing, for no set and each of the six.
const green = () => [2, 1, 2, 1, 0, 0, 0][(outfit.look?.back?.n ?? -1) + 1], wild = (fn) => (...a) => { if (green() > 1) fn(...a); };

// ---------- stone ----------
let q = 1; const seed = (n) => { q = (Math.abs(Math.round(n * 7919)) % 2147483000) + 17; r(); r(); }, r = () => (q = (q * 16807) % 2147483647) / 2147483647, sp = (a, b) => a + r() * (b - a);
const pts = (a) => { const l = []; for (let i = 0; i < a.length; i += 2) l.push([a[i], a[i + 1]]); return l; }, open = (l) => 'M' + l.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), poly = (l) => open(l) + 'Z';
const tone = (S, v) => { v = Math.max(0, Math.min(5.6, v)); const i = Math.floor(v); return mix(S[i], S[i + 1], v - i); };
const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// How much a face turned to (x,y) looks up to the light, wherever the stone has been turned.
const sun = (x, y) => { const m = g.getTransform(), u = Math.abs(m.a) * x + (m.a < 0 ? -m.c : m.c) * y, v = m.b * (m.a < 0 && m.d > 0 && Math.abs(m.b) < 1e-6 ? 0 : 1) * x + m.d * y, l = Math.hypot(u, v) || 1; return (-0.56 * u - 0.83 * v) / l; };
const crackAt = (x, y, a, len, S, w = 1.7) => { const l = [[x, y]]; for (let i = 0; i < 5; i++) { const b = a + (i % 2 ? 1 : -1) * sp(0.3, 0.85), s = len / 5 * sp(0.7, 1.3); l.push([l.at(-1)[0] + Math.cos(b) * s, l.at(-1)[1] + Math.sin(b) * s]); } line(open(l.map(([u, v]) => [u + 0.9, v + 1.1])), S[5], w * 0.55); line(open(l), S[0], w * 0.6); line(open(l.slice(0, 3)), S[0], w); const c = l[2]; line(open([c, [c[0] + Math.cos(a + 1.1) * len * 0.2, c[1] + Math.sin(a + 1.1) * len * 0.2], [c[0] + Math.cos(a + 0.7) * len * 0.36, c[1] + Math.sin(a + 0.7) * len * 0.36]]), S[0], w * 0.55); };
// A boulder from its corners: bevelled faces lit one by one, chipped edges, cracks and pits. o.hot = [x, y, reach] is a fire that lights the faces turned to it.
export function stone(a, S, o = {}) {
  const P = pts(a), n = P.length, t = o.t ?? 3, cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n, R = Math.max(...P.map((p) => Math.hypot(p[0] - cx, p[1] - cy))); seed(o.s ?? a[0] * 3 + a[1] + n);
  let area = 0; P.forEach((p, i) => { const z = P[(i + 1) % n]; area += p[0] * z[1] - z[0] * p[1]; }); const d = area > 0 ? 1 : -1, k = o.k ?? 0.7;
  const heat = (x, y, nx, ny, c) => { if (!o.hot) return c; const [hx, hy, reach] = o.hot, u = hx - x, v = hy - y, l = Math.hypot(u, v) || 1, f = Math.max(0, 1 - l / reach), w = nx === 0 && ny === 0 ? 0.32 : Math.max(0, (nx * u + ny * v) / l); return mix(c, f > 0.55 ? (o.fire ?? HOT)[4] : (o.fire ?? HOT)[3], Math.min(0.85, f * w * (o.heat ?? 1))); };
  const Q = P.map(([x, y]) => { const u = k + sp(-0.08, 0.08); return [cx - R * 0.04 + (x - cx) * u, cy - R * 0.05 + (y - cy) * u]; }), E = [], nicks = [];
  P.forEach((p, i) => { const z = P[(i + 1) % n], L = Math.hypot(z[0] - p[0], z[1] - p[1]), nx = (z[1] - p[1]) / L * d, ny = -(z[0] - p[0]) / L * d; E.push(p); const m = o.smooth ? 0 : L > 46 ? 2 : L > 18 ? 1 : 0; for (let j = 0; j < m; j++) { const u = (j + sp(0.25, 0.75)) / m, w = sp(2.5, 5) / L, h = sp(1.2, 3.6), A = mid(p, z, u - w), B = mid(p, z, u + w * 1.5), C = mid(p, z, u); C[0] -= nx * h; C[1] -= ny * h; E.push(A, C, B); nicks.push([A, C, B, [C[0] - nx * h * 1.3 + 1, C[1] - ny * h * 1.3], sun(nx, ny)]); } });
  const O = poly(E); g.fillStyle = S[2]; g.fill(new Path2D(O)); g.save(); g.clip(new Path2D(O));
  const face = (l, c) => { fill(poly(l), c); line(poly(l), c, 0.7); };
  P.forEach((p, i) => { const j = (i + 1) % n, z = P[j], L = Math.hypot(z[0] - p[0], z[1] - p[1]), nx = (z[1] - p[1]) / L * d, ny = -(z[0] - p[0]) / L * d, v = t - 0.15 + sun(nx, ny) * 1.75, m = mid(mid(p, z), mid(Q[i], Q[j])), c = (e) => heat(m[0], m[1], nx, ny, tone(S, v + e)); if (L > 26) { const M = mid(p, z, sp(0.35, 0.65)), N = mid(Q[i], Q[j], sp(0.35, 0.65)); face([p, M, N, Q[i]], c(sp(-0.35, 0.1))); face([M, z, Q[j], N], c(sp(0, 0.35))); if (r() < 0.6) face([M, z, N], c(sp(-0.5, -0.2))); } else face([p, z, Q[j], Q[i]], c(sp(-0.2, 0.2))); });
  const c0 = heat(cx, cy, 0, 0, tone(S, t + 0.3)); face(Q, c0); const h = Math.floor(n / 2), i0 = Math.floor(r() * h), M = [cx + sp(-0.18, 0.18) * R, cy + sp(-0.15, 0.2) * R], half = []; for (let i = i0; i <= i0 + h; i++) half.push(Q[i % n]); face([...half, M], heat(cx, cy, 0, 0, tone(S, t + sp(-0.35, -0.12)))); const e = Q[(i0 + h + 1) % n]; face([M, e, Q[(i0 + h) % n]], heat(cx, cy, 0, 0, tone(S, t + 0.02)));
  // broad shade on the lower right, then the ridges
  const G = g.createLinearGradient(cx - R * 0.5, cy - R * 0.75, cx + R * 0.5, cy + R * 0.85); G.addColorStop(0.35, S[0] + '00'); G.addColorStop(1, S[0] + (o.hot ? '58' : '78')); g.fillStyle = G; g.fill(new Path2D(O));
  for (let i = 0; i < R * 0.3; i++) { const u = cx + sp(-0.8, 0.8) * R, v = cy + sp(-0.8, 0.8) * R, s = sp(0.7, 2.1); fill(`M${u} ${v}l${s * 1.7} ${-s * 0.6}l${s * 0.5} ${s}l${-s * 1.6} ${s * 0.6}Z`, r() < 0.62 ? S[1] + 'b0' : S[5] + 'a0'); }
  P.forEach((p, i) => { const j = (i + 1) % n, z = P[j], s = sun((z[1] - p[1]) * d, -(z[0] - p[0]) * d); if (s > 0.1) { line(open([mid(Q[i], Q[j], sp(0, 0.15)), mid(Q[i], Q[j], sp(0.6, 1))]), S[6], 1.5); line(open([mid(p, z, 0.06), mid(p, z, 0.9)]), S[5], 2.4); } else if (s < -0.35) line(open([mid(Q[i], Q[j], 0.1), mid(Q[i], Q[j], sp(0.6, 1))]), S[1], 1.2); if (r() < 0.5) line(open([mid(p, Q[i], 0.2), Q[i]]), s > 0 ? S[5] : S[1], 0.9); });
  for (const [A, C, B, D, s] of nicks) fill(poly([A, C, B, D]), s > -0.1 ? S[6] : S[4]);
  for (let i = 0; i < (o.c ?? 1); i++) { const p = P[Math.floor(r() * n)], s = mid(p, [cx, cy], sp(0, 0.12)); crackAt(s[0], s[1], Math.atan2(cy - s[1], cx - s[0]) + sp(-0.35, 0.35), R * sp(0.6, 1), S); }
  if (o.in) o.in(); g.restore(); line(O, INK, o.w ?? 1.7);
}
// Light cut into the stone: a dark groove, a lit lower lip, and fire inside.
const carve = (d, w = 3, a = 1, S = GREY) => { g.save(); g.translate(0.9, 1.2); line(d, S[4], w + 1.4); g.restore(); line(d, '#1a0a08', w + 1.8); g.globalAlpha = a; line(d, HOT[2], w); line(d, HOT[4], w * 0.6); line(d, '#fff6cf', w * 0.24); g.globalAlpha = 1; };
const RUNES = ['M-7 -9L0 -2L7 -9M-7 1L0 8L7 1', 'M0 -10L8 0L0 10L-8 0ZM0 -3V3', 'M-8 6A9 9 0 1 1 8 6M0 -3V9', 'M8 -9H-8V9H8V-3H-2V3', 'M0 -10V-3M-8 9L0 -3L8 9M-4 5H4', 'M-8 -12Q-14 -2 -4 1L0 13L4 1Q14 -2 8 -12M-4 -8L0 -3L4 -8M-10 6L-6 9M10 6L6 9', 'M-8 0H8M-5 -8H5M-5 8H5'];
const rune = (x, y, k, i, t, S) => { const a = 0.86 + Math.sin(t * 2.2 + i * 1.7) * 0.14; at(x, y, k, () => carve(RUNES[i % 7], 2.5, a, S)); glow(x, y, 17 * k, HOT[3], 0.42 * a); };
const lava = (d, w = 3) => { line(d, '#2a0b04', w + 2.6); line(d, HOT[2], w); line(d, HOT[4], w * 0.55); line(d, '#fffbe0', w * 0.22); };
// A crack with fire behind it: wide where it starts, closing to nothing. l is x, y pairs.
export const vein = (a, w) => { const P = pts(a), n = P.length - 1, side = (k, s) => P.map((p, i) => { const b = P[Math.min(n, i + 1)], c = P[Math.max(0, i - 1)], L = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, h = w * k * (1 - i / n) * (i % 2 ? 0.75 : 1.1) * s; return [p[0] - (b[1] - c[1]) / L * h, p[1] + (b[0] - c[0]) / L * h]; }); for (const [k, c] of [[1.25, '#1d0803'], [0.78, HOT[2]], [0.5, HOT[3]], [0.24, HOT[5]]]) fill(poly([...side(k, 1), ...side(k, -1).reverse()]), c); };

// With the last set his whole body has cracked and the melt shows through.
const seam = (a, w) => { if (outfit.look?.armor?.n !== 5) return; vein(a, w); const m = a.length >> 2 << 1; glow(a[m], a[m + 1], w * 9, HOT[3], 0.6); };

// With the fifth, black crystal has grown round him in bands.
const glass = (...a) => { if (outfit.look?.armor?.n === 4) glassSeam(...a); };

// And with the last he drags the magma chains that once held him.
const chained = (...a) => { if (outfit.look?.armor?.n === 5) magmaChain(...a); };

// ---------- what grows on him ----------
const tips = (x, y, a, b, s) => { const m = Math.max(6, Math.round((a + b) * 2 / s)), o = r() * 6.28; let d = ''; for (let i = 0; i < m; i++) { const p = o + i / m * 6.283, z = o + (i + 1) / m * 6.283, c = p + (z - p) * sp(0.5, 0.95), k = 1 + s / (a + b) * sp(0.5, 1.4); d += `${i ? 'L' : 'M'}${x + Math.cos(p) * a} ${y + Math.sin(p) * b}Q${x + Math.cos(p + (z - p) * 0.2) * a * k} ${y + Math.sin(p + (z - p) * 0.2) * b * k} ${x + Math.cos(c) * a * k} ${y + Math.sin(c) * b * k}`; } return d + 'Z'; };
const trail = (a, gap) => { const P = pts(a), l = []; for (let i = 0; i + 1 < P.length; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), m = Math.max(1, Math.round(L / gap)); for (let j = 0; j < m; j++) l.push(mid(P[i], P[i + 1], j / m)); } l.push(P.at(-1)); return l; };
// Moss lying over an edge and hanging down in soft tongues.
const moss = (a, h, S, s) => { const k = green(); if (k) wear('back', () => mossOwn(a, k > 1 ? h : h * 0.4, S, s)); }; export function mossOwn(a, h, S = MOSS, s = 11) {
  seed(s); const B = []; for (const [x, y] of trail(a, 7)) { B.push([x, y + 1, 7, 5]); const L = h * sp(0.15, 1) * (r() < 0.3 ? 1.5 : 0.8); for (let v = 0; v < L; v += 4) B.push([x + sp(-1.5, 1.5), y + 4 + v, 6.5 * (1 - v / L * 0.65), 4.5]); }
  const lay = (c, dx, dy, k, f = () => true) => fill(B.filter(f).map(([x, y, u, v]) => tips(x + dx, y + dy, u * k, v * k, 5)).join(''), c); q = 999; g.save(); g.shadowColor = '#05080c90'; g.shadowBlur = 5; g.shadowOffsetX = 3; g.shadowOffsetY = 5; lay(INK, 0.4, 0.8, 1.16); g.restore(); q = 999; lay(S[1], 0, 0, 1); lay(S[2], -0.8, -1.4, 0.82); lay(S[3], -1.4, -2.6, 0.62); lay(S[4], -2, -3.4, 0.4, (b, i) => i % 2 === 0); for (const [x, y] of B) if (r() < 0.55) { const u = x + sp(-5, 3), v = y + sp(-5, 1); fill(`M${u} ${v}q2 -3.400 4.600 -3.200q-1 3.200 -4.600 3.200Z`, r() < 0.5 ? S[5] : S[4]); }
}
const grassOwn = (x, y, k, n, S = MOSS, w = 11) => { seed(x * 5 + y); for (let i = 0; i < n; i++) { const u = x + (i / (n - 1 || 1) - 0.5) * 2 * w * k, h = sp(10, 23) * k, l = (u - x) * 0.7 + sp(-5, 7) * k, d = `M${u - 1.5 * k} ${y + 2}Q${u - 0.8 * k + l * 0.15} ${y - h * 0.6} ${u + l} ${y - h}Q${u + 1.6 * k + l * 0.3} ${y - h * 0.5} ${u + 1.5 * k} ${y + 2}`; line(d, INK, 1.3); fill(d, S[2 + (i * 3) % 4]); } };
const fernOwn = (x, y, k, S = LEAF, A = [-2.5, -2, -1.4, -0.8, -0.3]) => A.forEach((a, i) => at(x, y, k, () => { const L = 34 - Math.abs(i - 2) * 3, C = (u) => [u * L, -Math.sin(u * 2.3) * 9 * (Math.cos(a) < 0 ? -1 : 1) * 0.9]; for (const p of [0, 1]) for (let j = 1; j < 10; j++) { const [u, v] = C(j / 10), w = 8.5 * Math.sin(0.4 + j / 10 * 2.6) + 1; for (const s of [-1, 1]) { const d = `M${u - 1.4} ${v}Q${u + 1} ${v + s * w * 0.7} ${u + 4} ${v + s * w}Q${u + 3.4} ${v + s * w * 0.4} ${u + 1.6} ${v}Z`; p ? fill(d, S[s < 0 ? 5 - (i % 2) : 3]) : line(d, INK, 1.6); } } line(open([0, 0.2, 0.4, 0.6, 0.8, 1].map(C)), S[1], 1.3); }, a));
const shroomOwn = (x, y, k, a = 0, S = CAP) => at(x, y, k, () => { ff('M-3 2Q-1.500 -8 -2.400 -15H3Q2.400 -8 4 2Z', CREAM, 3, [], 2, 1.2); ff('M-10 -13Q0 -9 11 -13Q6 -16 0 -16T-10 -13Z', CREAM, 2, [['M-6 -13L-3 -16M-1 -12V-16M4 -12L3 -16', CREAM[0], 0.7]], 0, 1); ff('M-11 -13C-12 -21 -5 -27 1 -27C8 -27 13 -20 12 -13C5 -17 -4 -17 -11 -13Z', S, 3, [[ball(-3, -22, 1.8, 1.2), S[6]], [ball(4, -20, 1.5, 1.1), S[6]], [ball(-7, -17, 1.2, 0.9), S[6]]], 4, 1.3); }, a);
const shelfOwn = (x, y, k) => { for (const [u, v, s] of [[2, 12, 0.7], [-1, 0, 1]]) at(x + u * k, y + v * k, k * s, () => ff('M-13 0C-12 -8 10 -9 14 -1C10 5 -8 6 -13 0Z', ramp('#3a1c0c', '#b8763a', '#ffe0a0'), 3, [['M-12 1C-6 5 8 5 13 0', CREAM[6], 1.8], ['M-7 -4Q2 -7 9 -3', '#7c4320', 1]], 3, 1.2)); };
const flowerOwn = (x, y, k, c = '#f49ac0') => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; dot(x + Math.cos(a) * 2.6 * k, y + Math.sin(a) * 2.3 * k, 2.1 * k, i < 2 ? mix(c, '#5a1c4a', 0.3) : c); } dot(x, y, 1.3 * k, '#ffe27a'); };
const grass = wild(grassOwn), fern = wild(fernOwn), shroom = wild((...a) => { if (!outfit.look?.back) shroomOwn(...a); }), shelf = wild(shelfOwn), flower = wild(flowerOwn);
// A tapering limb of wood through some points; each is x, y, width.
function wood(l, S = BARK, o = {}) {
  const C = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), A = [], B = [], M = [], K = []; for (let i = 0; i + 1 < l.length; i++) for (let j = 0; j < 8; j++) { const p = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(l.length - 1, i + 2)]]; M.push([0, 1, 2].map((z) => C(p[0][z], p[1][z], p[2][z], p[3][z], j / 8))); } M.push(l.at(-1));
  M.forEach((p, i) => { const a = M[Math.max(0, i - 1)], b = M[Math.min(M.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / h * p[2] / 2, v = (b[0] - a[0]) / h * p[2] / 2; A.push([p[0] + u, p[1] + v]); B.push([p[0] - u, p[1] - v]); K.push([u, v]); }); const lane = (z, a = 0, b = 1) => open(M.slice(Math.floor(a * M.length), Math.ceil(b * M.length)).map((p, i) => { const k = K[Math.floor(a * M.length) + i]; return [p[0] + k[0] * z, p[1] + k[1] * z]; }));
  ff(poly([...A, ...B.reverse()]), S, 3, [[lane(-0.35, 0.05, 0.7), S[1], 1.3], [lane(0.3, 0.2, 0.95), S[1], 1.1], [lane(0.62, 0, 0.5), S[1], 0.9], [lane(-0.02, 0.1, 0.6), S[5], 0.9]], o.k ?? 3.5, 1.4);
}
const vineOwn = (d, w, L) => { line(d, INK, w + 1.4); line(d, LEAF[1], w); for (const [x, y, a, s] of L) at(x, y, s, () => { ff('M0 0C-6 -4 -7 -10 -4 -14C-2 -13 0 -14 0 -17C4 -15 7 -10 5 -5C4 -2 2 0 0 0Z', LEAF, 3, [['M0 0Q0 -8 0 -15', LEAF[1], 0.8]], 2.4, 1.1); }, a); };
const vine = wild(vineOwn);
// A pad of leaves: small round clumps from the back to the front, each dark below and sunlit on its upper left.
function pad(x, y, a, b, s) {
  seed(s); const D = []; for (let i = 0; i < 11; i++) { const u = i / 11 * 6.283 + sp(-0.2, 0.2), z = sp(0.56, 0.72); D.push([x + Math.cos(u) * a * z, y + Math.sin(u) * b * z, a * sp(0.27, 0.4), b * sp(0.42, 0.62)]); } for (let i = 0; i < 4; i++) D.push([x + sp(-0.35, 0.35) * a, y + sp(-0.3, 0.35) * b, a * sp(0.26, 0.36), b * sp(0.4, 0.55)]);
  const o = q; fill(D.map((p) => tips(p[0] + 0.3, p[1] + 0.6, p[2] * 1.13, p[3] * 1.15, 6)).join(''), INK); q = o; D.sort((p, z) => p[1] - z[1]);
  for (const [u, v, c, d] of D) { const low = Math.max(0, Math.min(0.62, ((v - y) / b * 0.55 + (u - x) / a * 0.3))), T = LEAF.map((k) => mix(k, LEAF[1], low)); fill(tips(u + 1.5, v + 2.4, c, d, 6), mix(LEAF[0], LEAF[1], 0.45)); fill(tips(u, v, c * 0.96, d * 0.94, 6), T[2]); fill(tips(u - 1, v - 1.8, c * 0.74, d * 0.66, 5), T[3]); fill(tips(u - 2.2, v - 3.2, c * 0.46, d * 0.38, 4.5), T[4]); for (let i = 0; i < 4; i++) { const X = u + sp(-0.8, 0.4) * c, Y = v + sp(-0.85, 0.2) * d; fill(`M${X} ${Y}q1.600 -3 4.200 -2.800q-0.800 3 -4.200 2.800Z`, i ? T[5] : T[6]); } }
  for (let i = 0; i < a * 0.42; i++) { const u = r() * 6.283, z = sp(0.15, 0.95); flower(x + Math.cos(u) * a * z, y + Math.sin(u) * b * z, sp(0.55, 0.95)); }
}

// ---------- the old temple, still stuck to him ----------
const block = (a, S = RUIN, o = {}) => stone(a, S, { k: 0.86, c: 0, ...o });
const meander = (x, y, n, w, S = RUIN) => { let d = `M${x} ${y + w}`; for (let i = 0; i < n; i++) d += `v${-w}h${w}v${w * 0.66}h${-w * 0.45}v${-w * 0.3}m${w * 0.45} ${w * 0.3}m0 ${w * 0.34}h${w * 0.45}`; g.save(); g.translate(0.8, 1); line(d, S[6], 1.9); g.restore(); line(d, S[0], 1.9); };
const column = (x, y, k, rot, S) => at(x, y, k, () => { stone([-19, 6, -18, -46, -13, -60, -5, -52, 3, -64, 9, -50, 17, -54, 19, 6], S, { k: 0.95, c: 0, s: 4 }); for (const u of [-13, -6.5, 0, 6.5, 13]) { line(`M${u} 2V${-46 - (u === 0 ? 8 : 0)}`, S[1], 2.4); line(`M${u + 1.8} 2V-45`, S[5], 1); } block([-25, 14, -25, 4, 25, 4, 25, 14], S, { s: 2 }); block([-30, 24, -30, 13, 30, 13, 30, 24], S, { s: 3 }); }, rot);

// ---------- the body ----------
const CX = 54, CY = -174, FIRE = [CX, CY, 165];
// A stone hand on its knuckles. 0,0 is the middle of its foot on the ground.
const fist = (...a) => wear('weapon', () => fistOwn(...a), a); function fistOwn(x, y, k, S, S2, kx = k) {
  at(x, y, k, () => {
    stone([34, -62, 54, -58, 66, -36, 62, -14, 46, -6, 34, -24], S2, { s: 31, t: 2.6 });
    stone([-56, -58, -36, -84, 20, -86, 46, -66, 52, -34, 40, -22, -48, -22, -60, -38], S, { s: 12, c: 2 });
    for (const [i, u] of [[0, -58], [1, -30], [2, -1], [3, 26]]) { const w = 28 - (i === 3) * 2; stone([u + 1, -22, u + 4, -44 - (i % 2) * 3, u + w - 5, -46, u + w, -26, u + w - 2, -18, u + 2, -17], i % 2 ? S2 : S, { s: 40 + i, c: 0, t: 3.3, k: 0.6 }); stone([u + 2, -20, u + w - 1, -20, u + w - 1, -5, u + w - 6, 1, u + 5, 1, u, -5], i % 2 ? S2 : S, { s: 50 + i, c: 0, t: 2.5, k: 0.66 }); }
    stone([44, -42, 60, -36, 64, -18, 54, -6, 40, -8, 36, -24], S2, { s: 61, c: 0, t: 3 });
  }, 0, kx);
}
function leg(x, S, S2, s) { // a short pillar; x is the middle
  stone([x - 36, -112, x + 30, -114, x + 40, -84, x + 30, -58, x - 28, -56, x - 42, -82], S, { s: s + 1, t: 2.6 }); fill(`M${x - 24} -62H${x + 24}V-46H${x - 24}Z`, INK);
  stone([x - 30, -58, x - 12, -66, x + 24, -62, x + 36, -44, x + 32, -18, x - 32, -16, x - 38, -38], S2, { s: s + 2, t: 2.9 });
}
function foot(x, S, S2, s) { stone([x - 46, -4, x - 42, -24, x - 20, -32, x + 26, -30, x + 44, -20, x + 48, 0, x - 44, 1], S, { s: s + 3, t: 2.8 }); for (let i = 0; i < 3; i++) stone([x - 8 + i * 22, 1, x - 10 + i * 22, -13, x - 2 + i * 22, -20, x + 9 + i * 22, -18, x + 13 + i * 22, -7, x + 12 + i * 22, 2], i % 2 ? S : S2, { s: s + 5 + i, c: 0, t: 3 }); }

function heart(t) { // the fire inside him, shut behind heavy plates that fit tight: only thin cracks give it away
  const b = 0.86 + Math.sin(t * 2.6) * 0.14, C = [53, -174], E = [[49, -187, 51, -207, 44, -225, 47, -254], [60, -179, 77, -184, 94, -197, 120, -202], [61, -167, 78, -160, 92, -147, 120, -145], [50, -164, 39, -144, 43, -128, 38, -102], [45, -172, 28, -170, 12, -162, -10, -165], [46, -182, 27, -191, 13, -200, -10, -202]], far = [[120, -254], [], [120, -102], [-10, -102], [], [-10, -254]], back = (a) => pts(a).reverse().flat();
  g.save(); g.beginPath(); g.rect(-8, -252, 126, 148); g.clip(); fill('M-10 -254H120V-102H-10Z', '#1a0a06'); E.forEach((e, i) => stone([...C, ...e, ...far[i], ...back(E[(i + 1) % 6])], [WARM, SLATE, GREY, WARM, GREY, WARM][i], { s: 140 + i, t: 2.7, c: i % 2, k: 0.78, hot: FIRE, heat: 0.6, w: 1.2 }));
  E.forEach((e, i) => vein([...C, ...e.slice(0, i % 2 ? 6 : 8)], [2.6, 2.3, 2.8, 2.4, 2.1, 2.7][i])); for (const [a, w] of [[[51, -207, 60, -213, 63, -224], 1.4], [[78, -160, 90, -164, 100, -161], 1.4], [[39, -144, 28, -139, 24, -129], 1.5], [[27, -191, 20, -183, 10, -183], 1.3]]) vein(a, w); g.restore();
  glow(CX, CY, 62 * b, HOT[3], 0.26 * b); glow(CX, CY, 12, HOT[4], 0.3 * b);
}

const head = (...a) => wear('helm', () => headOwn(...a)); function headOwn(t) { // a boulder that woke up: a shelf of brow, two burning cuts, and a jaw like a doorstep
  const S = GREY, p = (a, v, c) => { const l = pts(a), d = poly(l); fill(d, c ?? tone(S, v)); line(d, c ?? tone(S, v), 0.7); };
  // the jaw: one wide block, broader than the skull, its top edge the only mouth he has
  stone([-62, 18, -30, 24, 40, 22, 66, 14, 74, 30, 66, 54, 42, 66, -26, 68, -58, 56, -70, 36], S, { s: 15, t: 2.7, c: 1, k: 0.78, hot: [-60, 130, 130], heat: 0.7 });
  p([-34, 60, 40, 59, 34, 65, -24, 67], 1.5); for (const [u, v, w] of [[-40, 42, 2.4], [8, 50, 2], [48, 38, 2.2], [26, 34, 1.6]]) fill(`M${u} ${v}l${w * 1.6} ${-w * 0.7}l${w * 0.4} ${w}l${-w * 1.5} ${w * 0.5}Z`, S[1]);
  seam([-66, 38, -48, 42, -38, 36, -20, 46, -10, 42], 4.4); seam([68, 30, 52, 38, 42, 32, 28, 40], 4);
  // the skull: squat and square, wider than it is tall
  stone([-66, -24, -60, -50, -34, -64, 34, -64, 60, -48, 68, -20, 64, 18, 40, 25, -34, 27, -62, 20], S, { s: 21, t: 2.6, c: 0, k: 0.9 });
  p([-64, -20, -44, -24, -38, 8, -44, 24, -61, 18], 2.2); p([-38, 8, -20, 13, 4, 14, 0, 25, -34, 26, -44, 22], 3.7); p([-38, 8, -20, 13, -24, 18, -42, 15], 4.7); p([34, 13, 52, 8, 62, 2, 62, 17, 40, 24, 34, 24], 2.2);
  line('M-60 20L-34 26L40 24.500L63 17', INK, 2.6); line('M-56 23.500L-33 29L38 27.500', S[6], 1);
  const eye = (a, b, x, y, R) => { fill(poly(pts(a)), '#120604'); line(poly(pts(a)), INK, 1.8); fill(poly(pts(b)), HOT[3]); g.save(); g.clip(new Path2D(poly(pts(b)))); fill(ball(x, y, R * 1.25, R * 0.42), HOT[4]); fill(ball(x, y, R * 0.85, R * 0.28), HOT[5]); fill(ball(x, y, R * 0.42, R * 0.2), '#ffffff'); g.restore(); line(poly(pts(b)), HOT[1], 1); };
  eye([-31, -24, -6, -16, 10, -6, 8, 6, -4, 11, -18, 9, -31, 0], [-25, -10.5, -8, -8, 6, 0, 0, 4, -13, 3.5], -6, -2, 9); eye([28, -6, 42, -16, 58, -22, 57, -4, 47, 6, 31, 6], [32, 0, 43, -7, 55, -10.5, 51, -2, 42, 2], 43, -4, 7.5);
  const f = 0.88 + Math.sin(t * 5) * 0.06 + Math.sin(t * 8.3) * 0.06; glow(-7, -1, 27, HOT[3], 0.75 * f); glow(43, -3, 22, HOT[3], 0.6 * f);
  // a stub of a nose: just a broken wedge under the brow
  p([12, -14, 27, -14, 33, 12, 27, 18, 9, 18, 5, 12], 2.4); p([12, -14, 20, -14, 20, 10, 5, 12], 4.2); p([5, 12, 20, 10, 33, 12, 27, 18, 9, 18], 1.2); line('M12 -12L5 12L9 18L27 18L33 12L27 -12', INK, 1.4); line('M20 -12V9', S[6], 1.4);
  // the brow: a great shelf of rock jutting over the eyes
  stone([-72, -30, -62, -50, -30, -46, 10, -50, 40, -48, 66, -50, 78, -30, 70, -13, 42, -10, 20, -7, -4, -10, -38, -12, -66, -14], S, { s: 33, t: 3.3, c: 0, k: 0.66 });
  crackAt(-34, -46, 1.1, 26, S, 1.8); crackAt(54, -47, 1.8, 20, S, 1.5); vein([22, -50, 19, -40, 24, -33, 20, -24, 22, -16], 2.3); vein([-54, 8, -48, 14, -52, 24, -45, 34, -48, 44], 2.4); glow(21, -36, 14, HOT[3], 0.3);
  moss([-64, -44, -54, -58, -32, -67, 34, -68, 58, -54], 14, MOSS, 3); grass(-10, -68, 0.8, 7); grass(28, -68, 0.62, 5); shroom(-36, -63, 0.6, -0.3); shroom(-26, -66, 0.42, 0.1); moss([-68, 34, -56, 28], 8, MOSS, 8);
}

function shoulder(t) { // near shoulder: a boulder with a corner of the temple built into it
  stone([-186, -262, -176, -306, -138, -328, -92, -320, -62, -290, -60, -248, -82, -216, -128, -204, -170, -220], GREY, { s: 71, c: 2, k: 0.74 });
  block([-176, -300, -140, -326, -106, -322, -104, -304, -138, -306, -170, -282], RUIN, { s: 9 }); block([-171, -282, -139, -305, -118, -304, -121, -282, -148, -278, -167, -260], RUIN, { s: 10, t: 2.7 }); block([-119, -304, -84, -304, -80, -282, -120, -282], RUIN, { s: 11, t: 2.6 });
  at(-128, -246, 0.94, () => { stone([-34, -30, 4, -36, 32, -22, 36, 6, 16, 30, -18, 30, -38, 8], SLATE, { s: 72, c: 0, k: 0.84 }); line(ball(0, -2, 22), SLATE[0], 2.4); g.save(); g.translate(0.8, 1.2); line(ball(0, -2, 22), SLATE[6], 1); g.restore(); for (let i = 0; i < 12; i++) { const a = i * 0.5236; line(`M${Math.cos(a) * 24.5} ${-2 + Math.sin(a) * 24.5}L${Math.cos(a) * 28} ${-2 + Math.sin(a) * 28}`, SLATE[0], 2); } rune(0, -2, 1.5, 5, t, SLATE); });
}
function nearArm(t) {
  const A = strike(-0.42, 0) + pose.far * 0.3, B = strike(-0.6, 0), sink = pose.hit ? 0 : Math.max(0, ...[-206, -90].map((x) => (x + 122) * Math.sin(A) + 262 * Math.cos(A) - 262));
  turn(-122, -262, A, pose.fl * 0.8 + sink);
  stone([-150, -236, -98, -240, -112, -170, -132, -134, -186, -140, -184, -190], deep(SLATE, 0.4), { s: 85, c: 0, t: 2.4 }); stone([-178, -240, -98, -232, -92, -198, -112, -160, -166, -150, -204, -172, -206, -212], WARM, { s: 81, c: 2 }); moss([-190, -206, -176, -232], 9, MOSS, 9);
  turn(-162, -164, B); stone([-188, -176, -134, -178, -124, -130, -130, -86, -182, -84], deep(SLATE, 0.4), { s: 86, c: 0, t: 2.4 });
  stone([-206, -168, -176, -190, -130, -182, -106, -154, -124, -134, -198, -136], SLATE, { s: 82, c: 0, t: 2.8 }); // elbow
  fist(-146, 0, 1.06, GREY, WARM);
  stone([-204, -146, -176, -160, -122, -152, -98, -124, -96, -88, -112, -72, -190, -70, -210, -100], GREY, { s: 83, c: 2 });
  block([-204, -92, -150, -84, -96, -94, -94, -74, -150, -64, -202, -72], RUIN, { s: 84, t: 2.8 }); for (let i = 0; i < 6; i++) { const x = -194 + i * 17, y = -80 + Math.sin(i / 5 * 3.14) * 7; line(`M${x} ${y - 5}l5 5l-5 5l-5 -5Z`, RUIN[0], 1.7); }
  rune(-172, -118, 1.15, 0, t, GREY); rune(-146, -116, 1.2, 1, t, GREY); rune(-120, -112, 1.1, 3, t, GREY); seam([-176, -158, -166, -146, -172, -138, -158, -132], 4); seam([-206, -100, -192, -98, -184, -88, -168, -86], 3.6); glass([[-206, -138], [-174, -154], [-126, -148], [-98, -122]], 5, 42, 12); chained([[-198, -147], [-178, -143], [-152, -141], [-128, -141], [-113, -143]], 8.5); chained([[-100, -84], [-90, -62], [-94, -38], [-84, -14]], 8); moss([-206, -142, -178, -161, -140, -157], 13, MOSS, 21); shelf(-200, -112, 0.7); fern(-196, -72, 0.55);
  done(); done();
}
function farArm(t) {
  const S = deep(GREY, 0.36, '#0d1424'), W = deep(WARM, 0.36, '#0d1424'), L = deep(SLATE, 0.3, '#0d1424'), M = deep(MOSS, 0.3), R = deep(RUIN, 0.34, '#0d1424');

  { const A = strike(-0.55, 0) + pose.near * 0.3; turn(190, -250, A, pose.nl * 0.8 + (pose.hit ? 0 : Math.max(0, ...[160, 285].map((x) => (x - 190) * Math.sin(A) + 250 * Math.cos(A) - 250)))); } stone([176, -240, 232, -240, 256, -140, 196, -136], deep(SLATE, 0.55), { s: 95, c: 0, t: 2.2 }); stone([172, -236, 224, -240, 252, -208, 254, -172, 226, -156, 188, -172], W, { s: 91, hot: [90, -174, 190] }); fist(220, 0, 0.98, S, W, 0.9); stone([192, -160, 224, -178, 258, -168, 278, -132, 276, -92, 258, -70, 190, -70, 176, -96, 178, -134], S, { s: 92, c: 2, hot: [90, -164, 190] }); block([176, -94, 226, -84, 276, -94, 276, -74, 226, -64, 178, -74], R, { s: 93, t: 2.8 }); rune(208, -122, 1.1, 4, t, S); rune(238, -120, 1.1, 6, t, S); moss([206, -170, 234, -178, 262, -162], 11, M, 31); done();
  stone([146, -262, 164, -300, 206, -306, 240, -280, 246, -240, 222, -212, 176, -212, 150, -230], S, { s: 94, c: 2, hot: [90, -174, 170] }); moss([166, -300, 204, -308, 236, -284], 15, M, 32); grass(222, -296, 0.8, 6, M); fern(182, -304, 0.6, deep(LEAF, 0.3));
}
// He goes on all fours: a long hill of a back, the fire in his side, the head carried low in front.
function golem(t) {
  const h = pose.hit, rear = strike(-0.3, 0), HOTS = [-38, -168, 165], DG = deep(GREY, 0.42, '#0d1424'), DW = deep(WARM, 0.42, '#0d1424'), DS = deep(SLATE, 0.45, '#0d1424');
  const lean = (low = 0) => { turn(-140, -40, rear); g.translate(0, low); }; g.save(); g.translate(-34, 0);
  lean(); at(22, 0, 0.77, () => farArm(t)); done();
  at(50, 0, 0.74, () => step([-54, -96], [-48, -22], pose.far * 0.6, pose.fl, () => at(-52, 0, 1, () => leg(0, DG, DW, 200), 0, 1.3), () => at(-46, 0, 1.06, () => foot(0, DG, DW, 210), 0, 1.14)), 0, 0.92);
  lean(34); g.translate(100, -90); g.scale(0.72, 0.82); g.translate(-100, 90);
  if (green()) column(18, -300, 1, 0.12, deep(RUIN, 0.12, '#0d1424'));
  fill('M-196 -130L-190 -230L-120 -284L10 -290L104 -262L150 -200L110 -100L-60 -88Z', '#0c0d14');
  stone([96, -270, 150, -270, 196, -226, 190, -150, 130, -128, 84, -170], DS, { s: 112, t: 2.6 }); // neck
  at(-92, 6, 1, () => heart(t));
  // the hill of his back
  stone([-206, -196, -190, -250, -140, -290, -74, -296, -56, -240, -88, -218, -150, -200], SLATE, { s: 101, c: 2 }); stone([42, -292, 104, -274, 142, -232, 116, -186, 62, -196, 36, -240], WARM, { s: 103, t: 2.7 }); stone([-84, -298, -20, -310, 48, -298, 62, -250, 24, -224, -40, -222, -76, -234], GREY, { s: 102, c: 1 });
  at(6, -258, 0.9, () => { for (const [c, w, d] of [[GREY[6], 1.2, 1.2], [GREY[0], 2.4, 0]]) { g.save(); g.translate(d, d); let e = ''; for (let i = 0; i < 40; i++) { const a = i * 0.36, u = 1.5 + i * 0.36; e += `${i ? 'L' : 'M'}${Math.cos(a) * u} ${Math.sin(a) * u}`; } line(e, c, w); for (let i = 0; i < 9; i++) { const a = -3.3 + i * 0.44; line(`M${Math.cos(a) * 19} ${Math.sin(a) * 19}L${Math.cos(a) * 25} ${Math.sin(a) * 25}`, c, w); } g.restore(); } });
  for (const [a, w] of [[[-198, -196, -184, -212, -188, -230, -172, -246, -176, -262], 5], [[-60, -298, -52, -280, -62, -264, -48, -246, -54, -228], 5], [[-140, -288, -128, -272, -134, -256, -118, -244], 4]]) seam(a, w);
  // his side
  stone([-150, -124, -96, -134, -72, -130, -36, -112, -44, -80, -110, -74, -160, -88], WARM, { s: 105, t: 2.8, hot: HOTS }); stone([-36, -112, 4, -134, 50, -130, 96, -120, 82, -84, 20, -74, -46, -80], SLATE, { s: 106, t: 2.7, hot: HOTS });
  stone([-216, -208, -152, -230, -78, -230, -70, -206, -88, -182, -80, -152, -98, -124, -150, -112, -208, -128], GREY, { s: 107, c: 2, hot: HOTS, heat: 1.15 }); stone([-18, -232, 60, -238, 116, -200, 104, -134, 40, -114, 6, -134, -4, -158, 12, -184, -10, -204], GREY, { s: 108, t: 2.6, hot: HOTS, heat: 1.1 });
  at(-92, 6, 1, () => { for (const [a, w] of [[[12, -192, -2, -197, -8, -190, -20, -194, -28, -188, -42, -193], 3.6], [[-8, -190, -12, -180, -22, -177], 1.8], [[10, -152, -2, -150, -10, -157, -22, -153, -34, -158], 3], [[96, -160, 108, -165, 114, -158, 128, -163, 140, -157], 3.2], [[114, -158, 118, -149, 127, -147], 1.6], [[54, -122, 51, -113, 58, -106, 54, -97], 2.6]]) vein(a, w * 0.62); });
  rune(-168, -200, 1.05, 4, t, GREY); rune(-136, -206, 1, 6, t, GREY);
  glass([[-212, -146], [-160, -128], [-96, -118], [-30, -122], [40, -134], [112, -158]], 8, 54, 14); glass([[-84, -232], [-52, -252], [-40, -280], [-16, -304]], 4, 46, 12); // round his belly, and over his back
  chained([[-216, -152], [-150, -122], [-90, -110], [-26, -110], [40, -122], [114, -156]], 12); chained([[-128, -296], [-104, -246], [-62, -204], [-4, -172], [56, -150], [116, -140]], 12); // crossed over his side
  // the meadow on his back
  moss([-204, -214, -190, -250, -166, -276, -138, -292, -106, -300], 24, MOSS, 51); moss([-74, -301, -20, -311, 46, -300, 74, -286, 104, -274, 128, -252], 20, MOSS, 53); moss([-118, -297, -96, -303, -72, -303], 18, MOSS, 52); grass(-92, -303, 1.05, 9); flower(-104, -298, 1.25); flower(-78, -300, 1.1); fern(-64, -304, 0.7);
  fern(-168, -272, 0.95); fern(-34, -306, 0.8); fern(110, -268, 0.7); grass(-190, -250, 0.9, 7); grass(-6, -309, 1, 9); grass(30, -302, 0.8, 7); grass(-116, -297, 0.7, 5); shroom(8, -308, 1, 0.1); shroom(22, -304, 0.68, 0.3); shroom(-7, -311, 0.55, -0.25); shroom(-148, -286, 0.75, -0.2); for (const [x, y] of [[-24, -304], [74, -284], [-182, -244], [-132, -290], [40, -294]]) flower(x, y, 1.25);
  done();
  // near hind leg, folded under him
  at(56, 0, 0.76, () => step([-152, -120], [-150, -22], pose.near * 0.6, pose.nl, () => { at(-150, 0, 1, () => leg(0, GREY, SLATE, 220), 0, 1.36); stone([-210, -150, -190, -182, -146, -190, -108, -170, -94, -128, -104, -90, -194, -86, -212, -112], GREY, { s: 121, c: 2, t: 3 }); block([-206, -92, -158, -86, -98, -96, -98, -76, -156, -66, -204, -74], RUIN, { s: 84, t: 2.8 }); for (let i = 0; i < 6; i++) { const x = -194 + i * 17, y = -80 + Math.sin(i / 5 * 3.14) * 6; line(`M${x} ${y - 5}l5 5l-5 5l-5 -5Z`, RUIN[0], 1.7); } rune(-160, -132, 1.35, 3, t, GREY); seam([-156, -188, -146, -176, -154, -166, -140, -156, -132, -160], 4.6); seam([-96, -126, -112, -122, -118, -108, -134, -102], 4.2); seam([-210, -114, -196, -120, -190, -108, -178, -100], 4); glass([[-212, -148], [-186, -172], [-146, -182], [-104, -164]], 5, 48, 13); chained([[-202, -166], [-180, -158], [-150, -155], [-124, -158], [-107, -165]], 10); moss([-210, -152, -190, -184, -150, -192, -122, -180], 13, MOSS, 21); fern(-198, -170, 0.6); }, () => at(-148, 0, 1.08, () => foot(0, GREY, WARM, 230), 0, 1.2)), 0, 0.92);
  lean();
  at(188, 0, 0.77, () => { nearArm(t); shoulder(t); moss([-184, -276, -176, -308, -140, -330, -94, -324], 17, MOSS, 61); fern(-160, -318, 0.8); grass(-122, -328, 0.9, 7); vine('M-84 -318C-66 -296 -80 -270 -66 -250C-56 -234 -70 -214 -62 -196', 2, [[-74, -300, 1.9, 0.8], [-76, -278, -1.7, 0.75], [-68, -254, 2, 0.8], [-62, -236, -1.4, 0.7], [-66, -214, 2.1, 0.7], [-62, -197, 3.1, 0.75]]); });
  at(180, -170, 0.82, () => head(t), -rear * 0.7);
  done();
  if (h > 0.85 && h < 1.6) { g.save(); g.translate(150, 0); // the ground breaks under his fists
    const o = h < 1 ? 1 : 1 + (h - 1) * 1.2; for (const d of ['M-66 2L-88 7L-104 3L-132 10', 'M70 2L96 8L112 3L146 11L168 7', 'M40 6L62 14L88 13']) lava(d, 2.6); glow(6, 0, 130, HOT[3], 0.4);
    for (let i = 0; i < 16; i++) { const e = i < 8 ? -1 : 1, u = (i * 29 % 31) / 31, l = (70 + u * 85) * o, x = 6 + e * l, y = -6 - ((i * 47) % 78) * (1.1 - u * 0.5) * o, s = 4 + (i * 7) % 8; stone([x - s, y, x - s * 0.5, y - s, x + s * 0.5, y - s * 0.9, x + s, y + s * 0.1, x + s * 0.2, y + s * 0.8], i % 3 ? GREY : WARM, { c: 0, smooth: 1, w: 1.3, s: i + 300 }); }
  g.restore(); }
  g.restore();
}
export const hero = { size: [760, 520], air: ['#fff0c4', '#101c3c', '#ffe6a8'], draw: golem };
export const dye = { L: [GREY], D: [SLATE, WARM], H: [RUIN], G: [HOT] }; // what shop items may recolour: main, dark, trim, light, glow
