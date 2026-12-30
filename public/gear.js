// The look of story mode items. Every fighter has a line of their own: a motif, a headgear shape, a back piece and six colour schemes that grow grander with each set.
// Painted with the tools from heroes.js. Everything faces right, feet at 0,0.
import { brush as b, flame } from './heroes.js';
import { ITEMS } from './story.js';
const TAU = Math.PI * 2, INK = '#1d2a2b', { put, live, tone, dot, stroke } = { put: (...a) => b.put(...a), live: (...a) => b.live(...a), tone: (...a) => b.tone(...a), dot: (...a) => b.dot(...a), stroke: (...a) => b.stroke(...a) };
const mix = (h, to, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
const f1 = (n) => n.toFixed(1), cos = Math.cos, sin = Math.sin;
// main, trim, glow for each of the six sets, fighter by fighter
const five = (s) => { const [L, T, G, H, D] = s.split(' '); return { L, D: D ?? mix(L, 0, 0.42), H: H ?? mix(L, 255, 0.45), T, G, J: mix(G, 255, 0.35) }; };
const COLORS = [
  ['#a08a6c #c96f3a #ffd9a0', '#8f9ba3 #3f4c55 #ffffff', '#5f86b8 #ffd84a #9fd4ff', '#e8b93c #8a4a1c #ffe27a', '#4a4470 #5cf0e0 #45e8ff', '#3a3034 #ff4b2e #ff5a2a'],
  ['#9a8468 #5a4436 #ffe9c8', '#f4b8cc #a83a5c #ffb3d2', '#4fae88 #f2d470 #7ff0b8', '#efc24a #a32a22 #ffd75c', '#3a3560 #c94fe0 #b06cff', '#c22f2a #ffcf4a #ff5a2a'],
  ['#8a8474 #5a5346 #d8e8c0', '#e8dfc6 #7a6a50 #fff3d0', '#7a9a4a #2f3a24 #b6f05a', '#7fc8c0 #e8fff8 #7fffe0', '#4a3a78 #c8a0ff #a86cff', '#26343a #5affa0 #3dff9a'],
  ['#c08a5a #6a3a24 #ffc27a', '#d8703a #ffd070 #ff9a3c', '#3f7fd8 #bfe8ff #5ab0ff', '#ffd04a #ff7a2a #ffe27a', '#ff7a2a #fff0a0 #ffb02a', '#7a2030 #ff5a2a #ff3a2a'],
  ['#dfeaf0 #9fb6c4 #ffffff', '#a8dcf4 #4a92c8 #c8f2ff', '#7ae0c0 #b48cf0 #8affd8', '#8fb4e8 #ffffff #b8dcff', '#3f5a9a #a8d8ff #6aa8ff', '#e8fbff #38c8ff #50e8ff'],
  ['#8a7a4a #56702f #d8e8a0', '#a86a3a #e8d09a #ffd890', '#d8822f #a83a1c #ffb04a', '#8a9cc8 #f0f4ff #c0d4ff', '#4fae4a #ffe27a #a0ff6a', '#2f6a3c #f2b13c #ffb04a'],
  ['#a8a49a #5a7ab0 #ffffff', '#d8e0ea #4a7ad0 #d8ecff', '#e8b8c4 #b8304a #ffc0d0', '#ffd45a #ffffff #ffd84a', '#ffb07a #fff0c0 #ffc890', '#ffffff #ffcf4a #fff2b0'],
  ['#7a7468 #b89a5a #e8e0c8', '#5a9a4a #d8f07a #a8ff5a', '#6a4a8a #e07ad0 #d08aff', '#8a2432 #ff6a5a #ff4a4a', '#8aa0b8 #e8f8ff #b8e8ff', '#2a2438 #8a5aff #8a4aff'],
  ['#b8a07a #6a8aa0 #ffe9b8', '#d0824a #6a3a20 #ffc08a', '#8a98a4 #e85a3a #ffd0b0', '#ffc82a #2a2a2a #ffe04a', '#3a8ad0 #ff9a2a #5ad0ff', '#5a3a8a #5affc8 #6affd8'],
  ['#a89a84 #6a5a48 #e8f0f0', '#5a9ab8 #e8e0c0 #90e0ff', '#a8b0bc #4a6ad0 #c0d8ff', '#e8a83a #7a2a2a #ffe05a', '#5a5ac8 #ffe86a #a0a8ff', '#2f4a7a #7afcff #5af0ff'],
  ['#a87a52 #e8e0d0 #ffe8c0', '#b83a34 #ffd45a #ffb08a', '#ff8a7a #4ad0c0 #ffb8a8', '#e8b83a #2a6a5a #ffe070', '#7ab8a8 #e0fff4 #8affe0', '#5a3a7a #ff7ab8 #d07aff'],
  ['#6a5a64 #b8a0a8 #ffe0e8', '#8a2a4a #e8b8c8 #ff8ab0', '#d8c8e8 #6a3a8a #e0b0ff', '#b01c30 #ffd45a #ff4a5a', '#2a2a4a #7a8aff #7a7aff', '#f0e8e8 #d0102a #ff2a4a'],
  ['#8aa85a #b88a5a #d8ff9a', '#5a6a3a #d05a7a #b8e07a', '#ffa8c8 #6ac85a #ffc0dc', '#e0922a #8a3a1c #ffc04a', '#6a5ac0 #8affe0 #a89aff', '#3a8a5a #ffe88a #7affb0'],
  ['#8a94b0 #d8c8a0 #e0e8ff', '#d8b88a #6a4a30 #ffe0a8', '#5a8a8a #f0d070 #a0f0e8', '#ffd04a #4a3a8a #ffe07a', '#5a4ae0 #ffffff #a8a0ff', '#2f2a4a #ffa83a #ffb84a'],
  ['#d8a86a #8a4a2a #ffe0b0', '#8aa4b0 #e8f0f0 #d0f0ff', '#f0a0c0 #fff0f6 #ffb8d8', '#ffcc4a #c03a2a #ffd85a', '#4a8ad8 #fff07a #7ad0ff', '#fff4d8 #ff9a4a #fff0a0'],
  ['#c8a86a #7a5a9a #ffe8b0', '#ff9ac8 #6ae0e8 #ffc0e0', '#8a5ac8 #ffd45a #d0a0ff', '#d82a3a #ffffff #ff8a8a', '#2a2a34 #8aff3a #8aff4a', '#3ad0c0 #ff3a9a #ff7ac8'],
  ['#a8a08a #6a4a3a #fff0d0', '#ffffff #a8c8e0 #e8f6ff', '#7ab8f0 #ffffff #b0e0ff', '#ffc83a #8a4a1c #ffe07a', '#4a5a9a #ffe86a #90a8ff', '#ffb81f #fff6dc #ffcf4a #ffffff #2f5fd0'],
  ['#a0a09a #6a6a64 #e8e8e0', '#7a9a5a #4a5a3a #b8e87a', '#b88ae0 #6a5a8a #e0b0ff', '#e8c04a #6a5a4a #ffe06a', '#3a3a4a #c04aff #c86aff', '#5a3a34 #ff6a1c #ff8a2a'],
].map((row) => row.map(five));
const PAINTED = { 17: { 2: five('#9084a8 #a45ce8 #e0b0ff #cfc4e0 #54466c'), 3: five('#5c6478 #e8c04a #ffd84a #f0cc58 #2e3446') } }; // where the painted champion needs other colours than the old drawing: the Golem's Geode and Gold Vein stay stone
export const colorsOf = (id) => (ITEMS[id] ? PAINTED[ITEMS[id].cls]?.[ITEMS[id].set] ?? COLORS[ITEMS[id].cls][ITEMS[id].set] : null);
const tierOf = (id) => (id >= 0 && ITEMS[id] ? ITEMS[id].set : -1);
const at = (x, y, r, k, fn) => { b.g.save(); b.g.translate(x, y); if (r) b.g.rotate(r); b.g.scale(k, k); fn(); b.g.restore(); };
const both = (fn, far = 0.84) => { for (const k of [-far, 1]) { b.g.save(); b.g.scale(k, 1); fn(k); b.g.restore(); } };
const fan = (n, from, to, fn) => { for (let i = 0; i < n; i++) fn(n < 2 ? (from + to) / 2 : from + (to - from) * i / (n - 1), i); };

// ---------- motifs: on the chest, on the shoulders and drifting off the weapon. About 14 across ----------
const petals = (n, r, w, c, mid) => { for (let i = 0; i < n; i++) at(0, 0, i / n * TAU, 1, () => { b.g.beginPath(); b.g.ellipse(0, -r, w, r * 0.85, 0, 0, TAU); b.g.fillStyle = c; b.g.fill(); b.g.strokeStyle = INK; b.g.lineWidth = 1.3; b.g.stroke(); }); dot(0, 0, w * 0.75, mid, 1.2); };
const MOTIF = [
  (C) => { put('M-3 7L-3 -2Q0 -10 3 -2L3 7Z', C.J, 1.7); put('M-3 2L3 2L3 7L-3 7Z', C.T, 1.5); },
  (C) => petals(5, 4.6, 2.9, C.J, C.T),
  (C) => { put('M-6 -1Q-6 -8 0 -8Q6 -8 6 -1L3.500 2L3.500 6L-3.500 6L-3.500 2Z'.replaceAll('500', '5'), C.J, 1.6); dot(-2.4, -1.5, 1.7, INK); dot(2.4, -1.5, 1.7, INK); stroke('M0 3L0 6', INK, 1.1); },
  (C) => { put('M0 -9Q7 -1 5 4Q3 8 0 8Q-3 8 -5 4Q-6 0 -3 -3Q-1 -5 0 -9Z', C.T, 1.6); put('M0 -2Q3 2 2 5Q0 7 -2 5Q-3 2 0 -2Z', C.J, 0); },
  (C) => { const d = 'M0 -8L0 8M-7 -4L7 4M-7 4L7 -4M-2.5 -6L0 -4L2.5 -6M-2.5 6L0 4L2.5 6'; stroke(d, INK, 4.2); stroke(d, C.J, 2); },
  (C) => { put('M0 8Q-8 0 0 -9Q8 0 0 8Z', C.J, 1.7); stroke('M0 8L0 -5M0 2L3 -1M0 4L-3 1', C.D, 1.2); },
  (C) => put('M0 -9L2.2 -2.2L9 0L2.2 2.2L0 9L-2.2 2.2L-9 0L-2.2 -2.2Z', C.J, 1.7),
  (C) => { put('M0 -9L2 -3Q6 -4 9 0L3 2Q4 6 0 9L-2 3Q-6 4 -9 0L-3 -2Q-4 -6 0 -9Z', C.J, 1.7); dot(0, 0, 1.7, INK); },
  (C) => { for (let i = 0; i < 4; i++) at(0, 0, i * Math.PI / 4, 1, () => put('M-2 -8L2 -8L2 8L-2 8Z', C.J, 1.6)); dot(0, 0, 5.4, C.J); dot(0, 0, 2.3, INK); },
  (C) => put('M3 -10L-6 1L-1 1L-3 10L6 -2L1 -2Z', C.J, 1.7),
  (C) => { const d = 'M0 -5L0 8M-4 -2L4 -2M-7 2Q-6 8 0 8Q6 8 7 2'; stroke(d, INK, 4.4); stroke(d, C.J, 2.2); dot(0, -7, 2.4, null, 1.8); },
  (C) => put('M0 -2L2 -5L3 -2Q7 -6 11 -3Q8 -1 8 3Q5 1 3 3L0 7L-3 3Q-5 1 -8 3Q-8 -1 -11 -3Q-7 -6 -3 -2L-2 -5Z', C.J, 1.6),
  (C) => { stroke('M0 8Q1 2 0 -1', INK, 3.6); stroke('M0 8Q1 2 0 -1', C.D, 1.6); put('M0 0Q-9 1 -8 -8Q0 -8 0 0Z', C.J, 1.5); put('M0 1Q8 2 9 -5Q2 -7 0 1Z', C.T, 1.5); },
  (C) => { put('M-5 -8L5 -8Q5 -3 1 0Q5 3 5 8L-5 8Q-5 3 -1 0Q-5 -3 -5 -8Z', C.J, 1.7); put('M-3 7Q0 2 3 7Z', C.T, 0); stroke('M-6 -8L6 -8M-6 8L6 8', C.D, 2); },
  (C) => { put('M0 6Q-10 6 -10 -3Q-5 -2 0 6Z', C.J, 1.5); put('M0 6Q10 6 10 -3Q5 -2 0 6Z', C.J, 1.5); put('M0 6Q-6 0 0 -8Q6 0 0 6Z', C.H, 1.5); },
  (C) => { put('M0 -9L6 0L0 9L-6 0Z', C.T, 1.7); put('M0 -9L6 0L0 0Z', C.J, 0); },
  (C) => { put('M-6 8Q-7 -3 5 -9Q8 0 -2 5Z', C.J, 1.6); stroke('M-7 9Q-2 1 4 -7', C.D, 1.2); },
  (C) => { put('M-3 -8L4 -7L6 2L1 9L-5 4L-6 -3Z', C.J, 1.7); put('M-3 -8L4 -7L1 0L1 9L-5 4L-6 -3Z', C.G, 0); stroke('M-6 -3L1 0L4 -7M1 0L1 9', C.D, 1); },
];

// ---------- armour: a breastplate with the fighter's motif, and shoulders in their own style ----------
const SHOULDER = [
  (C, t) => { for (let i = 0; i <= Math.min(2, t >> 1); i++) at(12 + i * 6, -39 + i * 3, 0.15 + i * 0.25, 0.75, () => MOTIF[0](C)); },
  (C, t) => { for (let i = 0; i < 3; i++) put(`M7 ${-37 + i * 4}L${23 + i * 2 + t * 0.7} ${-34 + i * 5}L${22 + i * 2 + t * 0.7} ${-29 + i * 5}L8 ${-32 + i * 4}Z`, i % 2 ? C.T : C.L, 1.9); },
  (C, t) => fan(2 + (t >> 1), -0.4, 1.3, (a) => at(16, -33, a, 1, () => put(`M-2.500 0Q-3 ${-8 - t} 2 ${-13 - t * 1.6}Q3 -6 2.500 0Z`.replaceAll('500', '5'), C.H, 1.7))),
  (C, t) => { b.g.save(); flame(b.g, 16, -33, 5 + t * 1.1, b.now + 1); b.g.restore(); },
  (C, t) => fan(3, -0.35, 1.25, (a, i) => at(15, -33, a, 1, () => put(`M-3 0L0 ${-10 - t * 2 - (i === 1 ? 4 : 0)}L3 0Z`, i % 2 ? C.H : C.L, 1.8))),
  (C, t) => fan(3 + (t >> 1), -0.7, 1.4, (a, i) => at(15, -31, a, 0.75, () => { b.g.translate(0, -9); MOTIF[5](i % 2 ? C : { ...C, J: C.L }); })),
  (C, t) => { tone(`M6 -37Q${18 + t} ${-47 - t} ${27 + t} -31Q17 -32 9 -27Z`, C.H, C.L, 2.3); stroke(`M9 -30Q18 -34 ${26 + t} -31`, C.T, 2); },
  (C, t) => { put(`M9 -36Q18 -40 ${26 + t * 2} ${-46 - t}Q24 -35 14 -29Z`, C.L, 2.1); if (t > 2) put(`M14 -31Q24 -32 ${32 + t} -36Q27 -26 17 -26Z`, C.T, 2); },
  (C, t) => at(18, -35, b.now * 0.8, 0.9 + t * 0.07, () => MOTIF[8](C)),
  (C, t) => { put('M7 -36Q17 -46 26 -32L20 -27Z', C.H, 2.2); for (let i = 0; i < 3; i++) put(`M${11 + i * 5} ${-31 + i * 2}L${13 + i * 5} ${-22 + i * 2 - t * 0.4}L${16 + i * 5} ${-30 + i * 2}Z`, C.T, 1.5); },
  (C, t) => { tone('M7 -36Q18 -43 26 -31Q18 -30 9 -28Z', C.T, C.D, 2.1); for (let i = 0; i < 5; i++) stroke(`M${11 + i * 3.4} -30L${12 + i * 3.6} ${-24 - (i % 2)}`, C.J, 1.9); },
  (C, t) => put(`M7 -35Q14 -${46 + t * 2} 25 -${46 + t * 2}Q20 -39 27 -33Q19 -33 19 -27Q14 -31 9 -27Z`, C.L, 2.2),
  (C, t) => { put('M8 -36Q18 -42 25 -31Q17 -29 9 -28Z', C.D, 2.1); fan(2 + (t >> 1), -0.4, 1, (a, i) => at(15, -34, a, 0.62, () => { b.g.translate(0, -8); petals(5, 5, 3.4, i % 2 ? C.L : C.J, C.T); })); },
  (C, t) => { dot(18, -34, 7 + t * 0.4, C.H, 2.1); stroke(`M18 -34L${f1(18 + cos(1) * 5)} ${f1(-34 + sin(1) * 5)}M18 -34L18 -39`, C.D, 1.6); },
  (C, t) => { for (let i = 0; i < 4; i++) dot(10 + i * 5, -36 + i * i * 0.9, 3.1 + t * 0.12, i % 2 ? C.T : C.H, 1.7); },
  (C, t) => { put(`M7 -36L${26 + t} -40L20 -32L${28 + t} -29L9 -27Z`, C.T, 2.1); dot(27 + t, -40, 2.6, C.J, 1.4); dot(29 + t, -29, 2.6, C.J, 1.4); },
  (C, t) => fan(3, 0.7, 1.7, (a, i) => at(12, -34, a, 1, () => put(`M-3.5 0Q-5 ${-10 - t} 0 ${-15 - t * 1.5}Q5 ${-8 - t} 3.5 0Z`, i % 2 ? C.H : C.L, 1.8))),
  (C, t) => fan(2 + (t >> 1), -0.4, 1.1, (a, i) => at(15, -32, a, 1, () => { put(`M-4 0L-3 ${-9 - t}L0 ${-14 - t * 1.4 - (i % 2) * 4}L4 ${-8 - t}L4 0Z`, C.G, 1.9); put(`M0 ${-14 - t * 1.4 - (i % 2) * 4}L4 ${-8 - t}L4 0L1 0Z`, C.J, 0); })),
];
const BODY = { 14: [0, -1, 1.12, 1], 17: [-4, -14, 1.3, 0.95] }, HEADS = { 14: [0, -3, 1, 1], 17: [27, -3, 0.72, 0.72] };
const fit = (m, cls, fn) => { const q = m[cls]; b.g.save(); if (q) { b.g.translate(q[0], q[1]); b.g.scale(q[2], q[3]); } fn(); b.g.restore(); };
export const bootsOf = (id) => { const C = ITEMS[id] && COLORS[ITEMS[id].cls][ITEMS[id].set]; return C && [C.L, C.D, C.T]; };
export function plate(id, v, cls) {
  const t = tierOf(id); if (t < 0) return; const C = COLORS[cls][t]; b.now = v.t;
  fit(BODY, cls, () => {
    tone('M-14 -34Q0 -38 14 -34L15.5 -20Q9 -10 0 -7Q-9 -10 -15.5 -20Z', C.L, C.D, 2.8); stroke('M-13 -32Q0 -36 13 -32', C.T, 2.2); stroke('M-14.5 -19Q-8 -11 0 -8.5Q8 -11 14.5 -19', C.T, 1.8);
    if (t > 3) { b.g.save(); b.g.shadowColor = C.G; b.g.shadowBlur = 14; dot(0, -22, 5, C.G); b.g.restore(); } at(0, -22, 0, 0.95, () => MOTIF[cls](C));
    for (const k of [-1, 1]) { b.g.save(); b.g.scale(k, 1); tone('M7 -36Q18 -42 23 -30L21 -21L9 -25Z', C.L, C.D, 2.6); stroke('M9.5 -25L21 -21.5', C.T, 2); SHOULDER[cls](C, t); b.g.restore(); }
  });
}

// ---------- headgear. 0,0 is the top of the fighter's hat or hair; temples are found with side() ----------
const TOPS = [[0, -67], [0, -74], [-6, -74], [2, -78], [-10, -84], [0, -71], [0, -70], [0, -66], [0, -70], [0, -72], [2, -76], [0, -68], [0, -74], [0, -76], [0, -62], [0, -72], [0, -68], [0, -60]];
const side = (y, fn) => both(() => { b.g.translate(0.5, -53 - y); fn(); }, 1);
const ring = (rx, ry, w, c, hi) => { for (const [col, l] of [[INK, w + 3.2], [c, w], [hi, w * 0.35]]) { b.g.beginPath(); b.g.ellipse(0, 0, rx, ry, 0, 0, TAU); b.g.strokeStyle = col; b.g.lineWidth = l; b.g.stroke(); } };
const jag = (x1, y1, x2, y2, t, c) => { const n = 5; let d = `M${f1(x1)} ${f1(y1)}`; for (let i = 1; i < n; i++) d += `L${f1(x1 + (x2 - x1) * i / n + sin(t * 23 + i * 9) * 4)} ${f1(y1 + (y2 - y1) * i / n + cos(t * 19 + i * 7) * 4)}`; d += `L${f1(x2)} ${f1(y2)}`; live(d, null, 5, c + '70'); live(d, null, 2, '#ffffff'); };
const HELM = [
  (C, t, T) => { fan(3 + (t >> 1), -0.75, 0.75, (a, i) => at(sin(a) * 17, 5 - cos(a) * 6, a * 0.75, 1.25 + t * 0.12, () => MOTIF[0](C))); put('M-17 3Q0 9 17 3L17 9Q0 15 -17 9Z', C.L, 2.2); if (t > 2) { dot(0, 9, 3.2, sin(T * 5) > 0 ? C.G : C.T, 1.6); } },
  (C, t, T, y) => { const s = 0.72 + t * 0.1; at(0, 8, 0, s, () => { put('M-3 2Q-28 -4 -31 -36Q-17 -13 0 -12Q17 -13 31 -36Q28 -4 3 2Z', C.T, 2.7); put('M-3 0Q-22 -6 -28 -26Q-16 -8 0 -8Q16 -8 28 -26Q22 -6 3 0Z', C.J, 0); if (t > 2) put('M-3 -8L0 -34L3 -8Z', C.H, 2.4); if (t > 4) for (const k of [-1, 1]) put(`M${k * 5} -9L${k * 13} -30L${k * 11} -9Z`, C.H, 2.2); }); at(0, 5, 0, 1 + t * 0.05, () => { dot(0, 0, 6, C.L, 2.2); at(0, 0, 0, 0.6, () => MOTIF[1](C)); }); },
  (C, t, T) => { fan(5 + (t >> 1) * 2, -1.15, 1.15, (a, i) => at(sin(a) * 15, 6 - cos(a) * 4, a * 0.7, 1, () => put(`M-3 2Q-4 ${-9 - t} ${a > 0 ? 3 : -3} ${-15 - t * 2 - (i % 2) * 5}Q4 ${-8 - t} 3 2Z`, i % 2 ? C.H : C.L, 1.9))); put('M-18 2Q0 9 18 2L17 9Q0 15 -17 9Z', C.L, 2.2); for (let i = 0; i < t - 1; i++) { const a = T * 1.2 + i / (t - 1) * TAU; b.g.save(); b.g.globalAlpha = 0.9; at(cos(a) * 25, -18 + sin(a) * 7, 0, 0.75, () => MOTIF[2](C)); b.g.restore(); } },
  (C, t, T) => { fan(3 + t, -1.35, 1.35, (a, i) => at(sin(a) * 19, 4 - cos(a) * 7, a * 0.45, 0.85 + t * 0.09 + (i % 2) * 0.2 + sin(T * 9 + i * 2) * 0.06, () => { b.g.translate(0, -6); put('M0 -14Q9 -2 6 6Q0 11 -6 6Q-9 0 0 -14Z', C.T, 1.8); put('M0 -5Q4 2 3 6Q0 8 -3 6Q-4 2 0 -5Z', C.J, 0); })); put('M-19 4Q0 12 19 4L18 9Q0 17 -18 9Z', C.L, 2.1); },
  (C, t, T) => { b.g.translate(0, -2 + sin(T * 2.2) * 1.6); fan(5 + (t >> 1) * 2, -1, 1, (a, i) => { const l = 13 + t * 2.6 + (i % 2 ? 0 : 7) - Math.abs(a) * 5; at(sin(a) * 18, 5 - cos(a) * 3, a * 0.55, 1, () => { put(`M-4 1L0 ${-l}L4 1Z`, C.L, 2); put(`M0 ${-l}L4 1L0 1Z`, C.H, 0); }); }); put('M-19 2L0 8L19 2L17 8L0 14L-17 8Z', C.T, 2.1); dot(0, 9, 3 + t * 0.2, C.J, 1.6); },
  (C, t, T, y) => side(y, () => { const s = 0.8 + t * 0.11, d = 'M11 0Q23 -5 23 -23M21 -11Q30 -13 34 -24M23 -16Q17 -22 17 -31' + (t > 1 ? 'M23 -20Q29 -28 27 -37' : '') + (t > 3 ? 'M29 -14Q39 -16 42 -28M14 -2Q24 1 30 -4' : ''); b.g.scale(s, s); stroke(d, INK, 7.4); stroke(d, C.L, 3.8); if (t > 2) for (const [a, c] of [[23, -23], [34, -24], [17, -31]]) dot(a, c, 2.6, C.G, 1.2); at(14, -2, 0.8, 0.9, () => MOTIF[5](C)); }),
  (C, t, T) => { b.g.translate(0, -7 + sin(T * 2) * 1.4); for (let i = 0; i < 8 + t * 2; i++) { const a = i / (8 + t * 2) * TAU + T * 0.3, r = 26 + t * 1.5 + (i % 2) * (3 + t); live(`M${f1(cos(a) * 20)} ${f1(sin(a) * 6.5)}L${f1(cos(a) * r)} ${f1(sin(a) * r * 0.36)}`, null, 2.8, C.G); } ring(20, 6.5, 4.4, C.L, '#ffffff'); if (t > 2) at(0, -13, 0, 0.8 + t * 0.12, () => MOTIF[6](C)); },
  (C, t, T, y) => side(y, () => { const s = 0.72 + t * 0.1; b.g.scale(s, s); put('M9 3Q21 -4 23 -36Q34 -14 16 9Z', C.L, 2.5); put('M14 1Q23 -9 24 -28Q29 -12 17 5Z', C.H, 0); if (t > 1) put('M14 7Q30 2 37 -17Q39 3 18 13Z', C.T, 2.3); if (t > 3) put('M12 12Q27 13 38 3Q33 18 14 18Z', C.L, 2.2); }),
  (C, t, T) => { put('M-16 4Q0 10 16 4L15 10Q0 16 -15 10Z', C.T, 2.1); at(0, -5, T * 1.1, 1.25 + t * 0.16, () => MOTIF[8](C)); if (t > 0) for (const k of [-1, 1]) at(k * (15 + t), -1, -T * 1.6 * k, 0.75 + t * 0.07, () => MOTIF[8]({ ...C, J: C.L })); if (t > 2) { stroke(`M0 -14L0 ${-23 - t}`, INK, 4.4); const w = cos(T * 14) * (17 + t * 2); live(`M${f1(-w)} ${-24 - t}Q0 ${-29 - t} ${f1(w)} ${-24 - t}Q0 ${-20 - t} ${f1(-w)} ${-24 - t}Z`, C.G, 2); } },
  (C, t, T, y) => { side(y, () => { const s = 0.8 + t * 0.08; b.g.scale(s, s); put('M9 4Q28 4 31 -10Q33 -22 25 -32Q42 -21 40 -5Q36 13 12 13Z', C.L, 2.5); stroke('M17 5L21 11M25 1L31 6M30 -7L38 -5', C.T, 2.2); }); if (t > 0) { const s = 0.8 + t * 0.08; jag(-25 * s, -53 - y - 32 * s, 25 * s, -53 - y - 32 * s, T, C.G); } if (t > 2) at(0, -12, 0, 0.9 + t * 0.12, () => MOTIF[9](C)); },
  (C, t, T) => { at(0, -1 + sin(T * 2) * 1.3, sin(T * 1.6) * 0.06, 0.72 + t * 0.09, () => { put('M-24 -3Q0 5 24 -5L17 9Q0 14 -16 9Z', C.L, 2.4); stroke('M-20 1Q0 8 20 0', C.T, 2.2); for (const [x, h] of [[0, 34], ...(t > 1 ? [[-12, 25]] : []), ...(t > 3 ? [[12, 24]] : [])]) { stroke(`M${x} 1L${x} ${-h}`, INK, 4.6); stroke(`M${x} 1L${x} ${-h}`, C.D, 2); put(`M${x} ${-h + 3}Q${x + 14} ${-h * 0.6} ${x + 1} -6L${x - 5} -7Q${x + 4} ${-h * 0.5} ${x} ${-h + 3}Z`, C.J, 2); } put('M0 -34L10 -38L0 -42Z', C.T, 1.7); }); },
  (C, t, T) => { fan(5, -1, 1, (a, i) => { const l = 12 + t * 2.4 + [0, 5, 10, 5, 0][i]; at(sin(a) * 17, 5 - cos(a) * 3, a * 0.5, 1, () => { put(`M-5 2Q-1 ${-l * 0.4} 0 ${-l}Q1 ${-l * 0.4} 5 2Z`, C.L, 2); dot(0, -l, 1.9 + t * 0.15, C.G, 1.3); }); }); put('M-19 2Q0 9 19 2L17 9Q0 15 -17 9Z', C.T, 2.1); dot(0, 9, 3.2, C.J, 1.5); for (let i = 0; i < t; i++) { const a = T * 1.8 + i / t * TAU; at(cos(a) * 27, -16 + sin(a) * 8, 0, 0.55 + Math.abs(sin(T * 9 + i)) * 0.15, () => MOTIF[11](C)); } },
  (C, t, T) => { put('M-19 3Q0 11 19 3L18 9Q0 16 -18 9Z', C.D, 2.1); fan(4 + t, -1.25, 1.25, (a, i) => at(sin(a) * 19, 6 - cos(a) * (5 + (i % 2) * 5), a * 0.5 + sin(T * 2 + i) * 0.06, 0.75 + t * 0.06 + (i % 3 === 0) * 0.3, () => (i % 3 === 2 ? MOTIF[12](C) : petals(5 + (i % 2), 5.4, 3.3, i % 2 ? C.T : C.L, C.J)))); },
  (C, t, T) => { b.g.translate(0, -8 + sin(T * 1.8) * 1.6); b.g.rotate(-0.16); ring(23 + t * 1.6, 8 + t * 0.4, 4, C.L, C.J); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; dot(cos(a) * (23 + t * 1.6), sin(a) * (8 + t * 0.4), i % 3 ? 1.3 : 2.3, C.T); } for (const [s, l] of [[1.2, 0.8], [0.3, 0.5]]) { const a = T * s; live(`M0 0L${f1(cos(a) * 23 * l)} ${f1(sin(a) * 8 * l)}`, null, 5, INK); live(`M0 0L${f1(cos(a) * 23 * l)} ${f1(sin(a) * 8 * l)}`, null, 2.4, C.J); } for (let i = 0; i < t; i++) { const a = -T * 0.9 + i / t * TAU; dot(cos(a) * (31 + t * 2), sin(a) * 12, 2.6 + (i % 2), i % 2 ? C.G : C.L, 1.4); } },
  (C, t, T) => { const n = 9 + t; b.g.translate(0, -5 + sin(T * 1.7) * 1.3); for (let i = 0; i < n; i++) { const a = i / n * TAU + T * 0.5; dot(cos(a) * (21 + t * 1.6), sin(a) * (7 + t * 0.5), i % 3 ? 3 + t * 0.14 : 4.4 + t * 0.2, i % 3 ? C.L : C.G, 1.8); } if (t > 1) at(0, -13, 0, 0.8 + t * 0.12, () => MOTIF[14](C)); },
  (C, t, T) => { fan(3 + (t >> 1), -1.25, 1.25, (a, i) => { const l = 24 + t * 3, sw = sin(T * 2.4 + i) * 0.07; at(sin(a) * 12, 7 - cos(a) * 4, a * 0.8 + sw, 1, () => { put(`M-7 2Q-7 ${-l * 0.6} ${a < 0 ? -7 : 7} ${-l}Q7 ${-l * 0.55} 7 2Z`, i % 2 ? C.T : C.L, 2.2); stroke(`M-5 ${-l * 0.28}Q0 ${-l * 0.2} 6 ${-l * 0.28}`, C.J, 2.4); dot(a < 0 ? -7 : 7, -l, 3.6 + t * 0.2, C.G, 1.8); }); }); put('M-18 4Q0 11 18 4L16 11Q0 17 -16 11Z', C.J, 2.1); },
  (C, t, T, y) => side(y, () => { const n = 3 + (t >> 1); fan(n, 0.95, 0.2, (a, i) => at(10, -1, a, 1, () => { const l = 21 + t * 3.4 + i * 3.4; put(`M-4.5 1Q-6 ${-l * 0.6} 1 ${-l}Q7 ${-l * 0.5} 4.5 1Z`, i % 2 ? C.H : C.L, 2.1); stroke(`M0 -3L1 ${-l * 0.75}`, C.D, 1.1); })); dot(12, 0, 4.2 + t * 0.2, C.T, 2); }),
  (C, t, T) => { fan(4 + t, -1.3, 1.3, (a, i) => { const l = 15 + t * 3 + [6, 0, 9, 3][i % 4]; at(sin(a) * 19, 8 - cos(a) * 4, a * 0.6, 1, () => { put(`M-6 3L-5 ${-l * 0.7}L0 ${-l}L6 ${-l * 0.6}L6 3Z`, C.G, 2.2); put(`M0 ${-l}L6 ${-l * 0.6}L6 3L1 3Z`, C.J, 0); }); }); put('M-22 5L-9 1L4 4L22 2L21 11L-20 12Z', C.L, 2.2); },
];
export function crown(id, v, cls) {
  const t = tierOf(id); if (t < 0) return; const C = COLORS[cls][t];
  fit(HEADS, cls, () => { const [x, y] = TOPS[cls]; b.g.translate(x, y); if (t > 3) halo(0, 0, 34, C.G, 0.45); HELM[cls](C, t, v.t, y); });
}
const halo = (x, y, r, c, a) => { const q = b.g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); b.g.save(); b.g.globalAlpha *= a; b.g.fillStyle = q; b.g.fillRect(x - r, y - r, r * 2, r * 2); b.g.restore(); };

// ---------- what hangs, floats or grows behind the fighter. 0,0 is between the shoulder blades ----------
const spine = (pts, w, c, ink = 3.6) => { let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`; for (let i = 1; i < pts.length - 1; i++) d += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1((pts[i][0] + pts[i + 1][0]) / 2)} ${f1((pts[i][1] + pts[i + 1][1]) / 2)}`; d += `L${pts.at(-1).map(f1).join(' ')}`; live(d, null, w + ink, INK); live(d, null, w, c); return d; };
const BACK = [
  (C, t, T) => both((k) => { fan(2 + (t >> 1), -1.55, -0.3, (a, i) => at(-9, 0, a, 1 + t * 0.06, () => { b.g.translate(0, -20); if (t > 3) { b.g.save(); b.g.rotate(Math.PI); flame(b.g, 0, -13, 5, T * 1.3 + i); b.g.restore(); } put('M-5 14L-9 20L-4 17Z', C.T, 1.7); put('M5 14L9 20L4 17Z', C.T, 1.7); tone('M-5 15L-5 -9Q0 -23 5 -9L5 15Z', C.L, C.D, 2.2, 2, 0); put('M-5 -9Q0 -23 5 -9Z', C.T, 1.8); stroke('M-5 8L5 8', C.J, 2.2); })); put('M-19 -4L-3 -7L-3 15L-17 13Z', C.D, 2.4); }),
  (C, t, T) => { const n = 1 + (t >> 1); for (let i = 0; i < n; i++) for (const k of n > 1 || t ? [-1, 1] : [-1]) at(k * (7 + i * 9), 8 - i * 2, k * (0.16 + i * 0.27), 1 + t * 0.03, () => { const w = sin(T * 4 + i + k) * 3, h = 62 - i * 5; stroke(`M0 14L0 ${-h}`, INK, 5.4); stroke(`M0 14L0 ${-h}`, C.D, 2.4); live(`M0 ${-h}L${k * 19} ${-h + 1}Q${f1(k * 19 + w)} ${-h * 0.62} ${f1(k * 18 + w)} ${-h * 0.32}L0 ${-h * 0.34}Z`, i % 2 ? C.T : C.L, 2.3); live(`M0 ${-h * 0.42}L${f1(k * 18 + w)} ${-h * 0.4}`, null, 2.6, i % 2 ? C.L : C.T); at(k * 9.5, -h * 0.72, 0, 0.9, () => MOTIF[1](C)); dot(0, -h, 2.6, C.J, 1.5); }); },
  (C, t, T) => both((k) => { const n = 3 + (t >> 1), l = 30 + t * 4, tips = []; b.g.rotate(sin(T * 2) * 0.05); fan(n, -1.0, 0.55, (a, i) => { const s = l * (1 - i * 0.06), e = [-cos(a) * s - 6, sin(a) * s - 3]; tips.push(e); }); if (t > 2) { b.g.save(); b.g.globalAlpha *= 0.5; live('M-4 0L' + tips.map((e, i) => (i ? `Q${f1((tips[i - 1][0] + e[0]) / 2 + 9)} ${f1((tips[i - 1][1] + e[1]) / 2)} ` : '') + e.map(f1).join(' ')).join('') + 'Z', C.G, 0); b.g.restore(); } for (const e of tips) { const m = [e[0] * 0.55, e[1] * 0.55 - 7]; spine([[-4, 0], m, e], 3.4, C.H); dot(...m, 3, C.L, 1.5); live(`M${f1(e[0] - 3)} ${f1(e[1] - 3)}L${f1(e[0] * 1.17)} ${f1(e[1] * 1.17 + 3)}L${f1(e[0] + 2)} ${f1(e[1] + 3)}Z`, C.T, 1.6); } }),
  (C, t, T) => both((k) => { b.g.rotate(sin(T * 5) * 0.06); const n = 5 + (t >> 1); for (const [m, c] of [[1, C.T], [0.72, C.L], [0.42, C.J]]) fan(n, -1.15, 0.65, (a, i) => { const l = (42 + t * 5) * m * (1 - i * 0.07) * (1 + sin(T * 8 + i * 1.7) * 0.06); at(-4, 0, a, 1, () => live(`M2 -5Q${f1(-l * 0.5)} -10 ${f1(-l)} ${f1(-7 + sin(T * 10 + i) * 3)}Q${f1(-l * 0.6)} 3 2 6Z`, c, m === 1 ? 2.2 : 0)); }); }),
  (C, t, T) => both(() => { b.g.rotate(sin(T * 2.2) * 0.05); fan(4 + (t >> 1), -1.12, 0.62, (a, i) => { const l = (40 + t * 5) * (1 - Math.abs(i - 1) * 0.08); at(-5, i * 2, a, 1, () => { put(`M3 -4L${f1(-l * 0.55)} -9L${f1(-l)} 0L${f1(-l * 0.5)} 6L3 5Z`, i % 2 ? C.L : C.H, 2.2); put(`M3 0L${f1(-l)} 0L${f1(-l * 0.5)} 6L3 5Z`, i % 2 ? C.T : C.L, 0); }); }); }),
  (C, t, T, fl) => { if (t > 1) for (let i = 0; i < 2 + (t >> 1); i++) at(-8 + i * 3, 0, -0.75 + i * 0.27, 1 + t * 0.04, () => { stroke('M0 10L0 -42', INK, 5); stroke('M0 10L0 -42', C.T, 2.3); put('M0 -44L-7 -36L0 -39L7 -36Z', C.G, 1.7); put('M0 -56L-5 -42L0 -45L5 -42Z', C.J, 1.7); }); const w = sin(T * 5) * 2; for (let r = 3; r >= 0; r--) for (let i = 0; i < 5 + (r > 1); i++) { const k = r / 3, x = (i - (4 + (r > 1)) / 2) * (7 + k * (3.4 + t * 0.6)) - 2 + fl * k * 1.5, y = r * 9.5; at(x, y, -0.12 * (i - 2) + w * 0.03, 1, () => { put('M-6 -5Q-7 6 0 12Q7 6 6 -5Z', [C.L, C.D, C.H, C.T][(i * 3 + r) % (t > 1 ? 4 : 3)], 2); stroke('M0 -4L0 7', C.D, 1.2); }); } },
  (C, t, T) => { cape(C, T, 0); const n = 3 + t; fan(n, -1.2, 1.2, (a, i) => { const f = sin(T * 2 + i) * 2; at(0, 2, a, 1, () => { b.g.translate(0, -19 - f); b.g.scale(1 + t * 0.06, 1 + t * 0.06); if (t > 2) { b.g.save(); b.g.shadowColor = C.G; b.g.shadowBlur = 12; put('M-4 0L-4 -30L0 -39L4 -30L4 0Z', C.H, 0); b.g.restore(); } put('M-4 0L-4 -30L0 -39L4 -30L4 0Z', C.H, 2.1); put('M0 0L0 -39L4 -30L4 0Z', C.L, 0); put('M-9 0L9 0L8 4L-8 4Z', C.T, 1.8); put('M-2 4L2 4L2 11L-2 11Z', C.D, 1.6); }); }); },
  (C, t, T, fl) => { if (t > 1) at(-2, -4, T * 0.5, 2.3 + t * 0.55, () => MOTIF[7]({ ...C, J: C.L })); const n = 2 + (t >> 1); for (let i = 0; i < n; i++) { const p = []; for (let j = 0; j < 6; j++) p.push([-4 - j * (8 + t) + fl * j * 0.5, -5 + i * 6 + j * (i * 3.2 - 5) + sin(T * 5 - j * 0.9 + i * 1.3) * (2 + j * 1.5)]); spine(p, 7.5 - i * 0.6, i % 2 ? C.T : C.L); dot(...p.at(-1), 2.6, C.G); } },
  (C, t, T) => both((k) => { for (let i = 0; i < (t > 2 ? 2 : 1); i++) { const s = sin(T * 2 + i * 2 + k) * 4, e = [-34 - t * 2.4 + i * 5, -22 - t * 2 + i * 31 + s], m = [-26 - t, -2 + i * 14 - s * 0.4]; for (const [w, c] of [[9, INK], [5, C.L]]) live(`M-4 ${4 + i * 5}L${f1(m[0])} ${f1(m[1])}L${f1(e[0])} ${f1(e[1])}`, null, w, c); dot(...m, 5, C.T, 2.1); at(...e, i ? 0.6 : -0.35, 1 + t * 0.05, () => { if (i) { put('M-4 6L-4 -5L-11 -12L-9 -18L-3 -13L3 -13L9 -18L11 -12L4 -5L4 6Z', C.H, 2); } else { put('M-3 4Q-15 -2 -10 -17Q-9 -8 -2 -6Z', C.H, 2); put('M3 4Q15 -2 10 -17Q9 -8 2 -6Z', C.H, 2); dot(0, 0, 5, C.T, 2); dot(0, -1, 2, C.G); } }); } put('M-14 -8L0 -10L0 16L-13 14Z', C.D, 2.4); at(-7, 3, T * k, 0.75, () => MOTIF[8](C)); }),
  (C, t, T) => { const n = 4 + t, R = 38 + t * 2.6, p = []; fan(n, -1.75, 1.75, (a) => p.push([sin(a) * R, -6 - cos(a) * R])); spine(p, 3.4, C.D); p.forEach((e, i) => { if (t > 1 && i && Math.floor(T * 5) % (n - 1) === i - 1) jag(...p[i - 1], ...e, T, C.G); }); p.forEach((e, i) => { const q = 1 + Math.max(0, sin(T * 6 - i)) * 0.12; dot(...e, (9 + t * 0.35) * q, C.L, 2.4); dot(...e, 5.6 + t * 0.3, C.J, 1.6); at(...e, 0, 0.5, () => MOTIF[9]({ ...C, J: C.T })); }); },
  (C, t, T) => both((k) => { const n = 2 + (t >> 1); for (let i = 0; i < n; i++) { const p = [], up = 1.15 - i * 0.62; for (let j = 0; j < 7; j++) p.push([-3 - j * (6.4 + t * 0.6) + (j > 4 ? (j - 4) * 5 : 0), 3 + i * 4 - j * up * (6 + t * 0.4) + sin(T * 2.4 - j * 0.8 + i * 2 + k) * j * 1.1]); for (let j = 0; j < 6; j++) { const [a, c] = p[j], [d, e] = p[j + 1]; live(`M${f1(a)} ${f1(c)}L${f1(d)} ${f1(e)}`, null, 14.5 - j * 1.7, INK); } for (let j = 0; j < 6; j++) { const [a, c] = p[j], [d, e] = p[j + 1]; live(`M${f1(a)} ${f1(c)}L${f1(d)} ${f1(e)}`, null, 10.5 - j * 1.6, C.L); if (j) dot(a, c + 2, 2.7 - j * 0.32, C.T); } } }),
  (C, t, T) => both((k) => { b.g.rotate(sin(T * 3) * 0.1); const s = 0.78 + t * 0.09; b.g.scale(s, s); live('M0 0Q-14 -34 -44 -50Q-46 -36 -66 -28Q-54 -20 -60 -2Q-46 -8 -40 10Q-30 0 -20 14Q-14 4 0 14Z', C.L, 3); live('M-4 4Q-20 -20 -43 -40Q-46 -28 -56 -25Q-48 -17 -51 -6Q-42 -8 -37 3Q-26 -5 -19 7Q-12 1 -4 6Z', C.D, 0); stroke('M0 0Q-14 -34 -44 -50M-2 3Q-30 -18 -66 -28M-3 6Q-30 -4 -60 -2M-3 8Q-22 2 -40 10', C.T, 2.8); if (t > 2) for (const [x, y] of [[-44, -50], [-66, -28], [-60, -2]]) dot(x, y, 3.6, C.G, 1.7); }),
  (C, t, T) => both((k) => { const sw = sin(T * 1.6 + k) * 0.04; b.g.rotate(sw); const tips = [[-22, -36], [-40, -25], [-46, -4], ...(t > 1 ? [[-31, -49]] : []), ...(t > 3 ? [[-55, -38], [-38, 14]] : [])].map(([x, y]) => [x * (0.8 + t * 0.06), y * (0.8 + t * 0.06)]); for (const [x, y] of tips) spine([[-2, 6], [x * 0.5, y * 0.3], [x, y]], 4.2, mix(C.D, 60, 0.35)); tips.forEach(([x, y], i) => { for (let j = 0; j < 3; j++) at(x + [0, 7, -3][j], y + [-2, 5, 8][j], j * 1.9 + i + sin(T * 2 + j) * 0.12, 0.95, () => put('M0 5Q-8 -1 0 -11Q8 -1 0 5Z', j % 2 ? C.L : C.H, 1.8)); if (t > 0) at(x, y, 0, 0.85 + t * 0.06, () => petals(5, 5, 3.2, i % 2 ? C.T : C.J, C.G)); }); }),
  (C, t, T) => { const R = 30 + t * 3.4; b.g.translate(0, -12); if (t > 3) for (let i = 0; i < 12; i++) at(0, 0, i / 12 * TAU - T * 0.2, 1, () => put(`M-4 ${-R - 2}L0 ${-R - 13}L4 ${-R - 2}Z`, i % 2 ? C.G : C.T, 1.8)); dot(0, 0, R, C.L, 3); dot(0, 0, R - 5.5, mix(C.H, 255, 0.35), 2); for (let i = 0; i < 12; i++) at(0, 0, i / 12 * TAU, 1, () => put(`M-1.4 ${-R + 8}L1.4 ${-R + 8}L1.2 ${-R + (i % 3 ? 12 : 16)}L-1.2 ${-R + (i % 3 ? 12 : 16)}Z`, C.D, 0)); for (const [s, l, w] of [[0.9, 0.72, 3], [0.09, 0.5, 4.6]]) at(0, 0, T * s, 1, () => stroke(`M0 5L0 ${f1(-R * l)}`, C.D, w)); if (t > 1) for (const k of [-1, 1]) at(k * R * 0.92, R * 0.62, T * k, 1.2 + t * 0.12, () => MOTIF[8](C)); },
  (C, t, T) => { b.g.translate(0, -12); if (t > 3) both((k) => { for (let i = 0; i < 3; i++) { const a = -0.95 + i * 0.68 + sin(T * 1.5 + i) * 0.06, e = [-cos(a) * 52, sin(a) * 52 + 6]; b.g.save(); b.g.globalAlpha *= 0.88; spine([[-6, 10], [e[0] * 0.55, e[1] * 0.55 + 10], e], 7, C.H); dot(...e, 6.2, C.J, 2); b.g.restore(); } }); const n = 8 + t; for (const [r, w, c, d] of [[23 + t * 2.4, 7, C.L, 0], [15 + t * 1.6, 5.4, C.T, 0.5]]) for (let i = 0; i < n; i++) at(0, 0, (i + d) / n * TAU + T * 0.15, 1, () => put(`M0 -8Q${-w} ${f1(-r * 0.75)} 0 ${f1(-r - 8)}Q${w} ${f1(-r * 0.75)} 0 -8Z`, c, 2)); dot(0, 0, 14 + t, C.J, 2.4); },
  (C, t, T) => { fan(4 + t, -1.35, 1.35, (a, i) => { at(0, 9, a + sin(T * 2 + i * 0.6) * 0.03, 1 + t * 0.05, () => { b.g.translate(0, -30); put('M-9 13L-9 -15Q-9 -18 -6 -18L6 -18Q9 -18 9 -15L9 13Z', i % 2 ? C.L : '#fffaf0', 2.2); if (i % 2) stroke('M-5 -13L5 -13L5 9L-5 9Z', C.J, 1.6); else at(0, -6, 0, 0.72, () => (i % 4 ? petals(3, 4.4, 3.8, INK, INK) : MOTIF[15](C))); }); }); },
  (C, t, T) => both((k) => { b.g.rotate(sin(T * 2.6) * 0.08); for (const [m, a, c] of [[1, C.L, C.H], [0.6, C.T, C.J]]) { const n = m === 1 ? 6 + (t >> 1) : 4; fan(n, -1.08, 0.72, (r, i) => { const l = (46 + t * 5.4) * m * (1 - Math.abs(i / n - 0.25) * 0.62); at(-3 - i * 0.7, i * 1.5, r, 1, () => put(`M2 -5Q${f1(-l * 0.6)} -9 ${f1(-l)} 1Q${f1(-l * 0.6)} 8 2 5Z`, i % 2 ? a : c, 2.1)); }); } }),
  (C, t, T) => { fan(5 + t, -1.2, 1.2, (a, i) => { const l = 26 + t * 4 + [8, 0, 13, 4][i % 4]; at(sin(a) * 20, 6, a * 0.75, 1, () => { if (t > 3 && i % 2) halo(0, -l * 0.6, 22, C.G, 0.5); put(`M-8 4L-7 ${-l * 0.7}L-1 ${-l}L7 ${-l * 0.62}L8 4Z`, i % 2 ? C.L : C.G, 2.4); put(`M-1 ${-l}L7 ${-l * 0.62}L8 4L1 4Z`, i % 2 ? C.D : C.J, 0); }); }); if (t > 4) { flame(b.g, -8, -30, 9, T); flame(b.g, 9, -36, 11, T + 2); } },
];
function cape(C, T, fl) { const w = sin(T * 5) * 2; live(`M-14 -4L14 -4L${23 + fl * 1.4} ${33 + w}Q${8 + fl} ${28 - w} ${-4 + fl} ${33 + w}Q${-16 + fl} ${28 - w} ${-28 + fl * 1.6} ${34 + w}Z`, C.T, 3); live(`M-9 -1Q-14 15 ${-19 + fl} 29M8 -1Q12 15 ${14 + fl} 29`, null, 2.2, mix(C.T, 0, 0.3)); }
export function mantle(id, v, cls) {
  const t = tierOf(id); if (t < 0) return; const g = b.g, C = COLORS[cls][t];
  g.save(); if (cls === 17) { g.translate(-6, -16); g.scale(1.25, 1.1); } g.translate(0, -31); if (t > 3) halo(0, -14, 62, C.G, 0.35); BACK[cls](C, t, v.t, v.fl ?? 0); g.restore();
}


// ---------- weapons ----------
// The fighter's own weapon, recast in the item's colours with a glow, on a small canvas of its own. The better the set, the more motifs circle it.
const make = () => { const c = typeof document === 'undefined' ? null : document.createElement('canvas'); return c && [c, c.getContext('2d')]; };
let one, two; const X0 = -34, Y0 = -56, WW = 150, HH = 112;
export function forge(id, v, h) {
  one ??= make(); two ??= make(); const { set: s, cls } = ITEMS[id], g = b.g, m = g.getTransform(), k = Math.min(4, Math.max(1, Math.hypot(m.a, m.b))), w = Math.ceil(WW * k), hh = Math.ceil(HH * k), C = COLORS[cls][s];
  for (const [c, q] of [one, two]) { if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; } else { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, hh); } }
  const [c1, q1] = one, [c2, q2] = two; q1.save(); q1.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k); q1.lineJoin = q1.lineCap = 'round'; b.g = q1; h.weapon(v); b.g = g; q1.restore();
  q2.drawImage(c1, 0, 0); const f = q2.createLinearGradient(w * 0.25, 0, w * 0.8, 0); f.addColorStop(0, C.T); f.addColorStop(0.45, C.L); f.addColorStop(1, s > 2 ? C.G : C.H); q2.globalCompositeOperation = 'color'; q2.fillStyle = f; q2.fillRect(0, 0, w, hh); q2.globalCompositeOperation = 'soft-light'; q2.fillStyle = C.L; q2.fillRect(0, 0, w, hh); q2.globalCompositeOperation = 'destination-in'; q2.drawImage(c1, 0, 0); q2.globalCompositeOperation = 'source-over';
  g.save(); if (s) { g.shadowColor = C.G; g.shadowBlur = (6 + s * 2.6 + sin(v.t * 4) * 2) * k; } g.drawImage(c2, X0, Y0, WW, HH); g.restore(); motes(C, s, cls, v.t, 34, 34);
}
function motes(C, s, cls, t, x0, len) {
  for (let i = 0; i < s; i++) { const u = (t * 0.55 + i * 0.27) % 1; b.g.save(); b.g.globalAlpha *= Math.min(1, (1 - u) * 2); at(x0 + (i * 17) % len, sin(i * 5) * 6 - u * 24, sin(t * 2 + i) * 0.6, (0.42 + s * 0.05) * (1 - u * 0.4), () => MOTIF[cls](C)); b.g.restore(); }
  if (s > 3) for (let i = 0; i < 3; i++) { const a = t * 2.6 + i / 3 * TAU; at(x0 + 6 + cos(a) * 9, sin(a) * 17, a, 0.6, () => MOTIF[cls](C)); }
}
export function aura(id, v, cls) { // fighters who use their fists: the glow goes around the hands
  const s = tierOf(id); if (s < 0) return; const C = COLORS[cls][s];
  for (const [x, y, r] of cls === 17 ? [[30, -12, 34], [20, -10, 30]] : [[30, -30, 22], [18, -20, 20]]) halo(x, y, r + s * 2, C.G, 0.85); at(0, -26, 0, 1, () => motes(C, Math.max(1, s), cls, v.t, 16, 24));
}
