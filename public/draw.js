import { CLASSES, PREVIEW, HEAL_WAIT, target } from './sim.js';
import { drawHero, flame as fire } from './heroes.js';
import { drawTurret, drawBeast, drawCrystal, drawAltar, drawOrb } from './beasts.js';
import { drawMob, drawMorrakh, drawLane, lanesOn, ready, drawSummon, drawShot, drawThing, drawFire, flies, summonTall, zoneArt, fxArt, fxFloor, rolling, shell, daze, warm, backdrop, air, prop } from './painted.js';
import { MODES, coop } from './modes.js';
import { SIZE, drawMark } from './brood.js';
import { MINI } from './horde.js';
import { GATE, HOT } from './saga.js';
import { RAID, drawWarning } from './raid.js';
import { toonFloor, toonFx, toonZone, toonSky, toonShot, toonPose, toonAura, toonDash, toonFlames, toonShield, toonGuard, toonStars, toonSlow, toonRope, toonPool, lamps } from './toon.js';
import { strength, questOf, levelOf } from './story.js';
import { style } from './heroes.js';
import { settle, frameOf, topOf, bodyOf } from './heromoves.js';
import { depth, measure, FLAT, TOP, DEEP, BACK, VIEW, SIGHT } from './view.js';
import { MAPS, MAP, GRID, CELL, COLS, ROWS, W, H, HEALS, PORTALS, useMap, wall, tileAt, solid } from './map.js';
const INK = '#1d2a2b', TAU = Math.PI * 2;
export const TEAM = ['#4fb3e8', '#f0b23c', '#e5607a', '#8fd16a', '#c79bf0'];
const cv = document.getElementById('c');
let g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let shake = 0, bits = [], words = [], fx = [], banner = null, marks = {};
export const cam = { x: W / 2, y: H / 2, k: 1, follow: -1 }; // follow: who a spectator is watching

// Story mode is seen from the side: the floor is squashed and laid back into a painting (world.js), and whatever stands on it is drawn upright.
let side = false;
const flat = (a) => (side ? Math.atan2(Math.sin(a) * FLAT, Math.cos(a)) : a); // how a direction on the floor looks on screen
const upright = (x, y, k, fn, lift = 0) => { if (!side) { fn(); return; } g.save(); g.translate(x, y); g.scale(k, k / FLAT); g.translate(-x, -y - lift); fn(); g.restore(); };
const stand = (x, y) => { g.translate(x, y); if (side) g.scale(1, 1 / FLAT); };
export const toFloor = (x, y, lift = 0) => (side ? { x: (x - innerWidth / 2) / cam.k + cam.x, y: ((y - innerHeight / 2) / cam.k + cam.y + lift * 2.3 - BACK) / FLAT + TOP } : { x: (x - innerWidth / 2) / cam.k + cam.x, y: (y - innerHeight / 2) / cam.k + cam.y + lift });
export const kick = (v) => { if (!calm) shake = Math.max(shake, v); };
export const say = (text, x, y, color = '#fff', size = 22) => words.push({ text, x: x + (Math.random() - 0.5) * 24, y, color, size, t: 0 });
// Damage you deal. Blows on the same target close together add up in one number, so fast attacks stay readable; heavier ones are bigger and warmer.
const LIFT = { king: 150, ogre: 62, dragon: 120, bull: 95, queen: 60, frost: 110, siege: 120, lich: 60, yeti: 85, magma: 70, warden: 62, shard: 60, ghost: 45, myco: 45, jackal: 40, knight: 42 };
export function wound(e, n) {
  let q = words.find((o) => o.hit === e.id && e.id !== undefined && o.t < 0.16 && o.born < 0.45); const lane = words.filter((o) => o.hit !== undefined && o.hit === e.id).length % 3;
  if (q) { q.n += n; q.born += q.t; q.t = 0; } else words.push(q = { hit: e.id, n, born: 0, t: 0, x: (e.k === 'morrakh' ? 1330 : e.x) + [0, 34, -34][lane] + (Math.random() - 0.5) * 10, y: e.y, up: LIFT[e.k] ?? 18 });
  const w = Math.min(1, q.n / 70); q.size = 27 + 19 * Math.sqrt(w); q.color = q.n < 18 ? '#ffffff' : q.n < 40 ? '#ffe04a' : '#ff9a2e';
}
// What is left of a monster for a moment after it dies: it is thrown back, falls, and turns to dust.
let fallen = []; const downFor = (k) => (k === 'king' ? 2.3 : k === 'ogre' || k === 'yeti' || k === 'magma' || k === 'warden' ? 1.35 : 1.05);
export function fell(m) { if (fallen.length > 40) fallen.shift(); fallen.push({ m: { ...m, sw: 0, stun: 0, slow: 0, burn: 0, dizzy: 0, dash: 0, hop: 0, hp: m.max }, age: 0, life: downFor(m.k) }); }
// A beaten fighter is thrown away from whoever did it, hits the ground, lies there, and leaves as light in their own colour.
export function fellHero(f, i, by) {
  const a = by && by !== f ? Math.atan2(f.y - by.y, f.x - by.x) : Math.cos(f.in.a) < 0 ? 0 : Math.PI; let d = calm ? 0 : 74; while (d > 0 && solid(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d)) d -= 12; d = Math.max(0, d);
  fallen = fallen.filter((q) => q.i !== i); fallen.push({ i, m: { k: 'hero', x: f.x, y: f.y }, f: { ...f, in: { ...f.in, a: Math.cos(a) > 0 ? Math.PI : 0 }, vx: 0, vy: 0, swing: 0, stun: 0, veil: 0, dash: 0, air: 0, guard: 0, flame: 0, burn: 0, hurt: 9 }, dx: Math.cos(a) * d, dy: Math.sin(a) * d, turn: Math.cos(a) > 0 ? 1 : -1, age: 0, life: f.big ? 2.4 : 1.9 });
}
function hero(q, time) {
  const { f, i, turn } = q, t = q.age, fly = Math.min(1, t / 0.42), z = f.big ? 1.95 : 1.12, up = calm ? 0 : Math.sin(fly * Math.PI) * 38, hop = calm || fly < 1 ? 0 : Math.abs(Math.sin(Math.min(1, (t - 0.42) / 0.22) * Math.PI)) * 9, lie = calm ? 1 : fly * fly * (3 - 2 * fly), go = Math.max(0, (t - q.life + 0.75) / 0.75), x = q.dx * Math.min(1, fly * 1.05), y = q.dy * Math.min(1, fly * 1.05);
  g.translate(x, y); g.globalAlpha = 1 - go; g.beginPath(); g.ellipse(0, 2, (22 + 20 * lie) * z * 0.9, 12 * z, 0, 0, TAU); fill('#0003'); line(TEAM[i] + '90', 3);
  g.translate(-turn * 34 * z * lie, -up - hop - 9 * z * lie); g.rotate(turn * 1.5 * lie); g.scale(z, z); reddish(Math.max(0, 1 - t / 0.45), () => drawHero(g, f, 1)); g.globalAlpha = 1;
  if (!q.thud && fly >= 1) { q.thud = 1; sparks(f.x + x, f.y + y, f.big ? 30 : 12, '#a39a86', 170, 8, 20); if (f.big) kick(14); }
  if (go > 0 && go < 0.8 && Math.random() < 0.7) sparks(f.x + x + (Math.random() - 0.5) * 80 * z, f.y + y - 6, 1, Math.random() < 0.5 ? TEAM[i] : '#ffffff', 30, 6, 130);
}
let downAt = []; // when each friend in co-op went down, so that they topple before they lie waiting
function corpse(q, time, big) {
  const { m } = q, u = q.age / q.life, back = Math.cos(flat(m.a)) < 0 ? 1 : -1, beast = ['wolf', 'boar', 'toad', 'spider', 'slime', 'slimelet', 'whelp', 'bat', 'mole', 'scarab'].includes(m.k), drop = Math.min(1, Math.max(0, u - 0.06) / 0.34), f = calm ? 0 : drop * drop, half = { wolf: 34, ogre: 34, king: 34, yeti: 40, magma: 30, warden: 34, scarab: 40, shard: 26, myco: 34 }[m.k] ?? 17;
  const bump = drop >= 1 && !calm ? Math.abs(Math.sin(Math.min(1, (u - 0.4) / 0.16) * Math.PI)) * 0.1 : 0; // a small bounce as it lands
  g.save(); g.globalAlpha = Math.min(1, (1 - u) / 0.38); g.translate(back * (calm ? 0 : 30 * Math.sin(Math.min(1, u / 0.4) * Math.PI / 2)), 0); g.scale(big, big);
  if (beast) { g.translate(0, -Math.sin(drop * Math.PI) * 26 - half * 0.75); g.rotate(back * Math.PI * (f - bump * 0.6)); g.translate(0, half * 0.75); } else { g.translate(0, -half * 0.6 * f); g.rotate(back * (Math.PI / 2) * (f - bump)); }
  const red = Math.max(0, 1 - q.age / 0.4); const dead = { ...m, x: undefined, y: undefined, a: flat(m.a), red }; m.o >= 0 ? (side ? drawSummon(g, m, flat(m.a), 1) : m.k === 'turret' || m.k === 'mega' ? drawTurret(g, m, TEAM[m.o]) : skeleton(m, TEAM[m.o], 1)) : side ? drawMob(g, dead, 1) : reddish(red, () => drawBeast(g, { ...m, red }, 1)); g.restore(); g.globalAlpha = 1;
  if (!q.thud && u > 0.4) { q.thud = 1; sparks(m.x + back * 46 * big, m.y + 20, m.k === 'king' ? 40 : m.k === 'ogre' ? 18 : 8, '#a39a86', m.k === 'king' ? 260 : 120, 9, 30); if (m.k === 'king') kick(16); }
  if (u > 0.62 && Math.random() < 0.5) sparks(m.x + back * (20 + Math.random() * 60) * big, m.y + 14, 1, '#d8c9a8', 40, m.k === 'king' ? 13 : 8, 60);
}
// Paints something on a spare sheet and lays it down in red. The painted monsters keep red pictures of their own (mobmoves.js).
let sheet; const struck = new Map();
function reddish(v, fn) {
  if (v <= 0) { fn(); return; } sheet ??= document.createElement('canvas'); const m = g.getTransform(), s = Math.min(2, Math.hypot(m.a, m.b)), n = Math.ceil(520 * s); if (sheet.width !== n) sheet.width = sheet.height = n;
  const old = g, q = sheet.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, n, n); q.setTransform(s, 0, 0, s, n / 2, n * 0.72); g = q; try { fn(); } finally { g = old; }
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = Math.min(1, v * 1.5) * 0.75; q.fillStyle = '#ff1e14'; q.fillRect(0, 0, n, n); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; g.drawImage(sheet, -260, -520 * 0.72, 520, 520);
}
function sting(m, time) { let q = struck.get(m.id); if (!q || q.at > time || time - q.t > 0.5) { if (struck.size > 300) struck.clear(); struck.set(m.id, q = { hp: m.hp, at: -9 }); } if (m.hp < q.hp - 0.6) q.at = time; q.hp = m.hp; q.t = time; return Math.max(0, 1 - (time - q.at) / 0.26); }
export const announce = (text, secs = 1.3) => { banner = { text, t: 0, secs }; };
export const effect = (e) => fx.push({ ...e, age: 0 });
// A soft puff of smoke, or a spark with a bright heart, for story mode.
const dusty = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return c.length > 6 && Math.max(...v) - Math.min(...v) < 34 && Math.min(...v) < 225; }; // greys are dust, colours are light
const puffs = {}; function puff(color, smoke) {
  const k = color + !!smoke; if (puffs[k]) return puffs[k]; const c = puffs[k] = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), base = color.length < 7 ? '#' + color[1].repeat(2) + color[2].repeat(2) + color[3].repeat(2) : color.slice(0, 7), ball = (x, y, r, a, col) => { const d = q.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, col + a); d.addColorStop(1, col + '00'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); };
  if (smoke) for (const [x, y, r, a] of [[32, 34, 26, '80'], [22, 30, 16, '70'], [42, 28, 17, '70'], [34, 42, 16, '60'], [26, 22, 11, '90']]) ball(x, y, r, a, base); else { ball(32, 32, 30, 'c0', base); ball(32, 32, 15, 'ff', base); ball(32, 32, 9, 'ff', '#ffffff'); } return c;
}
export function sparks(x, y, n, color, v = 260, size = 5, up = 0) {
  if (bits.length > 700) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = v * (0.2 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - up, t: 0, l: 0.25 + Math.random() * 0.4, color, s: size * (0.5 + Math.random()) }); }
}
// Coins jump out of a beaten monster, bounce, and fly to you. `got` is called when the first one arrives.
let coins = [];
export function spill(x, y, n, rich, got) { for (let i = 0; i < n && coins.length < 60; i++) { const a = Math.random() * TAU, v = 50 + Math.random() * 90; coins.push({ x, y, z: 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 190 + Math.random() * 130, t: -0.12 * Math.random(), wait: 0.75 + i * 0.05, r: rich ? 8 : 6.5, spin: Math.random() * 6, got: i ? null : got }); } }
function purse(p, dt, time) {
  coins = coins.filter((c) => {
    c.t += dt;
    if (c.t < c.wait || !p) { c.vz -= 720 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.z < 0) { c.z = 0; c.vz *= -0.45; c.vx *= 0.5; c.vy *= 0.5; } if (c.t > 3) return false; }
    else { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), v = Math.min(d, (260 + (c.t - c.wait) * 1500) * dt); if (d < 24) { c.got?.(); return false; } c.x += dx / d * v; c.y += dy / d * v; c.z += (34 - c.z) * Math.min(1, dt * 8); }
    upright(c.x, c.y, 1, () => { const w = Math.abs(Math.cos(time * 7 + c.spin)) * 0.75 + 0.25; g.save(); g.translate(c.x, c.y - c.z - c.r); g.scale(w, 1); circle(0, 0, c.r); fill('#ffcf4a'); line('#7a4a10', 2.2); circle(0, 0, c.r * 0.5); fill('#fff0a8'); g.restore(); }); return true;
  });
}
export const resetDraw = () => { trail.clear(); coins = []; bits = []; words = []; fx = []; fallen = []; downAt = []; struck.clear(); banner = null; marks = {}; };

const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
const fill = (c) => { g.fillStyle = c; g.fill(); };
const line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
function path(pts, close = true) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); }
function text(t, x, y, size, color, weight = 800) {
  g.font = `${weight} ${size}px "Avenir Next","Trebuchet MS",sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = Math.max(3, size * 0.2); g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y);
}
// Soft light sprites, drawn once and reused.
// Whether something is anywhere near the picture. The map is about three screens, and what nobody sees is not worth drawing. Story mode looks after itself.
const inView = (x, y, more = 60, below = more) => side || x === undefined || Math.abs(x - cam.x) < innerWidth / 2 / cam.k + more && y - cam.y > -innerHeight / 2 / cam.k - more && y - cam.y < innerHeight / 2 / cam.k + below;
const dots = {}; // sparks and snow are stamped from one dot of each colour
const dot = (c) => (dots[c] ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 48; const q = v.getContext('2d'); q.fillStyle = c; q.beginPath(); q.arc(24, 24, 23, 0, TAU); q.fill(); return v; })());
const glows = {};
function glow(x, y, r, color, a = 1) {
  const s = (glows[color] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, color); d.addColorStop(1, color + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); return c; })());
  if (lamps.list) { lamps.list.push([true, s, Math.min(1, a), g.getTransform(), x - r, y - r, r * 2]); return; }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.restore();
}

// ---------- arenas, each painted once ----------
const MENU = Object.keys(MAPS)[Math.floor(Math.random() * Object.keys(MAPS).length)]; // behind the menus
// base and blots: the floor. pave: old paths. front, seam, top, lip: walls. air: what drifts through the sky.
const skin = () => MAP;
const LOOK = {
  meadow: { base: '#3d6354', blots: ['#38594c', '#436c5b'], pave: ['#7d8a7c', '#748174', '#869383'], crack: '#5c695f', ring: '#d9c98f', tuft: '#6f9b79', front: '#4b4a56', seam: '#3c3b47', top: '#8d8b94', lip: '#9d9ba3', sky: '#16211f' },
  ice: { base: '#7d9fb0', blots: ['#7394a6', '#8badbc', '#98b8c5'], pave: ['#93b2bf', '#8aa9b8', '#9dbac6'], crack: '#7190a1', ring: '#d8f3fb', tuft: '#c5dde6', front: '#4f7f9d', seam: '#3f6b88', top: '#9fd3e6', lip: '#c4ebf5', sky: '#16232e', air: '#ffffff' },
  volcano: { base: '#4a3a3c', blots: ['#423335', '#544244', '#5c4644'], pave: ['#6a5755', '#604e4d', '#74605c'], crack: '#3d2f31', ring: '#e08a4a', tuft: '#2f2527', front: '#2e2730', seam: '#1f1a22', top: '#5a4d57', lip: '#6b5c66', sky: '#1c1113', air: '#ff9a3c' },
  desert: { base: '#b08d5b', blots: ['#a68353', '#b99867', '#bf9f6d'], pave: ['#c4a878', '#ba9d6d', '#cdb285'], crack: '#94764a', ring: '#7a4b2c', tuft: '#8d8a4c', front: '#8a5f3a', seam: '#6f4a2c', top: '#d3a96c', lip: '#e2be86', sky: '#2b2016', air: '#f0d9a8' },
  grave: { base: '#3d4257', blots: ['#363b4f', '#454b62', '#3f4a58'], pave: ['#5f6478', '#575c70', '#696e82'], crack: '#444960', ring: '#8d7fc0', tuft: '#5f7a6e', front: '#33344a', seam: '#252638', top: '#6d7087', lip: '#7f8299', sky: '#12131f', air: '#b9f5dc' },
  grove: { base: '#35525a', blots: ['#2f4a52', '#3c5c62', '#40565f'], pave: ['#5c7a78', '#547170', '#668583'], crack: '#40595a', ring: '#f0a8d8', tuft: '#6fae93', front: '#4a3550', seam: '#382840', top: '#5e8f6a', lip: '#73a97c', sky: '#101d22', air: '#9ff5e0' },
};
// Cells of one kind, joined into a single smooth shape.
function pool(q, ch, layers) {
  for (const [grow, color] of layers) {
    q.fillStyle = color; q.beginPath(); const at = (c, r) => GRID[r]?.[c] === ch, s = CELL + grow * 2;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (at(c, r)) {
      const x = c * CELL - grow, y = r * CELL - grow; q.roundRect(x, y, s, s, 24); if (at(c + 1, r)) q.rect(x + 28, y, CELL, s); if (at(c, r + 1)) q.rect(x, y + 28, s, CELL);
      if (at(c + 1, r) && at(c, r + 1) && at(c + 1, r + 1)) q.rect(x + 28, y + 28, CELL, CELL);
    }
    q.fill();
  }
}
const SCATTER = { // small flat details on open floor
  ice(q, x, y, v) { q.strokeStyle = '#d8ecf3'; q.lineWidth = 2.5; q.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 1.047 + v, l = 6 + v * 5; q.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } q.stroke(); },
  volcano(q, x, y, v) { q.strokeStyle = v < 0.4 ? '#d9622b' : '#33282a'; q.lineWidth = 3; q.beginPath(); q.moveTo(x - 18, y + v * 8); q.lineTo(x - 5, y - 5); q.lineTo(x + 5, y + 4); q.lineTo(x + 18, y - 7 * v); q.stroke(); },
  desert(q, x, y, v) { if (v < 0.75) { q.strokeStyle = '#9b7a4c'; q.lineWidth = 3; q.beginPath(); for (const d of [0, 9]) { q.moveTo(x - 24, y + d); q.quadraticCurveTo(x - 10, y - 8 + d, x + 4, y + d); q.quadraticCurveTo(x + 14, y + 6 + d, x + 26, y + d); } q.stroke(); } else { q.strokeStyle = '#efe3c6'; q.lineWidth = 5; q.beginPath(); q.moveTo(x - 10, y - 4); q.lineTo(x + 10, y + 5); q.stroke(); q.fillStyle = '#efe3c6'; for (const [a, b] of [[-12, -7], [-13, -1], [11, 2], [10, 9]]) { q.beginPath(); q.arc(x + a, y + b, 4, 0, TAU); q.fill(); } } },
  grave(q, x, y, v) { q.fillStyle = v < 0.5 ? '#2d3146' : '#55506e'; q.beginPath(); q.ellipse(x, y, 17, 9, v * 3, 0, TAU); q.fill(); if (v > 0.8) { q.fillStyle = '#d8d4c4'; q.beginPath(); q.arc(x, y - 3, 7, 0, TAU); q.fill(); q.fillRect(x - 4, y, 8, 7); q.fillStyle = '#2d3146'; for (const d of [-3, 3]) { q.beginPath(); q.arc(x + d, y - 3, 1.9, 0, TAU); q.fill(); } } },
  grove(q, x, y, v) { const c = ['#e0708f', '#f0b35c', '#8fd0e8'][Math.floor(v * 3)]; for (const [a, b, z] of [[0, 0, 7], [11, 5, 5]]) { q.fillStyle = '#e8dcc4'; q.fillRect(x + a - 1.5, y + b, 3, z); q.fillStyle = c; q.beginPath(); q.ellipse(x + a, y + b, z, z * 0.7, 0, Math.PI, 0); q.fill(); } },
};
const grounds = {};
function ground() {
  if (grounds[MAP]) return grounds[MAP];
  const cv2 = (grounds[MAP] = document.createElement('canvas')); cv2.width = W; cv2.height = H;
  const q = cv2.getContext('2d'), L = LOOK[skin()]; let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, free = (x, y) => '.H'.includes(tileAt(x, y));
  q.fillStyle = L.base; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { q.fillStyle = L.blots[Math.floor(rnd() * L.blots.length)]; q.beginPath(); q.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 90, 16 + rnd() * 40, 0, 0, TAU); q.fill(); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const d = Math.hypot(c - COLS / 2 + 0.5, (r - ROWS / 2 + 0.5) * 1.25), paved = skin() === 'ice' ? false : d < (skin() === 'meadow' ? 6.5 : 4.6) || (Math.abs(r - ROWS / 2 + 0.5) < 1.1) || (Math.abs(c - COLS / 2 + 0.5) < 1.1);
    if (!paved || rnd() < (skin() === 'meadow' ? 0.13 : 0.3)) continue;
    q.fillStyle = L.pave[Math.floor(rnd() * 3)]; q.beginPath(); q.roundRect(c * CELL + 3, r * CELL + 3, CELL - 6, CELL - 6, 7); q.fill();
    if (rnd() < 0.3) { q.strokeStyle = L.crack; q.lineWidth = 2; q.beginPath(); q.moveTo(c * CELL + 12 + rnd() * 30, r * CELL + 6); q.lineTo(c * CELL + 18 + rnd() * 26, r * CELL + 34); q.stroke(); }
  }
  pool(q, 'I', [[9, '#e6f6fb'], [3, '#5fa9c8'], [0, '#a5dcec']]);
  pool(q, 'L', [[13, '#2b2023'], [5, '#8f2f1c'], [0, '#e8601f'], [-9, '#ff9a2e']]);
  pool(q, 'S', [[9, '#94703f'], [2, '#c79f5c'], [-7, '#d6b26e']]);
  pool(q, 'B', [[7, '#274149'], [0, '#2f8f86'], [-9, '#46b8a3']]);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { // details inside the pools
    const x = c * CELL + 30, y = r * CELL + 30, ch = GRID[r][c], v = rnd();
    if (ch === 'I') { q.strokeStyle = v < 0.5 ? '#d6f3fa' : '#83c4da'; q.lineWidth = v < 0.5 ? 5 : 2.5; q.lineCap = 'round'; if (v < 0.7) { q.beginPath(); q.moveTo(x - 16 + v * 20, y + 14); q.lineTo(x + 2 + v * 20, y - 12); if (v > 0.5) q.lineTo(x + 20, y - 8); q.stroke(); } }
    if (ch === 'L') { q.fillStyle = '#ffd05c'; q.beginPath(); q.ellipse(x + v * 16 - 8, y + v * 20 - 10, 11, 5, 0, 0, TAU); q.fill(); }
    if (ch === 'S') { q.strokeStyle = '#b48b4a'; q.lineWidth = 3; for (const z of [9, 18]) { q.beginPath(); q.ellipse(x, y, z, z * 0.6, 0, v * 6, v * 6 + 4); q.stroke(); } }
    if (ch === 'B') { q.fillStyle = '#7ff0d0'; for (const [a, b] of [[-14, -6], [8, 9], [12, -13]]) { q.beginPath(); q.arc(x + a * v, y + b, 3 + v * 2, 0, TAU); q.fill(); } }
    if (ch === 'P') { q.fillStyle = '#6d7087'; q.beginPath(); q.arc(x, y, 34, 0, TAU); q.fill(); q.strokeStyle = '#252638'; q.lineWidth = 4; q.stroke(); q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; q.moveTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); q.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); } q.stroke(); }
  }
  q.strokeStyle = L.ring; q.lineWidth = 5; for (const v of [150, 215]) { q.beginPath(); q.arc(W / 2, H / 2, v, 0, TAU); q.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.save(); q.translate(W / 2 + Math.cos(a) * 183, H / 2 + Math.sin(a) * 183); q.rotate(a); q.lineWidth = 4; q.beginPath(); q.moveTo(-14, -10); q.lineTo(14, 0); q.lineTo(-14, 10); if (i % 2) q.lineTo(-4, 0); q.stroke(); q.restore(); }
  q.strokeStyle = L.tuft; q.lineWidth = 3; for (let i = 0; i < (skin() === 'meadow' ? 420 : 170); i++) { const x = rnd() * W, y = rnd() * H, k = [rnd(), rnd(), rnd()]; if (!free(x, y)) continue; q.beginPath(); [-5, 0, 5].forEach((d, u) => { q.moveTo(x, y); q.lineTo(x + d, y - 9 - k[u] * 5); }); q.stroke(); }
  if (SCATTER[skin()]) for (let i = 0; i < 150; i++) { const x = 30 + rnd() * (W - 60), y = 30 + rnd() * (H - 60), v = rnd(); if (free(x, y)) SCATTER[skin()](q, x, y, v); }
  return cv2;
}
// Mud, fire and glowing moss on a story mode floor.
const wet = {};
function pools() {
  const c = (wet[MAP] ??= (() => { const v = document.createElement('canvas'); v.width = W; v.height = H; const q = v.getContext('2d'); for (const [ch, l] of [['L', [[13, '#2b2023'], [5, '#8f2f1c'], [0, '#e8601f'], [-9, '#ff9a2e']]], ['S', [[9, '#5f3f22'], [2, '#7d5733'], [-7, '#8f6840']]], ['B', [[7, '#173d3c'], [0, '#2f8f86'], [-9, '#46c8ac']]]]) pool(q, ch, l); return v; })()); g.drawImage(c, 0, 0);
}
// A small picture of a whole terrain, for the lobby.
export function mapPicture(c, id) {
  const was = MAP; useMap(id); const q = c.getContext('2d'), k = c.width / W, L = LOOK[id]; q.setTransform(k, 0, 0, k, 0, 0); q.drawImage(ground(), 0, 0);
  for (const [dy, color, grow] of [[14, L.front, 6], [-14, INK, 6], [-14, L.lip, -6]]) { q.fillStyle = color; for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) if (GRID[r][i] === '#') q.fillRect(i * CELL - grow, r * CELL + dy - grow, CELL + grow * 2, CELL + grow * 2); }
  for (const p of PORTALS) { q.fillStyle = '#5fe3b0'; q.beginPath(); q.arc(p.x, p.y, 42, 0, TAU); q.fill(); }
  if (id !== MENU) delete grounds[id]; useMap(was); // full-size paintings are big, so keep only the one in use
}
// The moving parts of the floor.
function floor(time) {
  if (skin() === 'volcano' || side) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (GRID[r][c] === 'L') {
    const x = c * CELL + 30, y = r * CELL + 30, u = (time * 0.7 + (c * 7 + r * 13) % 10 / 10) % 1; glow(x, y, 62, '#ff6a1f', 0.3 + Math.sin(time * 2 + c + r) * 0.1);
    circle(x + (c * 31 + r * 17) % 34 - 17, y + (c * 13 + r * 29) % 34 - 17, 2 + u * 7); g.globalAlpha = 1 - u; line('#fff0b0', 3); g.globalAlpha = 1;
  }
  if (skin() === 'grove' || side) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (GRID[r][c] === 'B') glow(c * CELL + 30, r * CELL + 30, 48, '#4be0bd', 0.16 + Math.sin(time * 4 - c * 0.7) * 0.14);
  for (const q of PORTALS) {
    if (!inView(q.x, q.y, 80)) continue;
    glow(q.x, q.y, 75, '#4be0a8', 0.5); circle(q.x, q.y, 24); fill('#0f3a36'); g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k < 12; k++) { const a = time * 3 + i * TAU / 3 + k * 0.28; g.lineTo(q.x + Math.cos(a) * (22 - k * 1.8), q.y + Math.sin(a) * (22 - k * 1.8)); } line(i ? '#5fe3b0' : '#d9fff0', 3.5); }
  }
}
// Snow, embers, dust, wisps or spores, over everything. (x, y) is the camera, in screen pixels.
function weather(time, w, h, x, y) {
  const c = LOOK[skin()].air; if (!c || calm) return; const wrap = (v, m) => ((v % m) + m) % m; g.fillStyle = c;
  for (let i = 0; i < (phone ? 24 : 46); i++) {
    const a = i * 127.1, b = i * 311.7, z = 0.5 + i % 5 * 0.2; let px, py, r = 1.5 + z * 1.8;
    if (skin() === 'ice') { px = a * 3 + Math.sin(time + i) * 25 + time * 22 * z; py = b * 3 + time * 70 * z; } else if (skin() === 'desert') { px = a * 3 + time * 190 * z; py = b * 3 + Math.sin(time * 2 + i) * 12; r *= 0.75; }
    else { px = a * 3 + Math.sin(time * 0.8 + i) * 40; py = b * 3 - time * (skin() === 'volcano' ? 60 : 16) * z; }
    g.globalAlpha = skin() === 'ice' ? 0.75 : skin() === 'desert' ? 0.4 : 0.35 + Math.sin(time * 3 + i) * 0.25; const u = skin() === 'desert' ? r * 5 : r; g.drawImage(dot(c), wrap(px - x * z, w + 20) - 10 - u, wrap(py - y * z, h + 20) - 10 - r, u * 2, r * 2);
  }
  g.globalAlpha = 1;
}
const TOPPER = { // what stands on the walls. k picks a variation
  meadow(x, y, k) { if (k % 5 === 0) { g.fillStyle = '#5d8a5f'; g.beginPath(); g.ellipse(x + 22, y - 12, 19, 11, 0, 0, TAU); g.fill(); } },
  ice(x, y, k) { g.fillStyle = '#f4fbfd'; g.beginPath(); g.ellipse(x + 30, y - 17, 25, 11, 0, 0, TAU); g.fill(); if (k % 3 === 0) { path([[x + 16, y - 8], [x + 24, y - 50], [x + 33, y - 8]]); fill('#d6f4fc'); line(INK, 3); path([[x + 30, y - 7], [x + 40, y - 34], [x + 47, y - 7]]); fill('#8fd0e8'); line(INK, 3); } },
  volcano(x, y, k) { path([[x + 8, y - 20 + k % 3 * 4], [x + 24, y - 8], [x + 32, y - 18], [x + 52, y + 8 - k % 4 * 5]], false); g.lineCap = 'round'; line('#ff7a2a', 5); line('#ffd05c', 2); },
  desert(x, y, k) { g.strokeStyle = '#a87c48'; g.lineWidth = 3; g.strokeRect(x + 13, y - 19, 34, 28); if (k % 3 === 0) { g.beginPath(); g.ellipse(x + 30, y - 5, 11, 6, 0, 0, TAU); g.stroke(); circle(x + 30, y - 5, 2.5); fill('#7a4b2c'); } else if (k % 3 === 1) { path([[x + 20, y + 2], [x + 30, y - 13], [x + 40, y + 2]]); g.stroke(); } else { path([[x + 20, y - 10], [x + 26, y - 4], [x + 32, y - 10], [x + 40, y - 3]], false); g.stroke(); } },
  grave(x, y, k) { if (k % 4 === 3) { g.strokeStyle = INK; g.lineWidth = 9; path([[x + 30, y - 2], [x + 30, y - 44]], false); g.stroke(); path([[x + 18, y - 32], [x + 42, y - 32]], false); g.stroke(); g.strokeStyle = '#a9acbf'; g.lineWidth = 4; path([[x + 30, y - 3], [x + 30, y - 43]], false); g.stroke(); path([[x + 19, y - 32], [x + 41, y - 32]], false); g.stroke(); return; }
    g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + 14, y - 28); g.arc(x + 30, y - 28, 16, Math.PI, 0); g.lineTo(x + 46, y); g.closePath(); fill('#a9acbf'); line(INK, 3.5); g.strokeStyle = '#6d7087'; g.lineWidth = 3; path([[x + 22, y - 26], [x + 38, y - 26]], false); g.stroke(); path([[x + 24, y - 18], [x + 36, y - 18]], false); g.stroke(); if (k % 3 === 0) { g.fillStyle = '#5f8a6c'; g.beginPath(); g.ellipse(x + 20, y - 2, 11, 6, 0, 0, TAU); g.fill(); } },
  grove(x, y, k) { const c = ['#e2476a', '#f0a23c', '#9a6fe0'][k % 3], z = k % 2 ? 1 : 0.8; g.save(); g.translate(x + 30, y); g.scale(z, z); g.beginPath(); g.moveTo(-9, 4); g.quadraticCurveTo(-5, -12, -8, -26); g.lineTo(8, -26); g.quadraticCurveTo(5, -12, 9, 4); g.closePath(); fill('#f2e6cc'); line(INK, 3.5); g.beginPath(); g.moveTo(-29, -22); g.quadraticCurveTo(-26, -56, 0, -56); g.quadraticCurveTo(26, -56, 29, -22); g.quadraticCurveTo(0, -14, -29, -22); g.closePath(); fill(c); line(INK, 3.5); g.fillStyle = '#fff4dc'; for (const [a, b, r] of [[-13, -34, 5], [5, -44, 4.5], [15, -30, 4]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); } g.restore(); },
};
let bare = false; // the crystal stands on the centre block, so nothing else does
// Walls never change, so every unbroken stretch of them is painted once, at the size it is shown, and then only laid down.
const stretches = { key: '', rows: [] };
function walls(r) {
  const m = g.getTransform(), k = Math.min(4, Math.hypot(m.a, m.b)), key = MAP + k.toFixed(3) + bare;
  if (stretches.key !== key) { stretches.key = key; stretches.rows = []; }
  const row = stretches.rows[r] ??= (() => {
    const out = []; for (let c = 0; c < COLS; c++) { if (GRID[r][c] !== '#') continue; const from = c; while (c + 1 < COLS && GRID[r][c + 1] === '#') c++; const x = from * CELL - 4, w = (c - from + 1) * CELL + 8, y = r * CELL - 68, h = 134, v = document.createElement('canvas'); v.width = Math.ceil(w * k); v.height = Math.ceil(h * k); const q = v.getContext('2d'), old = g; q.setTransform(k, 0, 0, k, -x * k, -y * k); g = q; try { masonry(r, from, c); } finally { g = old; } out.push([v, x, y, v.width / k, v.height / k]); }
    return out;
  })();
  const half = innerWidth / 2 / cam.k + 20, tall = innerHeight / 2 / cam.k + 20; for (const [v, x, y, w, h] of row) if (x < cam.x + half && x + w > cam.x - half && y < cam.y + tall && y + h > cam.y - tall) g.drawImage(v, x, y, w, h);
}
// The cartoon fighters and monsters are a few hundred strokes each. Phones paint each one on its own small sheet 20 times a second, or less for others who just walk or stand, and lay the sheet down in between, so it still moves smoothly but costs far less.
const sheets = new Map(), idle = []; let phone = false, frame = 0, clock = 0;
function posed(id, half, red, fn, again = true, every = 0.038) {
  if (!phone) { reddish(red, fn); return; }
  const m = g.getTransform(), k = Math.min(3, Math.hypot(m.a, m.b) || 1), n = Math.ceil(half * 2 * k / 32) * 32; let q = sheets.get(id); if (!again) { if (q?.k) { const s = q.n / q.k; g.drawImage(q.v, -s / 2, -s * 0.7, s, s); } return; } // an echo behind a dash: whatever was painted last
  if (!q) { const v = idle.pop() ?? document.createElement('canvas'); sheets.set(id, q = { v, g: v.getContext('2d'), n: 0, at: -9 }); }
  if (q.n !== n) { q.v.width = q.v.height = q.n = n; q.at = -9; } if (q.at > clock) q.at = -9;
  if (clock - q.at > every) {
    const old = g, c = q.g; q.at = clock; q.k = k; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, n, n); c.setTransform(k, 0, 0, k, n / 2, n * 0.7); c.save(); g = c; try { fn(); } finally { g = old; c.restore(); }
    if (red > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = Math.min(1, red * 1.5) * 0.75; c.fillStyle = '#ff1e14'; c.fillRect(0, 0, n, n); }
  }
  q.seen = frame; const s = n / q.k; g.drawImage(q.v, -s / 2, -s * 0.7, s, s);
}
// Ability effects work the same way on phones: their shapes go on a clear sheet a little larger than the view, `every` so many seconds, and the sheet is laid down in between.
// Their lights are added to the picture itself each time, the ones under the shapes first, so they shine just as bright.
const films = {}, SPARE = 40;
function film(name, every, any, fn) {
  if (!phone || side) { fn(); return; } const q = (films[name] ??= { v: document.createElement('canvas'), at: -9, x: 0, y: 0, lights: [] }); if (!any) { q.at = -9; return; }
  const k = g.getTransform().a, edge = Math.round(SPARE * k) * 2, W2 = cv.width + edge, H2 = cv.height + edge, w = W2 / k, h = H2 / k, x = cam.x - w / 2, y = cam.y - h / 2;
  if (q.v.width !== W2 || q.v.height !== H2) { q.v.width = W2; q.v.height = H2; q.at = -9; }
  if (q.at > clock || clock - q.at > every || Math.abs(x - q.x) > SPARE - 8 || Math.abs(y - q.y) > SPARE - 8) {
    const old = g, c = (q.c ??= q.v.getContext('2d')); Object.assign(q, { at: clock, x, y, lights: [] }); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W2, H2); c.setTransform(k, 0, 0, k, -x * k, -y * k); c.save(); g = c; lamps.list = q.lights;
    try { fn(); } finally { g = old; lamps.list = null; c.restore(); }
  }
  const shine = (over) => { for (const [o, s, a, m, l, t, d] of q.lights) if (o === over) { g.save(); g.scale(1 / k, 1 / k); g.translate(q.x * k, q.y * k); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(s, l, t, d, d); g.restore(); } };
  shine(false); g.drawImage(q.v, q.x, q.y, W2 / k, H2 / k); shine(true);
}
function tidy() { if (++frame % 60) return; for (const [id, q] of sheets) if (frame - q.seen > 60) { sheets.delete(id); if (idle.length < 24) idle.push(q.v); } }
function masonry(r, from, to) {
  const L = LOOK[skin()];
  for (let c = from; c <= to; c++) {
    const x = c * CELL, y = r * CELL;
    if (!wall(c, r + 1) || r === ROWS - 1) { g.fillStyle = L.front; g.fillRect(x, y + CELL - 30, CELL, 30); g.fillStyle = L.seam; g.fillRect(x, y + CELL - 16, CELL, 3); g.fillRect(x + (c % 2 ? 18 : 38), y + CELL - 30, 3, 15); g.fillRect(x + (c % 2 ? 40 : 14), y + CELL - 14, 3, 14); }
    g.fillStyle = L.top; g.fillRect(x, y - 30, CELL, CELL); g.fillStyle = L.lip; g.fillRect(x + 6, y - 24, CELL - 12, CELL - 14);
    g.fillStyle = INK; if (!wall(c - 1, r)) g.fillRect(x - 2, y - 30, 4, CELL + (wall(c, r + 1) ? 0 : 30)); if (!wall(c + 1, r)) g.fillRect(x + CELL - 2, y - 30, 4, CELL + (wall(c, r + 1) ? 0 : 30));
    if (!wall(c, r - 1) || r === 0) g.fillRect(x, y - 32, CELL, 4); if (!wall(c, r + 1)) { g.fillRect(x, y + CELL - 32, CELL, 3); g.fillRect(x, y + CELL - 2, CELL, 4); }
  }
  for (let c = from; c <= to; c++) if (!(bare && (r === 9 || r === 10) && (c === 14 || c === 15))) TOPPER[skin()](c * CELL, r * CELL, c * 7 + r * 3);
}

// ---------- health bars ----------
// A bar over someone's head with a slanted cut at its right end: colour that shines at the top, a pale trail where health was just lost, and a thin gold rim in story mode.
const HUE = { good: ['#b6f089', '#5cc04c', '#2f8038'], bad: ['#ff9b7e', '#ea4636', '#a01d27'], hurt: ['#ffd08a', '#ff9130', '#b9501a'] }, trail = new Map(), SLANT = 0.75;
const slab = (x, y, w, h) => { const r = h * 0.28; g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w, y); g.lineTo(x + w - h * SLANT, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
const rim = (x, y, w, h, o) => slab(x - o, y - o, w + o * 3, h + o * 2); // the same shape, o bigger all round
function bar(id, x, y, w, h, v, hue, time, shield = 0) { // x is the middle, y the top. hue is a name from HUE or one colour
  w *= 1.2; h *= 1.35; v = Math.max(0, Math.min(1, v)); const l = x - w / 2, o = trail.get(id), q = !o || time - o.t > 1 || v > o.v ? { v, t: time } : { v: Math.max(v, o.v - (time - o.t) * 0.55), t: time }; if (trail.size > 300) trail.clear(); trail.set(id, q);
  const part = (u) => slab(l, y, Math.max(h, w * u), h); g.save(); g.lineJoin = 'round';
  if (side) { rim(l, y, w, h, 3.8); fill('#150d10'); rim(l, y, w, h, 2.3); line('#d9a94e', 1.4); } else { rim(l, y, w, h, 3); fill(INK); }
  slab(l, y, w, h); fill('#3b2226'); g.clip();
  if (q.v > v) { part(q.v); fill('#fff1cf'); }
  if (v > 0) { const c = HUE[hue], d = c && g.createLinearGradient(0, y, 0, y + h); if (d) c.forEach((k, i) => d.addColorStop(i / 2, k)); part(v); fill(d || hue); g.save(); g.clip(); g.fillStyle = '#ffffff70'; g.fillRect(l, y + h * 0.12, w, h * 0.24); g.restore(); }
  if (shield > 0) { part(Math.min(1, shield)); g.clip(); g.fillStyle = '#ffe9a8'; g.fillRect(l, y, w, h * 0.45); } g.restore();
}

// ---------- minions ----------
const NAMES = { goblin: 'Goblin', archer: 'Goblin archer', sapper: 'Powder goblin', wolf: 'Cursed wolf', shaman: 'Shaman', ogre: 'Ogre', scarab: 'Sun scarab', jackal: 'Tomb guard', yeti: 'Yeti chief', shard: 'Ice spirit', knight: 'Bone knight', ghost: 'Lantern ghost', myco: 'Grumpcap', magma: 'Fire serpent', warden: 'Sky warden' };
function skeleton(m, team, time) {
  const big = m.k === 'giant', k = big ? 2.1 : 0.85, st = Math.sin(time * 12 + m.id) * 5;
  g.save(); g.scale(k * (Math.cos(m.a) < 0 ? -1 : 1), k); g.lineCap = 'round'; const bone = '#efe9d8';
  const limb = (p) => { path(p, false); line(INK, 7); line(bone, 3.6); };
  limb([[-4, -12], [-6 + st, 0]]); limb([[4, -12], [6 - st, 0]]);
  path([[0, -12], [0, -26]], false); line(INK, 8); line(bone, 4); for (const y of [-24, -19]) limb([[-7, y], [7, y]]);
  const s = m.sw > 0 ? -14 : 0; limb([[7, -24], [16, -20 + s]]); path([[14, -18 + s], [28, -30 + s * 0.4]], false); line(INK, 7); line('#aab4b5', 3.6); limb([[-7, -24], [-12, -15]]);
  circle(1, -35, 9.5); fill(bone); line(INK, 2.8); g.fillStyle = team; circle(-0.5, -35, 2.4); g.fill(); circle(6, -35, 2.4); g.fill(); g.restore();
}
const flame = (x, y, s, time) => (side ? upright(x, y, 1, () => drawFire(g, x, y, s * 0.95, time)) : fire(g, x, y, s, time));
const art = () => ({ upright, sparks, flat: FLAT }); // what spells.js needs from here
const thing = (name, x, y, time, k) => upright(x, y, 1, () => { g.save(); g.translate(x, y); drawThing(g, name, time, k); g.restore(); }); // story mode's painted things
export function portrait(c, cls, zoom = 2, y = 0.9, gear, time = 1, tall = false) { // tall: story mode's painted champions, where y can also be 'face' or 'body'
  if (tall) {
    settle(c, () => { const old = g, was = style.tall; style.tall = true; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const [k, ox, oy] = frameOf(cls, y, c.width, c.height, zoom, gear); g.translate(ox, oy); g.scale(k, k);
      drawHero(g, { cls, in: { a: 0.15 }, vx: 0, vy: 0, swing: 0, guard: 0, cd: [0, 0, 0, 0, 0], stun: 0, big: true, gear, lively: time !== 1 }, time); g = old; style.tall = was; }); return;
  }
  const old = g; style.tall = tall; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(c.width / 2 - 6 * zoom, c.height * y); g.scale(zoom, zoom);
  drawHero(g, { cls, in: { a: 0.15 }, vx: 0, vy: 0, swing: 0, guard: 0, combo: 0, cd: [0, 0, 0, 0, 0], stun: 0, gear }, time); g = old; style.tall = side;
}

// ---------- frame ----------
// Where a held ability will land. Grey while it is still on cooldown.
function preview(s, me, n, at) {
  const p = s.f[me], v = PREVIEW[p.cls][n] ?? (n === 3 ? { k: 'line', len: 210, w: 20, ghost: true } : null); if (!v) return;
  const c = p.cd[n] > 0 ? '#aab5ba' : '#ffe27a', cos = Math.cos(at.a), sin = Math.sin(at.a); g.lineCap = 'butt';
  if (v.k === 'line') {
    let d = 26; while (d < v.len && (v.ghost || !solid(p.x + cos * d, p.y + sin * d))) d += 8;
    const w = v.w ?? 18; g.save(); g.translate(p.x, p.y - 20); g.rotate(at.a); g.beginPath(); g.rect(26, -w / 2, d - 26, w); fill(c + '40'); line(c, 2); g.restore();
    if (v.r) { circle(p.x + cos * d, p.y - 20 + sin * d, v.r); fill(c + '20'); line(c, 2); }
  } else if (v.k === 'fan') { g.beginPath(); g.moveTo(p.x, p.y - 20); g.arc(p.x, p.y - 20, v.len, at.a - v.a, at.a + v.a); g.closePath(); fill(c + '35'); line(c, 2); }
  else {
    g.setLineDash([10, 9]); circle(p.x, p.y, v.far); line(c + '90', 2); g.setLineDash([]);
    if (v.k === 'spot') { const d = Math.min(v.far, at.d); circle(Math.max(20, Math.min(W - 20, p.x + cos * d)), Math.max(20, Math.min(H - 20, p.y + sin * d)), v.r); fill(c + '40'); line(c, 3); }
    else { const o = target(s, { ...p, in: { ...p.in, a: at.a, d: at.d } }, me, v.far); if (o) { circle(o.x, o.y, 34); fill('#ff4b4b40'); line('#ff4b4b', 4); } }
  }
}
// The town, painted the same way as a story mode fight. fn draws the people. Returns where the view ended up.
export function townView(cx, time, fn) {
  measure('town');
  side = style.tall = true; const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const k = cam.k = Math.max(h / VIEW, w / W), v = w / 2 / k; cam.x = v * 2 >= W ? W / 2 : Math.max(v, Math.min(W - v, cx)); cam.y = VIEW - h / 2 / k;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.translate(w / 2, h / 2); g.scale(k, k); g.translate(-cam.x, -cam.y); backdrop(g, 'town', cam.x, v, time, glow, calm); fn(g, text, v); if (!calm) air(g, 'town', time, cam.x, v); g.restore(); return cam.x;
}
let hillY = 0, hillAt = ''; // on a hill the view goes up and down too
export function draw(s, me, dt, time, aim, touch, held = 0, at = null) {
  phone = touch; clock = time; tidy(); useMap(s?.map ?? MENU); bare = !!s?.crystal; side = style.tall = !!MAPS[MAP].side; if (side) measure(MAP);
  const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, p = s?.f[me];
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const k = cam.k = side ? Math.max(h / SIGHT, w / W) : Math.max(w / 1240, h / 800);
  let tx = W / 2 + (s ? 0 : Math.sin(time * 0.1) * 250), ty = H / 2;
  if (p) { const look = touch ? 0 : 0.04; // barely follows the cursor, so aiming stays steady
    tx = p.x + (aim.x - w / 2) / k * look; ty = p.y - 15 + (aim.y - h / 2) / k * look; if (MAP === 'lair') tx += 190; }
  else if (s?.f[cam.follow]) { tx = s.f[cam.follow].x; ty = s.f[cam.follow].y - 15; }
  else if (s) { const l = s.f.filter((f) => f.dead <= 0); if (l.length) { tx = l.reduce((t, f) => t + f.x, 0) / l.length; ty = l.reduce((t, f) => t + f.y, 0) / l.length; } }
  const e = 1 - Math.exp(-dt * 9); cam.x += (tx - cam.x) * e; cam.y += (ty - cam.y) * e;
  const lim = (v, half, size, more = 240) => (half * 2 > size + more * 2 ? size / 2 : Math.max(half - more, Math.min(size - half + more, v))); // on phones the view goes further past the edge, so you are never under your thumbs
  if (side && s) warm();
  if (side) { const v = w / 2 / k; cam.x = v * 2 >= W ? W / 2 : Math.max(v, Math.min(W - v, cam.x)); if (MAPS[MAP].tall) { const u = h / 2 / k, to = Math.max(u, Math.min(VIEW - u, BACK + (ty - TOP) * FLAT - 40)); hillY = hillAt === MAP ? hillY + (to - hillY) * e : to; hillAt = MAP; cam.y = hillY; } else { hillAt = ''; cam.y = VIEW - h / 2 / k; } } else { cam.x = lim(cam.x, w / 2 / k, W, touch ? 500 : 240); cam.y = lim(cam.y, h / 2 / k, H); }
  shake *= Math.exp(-10 * dt);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = side ? INK : LOOK[skin()].sky; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2 + (Math.random() - 0.5) * shake, h / 2 + (Math.random() - 0.5) * shake); g.scale(k, k); g.translate(-cam.x, -cam.y);
  if (side) { backdrop(g, MAP, cam.x, w / 2 / k, time, glow, calm, cam.y - h / 2 / k); g.save(); g.translate(0, BACK - TOP * FLAT); g.scale(1, FLAT); pools(); } else { g.fillStyle = LOOK[skin()].front; g.fillRect(-16, -16, W + 32, H + 32); g.drawImage(ground(), 0, 0); }
  floor(time);

  if (s?.story?.goal) { // the way on
    const on = s.story.open, u = 0.5 + Math.sin(time * 4) * 0.5; if (on) glow(GATE.x, GATE.y, GATE.r * 1.7, '#ffd35c', 0.35 + u * 0.2);
    g.save(); g.translate(GATE.x, GATE.y); circle(0, 0, GATE.r); fill(on ? '#ffe27a40' : '#1d2a2b30'); line(on ? '#ffe27a' : '#1d2a2b70', on ? 6 : 4); if (on) { g.beginPath(); g.arc(0, 0, GATE.r - 12, -1.57, -1.57 + TAU * Math.min(1, s.story.hold / 5)); line('#fff', 6); }
    for (let i = 0; i < 3; i++) { const x = -42 + i * 30 + (on && !calm ? u * 10 : 0); g.globalAlpha = on ? 1 : 0.35; path([[x, -24], [x + 24, 0], [x, 24], [x + 7, 0]]); fill(on ? '#ffd35c' : '#8b8f86'); line(INK, 3); } g.restore(); g.globalAlpha = 1;
  }
  HEALS.forEach((q, i) => {
    if (!inView(q.x, q.y, 80)) return;
    const on = !s || s.heals[i] <= 0; circle(q.x, q.y, 25); g.fillStyle = '#2b4038'; g.fill(); line(on ? '#8fd16a' : '#1d2a2b', on ? 3 : 7);
    if (!on) { const u = 1 - s.heals[i] / (s.raid ? RAID.pad[s.hard] : HEAL_WAIT); g.beginPath(); g.moveTo(q.x, q.y); g.arc(q.x, q.y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.closePath(); fill('#8fd16a30'); g.beginPath(); g.arc(q.x, q.y, 25, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.lineCap = 'round'; line('#8fd16a', 5); g.globalAlpha = 0.4; g.fillStyle = '#d8dcd2'; g.fillRect(q.x - 2.5, q.y - 8, 5, 16); g.fillRect(q.x - 8, q.y - 2.5, 16, 5); g.globalAlpha = 1; } // fills clockwise until it is back
    if (on) { const y = q.y, r = 13 + Math.sin(time * 3) * 0.8; circle(q.x, y, r); fill('#d8443a'); line(INK, 3); g.fillStyle = '#fff'; g.fillRect(q.x - 2.5, y - 7, 5, 14); g.fillRect(q.x - 7, y - 2.5, 14, 5); glow(q.x, y, 50, '#8fd16a', 0.35); }
  });
  if (s) {
    if (s.hill) { const h = s.hill, c = h.by >= 0 ? TEAM[h.by] : h.by === -2 ? '#ff6b57' : '#ffe27a'; circle(h.x, h.y, h.r); fill(c + '38'); line(c, 6); glow(h.x, h.y, h.r * 1.3, c, 0.25 + Math.sin(time * 4) * 0.08); g.beginPath(); g.arc(h.x, h.y, h.r - 12, -1.57, -1.57 + TAU * h.t / 30); line('#fff', 4); }
    if (s.altar) { drawAltar(g, s.altar, time); glow(s.altar.x, s.altar.y, s.altar.r * 1.6, '#b79cff', 0.4); }
    const zones = s.zones.filter((z) => inView(z.x, z.y, (z.r || 0) + 420, 1000)); film('floor', 0.045, zones.length, () => { for (const z of zones) {
      if (z.k === 'mark' || z.k === 'venom') { drawMark(g, z, time); continue; }
      if (z.raid) { drawWarning(g, z, time); continue; }
      if (z.k === 'slam' || z.k === 'cone' || z.k === 'lane') { // dragon warnings fill up, then strike
        const u = Math.max(0, Math.min(1, 1 - z.t)); g.save(); g.translate(z.x, z.y); g.rotate(z.a || 0);
        for (const v of [1, u]) { g.beginPath(); if (z.k === 'slam') g.arc(0, 0, z.r * v, 0, TAU); else if (z.k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * v, -0.5, 0.5); g.closePath(); } else g.rect(0, -78, (z.r + 60) * v, 156); fill('#ff3b3038'); line('#ff4b4b', v === 1 ? 5 : 2); } g.restore(); continue;
      }
      if (side) { g.save(); const drawn = zoneArt(g, z, time, art()); g.restore(); if (drawn) continue; } else { g.save(); const drawn = toonZone(g, z, time, me, s.f[z.o]?.cls); g.restore(); if (drawn) continue; }
      if (z.k === 'fire') { g.globalAlpha = Math.min(1, z.t); circle(z.x, z.y, z.r); fill('#7a2a16a0'); for (let i = 0; i < z.r / 9; i++) { const a = i * 2.4 + z.id, d = Math.sqrt((i + 0.5) / (z.r / 9)) * z.r * 0.85; flame(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 8 + (i % 3) * 2, time + i); } glow(z.x, z.y, z.r * 1.7, '#ff7a22', 0.4 * Math.min(1, z.t)); g.globalAlpha = 1; }
      else if (z.k === 'ice') { g.globalAlpha = Math.min(1, z.t) * 0.55; circle(z.x, z.y, z.r); fill('#bff0ff'); line('#fff', 2); g.globalAlpha = 1; }
      else if (z.k === 'hands') { g.globalAlpha = Math.min(1, z.t * 2); circle(z.x, z.y, z.r); fill('#2a1f4590'); line('#5fe3a1', 3); if (side) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 4, d = Math.sqrt((i + 0.5) / 9) * z.r * 0.85; thing('hand', z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, time + i * 0.4, 0.42); } else for (let i = 0; i < 9; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 9) * z.r * 0.85, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d, u = 10 + Math.sin(time * 5 + i * 2) * 5; for (const [w, c] of [[7, INK], [3.5, '#efe9d8']]) { g.lineCap = 'round'; path([[x, y + 4], [x, y - u]], false); line(c, w); for (const q of [-5, 0, 5]) { path([[x, y - u], [x + q, y - u - 8]], false); line(c, w * 0.75); } } } g.globalAlpha = 1; }
      else if (z.k === 'blizzard') { g.globalAlpha = Math.min(1, z.t); circle(z.x, z.y, z.r); fill('#a9dcf070'); line('#e8f8ff', 4); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = (time * 1.6 + i * 0.137) % 1, a = i * 2.4, d = Math.sqrt((i + 0.5) / 46) * z.r, x = z.x + Math.cos(a) * d - u * 40 + 20, y = z.y + Math.sin(a) * d * 0.95 + u * 60 - 40; path([[x, y], [x + 6, y - 11]], false); line('#fff', 2.5); } glow(z.x, z.y, z.r, '#7fe0ff', 0.25); g.globalAlpha = 1; }
      else if (z.k === 'totem') { const pulse = (time * 0.8) % 1; g.globalAlpha = Math.min(1, z.t); circle(z.x, z.y, z.r); fill('#8fe07a26'); line('#a8ec86', 3); circle(z.x, z.y, z.r * pulse); line('#a8ec86', 4 * (1 - pulse)); if (side) { thing('totem', z.x, z.y, time, 0.62); glow(z.x, z.y - 40, 80, '#8fe07a', 0.35); g.globalAlpha = 1; continue; } g.save(); stand(z.x, z.y); path([[-11, 2], [11, 2], [9, -46], [-9, -46]]); fill('#8a5a33'); line(INK, 3); path([[-20, -40], [-9, -34], [-9, -26], [-22, -30]]); fill('#58b8c9'); line(INK, 2.4); path([[20, -40], [9, -34], [9, -26], [22, -30]]); fill('#58b8c9'); line(INK, 2.4); for (const y of [-34, -13]) { g.fillStyle = '#ffe27a'; g.fillRect(-7, y, 5, 5); g.fillRect(2, y, 5, 5); g.fillStyle = INK; g.fillRect(-5, y + 8, 10, 3); } path([[-9, -46], [-5, -56], [0, -48], [5, -56], [9, -46]]); fill('#e5607a'); line(INK, 2.4); g.restore(); glow(z.x, z.y - 25, 80, '#8fe07a', 0.4); g.globalAlpha = 1; }
      else if (z.k === 'thunder') { circle(z.x, z.y, z.r); fill('#2b3a5c30'); g.setLineDash([22, 16]); g.lineDashOffset = -time * 60; line('#8fe9ff90', 3); g.setLineDash([]); for (let n = 0; n < 7; n++) { const a = n * 0.9 + time * 0.4, d = z.r * (0.55 + (n % 3) * 0.18); g.globalAlpha = 0.45; g.beginPath(); g.ellipse(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * 0.9, 62, 25, 0, 0, TAU); fill('#59678c'); g.globalAlpha = 1; } }
      else if (z.k === 'feast') { circle(z.x, z.y, z.r); fill('#a3152f30'); line('#e0304f', 4); circle(z.x, z.y, z.r * (1 - (time * 1.4) % 1)); line('#ff8fa3', 3); glow(z.x, z.y, z.r, '#e0304f', 0.28); }
      else if (z.k === 'magnet') { const u = z.t / 0.55; circle(z.x, z.y, z.r); fill('#b06be026'); line('#d9a6ff', 3); for (const n of [0, 0.33, 0.66]) { circle(z.x, z.y, z.r * ((u + n) % 1)); line('#d9a6ff', 3); } if (side) { thing('magnet', z.x, z.y, time, 0.5); continue; } g.save(); stand(z.x, z.y - 16); g.beginPath(); g.arc(0, 0, 11, 0, Math.PI); g.lineCap = 'butt'; line(INK, 13); g.beginPath(); g.arc(0, 0, 11, 0, Math.PI); line('#e0484a', 8); for (const x of [-11, 11]) { g.fillStyle = INK; g.fillRect(x - 6.5, -12, 13, 13); g.fillStyle = '#e8eef2'; g.fillRect(x - 4, -9.5, 8, 9.5); } g.restore(); }
      else if (z.k === 'keg') { const u = 1 - z.t / 0.95; circle(z.x, z.y, z.r); fill('#ff4b4b26'); line('#ff4b4b', 4); circle(z.x, z.y, z.r * u); line('#ff4b4b', 2); if (side) { thing('keg', z.x, z.y, time, 0.56 * (1 + Math.sin(time * 40) * 0.04 * u)); sparks(z.x + 9, z.y - 50, 1, '#ffd35c', 120, 5); continue; } g.save(); stand(z.x, z.y); const w = 1 + Math.sin(time * 40) * 0.05 * u; g.scale(w, w); path([[-15, 0], [-19, -16], [-15, -32], [15, -32], [19, -16], [15, 0]]); fill('#a3662f'); line(INK, 3.5); g.fillStyle = '#566167'; g.fillRect(-17, -27, 34, 4); g.fillRect(-17, -9, 34, 4); path([[0, -32], [6, -42]], false); line('#efe9d8', 3); g.restore(); glow(z.x + 6, z.y - 43, 26, '#ffd35c', 1); sparks(z.x + 6, z.y - 43, 1, '#ffd35c', 120, 5); }
      else if (z.k === 'bubble') { g.globalAlpha = Math.min(1, z.t * 2); circle(z.x, z.y, z.r); fill('#5b6fd638'); line('#aab8ff', 4); g.save(); g.translate(z.x, z.y); for (let n = 0; n < 12; n++) { g.save(); g.rotate(n * TAU / 12); path([[0, -z.r + 8], [0, -z.r + (n % 3 ? 18 : 28)]], false); line('#e8d29a', n % 3 ? 3 : 5); g.restore(); } g.rotate(time * 0.7); path([[0, 12], [0, -z.r * 0.68]], false); line('#e8d29a', 5); g.rotate(-time * 0.62); path([[0, 10], [0, -z.r * 0.42]], false); line('#ffe9a8', 7); g.restore(); glow(z.x, z.y, z.r * 1.2, '#7f92ff', 0.3); g.globalAlpha = 1; }
      else if (z.k === 'stop') { const u = 1 - z.t / 0.35; circle(z.x, z.y, z.r); line('#e8d29a', 4); circle(z.x, z.y, z.r * (1 - u)); fill('#aab8ff40'); line('#fff3cf', 7); }
      else if (z.k === 'roots') { const u = 1 - z.t / 0.5; circle(z.x, z.y, z.r); fill('#5d7f3a50'); line('#c8f58a', 4); circle(z.x, z.y, z.r * u); line('#c8f58a', 2); g.lineCap = 'round'; if (side) for (let n = 0; n < 7; n++) { const a = n * 0.9 + z.id; thing('root', z.x + Math.cos(a) * z.r * 0.62, z.y + Math.sin(a) * z.r * 0.55, 0, 0.12 + 0.42 * Math.max(0, u)); } else for (let n = 0; n < 7; n++) { const a = n * 0.9 + z.id, x = z.x + Math.cos(a) * 52, y = z.y + Math.sin(a) * 45; for (const [c, w] of [[INK, 8], ['#8a5a33', 4]]) { path([[x, y], [x + Math.cos(a) * -8, y - 16 * u]], false); line(c, w); } } }
      else if (z.k === 'jack') { g.globalAlpha = z.o === me ? 1 : 0.45; if (side) { thing('jack', z.x, z.y, 0, 0.5); g.globalAlpha = 1; continue; } g.save(); stand(z.x, z.y); path([[-14, -20], [14, -20], [14, 5], [-14, 5]]); fill('#8a3fc4'); line(INK, 3); path([[0, -16], [8, -7.5], [0, 1], [-8, -7.5]]); fill('#ffd35c'); line(INK, 1.8); path([[-16, -25], [16, -25], [16, -19], [-16, -19]]); fill('#28b0a8'); line(INK, 2.6); path([[14, -8], [21, -8], [21, -15]], false); line(INK, 3); circle(21, -17, 3); fill('#f2578c'); line(INK, 1.6); g.restore(); g.globalAlpha = 1; }
      else if (z.k === 'spike') { circle(z.x, z.y, z.r); fill('#c08a5a38'); line('#ffb35c', 3); }
      else if (z.k === 'quake') { if (z.t > 0.55) continue; const u = 1 - z.t / 0.55; circle(z.x, z.y, z.r); fill('#ff9a3c1c'); line('#ff9a3c', 4); circle(z.x, z.y, z.r * u); line('#ffd9a0', 6); }
      else if (z.k === 'sky') { const u = 1 - z.t / 1.05; circle(z.x, z.y, z.r); fill('#8fd4ff2c'); line('#8fd4ff', 4); circle(z.x, z.y, z.r * (1 - u)); line('#fff', 4); glow(z.x, z.y, z.r, '#8fd4ff', 0.35 * u); }
      else if (z.k === 'trap') { const mineT = z.o === me; g.globalAlpha = mineT ? 1 : 0.4; if (side) { thing('trap', z.x, z.y, 0, 0.55); g.globalAlpha = 1; continue; } g.lineCap = 'round'; circle(z.x, z.y, 17); fill('#3b4448'); line(INK, 4); circle(z.x, z.y, 15); line('#aab5ba', 3); for (let i = 0; i < 10; i++) { const a = i * 0.628; path([[z.x + Math.cos(a - 0.15) * 15, z.y + Math.sin(a - 0.15) * 15], [z.x + Math.cos(a) * 8, z.y + Math.sin(a) * 8], [z.x + Math.cos(a + 0.15) * 15, z.y + Math.sin(a + 0.15) * 15]]); fill('#dbe5e8'); } g.globalAlpha = 1; }
      else if (z.k === 'holy') { const u = 1 - z.t / 0.75; circle(z.x, z.y, z.r); fill('#ffe27a30'); line('#ffd75e', 5); circle(z.x, z.y, z.r * u); line('#fff6d0', 4); glow(z.x, z.y, z.r * 1.2, '#ffd75e', 0.4 * u); }
      else { const c = z.k === 'meteor' ? '#ff6a2a' : '#ff4b4b', q = Math.max(0, z.t / (z.k === 'meteor' ? 1.05 : z.k === 'flash' || z.k === 'bolt' ? 0.5 : 0.7)); if (z.t > 1.1) continue; circle(z.x, z.y, z.r); fill(c + '30'); line(c, 4); circle(z.x, z.y, z.r * Math.min(1, q)); line(c, 2);
        if (z.k === 'meteor') { const y = z.y - q * 900; glow(z.x + q * 260, y, 150, '#ff7a22', 0.9); if (side) upright(z.x + q * 260, y, 1, () => { g.save(); g.translate(z.x + q * 260, y); g.rotate(0.28); drawShot(g, 'meteor', time, z.id, 1.1); g.restore(); }); else { circle(z.x + q * 260, y, 50); fill('#5a3026'); line('#ffb13b', 8); } } }
    } });
    const low = fx.filter((q) => q.tx !== undefined || inView(q.x, q.y, (q.r || 0) + 80)); film('marks', 0.03, low.length, () => { for (const q of low) { g.save(); (side ? fxFloor : toonFloor)(g, q, Math.min(1, q.age / q.life)); g.restore(); } });
    if (touch && at?.o && p && p.dead <= 0) { const q = at.o, r = Math.max(24, q.r + 8); g.lineCap = 'butt'; for (const [c, w] of [[INK + 'a0', 7], ['#ff5a4a', 3.5]]) for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(q.x, q.y + 2, r, r * 0.62, 0, time * 1.6 + i * TAU / 4, time * 1.6 + i * TAU / 4 + 1); line(c, w); } } // who auto aim has picked
    if (held && p && p.dead <= 0) preview(s, me, held, at);
    if (!side) s.f.forEach((f, i) => { if (f.dead <= 0) { g.save(); toonDash(g, f, i, time, { ghost: (q, a) => { g.save(); g.globalAlpha = a; g.translate(q.x, q.y); g.scale(1.12, 1.12); posed('p' + i, f.form > 0 || f.cls === 17 ? 170 : 130, 0, () => drawHero(g, f, time + i), false); g.restore(); } }); g.restore(); } });
    // Everything standing is drawn back to front with the walls.
    const list = [];
    if (s.crystal) list.push({ x: s.crystal.x, y: s.crystal.y + 60, d: () => { glow(s.crystal.x, s.crystal.y - 60, 170, '#4bb7e6', 0.35); drawCrystal(g, s.crystal, time); } });
    for (const o of s.orbs ?? []) list.push({ x: o.x, y: o.y, d: () => { glow(o.x, o.y - 14, 34, '#b79cff', 0.6); drawOrb(g, o, time); } });
    const team1 = MODES[s.mode].coop;
    if (team1) s.f.forEach((f, i) => { if (f.dead > 0) list.push({ x: f.x, y: f.y, d: () => { // fallen friends wait to be revived
      g.save(); g.translate(f.x, f.y); if (side) g.scale(1, FLAT); circle(0, 0, 75); g.setLineDash([9, 9]); line('#a8ec86', 3); g.setLineDash([]); g.beginPath(); g.arc(0, 0, 66, -1.57, -1.57 + TAU * Math.max(0, 1 - f.dead / 12)); line('#8fd16a', 7); if (side) g.scale(1, 1 / FLAT);
      if (!(downAt[i] <= time)) downAt[i] = time; const lie = calm ? 1 : Math.min(1, (time - downAt[i]) / 0.42) ** 2; g.globalAlpha = 1 - 0.35 * lie; g.translate(-26 * lie, 4 * lie); g.rotate(1.5 * lie); drawHero(g, { ...f, form: 0, vx: 0, vy: 0, in: { a: 0.1 } }, 1); g.restore(); text(i === me ? 'You are down' : `Revive ${f.name}`, f.x, f.y - 48, 15, '#a8ec86'); } }); });
    s.f.forEach((f, i) => { if (f.dead <= 0) downAt[i] = undefined; if (f.dead <= 0) list.push({ x: f.x, y: f.y, m: f.big || f.form > 0 ? 260 : 130, d: () => {
      const team = TEAM[i]; g.save(); g.translate(f.x, f.y);
      g.beginPath(); const z = f.big ? 1.6 : side && !(f.form > 0) ? bodyOf(f.cls) : CLASSES[f.cls].size; g.ellipse(0, 1, (f.form > 0 ? 40 : 25) * z, (f.form > 0 ? 18 : 14) * z, 0, 0, TAU); g.fillStyle = '#0003'; g.fill(); line(team, i === me ? 5 : 3.5);
      if (f.air > 0) { const u = f.air / f.airT, up = 4 * u * (1 - u) * (f.sky ? 420 : 110); f.y -= up; g.translate(0, -up); } // up in the air: only the shadow stays behind
      if (f.regen > 0) { glow(0, -24, 52, '#8fe07a', 0.4); if (Math.random() < 0.25) sparks(f.x, f.y - 10, 1, '#a8ec86', 60, 5, 70); }
      const near = me < 0 || team1 || Math.hypot(f.x - s.f[me].x, f.y - s.f[me].y) < 85; if (f.pool > 0 && !side) { toonPool(g, time); g.restore(); return; } if (f.pool > 0) { // a vampire hiding in its own blood
        g.beginPath(); for (let n = 0; n <= 24; n++) { const q = n / 24 * TAU, r = 40 + Math.sin(q * 5 + time * 6) * 5; g.lineTo(Math.cos(q) * r, Math.sin(q) * r * 0.6); } fill('#a3152f'); line(INK, 3); circle(-10 + Math.sin(time * 5) * 6, -4, 5); fill('#e0405c'); circle(13, 5 + Math.cos(time * 4) * 3, 3.5); fill('#e0405c'); circle(0, 0, 95); line('#e0304f60', 2); g.restore(); return;
      }
      if (!side) { g.save(); toonAura(g, f, i, time); g.restore(); }
      g.globalAlpha = f.veil > 0 ? (i === me ? 0.4 : near ? 0.25 : 0) : f.inv > 0 ? 0.65 : 1;
      g.save(); if (f.big) glow(0, -45, 105, '#ff7a22', 0.45); g.scale(f.big ? 1.95 : 1.12, f.big ? 1.95 : 1.12); side && f.cls === 17 && f.dash > 0 ? (() => { const d = f.vx < 0 || Math.cos(f.in.a) < 0 && !f.vx ? -1 : 1; g.globalAlpha = 1; g.translate(0, 30 - 64); rolling(g, 66, d * time * 13); if (Math.random() < 0.8) sparks(f.x - d * 40, f.y + 30, 2, '#a39a86', 90, 14, 40); })() : side ? drawHero(g, { ...f, who: i, in: { ...f.in, a: flat(f.in.a) } }, time) : (g.save(), toonPose(g, f, i, time), posed('p' + i, f.form > 0 || f.cls === 17 ? 170 : 130, sting({ id: 'p' + i, hp: f.hp }, time), () => drawHero(g, f, time + i), true, i === me || f.swing > 0 || f.dash > 0 ? 0.038 : Math.hypot(f.vx, f.vy) > 40 ? 0.055 : 0.075), g.restore()); g.restore(); g.globalAlpha = 1; if (f.veil > 0 && i !== me) { g.restore(); return; }
      if (side && f.cls !== 17) g.translate(0, -30);
      if (f.slow > 0 && !side) toonSlow(g, f, i, time, s); else if (f.slow > 0) { glow(0, -24, 46, '#7fe0ff', 0.4); for (const [x, y] of [[-20, -6], [17, -2], [-14, 6]]) { path([[x, y], [x + 4, y - 11], [x + 8, y]]); fill('#bff0ff'); line(INK, 1.6); } }
      const high = side ? (f.form > 0 ? 96 : topOf(f.cls) * 1.12 * bodyOf(f.cls)) : 0, low = f.cls === 17 ? 0 : 30, [mid, ring] = side ? [low - high * 0.5, high * 0.64] : [-26, 44]; // the middle of the body, and a circle around it
      if (f.shield > 0 && side) shell(g, 0, mid, ring, '#ffcf4a', 0.75 + Math.min(0.25, f.shield / 160), time); else if (f.shield > 0 && !side) toonShield(g, f.shield, time); else if (f.shield > 0) { circle(0, mid, ring); fill(side ? '#ffd75e1c' : '#ffd75e30'); line('#ffd75e', 2 + f.shield / 12); glow(0, mid, ring * 1.6, '#ffd75e', 0.3); }
      if (f.stun > 0 && side) daze(g, 0, low - high - 4, time); else if (f.stun > 0 && !side) toonStars(g, -76, time); else if (f.stun > 0) for (let n = 0; n < 3; n++) { const q = time * 5 + n * 2.1, x = Math.cos(q) * 22, y = (side ? low - high - 4 : -76) + Math.sin(q) * 6; path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => { const r = v % 2 ? 3 : 7; return [x + Math.sin(v * 0.628) * r, y - Math.cos(v * 0.628) * r]; })); fill('#ffe27a'); line(INK, 1.8); }
      if (f.guard > 0 && side) shell(g, 0, mid, ring * 0.95, '#9fdcff', 1, time); else if (f.guard > 0 && !side) toonGuard(g, f.in.a, time); else if (f.guard > 0) { g.beginPath(); g.arc(0, side ? mid : -20, side ? ring * 0.9 : 42, 0, TAU); line('#d8f4ff', 5); glow(0, side ? mid : -20, side ? ring * 1.6 : 75, '#9fdcff', 0.5); }
      if (f.burn > 0) flame(Math.sin(time * 9) * 9, -10, 9, time);
      g.restore();
      const up = side ? (f.form > 0 ? 62 : topOf(f.cls) * 1.12 * bodyOf(f.cls) - 66) : f.big ? 70 : Math.max(0, (CLASSES[f.cls].size - 1.1) * 40); if (f.souls > 0) { text(String(f.souls), f.x + 40, f.y - 88, 18, '#e4d8ff'); if (side) { g.save(); g.translate(f.x + 40, f.y - 58); drawShot(g, 'soul', time, i, 0.34); g.restore(); } else drawOrb(g, { x: f.x + 40, y: f.y - 58, id: i }, time); }
      g.save(); g.translate(0, -up); if ((i !== me || side) && !(touch && !side && coop(s))) text(f.name, f.x, f.y - 101, side ? 15 : 14, team, 700);
      bar('f' + i, f.x, f.y - 95, 54, 7, f.hp / f.max, i === me || team1 ? 'good' : 'bad', time, f.shield / f.max); g.restore();
    } }); });
    for (const m of s.minions) if (m.k === 'decoy') list.push({ x: m.x, y: m.y, d: () => { // to everyone else it looks just like its owner
      const f = s.f[m.o], team = TEAM[m.o]; g.save(); g.translate(m.x, m.y); g.beginPath(); g.ellipse(0, 1, 25, 14, 0, 0, TAU); g.fillStyle = '#0003'; g.fill(); line(team, 3.5); if (m.o === me) g.globalAlpha = 0.6; g.scale(1.12, 1.12); drawHero(g, { ...f, form: 0, in: { a: m.a }, vx: 95, vy: 0, swing: 0, stun: 0, ...(side && { who: 'd' + m.id, x: m.x, y: m.y, hp: 1, cd: [0, 0, 0, 0, 0], cd2: 0, guard: 0, air: 0 }) }, time); g.restore(); g.globalAlpha = 1;
      if (m.o !== me && !(touch && coop(s))) text(f.name, m.x, m.y - 101, 14, team, 700); bar(m.id, m.x, m.y - 95, 54, 7, f.hp / f.max, team1 || m.o === me ? 'good' : 'bad', time);
    } });
    else if (m.k === 'morrakh') continue;
    else if (m.o === -1) list.push({ x: m.x, y: m.y, m: ['dragon', 'king'].includes(m.k) ? 260 : 130, d: () => {
      const [r, top, w] = { wolf: [19, 66, 30], shaman: side ? [17, 106, 32] : [15, 92, 32], king: [44, 150, 0], goblin: [15, side ? 76 : 62, 30], archer: [15, side ? 76 : 66, 30], sapper: [15, side ? 80 : 66, 30], ogre: [32, side ? 122 : 112, 60], dragon: [74, 190, 0], whelp: [19, 66, 30], ...SIZE }[m.k].map((v, i) => (side && i < 2 ? v * 1.35 : v));
      g.save(); g.translate(m.x, m.y); g.beginPath(); g.ellipse(0, 2, r, r * 0.5, 0, 0, TAU); g.fillStyle = '#0004'; g.fill(); const big = side ? (m.k === 'king' ? 1.75 : 1.38) : 1; g.save(); g.scale(big, big); side ? drawMob(g, { ...m, a: flat(m.a) }, time)  : m.k === 'dragon' ? reddish(sting(m, time), () => drawBeast(g, m, time)) : posed('m' + m.id, Math.max(90, top * 1.25, r * 3), sting(m, time), () => drawBeast(g, m, time), true, 0.05); g.restore(); if (m.slow > 0) glow(0, -24, r * 2.4, '#7fe0ff', 0.45); if (m.burn > 0) (side ? drawFire(g, Math.sin(time * 9) * 8, -12, 10, time) : flame(Math.sin(time * 9) * 8, -12, 9, time)); g.restore();
      if (m.home) { // story monsters always show their name and health. Red names come for you
        const z = touch ? 1.25 : 1, h = 7.5 * z, y = m.y - top - h, v = m.hp / m.max, hot = HOT[m.k] || m.foe.length;
        bar(m.id, m.x, y, (w * 0.75 + 30) * z, h, v, v > 0.35 ? 'bad' : 'hurt', time);
        if (!m.foe.length && v < 1) for (let i = 0; i < 3; i++) { const u = (time * 0.9 + i / 3) % 1, px = m.x + (i - 1) * 17, py = m.y - 12 - u * 52, n = 5.5 * (1 - u * 0.4); g.globalAlpha = Math.sin(u * Math.PI); g.lineCap = 'round'; for (const [c, k] of [['#0f3a1c', 6], ['#8dff8a', 3]]) { g.beginPath(); g.moveTo(px - n, py); g.lineTo(px + n, py); g.moveTo(px, py - n); g.lineTo(px, py + n); line(c, k); } g.globalAlpha = 1; } // getting better
        text(NAMES[m.k], m.x, y - 10, 15 * z, hot ? '#ff8d78' : '#fff2c9', 700);
      } else if (w && m.hp < m.max) bar(m.id, m.x, m.y - top - 1, w + 6, 6, m.hp / m.max, 'bad', time);
    } });
    else list.push({ x: m.x, y: m.y, d: () => { g.save(); g.translate(m.x, m.y); g.beginPath(); g.ellipse(0, 0, m.k === 'giant' ? 34 : 13, m.k === 'giant' ? 17 : 7, 0, 0, TAU); g.fillStyle = '#0003'; g.fill(); line(TEAM[m.o], 2.5); const gun = m.k === 'turret' || m.k === 'mega'; if (side) drawSummon(g, m, flat(m.a), time); else if (gun) drawTurret(g, m, TEAM[m.o]); else skeleton(m, TEAM[m.o], time); g.restore(); if (side) { if (m.hp < m.max || m.k === 'giant' || m.k === 'mega') { const y = m.y - summonTall(m.k) - 10, w = m.k === 'giant' || m.k === 'mega' ? 30 : 16; bar(m.id, m.x, y, w * 2, 5, m.hp / m.max, TEAM[m.o], time); } return; } if (gun && m.hp < m.max && m.k !== 'mega') bar(m.id, m.x, m.y - 46, 32, 5, m.hp / m.max, TEAM[m.o], time); if (m.k === 'giant' || m.k === 'mega') bar(m.id, m.x, m.y - 105, 62, 6, m.hp / m.max, TEAM[m.o], time); } });
    fallen = fallen.filter((q) => (q.age += dt) < q.life);
    for (const q of fallen) list.push({ x: q.m.x, y: q.m.y - 1, d: () => { g.save(); g.translate(q.m.x, q.m.y); if (q.f) hero(q, time); else corpse(q, time, side && q.m.o === -1 ? (q.m.k === 'king' ? 1.75 : 1.38) : 1); g.restore(); } });
    let nth = 0; if (side) MAPS[MAP].grid.forEach((row, r) => { if (r * CELL >= TOP && r * CELL < TOP + DEEP) [...row].forEach((ch, c) => { if (ch === '#') { const n = nth++, x = (c + 0.5) * CELL, y = (r + 0.75) * CELL; list.push({ x, y, z: 1.12, d: () => { g.save(); g.translate(x, y); prop(g, MAPS[MAP].look, c * 3 + r, time, n); g.restore(); } }); } }); });
    else for (let r = 0; r < ROWS; r++) list.push({ y: (r + 1) * CELL - 1, d: () => walls(r) });
    if (s.story && s.map === 'lair') { list.push({ y: 745, raw: true, d: () => drawMorrakh(g, s.minions.find((m) => m.k === 'morrakh'), s, time, calm) }); for (const y of lanesOn(time)) list.push({ y: y + 40, raw: true, d: () => drawLane(g, y, time) }); }
    else if (s.story?.id === '1-6') ready();
    list.sort((a, b) => a.y - b.y).forEach((q) => { if (q.raw) q.d(); else if (side) upright(q.x, q.y, depth(q.y) * (q.z ?? 1), q.d); else if (inView(q.x, q.y, q.m ?? 260, (q.m ?? 260) + 60)) q.d(); });
    for (const q of s.shots) if (inView(q.x, q.y, 160)) upright(q.x, q.y, 1, () => {
      const a = flat(Math.atan2(q.vy, q.vx)), y = q.y - (side ? 50 : 20); g.save(); g.translate(q.x, y); g.lineCap = 'round'; const painted = side && flies(q.k);
      if (painted) { const spin = { knife: 25, scrap: 22, cog: 15, ball: 12, hammer: 18 }[q.k]; if (spin) g.rotate(time * spin + q.id); else if (q.k === 'boulder') g.rotate((q.vx < 0 ? -1 : 1) * time * 8); else if (q.k === 'bat' || q.k === 'bomb') g.scale(q.vx < 0 ? -1 : 1, 1); else { g.rotate(a); if (q.vx < 0) g.scale(1, -1); } if (q.k === 'boulder') rolling(g, 37, 0); else drawShot(g, q.k, time, q.id, 0.46); }
      g.rotate(a); if (!side && toonShot(g, q, a, time)) {} else if (!painted) {
      if (q.k === 'bullet') { path([[-24, 0], [4, 0]], false); line('#ffb13b', 5); path([[-10, 0], [4, 0]], false); line('#fff6d0', 3); }
      if (q.k === 'rocket') { path([[-14, -6], [8, -6], [17, 0], [8, 6], [-14, 6]]); fill('#c23b2e'); line(INK, 3); }
      if (q.k === 'ice') { path([[-11, 0], [0, -6], [15, 0], [0, 6]]); fill('#a9ecff'); line(INK, 2.4); }
      if (q.k === 'lance') { path([[-34, -5], [12, -8], [36, 0], [12, 8], [-34, 5], [-24, 0]]); fill('#7fe0ff'); line(INK, 3); path([[-20, 0], [28, 0]], false); line('#fff', 3); }
      if (q.k === 'arrow') { path([[-20, 0], [10, 0]], false); line(INK, 5); path([[-20, 0], [10, 0]], false); line('#c79b62', 2.6); path([[8, -5], [19, 0], [8, 5]]); fill('#e8eef2'); line(INK, 2); path([[-24, -5], [-15, 0], [-24, 5]], false); line('#e5607a', 3); }
      if (q.k === 'bolt') { path([[-18, 0], [8, 0]], false); line(INK, 5); path([[-18, 0], [8, 0]], false); line('#ff8f6b', 2.6); path([[6, -5], [16, 0], [6, 5]]); fill('#ffd0b8'); line(INK, 2); }
      if (q.k === 'hunter') { path([[-70, 0], [30, 0]], false); line(INK, 13); path([[-70, 0], [30, 0]], false); line('#a3e07f', 8); path([[22, -17], [58, 0], [22, 17], [32, 0]]); fill('#f4ffe8'); line(INK, 4); }
      if (q.k === 'knife') { g.rotate(time * 25); path([[-11, -2], [2, -4], [13, 0], [2, 4], [-11, 2]]); fill('#e8eef2'); line(INK, 2.2); }
      if (q.k === 'scrap') { g.rotate(time * 22 + q.id); path([[-6, -4], [3, -6], [7, 1], [1, 6], [-6, 4]]); fill(q.id % 2 ? '#dbe5e8' : '#e8a566'); line(INK, 2); }
      if (q.k === 'shot') { path([[-22, 0], [0, 0]], false); line('#ffffff70', 5); circle(0, 0, 6); fill('#4a5358'); line(INK, 2.4); circle(-2, -2, 1.8); fill('#dbe5e8'); }
      if (q.k === 'hook') { path([[-8, 0], [8, 0]], false); line(INK, 8); path([[-8, 0], [8, 0]], false); line('#dbe5e8', 4); for (const v of [-1, 1]) { path([[8, 0], [14, v * 9], [4, v * 13]], false); line(INK, 7); path([[8, 0], [14, v * 9], [4, v * 13]], false); line('#dbe5e8', 3.4); } }
      if (q.k === 'bat') { g.rotate(-a); const f = Math.sin(time * 26 + q.id) * 7; path([[0, 4], [-7, -2 - f], [-19, -3 - f], [-13, 5], [0, 10], [13, 5], [19, -3 - f], [7, -2 - f]]); fill('#5b2f5f'); line(INK, 2.4); circle(0, 2, 5.5); fill('#3a2040'); line(INK, 2); g.fillStyle = '#ff5a74'; g.fillRect(-3, 0, 2.2, 2.2); g.fillRect(1, 0, 2.2, 2.2); }
      if (q.k === 'thorn') { path([[-16, -4], [4, -5], [18, 0], [4, 5], [-16, 4], [-10, 0]]); fill('#a7d66e'); line(INK, 2.4); path([[-10, 0], [12, 0]], false); line('#5d7f3a', 2); }
      if (q.k === 'cog') { g.rotate(time * 15); g.beginPath(); for (let n = 0; n < 16; n++) { const r = n % 4 < 2 ? 17 : 12, v = n * TAU / 16; g.lineTo(Math.cos(v) * r, Math.sin(v) * r); } g.closePath(); fill('#e8b93f'); line(INK, 3); circle(0, 0, 5); fill('#3a4a94'); line(INK, 2.2); }
      if (q.k === 'ball') { g.rotate(time * 12); circle(0, 0, 10.5); fill(['#f2578c', '#ffd35c', '#28b0a8'][q.id % 3]); line(INK, 2.8); path([[-9, -2], [9, 2]], false); line('#fff', 3.4); }
      if (q.k === 'bomb') { circle(0, 0, 12); fill(Math.sin(time * 30) > 0 ? '#c42a48' : '#3a2040'); line(INK, 3); circle(-4, -4, 2.8); fill('#fff'); }
      if (q.k === 'spear') { path([[-56, 0], [16, 0]], false); line(INK, 8); path([[-56, 0], [16, 0]], false); line('#f3c54b', 4.4); path([[14, -9], [42, 0], [14, 9], [20, 0]]); fill('#eef4f8'); line(INK, 3); }
      if (q.k === 'boulder') { g.rotate(-a); g.translate(0, 4); g.rotate((q.vx < 0 ? -1 : 1) * time * 8); path([[-24, -8], [-12, -23], [8, -24], [24, -9], [23, 11], [7, 24], [-14, 22], [-25, 8]]); fill('#9aa0a8'); line(INK, 4); path([[-10, -14], [-2, -4], [-10, 6]], false); line('#6b717a', 3); path([[8, -18], [18, -10], [10, -6]]); fill('#6fa045'); }
      if (q.k === 'hammer') { g.rotate(time * 18); path([[-18, 0], [10, 0]], false); line(INK, 8); path([[-18, 0], [10, 0]], false); line('#7a4d28', 4.5); path([[6, -13], [20, -13], [20, 13], [6, 13]]); fill('#ffe27a'); line(INK, 3); }
      }
      g.restore();
      if (q.k === 'hook' && !side) toonRope(g, s.f[q.o].x + 14, s.f[q.o].y - 24, q.x - Math.cos(a) * 20, y - Math.sin(a) * 20, time); else if (q.k === 'hook') { const o = s.f[q.o]; path([[o.x, q.y + (o.y - q.y) * (side ? FLAT : 1) - (side ? 52 : 22)], [q.x, y]], false); line(INK, 6); g.setLineDash([7, 4]); path([[o.x, q.y + (o.y - q.y) * (side ? FLAT : 1) - (side ? 52 : 22)], [q.x, y]], false); line('#d8b67a', 3.4); g.setLineDash([]); }
      if (q.k === 'ice' || q.k === 'lance') { glow(q.x, y, q.k === 'lance' ? 60 : 30, '#7fe0ff', 0.6); if (Math.random() < 0.4) sparks(q.x, y, 1, '#d5f7ff', 40, 5); }
      if (q.k === 'moon') { glow(q.x, y, 74, '#a070ff', 0.6); if (Math.random() < 0.5) sparks(q.x, y, 1, '#d8c4ff', 60, 6); }
      if (q.k === 'bomb') { glow(q.x, y, 38, '#ff6b57', 0.6); sparks(q.x, y - 10, 1, '#ffd35c', 60, 4); }
      if (q.k === 'boulder' && Math.random() < 0.5) sparks(q.x, q.y, 1, '#a39a86', 60, 9);
      if (q.k === 'hammer') glow(q.x, y, 55, '#ffd75e', 0.7);
      if (q.k === 'hunter') { glow(q.x, y, 110, '#8fd16a', 0.8); sparks(q.x, y, 2, '#d2ffb0', 90, 7); }
      if (q.k === 'rocket') { sparks(q.x - Math.cos(a) * 18, y - Math.sin(a) * 18, 1, '#cfd3cc', 40, 9); glow(q.x - Math.cos(a) * 18, y - Math.sin(a) * 18, 34, '#ff9a2a', 0.9); }
      if (q.k === 'soul') { glow(q.x, y, 42, '#5fe3a1', 0.8);  if (Math.random() < 0.5) sparks(q.x, y, 1, '#5fe3a1', 30, 6); }
      if (q.k === 'fireball') { glow(q.x, y, 75, '#ff7a22', 0.95);  sparks(q.x, y, 1, '#ff9a2a', 60, 8); }
    }, 32);
    if (!side) { s.f.forEach((f) => { if (f.flame > 0 && f.dead <= 0) toonFlames(g, f.x, f.y - 20, f.in.a, time); }); film('sky', 0.03, zones.length, () => { for (const z of zones) { g.save(); toonSky(g, z, time, s.f[z.o]); g.restore(); } }); }
    s.f.forEach((f) => { if (f.flame > 0 && f.dead <= 0 && side) { for (let i = 0; i < 3; i++) { const a = f.in.a + (Math.random() - 0.5) * 0.62, v = 420 + Math.random() * 170; bits.push({ x: f.x + Math.cos(a) * 32, y: f.y - 20 + Math.sin(a) * 32, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.3 + Math.random() * 0.12, color: ['#ffe27a', '#ff9a2a', '#e2451f'][i], s: 13, grow: 1 }); } glow(f.x + Math.cos(f.in.a) * 110, f.y - 20 + Math.sin(f.in.a) * 110, 150, '#ff7a22', 0.45); } if (f.dash > 0 && f.dead <= 0 && side) sparks(f.x, f.y - 20, 2, f.cls === 1 ? '#eef3f2' : f.cls === 3 || f.cls === 8 ? '#ff9a2a' : f.cls === 9 ? '#8fe9ff' : f.cls === 11 ? '#7a2f52' : '#cfd3cc', 50, 10); });
  } else for (let r = 0; r < ROWS; r++) walls(r);

  fx = fx.filter((q) => (q.age += dt) < q.life);
  const seen = fx.filter((q) => q.pts || q.tx !== undefined || inView(q.x, q.y, (q.r || 0) + 260, 1000)); film('fx', 0.03, seen.length, () => { for (const q of seen) { if (side) { g.save(); const drawn = fxArt(g, q, q.age / q.life, art()); g.restore(); if (drawn) continue; } else { g.save(); const drawn = toonFx(g, q, q.age / q.life, s); g.restore(); if (drawn) continue; } const tallFx = side && ['spike', 'roots', 'jackpop'].includes(q.k); g.save(); if (tallFx) { stand(q.x, q.y); g.translate(-q.x, -q.y); } else if (side && !['boom', 'holy', 'go'].includes(q.k)) g.translate(0, -34 / FLAT);
    const u = q.age / q.life; g.globalAlpha = 1 - u;
    if (q.k === 'slash') { const f = q.flip ? -1 : 1, st = q.a - 1.2 * f, en = q.a + 1.2 * f * Math.min(1, u * 3 - 0.2); g.beginPath(); g.arc(q.x, q.y - 18, q.r, st, en, f < 0); g.lineCap = 'round'; line(q.big ? '#ffd35c' : '#ffffff', (q.big ? 26 : 17) * (1 - u)); }
    if (q.k === 'cut') { const c = Math.cos(q.a) * 75, d = Math.sin(q.a) * 75; path([[q.x - c, q.y - 20 - d], [q.x + c, q.y - 20 + d]], false); g.lineCap = 'round'; line('#fff', 11 * (1 - u)); }
    if (q.k === 'boom') { circle(q.x, q.y, q.r * (0.5 + 0.55 * Math.sqrt(u))); line('#fff3c4', 14 * (1 - u)); glow(q.x, q.y, q.r * 2, '#ff8a2a', 1 - u); if (u < 0.25) { circle(q.x, q.y, q.r * 0.7); fill('#fff3c4'); } }
    if (q.k === 'ring' || q.k === 'nova' || q.k === 'quake' || q.k === 'stop') { circle(q.x, q.y - 15, q.r * u); line(q.color, 8 * (1 - u)); if (q.k === 'stop') { circle(q.x, q.y - 15, q.r * 0.7 * u); line('#aab8ff', 8 * (1 - u)); } }
    if (q.k === 'spin') { for (const o of [0, 2.1, 4.2]) { const a = u * 8 + o; g.beginPath(); g.arc(q.x, q.y - 18, q.r * 0.85, a, a + 1.5); g.lineCap = 'round'; line('#fff', 16 * (1 - u)); } }
    if (q.k === 'holy') { g.fillStyle = '#fff3c4'; g.fillRect(q.x - q.r * 0.75 * (1 - u), q.y - 900, q.r * 1.5 * (1 - u), 900); circle(q.x, q.y, q.r); fill('#ffe27a90'); glow(q.x, q.y, q.r * 1.8, '#ffd75e', 1 - u); }
    if (q.k === 'zap') { // jagged lightning, redrawn differently every frame
      g.lineCap = 'round'; for (const [c, w] of [['#2a9fc2', 11], ['#8fe9ff', 6], ['#fff', 2.5]]) { g.beginPath(); q.pts.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [u0, v0] = q.pts[i - 1], n = Math.max(2, Math.round(Math.hypot(x - u0, y - v0) / 30)); for (let j = 1; j < n; j++) { const o = Math.sin(j * 12.9 + Math.floor(q.age * 30) * 4.1 + i) * 11, l = Math.hypot(x - u0, y - v0) || 1; g.lineTo(u0 + (x - u0) * j / n - (y - v0) / l * o, v0 + (y - v0) * j / n + (x - u0) / l * o); } g.lineTo(x, y); }); line(c, w * (1 - u * 0.6)); }
      const [x, y] = q.pts.at(-1); glow(x, y, 60, '#7fe0ff', 1 - u);
    }
    if (q.k === 'thrust') { const l = q.r * Math.min(1, u * 3); g.save(); g.translate(q.x, q.y - 20); g.rotate(q.a); path([[20, -9 * (1 - u)], [l + 22, 0], [20, 9 * (1 - u)]]); fill('#ffffffc0'); path([[30, 0], [l + 30, 0]], false); g.lineCap = 'round'; line('#8fd4ff', 5 * (1 - u)); g.restore(); }
    if (q.k === 'gust') { g.save(); g.translate(q.x, q.y - 15); g.rotate(q.a); g.lineCap = 'round'; for (let n = 0; n < 4; n++) { const r = 40 + u * 200 - n * 24; if (r > 20) { g.beginPath(); g.arc(0, 0, r, -0.8 + n * 0.06, 0.8 - n * 0.06); line(n % 2 ? '#fff' : '#bfe6ff', 11 * (1 - u)); } } g.restore(); }
    if (q.k === 'spike') { const h = 46 * Math.min(1, u * 6); for (const [x, k] of [[-22, 0.7], [18, 0.75], [-2, 1]]) { path([[q.x + x - 13, q.y + 8], [q.x + x + 2, q.y + 8 - h * k * 1.25], [q.x + x + 14, q.y + 8]]); fill('#9aa0a8'); line(INK, 3); } }
    if (q.k === 'roots') { const h = Math.min(1, u * 5); g.lineCap = 'round'; for (let n = 0; n < 9; n++) { const a = n * 0.7, d = n ? q.r * 0.62 : 0, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d * 0.85, b = Math.sin(n * 3) * 14; for (const [c, w] of [[INK, 11], ['#8a5a33', 6]]) { g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + b, y - 18 * h, x - b * 0.6, y - 40 * h); line(c, w); } path([[x - b * 0.6, y - 40 * h], [x - b * 0.6 + 9, y - 48 * h], [x - b * 0.6 + 12, y - 38 * h]]); fill('#7fb84a'); line(INK, 1.8); } }
    if (q.k === 'jackpop') { const h = 58 * Math.min(1, u * 6) + Math.sin(q.age * 40) * 6 * (1 - u); g.lineCap = 'round'; g.beginPath(); for (let n = 0; n <= 10; n++) g.lineTo(q.x + (n % 2 ? 7 : -7), q.y - 8 - h * n / 10); line(INK, 6); line('#dbe5e8', 3); circle(q.x, q.y - 16 - h, 15); fill('#fff9ef'); line(INK, 3); circle(q.x - 5, q.y - 19 - h, 2.5); fill(INK); circle(q.x + 5, q.y - 19 - h, 2.5); fill(INK); circle(q.x, q.y - 15 - h, 3.4); fill('#f2445e'); g.beginPath(); g.arc(q.x, q.y - 14 - h, 8, 0.3, 2.8); line('#c42a48', 3); }
    if (q.k === 'rewind') { path([[q.x, q.y - 20], [q.tx, q.ty - 20]], false); g.setLineDash([12, 10]); g.lineDashOffset = q.age * 200; line('#aab8ff', 7 * (1 - u)); g.setLineDash([]); for (const [x, y] of [[q.x, q.y], [q.tx, q.ty]]) { circle(x, y - 20, 40 * (0.5 + u * 0.5)); line('#e8d29a', 5 * (1 - u)); } }
    if (q.k === 'go') { circle(q.x, q.y, 22 * (1 - u) + 4); line('#8fd16a', 4); }
    g.restore();
  } });
  g.globalAlpha = 1;
  bits = bits.filter((q) => (q.t += dt) < q.l);
  for (const q of bits) { const u = q.t / q.l; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.96; q.vy *= 0.96; g.globalAlpha = q.grow ? 0.8 * (1 - u * u) : 1; g.fillStyle = q.color; const z = q.grow ? 4 + q.s * u : q.s * (1 - u); if (side) { const p = puff(q.color, q.grow || dusty(q.color)); g.drawImage(p, q.x - z * 1.8, q.y - 32 / FLAT - z * 1.8 / FLAT, z * 3.6, z * 3.6 / FLAT); continue; } else if (z > 0 && inView(q.x, q.y, 30)) g.drawImage(dot(q.color), q.x - z, q.y - z, z * 2, z * 2); }
  g.globalAlpha = 1;
  if (coins.length) purse(p, dt, time);
  words = words.filter((q) => (q.t += dt) < (q.hit !== undefined ? 0.95 : 0.75));
  for (const q of words) {
    if (q.hit !== undefined) { const pop = calm ? 1 : 1 + 0.55 * Math.max(0, 1 - q.t / 0.13); g.globalAlpha = Math.min(1, (0.95 - q.t) * 4); upright(q.x, q.y, 1, () => text(String(Math.max(1, Math.round(q.n))), q.x, q.y - 62 - q.up - 48 * Math.sqrt(q.t), q.size * pop * (side ? 1.3 : 1), q.color, 900), 45); continue; } g.globalAlpha = Math.min(1, (0.75 - q.t) * 4); upright(q.x, q.y, 1, () => text(q.text, q.x, q.y - 55 - q.t * 45, side ? q.size * 1.35 : q.size, q.color), 45); } g.globalAlpha = 1;
  if (side) { g.restore(); if (!calm) air(g, MAPS[MAP].look, time, cam.x, w / 2 / k); } g.restore(); if (!side) weather(time, w, h, cam.x * k, cam.y * k);
  if (!s) { g.fillStyle = '#16211f90'; g.fillRect(0, 0, w, h); return; }
  if (p && p.dead <= 0 && p.hurt < 0.35) { const v = g.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.65); v.addColorStop(0, '#c23b2e00'); v.addColorStop(1, '#c23b2e'); g.globalAlpha = (0.35 - p.hurt) * 1.4; g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  if (p && !touch) { const o = 9 + p.heat * 14; for (const [c, l] of [[INK, 6], ['#fff', 3]]) { g.beginPath(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(aim.x + x * o, aim.y + y * o); g.lineTo(aim.x + x * (o + 9), aim.y + y * (o + 9)); } g.lineCap = 'round'; line(c, l); } }
  // Arrows at the screen edge point to whatever matters in this mode.
  const goals = []; if (s.hill) goals.push([s.hill, '#ffe27a']); if (s.altar) goals.push([s.altar, '#b79cff']); if (s.crystal) goals.push([s.crystal, '#8fe9ff']);
  if (s.story?.open) goals.push([GATE, '#ffe27a']); else if (s.story && s.minions.filter((m) => m.o === -1).length < 4) for (const m of s.minions) if (m.o === -1) goals.push([m, '#ff6b57']); // the last few
  for (const m of s.minions) if (m.k === 'dragon' || MINI[m.k]) goals.push([m, '#ff6b57']); s.f.forEach((f, i) => { if (i !== me && ((MODES[s.mode].coop && f.dead > 0) || (f.big && f.dead <= 0))) goals.push([f, f.big ? '#ff8a5c' : '#a8ec86']); });
  if (p) for (const [o, c] of goals) {
    const x = (o.x - cam.x) * k, y = side ? (BACK + (o.y - TOP) * FLAT - 50 - cam.y) * k : (o.y - 20 - cam.y) * k, mx = w / 2 - 50, my = h / 2 - 70; if (Math.abs(x) < mx && Math.abs(y) < my) continue;
    const u = Math.min(mx / Math.abs(x || 1), my / Math.abs(y || 1)); g.save(); g.translate(w / 2 + x * u, h / 2 + y * u); g.rotate(Math.atan2(y, x)); path([[22, 0], [-12, -15], [-4, 0], [-12, 15]]); fill(c); line(INK, 4); g.restore();
  }
  const big = Math.min(84, w / 11), title = (t, z) => { g.font = `700 ${z}px Copperplate, Papyrus, Georgia, serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = z * 0.16; g.strokeText(t, w / 2, h * (side ? (h < 480 ? 0.52 : 0.42) : 0.32)); g.fillStyle = '#ffe3a0'; g.fillText(t, w / 2, h * (side ? (h < 480 ? 0.52 : 0.42) : 0.32)); };
  if (s.phase === 'intro') {
    const q = s.story && questOf(s.story.id), name = q ? q.name : MAPS[MAP].name, tip = q ? `${s.story.hard ? 'Hard. ' : ''}Level ${levelOf(q, s.story.hard)}` : coop(s) ? MODES[s.mode].short : MAPS[MAP].tip;
    title(String(Math.max(1, Math.ceil(s.t))), big * 1.5);
    const z = Math.min(40, w / 20, side ? h * 0.07 : 99), y = h * (side ? (h < 480 ? 0.52 : 0.42) : 0.32) + big * 0.35 + z; g.textAlign = 'center'; g.strokeStyle = INK; g.font = `700 ${z}px Copperplate, Papyrus, Georgia, serif`; g.lineWidth = z * 0.2; g.fillStyle = '#fff'; const bare = touch && !q && coop(s); if (!bare) { g.strokeText(name, w / 2, y); g.fillText(name, w / 2, y); } text(tip, w / 2, bare ? y - z * 0.2 : y + z * 0.85, Math.max(bare ? 20 : 13, z * 0.48), '#ffe3a0', 700); // co-op on a phone: just the countdown and what to do
  }
  if (banner && (banner.t += dt) < banner.secs) title(banner.text, big * Math.min(1, 17 / banner.text.length) * (touch && !side && coop(s) ? 0.55 : 1) * (1 + Math.max(0, 0.1 - banner.t) * 4));
}
