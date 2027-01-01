// A little painted scene for each game mode, drawn with the game's own characters. Design size 360 x 150.
import { drawHero, flame, style } from './heroes.js';
import { gearOf } from './story.js';
import { settle } from './heromoves.js';
import { drawBeast, drawCrystal, drawAltar, drawOrb } from './beasts.js';
import { drawMob, portrait } from './painted.js';
const INK = '#1d2a2b', TAU = Math.PI * 2;
let g, t, saga = false; // saga: a story picture, with the story's monsters
let cast = null, mote = ''; // while the start screen asks for a scene in layers, fighters are noted here instead of painted
const pose = (cls, k, a, more) => { g.scale(k, k); drawHero(g, { cls, in: { a }, vx: 0, vy: 0, swing: 0, guard: 0, combo: 0, cd: [0, 0, 0, 0, 0], stun: 0, ...more }, t + cls); };
const hero = (cls, x, y, k, a = 0.1, more = {}) => { if (cast) { cast.push({ x, y, k, draw: (q) => { g = q; g.lineJoin = g.lineCap = 'round'; pose(cls, k, a, more); } }); return; } g.save(); g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y + 1, 20 * k, 7 * k, 0, 0, TAU); g.fill(); g.translate(x, y); if (style.tall && !more.gear) k *= 0.86; pose(cls, k, a, more); g.restore(); };
const beast = (k, x, y, s, left, more = {}) => { g.save(); g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y + 1, 18 * s, 6 * s, 0, 0, TAU); g.fill(); g.translate(x, y); g.scale(s, s); (saga ? drawMob : drawBeast)(g, { k, id: x, a: left ? Math.PI : 0, hp: 1, max: 1, sw: 0, busy: 0, dash: 0, ...more }, t); g.restore(); };
const glow = (x, y, r, c) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); };
const blob = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
function back(top, low, hills, ground) {
  const d = g.createLinearGradient(0, 0, 0, 110); d.addColorStop(0, top); d.addColorStop(1, low); g.fillStyle = d; g.fillRect(-100, -500, 560, 650);
  for (const [x, a, b] of [[30, 90, 42], [150, 110, 30], [285, 120, 48]]) blob(x, 108, a, b, hills); g.fillStyle = ground; g.fillRect(-100, 100, 560, 50); for (let i = 0; i < 9; i++) blob((i * 83) % 360, 112 + (i * 17) % 36, 34, 4, '#0000001c');
}
const views = {}; // a piece of the real land, baked by tools/quest-pictures.mjs. Plain hills until it has loaded
function painted(n, ...colors) { const v = views[n]; if (v?.naturalWidth) g.drawImage(v, 0, 0, 360, 150); else back(...colors); }
const star = (x, y, r, c, n = 8) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i / n * Math.PI + 0.2, k = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); };
const motes = (n, c, rise) => { if (cast) { mote = c; return; } for (let i = 0; i < n; i++) { const u = (t * 0.12 * (1 + i % 3) + i * 0.37) % 1; g.globalAlpha = Math.sin(u * Math.PI); blob((i * 67 + Math.sin(t + i) * 8) % 360, rise ? 140 - u * 130 : 10 + (i * 41) % 90, 1.6 + i % 2, 1.6 + i % 2, c); } g.globalAlpha = 1; };

const SCENES = {
  any() { // a slice of every mode, for "surprise me"
    const c = ['#8a3d48', '#2b6485', '#6fae7a', '#4b3179', '#8f3325', '#b98a45']; for (let i = -4; i < 8; i++) { g.fillStyle = c[(i + 6) % 6]; g.beginPath(); g.moveTo(i * 64 - 30, 150); g.lineTo(i * 64 + 126, -500); g.lineTo(i * 64 + 200, -500); g.lineTo(i * 64 + 44, 150); g.fill(); }
    hero(1, 180, 140, 1.5, 0.1); hero(7, 80, 142, 1.3, 0.1); hero(4, 282, 142, 1.3, Math.PI - 0.1);
  },
  gang() {
    back('#4f93ad', '#f3dba4', '#7fae7d', '#5c9460'); glow(180, 60, 150, '#fff3c480'); motes(8, '#fff', true);
    hero(12, 78, 130, 1.05, 0.1); hero(8, 284, 130, 1.05, Math.PI - 0.1); hero(10, 128, 138, 1.2, 0.1); hero(4, 236, 138, 1.2, Math.PI - 0.1); hero(6, 182, 145, 1.35, 0.4);
  },
  ffa() {
    back('#3b2238', '#d9694a', '#6e3345', '#5a7a54'); glow(180, 70, 150, '#ffd98a90'); motes(12, '#ffe2a0', true);
    hero(5, 40, 122, 0.95, -0.15); hero(4, 322, 122, 0.95, Math.PI + 0.1); const hit = Math.max(0, Math.sin(t * 3)); star(181, 76, 21 + hit * 6, '#ffd35c'); star(181, 76, 11 + hit * 3, '#fff6d8');
    hero(1, 118, 140, 1.22, -0.25, { swing: 0.06 }); hero(17, 246, 141, 0.92, Math.PI + 0.25, { swing: 0.1 });
  },
  crystal() {
    back('#142a4a', '#3d86a8', '#1f4a63', '#4c6f63'); glow(180, 70, 130, '#7fe0ffb0'); motes(14, '#c9f6ff', true);
    beast('ogre', 330, 118, 0.72, true); beast('goblin', 24, 122, 0.95, false); beast('archer', 66, 112, 0.78, false); g.save(); g.translate(180, 134); g.scale(0.86, 0.86); drawCrystal(g, { x: 0, y: 24, hp: 1, max: 1, hurt: 9 }, t); g.restore();
    beast('goblin', 292, 142, 1, true); beast('sapper', 30, 146, 0.9, false); hero(6, 118, 143, 1.1, Math.PI - 0.1); hero(3, 240, 143, 1.1, 0.1);
  },
  hill() {
    back('#58a5c9', '#d8efc9', '#6fae7a', '#5c9460'); blob(180, 134, 150, 34, '#4c8254'); blob(180, 122, 104, 24, '#6fae66'); const k = 1 + Math.sin(t * 3) * 0.03;
    glow(180, 105, 110, '#ffe27ab0'); g.beginPath(); g.ellipse(180, 120, 82 * k, 19 * k, 0, 0, TAU); g.fillStyle = '#ffe27a70'; g.fill(); g.strokeStyle = '#ffe27a'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    hero(16, 180, 122, 1.08, 0.25); g.save(); g.translate(180, 20 + Math.sin(t * 2) * 2.5); g.beginPath(); for (const [x, y] of [[-16, 9], [-19, -8], [-9, 0], [0, -13], [9, 0], [19, -8], [16, 9]]) g.lineTo(x, y); g.closePath(); g.fillStyle = '#ffd35c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); for (const x of [-9, 0, 9]) blob(x, 4, 2.2, 2.2, '#e5484d'); g.restore();
    hero(0, 50, 143, 1.05, -0.25); hero(14, 312, 143, 1.05, Math.PI + 0.25);
  },
  souls() {
    back('#1c1236', '#5b3d86', '#35245c', '#40365f'); blob(296, 32, 19, 19, '#f3ecff'); blob(288, 28, 17, 17, '#3a2762'); glow(110, 96, 110, '#b79cffb0'); motes(16, '#e4d8ff', true);
    g.save(); g.translate(104, 116); g.scale(0.78, 0.5); drawAltar(g, { x: 0, y: 0, r: 85 }, t); g.restore(); for (let i = 0; i < 6; i++) { const a = t * 0.9 + i * 1.05; g.save(); g.translate(104 + Math.cos(a) * 60, 88 + Math.sin(a) * 20); g.scale(0.85, 0.85); drawOrb(g, { x: 0, y: 14, id: i }, t); g.restore(); }
    hero(2, 206, 142, 1.18, Math.PI + 0.1); for (const [i, x, y] of [[7, 234, 98], [8, 250, 116], [9, 238, 132]]) drawOrb(g, { x, y, id: i }, t); hero(11, 314, 143, 1.12, Math.PI - 0.05, { swing: 0.1 });
  },
  boss() {
    back('#2a0f16', '#b8412a', '#4d1a20', '#54403c'); glow(270, 60, 140, '#ff9a3c90'); motes(16, '#ffb35c', true); beast('dragon', 262, 138, 0.8, true, { busy: 1 });
    g.save(); g.globalAlpha = 0.95; for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i / 9) % 1; flame(g, 176 - u * 60, 66 + u * 36 + Math.sin(i * 9) * 9 * u, 5 + u * 9, t + i); } g.restore();
    hero(6, 92, 143, 1.12, -0.3, { guard: 0.4 }); g.beginPath(); g.arc(98, 112, 37, -1.5, 1); g.strokeStyle = '#ffe27a'; g.lineWidth = 5; g.stroke(); hero(9, 32, 142, 0.98, -0.2); hero(5, 140, 147, 0.7, -0.4);
  },
  tale() {
    back('#274a63', '#f0b56a', '#4d7a5c', '#5c9460'); glow(270, 110, 90, '#ffd98a90'); motes(12, '#fff0b8', true); // seen as a wide strip: only the bottom third shows
    beast('king', 308, 147, 0.29, true); for (const [k, x, y] of [['goblin', 282, 145], ['wolf', 334, 146], ['goblin', 270, 148], ['shaman', 350, 143]]) beast(k, x, y, 0.36, true);
    hero(1, 232, 147, 0.25, 0.05, { gear: gearOf(1, 3) }); hero(4, 202, 147, 0.25, 0.05, { gear: gearOf(4, 4) }); hero(6, 168, 147, 0.25, 0.05, { gear: gearOf(6, 5) });
  },
  road() { back('#6db4d6', '#f7e6b0', '#7fb27a', '#69a05c'); g.beginPath(); g.moveTo(120, 100); g.lineTo(200, 100); g.lineTo(300, 150); g.lineTo(40, 150); g.fillStyle = '#d8b878'; g.fill(); motes(6, '#fff', true); hero(10, 70, 142, 1.2); beast('goblin', 230, 126, 0.95, true); beast('goblin', 290, 142, 1.15, true); beast('archer', 326, 122, 0.85, true); },
  farm() { back('#28324f', '#8f6f8f', '#6f5330', '#b98f42'); blob(300, 30, 16, 16, '#fff3d0'); g.fillStyle = '#7a3a2c'; g.fillRect(38, 66, 74, 44); g.beginPath(); g.moveTo(28, 68); g.lineTo(75, 34); g.lineTo(122, 68); g.fillStyle = '#4a2a28'; g.fill(); glow(75, 90, 34, '#ffd35cc0'); motes(10, '#ffe27a', true); hero(5, 118, 143, 1.2); beast('wolf', 226, 126, 0.95, true); beast('wolf', 280, 146, 1.25, true); beast('wolf', 334, 124, 0.85, true); },
  camp() { back('#7a3d2a', '#f0a052', '#83422c', '#a4573a'); for (const [x, k] of [[60, 1], [318, 0.9], [118, 0.7]]) { g.beginPath(); g.moveTo(x - 38 * k, 112); g.lineTo(x, 112 - 60 * k); g.lineTo(x + 38 * k, 112); g.fillStyle = '#6b4024'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } flame(g, 180, 122, 13, t); glow(180, 110, 90, '#ffb35ca0'); beast('ogre', 268, 142, 0.95, true); beast('sapper', 122, 142, 1.15, false); beast('sapper', 208, 146, 1.05, true); beast('goblin', 60, 144, 1, false); },
  woods() { back('#10231f', '#2f5a48', '#173a30', '#2c4f3c'); for (let i = 0; i < 9; i++) { const x = i * 45 + 4; g.beginPath(); g.moveTo(x - 24, 112); g.lineTo(x, 14 + (i * 37) % 34); g.lineTo(x + 24, 112); g.fillStyle = i % 2 ? '#1b4034' : '#15342b'; g.fill(); } glow(190, 90, 120, '#ff7ad970'); motes(16, '#ff9be4', true); beast('shaman', 190, 138, 1.25, false, { sw: 0.3 }); beast('goblin', 116, 145, 1, false); beast('goblin', 268, 145, 1, true); beast('shaman', 320, 124, 0.85, true); },
  king() { back('#2a1020', '#a83a2a', '#35323f', '#4c4a55'); for (const x of [40, 320]) { g.fillStyle = '#4a3a40'; g.fillRect(x - 16, 20, 32, 92); flame(g, x, 22, 11, t + x); glow(x, 14, 50, '#ffb35c90'); } glow(180, 60, 120, '#ffd35c70'); motes(12, '#ffb35c', true); beast('king', 180, 146, 0.92, false); beast('goblin', 84, 145, 1, false); beast('goblin', 284, 145, 1, true); },
  morrakh() { back('#1a0d18', '#a03c22', '#2c1a24', '#4a2e30'); for (const x of [60, 196]) { g.fillStyle = '#ff9a2a'; g.fillRect(x - 5, 0, 10, 106); g.fillStyle = '#ffe08a'; g.fillRect(x - 2, 0, 4, 106); glow(x, 90, 60, '#ff8a2a90'); } motes(18, '#ffb35c', true); g.save(); g.translate(-62, -22); g.scale(0.33, 0.27 + 0.06); portrait(g, t); g.restore(); hero(6, 74, 144, 0.62, 0.1, { gear: gearOf(6, 5) }); hero(4, 40, 147, 0.62, 0.1, { gear: gearOf(4, 5) }); },
  sands() { painted('sands', '#3f86b8', '#ffdf9c', '#dba65a', '#e8c078'); motes(8, '#fff3c0', true); hero(8, 78, 143, 1.2); beast('jackal', 196, 128, 0.62, true); beast('scarab', 280, 146, 0.95, true); },
  frost() { painted('frost', '#23406f', '#bfe2f2', '#7fa6c8', '#dcebf5'); motes(22, '#ffffff'); hero(5, 70, 143, 1.2); beast('shard', 178, 130, 0.66, true); beast('yeti', 284, 147, 0.7, true); },
  crypt() { painted('crypt', '#121a30', '#4a6a72', '#22303a', '#3a4a44'); motes(12, '#9af0cc', true); hero(10, 80, 143, 1.2); beast('ghost', 208, 134, 0.8, true); beast('knight', 294, 146, 0.92, true); },
  spore() { painted('spore', '#1c1440', '#6a4aa0', '#2f2a5c', '#3d5a5c'); motes(16, '#ffe89a', true); hero(8, 84, 143, 1.2); beast('shaman', 184, 128, 0.72, true); beast('myco', 272, 146, 0.98, true); },
  skies() { painted('skies', '#2f6cc0', '#e6f2f8', '#a9d2ee', '#dcecf6'); motes(10, '#fff', true); hero(5, 72, 143, 1.2); beast('shard', 176, 128, 0.6, true); beast('warden', 278, 146, 0.82, true); },
  ember() { painted('ember', '#1c0c1c', '#c8482a', '#3a1c26', '#4a3034'); motes(18, '#ffb35c', true); hero(10, 74, 143, 1.2); beast('sapper', 180, 128, 0.75, true); beast('magma', 270, 145, 0.88, true); },
  giant() {
    back('#1f4350', '#e0a24a', '#456a5c', '#66804f'); glow(180, 60, 140, '#fff0b080'); motes(8, '#fff3c4', true); hero(6, 176, 143, 2.05, 0.45 + Math.sin(t * 2) * 0.1);
    hero(8, 36, 142, 0.78, -0.35); hero(12, 82, 147, 0.7, -0.45); hero(10, 330, 142, 0.78, Math.PI + 0.35); hero(15, 290, 147, 0.7, Math.PI + 0.45);
  },
};
const VIEWS = ['sands', 'frost', 'crypt', 'spore', 'skies', 'ember'];
export function scene(c, mode, time) {
  c.dataset.scene = mode; if (VIEWS.includes(mode) && !views[mode]?.naturalWidth) { const v = (views[mode] ??= Object.assign(new Image(), { src: `quest-${mode}.jpg` })); v.addEventListener('load', () => { if (c.dataset.scene === mode) scene(c, mode, time); }, { once: true }); }
  settle(c, () => paintScene(c, mode, time));
}
// The same scene in layers: everything but the fighters goes on the canvas, with more sky above and more land (side) left and right, and the fighters come back as a list to paint one by one.
export function layers(c, mode, time, sky, side) {
  g = c.getContext('2d'); t = time; const k = c.width / (360 + side * 2); g.setTransform(k, 0, 0, k, side * k, sky * k); g.lineJoin = g.lineCap = 'round'; cast = []; mote = '';
  try { SCENES[mode](); return { cast, mote }; } finally { cast = null; }
}
function paintScene(c, mode, time) {
  g = c.getContext('2d'); t = time; g.setTransform(1, 0, 0, 1, 0, 0); const k = Math.max(c.width / 360, c.height / 150); g.translate((c.width - 360 * k) / 2, c.height - 150 * k); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; const was = style.tall; style.tall = ['tale', 'road', 'farm', 'morrakh', 'sands', 'frost', 'crypt', 'spore', 'skies', 'ember'].includes(mode); saga = ['tale', 'road', 'farm', 'camp', 'woods', 'king', 'morrakh', 'sands', 'frost', 'crypt', 'spore', 'skies', 'ember'].includes(mode); SCENES[mode](); style.tall = was;
}
