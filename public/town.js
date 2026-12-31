// The town of story mode: everyone in it sees each other walk about and talk. Quests, the shop and friends are places you walk to.
import { pad } from './touch.js';
import { CLASSES, UP, DOWN, LEFT, RIGHT } from './sim.js';
import { keyMap } from './binds.js';
import { W } from './map.js';
import { drawHero } from './heroes.js';
import { topOf, bodyOf } from './heromoves.js';
import { floorY, depth } from './view.js';
import { townThings } from './painted.js';
import { townView, toFloor, portrait } from './draw.js';
import { CAST, QUESTS, levelOf } from './story.js';
import { bust, hero, fetchHero, openTale } from './tale.js';
import { addButton } from './pals.js';
import { user, signIn } from './account.js';

const $ = (id) => document.getElementById(id), INK = '#1d2a2b', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let x, on = false, ws = null, me = null, folk = new Map(), bubbles = new Map(), dest = null, then = null, sent = '', sentAt = 0, near = null, tip = 0, retry = 0, hidden = new Set(), camX = 900; const keys = new Set();
const el = (...a) => x.el(...a), btn = (text, cls, click) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = click; return b; };
export const inTown = () => on;

const TIPS = ['Monsters with red names go for anyone who comes close. The others leave you alone until you hit them.', 'Beaten monsters come back after a while. Stay and hunt for gold and EXP, or take the gate when it opens.', 'Glowing circles on the ground heal you. Step on one when a fight goes badly.', 'Red marks on the ground mean something is about to land there. Step out of them!', 'Every fighter has their own level and their own gear, so try a few before you settle.', 'Hard quests pay three times the coins. Bring a friend.', 'If you fall, a friend can stand next to you to get you back up.', 'Clear a quest for the first time and it pays double.'];
const talk = (who, text, ...buttons) => { const c = document.createElement('canvas'); c.width = c.height = 120; bust(c, who); const b = el('b', '', who); $('w-talk').replaceChildren(c, el('div', '', el('p', '', b, text), el('div', 'row', ...buttons, btn('Bye', '', hush)))); $('w-talk').hidden = false; $('w-card').hidden = true; bubbles.delete(who); x.chime(330, 392); $('w-talk').querySelector('button').focus(); };
const hush = () => { $('w-talk').hidden = $('w-card').hidden = true; document.activeElement?.blur?.(); };
const NPCS = [
  { name: 'Bram', x: 1068, y: 545, label: 'Talk to Bram', act() { const h = hero(), q = QUESTS.find((o) => !h.cleared.includes(o.id)); talk('Bram', q ? q.brief[0] === 'Bram' ? q.brief[1] : `${q.name} is next. It is meant for level ${levelOf(q, false)} and up. Ready?` : 'You have been down every road I know. Try them again on Hard, and I will ask around about that mould.', btn('See the quests', 'gold', () => go('map'))); } },
  { name: 'Pim', x: 560, y: 470, label: 'Talk to Pim', act() { talk('Pim', `Welcome to the armoury! I have six sets made just for the ${CLASSES[hero().cls].name}. Trying things on is free.`, btn('Look at the shop', 'gold', () => go('gear'))); } },
  { name: 'Wren', x: 1385, y: 480, label: 'Talk to Wren', act() { talk('Wren', TIPS[tip++ % TIPS.length], btn('Another tip', 'gold', () => NPCS[2].act())); } },
];
const SPOTS = [...NPCS, { x: 454, y: 392, label: 'Go into the armoury', act: () => go('gear') }, { x: 1180, y: 512, label: 'Read the quest board', act: () => go('map') }, { x: 1516, y: 392, label: 'Friends in the tavern', act: () => pals() }];
const pals = () => { if (user) $('topals').click(); else signIn(enter); };
const go = (part) => { hush(); keys.clear(); dest = null; openTale(part); };

// ---------- coming and going ----------
export async function enter() {
  const fresh = !on; on = true; x.show('town'); hush(); keys.clear(); dest = null; if (fresh) { $('sidelog').replaceChildren(); line('', 'Welcome to Rabble Town. Bram has work for you.'); me = { x: 850 + Math.random() * 130, y: 650 + Math.random() * 60, left: false, vx: 0, vy: 0 }; camX = me.x; }
  await fetchHero(); if (!on) return; paint(); if (!ws) join(); else send({ t: 'look', cls: hero().cls });
}
export function exit() { on = false; clearTimeout(retry); const w = ws; ws = null; w?.close(); folk.clear(); bubbles.clear(); hush(); }
const send = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function join() {
  clearTimeout(retry); const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`); sent = '';
  w.onopen = () => w.send(JSON.stringify({ t: 'town', name: $('name').value, cls: hero().cls, x: Math.round(me.x), y: Math.round(me.y) }));
  w.onclose = () => { if (ws !== w) return; ws = null; folk.clear(); count(); if (on) retry = setTimeout(join, 4000); }; // you can still walk about alone
  w.onmessage = (e) => {
    if (ws !== w) return; const m = JSON.parse(e.data);
    if (m.town) { folk = new Map(m.town.folk.map((p) => [p.id, arrive(p)])); me.id = m.town.you; me.name = m.town.name; }
    if (m.come) { const p = folk.get(m.come.id); folk.set(m.come.id, p ? Object.assign(p, m.come, { x: p.x, y: p.y, tx: m.come.x, ty: m.come.y }) : arrive(m.come)); }
    if (m.gone) { folk.delete(m.gone); bubbles.delete(m.gone); }
    if (m.at) for (const [id, px, py, left] of m.at) { const p = folk.get(id); if (p) { p.tx = px; p.ty = py; p.left = !!left; } }
    if (m.said) { const p = folk.get(m.said.id), own = m.said.id === me.id; if (own || (p && !hidden.has(p.id))) { line(own ? me.name : p.who ?? p.name, m.said.text, own); bubble(m.said.id, m.said.text); } }
    count();
  };
}
const arrive = (p) => ({ ...p, tx: p.x, ty: p.y, vx: 0, vy: 0 }), count = () => { $('w-count').textContent = !ws ? 'Connecting\u2026' : folk.size ? `${folk.size + 1} players in town` : 'Nobody else is in town right now'; };
const bubble = (id, text) => bubbles.set(id, { text, until: performance.now() + 3500 + text.length * 60 });
export function line(by, text, you) { const log = $('sidelog'); log.append(by ? el('li', you ? 'you' : '', el('b', '', by + ': '), text) : el('li', 'news', text)); while (log.children.length > 40) log.firstChild.remove(); log.scrollTop = 1e6; }
export const say = (text) => send({ t: 'say', text });
export const numbered = (name) => { const [a, b] = name.split('#'); return b ? [a, el('span', 'num', '#' + b)] : [a]; }; // the number after a name is smaller
function paint() { // your corner of the screen
  const h = hero(), c = $('w-face'); portrait(c, h.cls, 1, 'face', h.gear, 1, true); $('w-name').replaceChildren(...numbered(user ? `${user.name}#${user.tag}` : $('name').value.trim() || 'Player')); $('w-lv').textContent = `Level ${h.lv} ${CLASSES[h.cls].name}`;
  $('w-exp').firstChild.style.width = h.pct + '%'; $('w-coins').textContent = h.coins.toLocaleString('en'); $('w-pals').textContent = user ? 'Friends' : 'Sign in'; count();
}
function card(p) { // another player, clicked on
  const c = document.createElement('canvas'); c.width = c.height = 120; portrait(c, p.cls, 1, 'face', p.gear, 1, true); const off = hidden.has(p.id), add = addButton(p.who);
  $('w-card').replaceChildren(c, el('div', '', el('p', '', el('b', '', ...numbered(p.who ?? p.name)), `Level ${p.lv} ${CLASSES[p.cls].name}`), el('div', 'row', ...(add ? [add] : []), btn(off ? 'Show their messages' : 'Hide their messages', '', () => { if (off) hidden.delete(p.id); else { hidden.add(p.id); bubbles.delete(p.id); } card(p); }), btn('Close', '', hush)))); $('w-card').hidden = false; $('w-talk').hidden = true;
}

// ---------- walking ----------
const BLOCKS = [[935, 552, 158, 72], [1180, 490, 74, 26], [70, 490, 100, 48], [1745, 490, 100, 48], [300, 518, 36, 20], [640, 488, 34, 20], [1662, 640, 22, 16]]; // fountain, board, trees, barrels, sign
function keepOut(p) {
  for (const [a, b, rx, ry] of BLOCKS) { const dx = (p.x - a) / (rx + 16), dy = (p.y - b) / (ry + 10), d = Math.hypot(dx, dy); if (d < 1) { const k = d < 0.01 ? 1 : 1 / d; p.x = a + (d < 0.01 ? 1 : dx) * k * (rx + 16); p.y = b + dy * k * (ry + 10); } }
  p.x = Math.max(30, Math.min(W - 24, p.x)); p.y = Math.max(382, Math.min(825, p.y));
}
const STEP = { [LEFT]: [-1, 0], [RIGHT]: [1, 0], [UP]: [0, -1], [DOWN]: [0, 1] }, wayOf = (code) => STEP[keyMap('wasd')[code]];
const free = () => on && !$('town').hidden;
function walk(dt, now) {
  let dx = 0, dy = 0; if (free() && pad.on) { dx = Math.cos(pad.a); dy = Math.sin(pad.a); if (!$('w-talk').hidden || !$('w-card').hidden) hush(); } else if (free()) for (const k of keys) { const [x, y] = wayOf(k) ?? [0, 0]; dx += x; dy += y; }
  if (dx || dy) dest = then = null; else if (dest && free()) { dx = dest.x - me.x; dy = dest.y - me.y; if (Math.hypot(dx, dy) < 9) { dx = dy = 0; dest = null; } }
  const d = Math.hypot(dx, dy), v = d ? 290 : 0, was = { x: me.x, y: me.y }; me.vx = d ? dx / d * v : 0; me.vy = d ? dy / d * v : 0; if (Math.abs(me.vx) > 20) me.left = me.vx < 0; me.x += me.vx * dt; me.y += me.vy * dt; keepOut(me);
  if (dest && Math.hypot(me.x - was.x, me.y - was.y) < v * dt * 0.2) { me.stuck = (me.stuck ?? 0) + dt; if (me.stuck > 0.25) { dest = null; me.stuck = 0; } } else me.stuck = 0;
  near = free() ? SPOTS.map((s) => ({ s, d: Math.hypot(s.x - me.x, (s.y - me.y) * 0.75) })).filter((o) => o.d < 115).sort((a, b) => a.d - b.d)[0]?.s ?? null : null;
  if (then && (!dest || near === then)) { const s = then; then = dest = null; if (Math.hypot(s.x - me.x, s.y - me.y) < 125) s.act(); }
  const label = near && $('w-talk').hidden ? near.label : ''; if ($('w-near').dataset.label !== label) { $('w-near').dataset.label = label; $('w-near').hidden = !label; $('w-near').replaceChildren(label, el('kbd', '', 'F')); }
  if (free() && me.x > W - 40) { me.x = W - 190; dest = null; go('map'); } // the road out of town
  const at = `${Math.round(me.x)},${Math.round(me.y)},${+me.left}`; if (at !== sent && now - sentAt > 0.1 && ws?.readyState === 1) { sent = at; sentAt = now; send({ t: 'at', x: Math.round(me.x), y: Math.round(me.y), left: me.left }); }
}

// ---------- the picture ----------
function wrap(g, text, max) { const out = ['']; for (const w of text.split(' ')) { let word = w; while (g.measureText(word).width > max) { let n = word.length; while (g.measureText(word.slice(0, n)).width > max) n--; if (out.at(-1)) out.push(''); out[out.length - 1] = word.slice(0, n); out.push(''); word = word.slice(n); } const next = out.at(-1) ? out.at(-1) + ' ' + word : word; if (g.measureText(next).width > max) out.push(word); else out[out.length - 1] = next; } return out.filter(Boolean).slice(0, 5); }
function balloon(g, px, py, text) {
  g.font = '600 18px "Avenir Next","Trebuchet MS",sans-serif'; const rows = wrap(g, text, 250), w = Math.max(34, ...rows.map((r) => g.measureText(r).width)) + 24, h = rows.length * 23 + 17, X = Math.max(camX - half + 6, Math.min(camX + half - 6 - w, px - w / 2)), Y = Math.max(6, py - h - 14);
  g.beginPath(); g.roundRect(X, Y, w, h, 9); g.moveTo(px - 8, Y + h - 1); g.lineTo(px + 1, Y + h + 13); g.lineTo(px + 10, Y + h - 1); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fffaf0'; g.fill(); g.fillStyle = INK; g.textAlign = 'left'; rows.forEach((r, i) => g.fillText(r, X + 12, Y + 25 + i * 23));
}
let half = 640;
const grow = (cls) => (cls === 17 ? 1.45 : 1.06), tallOf = (cls) => topOf(cls) * bodyOf(cls) * grow(cls) + 26; // a little larger in town than in a fight
function person(g, text, p, time, top) {
  const px = p.x, py = floorY(p.y), k = depth(p.y) * 1.08; g.save(); g.translate(px, py); g.scale(k, k); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, 1, 26, 8, 0, 0, 7); g.fill();
  if (p === me) { g.strokeStyle = '#ffffffb0'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 1, 29, 10, 0, 0, 7); g.stroke(); }
  const s = grow(p.cls); g.save(); g.scale(s, s); drawHero(g, { cls: p.cls, in: { a: p.left ? Math.PI - 0.06 : 0.06 }, vx: p.vx, vy: p.vy, swing: 0, guard: 0, combo: 0, cd: [0, 0, 0, 0, 0], stun: 0, gear: p.gear, who: 'p' + (p.npc ? p.name : p === me ? 'me' : p.id) }, time); g.restore(); g.restore();
  top.push(() => { const y = py - (tallOf(p.cls) + (p.gear?.[2] >= 0 ? 12 : 0)) * k; if (p.npc) { text(p.name, px, y, 18, '#ffd35c'); if (p.name === 'Bram' && hero().cleared.length < QUESTS.length && !near?.npc) { const b = calm ? 0 : Math.sin(time * 4) * 4; text('!', px, y - 24 + b, 46, '#ffd35c', 900); } }
    else { text(p.who ?? p.name, px, y, 16, p === me ? '#a8dcff' : '#ffffff', 700); text(`Lv ${p.lv ?? 1}`, px, y + 14, 12, '#ffe3a0', 700); }
    const say = bubbles.get(p.npc ? p.name : p.id); if (say) { if (performance.now() > say.until) bubbles.delete(p.npc ? p.name : p.id); else balloon(g, px, y - 14, say.text); } });
}
const CHAT = [['Pim', 'Swords, staffs, silly hats!'], ['Wren', 'Need a tip? Come over here.'], ['Bram', 'Goblins have the old road. Anyone brave?'], ['Pim', 'Try before you buy!'], ['Wren', 'I counted nine wolves last night.'], ['Bram', 'A piece of the crown is out there somewhere.']]; let chat = 0, chatAt = 4;
let still = 0; export const townStill = () => still > 0.6; // nobody has moved for a moment
export function townFrame(dt, time) {
  walk(dt, time); const h = hero(); Object.assign(me, { cls: h.cls, gear: h.gear, lv: h.lv, name: me.name ?? $('w-name').textContent }); camX += (me.x - camX) * (1 - Math.exp(-dt * 6)); still = Math.abs(me.x - camX) > 1.5 || Math.hypot(me.vx ?? 0, me.vy ?? 0) > 5 || [...folk.values()].some((p) => Math.hypot(p.tx - p.x, p.ty - p.y) > 1.5) ? 0 : still + dt;
  if (time > chatAt) { if (chatAt > 4) { const [who, text] = CHAT[chat++ % CHAT.length]; bubble(who, text); } chatAt = time + 7; }
  for (const p of folk.values()) { const e = 1 - Math.exp(-dt * 9), dx = (p.tx - p.x) * e, dy = (p.ty - p.y) * e; p.x += dx; p.y += dy; p.vx = dx / Math.max(dt, 0.001); p.vy = dy / Math.max(dt, 0.001); }
  camX = townView(camX, time, (g, text, halfWidth) => {
    half = halfWidth; const top = [], see = (o) => Math.abs(o.x - camX) < half + 220;
    [...townThings(time, calm).map((o) => ({ ...o, d: () => o.draw(g) })), ...[...folk.values(), me, ...NPCS.map((n) => Object.assign(n, { npc: true, cls: CAST[n.name].cls, vx: 0, vy: 0, left: me.x < n.x }))].map((p) => ({ x: p.x, y: p.y, d: () => person(g, text, p, time, top) }))].filter(see).sort((a, b) => a.y - b.y).forEach((o) => o.d());
    if (dest) { g.strokeStyle = '#ffffffc0'; g.lineWidth = 3; g.beginPath(); g.ellipse(dest.x, floorY(dest.y), 15, 7, 0, 0, 7); g.stroke(); } top.forEach((d) => d());
  });
}

export function setupTown(tools) {
  x = tools; if (matchMedia('(pointer: coarse)').matches) $('sidetext').placeholder = 'Say something'; $('w-map').onclick = () => go('map'); $('w-gear').onclick = $('w-me').onclick = () => go('gear'); $('w-pals').onclick = pals; $('w-out').onclick = () => { exit(); x.show('home'); }; $('w-near').onclick = () => near?.act();
  addEventListener('keydown', (e) => {
    if (!free() || e.metaKey || e.ctrlKey || e.target.matches?.('input, select, textarea')) return;
    if (wayOf(e.code)) { e.preventDefault(); keys.add(e.code); if (!$('w-talk').hidden || !$('w-card').hidden) hush(); } else if (e.code === 'KeyF' && near) { e.preventDefault(); if (!e.repeat) near.act(); } else if (e.code === 'Escape') hush();
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  $('c').addEventListener('pointerdown', (e) => {
    if (!free()) return; document.activeElement?.blur?.(); hush(); const to = toFloor(e.clientX, e.clientY), hit = (p) => { const k = depth(p.y) * 1.08, f = toFloor(e.clientX, e.clientY, 0), dy = (floorY(p.y) - floorY(f.y)) / k; return Math.abs(f.x - p.x) < 36 && dy > -14 && dy < tallOf(p.cls) + 16; };
    const npc = NPCS.find(hit), who = [...folk.values()].sort((a, b) => b.y - a.y).find(hit); if (who && !npc) { card(who); return; }
    if (npc) { if (Math.hypot(npc.x - me.x, npc.y - me.y) < 125) { npc.act(); return; } then = npc; dest = { x: npc.x + (me.x < npc.x ? -70 : 70), y: npc.y + 12 }; return; }
    then = SPOTS.slice(3).find((s) => Math.hypot(s.x - to.x, (s.y - to.y) * 0.6) < 60 || (to.y < 385 && Math.abs(s.x - to.x) < 90)) ?? null; dest = { x: Math.max(40, Math.min(W - 30, to.x)), y: Math.max(385, Math.min(822, to.y)) };
  });
}
