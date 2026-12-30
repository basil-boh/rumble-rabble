// The Golem's shop pieces, all growing out of his own stone. Each set is another kind: 0 broken slate, 1 mossy slabs with the first black glass coming through, 2 split geodes, 3 dark stone tipped and veined with gold, 4 blades of black glass, 5 volcanic glass with magma in it, and chains.
import { ramp, at, line, fill, dot, ball, ff, g, glow as shine } from './mobkit.js';
import { glow, gem, crystal, horn } from './regalia.js';
import { stone, vein, mossOwn as moss } from './hero-golem.js';
const { sin, PI } = Math, INK = '#08070c';
const SLATE = ramp('#161b24', '#66727f', '#b8c3ca'), CLAY = ramp('#1f1d1e', '#6e6a66', '#bdb6aa');
const GOLD = ramp('#3a1c06', '#dca22c', '#fff0a8'), SLAB = ramp('#141824', '#59627a', '#c6cede'), GLASS = ramp('#020104', '#17131f', '#8a78b4'), NIGHT = ramp('#0c0f18', '#3a4258', '#9aa6c0'), ROCK = ramp('#0c0708', '#3a2a2a', '#94786c'), LAVA = ramp('#6a1402', '#ff7a14', '#ffe48a');

// ---------- the pieces everything is built from ----------
// A spine of rock, broken along its edges, that leans to b at the tip. o.blunt: broken off short; o.tip: metal on the point; o.vein: what shines in the cracks.
const spine = (x, y, r, l, w, b, S, o = {}) => at(x, y, 1, () => {
  const N = 6, n = Math.abs(Math.round(x * 3 + l)), jag = (i) => ((i * 37 + n * 13) % 10) / 10 - 0.5, C = (u) => [b * u * u, -l * u], W = (u) => (o.blunt ? w * 1.12 * (1 - 0.77 * u) ** 0.9 : w * (1 - u) ** 0.72), J = (A) => A.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), side = (k) => Array.from({ length: N + (o.blunt ? 1 : 0) }, (_, i) => { const u = i / N + (i ? jag(i * k + 9) * 0.06 : 0); return [C(u)[0] + k * W(u) * (1 + jag(i * 3 + k) * (o.blunt ? 0.6 : 0.34)), C(u)[1] + (i ? jag(i + k) * 5 : 6)]; });
  const L = side(-1), R = side(1), T = [C(1)[0] - (o.blunt ? w * 0.16 : 0), C(1)[1] - (o.blunt ? w * 0.3 : 0)], mid = Array.from({ length: N + (o.blunt ? 1 : 0) }, (_, i) => [C(i / N)[0] + w * (0.12 + jag(i + 4) * 0.3) * (1 - i / N), C(i / N)[1] + (i ? 0 : 6)]), more = [[`M${J([...mid, T, ...[...R].reverse()])}Z`, S[1]]];
  for (let i = 0; i < L.length - 1; i++) { more.push([`M${J([L[i], mid[i], L[i + 1]])}Z`, S[i % 2 ? 4 : 3]], [`M${J([mid[i], mid[i + 1], L[i + 1]])}Z`, S[i % 2 ? 3 : 5]]); if (i % 2) more.push([`M${J([mid[i], R[i], mid[i + 1]])}Z`, S[2]]); }
  more.push([`M${J([...mid, T])}`, S[5], 1.2], [`M${J([L[1], L[2], L[3]])}`, S[6], 1.8]);
  if (o.tip) { const a = C(0.62), q = w * 1.2, d = `M${J([[a[0] - q, a[1] + 5], [a[0] - q * 0.35, a[1] - 5], [a[0], a[1] + 7], [a[0] + q * 0.4, a[1] - 4], [a[0] + q, a[1] + 4], [T[0] + q, T[1] - 4], [T[0] - q, T[1] - 4]])}Z`; more.push([d, o.tip[3]], [`M${J([C(0.52), T, [T[0] + q, T[1]], [a[0] + q, a[1] + 8]])}Z`, o.tip[2]], [d, INK, 1.6], [`M${J([C(0.68), T])}`, o.tip[6], 1.6]); }
  ff(`M${J([...L, T, ...[...R].reverse()])}Z`, S, 3, more, 0, 1.5);
  if (o.vein && l > 40) { const e = o.tip ? 0.52 : 0.8, V = [0, 0.18, 0.36, 0.55, 0.76, 1].map((u, i) => [C(u * e)[0] + (i % 2 ? 1 : -1) * W(u * e) * 0.24, C(u * e)[1]]); crack(`M${J(V)}`, w * 0.16, o.vein); crack(`M${J([V[1], [V[1][0] - w * 0.4, V[1][1] - l * 0.1]])}M${J([V[2], [V[2][0] + w * 0.42, V[2][1] - l * 0.08]])}`, w * 0.11, o.vein); glow(...V[2], w * 2.2, o.glow, 0.45); } if (o.tip) glow(...C(0.85), w * 1.5, o.glow, 0.5);
}, r);
const ridge = (A, S, o) => A.forEach((a, i) => spine(...a, S[i % S.length], o)); // the outer ones first, the tallest in front
const cap = (S, n) => stone([-52, 12, -44, -10, -20, -20, 14, -20, 42, -10, 52, 10, 26, 26, -24, 26], S, { s: n, c: 2, t: 3.2, k: 0.66 });
const brow = (S, n) => stone([-64, 16, -56, -4, -28, -12, 0, -4, 28, -12, 56, -4, 64, 16, 0, 22], S, { s: n, c: 1, t: 3.2, k: 0.7 });
// A stone egg broken open: pale and violet rings inside the shell, crystals growing out of the hollow.
const geode = (x, y, r, rot, c, m, h) => at(x, y, 1, () => {
  const e = r * 0.4; ff(ball(0, 0, r * 1.1, e * 1.25), c.L, 4, [], 3, 1.5); fill(ball(0, 0, r * 0.97, e * 1.06), '#f3e9ff'); fill(ball(0, 0, r * 0.88, e * 0.94), c.T[4]); fill(ball(0, 0, r * 0.78, e * 0.82), c.T[2]); fill(ball(0, 0, r * 0.68, e * 0.7), c.T[0]);
  const L = Array.from({ length: m }, (_, i) => i).sort((a, b) => Math.abs(b - (m - 1) / 2) - Math.abs(a - (m - 1) / 2)); for (const i of L) { const u = m < 2 ? 0 : i / (m - 1) * 2 - 1; crystal(u * r * 0.56, e * 0.3 - (1 - Math.abs(u)) * 3, u * 0.62, h * (1 - Math.abs(u) * 0.42) * (i % 2 ? 0.84 : 1), r * 0.15 + 2, i % 3 === 1 ? c.G : c.T); }
  const P = [-1.1, 0.02, -1.02, 0.42, -0.72, 0.86, -0.2, 1.04, 0.36, 0.98, 0.84, 0.66, 1.06, 0.3, 1.1, 0.02].map((v) => v * r); stone([...P, r * 0.72, e * 0.86, r * 0.24, e * 1.16, -r * 0.28, e * 1.14, -r * 0.74, e * 0.84], c.D, { s: Math.round(r), c: 2, t: 3.1, k: 0.8 });
  const lip = `M${-r * 0.98} ${e * 0.2}Q${-r * 0.8} ${e * 0.98} 0 ${e * 1.08}Q${r * 0.8} ${e * 0.98} ${r * 0.98} ${e * 0.2}`; line(lip, INK, r * 0.13 + 2); line(lip, '#f3e9ff', r * 0.13); line(lip, c.T[4], r * 0.055); glow(0, -h * 0.35, r * 1.5, c.glow, 0.5);
}, rot);
// A long curved splinter of black glass, bright along its cutting edge.
const shard = (x, y, r, l, w, b, c) => at(x, y, 1, () => { const Z = c.S ?? GLASS; const d = `M${-w} 4C${-w * 1.25} ${-l * 0.42} ${b * 0.2 - w * 0.7} ${-l * 0.74} ${b} ${-l}C${b * 0.45 + w * 0.5} ${-l * 0.72} ${w * 1.25} ${-l * 0.4} ${w} 4Z`, ridge = `M${w * 0.1} 4C${w * 0.05} ${-l * 0.42} ${b * 0.3} ${-l * 0.74} ${b} ${-l}`; ff(d, Z, 3, [[`${ridge}C${b * 0.45 + w * 0.5} ${-l * 0.72} ${w * 1.25} ${-l * 0.4} ${w} 4Z`, Z[1]], [`M${-w * 0.7} ${-l * 0.12}L${w * 0.02} ${-l * 0.3}L${-w * 0.75} ${-l * 0.46}Z`, Z[4]], [ridge, Z[5], 1.3], [`M${-w * 0.62} ${-l * 0.5}Q${b * 0.2 - w * 0.4} ${-l * 0.74} ${b * 0.7} ${-l * 0.9}`, '#ffffff', 1.5]], 0, 1.4); const e = `M${w} 2C${w * 1.25} ${-l * 0.4} ${b * 0.45 + w * 0.5} ${-l * 0.72} ${b} ${-l}`; line(e, c.T[2], 3.6); line(e, c.T[5], 1.4); }, r);
// Black glass growing along a path on his own body: a dark seam with splinters fanning out of it, longest in the middle.
const VIOLET = { T: ramp('#24083a', '#a04af0', '#e6c2ff') };
export const glassSeam = (P, n, l, w = 9) => { const d = 'M' + P.map((q) => q.join(' ')).join('L'), at01 = (u) => { const q = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), [a, b] = [P[i], P[i + 1]], f = q - i; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const O = Array.from({ length: n }, (_, i) => i).sort((a, b) => (a % 2) - (b % 2)); for (const i of O) { const u = (i + 0.5) / n, [x, y, a] = at01(u), k = 0.62 + 0.38 * sin(u * PI) + ((i * 7) % 5) * 0.06; shard(x, y, a + (u - 0.5) * 0.9 + (i % 2 ? 0.32 : -0.3), l * k * (i % 2 ? 0.72 : 1), w * (i % 2 ? 0.8 : 1), (u - 0.5) * 8, VIOLET); }
  line(d, INK, w * 1.5); line(d, GLASS[3], w * 1.1); line(d, VIOLET.T[3], w * 0.42); line(d, VIOLET.T[5], w * 0.16); for (let i = 0; i < n * 2; i++) { const [x, y, a] = at01((i + 0.3) / (n * 2)); shard(x, y + 2, a + (i % 3 - 1) * 0.5, l * 0.3, w * 0.55, 0, VIOLET); } const [x, y] = at01(0.5); shine(x, y - l * 0.3, l * 1.3, '#a04af0', 0.35); };
// A chain along a path, its links forged from magma: glowing hearts in a dark crust, turned face on and edge on by turns.
export const magmaChain = (P, r = 9) => { const at01 = (u) => { const m = P.length - 1, k = Math.min(m - 1, Math.floor(u * m)), f = u * m - k, [a, b, c, d] = [k - 1, k, k + 1, k + 2].map((i) => P[Math.max(0, Math.min(m, i))]); return [0, 1].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * f + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * f * f + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * f * f * f)); };
  const Q = Array.from({ length: 121 }, (_, i) => at01(i / 120)), L = [0]; for (let i = 1; i < 121; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const n = Math.max(2, Math.round(L[120] / (r * 1.5))), spot = (k) => { const w = k / n * L[120], i = Math.max(1, L.findIndex((v) => v >= w - 1e-6)); return [...Q[i], Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0])]; };
  for (const odd of [0, 1]) for (let k = odd; k <= n; k += 2) { const [x, y, a] = spot(k); at(x, y, 1, () => { const d = odd ? `M${-r * 0.85} 0H${r * 0.85}` : ball(0, 0, r * 1.12, r * 0.74), w = odd ? r * 0.72 : r * 0.5; g.lineCap = 'round'; line(d, '#120604', w + 4.4); line(d, ROCK[2], w + 1.8); line(d, LAVA[2], w * 0.86); line(d, LAVA[4], w * 0.56); line(d, '#fff3b8', w * 0.2); }, a); if (odd) glow(x, y, r * 2.4, '#ff6a14', 0.4); } };
const mossy = (c) => ({ ...c, T: ramp('#12200e', '#4f7a34', '#b4e07a') }); // young glass has a green edge
const crack = (d, w, S = LAVA) => { line(d, '#1d0803', w + 3); line(d, S[3], w); line(d, S[4], w * 0.55); line(d, '#fffbe0', w * 0.22); };
// The same splinters in volcanic glass: hot along the cutting edge, the melt still running up inside from a white-hot foot, closing to nothing before the tip.
const EMBER = { S: ramp('#060203', '#251412', '#a8705a'), T: LAVA };
const magma = (x, y, r, l, w, b = 0) => { shard(x, y, r, l, w, b, EMBER); at(x, y, 1, () => {
  const n = Math.abs(Math.round(x * 3 + l)), jag = (i) => ((i * 37 + n * 13) % 10) / 10 - 0.5, P = (u, k) => [b * u * u + k * w * (1 - u * 0.8), -l * u], V = [[0, -0.05], [0.14, 0.24], [0.3, -0.24], [0.46, 0.12], [0.62, -0.14], [0.76, 0]].map(([u, k], i) => P(u, k + jag(i) * 0.25));
  vein([...V[1], ...P(0.26, 0.5), ...P(0.31, 0.86)], w * 0.13); vein([...V[2], ...P(0.41, -0.5), ...P(0.47, -0.84)], w * 0.12); if (l > 60) vein([...V[3], ...P(0.56, 0.42), ...P(0.6, 0.74)], w * 0.09); vein(V.flat(), w * 0.26);
  glow(0, -l * 0.12, w * 2, '#ff6a14', l > 70 ? 0.65 : 0.16); if (l > 70) glow(...P(0.5, 0), w * 1.4, '#ff5a10', 0.4);
}, r); };
const embers = (n, x0, x1, y0, h, t) => { for (let i = 0; i < n; i++) { const u = (t * 0.22 + i * 0.37) % 1, x = x0 + ((i * 71) % 100) / 100 * (x1 - x0) + sin(t * 1.4 + i) * 8, y = y0 - u * h; dot(x, y, 2.6 * (1 - u) + 0.6, LAVA[5]); glow(x, y, 10, '#ff8a2a', 0.8 * (1 - u)); } };
const puff = (x, y, r, a) => { const G = g.createRadialGradient(x, y, r * 0.1, x, y, r); G.addColorStop(0, `rgba(74,58,62,${a})`); G.addColorStop(0.6, `rgba(40,30,36,${a * 0.7})`); G.addColorStop(1, 'rgba(30,22,28,0)'); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); };
// ---------- on his back; 0,0 is inside him, what shows starts about 45 up ----------
export function bedrockBack(c, t) { [
  () => ridge([[-112, -4, -0.62, 46, 15, -4], [-82, -22, -0.42, 62, 17, -6], [58, -30, 0.3, 44, 14, 4], [-48, -32, -0.24, 62, 20, -5], [24, -34, 0.14, 50, 18, 2], [-12, -34, -0.04, 70, 22, -4]], [SLATE, CLAY]),
  () => { // broken slabs, and the first black glass pushing up between them: half as much of it, and half as tall, as he has with the fifth set
    ridge([[-112, -2, -0.66, 48, 15, -6], [66, -26, 0.38, 50, 15, 5], [34, -32, 0.14, 62, 17, 2]], [SLATE, CLAY]); const m = mossy(c); for (const a of [[-90, -14, -0.56, 56, 13, -9], [48, -26, 0.3, 50, 12, 4], [-64, -26, -0.36, 70, 15, -10], [10, -32, 0.06, 60, 14, -2], [-28, -30, -0.16, 82, 17, -9]]) shard(...a, m); ridge([[-46, -34, -0.2, 50, 15, -4]], [CLAY]); },
  () => { crystal(-104, -8, -0.72, 78, 12, c.T); crystal(80, -20, 0.5, 74, 12, c.T); geode(46, -60, 42, 0.24, c, 6, 60); geode(-50, -66, 58, -0.18, c, 8, 82); },
  () => { glow(-24, -50, 120, c.glow, 0.4);
    ridge([[-108, 0, -0.74, 40, 18, -5], [84, -14, 0.5, 38, 17, 4], [-86, -12, -0.52, 54, 22, -6], [56, -22, 0.28, 50, 21, 3], [-54, -22, -0.3, 66, 26, -7], [20, -26, 0.08, 60, 25, 0], [-18, -28, -0.1, 76, 29, -5]], [SLAB, NIGHT], { tip: GOLD, vein: GOLD, glow: c.glow, blunt: true }); },
  () => { glow(-30, -60, 130, c.glow, 0.5); const L = [[74, -10, 0.42, 66, 16, 8], [44, -14, 0.2, 86, 19, 5], [12, -14, 0, 106, 22, -5], [-24, -12, -0.2, 124, 25, -14], [-58, -8, -0.4, 108, 23, -16], [-86, -2, -0.62, 88, 20, -14], [-104, 8, -0.84, 70, 17, -11]]; for (const i of [6, 0, 5, 1, 4, 2, 3]) shard(...L[i], c); },
  () => { // his back has split open: splinters of volcanic glass with the melt running up in them, shining out between them, a little smoke and sparks above. No flames
    for (let i = 0; i < 8; i++) { const u = (t * 0.08 + i / 8) % 1; puff(-30 + ((i * 53) % 130) - 65 - u * 40 + sin(i * 2.6 + t * 0.7) * 9, -84 - u * 80, 20 + u * 28, 0.55 * (1 - u) * Math.min(1, u * 5)); }
    glow(-20, -50, 170, '#ff6a1a', 0.75); for (const a of [[-104, 8, -0.84, 72, 18, -11], [74, -10, 0.42, 68, 17, 8], [-86, -2, -0.62, 90, 21, -14], [44, -14, 0.2, 88, 20, 5], [-58, -8, -0.4, 110, 24, -16], [12, -14, 0, 108, 23, -5], [-24, -12, -0.2, 126, 27, -14]]) magma(...a); embers(16, -110, 90, -60, 120, t); },
][c.n](); }
// ---------- a cap of rock for a shoulder, about 100 wide ----------
export function bedrockShoulder(c, t) { [
  () => { ridge([[-34, 2, -0.7, 34, 12, -4], [26, 0, 0.4, 32, 12, 3], [-6, -4, -0.16, 46, 16, -4]], [SLATE, CLAY]); cap(SLATE, 21); },
  () => { const m = mossy(c); for (const a of [[-34, 0, -0.95, 50, 9, -8], [24, -4, 0.4, 44, 9, 4], [-16, -6, -0.42, 64, 11, -8]]) shard(...a, m); ridge([[6, -4, 0.06, 40, 13, 0]], [SLATE]); cap(SLATE, 21); moss([-48, 2, -24, -12, 4, -14, 30, -10, 48, 4], 20, undefined, 41); },
  () => geode(0, -8, 46, -0.12, c, 6, 58),
  () => { ridge([[-36, 2, -0.8, 38, 14, -5], [34, 0, 0.54, 34, 13, 3], [-18, -4, -0.36, 48, 17, -6], [12, -6, 0.08, 46, 17, 0]], [SLAB, NIGHT], { tip: GOLD, vein: GOLD, glow: c.glow, blunt: true }); cap(SLAB, 23); crack('M-44 4L-24 -6L-8 4L12 -8L44 2M-8 4L-2 20', 3, GOLD); glow(0, -8, 56, c.glow, 0.45); },
  () => { for (const [x, y, r, l, w, b] of [[34, -2, 0.6, 40, 13, 4], [16, -8, 0.24, 52, 15, 2], [-40, 0, -1.1, 46, 14, -8], [-26, -6, -0.7, 58, 16, -9], [-6, -10, -0.28, 64, 17, -7]]) shard(x, y, r, l, w, b, c); stone([-50, 10, -42, -14, -14, -24, 18, -24, 44, -12, 52, 10, 22, 26, -24, 26], GLASS, { s: 9, c: 0, t: 3.2, k: 0.6 }); line('M-34 8L-12 -4L10 6L34 -4', c.T[4], 2.2); glow(0, -20, 70, c.glow, 0.5); },
  () => { glow(0, -4, 52, '#ff6a14', 0.35); for (const a of [[36, 6, 0.5, 34, 12, 2], [-42, 10, -1.05, 48, 14, -8], [18, 0, 0.12, 50, 15, -2], [-28, 4, -0.72, 62, 16, -10], [-6, 0, -0.34, 68, 18, -9]]) magma(...a); stone([-49, 24, -50, 8, -37, 11, -29, -1, -16, 8, -5, -4, 6, 7, 18, 0, 28, 10, 41, 5, 49, 24, 20, 28, -18, 26], ROCK, { s: 25, c: 1, t: 2.8, k: 0.5 }); vein([-32, 12, -36, 20, -30, 27, -33, 36], 3.6); vein([-9, 10, -4, 20, -10, 28, -5, 40], 4.6); vein([15, 10, 19, 19, 14, 28], 3.6); },
][c.n](); }
// ---------- on his brow; 0,0 is the middle of it, he is about 110 wide there ----------
export function bedrockCrown(c, t) { [
  () => { ridge([[-46, 6, -0.5, 24, 9, -3], [46, 6, 0.5, 24, 9, 3], [-24, 0, -0.24, 32, 11, -2], [24, 0, 0.24, 32, 11, 2], [0, -2, 0, 38, 12, 0]], [SLATE, CLAY]); brow(SLATE, 31); },
  () => { const m = mossy(c); for (const a of [[-42, 4, -0.6, 44, 9, -11], [42, 4, 0.6, 44, 9, 11], [-20, -2, -0.24, 48, 9, -5], [20, -2, 0.24, 46, 9, 5]]) shard(...a, m); ridge([[0, -2, 0, 40, 12, 0]], [SLATE]); brow(SLATE, 31); moss([-56, 2, -28, -6, 0, -8, 30, -6, 56, 4], 14, undefined, 43); },
  () => { for (const [x, r, l, w, i] of [[-46, -0.62, 40, 9, 0], [46, 0.62, 38, 9, 1], [-30, -0.38, 56, 10, 1], [32, 0.38, 54, 10, 0], [-13, -0.14, 72, 12, 0], [15, 0.18, 66, 12, 1]]) crystal(x, 6, r, l, w, i ? c.G : c.T); stone([-60, 14, -54, -6, -26, -12, 4, -8, 32, -13, 56, -4, 60, 14, 0, 18], c.D, { s: 6, c: 1, t: 3.2 }); line('M-54 2L-26 -4L4 0L32 -5L54 3', '#f3e9ff', 2); glow(0, -30, 70, c.glow, 0.5); },
  () => { ridge([[-52, 6, -0.44, 22, 11, -2], [52, 6, 0.44, 22, 11, 2], [-28, 0, -0.22, 32, 14, -2], [28, 0, 0.22, 32, 14, 2], [0, -2, 0, 42, 17, 0]], [SLAB, NIGHT], { tip: GOLD, vein: GOLD, glow: c.glow, blunt: true }); brow(SLAB, 33); crack('M-54 6L-30 0L-10 8L10 0L32 7L54 2', 3, GOLD); gem(0, 2, 9, 13, c.G, c.glow); glow(0, -16, 64, c.glow, 0.4); },
  () => { for (const [x, r, l, w, b] of [[48, 0.56, 42, 13, 10], [-48, -0.56, 42, 13, -10], [28, 0.32, 54, 14, 7], [-28, -0.32, 58, 14, -8], [0, 0, 50, 14, -3]]) shard(x, 6, r, l, w, b, c); stone([-62, 14, -54, -8, -20, -14, 0, -4, 20, -14, 54, -8, 62, 14, 0, 22], GLASS, { s: 5, c: 0, t: 3.2 }); gem(0, 6, 8, 12, c.T, c.glow); glow(0, -30, 80, c.glow, 0.5); },
  () => { glow(-4, 0, 60, '#ff6a14', 0.3); for (const a of [[52, 12, 0.3, 26, 10, -2], [-54, 12, -0.95, 44, 13, -9], [32, 8, 0.08, 38, 13, -4], [-34, 8, -0.66, 58, 15, -10], [10, 5, -0.14, 50, 15, -7], [-13, 5, -0.4, 62, 16, -10]]) magma(...a); stone([-58, 24, -57, 9, -45, 13, -37, 3, -24, 11, -13, 0, -2, 9, 11, 2, 22, 11, 33, 4, 43, 14, 54, 9, 59, 24, 26, 26, -4, 22, -32, 27], ROCK, { s: 35, c: 1, t: 2.8, k: 0.5 }); vein([-45, 14, -49, 22, -43, 29], 3.2); vein([-1, 12, 4, 20, -3, 27, 1, 36], 4.4); vein([23, 13, 19, 21, 25, 28], 3.4); embers(6, -40, 40, -30, 60, t); },
][c.n](); }
// ---------- his fists; a = [x, y, k] is where one stands, its knuckles are 45 up ----------
export function bedrockFist(c, t, top, [x, y, k]) { at(x, y, k, () => {
  const K = [-44, -16, 13, 40]; if (!top) { if (c.n === 4) for (const [q, r] of [[-54, -1.25], [-46, -0.85]]) shard(q, -52, r, 62, 10, -10, c); if (c.n > 1) glow(0, -40, 95, c.glow, 0.35); return; }
  [
    () => K.forEach((q, i) => spine(q, -30, (i - 1.5) * 0.07, 24 + (i % 2) * 5, 11, 0, i % 2 ? CLAY : SLATE)),
    () => { const m = mossy(c); K.forEach((q, i) => (i % 2 ? shard(q, -32, (i - 1.5) * 0.09, 34, 8, -3, m) : spine(q, -30, (i - 1.5) * 0.07, 26, 11, 0, SLATE))); moss([-54, -64, -20, -74, 16, -72, 44, -60], 12, undefined, 47); },
    () => { K.forEach((q, i) => { crystal(q - 7, -30, -0.3, 27, 6, c.G); crystal(q + 6, -30, 0.26, 30, 6, c.T); crystal(q, -28, 0, 42 - (i === 3) * 6, 8, i % 2 ? c.G : c.T); }); line('M-58 -30L-30 -26L0 -30L28 -26L56 -30', '#f3e9ff', 2.4); },
    () => { K.forEach((q, i) => { spine(q, -34, (i - 1.5) * 0.08, 27 + (i % 2) * 4, 11, 1, SLAB, { tip: GOLD, glow: c.glow, blunt: true }); ff(`M${q - 11} -26L${q - 6} -36H${q + 7}L${q + 12} -26L${q + 2} -8Z`, GOLD, 3, [[`M${q + 1} -36L${q + 2} -8L${q + 14} -26V-36Z`, GOLD[2]]], 3, 1.4); }); crack('M-56 -58L-32 -68L-8 -58L16 -70L44 -58', 3.4, GOLD); glow(0, -44, 70, c.glow, 0.4); },
    () => K.forEach((q, i) => { shard(q, -46, PI * 0.95 - i * 0.03, 42, 11, 4, c); shard(q, -40, 0.1 * (i - 1.5), 28, 11, -4, c); }),
    () => { K.forEach((q, i) => { shard(q, -46, PI * 0.95 - i * 0.03, 40, 11, 4, EMBER); magma(q, -30, (i - 1.5) * 0.08, 34 + (i % 2) * 5, 11, -3); }); vein([-46, -56, -40, -68, -46, -78, -38, -90], 4); vein([-8, -56, -2, -70, -9, -80, -3, -94], 5); vein([30, -56, 25, -68, 32, -78], 4); glow(0, -44, 80, '#ff6a14', 0.35); },
  ][c.n](); }); }
