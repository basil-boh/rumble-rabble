// The Valkyrie: silver plate, gold edges, two great wings and a spear of light. Feet at 0,0, facing right.
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, stud, gem, thigh, upper, fore, grip, pose, turn, done, strike, step, g, wear, outfit } from './mobkit.js';
const STEEL = ramp('#27324d', '#b2c2db', '#f8fbff'), GOLD = ramp('#5a2f08', '#cf9430', '#ffe490'), BLUE = ramp('#0a1a4a', '#2560c0', '#86c2ff'), SAPH = ramp('#041a66', '#1f74f0', '#a8e4ff'), HAIR = ramp('#6b3a10', '#dca33e', '#ffeea6'), SKIN = ramp('#6a2f2a', '#e6ac88', '#ffe6cc'),
  WHITE = ramp('#5670a4', '#e8f0fc', '#ffffff'), MID = ramp('#3d5890', '#c2d3ee', '#eef6ff'), SLATE = ramp('#1c2f66', '#5c80c0', '#b8d6fa'), WOOD = ramp('#140f22', '#3c3556', '#8a84b4'), FUR = ramp('#4c4a5c', '#c6c4cc', '#ffffff'), MAIL = ramp('#141d36', '#465675', '#a4b6d2'), LEATHER = ramp('#1d1020', '#5a3a36', '#b08468');
const bez = (P, u) => { const v = 1 - u, f = (i) => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i], d = (i) => 3 * v * v * (P[1][i] - P[0][i]) + 6 * v * u * (P[2][i] - P[1][i]) + 3 * u * u * (P[3][i] - P[2][i]); return [f(0), f(1), Math.atan2(d(1), d(0))]; };
const soft = (x, y, r, c, a) => { g.save(); g.globalAlpha = a; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
// One lock of hair (or a ribbon): a curve that swells and runs out to a point, with strands along it.
function lock(P, w, S, t = 3, o = {}) {
  const n = 14, L = [], R = [], mid = [[], [], []], lw = o.lw ?? 1, root = o.root ?? 0.55;
  for (let i = 0; i <= n; i++) { const u = i / n, [x, y, a] = bez(P, u), k = w * (u < 0.35 ? root + (1 - root) * Math.sin(u / 0.35 * 1.571) : Math.pow(1 - (u - 0.35) / 0.65, 0.75)), c = -Math.sin(a), s = Math.cos(a); L.push([x + c * k, y + s * k]); R.unshift([x - c * k, y - s * k]); [-0.5, 0.05, 0.5].forEach((q, j) => mid[j].push([x + c * k * q, y + s * k * q])); }
  const J = (A) => A.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  ff(`M${J(L)}L${J(R)}Z`, S, t, [[`M${J(mid[2])}`, S[Math.max(0, t - 2)], lw * 1.1], [`M${J(mid[1])}`, S[Math.max(0, t - 1)], lw], [`M${J(mid[0].slice(1, 11))}`, S[Math.min(6, t + 2)], lw * 1.2]], o.k ?? w * 0.6, lw * 0.9);
}
// A feather pointing up from its quill: two vanes, a shaft, barbs and a split or two.
const feather = (x, y, a, l, w, S, t = 3, plain = 0, tip = 0) => at(x, y, 1, () => ff(`M${-w * 0.3} 4C${-w * 1.1} ${-l * 0.3} ${-w * 1.15} ${-l * 0.72} ${-w * 0.25} ${-l}C${w * 0.55} ${-l * 0.93} ${w} ${-l * 0.76} ${w} ${-l * 0.55}${plain ? '' : `L${w * 0.62} ${-l * 0.55}L${w * 0.97} ${-l * 0.47}`}C${w} ${-l * 0.3} ${w * 0.6} ${-l * 0.1} ${w * 0.3} 4Z`, S, t,
  [[`M${-w * 0.25} ${-l}Q${w * 0.25} ${-l * 0.5} 0 4H${w * 2}V${-l}Z`, S[t - 1]], ...(tip ? [[`M${-w * 1.3} ${-l * 0.66}L${-w * 0.5} ${-l * 0.72}L0 ${-l * 0.6}L${w * 0.5} ${-l * 0.7}L${w * 1.3} ${-l * 0.6}V${-l - 4}H${-w * 1.3}Z`, tip[3]], [`M${-w * 1.3} ${-l * 0.76}L${-w * 0.4} ${-l * 0.84}L0 ${-l * 0.72}L${w * 0.5} ${-l * 0.82}L${w * 1.3} ${-l * 0.7}V${-l - 4}H${-w * 1.3}Z`, tip[2]], [`M${-w * 0.25} ${-l}Q${w * 0.12} ${-l * 0.8} ${w * 0.1} ${-l * 0.7}L${w * 1.3} ${-l * 0.6}V${-l}Z`, tip[1] + '70']] : []), ...(plain ? [] : [[`M${-w * 1.2} ${-l * 0.86}L${w * 0.1} ${-l * 0.7}L${w * 1.2} ${-l * 0.82}V${-l - 4}H${-w * 1.2}Z`, S[t - 1]], [[0.22, 0.34, 0.46, 0.58, 0.7].map((v) => `M${w * 0.08} ${-l * v}L${w * 0.86} ${-l * (v + 0.1)}M0 ${-l * v}L${-w * 0.8} ${-l * (v + 0.1)}`).join(''), S[t - 1], 0.6]]), [`M${-w * 0.25} ${-l}Q${w * 0.25} ${-l * 0.5} 0 4`, S[1], 1.1], [`M${-w * 0.4} ${-l * 0.94}Q${w * 0.05} ${-l * 0.5} ${-w * 0.16} 2`, S[6], 0.9]], Math.min(4, w * 0.3), 1), a);
// A wing spreading up and to the left from its root at 0,0. d darkens it.
const wing = (...a) => wear('back', () => wingOwn(...a)); function wingOwn(d, beat) {
  const D = (S) => (d ? deep(S, d, '#1a2550') : S), last = outfit.worn?.n === 5, E = [[0, 0], [-10, -100], [-34, -196], [-122, -212]], put = (n, len, w, S, u0, u1, da, t = 3, plain = 0, tip = 0) => { for (let i = n - 1; i >= 0; i--) { const u = u0 + (u1 - u0) * i / (n - 1), [x, y] = bez(E, u), a = -2.66 + 1.72 * Math.pow(u, 0.85) + da + beat * u, l = len(u) * (1 + (i % 2) * 0.05); feather(x, y, a, l, w * (0.86 + 0.3 * u), S(u), t, plain, tip); if (last && tip && i % 2 === 0) glow(x + Math.sin(a) * l * 0.93, y - Math.cos(a) * l * 0.93, 26, outfit.worn.glow ?? outfit.worn.G, d ? 0.5 : 0.7); } };
  // Her wings start small and get better with every back item she wears: gold tips, armour along the bone, a claw and stones, feathers of light, and spikes at the last.
  const n = outfit.worn?.n ?? -1, W = D(WHITE), M = D(MID), S = D(SLATE), G = D(SAPH), T = n > 4 ? G : D(GOLD), k = [0.78, 0.84, 0.9, 0.95, 1, 1.05, 1.12][n + 1], own = g; own.save(); own.scale(k, k);
  if (n > 2) put(n > 3 ? 13 : 9, (u) => 118 + n * 7 + 74 * Math.sin(u * 2.7), 11, () => G, 0.06, 1, -0.05);
  put(17, (u) => 108 + 66 * Math.sin(u * 2.7), 12.5, () => M, 0.02, 1, 0, 3, 0, n > 0 ? T : S);
  put(15, (u) => 82 + 46 * Math.sin(u * 2.7), 11, () => W, 0.03, 0.98, 0.04, 3, 0, n > 3 ? T : M);
  put(14, (u) => 54 + 30 * Math.sin(u * 2.6), 10, () => W, 0.03, 0.97, 0.08);
  put(14, (u) => 33 + 14 * Math.sin(u * 2.6), 8, () => W, 0.02, 0.98, 0.16, 4, 1);
  put(16, (u) => 19 + 5 * u, 6.5, () => W, 0, 1, 0.3, 4, 1);
  // the leading edge: long small feathers lying along the bone, two rows
  for (let i = 25; i >= 0; i--) { const u = i / 25, [x, y, q] = bez(E, u); feather(x - 3, y + 5, q + 1.571 - 0.42, 25, 4.4, W, 4, 1); }
  for (let i = 17; i >= 0; i--) { const u = i / 17, [x, y, q] = bez(E, u); feather(x + 1, y + 6, q + 1.571 - 0.12, 30, 4.2, W, 3 + (i % 2), 1); }
  if (n > 1) { const m = [0, 0, 6, 8, 10, 12][n]; for (let i = m - 1; i >= 0; i--) { const [x, y, q] = bez(E, 0.1 + i / (m - 1) * 0.86), z = 0.8 + n * 0.07; if (n > 4) at(x, y, 1, () => ff('M-6 2L2 -34L8 2Z', T, 4, [['M2 -34L3 4H12V-34Z', T[2]]], 1, 1.2), q); at(x, y, z, () => plate('M-15 -9C-4 -15 10 -13 19 -5L15 8C5 3 -6 4 -15 9Z', T, 3, T, [['M-12 -6C-3 -11 8 -9 15 -4', T[6], 1.8]], 4, 1.6), q); } }
  if (n >= 0) { const [x, y] = bez(E, 0.62), z = 0.8 + n * 0.08; at(x, y, z, () => { if (n > 2) ff('M-10 2C-14 -20 -8 -38 12 -52C6 -34 10 -16 12 0Z', T, 4, [['M4 -40C0 -24 2 -10 4 2H20V-40Z', T[2]]], 3, 1.4); plate('M-19 -4C-14 -18 12 -20 20 -6C22 8 8 18 -4 18C-14 14 -20 6 -19 -4Z', T, 3, T, [], 5, 2); gem(0, 0, 7, 9, G); }); if (n > 2) for (const u of [0.3, 0.46, 0.8, 0.95]) { const [a, b] = bez(E, u); gem(a, b, 5, 7, G); glow(a, b, 24, outfit.worn.glow ?? outfit.worn.G, 0.7); } }
  own.restore();
}
// Curled engraving, in gold with a bright edge.
const scroll = (d, w = 1.5) => { line(d, GOLD[1], w + 0.9); line(d, GOLD[4], w); line(d, GOLD[6], w * 0.35); };
const elbow = (a, b, l, m, side) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.min(l + m - 0.5, Math.hypot(x, y)), q = Math.atan2(y, x) + side * Math.acos(Math.max(-1, Math.min(1, (l * l + d * d - m * m) / (2 * l * d)))); return [a[0] + Math.cos(q) * l, a[1] + Math.sin(q) * l]; };

function leg(h, k, a, d) {
  const D = (S) => (d ? deep(S, d, '#0d1434') : S), P = D(STEEL), R = D(GOLD), B = D(BLUE);
  along(h, k, 100, () => { thigh(D(MAIL)); plate('M-20 26C-30 50 -26 78 -18 98C-4 106 12 104 22 94C30 70 30 48 24 24C10 36 -8 36 -20 26Z', P, 3, R, [['M-22 62C-8 72 12 72 28 60', P[0], 2.4], ['M-22 65C-8 75 12 75 28 63', P[6], 1.4]], 9, 3.2); }, 0.6);
  along(k, a, 100, () => { plate('M-17 -4C-36 24 -28 58 -15 104L16 104C22 66 26 28 19 -4Z', P, 3, R, [['M6 -8C15 30 11 70 5 108L40 108V-8Z', P[2]], ['M6 0C15 32 11 70 5 104', P[6], 2], ['M-18 18C-24 38 -18 58 -11 76', P[6], 2.6]], 8, 6.5); line('M-6 18C-18 30 -16 44 -4 46C2 40 -4 34 -9 38M-4 46C-10 58 -8 70 -2 82', R[1], 3.4); line('M-6 18C-18 30 -16 44 -4 46C2 40 -4 34 -9 38M-4 46C-10 58 -8 70 -2 82', R[5], 1.8); plate('M-19 84C-8 92 10 92 20 84L18 100C8 106 -8 106 -17 100Z', P, 3, R, [], 5, 5); }, 0.62);
  at(k[0], k[1], 0.66, () => { plate('M-22 6C-14 18 14 20 24 8L20 26C10 34 -8 32 -18 24Z', P, 2, R, [], 5, 2.4); plate('M-24 -14C-10 -30 16 -30 28 -12C32 2 20 16 4 24C-14 18 -28 4 -24 -14Z', P, 3, R, [['M4 -26C10 -8 10 8 4 24L40 24V-26Z', P[2]], ['M-16 -10C-10 -20 0 -22 8 -20', P[6], 2.4]], 8, 7); gem(5, -2, 6, 10, D(SAPH)); });
}
function sabaton(x, k, d) { const D = (S) => (d ? deep(S, d, '#0d1434') : S), P = D(STEEL), R = D(GOLD);
  at(x, 0, k, () => { ff('M-22 -4H56L58 4H-20Z', D(LEATHER), 2, [], 3, 1.4); plate('M-19 -30C-8 -36 10 -36 17 -28C20 -18 38 -16 54 -6L60 1H-20C-26 -8 -24 -20 -19 -30Z', P, 3, R, [['M14 -26C8 -16 10 -6 14 2M26 -17C21 -10 22 -4 25 2M38 -13C34 -8 35 -3 37 2', P[0], 2.2], ['M17 -25C11 -15 13 -5 17 2M29 -16C24 -9 25 -3 28 2', P[6], 1.3], ['M-15 -22C-18 -14 -18 -8 -15 -3', P[6], 2]], 7, 5); ff('M40 -12C47 -10 53 -7 57 -3L60 1H42C39 -3 38 -8 40 -12Z', R, 3, [['M42 -9C48 -7 53 -4 56 -1', R[6], 1.4]], 3, 1.4); for (const [a, l] of [[-1.55, 24], [-1.15, 30], [-0.75, 34], [-0.38, 34]]) feather(-7, -15, a, l, 5, R, 4, 1); plate(ball(-6, -15, 6), R, 3, R, [], 3, 1.6); gem(-6, -15, 3, 4.4, D(SAPH)); });
}
// An arm in silver: mail sleeve, vambrace, elbow cop. The hand is drawn after the shaft.
function arm(s, e, h, d) {
  const D = (S) => (d ? deep(S, d, '#0d1434') : S), P = D(STEEL), R = D(GOLD);
  along(s, e, 100, () => { upper(D(MAIL)); plate('M-28 34C-10 44 10 44 26 32L22 82C8 92 -8 92 -22 84Z', P, 3, R, [['M-26 58C-8 68 8 68 24 58', P[0], 2.4], ['M-26 61C-8 71 8 71 24 61', P[6], 1.4]], 8, 3.4); }, 0.52);
  along(e, h, 100, () => { fore(D(MAIL)); plate('M-20 6C-32 30 -26 62 -15 92C-4 98 8 98 16 92C24 62 28 34 20 6C8 14 -8 14 -20 6Z', P, 3, R, [['M4 10C10 40 8 70 4 98H40V6Z', P[2]], ['M4 14C10 40 8 70 4 94', P[6], 1.8], ['M-18 24C-22 42 -18 60 -12 76', P[6], 2.6]], 8, 6.5); line('M-6 24C-17 34 -14 46 -4 46C1 40 -4 35 -8 38M-4 46C-9 58 -7 68 -2 78', R[1], 3.6); line('M-6 24C-17 34 -14 46 -4 46C1 40 -4 35 -8 38M-4 46C-9 58 -7 68 -2 78', R[5], 2); plate('M-20 82C-8 90 8 90 20 82L24 100C8 108 -8 108 -24 100Z', P, 4, R, [], 5, 3.6); }, 0.52);
  at(e[0], e[1], 0.56, () => { plate('M-20 -14C-8 -26 14 -24 22 -8C26 8 12 22 -4 22C-20 18 -28 2 -20 -14Z', P, 3, R, [['M-12 -10C-6 -18 4 -18 10 -14', P[6], 2.4]], 7, 6.5); stud(1, 0, 4.4, R); }, Math.atan2(h[1] - s[1], h[0] - s[0]));
}
// The spear, lying along x with the rear hand at 0.
const spear = (...a) => wear('weapon', () => spearOwn(...a), a); function spearOwn(t) {
  const pu = 0.85 + Math.sin(t * 3) * 0.15;
  ff('M-112 -3.200L206 -3.200L206 3.200L-112 3.200Z', WOOD, 3, [['M-110 -1.500H204', WOOD[6], 0.9], [Array.from({ length: 26 }, (_, i) => `M${-104 + i * 12} 4l5 -8`).join(''), WOOD[1], 1]], 2, 1.2);
  for (const x of [-96, -30, 62, 160]) { plate(`M${x} -4.600H${x + 9}V4.600H${x}Z`, GOLD, 3, GOLD, [], 3, 1); }
  strap('M-16 0H16', 7.4, BLUE); for (let i = 0; i < 6; i++) line(`M${-15 + i * 6} 4l4 -8`, BLUE[1], 1.1);
  strap('M84 0H122', 7.4, BLUE); for (let i = 0; i < 7; i++) line(`M${85 + i * 6} 4l4 -8`, BLUE[1], 1.1);
  plate('M-112 -5L-124 -6L-146 0L-124 6L-112 5Z', STEEL, 3, GOLD, [], 3, 1.4); plate(ball(-111, 0, 5.5), GOLD, 3, GOLD, [], 3, 1);
  // ribbon, tied behind the socket
  const w = Math.sin(t * 2) * 5, q = pose.hit > 0 ? -34 * Math.min(1, pose.hit, 2 - pose.hit) : 0;
  lock([[190, 2], [184, 26], [150 + q, 30], [150 + q + w, 66 + q * 0.5]], 6.5, BLUE, 2, { root: 0.7 }); lock([[193, 2], [198, 30], [170 + q, 42], [184 + q + w, 82 + q * 0.6]], 7.5, BLUE, 3, { root: 0.7 });
  ff('M184 -5C190 -8 197 -8 201 -5L202 5C196 9 189 9 184 5Z', BLUE, 4, [['M188 -7L190 8M194 -8L196 8', BLUE[1], 1]], 3, 1);
  // blade of light
  glow(248, 0, 74, '#5ab8ff', 0.55 * pu);
  for (const s of [1, -1]) { g.save(); g.scale(1, s); at(212, 0, 1, () => ff('M-6 -3C-8 -14 -2 -22 12 -27C8 -21 9 -16 14 -13C20 -10 26 -12 30 -16C28 -6 20 0 8 0Z', GOLD, 3, [['M-3 -5C-3 -14 2 -19 7 -22M6 -4C14 -5 21 -8 26 -12', GOLD[5], 1]], 3, 1.1)); g.restore(); }
  ff('M218 0C224 -8 232 -20 246 -19C264 -16 280 -8 304 0C280 8 264 16 246 19C232 20 224 8 218 0Z', STEEL, 5, [['M218 0H306V24H218Z', STEEL[3]], ['M226 0C236 -9 246 -11 256 -9C270 -6 280 -3 292 0C280 3 270 6 256 9C246 11 236 9 226 0Z', SAPH[3]], ['M232 0C242 -6 252 -6 262 -4L286 0L262 4C252 6 242 6 232 0Z', '#c8f2ff'], ['M224 -7C232 -18 242 -19 252 -16C268 -13 282 -7 300 -1', '#ffffff', 1.8], ['M238 -13l5 4M238 13l5 -4', SAPH[1], 1.2]], 3, 1.3);
  plate('M200 -6L218 -8L228 0L218 8L200 6Z', GOLD, 3, GOLD, [], 3, 1.4); gem(214, 0, 5, 5, SAPH);
}
// The neck goes down inside the collar: the far rim first, then the neck, and the breastplate is painted over its foot.
function neck() {
  plate('M-13 -254C-12 -262 25 -263 27 -254C26 -247 -11 -247 -13 -254Z', deep(STEEL, 0.55, '#0d1434'), 2, deep(GOLD, 0.25, '#0d1434'), [], 2, 1.6);
  at(7, -282.5, 0.315, () => ff('M-34 40C-31 66 -32 88 -35 104V130H40V104C36 90 33 76 32 58Z', SKIN, 3, [['M-34 44C-10 74 14 88 40 86L40 60Z', SKIN[1]], ['M-34 50C-10 82 14 94 38 92L44 130H6C2 110 -14 80 -34 50Z', SKIN[2]], ['M-24 76C-16 90 -8 102 0 112', SKIN[4], 3], ['M-40 78C-20 92 18 93 44 80V130H-40Z', SKIN[0] + '88']], 8, 4), 0, 0.35);
}
const head = (...a) => wear('helm', () => headOwn(...a)); function headOwn(t) { // painted big: the eyes sit on y = 0, chin at 80, crown at -82
  const s = Math.sin(t * 1.4) * 5;
  // face
  const F = 'M-50 -40C-54 -10 -52 14 -46 32C-40 48 -20 66 2 78C10 82 22 82 28 77C38 68 46 48 49 32C52 24 53 18 50 10C48 4 48 -2 51 -10C53 -24 52 -40 46 -54Z';
  ff(F, SKIN, 4, [
    ['M51 -12C46 -2 46 6 50 14C50 28 44 34 40 44C36 56 34 66 26 80L60 80V-12Z', SKIN[3]], // far side turning away
    ['M-46 10C-34 26 -18 40 -6 58C-2 66 0 72 2 80L-60 60Z', SKIN[3]], ['M-50 22C-38 40 -18 56 4 70C12 74 20 76 28 72L26 90H-60Z', SKIN[2]],
    ['M-52 -52H60V-24C48 -30 34 -26 22 -14C6 -28 -22 -30 -52 -18Z', SKIN[2]]], 0, 3.6);
  g.save(); g.clip(new Path2D(F)); soft(-22, 30, 26, '#e0684c', 0.34); soft(44, 28, 13, '#d85c48', 0.3); soft(-14, 22, 18, '#fff4e0', 0.5); soft(16, 70, 12, '#fff0dc', 0.55); soft(-50, 10, 26, '#7a3a34', 0.5); g.restore();
  // nose: a straight bridge, lit on the near side, its far plane in shadow
  fill('M22 -14C27 -4 31 8 38 23C41 29 38 34 32 35L23 35C28 26 26 6 20 -10Z', SKIN[2]); fill('M17 -12C21 -10 24 2 29 16C31 23 32 27 29 29C24 28 21 22 20 12C19 4 17 -4 17 -12Z', SKIN[5]); line('M22 0C25 10 29 18 31 25', '#fff6e8', 2.4);
  line('M18 34C21 36 25 34 28 36C32 37 35 35 37 31', '#8a453a', 2); fill('M20 33C23 30 27 32 28 35C25 36 22 36 20 33Z', '#5a1f1c'); line('M15 25C12 29 13 34 17 34', SKIN[1], 2);
  // lips
  fill('M4 53C10 48 16 44 21 45C24 47 27 47 29 45C34 46 37 50 39 53C30 56 14 56 4 53Z', '#a8404a'); fill('M6 54C14 56 30 57 38 54C35 63 29 67 22 67C15 66 10 61 6 54Z', '#d0686a'); line('M3 52C12 55 18 53 23 54C28 54 34 55 40 53', '#5a161e', 2.4); line('M14 59C19 61 25 61 29 59', '#ffc4b8', 2.4); line('M14 71C19 73 25 73 29 70', SKIN[2], 2.4); line('M24 39L24 44', SKIN[3], 3);
  // eyes
  const eye = (x, y, a, b, ix) => { // half widths a, b tall
    fill(`M${x - a - 4} ${y - 2}C${x - a * 0.5} ${y - b - 9} ${x + a * 0.6} ${y - b - 8} ${x + a + 3} ${y + 2}C${x + a * 0.4} ${y + b + 2} ${x - a * 0.5} ${y + b + 2} ${x - a - 4} ${y - 2}Z`, '#a8604e');
    const d = `M${x - a} ${y - 1}C${x - a * 0.5} ${y - b - 3} ${x + a * 0.45} ${y - b - 2} ${x + a} ${y + 3}C${x + a * 0.4} ${y + b + 1} ${x - a * 0.5} ${y + b} ${x - a} ${y - 1}Z`; fill(d, '#f4f4f8'); g.save(); g.clip(new Path2D(d));
    const r = b * 1.22, kx = a < 11 ? 0.78 : 0.95; fill(ball(ix, y, r * kx, r), '#0c2c78'); fill(ball(ix, y + 0.6, r * 0.8 * kx, r * 0.82), '#2f8cf4'); fill(ball(ix, y + 2.6, r * 0.55 * kx, r * 0.5), '#8fe0ff'); fill(ball(ix, y - 0.3, r * 0.38 * kx, r * 0.42), '#04081c'); g.globalAlpha = 0.45; fill(`M${x - a} ${y - b - 6}H${x + a}V${y - b * 0.35}Q${x} ${y - b * 0.75} ${x - a} ${y - 1}Z`, '#28304e'); g.restore();
    dot(ix - r * 0.36, y - r * 0.32, 1.9, '#ffffff'); };
  eye(-5, 1, 16, 6.8, 0); eye(39, 1, 10, 6.4, 41);
  fill('M-25 -7C-16 -9 -10 -10 -2 -9C5 -8 9 -3 12 5C6 0 2 -4 -4 -4.500C-12 -5 -18 -1 -20 1Z', '#2a1018'); fill('M29 5C31 -3 36 -8 42 -8C46 -7 49 -4 52 -4C50 1 48 1 46 -2C40 -5 34 -3 29 5Z', '#2a1018');
  line('M-18 3C-12 9 0 11 9 7', '#b06a58', 1.4); line('M31 7C36 10 43 10 47 5', '#b06a58', 1.3); line('M-19 -11C-12 -16 0 -16 9 -8', SKIN[1], 2);
  const brows = () => { fill('M-33 -15C-20 -28 -6 -28 11 -13C15 -9 16 -6 16 -2C12 -5 8 -8 2 -12C-8 -19 -18 -21 -33 -15Z', '#7a4612'); fill('M28 -6L28 -13C36 -22 45 -24 52 -19C45 -18 36 -14 28 -6Z', '#7a4612'); line('M-20 -21C-12 -24 -2 -22 8 -15', '#c08030', 1.4); };
  // locks framing the face
  lock([[46, -36], [62, -10], [48, 26], [60, 62 + s]], 7, HAIR, 2, { lw: 3 });
  // helm
  for (const [a, l, S] of [[1.35, 62, SLATE], [1.05, 78, MID], [0.78, 90, MID], [0.52, 88, MID]]) feather(50, -44, a, l, 11, deep(S, 0.2, '#1a2550'), 3);
  const H = 'M-62 -4C-74 -58 -44 -104 8 -106C44 -106 62 -78 58 -28C44 -34 30 -32 22 -16C6 -34 -20 -38 -40 -26L-42 -2Z';
  ff(H, STEEL, 3, [['M12 -110C40 -90 40 -60 34 -26L80 -26V-110Z', STEEL[2]], ['M34 -100C54 -82 54 -56 50 -26L80 -26V-110Z', STEEL[1]], ['M-52 -50C-46 -80 -22 -96 2 -98', '#ffffff', 5], ['M-46 -34C-40 -62 -26 -80 -8 -88', STEEL[5], 3], ['M-56 -50C-30 -72 24 -74 58 -52', STEEL[1], 3], ['M-55 -46C-30 -68 24 -70 58 -48', STEEL[6], 1.8]], 10, 4);
  // crest band over the top, engraved
  const band = 'M-2 -108C16 -98 26 -68 25 -30L12 -36C12 -66 2 -92 -14 -104Z'; ff(band, GOLD, 3, [['M2 -100C14 -84 19 -60 19 -34', GOLD[0], 2], ['M-4 -102C8 -86 14 -62 14 -38', GOLD[6], 2.4], ['M4 -90l9 -3M10 -76l9 -2M13 -62l9 -1M14 -48l9 0', GOLD[1], 2]], 4, 3);
  ff('M-44 -2C-50 -28 -36 -51 -12 -51C4 -51 16 -42 22 -26C30 -38 46 -42 60 -34L58 -20C46 -26 34 -22 24 0C10 -24 -4 -37 -20 -35C-32 -30 -34 -14 -32 2Z', GOLD, 3, [['M-40 -8C-42 -30 -28 -46 -10 -46C6 -44 16 -34 23 -16C32 -28 44 -34 58 -29', GOLD[6], 2.6], ['M-34 -4C-36 -24 -26 -38 -12 -38C4 -36 14 -26 23 -8', GOLD[1], 2]], 5, 3.4);
  for (const [c, w] of [[GOLD[1], 4], [GOLD[4], 2.4]]) line('M-34 -64C-26 -80 -8 -84 -6 -72C-6 -64 -18 -64 -16 -72M-34 -64C-20 -59 -6 -60 4 -62', c, w);
  gem(22, -36, 9, 15, SAPH, '#4aa8ff');
  brows();
  // cheek guard
  ff('M-64 -14C-52 -22 -40 -20 -32 -8C-30 8 -28 22 -20 36C-22 48 -28 54 -36 58C-50 40 -62 16 -64 -14Z', STEEL, 3, [['M-64 -14C-52 -22 -40 -20 -32 -8C-30 8 -28 22 -20 36C-22 48 -28 54 -36 58C-50 40 -62 16 -64 -14Z', GOLD[1], 11], ['M-64 -14C-52 -22 -40 -20 -32 -8C-30 8 -28 22 -20 36C-22 48 -28 54 -36 58C-50 40 -62 16 -64 -14Z', GOLD[4], 7], ['M-62 -12C-52 -20 -42 -18 -34 -7', GOLD[6], 2], ['M-50 -2C-48 14 -42 28 -35 40', STEEL[6], 3]], 5, 3.6);
  // the helm's own wing
  for (const [x, y, a, l, w, S] of [[-50, -26, -1.72, 78, 10, SLATE], [-50, -30, -1.42, 100, 12, MID], [-50, -34, -1.12, 122, 13, MID], [-50, -36, -0.84, 132, 13, WHITE], [-48, -36, -0.58, 122, 12, WHITE], [-52, -26, -1.5, 52, 9, WHITE], [-52, -30, -1.15, 66, 10, WHITE], [-50, -34, -0.8, 72, 10, WHITE], [-48, -34, -0.5, 60, 9, WHITE]]) at(x, y, 1, () => { feather(0, 0, 0, l, w, S, 3); }, a);
  plate(ball(-48, -24, 15), GOLD, 3, GOLD, [], 5, 4); gem(-48, -24, 7, 9, SAPH);
}
function backHair(t) {
  const s = Math.sin(t * 1.4) * 4, c = Math.cos(t * 1.1) * 4, X = -6, Y = -276;
  for (const [a, b, d, w, k] of [ // away from the head, S-curved
    [[-40, 40], [-40, 90], [-104 + s, 106 + c], 8, 1], [[-50, 10], [-60, 70], [-128 + c, 62 + s], 8, 1], [[-26, 50], [-30, 100], [-78 + s, 140 + c], 8, 1], [[-46, 24], [-52, 82], [-118 + s, 88], 6, 2], [[-34, 44], [-36, 92], [-90 + c, 124 + s], 6, 2],
    [[-56, 2], [-70, 50], [-134 + s, 40 + c], 6, 2], [[-44, 20], [-60, 56], [-112 + c, 70 + s], 4, 4], [[-30, 40], [-34, 84], [-98 + s, 112], 4, 4], [[-54, 4], [-62, 40], [-116 + c, 30 + s], 4, 3], [[-22, 48], [-26, 88], [-66 + c, 116 + s], 5, 3]]) lock([[X, Y], [X + a[0], Y + a[1]], [X + b[0], Y + b[1]], [X + d[0], Y + d[1]]], w, HAIR, k);
  // and down behind the neck on the far side
  for (const [x, w, k, e] of [[-14, 9, 1, -16], [-8, 8, 0, -4], [16, 7, 1, 40], [10, 7, 1, 28], [20, 5, 2, 46]]) lock([[x, -284], [x + 14, -264], [x + 2, -250], [e, -226 + s * 0.3]], w, HAIR, k);
}
function braid(t) { // thick, blown back over the wing
  const s = Math.sin(t * 1.4) * 4, P = [[-10, -268], [-54, -277], [-84, -216], [-136 + s, -190 + s]], n = 16;
  lock([bez(P, 0.97).slice(0, 2), [-146 + s, -186 + s], [-150 + s, -166], [-170 + s * 1.6, -160]], 6, HAIR, 3); lock([bez(P, 0.97).slice(0, 2), [-146 + s, -190 + s], [-160 + s, -186], [-168 + s * 1.6, -176]], 5, HAIR, 2);
  for (let i = 0; i < n; i++) { const u = i / (n - 0.4), [x, y, a] = bez(P, u), k = 1.12 - u * 0.42; at(x, y, k, () => { for (const m of i % 2 ? [1, -1] : [-1, 1]) { g.save(); g.scale(m, 1); ff('M1 11C-8 9 -13 0 -10 -8C-4 -10 3 -3 5 6C5 10 3 12 1 11Z', HAIR, 3, [['M-9 -6C-5 0 -1 6 2 9M-5 -8C-1 -3 2 2 4 7', HAIR[1], 0.9], ['M-10 -3C-8 3 -4 7 0 9', m > 0 ? HAIR[6] : HAIR[4], 1.2]], 3, 1); g.restore(); } }, a - 1.571); }
  for (const u of [0.95]) { const [x, y, a] = bez(P, u); at(x, y, 1, () => { plate('M-8 -5H8V5H-8Z', GOLD, 3, GOLD, [], 3, 1.6); gem(0, 0, 3, 4, SAPH); }, a - 1.571); }
}
function torso() { g.save(); g.translate(5, 0); g.scale(0.9, 1); g.translate(-5, 0);
  // mail under the arms, then the cuirass
  ff('M-44 -232C-52 -206 -34 -180 -28 -156L32 -156C36 -178 54 -206 50 -232Z', MAIL, 2, [], 8);
  for (let i = 2; i >= 0; i--) { const y = -176 + i * 8.5, w = 24 + i * 2; plate(`M${3 - w} ${y - 8}C${-8} ${y + 1} ${16} ${y + 1} ${3 + w} ${y - 8}L${4 + w} ${y + 3}C18 ${y + 12} -10 ${y + 12} ${2 - w} ${y + 3}Z`, STEEL, 3, GOLD, [[`M12 ${y - 14}V${y + 14}H50V${y - 14}Z`, STEEL[2]]], 5, 1.8); }
  plate('M-32 -240C-18 -230 18 -230 38 -240C48 -236 52 -226 50 -212C46 -196 38 -186 32 -178C22 -170 14 -168 10 -164C2 -168 -14 -170 -26 -178C-36 -188 -44 -200 -46 -214C-46 -228 -40 -236 -32 -240Z', STEEL, 3, GOLD, [
    ['M10 -240C15 -214 14 -190 10 -160H70V-240Z', STEEL[2]], ['M34 -238C42 -214 34 -192 20 -168L70 -160V-240Z', STEEL[1]], ['M10 -236C15 -214 14 -190 10 -166', STEEL[4], 1.2], ['M12 -236C17 -214 16 -190 12 -166', STEEL[0], 1.2],
    ['M-40 -206C-30 -190 -10 -186 10 -188C26 -188 40 -194 47 -206', STEEL[1], 3], ['M-39 -208C-29 -193 -10 -189 10 -191C26 -191 38 -196 46 -208', STEEL[5], 1], ['M-39 -222C-36 -230 -30 -233 -22 -232', '#ffffff', 2.4]], 9, 3);
  // spread wings in gold round a sapphire
  for (const m of [-1, 1]) at(10, -214, 1, () => { for (const [a, l, w] of [[1.9, 17, 3], [1.62, 23, 3.4], [1.34, 27, 3.6], [1.06, 27, 3.4]]) feather(2, 0, a, l, w, GOLD, m < 0 ? 4 : 3, 1); }, 0, m * (m < 0 ? 1.12 : 0.95));
  plate('M10 -227L19 -213L10 -195L1 -213Z', GOLD, 3, GOLD, [], 4, 1.4); gem(10, -212, 5.6, 9.5, SAPH, '#4aa8ff');
  scroll('M-26 -198C-20 -186 -8 -182 0 -184C4 -188 -2 -192 -5 -188M36 -196C32 -186 24 -182 18 -184', 1.2);
  // gorget: a collar round the neck over a pointed bib
  plate('M-24 -243C-8 -236 24 -236 38 -243C44 -238 44 -234 42 -230C30 -224 20 -224 10 -214C0 -224 -16 -224 -34 -230C-34 -236 -30 -240 -24 -243Z', STEEL, 3, GOLD, [['M12 -244V-210H50V-244Z', STEEL[2]]], 5, 3.4);
  plate('M-15 -254C-8 -246 20 -246 29 -254C32 -248 33 -243 31 -239C20 -232 -6 -232 -18 -239C-19 -245 -18 -250 -15 -254Z', STEEL, 3, GOLD, [['M14 -254V-230H40V-254Z', STEEL[2]], ['M-13 -245C-4 -239 6 -238 12 -238', STEEL[6], 1.2]], 4, 1.8); g.restore();
}
function skirt(t) {
  const s = Math.sin(t * 1.6) * 3 + pose.near * 14, B = (x0, x1, y, len, k, o) => { const h = x0 - o, j = x1 + o * 0.6, m = (h + j) / 2 + s;
    plate(`M${x0} ${y}L${x1} ${y}C${x1 + 3} ${y + len * 0.4} ${j + s * 0.5} ${y + len * 0.7} ${j + s} ${y + len * 0.86}L${m} ${y + len}L${h + s} ${y + len * 0.88}C${h + s * 0.5} ${y + len * 0.6} ${x0 - 2} ${y + len * 0.4} ${x0} ${y}Z`, BLUE, k, GOLD, [0.25, 0.5, 0.75].flatMap((u) => { const a = x0 + (x1 - x0) * u, b = h + (j - h) * u + s; return [[`M${a} ${y}C${a} ${y + len * 0.4} ${b - 4} ${y + len * 0.7} ${b - 3} ${y + len}L${b + 3} ${y + len}C${b + 2} ${y + len * 0.6} ${a + 2} ${y + len * 0.4} ${a} ${y}Z`, BLUE[Math.max(0, k - 2)]], [`M${a - 3} ${y + 8}C${a - 3} ${y + len * 0.4} ${b - 8} ${y + len * 0.7} ${b - 7} ${y + len * 0.86}`, BLUE[Math.min(6, k + 2)], 1.2]]; }), 7, 4.2); };
  return { back: () => { B(-30, 0, -152, 104, 1, 16); B(10, 40, -152, 92, 1, 8); }, front: () => {
    B(-28, -4, -150, 82, 3, 10); B(20, 38, -150, 70, 2, 9); B(-2, 24, -150, 100, 3, 3);
    scroll(`M${11 + s * 0.4} -112C${2 + s * 0.4} -108 ${2 + s * 0.5} -96 ${11 + s * 0.5} -94C${20 + s * 0.5} -96 ${20 + s * 0.4} -108 ${11 + s * 0.4} -112M${11 + s * 0.5} -90V-76`, 1.4); gem(11 + s * 0.45, -103, 3.4, 5.5, SAPH);
    // plates hanging over the cloth, three deep
    for (const [x, w, k, r] of [[-37, 20, 3, 0.16], [35, 17, 2, -0.2], [-17, 17, 3, 0.05]]) at(x + 8, -152, 1, () => { for (let i = 2; i >= 0; i--) plate(`M${-w / 2 - i} ${i * 14}H${w / 2 + i}L${w / 2 + 1 + i} ${i * 14 + 14}L0 ${i * 14 + 24}L${-w / 2 - 1 - i} ${i * 14 + 14}Z`, STEEL, k, GOLD, [[`M0 ${i * 14 - 2}V${i * 14 + 26}H30V${i * 14 - 2}Z`, STEEL[k - 1]]], 4, 3.4), i === 2 && scroll('M0 34C-5 37 -5 42 0 45C5 42 5 37 0 34', 0.9); }, r + pose.near * 0.12);
    for (const [m, y, l, k] of [[15, 0, 21, 2], [14, -3, 16, 3], [12, -5, 11, 4]]) for (let i = 0; i < m; i++) { const u = i / (m - 1), x = -33 + 73 * u, v = -158 + y + 5 * Math.sin(u * 3.14), h = l * (0.85 + ((i * 37) % 10) / 28), q = (u - 0.55) * 9; lock([[x, v], [x + q * 0.2 - 1, v + h * 0.4], [x + q * 0.5 + 2, v + h * 0.7], [x + q + (i % 2 ? -3 : 0), v + h]], 4.6, FUR, k, { lw: 0.7, k: 1.6 }); }
    strap('M-34 -162C-12 -154 20 -154 42 -163', 7, LEATHER, GOLD[5]); for (const x of [-26, -14, 31]) stud(x, x < 0 ? -159 + (x + 26) * 0.12 : -160, 2, GOLD);
    plate('M10 -172L24 -164L22 -150L10 -141L-2 -150L-4 -164Z', GOLD, 3, GOLD, [], 5, 1.8); gem(10, -157, 6, 9, SAPH, '#4aa8ff'); } };
}
function pauldron(S, R, k = 3) { // drawn round 0,0, the near shoulder
  for (const [y, w] of [[17, 17], [9, 20]]) plate(`M${-w - 3} ${y - 8}C-10 ${y + 3} 8 ${y + 3} ${w} ${y - 9}L${w - 2} ${y + 3}C8 ${y + 13} -12 ${y + 13} ${-w} ${y + 5}Z`, S, k - (y > 10), R, [], 5, 2);
  plate('M-25 5C-30 -12 -18 -24 0 -24C17 -23 25 -12 22 3C8 11 -10 12 -25 5Z', S, k, R, [['M-18 -4C-16 -13 -9 -18 0 -19', S[6], 2.4], ['M8 -26C16 -12 14 0 8 12H40V-26Z', S[k - 1]]], 7, 4);
  for (const [a, l] of [[-1.95, 25], [-1.55, 28], [-1.15, 26]]) feather(9, -4, a, l, 4.4, R, 4, 1); plate(ball(9, -5, 6), R, 3, R, [], 3, 1.4); gem(9, -5, 3, 4, SAPH);
}
const glove = (x, y, k, rot, S, R) => { grip(x, y, k, rot, S); at(x, y, k, () => { plate('M-17 -12C-10 -17 -4 -16 0 -12L1 12C-4 16 -11 16 -17 11C-20 4 -20 -5 -17 -12Z', S, 4, R, [], 4, 2.2); gem(-9, 0, 3.2, 5, SAPH); }, rot); };
function draw(t) {
  const beat = Math.sin(t * 1.5) * 0.025, K = skirt(t), DK = 0.42, lean = strike(-0.08, 0.13), sx = strike(-10, 24), sy = strike(3, 9), fx = strike(0, 30);
  const body = (fn) => { g.save(); g.translate(sx, sy); turn(0, -150, lean + (pose.near - pose.far) * 0.02); fn(); done(); g.restore(); };
  // the shaft slides through the front hand, the rear hand drives it
  const A = -0.215 + strike(0.06, 0.1), push = strike(-46, 50), R0 = [-20, -166], R = [R0[0] + Math.cos(A) * push, R0[1] + Math.sin(A) * push + strike(4, -14)], f = 112 + strike(18, -14), F = [R[0] + Math.cos(A) * f, R[1] + Math.sin(A) * f], sN = [-38, -226], sF = [44, -228], eN = elbow(sN, R, 57, 54, 1), eF = elbow(sF, F, 57, 54, 1);
  body(() => { at(22, -218, 1, () => wing(0.24, beat), strike(-0.06, 0.16), -0.74); at(-20, -216, 1, () => wing(0, beat), strike(0.08, -0.24)); backHair(t); });
  g.save(); g.translate(sx * 0.7, sy); K.back(); g.restore();
  step([20, -150], [66 + fx, -20], pose.far, pose.fl, () => leg([20 + sx * 0.8, -150 + sy], [58 + sx * 0.2 + fx, -90 + sy * 0.5], [64 + fx, -20], DK), () => sabaton(66 + fx, 0.7, DK));
  step([-14, -150], [-52, -20], pose.near, pose.nl, () => leg([-14 + sx * 0.8, -150 + sy], [-20 + sx * 0.4, -86 + sy * 0.6], [-54, -20], 0), () => sabaton(-54, 0.76, 0));
  body(() => {
    arm(sF, eF, F, DK); at(45, -229, 0.82, () => pauldron(deep(STEEL, DK, '#0d1434'), deep(GOLD, DK, '#0d1434')), 0, -0.8);
    neck(); torso(); K.front(); braid(t); at(7, -282.5, 0.315, () => head(t), 0, 0.362);
    at(R[0], R[1], 1, () => spear(t), A); glove(F[0], F[1], 0.62, A + 1.571, deep(STEEL, 0.3, '#0d1434'), deep(GOLD, 0.3, '#0d1434'));
    arm(sN, eN, R, 0); glove(R[0], R[1], 0.68, A + 1.571, STEEL, GOLD); at(sN[0], sN[1], 0.94, () => pauldron(STEEL, GOLD), 0.1);
  });
}
export const hero = { size: [830, 590], air: ['#fff6dc', '#0c1a48', '#e8f6ff'], draw };
export const dye = { L: [STEEL], D: [MAIL, SLATE, BLUE, WOOD], T: [GOLD], H: [WHITE, MID], G: [SAPH] }; // what shop items may recolour: main, dark, trim, light, glow
