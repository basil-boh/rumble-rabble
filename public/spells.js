// How abilities look in story mode, in the same painted style as the champions: broken ground, frost, magic circles, rock spires, blades of light.
// Decals lie on the floor and solid things stand on it; both are painted once and kept as pictures. Light is drawn live.
import { ramp, at, ff, fill, line, dot, glow, stud, paint } from './mobkit.js';
import { drawShot, drawThing } from './summons.js';
const TAU = Math.PI * 2, { sin, cos, min, max, PI } = Math;
const dice = (seed) => { let q = seed * 7919 + 11; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
const full = (c) => (c.length < 7 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7));
const tint = (c, a) => full(c) + Math.round(max(0, min(1, a)) * 255).toString(16).padStart(2, '0');

// ---------- what lies on the floor: 512 across, the middle at 0,0, reaching to 250 ----------
const wash = (q, stops, r = 250) => { const d = q.createRadialGradient(0, 0, 0, 0, 0, r); for (const [u, c] of stops) d.addColorStop(u, c); q.fillStyle = d; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); };
// Cracks running out from the middle, forking and thinning as they go. passes: colour and width, widest first.
function cracks(q, n, seed, from, to, passes, wander = 0.34) {
  const r = dice(seed), runs = [], walk = (a, d, end, w) => { const p = [[cos(a) * d, sin(a) * d]], W = [w]; while (d < end) { d += 20 + r() * 20; a += (r() - 0.5) * wander; p.push([cos(a) * d, sin(a) * d]); W.push(w * max(0.12, 1 - d / end)); if (r() < 0.3 && w > 0.45 && d < end * 0.8) walk(a + (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.35), d, min(end, d + 50 + r() * 70), w * 0.55); } runs.push([p, W]); };
  for (let i = 0; i < n; i++) walk(i / n * TAU + r() * 0.35, from, to * (0.72 + r() * 0.28), 1);
  q.lineCap = q.lineJoin = 'round'; for (const [c, w] of passes) { q.strokeStyle = c; for (const [p, W] of runs) for (let i = 1; i < p.length; i++) { q.lineWidth = w * W[i - 1]; q.beginPath(); q.moveTo(...p[i - 1]); q.lineTo(...p[i]); q.stroke(); } }
}
// A drawn magic circle: rings, letters nobody can read between them, and a star inside.
function circleOf(q, col, points, skip, seed) {
  const r = dice(seed), ring = (R, w) => { q.lineWidth = w; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.stroke(); };
  wash(q, [[0, tint(col, 0.1)], [0.6, tint(col, 0.06)], [0.93, tint(col, 0.42)], [1, tint(col, 0)]]);
  for (const [c, k, blur] of [[tint(col, 0.9), 1.7, 16], ['#ffffffd0', 0.6, 0]]) {
    q.strokeStyle = c; q.shadowColor = col; q.shadowBlur = blur; q.lineCap = q.lineJoin = 'round'; ring(240, 4.5 * k); ring(196, 2.6 * k); ring(118, 2 * k); q.lineWidth = 2.4 * k;
    q.beginPath(); for (let i = 0; i <= points; i++) { const a = i * skip / points * TAU - PI / 2; q.lineTo(cos(a) * 194, sin(a) * 194); } q.stroke();
    const g2 = dice(seed + 3); for (let i = 0; i < 26; i++) { q.save(); q.rotate(i / 26 * TAU); q.translate(0, -218); q.beginPath(); for (let j = 0; j < 3; j++) { q.moveTo((g2() - 0.5) * 20, (g2() - 0.5) * 26); q.lineTo((g2() - 0.5) * 20, (g2() - 0.5) * 26); } q.stroke(); q.restore(); }
    for (let i = 0; i < points; i++) { const a = i / points * TAU - PI / 2; q.beginPath(); q.arc(cos(a) * 157, sin(a) * 157, 11, 0, TAU); q.stroke(); }
  } q.shadowBlur = 0; void r;
}
const DECAL = {
  crack(q) { // the Golem breaks the ground: molten light in the cracks
    wash(q, [[0, '#1a0e0ad8'], [0.35, '#2a1810a0'], [0.8, '#2a181048'], [1, '#2a181000']]); const r = dice(5);
    for (let i = 0; i < 34; i++) { const a = r() * TAU, d = 70 + r() * 160, z = 10 + r() * 20; q.save(); q.translate(cos(a) * d, sin(a) * d); q.rotate(r() * 6); const p = Array.from({ length: 6 }, (_, k) => [cos(k * 1.05) * z * (0.7 + r() * 0.5), sin(k * 1.05) * z * (0.7 + r() * 0.5)]); for (const [dx, dy, c] of [[3, 5, '#0b0808c0'], [0, 0, '#5c5a5e'], [-2, -3, '#85838a']]) { q.fillStyle = c; q.beginPath(); p.forEach(([x, y]) => q.lineTo(x * (dy < 0 ? 0.72 : 1) + dx, y * (dy < 0 ? 0.72 : 1) + dy)); q.fill(); } q.restore(); }
    cracks(q, 11, 9, 8, 245, [['#120906', 22], ['#8f2c08', 13], ['#ff7a14', 7.5], ['#ffd36a', 3.6], ['#fffbe0', 1.4]]); wash(q, [[0, '#ffb04ac0'], [0.3, '#ff7a1440'], [1, '#ff7a1400']], 150);
  },
  scorch(q) { wash(q, [[0, '#0d0706e0'], [0.45, '#1a0d08b0'], [0.8, '#2a150c50'], [1, '#2a150c00']]); cracks(q, 9, 21, 20, 200, [['#0a0504', 12], ['#c43c0c', 5], ['#ffb347', 1.8]], 0.6); const r = dice(8); for (let i = 0; i < 60; i++) { const a = r() * TAU, d = r() * 215; q.fillStyle = ['#ff8a2a', '#ffcf6a', '#d8420f'][i % 3] + 'c0'; q.beginPath(); q.arc(cos(a) * d, sin(a) * d, 1.5 + r() * 2.6, 0, TAU); q.fill(); } },
  frost(q) { // a sheet of ice with a great snowflake grown through it
    wash(q, [[0, '#e8fbffb8'], [0.55, '#a8def498'], [0.86, '#7cc4ec90'], [0.95, '#f4feffb0'], [1, '#d8f6ff00']]); cracks(q, 8, 33, 30, 240, [['#4a9acb70', 5], ['#ffffffb0', 2]], 0.8);
    const twig = (l, w, n) => { q.lineWidth = w; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -l); q.stroke(); if (n) for (const u of [0.3, 0.48, 0.65, 0.82]) for (const s of [-1, 1]) { q.save(); q.translate(0, -l * u); q.rotate(s * 0.95); twig(l * 0.34 * (1.1 - u), w * 0.6, n - 1); q.restore(); } };
    q.lineCap = 'round'; for (const [c, k] of [['#3f8fc860', 2.3], ['#ffffffe0', 1]]) { q.strokeStyle = c; for (let i = 0; i < 6; i++) { q.save(); q.rotate(i * TAU / 6 + 0.2); twig(222, 6 * k, 2); q.restore(); } }
    const r = dice(12); q.strokeStyle = '#ffffffc0'; for (let i = 0; i < 150; i++) { const a = r() * TAU, d = 218 + r() * 12; q.lineWidth = 1 + r() * 2; q.beginPath(); q.moveTo(cos(a) * d, sin(a) * d); q.lineTo(cos(a + 0.03) * (d + 8 + r() * 20), sin(a + 0.03) * (d + 8 + r() * 20)); q.stroke(); }
  },
  holy: (q) => circleOf(q, '#ffc93c', 8, 3, 2), soul: (q) => circleOf(q, '#35e08c', 7, 3, 4), blood: (q) => { wash(q, [[0, '#4a0612b0'], [0.7, '#6a0a1c70'], [1, '#6a0a1c00']]); circleOf(q, '#ff2e4e', 5, 2, 6); },
  spirit: (q) => circleOf(q, '#5fe0a0', 6, 2, 8), arcane: (q) => circleOf(q, '#b06bff', 9, 4, 10), sky: (q) => circleOf(q, '#6cc4ff', 8, 3, 12),
  bramble(q) { wash(q, [[0, '#10240cc0'], [0.6, '#1c3a1480'], [1, '#1c3a1400']]); cracks(q, 9, 41, 6, 240, [['#0e0a06', 20], ['#4a2f1a', 14], ['#8a5f34', 7], ['#c49a5c', 2]], 0.9); const r = dice(17); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = 40 + r() * 195; q.save(); q.translate(cos(a) * d, sin(a) * d); q.rotate(r() * 6); q.fillStyle = ['#3f8a2c', '#6fbf45', '#a8e06a'][i % 3]; q.beginPath(); q.moveTo(0, -11); q.quadraticCurveTo(8, 0, 0, 11); q.quadraticCurveTo(-8, 0, 0, -11); q.fill(); q.restore(); } },
  clock(q) {
    wash(q, [[0, '#2a347ab0'], [0.7, '#3c4aa870'], [0.95, '#8f9cff70'], [1, '#8f9cff00']]); q.shadowColor = '#ffdf8a'; q.strokeStyle = q.fillStyle = '#ffe6a4'; q.shadowBlur = 10; for (const [R, w] of [[242, 7], [226, 2.5], [160, 2.5], [60, 3]]) { q.lineWidth = w; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.stroke(); }
    for (let i = 0; i < 60; i++) { q.save(); q.rotate(i / 60 * TAU); q.lineWidth = i % 5 ? 2 : 5; q.beginPath(); q.moveTo(0, -226); q.lineTo(0, i % 5 ? -216 : -208); q.stroke(); q.restore(); }
    q.font = '700 34px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { q.save(); q.rotate(i / 12 * TAU); q.fillText(t, 0, -185); q.restore(); });
    for (let i = 0; i < 16; i++) { q.save(); q.rotate(i / 16 * TAU); q.fillRect(-6, -78, 12, 18); q.restore(); } q.shadowBlur = 0;
  },
};
const decals = {};
function decal(name) { return (decals[name] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); q.translate(256, 256); DECAL[name](q); return c; })()); }
function lay(g, name, x, y, r, a = 1, turn = 0) { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= min(1, a); g.translate(x, y); g.rotate(turn); const z = r * 256 / 245; g.drawImage(decal(name), -z, -z, z * 2, z * 2); g.restore(); }

// ---------- what stands on it ----------
const CRAG = ramp('#0e1016', '#565e6a', '#aeb8c4'), ROCK = ramp('#14161e', '#6d7884', '#d6dee6'), DIRT = ramp('#1c120c', '#6a4e38', '#c0a07c'), ICE = ramp('#123a78', '#58bdf4', '#f2fdff'), MOSS = ramp('#0c2412', '#4c9a34', '#c8f27c'), GOLD = ramp('#3c1f06', '#c98a24', '#ffeaa0'), MINT = ramp('#04302a', '#14907a', '#9af4dc'), PINK = ramp('#3a0820', '#e0407c', '#ffc4dc'), BONE = ramp('#5a4634', '#ecdcc0', '#ffffff');
// One jagged spire, leaning by r: a lit face, a shaded face, and light in its cracks.
const spire = (x, y, r, l, w, S, hot) => at(x, y, 1, () => {
  ff(`M${-w} 6L${-w * 1.06} ${-l * 0.26}L${-w * 0.66} ${-l * 0.46}L${-w * 0.68} ${-l * 0.68}L${w * 0.16} ${-l}L${w * 0.46} ${-l * 0.7}L${w * 0.64} ${-l * 0.44}L${w} ${-l * 0.3}L${w * 1.06} 6Z`, S, 3, [[`M${w * 0.16} ${-l}L${-w * 0.06} ${-l * 0.6}L${w * 0.2} ${-l * 0.3}L0 8H${w * 2}V${-l}Z`, S[1]], [`M${w * 0.16} ${-l}L${-w * 0.06} ${-l * 0.6}L${-w * 0.5} ${-l * 0.44}L${-w * 2} ${-l * 0.5}V${-l}Z`, S[S === ICE ? 5 : 4]], [`M${-w * 0.5} ${-l * 0.44}L${-w * 0.2} ${-l * 0.2}L${-w * 0.36} 6`, S[1], 1.5]], 4, 1.5);
  if (hot) { const d = `M${-w * 0.7} ${-l * 0.12}L${-w * 0.2} ${-l * 0.24}L${-w * 0.3} ${-l * 0.42}L${w * 0.16} ${-l * 0.55}L${w * 0.06} ${-l * 0.74}M${-w * 0.2} ${-l * 0.24}L${w * 0.44} ${-l * 0.14}`; line(d, '#4a1404', 5); line(d, hot, 2.8); line(d, '#fff0b0', 1); glow(0, -l * 0.36, l * 0.24, hot, 0.3); }
}, r);
const rubble = (S, xs) => { for (const [x, y, z] of xs) ff(`M${x - z} ${y}L${x - z * 0.7} ${y - z * 0.8}L${x + z * 0.1} ${y - z * 1.05}L${x + z * 0.9} ${y - z * 0.5}L${x + z} ${y}Z`, S, 3, [[`M${x + z * 0.1} ${y - z * 1.05}L${x} ${y}H${x + z * 2}V${y - z}Z`, S[1]]], 2.5, 1.2); };
// The Golem's boulder: fitted blocks of his own stone, molten in the joints, moss on top.
function boulder() {
  const r = dice(19), rim = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU, d = 84 * (0.93 + r() * 0.1); return [cos(a) * d, sin(a) * d]; }), P = (l) => 'M' + l.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', lit = (x, y) => max(1, min(4, Math.round(2.7 - (x + y * 1.4) / 70)));
  fill(P(rim), '#160a06'); fill(P(rim.map(([x, y]) => [x * 0.93, y * 0.93])), '#ff7a14'); glow(0, 0, 84, '#ff8a14', 0.35);
  const mid = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + 0.2 + (r() - 0.5) * 0.5, d = 24 + r() * 30; return [cos(a) * d - 9, sin(a) * d - 7]; }), shrink = (l, k) => { const cx = l.reduce((t, p) => t + p[0], 0) / l.length, cy = l.reduce((t, p) => t + p[1], 0) / l.length; return [l.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]), cx, cy]; };
  const block = (l, k = 0.88) => { const [q, cx, cy] = shrink(l, k), n = lit(cx, cy); ff(P(q), CRAG, n, [[P(shrink(q, 0.7)[0].map(([x, y]) => [x - 2, y - 3])), CRAG[min(6, n + 1)]], [`M${cx - 9} ${cy + 3}l7 -5l5 6l8 -3`, CRAG[max(0, n - 2)], 1.6]], 5, 1.6); };
  for (let i = 0; i < 13; i++) { const a = rim[i], b = rim[(i + 1) % 13], u = Math.floor(i / 13 * 7), v = Math.floor(((i + 1) % 13) / 13 * 7); block(u === v ? [a, b, mid[v]] : [a, b, mid[v], mid[u]], 0.84); }
  block([mid[0], mid[1], mid[2], mid[3]], 0.86); block([mid[3], mid[4], mid[5], mid[6], mid[0]], 0.88);
  ff('M-62 -50C-46 -78 -14 -92 14 -84C22 -76 8 -72 -2 -74C-10 -62 -22 -70 -28 -60C-38 -50 -48 -58 -62 -50Z', MOSS, 3, [], 4, 1.2); ff('M46 -66C60 -58 72 -44 76 -26C68 -28 66 -38 58 -42C54 -52 46 -56 46 -66Z', MOSS, 2, [], 3, 1.1); ff('M-74 30C-66 44 -54 58 -42 64C-46 54 -54 50 -56 42C-62 40 -66 32 -74 30Z', MOSS, 2, [], 3, 1.1);
}
export function rolling(g, r, turn) { const p = solid('roll'), k = r / 84; g.save(); g.rotate(turn); g.drawImage(p.c, -p.W / 2 * k, (30 - p.H + 90) * k, p.W * k, p.H * k); g.restore(); }
const SOLID = {
  crag: [250, 250, () => { spire(-52, 0, -0.52, 78, 21, CRAG); spire(54, 0, 0.48, 72, 21, CRAG); spire(-27, 2, -0.22, 122, 27, CRAG, '#ff8a14'); spire(32, 2, 0.22, 106, 26, CRAG, '#ff8a14'); spire(2, 6, 0.02, 160, 35, CRAG, '#ff8a14'); ff('M-34 -46C-30 -60 -14 -64 -4 -56C-10 -48 -16 -52 -20 -42C-26 -36 -32 -38 -34 -46Z', MOSS, 3, [], 3, 1.1); ff('M-20 -108C-12 -122 6 -124 14 -114C8 -106 2 -112 -4 -102C-10 -98 -16 -102 -20 -108Z', MOSS, 3, [], 2.4, 1); ff('M26 -72C36 -84 52 -80 54 -70C46 -66 42 -70 36 -62C30 -62 26 -66 26 -72Z', MOSS, 2, [], 2.4, 1); rubble(DIRT, [[-72, 8, 13], [66, 8, 15], [-46, 13, 16], [44, 14, 13]]); rubble(ROCK, [[-14, 14, 13], [18, 16, 11], [-88, 10, 7], [86, 10, 8]]); glow(0, 0, 60, '#ff8a14', 0.3); }],
  roll: [240, 240, () => at(0, -90, 1, boulder)],
  shard: [220, 210, () => { spire(-38, 0, -0.48, 74, 12, ICE); spire(38, 0, 0.44, 70, 12, ICE); spire(-17, 2, -0.18, 116, 15, ICE); spire(20, 2, 0.2, 100, 14, ICE); spire(1, 5, 0, 148, 18, ICE); rubble(ICE, [[-56, 8, 9], [52, 8, 10], [-20, 12, 9], [22, 12, 8]]); glow(0, -50, 90, '#7fe0ff', 0.45); }],
  chunk0: [80, 90, () => { ff('M-22 -6L-16 -30L4 -38L22 -26L24 -4L6 6L-14 4Z', ROCK, 3, [['M4 -38L-2 -16L24 -4V-38Z', ROCK[2]], ['M-2 -16L-22 -6L-14 6L10 8L24 -4Z', ROCK[1]]], 4, 1.4); }],
  chunk1: [80, 90, () => { ff('M-18 -4L-20 -20L-4 -30L16 -26L20 -8L8 4Z', DIRT, 3, [['M-4 -30L0 -12L20 -8V-30Z', DIRT[2]]], 4, 1.4); }],
  chunk2: [80, 90, () => { ff('M-20 -8L-12 -30L10 -34L22 -14L10 4L-10 4Z', ROCK, 3, [['M10 -34L4 -14L10 4H24V-30Z', ROCK[1]]], 4, 1.4); line('M-14 -12L-2 -16L4 -26', '#ff8a14', 2.6); line('M-14 -12L-2 -16L4 -26', '#ffe9a0', 1); glow(-2, -16, 18, '#ff8a14', 0.7); }],
  jack: [190, 250, () => { // springs out of the Jester's box: a grinning porcelain face
    let d = 'M0 0'; for (let i = 0; i < 9; i++) d += `Q${i % 2 ? -34 : 34} ${-6 - i * 11} 0 ${-12 - i * 11}`; line(d, '#0c0a12', 10); line(d, '#8b98ae', 6); line(d, '#eef4ff', 2);
    for (const [s, S] of [[-1, PINK], [1, MINT]]) { ff(`M0 -168C${s * 18} -186 ${s * 48} -184 ${s * 62} -150C${s * 48} -156 ${s * 36} -148 ${s * 26} -138Z`, S, 3, [[`M${s * 8} -166C${s * 26} -174 ${s * 44} -168 ${s * 56} -154`, S[5], 2]], 5, 1.4); stud(s * 62, -146, 6, GOLD); }
    ff('M-28 -142C-28 -166 28 -166 28 -142C28 -116 12 -100 0 -100C-12 -100 -28 -116 -28 -142Z', BONE, 3, [], 6, 1.5); for (const s of [-1, 1]) { fill(`M${s * 5} -138C${s * 8} -148 ${s * 20} -148 ${s * 22} -138C${s * 18} -132 ${s * 9} -132 ${s * 5} -138Z`, '#140a14'); dot(s * 13, -139, 3.2, '#ffcf3a'); glow(s * 13, -139, 12, '#ffb02a', 0.9); line(`M${s * 13} -150V-158M${s * 13} -130V-120`, '#c2184e', 2.6); }
    fill('M-18 -122C-8 -114 8 -114 18 -122C14 -106 -14 -106 -18 -122Z', '#2a0612'); line('M-18 -122C-8 -114 8 -114 18 -122', '#c2184e', 2.4); line('M-9 -117V-110M0 -116V-108M9 -117V-110', '#fff6e4', 2.4); for (let i = -2; i <= 2; i++) ff(`M${i * 13 - 9} -98L${i * 13} -84L${i * 13 + 9} -98Z`, i % 2 ? PINK : GOLD, 3, [], 2, 1.1); }],
};
const solids = {}; let warmed = 0;
function solid(name) { return (solids[name] ??= (() => { const [W, H, fn] = SOLID[name]; return { c: paint(W, H, 1.1, ['#fff0d0', '#0c1230', '#ffe9c4'], fn), W, H }; })()); }
const put = (g, name, k, up = 1) => { const p = solid(name); g.drawImage(p.c, -p.W / 2 * k, (30 - p.H) * k * up, p.W * k, p.H * k * up); };
// Paints one thing a frame before it is needed, so that the first cast does not stutter.
export function warm() { const all = [...Object.keys(DECAL).map((k) => () => decal(k)), ...Object.keys(SOLID).map((k) => () => solid(k))]; if (warmed < all.length) all[warmed++](); }

// ---------- light, drawn live ----------
export function halo(g, x, y, r, color, a = 1, w = 0.24) { // a shockwave: bright at its edge, soft inside
  if (r < 2 || a <= 0) return; const d = g.createRadialGradient(x, y, r * max(0, 1 - w * 2), x, y, r * 1.05), c = full(color); d.addColorStop(0, c + '00'); d.addColorStop(0.62, tint(c, 0.4)); d.addColorStop(0.88, c); d.addColorStop(0.93, '#ffffff'); d.addColorStop(1, c + '00');
  g.save(); g.globalAlpha *= min(1, a); g.fillStyle = d; g.beginPath(); g.arc(x, y, r * 1.05, 0, TAU); g.fill(); g.restore();
}
function ball(g, x, y, r, c, a = 1) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, '#ffffff'); d.addColorStop(0.25, full(c)); d.addColorStop(1, full(c) + '00'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= min(1, a); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
// The sweep of a blade from angle st to en: thin at the tail, full near the tip, white along the edge.
function crescent(g, x, y, r, st, en, thick, color, core = '#ffffff') {
  const N = 22, P = (k, t) => { const a = st + (en - st) * t, d = r - thick * k * sin(PI * t ** 1.35) ** 0.8; return [x + cos(a) * d, y + sin(a) * d]; }, A = P(0, 0), B = P(0, 1), shape = (k, o) => { g.beginPath(); for (let i = 0; i <= N; i++) { const [px, py] = P(-o, i / N); g.lineTo(px, py); } for (let i = N; i >= 0; i--) { const [px, py] = P(k, i / N); g.lineTo(px, py); } g.closePath(); }, grad = (c, a) => { const d = g.createLinearGradient(...A, ...B); d.addColorStop(0, tint(c, 0)); d.addColorStop(0.45, tint(c, a * 0.6)); d.addColorStop(1, tint(c, a)); return d; };
  g.save(); g.fillStyle = grad(color, 0.38); shape(1.5, 0.4); g.fill(); g.fillStyle = grad(color, 0.95); shape(0.9, 0.06); g.fill(); g.fillStyle = grad(core, 1); shape(0.34, 0); g.fill(); g.restore();
}
const lens = (g, l, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w, l, 0); g.quadraticCurveTo(0, w, -l, 0); g.fill(); };
const SWING = { 1: ['#ff4a30', '#fff4e6'], 6: ['#ffbe2e', '#fffbe0'], 7: ['#9a5cff', '#f4e8ff'], 11: ['#ff1e46', '#ffd0d8', 3], 12: ['#ff9a3a', '#fff0d0', 3], 14: ['#ff9a1e', '#fff6d0'], 17: ['#a08a74', '#ffc04a'] };
const smoke = {}; function puff(c) { return (smoke[c] ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 96; const q = v.getContext('2d'), r = dice(c.charCodeAt(2) + c.charCodeAt(5)); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 24, z = 13 + r() * 13, x = 48 + cos(a) * d, y = 48 + sin(a) * d, e = q.createRadialGradient(x - z * 0.3, y - z * 0.35, 0, x, y, z); e.addColorStop(0, c + '90'); e.addColorStop(1, c + '00'); q.fillStyle = e; q.fillRect(0, 0, 96, 96); } return v; })()); }
const cloud = (g, x, y, r, c, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= min(1, a); g.drawImage(puff(c), x - r, y - r, r * 2, r * 2); g.restore(); };
// Broken stone thrown up from x,y and falling back.
function debris(g, H, x, y, u, n, far, high, seed, k = 0.4) { const r = dice(seed); for (let i = 0; i < n; i++) { const a = r() * TAU, d = far * (0.35 + r() * 0.65) * u, h = high * (0.5 + r() * 0.8) * 4 * u * (1 - u), z = k * (0.5 + r() * 0.7), s = (r() - 0.5) * 14; H.upright(x + cos(a) * d, y + sin(a) * d, 1, () => { g.translate(x + cos(a) * d, y + sin(a) * d - h); g.rotate(u * s); g.translate(0, 14 * z); put(g, 'chunk' + i % 3, z); }); } }
const pin = (x) => Math.abs(Math.round(x * 7)) % 997 + 1; // a steady number for a place

// ---------- effects that flash by. u runs from 0 to 1. Returns false for the ones drawn elsewhere ----------
// The part of them that lies on the ground, under everyone's feet.
export function fxFloor(g, q, u) {
  const { x, y } = q, out = 1 - u, ease = 1 - (1 - u) ** 3;
  switch (q.k) {
    case 'slash': if (q.cls === 17 && q.big) lay(g, 'crack', x + cos(q.a) * q.r * 0.8, y + sin(q.a) * q.r * 0.8, 58, out * 1.4, x); break;
    case 'boom': if (q.kind === 'stone') lay(g, 'crack', x, y, q.r * 1.25, out * 1.3, x); else if (q.kind !== 'flash') lay(g, 'scorch', x, y, q.r * 0.95, min(1, out * 1.6), x); break;
    case 'nova': lay(g, 'frost', x, y, q.r * min(1, ease * 1.3), min(1, out * 2), 0.3); break;
    case 'quake': lay(g, 'crack', x, y, q.r * min(1, 0.45 + ease), min(1, out * 1.9), q.r); break;
    case 'spike': lay(g, 'crack', x, y, 62, min(1, out * 2.2), x); break;
    case 'roots': lay(g, 'bramble', x, y, q.r * 1.1, min(1, out * 2.4), x); break;
    case 'holy': lay(g, 'holy', x, y, q.r, min(1, out * 1.8), u * 0.7); break;
    case 'rewind': for (const [a, b] of [[x, y], [q.tx, q.ty]]) lay(g, 'clock', a, b, 66, out * 1.5, -u * 5); break;
    case 'stop': lay(g, 'clock', x, y, q.r * min(1, ease * 1.5), min(1, out * 1.7), 0); hands(g, x, y, q.r, u * 0.4, min(1, out * 1.7)); break;
  }
}
export function fxArt(g, q, u, H) {
  const { x, y } = q, chest = 58 / H.flat, out = 1 - u, ease = 1 - (1 - u) ** 3;
  switch (q.k) {
    case 'slash': { const f = q.flip ? -1 : 1, st = q.a - 1.25 * f, en = q.a + 1.25 * f * min(1, u * 3.2 - 0.1), [c, core, claws] = SWING[q.cls] ?? ['#7fc4ff', '#ffffff'], T = (q.big ? 52 : 36) * (1 - u * 0.5); g.translate(0, -chest); g.globalAlpha = min(1, out * 1.7);
      if (claws) for (let i = 0; i < 3; i++) crescent(g, x, y, q.r * (0.62 + i * 0.21), st + i * 0.06 * f, en - i * 0.05 * f, T * 0.36, c, core); else crescent(g, x, y, q.r * 1.04, st, en, T, c, core);
      if (q.cls === 17) { const tx = x + cos(q.a) * q.r * 0.8, ty = y + sin(q.a) * q.r * 0.8; g.translate(0, chest); for (let i = 0; i < 4; i++) H.upright(tx, ty, 1, () => cloud(g, tx + (i - 1.5) * 22 * ease, ty - 14 - 26 * u, 20 + 26 * u, '#b8a48c', out * 0.8)); debris(g, H, tx, ty, u, q.big ? 7 : 4, 70, 34, pin(x + y), 0.34); }
      else if (q.cls === 14) { const tx = x + cos(q.a) * q.r * 0.85, ty = y + sin(q.a) * q.r * 0.85; ball(g, tx, ty, (q.big ? 62 : 38) * (0.6 + u), c, out); halo(g, tx, ty, (q.big ? 60 : 36) * ease, c, out); }
      const tip = q.a + 1.25 * f * min(1, u * 3.2 - 0.1); if (q.cls !== 17) ball(g, x + cos(tip) * q.r, y + sin(tip) * q.r, 26 * out, c, 0.9); return true; }
    case 'spin': { g.translate(0, -chest); g.globalAlpha = min(1, out * 1.6); const [c, core] = SWING[q.cls] ?? ['#7fc4ff', '#ffffff']; for (const [o, k] of [[0, 1], [2.1, 0.86], [4.2, 0.94]]) { const a = u * 9 + o; crescent(g, x, y, q.r * k, a - 1.7, a, 40 * out, c, core); } halo(g, x, y + chest * 0.6, q.r * ease, c, out * 0.45, 0.12); return true; }
    case 'cut': { g.translate(x, y - 48 / H.flat); g.rotate(q.a); const l = 96 * min(1, u * 5), w = 26 * out, c = SWING[q.cls]?.[0] ?? '#9fd0ff'; g.globalAlpha = min(1, out * 1.6); lens(g, l * 1.12, w * 1.7, tint(c, 0.4)); lens(g, l, w, c); lens(g, l * 0.92, w * 0.42, '#ffffff'); g.rotate(1.1); lens(g, l * 0.4, w * 0.5, '#ffffffc0'); ball(g, 0, 0, 44 * out, c, 0.9); return true; }
    case 'thrust': { g.translate(x, y - 58 / H.flat); g.rotate(q.a); const l = q.r * min(1, u * 3.4), d = g.createLinearGradient(20, 0, l + 30, 0); d.addColorStop(0, '#6cc4ff00'); d.addColorStop(0.7, '#6cc4ffc0'); d.addColorStop(1, '#ffffff'); g.globalAlpha = out; g.fillStyle = d; for (const [w, k] of [[24, 1], [9, 1.05]]) { g.beginPath(); g.moveTo(18, -w * 0.2); g.quadraticCurveTo(l * 0.7, -w, l * k + 34, 0); g.quadraticCurveTo(l * 0.7, w, 18, w * 0.2); g.fill(); } for (let i = 1; i < 4; i++) { g.save(); g.translate(l * i / 3.4 + 20, 0); g.scale(0.34, 1); halo(g, 0, 0, (30 - i * 5) * (0.5 + u), '#8fd4ff', out * 0.8); g.restore(); } ball(g, l + 26, 0, 34 * out, '#8fd4ff', 1); return true; }
    case 'gust': { g.translate(x, y - chest); g.rotate(q.a); for (let n = 0; n < 5; n++) { const r = 40 + ease * 215 - n * 30; if (r > 24) { g.globalAlpha = out * (1 - n * 0.14); crescent(g, 0, 0, r, n % 2 ? 0.85 : -0.85, n % 2 ? -0.8 : 0.8, 26, '#9fdcff'); } } for (let i = 0; i < 9; i++) { const a = -0.7 + i * 0.175, r = 60 + ease * (120 + (i * 37) % 70); cloud(g, cos(a) * r, sin(a) * r, 18 + 20 * u, '#e6f6ff', out * 0.7); } return true; }
    case 'boom': {
      if (q.kind === 'stone') { const n = q.r / 45; halo(g, x, y, q.r * 1.7 * ease, '#c9b294', out * 0.7); for (let i = 0; i < 9; i++) { const a = i * 0.7, d = q.r * 1.1 * ease; H.upright(x, y, 1, () => cloud(g, x + cos(a) * d, y + sin(a) * d * 0.4 - 10 - 20 * u, (18 + 26 * u) * n, '#a8947c', out * 0.85)); } debris(g, H, x, y, u, 8, q.r * 1.8, 44, pin(x), 0.36); return true; }
      const cold = q.kind === 'flash', [a1, a2, a3] = cold ? ['#dff4ff', '#8fd0ff', '#b8cede'] : ['#ffdf7a', '#ff7a1c', '#4a3a36'], R = q.r; halo(g, x, y, R * (0.35 + 0.8 * ease), a2, out * 0.9);
      H.upright(x, y, 1, () => { for (const hot of [false, true]) { const r = dice(pin(x + y)); for (let i = 0; i < 13; i++) { const a = r() * TAU, d = R * 0.62 * ease * (0.3 + r() * 0.7), z = R * (0.3 + r() * 0.24) * (0.6 + 0.7 * ease), px = x + cos(a) * d, py = y - R * 0.2 + sin(a) * d * 0.62 - u * R * 0.5; if (!hot) { cloud(g, px, py, z * 1.15, a3, max(0, min((u - 0.12) * 3, out * 1.2)) * 0.85); continue; } g.save(); g.globalCompositeOperation = 'lighter'; cloud(g, px * 0.94 + x * 0.06, py + R * 0.05, z * 0.92, a2, (1 - u * 1.45) * 1.2); cloud(g, px * 0.8 + x * 0.2, py + R * 0.06, z * 0.6, a1, (1 - u * 2) * 1.2); g.restore(); } }
        if (u < 0.3) ball(g, x, y - R * 0.2, R * 1.1, a1, 1 - u / 0.3); }); return true; }
    case 'ring': halo(g, x, y - 15, q.r * ease, q.color, out); return true;
    case 'nova': halo(g, x, y, q.r * 1.06 * ease, '#8fe0ff', out); around(g, H, x, y, q.r * 0.8, 9, 'shard', 0.34, rise(u)); H.upright(x, y, 1, () => ball(g, x, y - 26, q.r * 0.8 * out, '#9fe8ff', out)); return true;
    case 'quake': { // the Golem's fists: the ground splits and a crown of rock comes up round it
      halo(g, x, y, q.r * 1.1 * ease, '#ffa040', out * 0.8, 0.14); const n = Math.round(q.r / 15), up = rise(u); around(g, H, x, y, q.r * 0.86, n, 'crag', 0.4, up);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2, px = x + cos(a) * q.r * 0.9, py = y + sin(a) * q.r * 0.9; H.upright(px, py, 1, () => cloud(g, px, py - 8 - 34 * u, 24 + 30 * u, '#b09a80', out * 0.75)); } debris(g, H, x, y, u, 12, q.r * 1.15, 74, pin(q.r + x), 0.42); return true; }
    case 'spike': { const up = rise(u); H.upright(x, y, 1, () => { ball(g, x, y - 10, 60 * out, '#ff9a2e', 0.5 * out); g.save(); g.beginPath(); g.rect(x - 90, y - 180, 180, 190); g.clip(); g.translate(x, y); if (pin(x) % 2) g.scale(-1, 1); put(g, 'crag', 0.62, up); g.restore(); for (let i = 0; i < 4; i++) cloud(g, x + (i - 1.5) * 24, y - 4 - 26 * u, 18 + 20 * u, '#b09a80', out * 0.8); }); debris(g, H, x, y, u, 5, 80, 56, pin(x + y), 0.34); return true; }
    case 'roots': { const up = rise(u), spots = Array.from({ length: 9 }, (_, n) => { const a = n * 0.72, d = n ? q.r * 0.64 : 0; return [x + cos(a) * d, y + sin(a) * d * 0.85, n]; }).sort((a, b) => a[1] - b[1]); for (const [px, py, n] of spots) H.upright(px, py, 1, () => { g.translate(px, py); if (n % 2) g.scale(-1, 1); g.scale(1, max(0.02, up)); drawThing(g, 'root', 0, n ? 0.6 : 0.84); }); halo(g, x, y, q.r * 1.15 * ease, '#8fdf5a', out * 0.7); return true; }
    case 'jackpop': H.upright(x, y, 1, () => { const k = min(1, u * 7) + sin(u * 26) * 0.1 * out; ball(g, x, y - 60, 90 * out, '#ff6aa8', out); g.translate(x, y - 6); g.rotate(sin(u * 22) * 0.12 * out); g.globalAlpha = min(1, out * 3); put(g, 'jack', 0.62, max(0.05, k)); }); return true;
    case 'holy': { const w = q.r * 0.8 * out; H.upright(x, y, 1, () => { const d = g.createLinearGradient(x - w, 0, x + w, 0); for (const [p, a] of [[0, 0], [0.25, 0.4], [0.5, 1], [0.75, 0.4], [1, 0]]) d.addColorStop(p, tint(p === 0.5 ? '#ffffff' : '#ffd75e', a)); g.globalAlpha = min(1, out * 1.5); g.fillStyle = d; g.fillRect(x - w, y - 900, 2 * w, 900); for (let i = 0; i < 7; i++) { const s = (i - 3) / 3; g.fillStyle = tint('#fff3c4', 0.5 * out); g.beginPath(); g.moveTo(x + s * w * 0.4 - 3, y - 900); g.lineTo(x + s * w * 0.4 + 3, y - 900); g.lineTo(x + s * w * 1.2 + 12, y); g.lineTo(x + s * w * 1.2 - 12, y); g.fill(); } ball(g, x, y - 30, q.r * out, '#ffd75e', out); }); halo(g, x, y, q.r * 1.1 * ease, '#ffd75e', out); return true; }
    case 'zap': { const jag = (P, amp, seed) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b) || 1, n = max(3, Math.round(l / 22)); for (let j = 1; j <= n; j++) { const k = j === n ? 0 : (sin(j * 12.9 + seed + i * 5) + sin(j * 4.7 + seed * 2)) * amp * 0.6; o.push([a + (c - a) * j / n - (d - b) / l * k, b + (d - b) * j / n + (c - a) / l * k]); } } return o; }, t = Math.floor(q.age * 32) * 4.1, main = jag(q.pts, 14, t), draw = (P, k) => { for (const [c, w] of [['#2a7fff38', 22], ['#58c4ff', 7], ['#ffffff', 2.8]]) { g.strokeStyle = c; g.lineWidth = w * k * (1 - u * 0.6); g.beginPath(); P.forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); } };
      g.translate(0, -42 / H.flat); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = min(1, out * 1.6); draw(main, 1); for (let i = 3; i < main.length - 1; i += 4) { const [a, b] = main[i], v = t + i * 2.3, l = 34 + (i * 17) % 30; draw(jag([[a, b], [a + cos(v) * l, b + sin(v) * l]], 7, t + i), 0.45); } for (const [a, b] of q.pts.slice(1)) ball(g, a, b, 62 * out, '#6cd0ff', 1); return true; }
    case 'rewind': { g.translate(0, -chest); for (let i = 0; i < 16; i++) { const k = i / 15, w = max(0, 1 - Math.abs(k - u) * 2.2); ball(g, x + (q.tx - x) * k, y + (q.ty - y) * k + sin(k * 9 + u * 8) * 9, 12 + 26 * w, i % 2 ? '#aab8ff' : '#ffe09a', out * (0.35 + w)); } return true; }
    case 'stop': halo(g, x, y, q.r * 1.05 * ease, '#aab8ff', out); return true;
  } return false;
}
const rise = (u) => (u < 0.16 ? (u / 0.16) * 1.12 : u < 0.26 ? 1.12 - (u - 0.16) * 1.2 : u < 0.66 ? 1 : max(0, 1 - ((u - 0.66) / 0.34) ** 1.6)); // up fast, a moment standing, back into the ground
function around(g, H, x, y, r, n, name, k, up) { // a crown of them, the far ones first
  if (up <= 0) return; const all = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.35; return [x + cos(a) * r, y + sin(a) * r, i]; }).sort((a, b) => a[1] - b[1]);
  for (const [px, py, i] of all) H.upright(px, py, 1, () => { g.beginPath(); g.rect(px - 70, py - 140, 140, 148); g.clip(); g.translate(px, py); g.scale(i % 2 ? -1 : 1, 1); g.rotate((px - x) / r * (i % 2 ? -0.24 : 0.24)); put(g, name, k * (0.78 + (i * 37 % 10) / 24), up); });
}
function hands(g, x, y, r, t, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); for (const [l, w, s] of [[0.66, 8, 1], [0.42, 12, 1 / 12]]) { g.save(); g.rotate(t * s * TAU); for (const [c, k] of [['#3a2a10', 1.5], ['#ffe6a4', 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-w * k * 0.5, r * 0.12); g.lineTo(-w * k, -r * l * 0.7); g.lineTo(0, -r * l - k * 3); g.lineTo(w * k, -r * l * 0.7); g.lineTo(w * k * 0.5, r * 0.12); g.fill(); } g.restore(); } g.restore(); ball(g, x, y, r * 0.16, '#ffdf8a', a); }

// ---------- effects that stay on the floor for a while. Returns false for the ones drawn elsewhere ----------
// Where a blow is about to land: the rim shows how far it reaches, and the light closes in as the moment comes.
function aimed(g, x, y, r, c, u) { const d = g.createRadialGradient(x, y, r * 0.2, x, y, r); d.addColorStop(0, tint(c, 0.1 + 0.2 * u)); d.addColorStop(0.8, tint(c, 0.22 + 0.2 * u)); d.addColorStop(0.97, tint(c, 0.75)); d.addColorStop(1, tint(c, 0.15)); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = 3.5; g.stroke(); halo(g, x, y, r * (1 - u * 0.92), c, 0.8, 0.1); }
export function zoneArt(g, z, time, H) {
  const { x, y, r } = z, soft = min(1, z.t * 2), up = (px, py, fn) => H.upright(px, py, 1, fn);
  switch (z.k) {
    case 'fire': lay(g, 'scorch', x, y, r * 1.08, min(1, z.t), z.id); return false; // the flames themselves are drawn over it
    case 'ice': lay(g, 'frost', x, y, r * 1.05, min(1, z.t) * 0.85, z.id); return true;
    case 'hands': lay(g, 'soul', x, y, r * 1.05, soft, time * 0.25); halo(g, x, y, r * (0.4 + 0.6 * ((time * 0.6) % 1)), '#35e08c', soft * (1 - (time * 0.6) % 1) * 0.7, 0.16); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 4, d = Math.sqrt((i + 0.5) / 9) * r * 0.85, px = x + cos(a) * d, py = y + sin(a) * d; up(px, py, () => { g.globalAlpha = soft; ball(g, px, py - 6, 26, '#35e08c', 0.5); g.translate(px, py); drawThing(g, 'hand', time + i * 0.4, 0.42); }); } return true;
    case 'blizzard': { const a = min(1, z.t); lay(g, 'frost', x, y, r, a * 0.9, 0.2); g.save(); g.globalAlpha = a; around(g, H, x, y, r * 0.93, 13, 'shard', 0.3, min(1, (5 - z.t) * 3)); g.restore(); up(x, y, () => { for (let i = 0; i < 12; i++) { const q = time * 1.5 + i * 0.524, d = r * (0.35 + (i % 4) * 0.19); cloud(g, x + cos(q) * d, y - 34 - (i % 3) * 26 + sin(q) * d * 0.4, 46 + (i % 3) * 14, '#dff4ff', a * 0.42); } g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const v = (time * 1.5 + i * 0.137) % 1, q = i * 2.4 + v * 1.3, d = Math.sqrt((i + 0.5) / 70) * r, px = x + cos(q) * d, py = y + sin(q) * d * 0.45 - 150 * (1 - v), n = 1 + i % 3; g.globalAlpha = a * sin(v * PI); g.strokeStyle = '#ffffff'; g.lineWidth = n * 0.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 7 + n * 2, py - 10 - n * 3); g.stroke(); } }); return true; }
    case 'totem': { const v = (time * 0.7) % 1; lay(g, 'spirit', x, y, r, min(1, z.t) * 0.9, time * 0.2); halo(g, x, y, r * v, '#7af0b0', (1 - v) * 0.8, 0.14); up(x, y, () => { g.translate(x, y); drawThing(g, 'totem', time, 0.62); }); up(x, y, () => ball(g, x, y - 40, 74, '#5fe0a0', 0.4)); return true; }
    case 'thunder': { g.save(); g.fillStyle = (() => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, '#0c143080'); d.addColorStop(0.85, '#10204a70'); d.addColorStop(0.97, '#58b0ffa0'); d.addColorStop(1, '#58b0ff00'); return d; })(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); up(x, y, () => { for (let i = 0; i < 22; i++) { const q = i * 2.4 + time * 0.35, d = r * Math.sqrt((i + 0.5) / 22); cloud(g, x + cos(q) * d, y - 190 + sin(q) * d * 0.26, 78 + (i % 4) * 14, i % 3 ? '#39435f' : '#5c6a8e', 0.62); } const f = Math.floor(time * 9); for (let i = 0; i < 2; i++) { const q = dice(f * 3 + i + 1); if (q() < 0.55) ball(g, x + (q() - 0.5) * r * 1.5, y - 185 + (q() - 0.5) * 60, 90, '#8fd4ff', 0.75); } }); return true; }
    case 'feast': { const v = 1 - (time * 0.9) % 1; lay(g, 'blood', x, y, r, soft, -time * 0.4); halo(g, x, y, r * v, '#ff2e4e', (1 - v) * 0.9 * soft, 0.16); for (let i = 0; i < 10; i++) { const w = (time * 0.8 + i * 0.31) % 1, a = i * 2.4 + w * 1.6, d = r * (1 - w) * 0.95; ball(g, x + cos(a) * d, y + sin(a) * d - 14, 13, '#ff2040', sin(w * PI)); } return true; }
    case 'magnet': { lay(g, 'arcane', x, y, r, 1, time * 1.6); for (const n of [0, 0.33, 0.66]) { const v = (z.t / 0.55 + n) % 1; halo(g, x, y, r * v, '#c07aff', 0.8 * (1 - v * 0.5), 0.12); } up(x, y, () => { ball(g, x, y - 24, 60, '#b06bff', 0.7); g.translate(x, y); drawThing(g, 'magnet', time, 0.5); }); return true; }
    case 'bubble': lay(g, 'clock', x, y, r, soft, 0); hands(g, x, y, r, time * 0.12, soft); up(x, y, () => { const R = r * 0.98, d = g.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y - R * 0.1, R); d.addColorStop(0, '#ffffff10'); d.addColorStop(0.75, '#7f92ff14'); d.addColorStop(0.96, '#aab8ff80'); d.addColorStop(1, '#ffffff00'); g.globalAlpha = soft; g.fillStyle = d; g.beginPath(); g.ellipse(x, y - R * 0.12, R, R * 0.72, 0, PI, TAU); g.ellipse(x, y - R * 0.12, R, R * H.flat, 0, 0, PI); g.fill(); }); return true;
    case 'stop': lay(g, 'clock', x, y, r, 0.6 + 0.4 * (1 - z.t / 0.35), 0); hands(g, x, y, r, time * 2, 1); return true;
    case 'roots': { const u = 1 - z.t / 0.5; lay(g, 'bramble', x, y, r * (0.5 + 0.6 * u), 0.3 + 0.7 * u, x); halo(g, x, y, r, '#8fdf5a', 0.75, 0.08); for (let n = 0; n < 7; n++) { const a = n * 0.9 + z.id, px = x + cos(a) * r * 0.62, py = y + sin(a) * r * 0.55; up(px, py, () => { g.translate(px, py); drawThing(g, 'root', 0, 0.12 + 0.42 * max(0, u)); }); } return true; }
    case 'spike': lay(g, 'crack', x, y, r * 1.2, 0.85, x); halo(g, x, y, r, '#ff9a2e', 0.6, 0.12); return true;
    case 'quake': { if (z.t > 0.55) return true; const u = 1 - z.t / 0.55; lay(g, 'crack', x, y, r * (0.3 + 0.7 * u), 0.35 + 0.65 * u, r); halo(g, x, y, r, '#ff9a2e', 0.55, 0.05); halo(g, x, y, r * u, '#ffd08a', 0.9, 0.1); return true; }
    case 'sky': { const u = 1 - z.t / 1.05; lay(g, 'sky', x, y, r, 0.5 + 0.5 * u, time * 0.6); halo(g, x, y, r * (1 - u), '#8fd4ff', 0.9, 0.14); up(x, y, () => ball(g, x, y - 10, r * 0.6 * u, '#8fd4ff', 0.6 * u)); return true; }
    case 'holy': { const u = 1 - z.t / 0.75; lay(g, 'holy', x, y, r, 0.35 + 0.65 * u, time * 0.8); halo(g, x, y, r * u, '#ffd75e', 0.8, 0.1); up(x, y, () => ball(g, x, y - 20, r * 0.7 * u, '#ffd75e', 0.5 * u)); return true; }
    case 'keg': aimed(g, x, y, r, '#ff5a2e', 1 - z.t / 0.95); up(x, y, () => { g.translate(x, y); drawThing(g, 'keg', time, 0.56 * (1 + sin(time * 40) * 0.04)); }); H.sparks(x + 9, y - 50, 1, '#ffd35c', 120, 5); return true;
    case 'strike': case 'flash': case 'bolt': case 'meteor': {
      const T = { strike: 0.7, flash: 0.5, bolt: 0.5, meteor: 1.05 }[z.k]; if (z.t > 1.1) return true; const q = max(0, min(1, z.t / T)); aimed(g, x, y, r, z.o === -1 ? '#ff3a30' : { strike: '#ff6a2a', flash: '#9fd8ff', bolt: '#58b8ff', meteor: '#ff6a1a' }[z.k], 1 - q);
      if (z.k === 'meteor') { lay(g, 'scorch', x, y, r * 0.8 * (1 - q), 0.8); const px = x + q * 260, py = y - q * 900; up(px, py, () => { ball(g, px, py, 170, '#ff7a22', 0.9); g.translate(px, py); g.rotate(0.28); drawShot(g, 'meteor', time, z.id, 1.1); }); }
      if (z.k === 'strike' && z.o >= 0 && q < 0.45) { const h = q * 1500; up(x, y, () => { ball(g, x, y - h - 10, 40, '#ff9a2a', 0.9); g.translate(x, y - h - 20); g.rotate(PI / 2); drawShot(g, 'rocket', time, z.id, 0.5); }); } return true; }
  } return false;
}
// Shields: a shell of light with a bright rim and a glint, instead of a drawn circle.
export function shell(g, x, y, r, c, a, time) { const d = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r); d.addColorStop(0, tint(c, 0.04)); d.addColorStop(0.7, tint(c, 0.12)); d.addColorStop(0.92, tint(c, 0.7)); d.addColorStop(0.97, '#ffffff'); d.addColorStop(1, tint(c, 0)); g.save(); g.globalAlpha *= a; g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); crescent(g, x, y, r * 0.86, -2.5 + sin(time) * 0.1, -1.5 + sin(time) * 0.1, r * 0.12, '#ffffff'); g.restore(); }
export function daze(g, x, y, time) { for (let n = 0; n < 5; n++) { const q = time * 4 + n * 1.257, px = x + cos(q) * 26, py = y + sin(q) * 7, z = 5 + sin(q) * 1.5; ball(g, px, py, 13, '#ffd34a', 0.8); g.fillStyle = '#fff6d0'; g.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? z * 0.32 : z * 1.35; g.lineTo(px + cos(i * PI / 4) * R, py + sin(i * PI / 4) * R); } g.fill(); } }
