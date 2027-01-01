import { UP, DOWN, LEFT, RIGHT, FIRE, E, GO, BITS, PREVIEW, MAX, CLASSES, step, visible, assist } from './sim.js';
import { MODES, UPGRADES, PICKS, coop } from './modes.js';
import { scene } from './scenes.js';
import { setStage, openStage, pocket } from './stage.js';
import { badge } from './badges.js';
import { MAPS, clear, walk as steer, collide } from './map.js';
import { draw, portrait, say, wound, fell, fellHero, sparks, kick, announce, effect, spill, resetDraw, cam, mapPicture, toFloor, TEAM } from './draw.js';
import { play, fetchSong, setVolume, dip, heat } from './music.js';
import { setup } from './account.js';
import { flag } from './countries.js';
import { questOf, levelOf, strength, drop, progress } from './story.js';
import { hero, setupTale, animate, lobbyTale, setPrize, clearPrize, paintPrize, bust } from './tale.js';
import { setupTown, enter as enterTown, exit as exitTown, inTown, townFrame, townStill, line as sideLine, say as townSay, numbered } from './town.js';
import { painted as storyArt } from './painted.js';
import { setupPals, addButton, refreshPals } from './pals.js';
import { CAST } from './story.js';
import { GATE } from './saga.js';
import { MINI, INFO, WAVES, nameOf, freshOn } from './horde.js';
import { raidShow } from './raid.js';
import { setupTouch, thumbPad, aimFor, aiming, firing, paintKeys, reset as liftThumbs, pad } from './touch.js';
import { icon } from './icons.js';
import { keyMap, abilityKeys, moveKeys, setupBinds, closeBinds } from './binds.js';

const $ = (id) => document.getElementById(id);
const load = (k, d) => { try { return localStorage.getItem('bb_' + k) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('bb_' + k, v); } catch {} };
let ws = null, S = null, me = -1, seq = 0, pending = [], off = [], lob = null, ac, bus, muted = false;
let touch = matchMedia('(pointer: coarse)').matches;
let scheme = load('controls', 'wasd');
const KEYS = () => (touch ? ['Hold', '1', '2', '3', 'Ultimate'] : abilityKeys(scheme));

// ---------- lobby ----------
$('name').value = load('name', '');
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
{ // the fighters lined up across the top of the menu
  const g = $('heroes').getContext('2d'), c = document.createElement('canvas'); c.width = 260; c.height = 300;
  [17, 13, 4, 9, 12, 16, 6, 11, 5].forEach((k, i) => { portrait(c, k, 2.15, 0.7); g.drawImage(c, i * 184 + 6, 0); });
  g.fillStyle = '#35564c70'; g.fillRect(0, 0, 1720, 300); // the back row stands in shade
  [7, 14, 1, 8, 3, 0, 10, 15, 2].forEach((k, i) => { portrait(c, k, 2.35, 0.96); g.drawImage(c, i * 184 - 32, 0); });
}
const tagOf = (k) => MODES[k].coop ? 'Team up' : k === 'giant' ? '4 against 1' : 'Solo';
function modeTile(k, name, tag, click) { // a wide picture tile, used on the home page and in the lobby
  const b = document.createElement('button'), c = document.createElement('canvas'), d = document.createElement('span'), s = document.createElement('small');
  b.type = 'button'; b.dataset.mode = k; c.width = 240; c.height = 120; scene(c, k, 1.2); s.textContent = tag; d.append(name, s); b.append(c, d); b.onclick = click; return b;
}
let want = load('want', 'any'); if (!Object.keys(MODES).includes(want)) want = 'any';
const setWant = (k) => { want = k; save('want', k); for (const b of $('want').children) b.setAttribute('aria-pressed', b.dataset.mode === k); setStage(k); };
$('want').append(modeTile('any', 'Any mode', 'Fastest to find a match', () => setWant('any')), ...Object.entries(MODES).map(([k, m]) => modeTile(k, m.name, tagOf(k), () => setWant(k)))); setWant(want);
scene($('gang'), 'gang', 1.2);
const tall = () => !!S?.story; // story mode's painted effects take a little longer to play out
function wholeBody(v, cls) { // head to toe, weapon included, as large as the card allows
  const big = document.createElement('canvas'); big.width = 700; big.height = 420; portrait(big, cls, 3, 0.85);
  const px = big.getContext('2d').getImageData(0, 0, 700, 420).data; let l = 700, r = 0, t = 420, b = 0;
  for (let y = 0; y < 420; y += 2) for (let x = 0; x < 700; x += 2) if (px[(y * 700 + x) * 4 + 3] > 60) { l = Math.min(l, x); r = Math.max(r, x + 2); t = Math.min(t, y); b = Math.max(b, y + 2); }
  v.width = 320; v.height = 240; const w = r - l, h = b - t, k = Math.min(304 / w, 224 / h, 1); v.getContext('2d').drawImage(big, l, t, w, h, (320 - w * k) / 2, 233 - h * k, w * k, h * k);
}
const grow = () => { const z = Math.max(1, Math.min(1.7, innerWidth / 1200, innerHeight / 850)); document.documentElement.style.setProperty('--z', z.toFixed(3)); document.documentElement.style.setProperty('--u', Math.max(0.84, Math.min(1.4, innerHeight / 410, innerWidth / 700)).toFixed(3)); document.documentElement.classList.toggle('wide', innerWidth / z >= 1330); }; // menus fill bigger screens
addEventListener('resize', grow); grow();
$('quick').onclick = () => connect({ t: 'quick', mode: want });
async function countPlayers() {
  if ($('home').hidden || document.hidden) return;
  try { const { players: n, town } = await (await fetch('/status')).json(); $('tale-open').querySelector('small').dataset.town = town ? `${town} in town now` : ''; $('count').textContent = (n ? `${n} ${n === 1 ? 'player' : 'players'} online now.` : 'Nobody else is online right now.') + (LOCAL && !pocket() ? ' This copy runs on a home network, so only people on the same Wi-Fi can be matched.' : ''); } catch { $('count').textContent = ''; }
}
countPlayers(); setInterval(countPlayers, 5000);
$('code').value = (new URLSearchParams(location.search).get('lobby') || '').toUpperCase().slice(0, 4);
if ($('code').value) $('home').classList.add('invited'); // arrived through a friend's link
if (pocket()) $('name').placeholder = 'Your name';
const show = (id) => { for (const k of ['home', 'lobby', 'account', 'board', 'report', 'tale', 'pals', 'town']) $(k).hidden = k !== id; if (id === 'home') exitTown(); placeSide(); };
// The small chat in the corner: in town, and between friends during a quest.
const placeSide = () => { const fight = !!S?.story && lob?.members.length > 1 && !touch; $('side').hidden = !(inTown() && !$('town').hidden) && !fight; $('side').className = fight ? 'fight' : ''; };
const el = (tag, cls, ...kids) => { const o = document.createElement(tag); o.className = cls; o.append(...kids); return o; };
let counted = '';
setup(show);
const tools = { show: (id) => { show(id); placeChat(); }, el, load, save, connect, send: (o) => send(o), town: enterTown, inTown, lobby: () => lob, chime, fighting: () => !!S || !!lob?.playing, join: (code) => connect({ t: 'join', code }) }; setupPals(tools);
if ('story' in document.documentElement.dataset) { await storyArt(); setupTale(tools); setupTown(tools); $('tale-open').hidden = false; } // the server says so when story mode is on
requestAnimationFrame(() => openStage());
const send = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function leave(text = '') { const w = ws, back = !text && lob?.story; ws = null; w?.close(); $('report').hidden = true; S = null; lob = null; chatting = false; song(); if (back) enterTown(); else show('home'); placeChat(); $('hud').hidden = true; menu(false); refreshPals(); $('msg').textContent = text; history.replaceState(null, '', '/'); }

function sound() { // browsers only allow sound after a click or a key press
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.connect(ac.destination); loadVoice(); }
  ac.resume(); song(); fetchSong(ac, 'battle'); // ready before the first fight
}
const song = () => { if (ac) play(ac, S && S.phase !== 'over' ? 'battle' : S || lob?.playing ? '' : 'lobby'); };
for (const k of ['pointerup', 'keydown']) addEventListener(k, sound, { once: true });
for (const r of document.querySelectorAll('.music input')) { r.value = load('music', 50); r.oninput = () => { save('music', r.value); for (const o of document.querySelectorAll('.music input')) o.value = r.value; if (!muted) setVolume(r.value / 100); }; }
setVolume(load('music', 50) / 100);
function connect(first) {
  sound(); exitTown();
  save('name', $('name').value.trim()); $('chatlog').replaceChildren(); $('chattext').value = ''; peek(); $('msg').textContent = 'Connecting…';
  ws?.close();
  const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  w.onopen = () => w.send(JSON.stringify({ ...first, name: $('name').value }));
  w.onclose = () => { if (ws === w) leave('Lost connection to the lobby.'); };
  w.onmessage = (e) => {
    if (ws !== w) return;
    const m = JSON.parse(e.data); if (m.bag) { bag = m.bag; return; }
    if (m.err) leave(m.err); else if (m.chat) hear(m.chat); else if (m.lobby) onLobby(m.lobby); else if (m.prize) setPrize(m.prize); else if ('counted' in m) counted = m.counted ? 'Your win is on the leaderboard.' : 'This match counted for the leaderboard.'; else onState(m);
  };
}
$('create').onclick = () => connect({ t: 'create' });
$('joinform').onsubmit = (e) => { e.preventDefault(); if ($('code').value.trim()) connect({ t: 'join', code: $('code').value }); else $('msg').textContent = 'Type the 4-letter code first.'; };
$('start').onclick = () => send({ t: 'start' });
$('leave').onclick = () => leave();
$('fill').onchange = () => send({ t: 'opts', fill: $('fill').checked });
$('controls').value = scheme; $('ctl').hidden = touch; { const k = touch ? 'autoaim' : 'assist', set = (v) => { save(k, v ? '1' : '0'); $('assist').checked = $('auto').checked = v; }; if (touch) $('aid').lastChild.textContent = ' Auto aim'; $('autorow').hidden = !touch; set(load(k, '1') === '1'); for (const id of ['assist', 'auto']) $(id).onchange = () => set($(id).checked); } const setScheme = (v) => { scheme = $('controls').value = v; save('controls', v); freshKeys(); }; $('controls').onchange = () => setScheme($('controls').value);
function freshKeys() { keys.clear(); casting = 0; walk = false; dest = null; if (lob) about(lob.members[lob.you].cls); } // after a change of keys
for (const b of document.querySelectorAll('.k-open')) b.hidden = touch;
setupBinds({ layout: () => scheme, setLayout: setScheme, changed: freshKeys, abilities: () => { const cls = S?.f[me]?.cls ?? (inTown() ? hero().cls : lob?.members[lob.you]?.cls); return cls === undefined ? null : { cls, names: CLASSES[cls].skills.map((k) => k[0]) }; } });
$('level').onchange = () => send({ t: 'opts', level: +$('level').value });


for (const [k, m] of Object.entries(MODES)) $('modes').append(modeTile(k, m.name, tagOf(k), () => send({ t: 'opts', mode: k })));
for (const [k, m] of [['random', { name: 'A surprise every match', short: 'Random' }], ...Object.entries(MAPS)]) { // terrain pictures, drawn from the real maps
  const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.dataset.map = k; b.title = m.tip ? `${m.name}. ${m.tip}` : m.name; c.width = 180; c.height = 120;
  if (k !== 'random') mapPicture(c, k);
  else { const q = c.getContext('2d'), d = document.createElement('canvas'); d.width = 180; d.height = 120; Object.keys(MAPS).forEach((id, i) => { mapPicture(d, id); q.drawImage(d, i * 30, 0, 30, 120, i * 30, 0, 30, 120); }); q.font = '700 84px Copperplate, Georgia, serif'; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = 14; q.strokeStyle = '#1d2a2b'; q.strokeText('?', 90, 88); q.fillStyle = '#ffe3a0'; q.fillText('?', 90, 88); }
  b.append(c, m.short); b.onclick = () => send({ t: 'opts', terrain: k }); $('terrains').append(b);
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let painted = '';
function paintScene(now) { // the chosen mode's banner moves while you wait in the lobby
  if (!lob || lob.playing || (calm && painted === (lob.story?.id ?? lob.mode))) return;
  painted = lob.story?.id ?? lob.mode; scene($('scene'), lob.story ? questOf(lob.story.id).scene : lob.mode, calm ? 1.2 : now / 1000);
}
// The class cards are built once; only their state changes.
CLASSES.forEach((c, i) => {
  const b = document.createElement('button'), v = document.createElement('canvas'); b.type = 'button'; wholeBody(v, i);
  const tag = document.createElement('span'); tag.className = 'tag'; const called = document.createElement('span'); called.className = 'name'; called.textContent = c.name; b.append(v, tag, called); b.onclick = () => { save('cls', i); send({ t: 'class', cls: i }); }; $('classes').append(b);
});
function about(cls) {
  $('who').textContent = CLASSES[cls].name; const c = CLASSES[cls], p = document.createElement('p'), dl = document.createElement('dl'); p.textContent = c.role;
  c.skills.forEach(([n, d], i) => { const k = document.createElement('dt'), v = document.createElement('dd'), b = document.createElement('b'); const pic = document.createElement('canvas'); pic.width = pic.height = 120; icon(pic, cls, i); k.append(pic); b.textContent = n; if (!touch) { const key = document.createElement('kbd'); key.textContent = KEYS()[i]; b.append(key); } v.append(b, d); dl.append(k, v); });
  const st = document.createElement('div'); st.className = 'stats'; // bars run from the lowest fighter to the highest
  for (const [n, k] of [['Health', 'hp'], ['Damage', 'power'], ['Armour', 'armor'], ['Speed', 'speed'], ['Size', 'size']]) {
    const all = CLASSES.map((o) => o[k]), lo = Math.min(...all), hi = Math.max(...all), d = document.createElement('div'), b = document.createElement('i'), f = document.createElement('u'); d.className = k; f.style.width = 12 + 88 * (c[k] - lo) / (hi - lo) + '%'; b.append(f); d.append(n, b); st.append(d);
  }
  $('about').replaceChildren(p, st, dl);
}
let startsAt = 0;
setInterval(() => { nextUp(); if (lob?.open && !lob.playing) { const t = `Match starts in ${Math.max(0, Math.ceil((startsAt - performance.now()) / 1000))}`; if ($('ltitle').textContent !== t) $('ltitle').textContent = t; } }, 200);
// How the last match went: a damage chart with the other numbers beside it.
let seen = '';
// One MVP, then a title for everyone else. Nobody gets a title someone else has earned more.
function honours({ rows, mode }) {
  const max = (k) => Math.max(1, ...rows.map((r) => r[k])), worth = (r) => (MODES[mode].coop ? 0 : 2 * r.score / max('score')) + 1.5 * r.dealt / max('dealt') + r.kills / max('kills') - 0.5 * r.deaths / max('deaths');
  const mvp = rows.reduce((a, r, i) => (worth(r) > worth(rows[a]) ? i : a), 0), got = new Set([mvp]), titles = [], most = (f) => rows.reduce((a, r, i) => (f(r) > f(rows[a]) ? i : a), 0);
  const give = (i, name, why, ok = true) => { if (ok && !got.has(i)) { got.add(i); titles.push([i, name, why]); } }, n = (v) => v.toLocaleString('en');
  let i = most((r) => r.best); give(i, 'Unstoppable', `${rows[i].best} kills in a row`, rows[i].best > 2);
  i = most((r) => r.dealt); give(i, 'Heavy hitter', `${n(rows[i].dealt)} damage, the most`, rows[i].dealt > 0);
  i = most((r) => r.taken); give(i, 'Punching bag', `Took ${n(rows[i].taken)} damage`, rows[i].taken > 0);
  i = most((r) => r.score); give(i, mode === 'souls' ? 'Soul collector' : 'Point machine', `${rows[i].score} scored, the most`, ['souls', 'hill', 'giant'].includes(mode) && rows[i].score > 0);
  i = most((r) => r.deaths); give(i, 'Frequent flyer', `Went down ${rows[i].deaths} times`, rows[i].deaths > 1);
  i = most((r) => -r.deaths); give(i, 'Slippery', rows[i].deaths ? `Went down only ${rows[i].deaths === 1 ? 'once' : rows[i].deaths + ' times'}` : 'Never went down');
  i = most((r) => r.dealt / (r.taken + 50)); give(i, 'Sharp shooter', 'Dealt far more than they took', rows[i].dealt > rows[i].taken);
  i = most((r) => -r.dealt); give(i, 'Peacekeeper', `Only ${n(rows[i].dealt)} damage`);
  const next = (f) => rows.reduce((a, r, k) => (got.has(k) || (a >= 0 && f(r) <= f(rows[a])) ? a : k), -1); // whoever is left, by what they did best
  i = next((r) => r.kills); if (i >= 0) give(i, 'Troublemaker', `${plural(rows[i].kills, 'kill')} and ${n(rows[i].dealt)} damage`, rows[i].kills > 0);
  i = next((r) => r.dealt); if (i >= 0) give(i, 'Hard worker', `${n(rows[i].dealt)} damage and ${plural(rows[i].kills, 'kill')}`, rows[i].dealt > 0);
  rows.forEach((r, k) => give(k, 'Good sport', `${plural(r.kills, 'kill')} and ${n(r.dealt)} damage`)); return { mvp, titles };
}
function report({ last: t, row }) {
  const team = MODES[t.mode].coop, unit = { hill: 'Points', souls: 'Souls', giant: 'Points' }[t.mode], most = Math.max(1, ...t.rows.map((r) => r.dealt)), all = t.rows.reduce((n, r) => n + r.dealt, 0) || 1;
  const q = t.story && questOf(t.story.id); $('report').dataset.mode = t.mode; $('r-prize').hidden = true;
  $('r-title').textContent = q ? (t.team ? 'Quest cleared!' : 'Defeated') : team ? (t.team ? 'Victory!' : 'Defeat') : t.winner === row ? 'You won!' : `${t.rows[t.winner].name} won`;
  $('r-sub').textContent = `${q ? `${q.name}, ${t.story.hard ? 'hard' : 'normal'}` : `${MODES[t.mode].name}, ${MAPS[t.map].name}`}, ${Math.floor(t.secs / 60)}:${String(t.secs % 60).padStart(2, '0')}. ${counted}`.trim();
  $('r-score').textContent = unit || ''; $('r-score').hidden = !unit;
  $('r-rows').replaceChildren(...t.rows.map((r, i) => ({ r, i })).sort((a, b) => b.r.dealt - a.r.dealt).map(({ r, i }) => {
    const face = document.createElement('canvas'); wholeBody(face, r.cls); const bar = el('i', ''), track = el('div', 'track', bar, el('b', '', r.dealt.toLocaleString('en'))); bar.style.width = 74 * r.dealt / most + '%'; track.title = `${Math.round(r.dealt / all * 100)}% of all the damage`;
    const n = (v) => el('td', 'num', v.toLocaleString('en')), name = el('b', '', r.name); return el('tr', i === row ? 'you' : '', el('td', 'who', el('div', '', face, el('span', '', name, el('small', '', [CLASSES[r.cls].name, i === row ? 'you' : r.bot && 'bot', !team && i === t.winner && 'winner'].filter(Boolean).join(', ')), ...[i !== row && addButton(r.who)].filter(Boolean)))), el('td', 'dmg', track), n(r.kills), n(r.deaths), ...(unit ? [n(r.score)] : []), n(r.taken));
  }));
  const { mvp, titles } = honours(t), m = t.rows[mvp], face = $('r-face'); wholeBody(face, m.cls); if (!$('r-star').querySelector('.badge')) $('r-star').querySelector('strong').before(badge('MVP')); $('r-mvp').textContent = m.name + (mvp === row ? ' (you)' : '');
  $('r-why').textContent = [plural(m.kills, 'kill'), `${m.dealt.toLocaleString('en')} damage`, t.mode === 'souls' ? plural(m.score, 'soul') : unit && plural(m.score, 'point')].filter(Boolean).join(', ');
  $('r-best').replaceChildren(...titles.map(([i, name, why]) => el('li', i === row ? 'you' : '', badge(name), el('div', '', el('b', '', name), el('span', '', t.rows[i].name), el('small', '', why)))));
  if (q) paintPrize(); $('r-star').hidden = !!q && t.rows.length < 2; $('r-best').hidden = !!q; show('report'); nextUp(); (q ? $('r-prize').querySelector('.next button') ?? $('r-close') : $('r-close')).focus({ preventScroll: !!q }); $('report').scrollTop = 0;
}
const nextUp = () => { $('r-next').textContent = lob?.open && !$('report').hidden ? `Next match in ${Math.max(0, Math.ceil((startsAt - performance.now()) / 1000))}` : ''; };
const closeReport = () => { if (!$('report').hidden) show(lob ? 'lobby' : 'home'); }; $('r-close').onclick = closeReport; $('lastmatch').onclick = () => report(lob);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReport(); });
let invite = '', copied = 0;
$('copy').onclick = async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(invite); } catch { // plain http pages, such as a phone on the same Wi-Fi, need the old way
    const t = document.createElement('textarea'); t.value = invite; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove();
  }
  if (!ok) { $('invitetext').textContent = invite; return; }
  $('copy').textContent = 'Link copied'; $('copy').classList.add('done'); clearTimeout(copied); copied = setTimeout(() => { $('copy').textContent = 'Copy invite link'; $('copy').classList.remove('done'); }, 2000);
};
// The in-match menu. The fight goes on behind it.
let paused = false;
function menu(on) {
  if (on === paused) return; paused = on; closeBinds(); $('pause').hidden = !on; if (!on) { document.activeElement?.blur?.(); return; }
  keys.clear(); liftThumbs(); casting = 0; walk = false; dest = null; const playing = me >= 0 && S?.phase !== 'over';
  $('pausetext').textContent = playing ? 'The fight goes on while this is open. If you go, a bot takes your place.' : 'You are only watching, so nobody will miss you.';
  $('towatch').hidden = !playing; $('resume').textContent = playing ? 'Keep playing' : 'Keep watching'; $('resume').focus();
}
$('menu').onclick = () => menu(true); $('resume').onclick = () => menu(false); $('quit').onclick = () => leave();
$('towatch').onclick = () => { send({ t: 'watch' }); menu(false); };
// Spectators follow one fighter at a time.
function look(step) { if (!S) return; cam.follow = (Math.max(0, cam.follow) + step + S.f.length) % S.f.length; hud(); }
$('prev').onclick = () => { look(-1); $('prev').blur(); }; $('next').onclick = () => { look(1); $('next').blur(); };
// ---------- lobby chat ----------
// On a wide screen the chat is a third column. Otherwise it is a panel that opens over the lobby.
let unread = 0, chatting = false;
const isWide = () => document.documentElement.classList.contains('wide');
function placeChat() {
  const wide = isWide(), on = !!lob && !lob.open, home = wide ? $('cols') : document.body, c = $('chat');
  if (c.parentElement !== home) home.append(c); c.classList.toggle('card', !wide);
  $('lobby').classList.toggle('chatty', wide && on); c.hidden = !on || (!wide && (!chatting || $('lobby').hidden)); $('chatopen').hidden = !on || wide;
  if (!c.hidden) { peek(); $('chatlog').scrollTop = 1e6; }
}
function peek(line) { // the newest message, while the chat is closed
  unread = line ? unread + 1 : 0; $('peek').hidden = !line; if (line) $('peek').replaceChildren(el('b', '', line.by + ': '), line.text);
  $('chatopen').textContent = unread ? `Chat (${unread})` : 'Chat'; $('chatopen').classList.toggle('new', !!unread);
}
function hear(lines) {
  const log = $('chatlog'), low = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  for (const l of lines) {
    if (S?.story && lines.length === 1) sideLine(l.by, l.text, l.you);
    log.append(l.by ? el('li', l.you ? 'you' : '', el('b', '', l.by), l.text) : el('li', 'news', l.text));
    if (l.by && !l.you) { if ($('chat').hidden) peek(l); if (lines.length === 1 && !S) chime(660); }
  }
  while (log.children.length > 80) log.firstChild.remove(); if (low) log.scrollTop = 1e6;
}
function chime(...notes) { if (!ac || muted) return; notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.32); }); }
$('chatform').onsubmit = (e) => { e.preventDefault(); const t = $('chattext'); if (t.value.trim()) send({ t: 'say', text: t.value }); t.value = ''; t.focus(); };
$('sideform').onsubmit = (e) => { e.preventDefault(); const t = $('sidetext'), v = t.value.trim(); if (v) { if (S) send({ t: 'say', text: v }); else townSay(v); } t.value = ''; t.blur(); };
addEventListener('keydown', (e) => { if ($('side').hidden) return; if (e.target === $('sidetext')) { if (e.key === 'Escape') { e.target.blur(); e.stopPropagation(); } } else if (e.key === 'Enter' && !e.target.closest?.('button, input, select') && !paused) { e.preventDefault(); keys.clear(); $('sidetext').focus(); } }, true);
$('chatopen').onclick = () => { chatting = true; placeChat(); $('chattext').focus(); };
$('chatclose').onclick = () => { chatting = false; placeChat(); $('chatopen').focus(); };
$('ready').onclick = () => { if (lob) send({ t: 'ready', on: !lob.members[lob.you].ready }); };
addEventListener('resize', placeChat);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && chatting && !isWide() && !$('chat').hidden) $('chatclose').click(); });
let allSet = false;
function onLobby(l) {
  const was = lob; lob = l;
  history.replaceState(null, '', l.open ? '/' : '?lobby=' + l.code); startsAt = performance.now() + l.starts * 1000;
  if (l.playing) { if (!was?.playing) { S = null; me = -1; $('report').hidden = true; counted = ''; clearPrize(); hush(); cam.follow = -1; seq = 0; pending = []; off = []; resetDraw(); show(''); } document.activeElement?.blur?.(); chatting = false; placeChat(); return; }
  S = null; song(); $('hud').hidden = true; menu(false); const fresh = l.last && was?.playing && l.last.id !== seen; if (!fresh && ['report', 'tale', 'pals'].every((k) => $(k).hidden || (!was && k !== 'report'))) show('lobby');
  if (!was) { const c = +load('cls', -1); if (CLASSES[c] && c !== l.members[l.you].cls) send({ t: 'class', cls: c }); }
  const host = l.you === 0 && !l.open, local = ['localhost', '127.0.0.1'].includes(location.hostname), mine = l.members[l.you].cls;
  if (l.open) $('wait').textContent = ''; else $('ltitle').textContent = 'Lobby code'; $('lcode').textContent = l.open ? 'Finding players' : l.code; $('lcode').className = l.open ? 'mode' : '';
  $('modebox').hidden = l.open; $('fill').parentElement.hidden = $('level').parentElement.hidden = l.open; $('start').textContent = l.open ? 'Start now with bots' : 'Start the fight';
  invite = `${local && l.lan ? l.lan : location.origin}/?lobby=${l.code}`; $('copy').hidden = l.open; $('invitetext').textContent = l.open ? `${l.members.length} of ${MAX} players here. ${l.members.filter((m) => m.signed).length > 1 ? 'This match counts for the leaderboard.' : 'Counts for the leaderboard once two are signed in.'}` : local ? 'Works for friends on your Wi-Fi' : '';
  if (l.story && !$('classes').classList.contains('painted')) { $('classes').classList.add('painted'); [...$('classes').children].forEach((b, i) => { const v = document.createElement('canvas'); v.width = 320; v.height = 240; v.className = 'tall'; portrait(v, i, 1, 'body', undefined, 1, true); b.prepend(v); }); } // story mode's own champions, painted the first time they are needed
  [...$('classes').children].forEach((b, i) => {
    const has = (m, k) => m.cls === i && k !== l.you, by = l.members.findIndex((m, k) => has(m, k) && (l.open || m.ready)), eyeing = l.members.filter(has); // only a locked-in fighter is out of reach; one that others are merely looking at shows their names
    const own = i === mine, gone = by >= 0; b.setAttribute('aria-pressed', own && !gone); b.disabled = gone; b.querySelector('.tag').textContent = gone ? l.members[by].name : own ? (l.members[l.you].ready ? 'Locked in' : 'You') : eyeing.map((m) => m.name).join(', ');
    b.classList.toggle('eyed', !gone && !own && eyeing.length > 0); b.title = gone ? `${l.members[by].name} ${l.open ? 'is playing' : 'locked in'} ${CLASSES[i].name}` : eyeing.length ? `${eyeing.map((m) => m.name).join(', ')} picked ${CLASSES[i].name} but has not locked in` : '';
  }); about(mine);
  $('lastmatch').hidden = !l.last; if (fresh) { seen = l.last.id; report(l); }
  $('slots').replaceChildren(...Array.from({ length: MAX }, (_, i) => {
    const li = document.createElement('li'), m = l.members[i], s = document.createElement('small');
    if (!m) { li.className = 'empty'; li.textContent = l.open ? 'Waiting…' : l.fill ? 'Bot' : 'Empty'; return li; }
    const state = l.open ? '' : m.ready ? '\u2713' : l.members.length < 2 ? 'Host' : 'Choosing\u2026'; if (state && m.ready) li.className = 'ready';
    s.textContent = [state.startsWith('C') ? state : state === '\u2713' ? `\u2713 ${CLASSES[m.cls].name}` : [state, CLASSES[m.cls].name].filter(Boolean).join(', '), m.wins && `${m.wins} win${m.wins > 1 ? 's' : ''}`].filter(Boolean).join(', ');
    const [who, num] = m.name.split('#'); li.append(`${flag(m.country)} ${who}`.trim()); if (num) li.append(document.createElement('wbr'), `#${num}`); li.append(i === l.you ? ' (you)' : '', s); return li;
  }));
  $('fill').checked = l.fill; $('level').value = l.level; $('fill').disabled = $('level').disabled = !host;
  Object.keys(MODES).forEach((k, i) => { const b = $('modes').children[i]; b.setAttribute('aria-pressed', k === l.mode); b.disabled = !host; });
  const team = MODES[l.mode].coop; $('modetext').textContent = MODES[l.mode].text; $('modename').textContent = MODES[l.mode].name; $('modetag').textContent = tagOf(l.mode); for (const b of $('terrains').children) { b.setAttribute('aria-pressed', b.dataset.map === l.terrain); b.disabled = !host; } $('hostnote').textContent = host ? '' : 'The host picks the mode and terrain'; $('modetag').className = team ? 'team' : ''; $('leveltext').textContent = team ? 'Monsters' : 'Bot skill';
  $('start').hidden = l.open ? l.members.length > 1 : !host; $('start').disabled = !l.fill && l.members.length < 2 && !team;
  const late = l.members.filter((m) => !m.ready), crowd = !l.open && l.members.length > 1, set = crowd && !late.length, my = l.members[l.you], rival = !l.open && l.members.find((m, k) => k !== l.you && m.ready && m.cls === mine), names = late.filter((m) => m !== my).map((m) => m.name).join(', ');
  if (crowd && late.length) $('start').disabled = true; if (host) $('start').hidden = crowd && !my.ready; // one main button at a time: lock in first, then start
  $('ready').hidden = !crowd || host && my.ready; $('ready').disabled = !!rival; $('ready').textContent = rival ? `${CLASSES[mine].name} is taken` : my.ready ? '\u2713 Locked in' : `Lock in ${CLASSES[mine].name}`; $('ready').setAttribute('aria-pressed', my.ready);
  if (!l.open) $('wait').textContent = rival ? `${rival.name} locked in ${CLASSES[mine].name} first. Pick another fighter.` : !crowd ? ($('start').disabled ? 'You need at least two fighters.' : '') : !my.ready ? 'Lock in before someone else takes your fighter.' : names ? `Waiting for ${names} to lock in.` : host ? 'Everyone is locked in!' : `Waiting for ${l.members[0].name} to start.`;
  lobbyTale(l, host); refreshPals();
  if (host && set && !allSet) chime(523, 784); allSet = set; placeChat();
}

// ---------- input ----------
const map = () => keyMap(scheme);
const keys = new Set(), aim = { x: innerWidth / 2, y: innerHeight / 2 };
// Placed abilities show a preview while held and cast on release; the rest cast on press.
let casting = 0; const pulse = new Map();
const press = (bit) => { if (PREVIEW[S?.f[me]?.cls]?.[BITS.indexOf(bit)]) casting = bit; else pulse.set(bit, 3); };
const release = (bit) => { if (casting === bit) { casting = 0; pulse.set(bit, 3); } };
let walk = false, dest = null, last = { a: 0, d: 200 }, shot = null, look3 = null; // shot: where an ability that is on its way goes. look3: where the one being aimed would go
// Keys and mouse buttons go the same way. Walking and the basic attack last as long as they are held.
function down(code) { const bit = map()[code]; if (!bit) return; if (bit !== FIRE && BITS.includes(bit)) press(bit); else keys.add(code); }
function up(code) { keys.delete(code); release(map()[code] ?? -1); }
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || !S || e.target === $('sidetext')) return;
  if (e.code === 'Escape') { if (casting) casting = 0; else if (!e.repeat) menu(!paused); return; } // the first press cancels an ability being aimed
  if (paused) return;
  if (me < 0) { const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, Space: 1 }[e.code]; if (d) { e.preventDefault(); if (!e.repeat) look(d); } if (e.code !== 'KeyM') return; }
  const pickN = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (pickN >= 0 && S.f[me]?.offer.length) pulse.set(PICKS[pickN], 3);
  if (e.code in map() || e.code === 'Space') { e.preventDefault(); if (!e.repeat && !(pickN >= 0 && S.f[me]?.offer.length)) down(e.code); }
  if (e.code === 'KeyS' && scheme === 'lol' && !map().KeyS) dest = null; // stop, as in League
  if (e.code === 'KeyM' && !e.repeat) { muted = !muted; setVolume(muted ? 0 : load('music', 50) / 100); if (muted && talking) talking.gain.gain.value = 0; }
});
addEventListener('keyup', (e) => up(e.code));
addEventListener('blur', () => { keys.clear(); liftThumbs(); casting = 0; walk = false; });
addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { aim.x = e.clientX; aim.y = e.clientY; } });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') touch = true; });
$('c').addEventListener('mousedown', (e) => {
  if (me < 0 && S) { look(1); return; }
  if (touch || !S) return;
  if (e.button === 2 && scheme === 'lol') { walk = true; setDest(); effect({ k: 'go', ...dest, life: 0.35 }); } else { if (e.button) e.preventDefault(); down('Mouse' + e.button); }
});
addEventListener('mouseup', (e) => { if (e.button === 2 && scheme === 'lol') walk = false; else up('Mouse' + e.button); if (S && e.button > 2) e.preventDefault(); }); // side buttons would leave the page
function setDest() { dest = toFloor(aim.x, aim.y); collide(dest, 22); }
addEventListener('contextmenu', (e) => { if (S) e.preventDefault(); });
let tilesFor = -1; // whose pictures are on the ability bar
const tiles = BITS.map((bit) => {
  const d = document.createElement('div'); d.append(document.createElement('i'), document.createElement('span'), document.createElement('small'), document.createElement('b'), document.createElement('em')); if (bit === E) d.children[4].append(document.createElement('u'), document.createElement('u')); const pic = document.createElement('canvas'); pic.width = pic.height = 160; d.append(pic);
  $('skills').append(d); return d;
});
setupTouch({ fighter: () => (paused ? null : S?.f[me]), cast: (n) => { shot = { ...aimFor(S, me, n, $('auto').checked, last), n, ticks: 0 }; pulse.set(BITS[n], 3); } }); thumbPad($('w-pad'));
function read() {
  let b = 0; for (const k of keys) b |= map()[k] ?? 0; if (firing()) b |= FIRE;
  for (const [v, n] of pulse) { b |= v; if (n > 1) pulse.set(v, n - 1); else pulse.delete(v); }
  const p = S.f[me], DIRS = UP | DOWN | LEFT | RIGHT; let g = 0;
  if (touch) {
    const auto = $('auto').checked, n = aiming(); if (shot && ++shot.ticks > 3 && (shot.ticks > 18 || p.cd[shot.n] > 0.36)) shot = null; // an ability tapped a moment early keeps its aim until it goes off
    last = shot ?? aimFor(S, me, 0, auto, last); look3 = n && p.dead <= 0 ? aimFor(S, me, n, auto, last) : null; if (pad.on) { b |= GO; g = pad.a; }
  } else { const placed = [casting, ...pulse.keys()].some((v) => { const q = PREVIEW[p.cls][BITS.indexOf(v)]; return q?.k === 'spot' || q?.floor; }), o = toFloor(aim.x, aim.y, placed ? 0 : 20), x = o.x - p.x, y = o.y - p.y; // shots leave from chest height, placed abilities and waves land on the ground
    last = { a: Math.atan2(y, x), d: Math.hypot(x, y) }; }
  if (p.dead > 0) { dest = null; casting = 0; }
  if (scheme === 'lol' && !touch) {
    if (b & DIRS) dest = null;
    if (walk) setDest();
    if (dest) {
      if (Math.hypot(dest.x - p.x, dest.y - p.y) < 9) { if (!walk) dest = null; }
      else { const to = steer(p, dest); g = Math.atan2(to.y - p.y, to.x - p.x); b |= GO; }
    }
  }
  const placing = casting || pulse.size; // never bends abilities, only basic attacks
  return { b, a: b & FIRE && !placing && !touch && $('assist').checked ? assist(S, me, last.a) : last.a, d: last.d, g };
}

// ---------- sound ----------
function tone(a, b, dur, type, vol) {
  if (muted || !ac) return;
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v).connect(bus); o.start(); o.stop(t + dur);
}
function noise(dur, vol, freq) {
  if (muted || !ac) return;
  const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; v.gain.value = vol; s.connect(f).connect(v).connect(bus); s.start();
}

// ---------- game ----------
const VERB = { ice: 'froze', lance: 'impaled', arrow: 'shot', hunter: 'hunted', knife: 'carved', hammer: 'hammered', holy: 'smote', trap: 'trapped', bullet: 'gunned down', rocket: 'blew up', blade: 'sliced', soul: 'reaped', minion: 'mobbed', fire: 'roasted', burn: 'burned', scrap: 'scrapped', thorn: 'tangled up', time: 'outlasted', cog: 'ground down', moon: 'eclipsed', ball: 'bonked', spear: 'speared', stone: 'flattened', boulder: 'rolled over', zap: 'electrocuted', shot: 'gunned down', hook: 'hooked', bat: 'bit', blood: 'drained', claw: 'clawed', dragon: 'devoured', lava: 'melted', king: 'flattened', bull: 'trampled', queen: 'bit', frost: 'froze', siege: 'flattened', lich: 'cursed', venom: 'poisoned' };
const MULTI = ['', '', 'Double kill', 'Triple kill', 'Quadra kill', 'Penta kill'];
const SPREE = { 3: 'is on a killing spree', 4: 'is on a rampage', 5: 'is unstoppable', 6: 'is dominating', 7: 'is godlike', 8: 'is legendary' };
const faces = {};
function face(i) {
  const im = new Image(), f = S.f[i]; if (!f) return ''; const tall = !!S.story, key = f.cls + (tall ? 'tall' : '') + (f.gear ? '/' + f.gear : '');
  if (tall) { const c = document.createElement('canvas'); c.className = 'face'; c.width = c.height = 120; c.style.borderColor = TEAM[i]; portrait(c, f.cls, 1, 'face', f.gear, 1, true); return c; }
  if (!faces[key]) { const c = document.createElement('canvas'); c.width = c.height = 120; portrait(c, f.cls, 2.3, 1.42, f.gear); faces[key] = c.toDataURL(); }
  im.src = faces[key]; im.alt = ''; im.style.borderColor = TEAM[i]; return im;
}
// ---------- announcer ----------
// Recorded clips (see tools/make-voices.sh). Bigger moments may interrupt smaller ones, never the reverse.
const CLIPS = ['fight', 'first', 'double', 'triple', 'quadra', 'penta', 'spree', 'rampage', 'unstoppable', 'dominating', 'godlike', 'legendary', 'shutdown', 'slew', 'died', 'minute', 'victory', 'defeat', 'wave', 'cleared', 'dragon', 'moved', 'giant', 'danger'];
let voice = load('voice', 'warlord'), clips = {}, talking = null;
async function loadVoice() {
  const v = voice; clips = {}; if (v === 'off') return;
  const got = {}; await Promise.all(CLIPS.map(async (k) => { try { got[k] = await ac.decodeAudioData(await (await fetch(`/voice/${v}-${k}.mp3`)).arrayBuffer()); } catch {} }));
  if (v === voice) clips = got;
}
function announceVoice(k, rank = 1) {
  if (muted || !clips[k] || (talking && talking.rank > rank && ac.currentTime < talking.until)) return;
  if (talking) { talking.gain.gain.setTargetAtTime(0, ac.currentTime, 0.03); talking.src.stop(ac.currentTime + 0.15); }
  const t = ac.currentTime, src = ac.createBufferSource(), gain = ac.createGain(); src.buffer = clips[k]; gain.gain.value = 0.95;
  src.connect(gain).connect(ac.destination); src.start(t + (rank > 1 ? 0.09 : 0)); talking = { src, gain, rank, until: t + src.buffer.duration - 0.8 };
  dip(t, src.buffer.duration - 0.6); bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0.4, t, 0.04); bus.gain.setTargetAtTime(1, t + src.buffer.duration - 0.8, 0.25); // other sounds dip
  if (rank > 1) { // drum hit and a brass-like chord that grows with the moment
    const hit = (f, to, len, type, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
    hit(150, 38, 0.7, 'sine', 0.5); const root = 98 * 2 ** (Math.min(6, rank) / 12);
    for (const m of rank > 3 ? [1, 1.5, 2, 2.4] : [1, 1.5]) hit(root * m, root * m * 0.995, 0.9, 'sawtooth', 0.035);
  }
}
$('voice').value = voice;
$('voice').onchange = async () => { voice = $('voice').value; save('voice', voice); await loadVoice(); announceVoice('triple', 3); };
const MULTI_CLIP = ['', '', 'double', 'triple', 'quadra', 'penta'], SPREE_CLIP = { 3: 'spree', 4: 'rampage', 5: 'unstoppable', 6: 'dominating', 7: 'godlike', 8: 'legendary' };
let slainT = 0;
function slain(e) {
  const box = $('slain'), row = document.createElement('div'), name = (i) => { const b = document.createElement('span'); b.textContent = S.f[i].name; b.style.color = TEAM[i]; return b; }; row.className = 'row';
  if (!S.f[e.i]) { if (e.j === me) announceVoice('died', 3); return; }
  row.append(face(e.i), name(e.i), 'has slain', name(e.j), face(e.j));
  const h = document.createElement('h3'), p = document.createElement('p'), multi = MULTI[Math.min(5, e.multi)], spree = SPREE[Math.min(8, e.streak)];
  h.textContent = e.multi > 1 ? multi + '!' : e.shut ? 'Shut down!' : e.first ? 'First blood!' : spree ? spree.replace('is on a ', '').replace('is ', '').replace(/^./, (c) => c.toUpperCase()) + '!' : '';
  p.textContent = spree ? `${S.f[e.i].name} ${spree} (${e.streak} in a row)` : e.shut ? `${S.f[e.j].name}'s streak of ${e.shut} is over` : '';
  box.replaceChildren(row, h, p); clearTimeout(slainT); slainT = setTimeout(() => box.replaceChildren(), 3000);
  // Everyone hears the big moments; plain kills are only called out when you are part of them.
  if (e.multi > 1) announceVoice(MULTI_CLIP[Math.min(5, e.multi)], 2 + Math.min(5, e.multi)); else if (e.first) announceVoice('first', 4); else if (e.shut) announceVoice('shutdown', 3);
  else if (spree) announceVoice(SPREE_CLIP[Math.min(8, e.streak)], 3); else if (e.i === me) announceVoice('slew'); else if (e.j === me) announceVoice('died');
}
// Story mode: whoever is speaking, shown over the fight for a few seconds.
let talkT = 0; const hush = () => { clearTimeout(talkT); $('talk').hidden = true; };
function speak([who, text]) {
  const c = document.createElement('canvas'), b = el('b', '', who); c.width = c.height = 120; bust(c, who); b.style.color = CAST[who].color; $('talk').replaceChildren(c, el('p', '', b, text)); $('talk').hidden = false;
  clearTimeout(talkT); talkT = setTimeout(hush, 3600 + text.length * 65); for (let i = 0; i < 4; i++) setTimeout(() => tone(CAST[who].k ? 150 - i * 9 : 330 + (i % 2) * 60, CAST[who].k ? 110 : 300, 0.07, 'square', 0.05), i * 90);
}
const grown = () => (S.story ? strength(levelOf(questOf(S.story.id), S.story.hard)) : 1); // the fight is worked out at level 1; numbers are shown at the quest's level
let lastBeep = 0, warned = 0, clanged = 0;
function onEvents(ev) {
  for (const e of ev) {
    const mine = e.i === me, on = e.j === me, n = (i) => S.f[i]?.name, p = S.f[me];
    const far = p && e.x !== undefined ? Math.max(0, 1 - Math.hypot(e.x - p.x, e.y - p.y) / 1000) : 0.6; // quieter with distance
    if (e.t === 'wave') { announce(`Wave ${e.n}: ${nameOf(e.n)}`, 2.2); announceVoice('wave', 2); }
    if (e.t === 'mini') { announce(e.k === 'dragon' ? 'A dragon comes!' : MINI[e.k], 2.4); announceVoice(e.k === 'dragon' ? 'dragon' : 'danger', 5); effect({ k: 'ring', x: e.x, y: e.y, r: 260, color: '#ff6b57', life: 0.9 }); tone(110, 40, 1.1, 'sawtooth', 0.22); noise(0.8, 0.5, 300); kick(12); }
    if (e.t === 'felled') { announce(`${MINI[e.k].split(' ')[0] === 'Old' ? 'Hoarfrost' : MINI[e.k].split(' ')[0]} is beaten!`, 1.8); effect({ k: 'boom', x: e.x, y: e.y, r: 190, life: 0.6 }); sparks(e.x, e.y - 50, 60, '#ffd35c', 480, 9); [392, 523, 659].forEach((f, k) => setTimeout(() => tone(f, f, 0.25, 'triangle', 0.16), k * 110)); kick(16 * far); }
    if (e.t === 'block') { sparks(e.x, e.y - 26, 2, '#ffe9b0', 200, 4); if (performance.now() - clanged > 90) { clanged = performance.now(); tone(1700, 900, 0.07, 'triangle', 0.09 * far); } }
    if (e.t === 'splat') { sparks(e.x, e.y, 14, '#a7e04a', 200, 7); noise(0.18, 0.35 * far, 700); }
    if (e.t === 'lash') { const c = { chill: '#d5f7ff', web: '#fff', curse: '#c77dff', gust: '#ffffff', cut: '#ffe9c0' }[e.n] ?? '#ffb13b'; for (let d = 40; d < e.r; d += 34) { const w = e.n === 'curse' ? 0 : (Math.random() - 0.5) * d * 0.8; sparks(e.x + Math.cos(e.a) * d - Math.sin(e.a) * w, e.y + Math.sin(e.a) * d + Math.cos(e.a) * w, 2, c, 170, 8); } noise(0.25, 0.35 * far, 1500); kick(4 * far); }
    if (e.t === 'line') speak(questOf(S.story.id).says[e.n]);
    if (e.t === 'stage') { const q = questOf(S.story.id), end = e.n === q.stages.length - 1; announce(end && q.boss ? q.name : MAPS[q.stages[e.n].map].name, 1.8); if (end && q.boss) announceVoice(q.id === '1-6' ? 'dragon' : 'danger', 3); }
    if (e.t === 'wake' || e.t === 'fury') { effect({ k: 'ring', x: e.x - 200, y: e.y, r: 620, color: '#ff8a5c', life: 1.1 }); setTimeout(() => { tone(150, 38, 1.5, 'sawtooth', 0.3); tone(97, 30, 1.7, 'sawtooth', 0.2); noise(1.3, 0.5, 520); kick(e.t === 'wake' ? 26 : 20); }, e.t === 'wake' ? 900 : 0); }
    if (e.t === 'loot') {
      const got = drop(questOf(S.story.id), S.story.hard, S.f[me]?.lv ?? 1, e.k, e.rich); spill(e.x, e.y, Math.min(9, (e.rich ? 5 : 2) + (['ogre', 'yeti', 'magma', 'warden'].includes(e.k) ? 3 : 0)), e.rich, () => { if (me < 0) return; tone(1050, 1050, 0.06, 'triangle', 0.09); setTimeout(() => tone(1570, 1570, 0.12, 'triangle', 0.09), 55); });
      if (me >= 0) { say(`+${got.exp} EXP`, e.x, e.y + 12, '#a9e4ff', 21); setTimeout(() => S && say(`+${got.coins} gold${e.rich ? '!' : ''}`, e.x, e.y + 34, '#ffd35c', e.rich ? 28 : 21), 220); }
    }
    if (e.t === 'alert') { say('!', e.x, e.y - 46, '#ff6b57', 34); tone(330, 520, 0.09, 'square', 0.05 * far); }
    if (e.t === 'pop') { effect({ k: 'ring', x: e.x, y: e.y, r: 46, color: '#ffe9a8', life: 0.45 }); sparks(e.x, e.y, 9, '#d8c79b', 110, 8, 40); }
    if (e.t === 'level') { effect({ k: 'ring', x: e.x, y: e.y, r: 150, color: '#ffe27a', life: 0.8 }); sparks(e.x, e.y - 30, 46, '#ffd35c', 320, 8, 120); if (mine) { announce(`Level ${e.lv}!`, 1.9); [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => tone(f, f, 0.24, 'triangle', 0.17), k * 95)); } }
    if (e.t === 'gate') { announce(e.last ? 'Quest done!' : 'The way is open', 1.8); [523, 659, 784].forEach((f, k) => setTimeout(() => tone(f, f, 0.25, 'triangle', 0.16), k * 110)); }
    if (e.t === 'second') { announce('Second chance!', 1.8); [330, 494, 659].forEach((f, k) => setTimeout(() => tone(f, f, 0.25, 'triangle', 0.16), k * 110)); }
    if (e.t === 'mend') { for (let k = 0; k < 7; k++) sparks(e.tx + (e.x - e.tx) * k / 6, e.ty - 24 + (e.y - e.ty) * k / 6, 2, '#ff9be4', 60, 5); sparks(e.x, e.y - 24, 10, '#a8ec86', 130, 6, 70); tone(420, 760, 0.22, 'sine', 0.1 * far); }
    if (e.t === 'cleared') { announceVoice('cleared', 3); }
    if (e.t === 'moved') { say('It moved!', p?.x ?? 0, (p?.y ?? 0) - 40, '#ffd35c', 24); announceVoice('moved', 2); }
    if (e.t === 'giant') { effect({ k: 'ring', x: e.x, y: e.y, r: 200, color: '#ff8a5c', life: 0.7 }); sparks(e.x, e.y - 30, 40, '#ffb13b', 420, 9); announce(mine ? 'You are the giant!' : `${n(e.i)} is the giant!`, 1.6); announceVoice('giant', 4); }
    if (e.t === 'orb') { sparks(e.x, e.y - 14, 8, '#d5c4ff', 160, 5, 60); if (mine) tone(700, 1100, 0.12, 'triangle', 0.14); }
    if (e.t === 'bank') { effect({ k: 'ring', x: e.x, y: e.y, r: 60, color: '#b79cff', life: 0.35 }); if (mine) { say('+1', e.x, e.y, '#e4d8ff', 26); tone(660, 1320, 0.18, 'triangle', 0.18); } }
    if (e.t === 'upgrade') { sparks(e.x, e.y - 20, 18, '#ffe27a', 180, 6, 90); if (mine) { say(UPGRADES[e.n][0], e.x, e.y, '#ffe27a', 24); tone(440, 880, 0.3, 'triangle', 0.18); } }
    if (e.t === 'raid') raidShow(e, me, far, { announce, voice: announceVoice, effect, sparks, say, kick, tone, noise });
    if (e.t === 'roar') { tone(120, 45, 0.7, 'sawtooth', 0.2 * far); noise(0.5, 0.35 * far, 500); }
    if (e.t === 'breath') { for (let d = 60; d < e.r; d += 22) sparks(e.x + Math.cos(e.a) * d + (Math.random() - 0.5) * d * 0.8, e.y + Math.sin(e.a) * d + (Math.random() - 0.5) * d * 0.8, 6, d % 3 ? '#ff9a2a' : '#ffe27a', 200, 14); noise(0.7, 0.8 * far, 900); kick(12 * far); }
    if (e.t === 'go') { if (!S.crystal) announce('Fight!'); announceVoice('fight', 2); }
    if (e.t === 'gun') { sparks(e.x + Math.cos(e.a) * 56, e.y - 20 + Math.sin(e.a) * 56, 2, '#ffe27a', 90, 6); noise(0.07, 0.22 * far, 2200); if (mine) kick(2); }
    if (e.t === 'thrust') { effect({ k: 'thrust', cls: S.f[e.i]?.cls, x: e.x, y: e.y, a: e.a, r: e.r, life: tall() ? 0.18 : 0.26 }); noise(0.09, 0.2 * far, 4600); }
    if (e.t === 'gust') { effect({ k: 'gust', x: e.x, y: e.y, a: e.a, life: tall() ? 0.4 : 0.55 }); noise(0.45, 0.4 * far, 1300); kick(6 * far); }
    if (e.t === 'land') { effect({ k: 'boom', kind: tall() ? undefined : 'land', x: e.x, y: e.y, r: e.r * 0.8, life: tall() ? 0.35 : 0.6 }); effect({ k: 'ring', x: e.x, y: e.y + 15, r: e.r, color: '#bfe6ff', life: 0.45 }); sparks(e.x, e.y, e.r / 6, '#f7fbff', 320, 8); noise(0.35, 0.6 * far, 500); kick(e.r / 11 * far); }
    if (e.t === 'spike') { effect({ k: 'spike', x: e.x, y: e.y, life: tall() ? 0.95 : 0.8 }); sparks(e.x, e.y, 6, '#a39a86', 200, 7); noise(0.14, 0.4 * far, 500); kick(4 * far); }
    if (e.t === 'quake') { effect({ k: 'quake', x: e.x, y: e.y + 15, r: e.r, color: '#ffb35c', life: tall() ? 1 : 0.75 }); for (let n = 0; n < 18; n++) sparks(e.x + Math.cos(n * 0.35) * e.r * 0.85, e.y + Math.sin(n * 0.35) * e.r * 0.85, 2, '#a39a86', 160, 9, 60); noise(0.6, 0.7 * far, 260); tone(70, 28, 0.6, 'sine', 0.4 * far); kick(18 * far); }
    if (e.t === 'roots') { effect({ k: 'roots', x: e.x, y: e.y, r: e.r, life: 1.1 }); sparks(e.x, e.y, 16, '#7fb84a', 220, 7); noise(0.25, 0.4 * far, 900); }
    if (e.t === 'stop') { effect({ k: 'stop', x: e.x, y: e.y + 15, r: e.r, color: '#e8d29a', life: tall() ? 1.1 : 0.7 }); say('TIME STOP', e.x, e.y - 60, '#e8d29a', 28); tone(900, 120, 0.7, 'sine', 0.25 * far); }
    if (e.t === 'rewind') { effect({ k: 'rewind', x: e.x, y: e.y, tx: e.tx, ty: e.ty, life: 0.5 }); tone(200, 1200, 0.35, 'sine', 0.18 * far); }
    if (e.t === 'pop') { effect({ k: 'jackpop', x: e.x, y: e.y, life: 0.9 }); for (const c of ['#f2578c', '#ffd35c', '#28b0a8']) sparks(e.x, e.y - 40, 9, c, 300, 6, 60); say('Boo!', e.x, e.y - 60, '#ffd35c', 26); tone(300, 1300, 0.18, 'square', 0.1 * far); }
    if (e.t === 'grow') { sparks(e.x, e.y - 15, 20, '#a8ec86', 170, 7, 90); effect({ k: 'ring', x: e.x, y: e.y, r: 55, color: '#a8ec86', life: 0.4 }); tone(420, 760, 0.3, 'triangle', 0.13 * far); }
    if (e.t === 'bear') { sparks(e.x, e.y - 25, 40, '#7fb84a', 330, 9); effect({ k: 'ring', x: e.x, y: e.y, r: 125, color: '#c8f58a', life: 0.45 }); tone(140, 55, 0.7, 'sawtooth', 0.22 * far); noise(0.5, 0.35 * far, 500); kick(10 * far); }
    if (e.t === 'reap') { effect({ k: 'reap', x: e.x, y: e.y, a: e.a, r: e.r, life: tall() ? 0.42 : 0.5 }); noise(0.3, 0.32 * far, 3000); tone(700, 170, 0.32, 'sine', 0.14 * far); }
    if (e.t === 'moonstep') { effect({ k: 'moonstep', x: e.x, y: e.y, a: e.a, life: 0.6 }); noise(0.16, 0.16 * far, 2600); tone(520, 1040, 0.22, 'sine', 0.1 * far); }
    if (e.t === 'eclipse') { const last = e.c === 2; effect({ k: 'eclipse', x: e.x, y: e.y, r: e.r, c: e.c, life: last ? 0.7 : 0.45 }); sparks(e.x, e.y, last ? 34 : 12, '#d8c4ff', last ? 420 : 260, 7); noise(last ? 0.5 : 0.22, (last ? 0.6 : 0.35) * far, last ? 900 : 3600); tone(last ? 220 : 620, last ? 48 : 240, last ? 0.6 : 0.2, 'triangle', 0.22 * far); kick((last ? 16 : 6) * far); }
    if (e.t === 'zap') { effect({ k: 'zap', x: e.x, y: e.y, pts: e.pts, life: 0.22 }); const [x, y] = e.pts.at(-1); sparks(x, y, 7, '#bff4ff', 240, 5); if (e.r) { effect({ k: 'ring', x, y: y + 15, r: e.r, color: '#8fe9ff', life: 0.35 }); kick(10 * far); } noise(0.12, 0.28 * far, 6000); tone(1800, 160, 0.13, 'sawtooth', 0.07 * far); }
    if (e.t === 'build') { sparks(e.x, e.y - 12, 16, '#ffd35c', 200, 5, 60); effect({ k: 'ring', x: e.x, y: e.y, r: e.big ? 90 : 45, color: '#ffc93c', life: 0.35 }); noise(0.1, 0.4 * far, 2600); tone(420, 640, 0.12, 'square', 0.07 * far); }
    if (e.t === 'magnet') { effect({ k: 'ring', x: e.x, y: e.y + 15, r: e.r, color: '#d9a6ff', life: 0.35 }); sparks(e.x, e.y, 20, '#d9a6ff', 260, 6); tone(90, 380, 0.3, 'sawtooth', 0.12 * far); kick(7 * far); }
    if (e.t === 'hooked') { if (!tall()) { const near = (ok) => S.f.map((f, i) => [f.dead <= 0 && ok(f, i) ? Math.hypot(f.x - e.x, f.y - e.y) : 1e9, i]).sort((a, b) => a[0] - b[0])[0]; const by = near((f) => f.cls === 10), to = near((f, i) => i !== by[1]); effect({ k: 'hooked', x: e.x, y: e.y, by: by[1], to: to[0] < 60 ? to[1] : -1, life: 0.55 }); } sparks(e.x, e.y - 20, 10, '#dbe5e8', 260); say('Hooked!', e.x, e.y - 10, '#ffe27a', 20); noise(0.1, 0.5 * far, 3000); }
    if (e.t === 'melt') { sparks(e.x, e.y - 15, 26, '#a3152f', 240, 8); tone(300, 80, 0.3, 'sine', 0.16 * far); }
    if (e.t === 'drain') sparks(e.x + (e.tx - e.x) * 0.3, e.y - 20 + (e.ty - e.y) * 0.3, 3, '#e0304f', 130, 6);
    if (e.t === 'slash') { effect({ k: 'slash', cls: S.f[e.i].form > 0 ? 12 : S.f[e.i].cls, x: e.x, y: e.y, a: e.a, r: e.r * 0.84, big: e.big, flip: S.f[e.i].combo % 2, life: tall() ? 0.32 : 0.28 }); noise(0.12, 0.2 * far, 4200); }
    if (e.t === 'cut') { const hit = () => { effect({ k: 'cut', big: e.big, cls: S.f[e.i]?.cls ?? S.f.find((f) => f.dead <= 0 && ([1, 7].includes(f.cls) || f.dash > 0) && Math.hypot(f.x - e.x, f.y - e.y) < 190)?.cls, x: e.x, y: e.y, a: e.a, life: tall() ? 0.25 : 0.32 }); sparks(e.x, e.y - 20, 8, '#ffffff', 300); noise(0.14, 0.35 * far, 5200); }; if (!tall() && !calm && ev.some((b) => b.t === 'blink' && b.i !== me && S.f[b.i]?.cls === 7)) setTimeout(() => S && hit(), 120); else hit(); } // an assassin has to get there first (rush in toon.js)
    if (e.t === 'spin') { effect({ k: 'spin', cls: S.f[e.i]?.cls, x: e.x, y: e.y, r: e.r, life: tall() ? 0.35 : 0.45 }); noise(0.25, 0.35 * far, 3800); }
    if (e.t === 'bow') { noise(0.06, 0.2 * far, 3000); tone(240, 420, 0.07, 'triangle', 0.09 * far); }
    if (e.t === 'nova') { effect({ k: 'nova', x: e.x, y: e.y + 15, r: e.r, color: '#bff0ff', life: tall() ? 0.8 : 0.7 }); sparks(e.x, e.y, 40, '#d5f7ff', 420, 8); tone(1400, 500, 0.35, 'triangle', 0.14 * far); }
    if (e.t === 'snap') { sparks(e.x, e.y, 14, '#dbe5e8', 260); say('Snap', e.x, e.y, '#fff', 20); noise(0.09, 0.6 * far, 3500); }
    if (e.t === 'holy') { effect({ k: 'holy', x: e.x, y: e.y, r: e.r, life: 0.55 }); kick(14 * far); tone(330, 660, 0.6, 'triangle', 0.2 * far); noise(0.4, 0.4 * far, 900); }
    if (e.t === 'rocket') { noise(0.35, 0.35 * far, 900); if (mine) kick(7); }
    if (e.t === 'cast') tone(260, 90, 0.3, 'sawtooth', 0.1 * far);
    if (e.t === 'soul') tone(520, 260, 0.18, 'triangle', 0.12 * far);
    if (e.t === 'dash') noise(0.16, 0.16 * far, 1400);
    if (e.t === 'guard') tone(900, 1100, 0.15, 'triangle', 0.1 * far);
    if (e.t === 'deflect') { sparks(e.x, e.y - 20, 12, '#d8f4ff', 380); tone(1500, 2300, 0.12, 'triangle', 0.18 * far); if (mine) say('Deflected', e.x, e.y - 20, '#9fdcff'); }
    if (e.t === 'blink') { sparks(e.x, e.y - 20, 22, '#8c74c4', 220, 8); tone(200, 700, 0.14, 'sine', 0.12 * far); }
    if (e.t === 'raise') { effect({ k: 'ring', x: e.x, y: e.y, r: e.big ? 110 : 45, color: '#5fe3a1', life: 0.4 }); sparks(e.x, e.y, e.big ? 30 : 8, '#5fe3a1', 160, 7, 80); tone(90, e.big ? 45 : 180, e.big ? 0.8 : 0.25, 'sawtooth', 0.1 * far); }
    if (e.t === 'bones' && e.k === 'morrakh') { tone(120, 24, 2.2, 'sawtooth', 0.3); noise(1.6, 0.6, 300); setTimeout(() => { kick(34); noise(0.9, 0.9, 220); tone(60, 22, 0.9, 'sine', 0.5); sparks(1200, 700, 60, '#a39a86', 260, 12, 80); }, 750); for (let i = 0; i < 40; i++) sparks(1100 + Math.random() * 300, 450 + Math.random() * 350, 2, i % 2 ? '#ffd35c' : '#ff9a4a', 300, 9, 90); }
    else if (e.t === 'bones') sparks(e.x, e.y - 15, e.big ? 30 : 8, '#efe9d8', 230, 6);
    if (e.t === 'stomp') { effect({ k: 'boom', kind: 'stone', x: e.x, y: e.y, r: 45, life: tall() ? 0.6 : 0.5 }); noise(0.3, 0.5 * far, 300); kick(9 * far); }
    if (e.t === 'puff') sparks(e.x, e.y - 20, 4, e.k === 'soul' ? '#5fe3a1' : '#ffe27a', 150, 4);
    if (e.t === 'boom') { effect({ k: 'boom', kind: e.k, x: e.x, y: e.y, r: e.r, life: tall() ? 0.65 : 0.6 }); sparks(e.x, e.y, e.r / (tall() ? 5 : 12), '#ff9a2a', e.r * 4, tall() ? 9 : 6);  noise(0.5, 0.75 * far, 600); tone(110, 35, 0.4, 'sine', 0.35 * far); kick((e.r / 9) * far); }
    if (e.t === 'heal') { sparks(e.x, e.y - 20, 14, '#8fd16a', 150, 6, 90); if (mine) { say('+50', e.x, e.y, '#a8ec86', 26); tone(500, 1000, 0.2, 'triangle', 0.15); } }
    if (e.t === 'warp') { for (const [x, y] of [[e.x, e.y], [e.tx, e.ty]]) { effect({ k: 'ring', x, y, r: 75, color: '#8dffcf', life: 0.45 }); sparks(x, y - 20, 18, '#8dffcf', 220, 6, 60); } tone(300, 900, 0.25, 'sine', 0.16 * far); tone(900, 250, 0.3, 'triangle', 0.08 * far); }
    if (e.t === 'spawn') effect({ k: 'ring', x: e.x, y: e.y, r: 80, color: TEAM[e.i], life: 0.5 });
    if (e.t === 'ult') { effect({ k: 'ring', x: e.x, y: e.y, r: 170, color: '#f0b23c', life: 0.5 }); say(CLASSES[S.f[e.i].cls].skills[4][0].toUpperCase(), e.x, e.y - 40, '#ffd35c', 24); tone(150, 600, 0.5, 'sawtooth', 0.1 * far); }
    if (e.t === 'hit') {
      if (mine) { wound(e.j >= 0 ? { ...e, id: `p${e.j}` } : e, e.n * grown()); if (performance.now() - lastBeep > 60) { lastBeep = performance.now(); tone(880, 700, 0.05, 'square', 0.035); } }
      if (e.n > 10) sparks(e.x, e.y - 22, 5, '#e0584a', 210); if (on) kick(Math.min(14, e.n * 0.5));
    }
    if (e.t === 'kill') {
      sparks(e.x, e.y - 20, 34, TEAM[e.j], 420, 8); effect({ k: 'ring', x: e.x, y: e.y, r: 100, color: TEAM[e.j], life: 0.45 }); tone(500, 50, 0.45, 'sawtooth', 0.12 * far);
      const li = document.createElement('li'); li.append(n(e.i) ?? (coop(S) ? (S.mode === 'boss' ? 'The dragon ' : S.story && e.k === 'dragon' ? 'Morrakh ' : e.k === 'king' ? 'Grubnik ' : MINI[e.k] ? MINI[e.k] + ' ' : 'Monsters ') : 'The arena '), face(e.i), VERB[e.k] ?? 'slew', face(e.j), n(e.j)); $('feed').append(li); while ($('feed').children.length > 5) $('feed').firstChild.remove(); setTimeout(() => li.remove(), 5000);
      if (mine) { tone(660, 1320, 0.25, 'triangle', 0.2); } else if (on) kick(20);
      slain(e);
    }
    if (e.t === 'over') { if (me >= 0) announceVoice(mine || e.team ? 'victory' : 'defeat', 9); announce(e.team === undefined ? (mine ? 'You win!' : `${n(e.i)} wins!`) : e.team ? 'Victory!' : 'Defeat', 7); if (mine || e.team) [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => tone(f, f, 0.3, 'triangle', 0.2), k * 130)); }
  }
}
// Take the server's truth, then replay inputs it has not seen yet.
function onState(m) {
  const old = S?.f.map((f, i) => ({ x: f.x + off[i].x, y: f.y + off[i].y })), was = S?.f.map((f) => f.dash), ev = m.s.ev;
  if (!S) { show(''); $('hud').hidden = false; $('hud').className = (touch ? 'touch ' : '') + (m.s.story ? 'quest' : ''); $('pad').hidden = !touch || m.you < 0; $('bar').hidden = m.you < 0; $('feed').replaceChildren(); $('slain').replaceChildren(); $('sidelog').replaceChildren(); squadKey = ''; dest = null; casting = 0; pulse.clear(); }
  const before = S?.phase === 'fight' ? S.t : 0;
  if (S) for (const e of ev) if (e.t === 'bones' && e.id !== undefined) { const o = S.minions.find((q) => q.id === e.id); if (o && !['dragon', 'morrakh', 'egg'].includes(o.k) && !ev.some((b) => b.t === 'boom' && Math.hypot(b.x - e.x, b.y - e.y) < 2)) fell({ ...o, x: e.x, y: e.y }); } else if (e.t === 'kill' && S.f[e.j] && !coop(S)) fellHero({ ...S.f[e.j], x: e.x, y: e.y }, e.j, S.f[e.i]);
  const first = !S; S = m.s; S.guess = true; me = m.you; if (first) placeSide(); song(); heat(S.t <= 60 && S.phase === 'fight'); if (before > 60 && S.t <= 60 && S.phase === 'fight') announceVoice('minute', 1);
  if (S.crystal && S.crystal.hurt < 0.3 && S.crystal.hp < S.crystal.max * 0.5 && performance.now() - warned > 20000) { warned = performance.now(); announceVoice('danger', 3); }
  pending = pending.filter((i) => i.seq > m.ack).slice(-40);
  for (const { b, a, d, g } of pending) { if (S.f[me]) S.f[me].in = { b, a, d, g }; step(S); }
  off = S.f.map((f, i) => { const x = old ? old[i].x - f.x : 0, y = old ? old[i].y - f.y : 0; return Math.hypot(x, y) > (f.dash > 0 || was?.[i] > 0 ? 240 : 90) ? { x: 0, y: 0 } : { x, y }; });
  onEvents(ev); hud();
}
let scoreKey = '', offerKey = '';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function result(p) {
  if (S.story) return S.team ? 'Quest cleared!' : 'Your team fell. You still earn some EXP.';
  const how = S.mode === 'crystal' ? (S.team ? 'The crystal is safe. ' : S.crystal.hp <= 0 ? `The crystal fell on wave ${S.wave}. ` : `Your team fell on wave ${S.wave}. `) : S.mode === 'boss' ? (S.team ? 'The dragon is slain. ' : S.t <= 0 ? 'The dragon got away. ' : 'Your team fell to the dragon. ') : '';
  const got = { hill: plural(p.score, 'point') + ' and ' + plural(p.kills, 'kill'), souls: plural(p.score, 'soul') + ' and ' + plural(p.kills, 'kill'), giant: plural(p.score, 'point') + ' and ' + plural(p.kills, 'kill') }[S.mode] ?? plural(p.kills, 'kill');
  return how || `You got ${got}.`;
}
const team = () => S.mode === 'crystal' || S.mode === 'boss'; // on a phone these two keep the screen as empty as they can
function status(p) {
  if (!p) return S.phase === 'over' ? 'Match over' : '';
  if (S.phase === 'over') return `${result(p)} ${counted}`.trim();
  if (p.dead > 0) return coop(S) && S.f.length > 1 ? `You are down. A friend can revive you by standing next to you. Back in ${Math.ceil(p.dead)}` : `Back in ${Math.ceil(p.dead)}`;
  if (S.phase === 'intro') return touch && !S.story ? (coop(S) ? '' : MODES[S.mode].short) : MODES[S.mode].text + (touch ? '' : ` ${scheme === 'lol' ? 'Right click' : moveKeys(scheme) || 'Arrow keys'} to move, ${KEYS()[0].toLowerCase()} to attack. Hold an ability to aim it, let go to cast.`);
  if (p.stun > 0) return 'Stunned'; if (S.story?.open) { const last = S.story.stage === questOf(S.story.id).stages.length - 1; return Math.hypot(p.x - GATE.x, p.y - GATE.y) < GATE.r ? (S.f.length > 1 ? 'Waiting for the others' : '') : last ? `Quest done! Take the gate ${MAPS[S.map]?.way ?? 'on the right'} to finish, or keep hunting` : `The gate ${MAPS[S.map]?.way ?? 'on the right'} is open. Go on, or keep hunting`; }
  if (S.hill && Math.hypot(p.x - S.hill.x, p.y - S.hill.y) < S.hill.r) return S.hill.by === me ? 'Holding the hill' : 'Contested! Clear everyone else out';
  if (S.altar && p.souls) return `Carrying ${plural(p.souls, 'soul')}. Take them to the altar`;
  if (touch && S.crystal && S.phase === 'fight' && S.rest > 0) { const tips = freshOn(S.wave + 1); return tips.length ? INFO[tips[Math.floor(S.rest / 3.5) % tips.length]].join(' ') : ''; } // phones: one short tip at a time
  if (S.crystal && S.phase === 'fight' && S.rest > 0) return `Next: ${nameOf(S.wave + 1)}. ` + freshOn(S.wave + 1).map((k) => INFO[k].join(' ') + '.').join(' ');
  if (p.cd[4] <= 0 && !(touch && team())) return `${CLASSES[p.cls].skills[4][0]} is ready` + (touch || KEYS()[4] === 'None' ? '' : `, press ${KEYS()[4]}`);
  return p.big ? 'You are the giant. Everyone is hunting you' : '';
}
// Story mode: your portrait, level and health in the corner, with your friends below.
let squadKey = '', bag = null; // bag: your EXP and coins, as the server counts them
function squad() {
  const key = me + S.f.map((f) => f.name + f.lv + f.gear).join(), list = S.f.map((f, i) => ({ f, i })).sort((a, b) => (b.i === me) - (a.i === me));
  if (key !== squadKey || $('scores').children.length !== S.f.length) { squadKey = key; $('scores').replaceChildren(...list.map(({ f, i }) => el('li', i === me ? 'me' : '', face(i), el('div', '', el('b', '', ...numbered(f.name)), el('small', '', `Level ${f.lv ?? 1}`), el('p', '', el('u', ''), el('span', ''))), ...(i === me ? [el('footer', '', el('i', '', el('s', '')), el('span', 'coin', ''))] : [])))); }
  const mine = $('scores').querySelector('footer'); if (mine && bag) { const g = progress(bag.exp); mine.querySelector('s').style.width = `${g.need ? g.have / g.need * 100 : 100}%`; mine.title = g.need ? `${g.have} of ${g.need} EXP` : 'Top level'; mine.lastChild.textContent = bag.coins.toLocaleString('en'); }
  list.forEach(({ f, i }, k) => { const li = $('scores').children[k], v = Math.max(0, f.hp / f.max); li.classList.toggle('down', f.dead > 0); li.querySelector('u').style.setProperty('--v', v); li.querySelector('p').className = v < 0.35 ? 'low' : ''; li.querySelector('p span').textContent = i === me ? `${Math.ceil(Math.max(0, f.hp) * grown())} / ${Math.ceil(f.max * grown())}` : ''; });
}
function hud() {
  const p = S.f[me], t = Math.max(0, Math.ceil(S.phase === 'intro' ? MODES[S.mode].time : S.t));
  const q = S.story && questOf(S.story.id), st = S.story; $('clock').classList.toggle('words', !!q);
  $('clock').textContent = q ? (st.goal ? `${MAPS[S.map].name}: ${Math.min(st.beaten, st.goal)} of ${st.goal} beaten` : st.lives ? plural(st.lives, 'second chance') : 'Last chance') : S.mode !== 'crystal' ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : S.phase === 'fight' && S.rest > 0 ? `Wave ${S.wave + 1} in ${Math.ceil(S.rest)}` : `Wave ${Math.max(1, S.wave)} of ${WAVES.length}`;
  const boss = S.minions.find((m) => m.k === 'dragon' || m.k === 'king' || m.k === 'morrakh' || MINI[m.k]), bar = boss ? [boss.hp / boss.max, MINI[boss.k] ? MINI[boss.k] : boss.k === 'king' ? 'Grubnik, the Goblin King' : boss.k === 'morrakh' ? ['Morrakh, the dragon below', 'Morrakh, awake and angry', 'Morrakh, burning'][(boss.phase ?? 1) - 1] : ['Dragon', 'Dragon, in the air', 'Dragon, enraged'][(S.raid?.phase ?? 1) - 1]] : S.crystal ? [S.crystal.hp / S.crystal.max, `Crystal ${Math.ceil(S.crystal.hp)}`] : null;
  $('goal').hidden = !bar; if (bar) { $('goal').className = boss ? 'boss' : ''; const [lag, now, cuts, num, name] = $('goal').children; for (const u of [lag, now]) u.style.setProperty('--v', Math.max(0, bar[0])); name.textContent = bar[1] + (boss && S.crystal ? ` (crystal ${Math.ceil(S.crystal.hp)})` : '');
    num.textContent = boss ? `${Math.ceil(Math.max(0, boss.hp) * grown()).toLocaleString('en')} / ${Math.ceil(boss.max * grown()).toLocaleString('en')}` : ''; const at = !boss ? '' : boss.k === 'morrakh' ? '34 67' : boss.k === 'king' ? '50' : ''; if (cuts.dataset.at !== at) { cuts.dataset.at = at; cuts.replaceChildren(...at.split(' ').filter(Boolean).map((v) => { const c = el('s', ''); c.style.left = v + '%'; return c; })); } } // the notches are where the fight changes
  const key = me + S.mode + S.f.map((f) => f.name + f.score + '/' + (S.mode === 'boss' ? Math.round(f.dealt / 50) : '') + '/' + f.deaths + '/' + f.souls + f.big).join();
  if (S.story) squad(); else if (key !== scoreKey || !$('scores').children.length) {
    scoreKey = key;
    $('scores').replaceChildren(...S.f.map((f, i) => ({ f, i })).sort((a, b) => (S.mode === 'boss' ? b.f.dealt - a.f.dealt : b.f.score - a.f.score)).map(({ f, i }) => { const li = document.createElement('li'), d = document.createElement('i'), b = document.createElement('b'); d.style.background = TEAM[i]; b.textContent = S.mode === 'souls' ? f.score + (f.souls ? ` +${f.souls}` : '') : S.mode === 'hill' || S.mode === 'giant' ? f.score : S.mode === 'boss' ? Math.round(f.dealt / 50) * 50 : S.story ? f.score : `${f.score} / ${f.deaths}`; if (i === me) li.className = 'me'; li.append(d, f.name + (f.big ? ' (giant)' : ''), ...(f.lv ? [el('small', '', `Lv ${f.lv}`)] : []), b); return li; }));
  }
  $('watch').hidden = !!p; $('bar').hidden = !p; $('pad').hidden = !touch || !p; $('hud').classList.toggle('touch', touch); $('hud').classList.toggle('team', team()); $('hud').classList.toggle('intro', S.phase === 'intro');
  if (!p) { if (!S.f[cam.follow]) cam.follow = Math.max(0, S.f.findIndex((f) => f.level < 0)); const f = S.f[cam.follow]; $('watched').textContent = `Watching ${f.name}, ${CLASSES[f.cls].name}`; $('watched').style.color = TEAM[cam.follow]; $('watchtip').textContent = touch ? 'You play in the next match' : 'You play in the next match. Click or press A and D to switch.'; }
  $('note').textContent = status(p);
  const ok = p && S.phase === 'fight' ? p.offer.join() : '';
  if (ok !== offerKey) {
    offerKey = ok; $('offer').hidden = !ok; const h = document.createElement('h3'); h.textContent = 'Wave cleared! Choose an upgrade';
    $('offer').replaceChildren(h, ...(ok ? p.offer : []).map((u, k) => { const b = document.createElement('button'), n = document.createElement('b'); b.type = 'button'; n.textContent = (touch ? '' : `${k + 1}. `) + UPGRADES[u][0]; b.append(n, UPGRADES[u][1]); b.onpointerdown = (e) => { e.preventDefault(); pulse.set(PICKS[k], 3); }; return b; }));
  }
  if (!p) return;
  const c = CLASSES[p.cls]; $('hp').firstChild.style.setProperty('--v', Math.max(0, p.hp / p.max)); $('hp').lastChild.textContent = Math.ceil(p.hp * grown()); $('hp').className = p.hp < p.max * 0.35 ? 'low' : '';
  { // abilities with two uses show a bar for each, filling as it comes back
    const em = tiles[3].children[4], two = c.skills[3][3]; em.hidden = !two; if (two) [p.cd[3], p.cd2].forEach((left, k) => { const u = em.children[k], full = left <= 0; u.className = full ? 'full' : ''; u.style.setProperty('--n', full ? '100%' : `${Math.max(0, 1 - left / c.skills[3][2]) * 100}%`); });
  }
  if (!touch && tilesFor !== p.cls) { tilesFor = p.cls; tiles.forEach((d, i) => icon(d.children[5], p.cls, i)); }
  tiles.forEach((d, i) => { const left = i ? p.cd[i] : 0, v = Math.min(1, left / c.skills[i][2]); d.children[3].textContent = left <= 0 ? '' : left < 1 ? left.toFixed(1) : Math.ceil(left); d.children[0].style.transform = `scaleY(${v})`; d.children[1].textContent = c.skills[i][0]; d.children[2].textContent = KEYS()[i]; d.children[2].className = KEYS()[i].length > 1 ? 'word' : ''; d.className = casting === BITS[i] ? 'on' : left > 0 ? 'cool' : i === 4 ? 'ready' : ''; }); if (touch) paintKeys(p, S.phase === 'intro' && !team());
}
function tick() {
  if (!S) return;
  if (S.f[me]) { const { b, a, d, g } = read(), i = { b, a: Math.round(a * 1000) / 1000, d: Math.round(d), g: Math.round(g * 1000) / 1000, seq: ++seq }; send({ t: 'in', ...i }); pending.push(i); S.f[me].in = { b: i.b, a: i.a, d: i.d, g: i.g }; }
  step(S); // sounds and effects come from the server's events
}
let then = performance.now(), acc = 0;
let frames = 0, quiet = 0, lastSize = 0, townDt = 0, awake = null; // awake: our own app lets the phone go to sleep in the menus, never in a match
requestAnimationFrame(function frame(now) {
  if (touch && now - then < 12) { requestAnimationFrame(frame); return; } // 60 pictures a second are plenty, also on phones that could do 120
  const dt = Math.min(0.1, (now - then) / 1000); then = now; acc += dt;
  while (acc >= 1 / 60) { acc -= 1 / 60; tick(); }
  const n = ++frames; if (!touch || n % 4 === 0) paintScene(now); if (!touch || n % 3 === 0) animate(now); // pictures in the menus move at a calmer pace on phones, which keeps them cool
  const e = Math.exp(-14 * dt); for (const o of off) { o.x *= e; o.y *= e; }
  if (awake !== !!S) { awake = !!S; try { window.webkit?.messageHandlers?.buzz?.postMessage(awake ? 'stay' : 'rest'); } catch {} }
  if (S || inTown() && !lob) quiet = 0; else if (touch && innerWidth + innerHeight === lastSize && (quiet += dt) > 1.5) { if (quiet < 8) { requestAnimationFrame(frame); return; } quiet = 1.4; } lastSize = innerWidth + innerHeight; // behind a phone's menus the arena stands still
  if (inTown() && !S && !lob) { townDt += dt; if (touch && townStill() && n % 3) { requestAnimationFrame(frame); return; } townFrame(townDt, now / 1000); townDt = 0; $('c').style.cursor = 'default'; requestAnimationFrame(frame); return; }
  draw(S && { ...S, f: S.f.map((f, i) => ({ ...f, x: f.x + off[i].x, y: f.y + off[i].y })) }, me, dt, now / 1000, aim, touch, touch ? aiming() : casting ? BITS.indexOf(casting) : 0, touch && look3 ? look3 : last);
  $('c').style.cursor = S && S.f[me] && !touch ? 'none' : 'default';
  requestAnimationFrame(frame);
});
