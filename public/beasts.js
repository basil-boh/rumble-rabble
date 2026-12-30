// Artwork for the game modes: monsters, the crystal, the altar and other objectives.
import { mine, drawFoe } from './brood.js';
export const INK = '#1d2a2b';
const TAU = Math.PI * 2;
export const shape = (g, pts, color, w = 3) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = color; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
export const oval = (g, x, y, a, b, color, w = 3, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fillStyle = color; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
export const limb = (g, pts, color, w) => { g.lineCap = g.lineJoin = 'round'; for (const [c, k] of [[INK, w + 5], [color, w]]) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = k; g.stroke(); } };

function goblin(g, m, st) {
  const skin = m.k === 'sapper' ? '#a9b84a' : '#7fae4d', cloth = { goblin: '#8a4b32', archer: '#4c5d86', sapper: '#5a4a45' }[m.k], hit = m.sw > 0;
  limb(g, [[-5, -12], [-6 + st, 0]], skin, 4); limb(g, [[5, -12], [6 - st, 0]], skin, 4);
  shape(g, [[-9, -28], [9, -28], [12, -9], [-12, -9]], cloth); g.fillStyle = '#e0b04a'; g.fillRect(-10, -16, 20, 3.5);
  if (m.k === 'sapper') { oval(g, 13, -21, 11, 11, '#343c40'); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(9, -25, 3, 0, TAU); g.fill(); limb(g, [[16, -31], [19, -37]], '#c79b62', 2); oval(g, 20, -40, 3 + Math.abs(st) * 0.4, 3 + Math.abs(st) * 0.4, '#ffd35c', 0); }
  else if (m.k === 'archer') { g.beginPath(); g.arc(12, -21, 14, -1.3, 1.3); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#a8713d'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(16, -34); g.lineTo(hit ? 16 : 7, -21); g.lineTo(16, -8); g.strokeStyle = '#efe9d8'; g.lineWidth = 1.5; g.stroke(); }
  else { const y = hit ? -14 : -36; limb(g, [[9, -24], [16, -21]], skin, 4); shape(g, [[14, -23], [20, -19], [30, y - 2], [31, y - 9], [24, y - 5]], '#dbe5e8', 2.5); }
  shape(g, [[-9, -40], [-25, -47], [-10, -32]], skin, 2.5); shape(g, [[11, -40], [27, -47], [12, -32]], skin, 2.5);
  oval(g, 1, -38, 13, 11.5, skin); if (m.k !== 'goblin') shape(g, [[-13, -40], [-6, -54], [9, -53], [15, -40]], cloth, 2.5);
  oval(g, -2, -38, 3.4, 3.8, '#ffe98a', 1.5); oval(g, 8, -38, 3.4, 3.8, '#ffe98a', 1.5); g.fillStyle = INK; g.fillRect(-1.5, -39, 2.4, 3); g.fillRect(8.5, -39, 2.4, 3);
  g.beginPath(); g.moveTo(-3, -31); g.quadraticCurveTo(4, -27, 10, -32); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); shape(g, [[0, -30.5], [2, -34], [4, -30]], '#fff', 1);
}
function ogre(g, m, st) {
  const skin = '#8d7bb0', hit = m.sw > 0;
  limb(g, [[-12, -22], [-13 + st, -2]], skin, 11); limb(g, [[12, -22], [13 - st, -2]], skin, 11);
  limb(g, [[-24, -56], [-32, -34]], skin, 11);
  oval(g, 0, -42, 29, 27, skin, 4); oval(g, 3, -36, 19, 17, '#ac9ac9', 0); shape(g, [[-26, -31], [26, -31], [22, -14], [6, -8], [-6, -15], [-22, -10]], '#6d4a34', 3.5); oval(g, 2, -25, 6, 6, '#e0b04a', 2.5);
  const y = hit ? -16 : -78; limb(g, [[23, -56], [35, -48]], skin, 11); limb(g, [[33, -46], [50, y]], '#8a5a33', 12); for (const q of [0.6, 0.85]) oval(g, 33 + 17 * q + 6, -46 + (y + 46) * q, 3, 3, '#dbe5e8', 1.5);
  oval(g, 5, -73, 18, 15, skin, 4); shape(g, [[-8, -84], [-15, -99], [1, -88]], '#efe9d8'); shape(g, [[13, -87], [22, -100], [21, -82]], '#efe9d8');
  oval(g, 1, -76, 4, 4, '#ffe98a', 2); oval(g, 14, -76, 4, 4, '#ffe98a', 2); g.fillStyle = INK; g.fillRect(2, -77, 3, 3); g.fillRect(15, -77, 3, 3); limb(g, [[-4, -83], [18, -83]], '#5c4c7c', 2);
  limb(g, [[-3, -65], [17, -65]], '#5c4c7c', 1.5); shape(g, [[0, -65], [3, -74], [6, -65]], '#fff', 2); shape(g, [[11, -65], [14, -74], [17, -65]], '#fff', 2);
}
function wolf(g, m, st) {
  const fur = '#6f7686', pale = '#a7adbb', bite = m.sw > 0 ? 7 : 0;
  limb(g, [[-15, -16], [-17 + st, 0]], '#575d6c', 5); limb(g, [[13, -16], [14 - st, 0]], '#575d6c', 5);
  shape(g, [[-20, -26], [-40, -36 + st * 0.5], [-35, -22 + st * 0.5], [-20, -18]], fur);
  shape(g, [[-23, -27], [-8, -33], [12, -33], [21, -25], [17, -12], [-4, -11], [-21, -14]], fur, 3.2); shape(g, [[-14, -14], [4, -12], [16, -14], [10, -19], [-8, -19]], pale, 0); for (const x of [-15, -4, 7]) shape(g, [[x - 5, -30], [x - 1, -39], [x + 6, -31]], '#575d6c', 2.2);
  limb(g, [[-11, -16], [-9 - st, 0]], fur, 5.5); limb(g, [[17, -17], [20 + st, 0]], fur, 5.5);
  g.save(); g.translate(bite, -bite * 0.3); shape(g, [[13, -46], [11, -57], [20, -48]], fur, 2.4); shape(g, [[23, -48], [27, -58], [31, -46]], fur, 2.4); shape(g, [[10, -40], [16, -49], [31, -48], [37, -38], [50, -34], [49, -28], [34, -26], [17, -28]], fur, 3.2);
  shape(g, [[34, -28], [48, -28 + bite * 0.6], [44, -23 + bite * 0.9], [30, -24 + bite * 0.4]], pale, 2.2); for (const x of [37, 42, 46]) shape(g, [[x - 2, -29], [x, -24], [x + 2, -29]], '#fff', 1); oval(g, 50, -34, 2.8, 2.4, INK, 0); oval(g, 28, -40, 3.4, 2.8, '#ffd23c', 1.6); g.fillStyle = INK; g.fillRect(28, -42, 1.8, 4); g.restore();
}
function shaman(g, m, st, time) {
  const skin = '#6fa06a', cast = m.sw > 0;
  limb(g, [[-4, -10], [-5 + st, 0]], skin, 4); limb(g, [[5, -10], [6 - st, 0]], skin, 4);
  shape(g, [[-11, -33], [11, -33], [17, -5], [8, -9], [1, -3], [-7, -9], [-16, -5]], '#7a2f56', 3); shape(g, [[-6, -32], [6, -32], [4, -12], [-3, -12]], '#e0b04a', 1.8); for (let k = 0; k < 5; k++) oval(g, -9 + k * 4.6, -31 + Math.sin(k * 0.8) * 3, 2.2, 2.2, '#efe9d8', 1.3);
  limb(g, [[21, 2], [19, -60]], '#8a5a33', 3.4); limb(g, [[9, -25], [19, -27 - (cast ? 8 : 0)]], skin, 4); shape(g, [[10, -66], [14, -79], [19, -70], [25, -80], [28, -66], [19, -58]], '#efe9d8', 2.4);
  const b = 5 + Math.sin(time * 5 + m.id) * 1.2 + (cast ? 4 : 0); oval(g, 19, -68, b + 4, b + 4, '#ff7ad95a', 0); oval(g, 19, -68, b, b, '#ff9be4', 1.8);
  shape(g, [[-9, -47], [-22, -50], [-9, -38]], skin, 2.2); for (const [x, y, c] of [[-10, -72, '#c23b2e'], [-3, -78, '#e0b04a'], [5, -78, '#2f9f92'], [12, -72, '#c23b2e']]) shape(g, [[x * 0.6 - 3, -54], [x - 3, y + 6], [x, y], [x + 4, y + 7], [x * 0.6 + 4, -54]], c, 2);
  shape(g, [[-12, -54], [2, -58], [16, -54], [14, -34], [3, -27], [-9, -34]], '#d9b98a', 3); shape(g, [[-12, -54], [2, -58], [16, -54], [15, -49], [-12, -49]], '#7a2f56', 1.8); for (const x of [-2, 8]) { shape(g, [[x - 4, -46], [x + 4, -44], [x + 2, -39], [x - 3, -40]], INK, 0); oval(g, x, -42.5, 1.7, 1.7, '#ff9be4', 0); } limb(g, [[-3, -33], [1, -35], [5, -33], [9, -35]], INK, 0);
}
function king(g, m, time) {
  const angry = m.hp < m.max * 0.5, hop = m.hop > 0 ? Math.sin(Math.min(1, (1.05 - m.hop) / 1.05) * Math.PI) * 130 : 0, run = Math.sin(time * (m.dash > 0 ? 26 : 9)) * (m.busy > 0 && !(m.dash > 0) ? 0 : 7), up = m.sw > 0.45 || m.hop > 0, skin = angry ? '#9aa83c' : '#7fae4d', dark = '#56792f';
  g.translate(0, -hop); if (m.dash > 0) g.rotate(0.14);
  shape(g, [[-34, -84], [-20, -92], [16, -92], [30, -80], [40 - run, -4], [18, -12], [2, -2], [-16, -12], [-42 - run, -2]], '#8f2230', 4); shape(g, [[-42 - run, -2], [-16, -12], [2, -2], [18, -12], [40 - run, -4], [39 - run, -13], [18, -21], [2, -11], [-16, -21], [-41 - run, -11]], '#f4ead2', 2.4);
  limb(g, [[-15, -26], [-17 + run, -4]], skin, 14); limb(g, [[15, -26], [17 - run, -4]], skin, 14); for (const x of [-17 + run, 17 - run]) shape(g, [[x - 10, -9], [x + 9, -9], [x + 16, 1], [x - 10, 1]], '#5a3a20', 3);
  limb(g, [[-31, -74], [-46, -50], [-40, -34]], skin, 13); oval(g, -40, -32, 9, 9, skin, 3.4);
  oval(g, 0, -52, 37, 34, skin, 4.5); oval(g, 6, -45, 25, 23, '#a8cc74', 0); shape(g, [[-36, -45], [36, -45], [33, -25], [12, -14], [-10, -14], [-33, -26]], '#6d4a34', 3.6); shape(g, [[-37, -48], [37, -48], [36, -39], [-36, -39]], '#e0b04a', 3); oval(g, 5, -43, 9, 8, '#c23b2e', 3); oval(g, 2, -46, 2.5, 2, '#ffd9c9', 0);
  for (const [x, s] of [[-32, -1], [32, 1]]) { shape(g, [[x - 14, -72], [x - 6 * s, -90], [x + 14, -78], [x + 12, -64], [x - 10, -62]], '#8d959d', 3.4); shape(g, [[x + 4 * s, -84], [x + 15 * s, -100], [x + 13 * s, -78]], '#efe9d8', 2.6); }
  g.save(); g.translate(32, -72); g.rotate(up ? -0.9 : m.sw > 0 ? 1.1 : 0.15); limb(g, [[0, 0], [20, 4]], skin, 13); limb(g, [[16, 14], [30, -52]], '#7a4d28', 9); shape(g, [[20, -44], [16, -82], [34, -96], [54, -86], [50, -46], [34, -38]], '#8a5a33', 4); for (const [x, y, q, r] of [[17, -62, 5, -60], [36, -94, 38, -110], [53, -66, 67, -66], [49, -86, 61, -98]]) shape(g, [[x - 5, y + 4], [q, r], [x + 5, y - 5]], '#dbe5e8', 2.4); g.restore();
  g.save(); g.translate(5, -98); shape(g, [[-22, 2], [-54, -14], [-24, 18]], skin, 3.4); shape(g, [[-26, 4], [-42, -5], [-26, 12]], '#d98a8a', 0); shape(g, [[24, 0], [50, -14], [26, 16]], skin, 3.4);
  oval(g, 0, 4, 28, 24, skin, 4.2); oval(g, 10, 12, 6, 5, dark, 2.6); shape(g, [[-16, 14], [24, 12], [20, 26], [-10, 27]], '#4a1f22', 3); for (const [x, y] of [[-8, 14], [16, 12]]) shape(g, [[x - 5, y + 11], [x, y - 7], [x + 5, y + 11]], '#fff7e0', 2.2);
  for (const x of [-5, 16]) { oval(g, x, -2, 6.4, 6, angry ? '#ff9a3c' : '#ffe98a', 2.4); if (m.dizzy > 0) { g.beginPath(); g.moveTo(x - 4, -5); g.lineTo(x + 4, 1); g.moveTo(x + 4, -5); g.lineTo(x - 4, 1); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); } else { g.fillStyle = INK; g.fillRect(x, -4, 3.4, 5); } } limb(g, [[-13, -10], [2, -6]], dark, 3); limb(g, [[22, -10], [10, -6]], dark, 3);
  const glint = 0.5 + Math.sin(time * 4) * 0.5; shape(g, [[-22, -14], [-28, -42], [-13, -28], [-3, -48], [8, -28], [24, -42], [20, -13], [-1, -8]], '#f3c33f', 4); shape(g, [[8, -28], [24, -42], [20, -13], [9, -10]], '#d1912a', 0); oval(g, -3, -21, 5, 5, '#c23b2e', 2.2); oval(g, -3, -48, 4 + glint * 2, 4 + glint * 2, '#fff3b0', 1.8); g.restore();
  if (m.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 4 + i * 1.57; oval(g, 5 + Math.cos(a) * 36, -152 + Math.sin(a) * 9, 4, 4, '#ffe27a', 2); }
}
function dragon(g, m, time) {
  const flap = Math.sin(time * (m.dash > 0 ? 16 : 5)) * 20, red = m.hp < m.max * 0.4 ? '#d63a2c' : '#a8323a', deep = '#742534', gold = '#f0b45a', open = m.busy > 0 ? 10 : 2, bob = Math.sin(time * 3) * 3;
  const wing = (x, k, c) => { shape(g, [[x, -62], [x - 34 * k, -128 - flap], [x - 88 * k, -132 - flap], [x - 70 * k, -103 - flap * 0.5], [x - 92 * k, -84 - flap * 0.3], [x - 58 * k, -72], [x - 62 * k, -50], [x - 22 * k, -46]], c, 4); for (const [a, b] of [[88, 132 + flap], [92, 84 + flap * 0.3]]) limb(g, [[x - 26 * k, -92 - flap * 0.6], [x - a * k, -b]], deep, 3); };
  wing(18, -0.75, '#8e4048');
  g.lineCap = 'round'; for (const [c, w] of [[INK, 27], [red, 20]]) { g.beginPath(); g.moveTo(-38, -34); g.quadraticCurveTo(-88, -14, -108, -40 + Math.sin(time * 2.4) * 12); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  shape(g, [[-104, -52 + Math.sin(time * 2.4) * 12], [-134, -56 + Math.sin(time * 2.4) * 12], [-112, -28 + Math.sin(time * 2.4) * 12]], gold);
  for (const x of [-26, 26]) { limb(g, [[x, -28], [x + 4, -4]], red, 15); for (const t of [-5, 3, 11]) shape(g, [[x + t, -5], [x + t + 9, 0], [x + t, 3]], '#efe9d8', 1.8); }
  oval(g, 0, -46, 49, 33, red, 4.5); oval(g, 8, -36, 34, 21, gold, 0); g.strokeStyle = '#c4823f'; g.lineWidth = 2.5; for (const x of [-12, 2, 16, 30]) { g.beginPath(); g.arc(x, -40, 20, 0.6, 2.2); g.stroke(); }
  wing(-8, 1, '#c1545a');
  for (const [c, w] of [[INK, 35], [red, 27]]) { g.beginPath(); g.moveTo(34, -60); g.quadraticCurveTo(52, -82, 62, -92 + bob); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  for (const [x, y] of [[-26, -76], [-8, -81], [12, -80], [30, -80], [42, -94]]) shape(g, [[x - 7, y + 4], [x - 3, y - 13], [x + 7, y + 3]], gold, 2.5);
  g.save(); g.translate(68, -100 + bob);
  shape(g, [[-10, -14], [-36, -34], [-14, -26], [2, -18]], '#efe9d8'); shape(g, [[-14, -4], [-42, -14], [-16, 6]], '#efe9d8');
  shape(g, [[-8, 6], [34, 8 + open], [36, 14 + open], [2, 19 + open * 0.5]], deep, 3.5); if (open > 4) { shape(g, [[0, 6], [32, 7], [30, 8 + open], [4, 10 + open * 0.4]], '#ffb13b', 0); }
  shape(g, [[-18, -12], [2, -21], [22, -12], [42, -7], [44, 5], [10, 9], [-14, 13]], red, 4); for (const x of [16, 25, 34]) shape(g, [[x, 6], [x + 3, 13], [x + 6, 6]], '#fff', 1.5);
  oval(g, 9, -8, 6, 5, '#ffe27a', 2); g.fillStyle = INK; g.fillRect(9, -12, 2.6, 8); limb(g, [[0, -17], [17, -12]], deep, 3); oval(g, 37, -3, 2.5, 2, INK, 0); g.restore();
}
// Engineer turrets. The base stays still and the gun follows its aim.
export function drawTurret(g, m, team) {
  const big = m.k === 'mega'; g.save(); g.scale(big ? 1.9 : 1.05, big ? 1.9 : 1.05);
  for (const x of [-13, 0, 13]) limb(g, [[0, -12], [x, x ? 0 : 3]], '#6d7a80', 3.5); oval(g, 0, -13, 10, 6, '#8f4f20', 2.6);
  g.translate(0, -21); g.rotate(m.a); if (Math.cos(m.a) < 0) g.scale(1, -1); g.translate(m.sw > 0 ? -3 : 0, 0);
  if (big) { for (const y of [-6, 4]) { shape(g, [[2, y - 3.5], [25, y - 3.5], [25, y + 3.5], [2, y + 3.5]], '#566167', 2); oval(g, 25, y, 2, 3.5, '#c23b2e', 1.5); } } else shape(g, [[4, -3], [24, -3], [24, 3], [4, 3]], '#aab5ba', 2.2);
  shape(g, [[-12, -8], [7, -8], [11, 0], [7, 8], [-12, 8]], '#e08a42', 2.6); shape(g, [[-12, -8], [-6, -8], [-6, 8], [-12, 8]], team, 2); oval(g, 3, -2, 3.2, 3.2, '#fff7c9', 1.6); g.restore();
}
export function drawBeast(g, m, time) {
  if (mine(m.k)) { drawFoe(g, m, time); return; }
  const st = Math.sin(time * 11 + m.id) * 5; g.save(); if (Math.cos(m.a) < 0) g.scale(-1, 1);
  if (m.k === 'dragon') { g.translate(0, -70 * (m.up || 0)); g.scale(1.25, 1.25); dragon(g, m, time); if (m.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 4 + i * 1.57; oval(g, 66 + Math.cos(a) * 34, -138 + Math.sin(a) * 9, 5, 5, '#ffe27a', 2.4); } } else if (m.k === 'whelp') { g.scale(0.42, 0.42); dragon(g, { ...m, hp: 1, max: 1, busy: m.sw }, time * 2 + m.id); } else if (m.k === 'ogre') ogre(g, m, st); else if (m.k === 'wolf') wolf(g, m, st); else if (m.k === 'shaman') shaman(g, m, st, time); else if (m.k === 'king') king(g, m, time); else goblin(g, m, st);
  g.restore();
}
export function drawCrystal(g, c, time) {
  const bob = Math.sin(time * 1.6) * 5, u = c.hp / c.max, col = u > 0.5 ? ['#8fe9ff', '#4bb7e6', '#d9faff'] : u > 0.25 ? ['#ffd98a', '#e09a3c', '#fff3cf'] : ['#ff9d8f', '#cf4438', '#ffe0da'];
  g.save(); g.translate(c.x, c.y - 24); // stands on the stone block in the middle of the arena
  oval(g, 0, 8, 52, 27, '#565563', 4); oval(g, 0, -2, 45, 20, '#8d8b94', 3.5); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + time * 0.3; oval(g, Math.cos(a) * 35, -2 + Math.sin(a) * 16, 4, 2.6, col[0], 0); }
  g.translate(0, -18 + bob); shape(g, [[0, 0], [-30, -48], [-18, -92], [0, -118], [20, -88], [30, -46]], col[1], 4.5);
  shape(g, [[0, 0], [-30, -48], [-8, -54]], col[0], 0); shape(g, [[-30, -48], [-18, -92], [0, -118], [-8, -54]], col[2], 0); shape(g, [[0, -118], [20, -88], [10, -52], [-8, -54]], col[0], 0);
  g.beginPath(); for (const [a, b] of [[[0, 0], [-8, -54]], [[-8, -54], [0, -118]], [[-30, -48], [-8, -54]], [[-8, -54], [10, -52]], [[10, -52], [30, -46]]]) { g.moveTo(...a); g.lineTo(...b); } g.strokeStyle = '#ffffffa0'; g.lineWidth = 2; g.stroke();
  if (u < 0.6) { g.beginPath(); g.moveTo(14, -96); g.lineTo(4, -76); g.lineTo(14, -62); g.lineTo(2, -40); if (u < 0.3) { g.moveTo(-22, -70); g.lineTo(-10, -48); g.lineTo(-18, -34); } g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  if (c.hurt < 0.1) { g.globalAlpha = 0.5; shape(g, [[0, 0], [-30, -48], [-18, -92], [0, -118], [20, -88], [30, -46]], '#fff', 0); }
  g.restore();
}
export function drawAltar(g, a, time) {
  g.save(); g.translate(a.x, a.y); oval(g, 0, 0, a.r, a.r, '#2a1f4570', 0); g.beginPath(); g.arc(0, 0, a.r, 0, TAU); g.strokeStyle = '#b79cff'; g.lineWidth = 5; g.stroke();
  for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + time * 0.25; oval(g, Math.cos(q) * a.r, Math.sin(q) * a.r, 8, 8, '#e4d8ff', 2.5); }
  shape(g, [[-30, 10], [30, 10], [24, -14], [-24, -14]], '#6f6a80', 4); shape(g, [[-34, -14], [34, -14], [30, -25], [-30, -25]], '#9b95ad', 4); g.restore();
}
export function drawOrb(g, o, time) {
  const y = o.y - 14 + Math.sin(time * 4 + o.id) * 4; oval(g, o.x, o.y, 9, 4, '#0003', 0);
  shape(g, [[o.x - 8, y], [o.x - 3, y - 12], [o.x + 3 + Math.sin(time * 6 + o.id) * 4, y - 22], [o.x + 5, y - 10], [o.x + 8, y]], '#d5c4ff', 0); oval(g, o.x, y, 9, 9, '#f3ecff', 2.5); g.fillStyle = INK; g.fillRect(o.x - 4, y - 3, 2.5, 4); g.fillRect(o.x + 2, y - 3, 2.5, 4);
}
