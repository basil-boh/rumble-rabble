// Story mode's pages: the world map, the fighter page with its shop, the quest picker in the lobby, and what a quest paid.
import { CLASSES } from './sim.js';
import { portrait } from './draw.js';
import { drawMob } from './mobmoves.js';
import { scene } from './scenes.js';
import { face } from './wyrm.js';
import { MAPS } from './map.js';
import { QUESTS, CHAPTERS, CAST, SETS, PER, setName, gearOf, SLOTS, ITEMS, PERKS, RANKS, questOf, keyOf, isOpen, levelOf, levelAt, progress, points, prize, blank, heroOf } from './story.js';
import { api, user, signIn } from './account.js';

const $ = (id) => document.getElementById(id), n = (v) => v.toLocaleString('en');
let x, prof = blank(), quest = '1-1', hard = false, cls = 0, slot = null, trying = [], part = 'map', busy = false, last = null; // trying: items shown on the fighter but not worn
const el = (...a) => x.el(...a), btn = (text, cls, click) => { const b = el('button', cls, ...(text ? [text] : [])); b.type = 'button'; b.onclick = click; return b; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const inLobby = () => !!x.lobby()?.story, saved = () => !!user && (!x.lobby() || x.lobby().members[x.lobby().you].signed);

export function bust(c, who) { // the face of whoever is talking
  const o = CAST[who]; if (o.k === 'morrakh') face(c); else if (o.k) { const g = c.getContext('2d'), s = { king: 0.95, yeti: 0.98, myco: 1.12, jackal: 1.35, ghost: 1.3 }[o.k] ?? 1.9; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(c.width / 2 - 4, c.height * (o.k === 'king' ? 1.28 : 1.2)); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; drawMob(g, { k: o.k, id: 1, a: 0, hp: 1, max: 1, sw: 0, busy: 0, dash: 0 }, 1); } else portrait(c, o.cls, 1, 'face', undefined, 1, true);
}
const quote = (c, [who, text], cls = '') => { const f = canvas(96, 96); bust(f, who); const b = el('b', '', who); b.style.color = c ? CAST[who].color : ''; return el('div', 'quote ' + cls, f, el('p', '', b, text)); };

// ---------- the world map ----------
function land(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, INK = '#1d2a2b', P = QUESTS.filter((q) => !q.ch).map((q) => [q.at[0] / 100 * W, q.at[1] / 100 * H]); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const poly = (pts, fill, w = 3) => { g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fillStyle = fill; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } }, blob = (a, b, rx, ry, f, w = 0) => { g.beginPath(); g.ellipse(a, b, rx, ry, 0, 0, 7); g.fillStyle = f; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
  g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#6fa35c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) blob(r() * W, r() * H, 40 + r() * 90, 14 + r() * 26, i % 2 ? '#7bb067' : '#649753');
  blob(W * 1.02, H * 0.02, W * 0.2, H * 0.3, '#e2bd76'); blob(W * 1.02, H * 0.02, W * 0.16, H * 0.23, '#efcf8d'); // the desert, next chapter
  g.beginPath(); g.moveTo(W * 0.4, -10); g.bezierCurveTo(W * 0.36, H * 0.3, W * 0.47, H * 0.36, W * 0.4, H * 0.62); g.bezierCurveTo(W * 0.35, H * 0.8, W * 0.44, H * 0.9, W * 0.4, H + 10); for (const [col, w] of [[INK, 38], ['#4f9ec4', 32], ['#7cc3de', 14]]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  g.beginPath(); g.moveTo(-10, H * 0.84); g.quadraticCurveTo(P[0][0] * 0.5, P[0][1] + 30, ...P[0]); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, e] = P[i]; g.bezierCurveTo((a + d) / 2, b, (a + d) / 2, e, d, e); } for (const [col, w] of [['#4d6b3b', 26], ['#d8b878', 20]]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); } g.setLineDash([3, 16]); g.strokeStyle = '#a9854c'; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
  const far = (a, b, d) => P.every(([p, q]) => Math.hypot(p - a, (q - b) * 1.2) > d), things = [];
  for (let i = 0; i < 150; i++) { const a = r() * W, b = r() * H, wood = a > W * 0.52 && a < W * 0.82 && b < H * 0.52; if (far(a, b, 78) && Math.abs(a - W * 0.4) > 45 && !(a > W * 0.8 && b < H * 0.34) && (wood || r() < 0.33)) things.push([b, () => { const k = 0.8 + r() * 0.5; blob(a, b + 2, 17 * k, 6 * k, '#0003'); poly([[a - 4, b], [a + 4, b], [a + 3, b - 14], [a - 3, b - 14]], '#7a5230', 2.5); if (wood) { poly([[a - 19 * k, b - 9], [a, b - 58 * k], [a + 19 * k, b - 9]], '#33664a'); poly([[a, b - 58 * k], [a + 19 * k, b - 9], [a + 4, b - 9]], '#27513a', 0); } else { blob(a, b - 25 * k, 17 * k, 16 * k, '#4f8a45', 3); blob(a - 5, b - 30 * k, 7 * k, 6 * k, '#69a558'); } }]); }
  const house = (a, b, k, roof) => things.push([b, () => { blob(a, b, 34 * k, 9 * k, '#0003'); poly([[a - 24 * k, b], [a - 24 * k, b - 24 * k], [a + 24 * k, b - 24 * k], [a + 24 * k, b]], '#ead9b0'); poly([[a - 31 * k, b - 22 * k], [a - 14 * k, b - 48 * k], [a + 16 * k, b - 48 * k], [a + 31 * k, b - 22 * k]], roof); poly([[a - 6 * k, b], [a - 6 * k, b - 15 * k], [a + 6 * k, b - 15 * k], [a + 6 * k, b]], '#6d4327', 2.5); }]);
  house(P[1][0] - 74, P[1][1] - 4, 1, '#b5452f'); house(P[1][0] + 62, P[1][1] - 38, 0.75, '#c98a3a');
  const tent = (a, b, k) => things.push([b, () => { blob(a, b, 32 * k, 8 * k, '#0003'); poly([[a - 30 * k, b], [a, b - 46 * k], [a + 30 * k, b]], '#a5683a'); poly([[a - 9 * k, b], [a, b - 28 * k], [a + 9 * k, b]], INK, 0); poly([[a, b - 46 * k], [a, b - 62 * k], [a + 16 * k, b - 55 * k]], '#c23b2e', 2.5); }]);
  tent(P[2][0] - 66, P[2][1] + 42, 1); tent(P[2][0] + 58, P[2][1] + 58, 0.8); tent(P[2][0] + 70, P[2][1] - 24, 0.7);
  things.push([P[4][1] - 30, () => { const [a, b] = [P[4][0] + 6, P[4][1] - 34]; blob(a, b, 88, 18, '#0003'); poly([[a - 66, b], [a - 66, b - 52], [a + 66, b - 52], [a + 66, b]], '#8b8478', 3.5); for (const o of [-66, 44]) { poly([[a + o - 8, b + 2], [a + o - 8, b - 84], [a + o + 30, b - 84], [a + o + 30, b + 2]], '#9c9587', 3.5); poly([[a + o - 14, b - 82], [a + o + 11, b - 114], [a + o + 36, b - 82]], '#7a2230', 3.5); } poly([[a - 15, b], [a - 15, b - 28], [a, b - 38], [a + 15, b - 28], [a + 15, b]], INK, 0); poly([[a - 24, b - 60], [a - 28, b - 86], [a - 12, b - 72], [a, b - 92], [a + 12, b - 72], [a + 28, b - 86], [a + 24, b - 60]], '#f3c33f', 3.5); }]);
  things.push([P[5][1] - 26, () => { const [a, b] = [P[5][0], P[5][1] - 30]; blob(a, b - 4, 78, 22, '#0003'); poly([[a - 76, b], [a - 58, b - 40], [a - 30, b - 66], [a - 4, b - 54], [a + 22, b - 76], [a + 54, b - 44], [a + 78, b]], '#6b5550', 3.5); poly([[a + 22, b - 76], [a + 54, b - 44], [a + 78, b], [a + 30, b], [a + 14, b - 40]], '#4a3838', 0); poly([[a - 34, b], [a - 26, b - 30], [a, b - 44], [a + 26, b - 30], [a + 34, b]], '#1a0c10'); poly([[a - 24, b], [a - 16, b - 20], [a, b - 30], [a + 16, b - 20], [a + 24, b]], '#e2581c', 0); poly([[a - 13, b], [a - 7, b - 12], [a, b - 18], [a + 7, b - 12], [a + 13, b]], '#ffd35c', 0); }]); // the way down
  things.sort((a, b) => a[0] - b[0]).forEach(([, d]) => d());
}
// Everything past the valley, on a map of its own.
function farLands(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, INK = '#1d2a2b', P = QUESTS.filter((q) => q.ch).map((q) => [q.at[0] / 100 * W, q.at[1] / 100 * H]); let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const poly = (pts, f, w = 3) => { g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fillStyle = f; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } }, blob = (a, b, rx, ry, f, w = 0) => { g.beginPath(); g.ellipse(a, b, rx, ry, 0, 0, 7); g.fillStyle = f; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
  const patch = (a, b, rx, ry, f, k = 0) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * Math.PI * 2, z = 1 + 0.07 * Math.sin(u * 5 + a) + 0.05 * Math.sin(u * 9 + b); g.lineTo(a + Math.cos(u) * (rx - k) * z, b + Math.sin(u) * (ry - k) * z); } g.closePath(); g.fillStyle = f; g.fill(); };
  g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#6b9a5e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) blob(r() * W, r() * H, 40 + r() * 80, 14 + r() * 24, i % 2 ? '#76a867' : '#608d55');
  for (const [a, b, x, y, f, h] of [[110, 480, 260, 210, '#dcb36a', '#ecca86'], [270, 80, 330, 200, '#c3d8e6', '#e6f1f8'], [490, 350, 170, 125, '#5b6b5c', '#6c7c6a'], [690, 530, 210, 150, '#5a4a86', '#6b5a9a'], [900, 290, 210, 240, '#5a3438', '#6e4040'], [640, 60, 190, 130, '#7fb8de', '#a5d2ee']]) { patch(a, b, x, y, f); patch(a, b, x, y, h, 22); }
  g.beginPath(); g.moveTo(-10, P[0][1] + 40); g.quadraticCurveTo(P[0][0] * 0.4, P[0][1] + 30, ...P[0]); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, e] = P[i]; g.bezierCurveTo((a + d) / 2, b, (a + d) / 2, e, d, e); } for (const [col, w] of [['#4a4438', 26], ['#d8b878', 20]]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); } g.setLineDash([3, 16]); g.strokeStyle = '#a9854c'; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
  const things = [], put = (b, f) => things.push([b, f]), clearOf = (a, b, d) => P.every(([p, q]) => Math.hypot(p - a, (q - b) * 1.2) > d);
  const pyramid = (a, b, k) => put(b, () => { blob(a, b, 78 * k, 12 * k, '#0003'); poly([[a - 70 * k, b], [a, b - 84 * k], [a + 70 * k, b]], '#e2b465'); poly([[a, b - 84 * k], [a + 70 * k, b], [a + 14 * k, b]], '#b9833c', 0); poly([[a - 13 * k, b - 68 * k], [a, b - 84 * k], [a + 13 * k, b - 68 * k]], '#ffe08a', 2); }); pyramid(80, 402, 0.95); pyramid(222, 556, 0.7);
  const palm = (a, b) => put(b, () => { blob(a, b, 16, 5, '#0003'); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 4, b - 22, a + 12, b - 42); g.stroke(); g.strokeStyle = '#9a6c3c'; g.lineWidth = 5; g.stroke(); for (const u of [-2.7, -2, -1.2, -0.5, 0.2]) { g.save(); g.translate(a + 12, b - 42); g.rotate(u); poly([[0, -3], [14, -8], [30, 2], [13, 3]], '#4f9a50', 2.5); g.restore(); } }); for (const [a, b] of [[40, 500], [252, 440], [292, 520], [86, 575]]) palm(a, b);
  const peak = (a, b, k) => put(b, () => { blob(a, b, 70 * k, 10 * k, '#0002'); poly([[a - 66 * k, b], [a - 10 * k, b - 100 * k], [a + 14 * k, b - 78 * k], [a + 64 * k, b]], '#7f9db8', 3.5); poly([[a - 10 * k, b - 100 * k], [a + 14 * k, b - 78 * k], [a + 64 * k, b], [a + 16 * k, b]], '#6684a2', 0); poly([[a - 33 * k, b - 60 * k], [a - 10 * k, b - 100 * k], [a + 14 * k, b - 78 * k], [a + 25 * k, b - 62 * k], [a + 6 * k, b - 68 * k], [a - 8 * k, b - 52 * k], [a - 18 * k, b - 66 * k]], '#fff', 2.5); }); peak(120, 118, 1); peak(208, 88, 0.72); peak(410, 130, 0.95); peak(478, 100, 0.65);
  for (const [a, b] of [[60, 200], [160, 212], [230, 232], [398, 222], [452, 188], [36, 110]]) put(b, () => { blob(a, b, 14, 5, '#0002'); for (const [y, w] of [[0, 17], [-14, 13], [-27, 9]]) poly([[a - w, b + y - 4], [a, b + y - 26], [a + w, b + y - 4]], '#4a7f7c', 2.5); poly([[a - 6, b - 44], [a, b - 53], [a + 6, b - 44]], '#fff', 0); });
  for (const [a, b, k] of [[396, 392, 1], [430, 424, 0.85], [560, 418, 1], [592, 372, 0.8], [402, 330, 0.8]]) put(b, () => { blob(a, b, 14 * k, 5 * k, '#0004'); g.beginPath(); g.moveTo(a - 11 * k, b); g.lineTo(a - 11 * k, b - 22 * k); g.arc(a, b - 22 * k, 11 * k, Math.PI, 0); g.lineTo(a + 11 * k, b); g.closePath(); g.fillStyle = '#a5b0aa'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); });
  put(300, () => { const a = 520, b = 296; blob(a, b, 40, 9, '#0004'); poly([[a - 20, b], [a - 20, b - 62], [a + 20, b - 62], [a + 20, b]], '#79867f', 3.5); poly([[a - 28, b - 60], [a, b - 100], [a + 28, b - 60]], '#3f4d5c', 3.5); poly([[a - 9, b - 30], [a - 7, b - 48], [a + 7, b - 48], [a + 9, b - 30]], '#e0b03c', 2.5); });
  for (const [a, b, k, col] of [[560, 520, 1.1, '#c8404c'], [600, 572, 0.8, '#3fb0a0'], [752, 545, 1.25, '#d08a34'], [800, 588, 0.8, '#c8404c'], [762, 440, 0.8, '#3fb0a0'], [606, 470, 0.62, '#d08a34']]) put(b, () => { blob(a, b, 22 * k, 6 * k, '#0004'); poly([[a - 7 * k, b], [a - 5 * k, b - 36 * k], [a + 5 * k, b - 36 * k], [a + 7 * k, b]], '#e6d6c0', 2.5); g.beginPath(); g.ellipse(a, b - 32 * k, 32 * k, 30 * k, 0, Math.PI, 0); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); blob(a - 12 * k, b - 44 * k, 6 * k, 5 * k, '#fff3dc'); blob(a + 10 * k, b - 47 * k, 5 * k, 4 * k, '#fff3dc'); });
  put(200, () => { const a = 906, b = 196; blob(a, b, 96, 14, '#0004'); poly([[a - 92, b], [a - 26, b - 118], [a + 26, b - 118], [a + 92, b]], '#5a3a40', 3.5); poly([[a + 26, b - 118], [a + 92, b], [a + 20, b], [a + 6, b - 60]], '#432a32', 0); poly([[a - 26, b - 118], [a + 26, b - 118], [a + 16, b - 92], [a + 22, b - 58], [a + 4, b - 74], [a - 4, b - 34], [a - 14, b - 84]], '#ff8a2a', 2.5); poly([[a - 14, b - 116], [a + 14, b - 116], [a + 6, b - 90], [a - 5, b - 86]], '#ffe08a', 0); for (const [x, y, z] of [[0, -138, 15], [16, -154, 19], [40, -166, 23]]) blob(a + x, b + y, z, z * 0.8, '#7a5a5cc0'); });
  for (const [a, b, z] of [[770, 356, 20], [942, 372, 26], [880, 422, 20], [966, 262, 18]]) put(b, () => { poly([[a - z, b], [a - z * 0.6, b - z * 1.3], [a + z * 0.2, b - z * 1.7], [a + z, b]], '#4c343c'); poly([[a - z * 0.3, b], [a, b - z * 0.8], [a + z * 0.25, b]], '#ff8a2a', 0); });
  for (const [a, b, k] of [[540, 66, 0.9], [716, 62, 1.05], [700, 148, 0.6], [512, 140, 0.5]]) put(b, () => { blob(a, b + 50 * k, 56 * k, 11 * k, '#ffffffb0'); blob(a + 26 * k, b + 44 * k, 30 * k, 11 * k, '#ffffffd0'); poly([[a - 50 * k, b], [a + 50 * k, b], [a + 24 * k, b + 24 * k], [a + 4 * k, b + 44 * k], [a - 26 * k, b + 22 * k]], '#94806c'); blob(a, b, 50 * k, 11 * k, '#7fba6a', 3); poly([[a - 6 * k, b], [a - 6 * k, b - 30 * k], [a + 6 * k, b - 30 * k], [a + 6 * k, b]], '#efe6d0', 2.5); poly([[a + 14 * k, b], [a + 14 * k, b - 18 * k], [a + 25 * k, b - 21 * k], [a + 25 * k, b]], '#efe6d0', 2.5); });
  for (let i = 0; i < 70; i++) { const a = r() * W, b = r() * H; if (clearOf(a, b, 74) && ((a > 300 && a < 400 && b > 260 && b < 560) || (a > 560 && a < 760 && b > 230 && b < 370))) put(b, () => { blob(a, b, 14, 5, '#0003'); poly([[a - 3, b], [a + 3, b], [a + 3, b - 12], [a - 3, b - 12]], '#7a5230', 2.5); blob(a, b - 22, 15, 14, '#4a8242', 3); blob(a - 4, b - 26, 6, 5, '#66a055'); }); }
  things.sort((a, b) => a[0] - b[0]).forEach(([, d]) => d());
}
let shownLand = -1;
function paintMap() {
  const ch = questOf(quest).ch, page = Math.min(1, ch); if (page !== shownLand) { shownLand = page; (page ? farLands : land)($('t-land')); }
  [...$('t-chapters').children].forEach((l, i) => l.firstChild.setAttribute('aria-pressed', i === ch)); $('t-lore').textContent = CHAPTERS[ch].text;
  $('t-nodes').replaceChildren(...QUESTS.filter((q) => Math.min(1, q.ch) === page).map((q) => {
    const open = isOpen(prof.cleared, q.id, false), won = prof.cleared.includes(q.id), all = prof.cleared.includes(keyOf(q.id, true)), b = btn(won ? '\u2713' : q.boss ? '\u265b' : q.id.split('-')[page ? 0 : 1], [open ? 'open' : '', won ? 'won' : '', all ? 'all' : '', q.boss ? 'boss' : ''].join(' '), () => { quest = q.id; hard = hard && isOpen(prof.cleared, q.id, true); paintMap(); });
    b.style.left = q.at[0] + '%'; b.style.top = q.at[1] + '%'; b.setAttribute('aria-pressed', q.id === quest); b.append(el('span', '', q.name)); b.setAttribute('aria-label', `${q.name}, level ${q.lv[0]}${open ? won ? ', cleared' : '' : ', locked'}`); return b;
  }));
  const q = questOf(quest), open = isOpen(prof.cleared, quest, hard), first = !prof.cleared.includes(keyOf(quest, hard)), lv = levelAt(heroOf(prof, cls).exp), p = prize(q, hard, lv, first);
  scene($('t-scene'), q.scene, 1.2); $('t-name').textContent = q.name; $('t-brief').replaceChildren(quote(false, q.brief));
  const tabs = [false, true].map((h) => { const b = btn(h ? 'Hard' : 'Normal', '', () => { hard = h; paintMap(); }); b.setAttribute('aria-pressed', h === hard); b.disabled = h && !isOpen(prof.cleared, quest, true); if (b.disabled) b.title = 'Clear it on Normal first'; b.append(el('small', '', `Level ${levelOf(q, h)}`)); return b; }); $('t-hard').replaceChildren(...tabs);
  $('t-pays').replaceChildren(el('b', 'exp', `${n(p.exp)} EXP`), el('b', 'coin', `${n(p.coins)} coins`), el('small', '', first ? 'First clear pays double' : 'Play again any time'));
  $('t-as').textContent = `Playing as ${CLASSES[cls].name}, level ${lv}`; const low = levelOf(q, hard) - lv;
  $('t-tip').textContent = !open ? 'Clear the quest before this one to open it.' : low > 3 ? `This is meant for level ${levelOf(q, hard)}. You will need better gear, more levels or some friends.` : '';
  $('t-solo').disabled = $('t-team').disabled = !open;
}

// ---------- the fighter page and shop ----------
const worn = () => heroOf(prof, cls).gear, shown = () => worn().map((g, k) => trying[k] ?? g);
function facts() {
  const h = heroOf(prof, cls), p = progress(h.exp), free = points(p.lv) - h.perks.reduce((a, b) => a + b, 0), pct = p.need ? p.have / p.need * 100 : 100;
  $('g-name').textContent = CLASSES[cls].name; $('g-lv').textContent = `Level ${p.lv}`; $('g-exp').firstChild.style.width = pct + '%'; $('g-exp').lastChild.textContent = p.need ? `${n(p.have)} / ${n(p.need)} EXP` : 'Top level';
  const next = p.lv < 5 ? 5 : (Math.floor(p.lv / 10) + 1) * 10; $('g-free').textContent = free ? `${free} to spend` : next <= 100 ? `Next point at level ${next}` : '';
  $('g-perks').replaceChildren(...PERKS.map(([name, what], i) => {
    const set = (d) => { const perks = [...h.perks]; perks[i] += d; act('perks', { cls, perks }); }, less = btn('\u2212', '', () => set(-1)), more = btn('+', '', () => set(1)); less.disabled = !h.perks[i]; more.disabled = free < 1 || h.perks[i] >= RANKS; less.setAttribute('aria-label', `Less ${name}`); more.setAttribute('aria-label', `More ${name}`);
    return el('li', h.perks[i] ? 'on' : '', el('div', '', el('b', '', name), el('small', '', what)), less, el('span', '', `${h.perks[i]}/${RANKS}`), more);
  }));
  paintDeal();
}
function paintDeal() { // the bar under the fighter: what the chosen item is and what you can do with it
  const it = ITEMS[slot], box = $('g-deal'), lv = levelAt(heroOf(prof, cls).exp);
  if (!it) { const t = trying.filter((v) => v !== undefined).length; box.replaceChildren(el('p', '', t ? `Trying on the ${setName(cls, ITEMS[trying.find((v) => v !== undefined)].set)} set.` : 'Pick anything in the shop to try it on.'), ...(t ? [btn('Take it all off', '', () => { trying = []; paintGear(); })] : [])); return; }
  const own = prof.items.includes(it.id), on = worn()[it.slot] === it.id, short = it.price - prof.coins, kids = [el('p', '', el('b', '', it.name), `${it.text}. `, el('em', '', it.gives))];
  if (on) kids.push(btn('Take off', '', () => act('equip', { cls, slot: it.slot, item: -1 })));
  else if (own) { const b = btn(lv < it.lv ? `${CLASSES[cls].name} needs level ${it.lv}` : 'Put on', 'gold', () => act('equip', { cls, slot: it.slot, item: it.id })); b.disabled = lv < it.lv; kids.push(b); }
  else { const b = btn(short > 0 ? `${n(short)} more coins needed` : `Buy for ${n(it.price)} coins`, 'gold', async () => { if (await act('buy', { item: it.id }) && lv >= it.lv) act('equip', { cls, slot: it.slot, item: it.id }); }); b.disabled = short > 0; kids.push(b); if (lv < it.lv) kids.push(el('small', '', `${CLASSES[cls].name} can wear it from level ${it.lv}.`)); }
  box.replaceChildren(...kids);
}
let drawn = -1;
function paintGear() {
  facts(); const c0 = drawn; drawn = cls;
  [...$('g-who').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === cls); b.lastChild.textContent = levelAt(heroOf(prof, i).exp); b.title = `${CLASSES[i].name}, level ${levelAt(heroOf(prof, i).exp)}`; });
  const lv = levelAt(heroOf(prof, cls).exp);
  if (!$('g-shop').children.length) $('g-shop').append(...SETS.map((s, t) => el('section', '', el('header', '', el('h3', ''), el('small', ''), btn('Try the set', 'plain', () => { slot = null; trying = gearOf(cls, t); paintGear(); })), el('div', 'shelf', ...SLOTS.map((_, k) => { const it = ITEMS[t * 4 + k], b = btn('', '', () => { const it = ITEMS[cls * PER + t * 4 + k]; slot = it.id; trying = []; trying[it.slot] = it.id; paintGear(); }); b.append(canvas(264, 152), el('b', ''), el('small', '', it.gives), el('span', '')); return b; })))));
  [...$('g-shop').children].forEach((sec, t) => {
    const s = SETS[t]; sec.querySelector('h3').textContent = setName(cls, t); sec.querySelector('header small').textContent = `Level ${s.lv}`; sec.classList.toggle('far', lv < s.lv);
    sec.querySelectorAll('.shelf button').forEach((b, k) => {
      const it = ITEMS[cls * PER + t * 4 + k], own = prof.items.includes(it.id), on = worn()[k] === it.id; b.setAttribute('aria-pressed', slot === it.id); b.className = on ? 'on' : own ? 'own' : ''; b.lastChild.textContent = on ? 'Wearing' : own ? 'Owned' : n(it.price); b.lastChild.className = own ? '' : 'coin'; b.children[1].textContent = it.label;
      if (c0 !== cls) portrait(b.firstChild, cls, 1, ['body', 'chest', 'hat', 'pack'][k], [-1, -1, -1, -1].map((v, j) => (j === k ? it.id : v)), 1, true);
    });
  });
}
async function act(what, body) {
  if (busy) return false; if (!saved()) { say(x.lobby() ? 'Sign in before joining a lobby to use the shop and perks.' : 'Sign in to use the shop and perks. It is free.', !x.lobby()); return false; }
  busy = true; let ok = false; try { prof = (await api(what, body)).story; ok = true; say(''); if (inLobby()) x.send({ t: 'fresh' }); if (what !== 'perks') x.chime(what === 'buy' ? 660 : 520, what === 'buy' ? 990 : 700); } catch (e) { say(e.message); }
  busy = false; if (ok && what === 'equip') trying = []; paint(); return ok;
}
function say(text, link) { $('t-say').replaceChildren(text, ...(link ? [' ', btn('Sign in or join', 'plain', () => signIn(() => openTale(part)))] : [])); }

// ---------- both pages ----------
function paint() {
  $('t-coins').textContent = `${n(prof.coins)} coins`; for (const b of $('t-tabs').children) b.setAttribute('aria-pressed', b.dataset.part === part); $('t-map').hidden = part !== 'map'; $('t-gear').hidden = part !== 'gear'; $('t-tabs').hidden = inLobby();
  $('t-close').textContent = inLobby() ? 'Back to lobby' : 'Back to town'; if (part === 'map') paintMap(); else paintGear();
}
export async function openTale(p = 'map') {
  part = p; slot = null; trying = []; const l = x.lobby(); if (l?.story) { prof = l.story.prof; cls = l.members[l.you].cls; }
  x.show('tale'); say(''); paint(); if (l?.story) { if (!saved()) say('You are playing as a guest: levels and coins last until you leave this lobby.'); return; }
  try { const o = await api('story'); prof = o.story ?? blank(); if (!o.story) say('You can play as a guest, but nothing is kept.', true); } catch { prof = blank(); say('You can play, but saving is not available right now.'); }
  const open = QUESTS.filter((q) => isOpen(prof.cleared, q.id, false)); if (part === 'map' && !isOpen(prof.cleared, quest, hard) || !prof.cleared.includes(open.at(-1).id)) { quest = open.at(-1).id; hard = false; } if (!$('tale').hidden) paint();
}
// What the town needs to know about whoever is playing.
export const hero = () => { const h = heroOf(prof, cls), p = progress(h.exp); return { cls, gear: h.gear, lv: p.lv, pct: p.need ? p.have / p.need * 100 : 100, coins: prof.coins, cleared: prof.cleared }; };
export async function fetchHero() { try { prof = (await api('story')).story ?? blank(); } catch { prof = blank(); } }
const go = (now) => { x.save('cls', cls); x.connect({ t: 'create', quest, hard, cls, now }); };
export function setupTale(tools) {
  x = tools; cls = +x.load('cls', 0); if (!CLASSES[cls]) cls = 0; scene($('tale-pic'), 'tale', 1.2);
  $('tale-open').onclick = () => x.town(); for (const b of $('t-tabs').children) b.onclick = () => { part = b.dataset.part; paint(); };
  $('t-close').onclick = () => { if (x.lobby()) x.show('lobby'); else x.town(); }; $('t-solo').onclick = () => go(true); $('t-team').onclick = () => go(false); $('t-swap').onclick = () => { part = 'gear'; paint(); };
  $('t-chapters').replaceChildren(...CHAPTERS.map((c, i) => { const b = btn('', '', () => { const l = QUESTS.filter((q) => q.ch === i); quest = (l.findLast((q) => isOpen(prof.cleared, q.id, false)) ?? l[0]).id; hard = hard && isOpen(prof.cleared, quest, true); paintMap(); }); b.append(el('b', '', c.name), el('small', '', c.land)); return el('li', '', b); }));
  $('g-who').append(...CLASSES.map((c, i) => { const v = canvas(80, 72), b = btn('', '', () => { cls = i; x.save('cls', i); trying = []; slot = null; paintGear(); }); portrait(v, i, 1, 'face', undefined, 1, true); b.append(v, el('i', '')); b.setAttribute('aria-label', c.name); return b; }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('tale').hidden) $('t-close').click(); });
  $('questbox').append(el('div', '', ...QUESTS.map((q) => { const c = canvas(240, 120), b = btn('', '', () => x.send({ t: 'quest', id: q.id, hard: false })); scene(c, q.scene, 1.2); b.append(c, el('b', '', q.name), el('small', '')); return b; })), el('div', '', btn('Normal', '', () => x.send({ t: 'quest', id: x.lobby().story.id, hard: false })), btn('Hard, 3 times the coins', '', () => x.send({ t: 'quest', id: x.lobby().story.id, hard: true })))); $('togear').onclick = () => openTale('gear');
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function animate(now) { if (!$('tale').hidden && part === 'gear') portrait($('g-hero'), cls, 1, 'body', shown(), calm ? 1 : now / 1000, true); }

// ---------- in the lobby ----------
export function lobbyTale(l, host) {
  const st = l.story; $('lobby').classList.toggle('saga', !!st); $('questbox').hidden = $('togear').hidden = !st; [...$('classes').children].forEach((b, i) => { if (st) b.dataset.lv = levelAt(heroOf(st.prof, i).exp); else delete b.dataset.lv; }); if (!st) return;
  prof = st.prof; const q = questOf(st.id), [tiles, how] = $('questbox').children;
  QUESTS.forEach((o, i) => { const b = tiles.children[i], open = isOpen(st.open, o.id, false); b.setAttribute('aria-pressed', o.id === st.id); b.disabled = !host || !open; b.lastChild.textContent = !open ? 'Locked' : `Level ${o.lv[0]}${st.open.includes(o.id) ? ' \u2713' : ''}`; });
  [...how.children].forEach((b, i) => { b.setAttribute('aria-pressed', !!i === st.hard); b.disabled = !host || !isOpen(st.open, st.id, !!i); b.title = i && !st.open.includes(st.id) ? 'Clear it on Normal first' : ''; });
  $('modename').textContent = q.name; $('modetag').textContent = `${st.hard ? 'Hard, l' : 'L'}evel ${levelOf(q, st.hard)}`; $('modetext').replaceChildren(el('b', '', q.brief[0] + ': '), q.brief[1]); $('ltitle').textContent = 'Story mode, lobby code'; if ($('start').textContent === 'Start the fight') $('start').textContent = 'Start the quest';
  if (!$('tale').hidden) paint();
}

// ---------- after a quest ----------
export const setPrize = (p) => { last = p; if (!$('report').hidden && $('report').dataset.mode === 'story') paintPrize(); };
export const clearPrize = () => { last = null; };
export function paintPrize() {
  const box = $('r-prize'), p = last; box.hidden = !p; if (!p) return;
  const q = questOf(p.id), a = progress(p.from), b = progress(p.to), face = canvas(220, 170), up = b.lv - a.lv, next = QUESTS[QUESTS.indexOf(q) + 1], l = x.lobby(), host = l?.story && l.you === 0, pts = points(b.lv) - points(a.lv);
  portrait(face, p.cls, 1, 'body', heroOf(l?.story?.prof ?? prof, p.cls).gear, 1, true); const fill = el('i', ''), bar = el('div', 'expbar', fill, el('span', '', b.need ? `${n(b.have)} / ${n(b.need)} EXP` : 'Top level')); fill.style.width = (up ? 0 : a.need ? a.have / a.need * 100 : 100) + '%'; requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = (b.need ? b.have / b.need * 100 : 100) + '%'; }));
  box.replaceChildren(face, el('div', 'gain', el('h3', '', `${CLASSES[p.cls].name}, level ${b.lv}`, ...(up ? [el('mark', '', up > 1 ? `Up ${up} levels!` : 'Level up!')] : [])), bar, el('p', '', el('b', 'exp', `+${n(p.exp)} EXP`), el('b', 'coin', `+${n(p.coins)} coins`), el('small', '', [p.hunt?.exp && `And ${n(p.hunt.exp)} EXP and ${n(p.hunt.coins)} coins from monsters.`, p.won && p.first && 'First clear, double rewards.', pts > 0 && 'You have a new perk point!', !p.saved && 'Guests keep this only until they leave the lobby.'].filter(Boolean).join(' ')))), el('p', 'after', p.won ? q.after : 'You still learned something. Buy some gear, bring a friend, or try again.'));
  const more = []; if (host) { if (p.won && next && !p.hard) more.push(btn(`Next: ${next.name}`, 'gold', () => { x.send({ t: 'quest', id: next.id, hard: false }); x.show('lobby'); })); else if (!p.won) more.push(btn('Try again', 'gold', () => { x.show('lobby'); x.send({ t: 'start' }); })); } if (l?.story) more.push(btn('Fighter and shop', '', () => openTale('gear'))); box.append(el('div', 'next', ...more)); if (up) x.chime(523, 659, 784, 1047);
}
export const placeName = (map) => MAPS[map].name;
