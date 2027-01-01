import http from 'node:http';
import os from 'node:os';
import { readFile, stat } from 'node:fs/promises';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { WebSocketServer } from 'ws';
import { randomUUID, createHash } from 'node:crypto';
import { cleanName, cleanChat } from './names.js';
import { openDb } from './db.js';
import { makeAccounts, sameSite, Ledger } from './accounts.js';
import { makeFighter, makeState, step, MAX, CLASSES, noInput } from './public/sim.js';
import { bot, BOT_NAMES } from './public/bots.js';
import { MODES } from './public/modes.js';
import { MAPS } from './public/map.js';
import { questOf, keyOf, isOpen, outfit, prize, drop, blank, heroOf, levelAt, MAX_EXP } from './public/story.js';

// Story mode and its town are put away for now. Start the server with STORY=on to have them back: everything they need is still here.
const STORY = process.env.STORY === 'on';
const rooms = new Map(), towns = new Set();
function whereIs(pid) { // for friends lists: only private lobbies with room can be joined
  for (const r of rooms.values()) if (r.members.some((m) => m.pid === pid)) return { doing: r.story ? 'In story mode' : r.open ? 'In an online match' : r.s ? 'In a match' : 'In a lobby', code: r.open || r.members.length >= MAX ? undefined : r.code };
  for (const t of towns) for (const p of t.folk.values()) if (p.pid === pid) return { doing: 'In town' };
  return null;
}
const PORT = process.env.PORT || 3000;
const PUBLIC_WAIT = +(process.env.PUBLIC_WAIT || 15), MAX_ROOMS = 300; // seconds an online match waits for more players
if (process.env.TEST_SECONDS) for (const m of Object.values(MODES)) m.time = +process.env.TEST_SECONDS; // short matches for the tests
const accounts = makeAccounts(await openDb().catch((e) => { console.error('No accounts, the database did not open:', e.message); return null; }), whereIs);
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', mp3: 'audio/mpeg', jpg: 'image/jpeg' };
const FILES = new Set(['index.html', 'style.css', 'painted.js', 'view.js', 'sim.js', 'map.js', 'bots.js', 'draw.js', 'heroes.js', 'beasts.js', 'scenes.js', 'stage.js', 'reticle.js', 'badges.js', 'modes.js', 'horde.js', 'brood.js', 'client.js', 'binds.js', 'account.js', 'countries.js', 'music.js', 'story.js', 'lands.js', 'edges.js', 'sights.js', 'wonders.js', 'wilds.js', 'feral.js', 'saga.js', 'raid.js', 'dragon.js', 'wyrm.js', 'gear.js', 'tale.js', 'pals.js', 'world.js', 'brush.js', 'landmarks.js', 'town.js', 'mobs.js', 'mobkit.js', 'wolf.js', 'heromoves.js', 'easel.js', 'hero-gunner.js', 'hero-samurai.js', 'hero-necromancer.js', 'hero-pyromancer.js', 'hero-frost-witch.js', 'hero-ranger.js', 'hero-paladin.js', 'hero-assassin.js', 'hero-engineer.js', 'hero-shaman.js', 'hero-pirate.js', 'hero-vampire.js', 'hero-druid.js', 'hero-time-mage.js', 'hero-moon-reaper.js', 'hero-jester.js', 'hero-valkyrie.js', 'hero-golem.js', 'hero-bear.js', 'summons.js', 'spells.js', 'toon.js', 'touch.js', 'icons.js', 'regalia.js', 'bedrock.js', 'forge.js', 'aura.js', 'mobmoves.js']);
// Files are read and squeezed once and then kept in memory, until they change on disk. The tag is a fingerprint of what is inside:
// a browser that still has the same one gets a short "nothing new" instead of the file.
const shelf = new Map();
async function fetchFile(f) {
  const at = new URL('./public/' + f, import.meta.url), when = await stat(at).then((s) => s.mtimeMs, () => 0), old = shelf.get(f); if (!when) return null; if (old?.when === when) return old;
  let body = await readFile(at); if (f === 'index.html') body = Buffer.from(await dress(String(body)));
  const kept = { when, body, tag: `W/"${createHash('sha1').update(body).digest('base64url')}"`, small: /\.(mp3|jpg)$/.test(f) ? null : await promisify(gzip)(body, { level: 9 }) }; shelf.set(f, kept); return kept;
}
// The page names every script the game starts with, so they all come at once instead of one finding the next.
async function dress(page) {
  const all = new Set(['client.js']); for (const f of all) for (const [, n] of String(await readFile(new URL('./public/' + f, import.meta.url))).matchAll(/^(?:import|export) .*? from '\.\/([\w-]+\.js)'/gm)) all.add(n);
  return page.replace('<html lang="en">', `<html lang="en"${STORY ? ' data-story' : ''}>`).replace('</head>', [...all].map((n) => `<link rel="modulepreload" href="/${n}">`).join('') + '\n</head>');
}
const lan = () => Object.values(os.networkInterfaces()).flat().filter((a) => a.family === 'IPv4' && !a.internal).map((a) => `http://${a.address}:${PORT}`);
const server = http.createServer(async (req, res) => {
  const f = req.url.split('?')[0].slice(1) || 'index.html';
  if (f.startsWith('api/')) { await accounts.handle(req, res); return; }
  if (f === 'status') { // how many people are in online matches, for the menu
    let players = 0; for (const r of rooms.values()) if (r.open) players += r.members.length;
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ players, story: STORY, town: [...towns].reduce((n, t) => n + t.folk.size, 0) })); return;
  }
  if (!FILES.has(f) && !/^(voice\/[a-z]+-[a-z]+|music\/(lobby|battle))\.mp3$/.test(f) && !/^quest-[a-z]+\.jpg$/.test(f)) { res.writeHead(404).end('Not found'); return; }
  const kept = await fetchFile(f); if (!kept) { res.writeHead(404).end('Not found'); return; }
  const head = { 'content-type': TYPES[f.split('.')[1]] + '; charset=utf-8', 'cache-control': /\.(mp3|jpg)$/.test(f) ? 'public, max-age=604800' : 'no-cache', etag: kept.tag, 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
  if ((req.headers['if-none-match'] || '').includes(kept.tag.slice(3, -1))) { res.writeHead(304, head).end(); return; } // they have it already
  if (!kept.small || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, head).end(kept.body); return; }
  res.writeHead(200, { ...head, 'content-encoding': 'gzip' }).end(kept.small);
});

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
function newCode() {
  for (;;) { const c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); if (!rooms.has(c)) return c; }
}
const send = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 200_000) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };

// Bots pick whichever class the fight has least of.
function rarest(f) {
  const n = CLASSES.map((_, i) => f.filter((p) => p.cls === i).length + Math.random() * 0.5);
  return n.indexOf(Math.min(...n));
}

const randomMode = (not) => { const k = Object.keys(MODES).filter((m) => m !== not); return k[Math.floor(Math.random() * k.length)]; };
// Online: a waiting room first (the fullest), then a running match with a bot to replace, then a new room.
function matchmake(want, pid) {
  const any = !Object.keys(MODES).includes(want), ok = [...rooms.values()].filter((r) => r.open && r.members.length < MAX && !(pid && r.members.some((m) => m.pid === pid)) && (any || r.mode === want)).sort((a, b) => b.members.length - a.members.length);
  const r = ok.find((q) => !q.s) ?? ok.find((q) => q.spare()); if (r) return r;
  if (rooms.size >= MAX_ROOMS) return null;
  const n = new Room(true, any ? randomMode() : want); n.any = any; return n;
}

class Room {
  constructor(open = false, mode = 'ffa') {
    this.open = open; this.any = false; this.wait = PUBLIC_WAIT; // open rooms are online matches: no host, they start by themselves
    this.code = newCode(); this.members = []; this.level = open ? 1 : 0; this.mode = mode; this.fill = true; this.terrain = 'random'; this.s = null; this.chat = []; this.story = null; rooms.set(this.code, this);
  }

  // In team modes bots are your teammates, so they play well whatever the difficulty.
  botLevel() { return MODES[this.mode].coop ? 2 : this.level; }
  join(ws, name, account) {
    const m = { ws, name, account, pid: account?.id, cls: this.free(this.members.length), row: -1, wins: 0, f: null, q: [], ack: 0, seen: Date.now(), ready: false, said: [], prof: blank() };
    this.members.push(m); if (this.chat.length) send(ws, { chat: this.chat });
    if (this.open) {
      this.wait = this.members.length >= MAX ? Math.min(this.wait, 5) : Math.max(this.wait, 8);
      const b = this.spare(); // match already running: take over from a bot
      if (b) { Object.assign(b, { name: this.title(m), level: -1, in: noInput() }); m.f = b; if (m.pid) this.ledger.enter(m.pid, this.s.tick); }
    }
    this.refresh(m); this.lobby(); this.say(null, `${this.title(m)} joined`);
    return m;
  }
  // Lobby chat, for private lobbies only: strangers in online matches cannot write to each other. Lines without a name are news.
  say(m, text) {
    if (this.open) return;
    const line = { by: m ? this.title(m) : '', text }; this.chat.push(line); this.chat = this.chat.slice(-40);
    for (const o of this.members) send(o.ws, { chat: [{ ...line, you: o === m || undefined }] });
  }
  // ---------- story mode ----------
  // Guests have a save too, but it lasts only as long as they stay in the lobby.
  refresh(m) { return (m.loading = this.reload(m)); }
  async reload(m) {
    if (!m.pid || !accounts.progress) return; await this.bank(m); const n = (m.asked = (m.asked ?? 0) + 1);
    try { const p = await accounts.progress.load(m.pid); if (m.asked !== n || !this.members.includes(m)) return; m.prof = p; if (this.story && !this.s) this.lobby(); } catch (e) { console.error('could not load a save:', e.message); }
  }
  pick(id, hard, host) { if (!questOf(id) || !isOpen(host.prof.cleared, id, hard)) return false; this.story = { id, hard }; this.mode = 'story'; return true; }
  // A monster fell: everyone on the quest gets their share. It counts at once, and is written down every few seconds.
  loot(e) {
    const { id, hard } = this.s.story, q = questOf(id);
    for (const m of this.members) {
      if (!m.f) continue; const c = m.f.cls, h = heroOf(m.prof, c), lv = levelAt(h.exp), got = drop(q, hard, lv, e.k, e.rich), exp = Math.min(MAX_EXP, h.exp + got.exp), now = levelAt(exp);
      m.prof = { ...m.prof, coins: m.prof.coins + got.coins, heroes: { ...m.prof.heroes, [c]: { ...h, exp } } }; m.hunt.exp += got.exp; m.hunt.coins += got.coins;
      if (m.pid && accounts.progress) { m.gain ??= { cls: c, exp: 0, coins: 0 }; m.gain.exp += got.exp; m.gain.coins += got.coins; }
      if (now > lv) { const o = outfit(m.prof, c, q, hard), f = m.f; Object.assign(f, { lv: now, pw: o.pw, max: Math.round(CLASSES[c].hp * o.vit) }); f.base = f.max; if (f.dead <= 0) f.hp = f.max; this.ev.push({ t: 'level', i: this.s.f.indexOf(f), lv: now, x: f.x, y: f.y }); }
      this.bag(m, c);
    }
  }
  bag(m, c) { send(m.ws, { bag: { exp: heroOf(m.prof, c).exp, coins: m.prof.coins } }); }
  bank(m) { // one write at a time for each player. What could not be written is tried again
    return (m.saving = (m.saving ?? Promise.resolve()).then(async () => { const g = m.gain; if (!g) return; m.gain = null; try { await accounts.progress.reward(m.pid, g.cls, null, () => g); } catch (e) { console.error('could not save what was found:', e.message); if (m.gain) { m.gain.exp += g.exp; m.gain.coins += g.coins; } else m.gain = g; } }));
  }
  async reward() {
    const s = this.s, { id, hard } = s.story, q = questOf(id), won = s.team, key = won ? keyOf(id, hard) : null, part = s.story.stage / q.stages.length;
    await Promise.all(this.members.filter((m) => m.f).map(async (m) => {
      const c = m.f.cls, hunt = m.hunt, was = heroOf(m.prof, c).exp, sumOf = (first) => { const p = prize(q, hard, levelAt(was), first); return won ? p : { exp: Math.round(p.exp * 0.4 * part), coins: Math.round(p.coins * 0.3 * part) }; }; // losing still teaches something
      let first = won && !m.prof.cleared.includes(key), saved = false; await this.bank(m);
      if (m.pid && accounts.progress) try { first = await accounts.progress.reward(m.pid, c, key, sumOf); saved = true; m.prof = await accounts.progress.load(m.pid); } catch (e) { console.error('could not save a reward:', e.message); }
      const got = sumOf(first), h = heroOf(m.prof, c); if (!saved) m.prof = { ...m.prof, coins: m.prof.coins + got.coins, cleared: key && !m.prof.cleared.includes(key) ? [...m.prof.cleared, key] : m.prof.cleared, heroes: { ...m.prof.heroes, [c]: { ...h, exp: Math.min(MAX_EXP, was + got.exp) } } };
      send(m.ws, { prize: { id, hard, won, first, ...got, hunt: { exp: hunt.exp, coins: hunt.coins }, cls: c, from: hunt.from, to: m.prof.heroes[c].exp, saved } });
    }));
    if (!this.s) this.lobby();
  }
  // Everyone plays a different fighter. In a private lobby only locking in (ready) claims one; online matches start by themselves, so there picking does.
  taken(cls, me) { return this.members.some((m) => m !== me && m.cls === cls && (this.open || m.ready)); }
  free(from) { let c = from; while (this.members.some((m) => m.cls === c % CLASSES.length)) c++; return c % CLASSES.length; }
  get locked() { return this.open || this.members.length < 2 || this.members.every((m) => m.ready); } // alone there is nobody to wait for
  // How the match went, shown back in the lobby.
  sum() {
    const s = this.s, r = Math.round; for (const m of this.members) m.row = s.f.indexOf(m.f);
    this.last = { id: this.match, mode: this.mode, story: this.story ?? undefined, map: s.map, secs: r(s.tick / 60) - 3, winner: s.winner, team: s.team, rows: s.f.map((f) => ({ name: f.name, cls: f.cls, bot: f.level >= 0, who: this.members.find((m) => m.f === f && m.account) ? `${f.name.split('#')[0]}#${this.members.find((m) => m.f === f).account.tag}` : undefined, score: r(f.score), kills: f.kills, deaths: f.deaths, dealt: r(f.dealt), taken: r(f.taken), best: f.best })) };
  }
  // Players who share a name show their number too, or a count if they are guests.
  title(m) { // in story mode signed-in players always show their number, elsewhere only when two share a name
    if (this.story && m.account) return `${m.name}#${m.account.tag}`;
    const same = this.members.filter((o) => o.name.toLowerCase() === m.name.toLowerCase()); if (same.length < 2) return m.name;
    return m.account ? `${m.name}#${m.account.tag}` : same.indexOf(m) ? `${m.name} (${same.indexOf(m) + 1})` : m.name;
  }
  // Hands a member's fighter to a bot.
  drop(m) { if (!m.f) return; if (m.gain) this.bank(m); m.f.level = this.botLevel(); m.f.in = noInput(); m.f = null; if (m.pid) this.ledger.exit(m.pid, this.s.tick); }
  // Only online matches with two or more signed-in players go on the leaderboard.
  settle() {
    const s = this.s, by = (f) => this.members.find((m) => m.f === f)?.pid, list = this.open && this.ledger.finish(s.tick, (s.team === undefined ? [s.f[s.winner]] : s.team ? s.f : []).map(by).filter(Boolean));
    if (!list) return;
    accounts.record(this.match, this.mode, list).then(() => { for (const r of list) for (const m of this.members) if (m.pid === r.pid) send(m.ws, { counted: r.won }); }, (e) => console.error('could not save a result:', e.message));
  }
  spare() { return this.s && this.s.phase !== 'over' ? this.s.f.find((p) => p.level >= 0) : null; }
  leave(m) {
    const name = this.title(m); this.members = this.members.filter((x) => x !== m);
    this.drop(m); // a bot finishes the fight for them
    if (!this.members.length) rooms.delete(this.code); else { this.lobby(); this.say(null, `${name} left`); }
  }
  lobby() {
    const members = this.members.map((m) => ({ name: this.title(m), cls: m.cls, wins: m.wins, country: m.account?.country || undefined, signed: !!m.pid, ready: m.ready, ...(this.story && { lv: levelAt(heroOf(m.prof, m.cls).exp), gear: heroOf(m.prof, m.cls).gear }) }));
    this.members.forEach((m, you) => send(m.ws, { lobby: { code: this.code, members, you, level: this.level, mode: this.mode, story: this.story ? { ...this.story, open: this.members[0].prof.cleared, prof: m.prof } : undefined, fill: this.fill, terrain: this.terrain, last: this.s ? undefined : this.last, row: m.row, playing: !!this.s, open: this.open, starts: Math.ceil(this.wait), lan: this.open ? '' : lan()[0] || '' } }));
  }
  start() {
    if (this.s || !this.locked || (!this.fill && this.members.length < 2 && !MODES[this.mode].coop)) return;
    const f = this.members.map((m) => { m.q = []; m.ack = 0; m.seen = Date.now(); m.ready = false; m.f = makeFighter(this.title(m), m.cls); if (this.story) Object.assign(m.f, outfit(m.prof, m.cls, questOf(this.story.id), this.story.hard)); return m.f; });
    this.ledger = new Ledger(); this.match = randomUUID(); for (const m of this.members) if (m.pid) this.ledger.enter(m.pid, 0);
    const names = BOT_NAMES.filter((n) => !f.some((p) => p.name === n)).sort(() => Math.random() - 0.5);
    while (this.fill && f.length < MAX) f.push(makeFighter(names.pop(), rarest(f), this.botLevel()));
    f.sort(() => Math.random() - 0.5);
    const maps = Object.keys(MAPS).filter((k) => k !== this.map); this.map = MAPS[this.terrain] ? this.terrain : maps[Math.floor(Math.random() * maps.length)]; // random never repeats the last one
    this.s = makeState(f, Math.floor(Math.random() * 2 ** 32), this.mode, this.story ? 1 + this.story.hard : this.level, this.map, this.story ? { story: { ...this.story } } : {}); this.mem = f.map(() => ({})); this.over = 0; this.n = 0; this.ev = [];
    if (this.story) for (const m of this.members) { m.hunt = { from: heroOf(m.prof, m.f.cls).exp, exp: 0, coins: 0 }; this.bag(m, m.f.cls); }
    this.lobby();
  }
  tick() {
    const s = this.s;
    if (!s) { if (this.open && this.members.length && (this.wait -= 1 / 60) <= 0) this.start(); return; }
    for (const m of this.members) {
      if (!m.f) continue;
      if (this.open && s.phase === 'fight' && Date.now() - m.seen > 30000) { m.seen = Infinity; send(m.ws, { err: 'You were away, so a bot took your place.' }); m.ws.close(); continue; }
      // Keep the buffer short so a lag spike does not become permanent delay.
      while (m.q.length > 5) { const d = m.q.shift(); m.q[0].b |= d.b & 7648; }
      const n = m.q.shift();
      if (n) { m.f.in = { b: n.b, a: n.a, d: n.d, g: n.g }; m.ack = n.seq; }
    }
    s.f.forEach((f, i) => { if (f.level >= 0) f.in = bot(s, i, this.mem[i]); });
    step(s); this.ev.push(...s.ev);
    if (this.story) { for (const e of s.ev) if (e.t === 'loot') this.loot(e); if (s.tick % 480 === 0) for (const m of this.members) if (m.gain) this.bank(m); }
    if (s.phase === 'over' && !this.over++) { for (const m of this.members) if (m.f && (s.team || m.f === s.f[s.winner])) m.wins++; this.sum(); if (this.story) this.reward(); else this.settle(); }
    if (this.over > 60 * 2.5) { this.s = null; this.members.forEach((m) => { m.f = null; }); this.wait = PUBLIC_WAIT; if (this.any) this.mode = randomMode(this.mode); this.lobby(); return; }
    if (++this.n % 2) return;
    const body = JSON.stringify({ ...s, ev: this.ev }, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
    this.ev = [];
    for (const m of this.members) send(m.ws, `{"you":${s.f.indexOf(m.f)},"ack":${m.ack},"s":${body}}`);
  }
}

// ---------- the town ----------
// Where story mode players meet between quests. A town holds a couple of dozen people, then the next one opens.
const TOWN_MAX = 24, MAX_TOWNS = 40; let visitor = 0;
class Town {
  folk = new Map();
  static find() { const t = [...towns].filter((o) => o.folk.size < TOWN_MAX).sort((a, b) => b.folk.size - a.folk.size)[0]; if (t || towns.size >= MAX_TOWNS) return t; const n = new Town(); towns.add(n); return n; }
  static card({ id, name, cls, gear, lv, who, x, y, left }) { return { id, name, cls, gear, lv, who, x, y, left }; }
  all(o, not) { const text = JSON.stringify(o); for (const p of this.folk.values()) if (p !== not) send(p.ws, text); }
  static async dress(p, cls) { // level and gear come from the save, never from the browser
    let prof = blank(); if (p.pid && accounts.progress) try { prof = await accounts.progress.load(p.pid); } catch (e) { console.error('could not load a save:', e.message); }
    const h = heroOf(prof, cls); Object.assign(p, { cls, gear: h.gear, lv: levelAt(h.exp) });
  }
  static place(p, m) { if (Number.isFinite(m.x) && Number.isFinite(m.y)) Object.assign(p, { x: Math.round(Math.max(24, Math.min(1776, m.x))), y: Math.round(Math.max(380, Math.min(830, m.y))), left: !!m.left, moved: true }); }
  static async join(ws, m, account) {
    const p = { id: ++visitor, ws, pid: account?.id, name: account?.name ?? cleanName(m.name), who: account ? `${account.name}#${account.tag}` : undefined, x: 900, y: 680, said: [], dressed: Date.now() }; Town.place(p, m); await Town.dress(p, CLASSES[m.cls] ? m.cls : 0);
    if (ws.readyState !== 1) return null; const t = Town.find(); if (!t) { send(ws, { err: 'The town is full.' }); return null; }
    send(ws, { town: { you: p.id, name: p.who ?? p.name, folk: [...t.folk.values()].map(Town.card) } }); t.folk.set(p.id, p); p.town = t; t.all({ come: Town.card(p) }, p); return p;
  }
  static async hear(p, m) {
    if (m.t === 'at') Town.place(p, m);
    else if (m.t === 'say' && typeof m.text === 'string') { const now = Date.now(), text = cleanChat(m.text); p.said = p.said.filter((t) => now - t < 8000); if (text && p.said.length < 5) { p.said.push(now); p.town.all({ said: { id: p.id, text } }); } }
    else if (m.t === 'look' && Number.isInteger(m.cls) && CLASSES[m.cls] && Date.now() - p.dressed > 300) { p.dressed = Date.now(); const was = [p.cls, p.gear, p.lv].join(); await Town.dress(p, m.cls); if (was !== [p.cls, p.gear, p.lv].join() && p.town.folk.has(p.id)) p.town.all({ come: Town.card(p) }, p); }
  }
  static leave(p) { p.town.folk.delete(p.id); if (p.town.folk.size) p.town.all({ gone: p.id }); else towns.delete(p.town); }
}
setInterval(() => { for (const t of towns) { const at = []; for (const p of t.folk.values()) if (p.moved) { p.moved = false; at.push([p.id, p.x, p.y, +p.left]); } if (at.length) t.all({ at }); } }, 100);

const wss = new WebSocketServer({ server, maxPayload: 1024, perMessageDeflate: { threshold: 256, zlibDeflateOptions: { level: 2, memLevel: 8 } } }); // snapshots repeat themselves a lot, so they shrink well
// Drop connections that died without saying so, such as a phone that lost signal.
setInterval(() => { for (const ws of wss.clients) { if (ws.quiet) { ws.terminate(); continue; } ws.quiet = true; ws.ping(); } }, 20000);
process.on('SIGTERM', () => process.exit(0));
wss.on('connection', (ws, req) => {
  let room = null, me = null, busy = false, local = null; // local: someone in the town
  ws.on('error', () => {}); ws.on('pong', () => { ws.quiet = false; });
  ws.on('message', async (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (local) { await Town.hear(local, m); return; }
    if (!room) {
      if (busy || !['create', 'join', 'quick', 'town'].includes(m.t)) return;
      if (!STORY && (m.t === 'town' || m.quest !== undefined)) { send(ws, { err: 'Story mode is closed for now.' }); return; }
      busy = true; const account = sameSite(req) ? await accounts.who(req).catch(() => null) : null; if (m.t === 'town') { local = await Town.join(ws, m, account); if (local && ws.readyState !== 1) Town.leave(local); busy = false; return; }
      busy = false; if (ws.readyState !== 1) return;
      const r = m.t === 'quick' ? matchmake(String(m.mode), account?.id) : m.t === 'join' ? rooms.get(String(m.code || '').toUpperCase().trim()) : rooms.size < MAX_ROOMS ? new Room() : null;
      if (r && m.t === 'create' && m.quest !== undefined) { r.fill = false; r.story = { id: '1-1', hard: false }; r.mode = 'story'; }
      if (!r && m.t !== 'join') { send(ws, { err: 'The server is full right now. Try again in a few minutes.' }); return; }
      if (!r) { send(ws, { err: 'No lobby with that code. Check it with your friend.' }); return; }
      if (r.members.length >= MAX) { send(ws, { err: 'That lobby is full (5 players).' }); return; }
      room = r; me = r.join(ws, account?.name ?? cleanName(m.name), account);
      if (r.story && m.t === 'create') { if (CLASSES[m.cls]) me.cls = m.cls; await me.loading; if (r.pick(String(m.quest), !!m.hard, me)) { if (m.now) r.start(); else r.lobby(); } }
      return;
    }
    const host = !room.open && room.members[0] === me;
    if (m.t === 'in') { if (me.f && me.q.length < 60 && Number.isInteger(m.b) && Number.isInteger(m.seq) && Number.isFinite(m.a) && Number.isFinite(m.d) && Number.isFinite(m.g)) me.seen = Date.now(), me.q.push({ b: m.b & 8191, g: m.g % 7, a: m.a % 7, d: Math.max(0, Math.min(2000, m.d)), seq: m.seq }); }
    else if (m.t === 'watch') { if (room.s) room.drop(me); } // a bot plays on, they look on
    else if (room.s && !(room.story && m.t === 'say')) return; // friends can chat during a quest
    else if (m.t === 'class' && Number.isInteger(m.cls) && CLASSES[m.cls]) { if (m.cls !== me.cls && !room.taken(m.cls, me)) { me.cls = m.cls; me.ready = false; } room.lobby(); }
    else if (m.t === 'ready' && !room.open && typeof m.on === 'boolean') { me.ready = m.on && !room.taken(me.cls, me); room.lobby(); } // locking in: whoever does it first gets the fighter
    else if (m.t === 'say' && typeof m.text === 'string') {
      const text = m.text.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu, ' ').trim().slice(0, 120), now = Date.now();
      me.said = me.said.filter((t) => now - t < 8000); if (text && me.said.length < 6) { me.said.push(now); room.say(me, text); } // at most 6 lines in 8 seconds
    }
    else if (m.t === 'fresh' && room.story) room.refresh(me); // they changed gear or perks
    else if (m.t === 'quest' && host && room.story) { if (room.pick(String(m.id), !!m.hard, me)) room.lobby(); }
    else if (m.t === 'opts' && host) { if ([0, 1, 2, 3].includes(m.level)) room.level = m.level; if (!room.story && Object.keys(MODES).includes(m.mode)) room.mode = m.mode; if (m.terrain === 'random' || Object.keys(MAPS).includes(m.terrain)) room.terrain = m.terrain; if (typeof m.fill === 'boolean') room.fill = m.fill; room.lobby(); }
    else if (m.t === 'start' && (host || (room.open && room.members.length === 1))) { await Promise.all(room.members.map((o) => o.loading)); if (room.members.includes(me)) room.start(); } // saves first, so nobody goes in without their gear
  });
  ws.on('close', () => { room?.leave(me); if (local) Town.leave(local); });
});

let next = performance.now();
setInterval(() => {
  const now = performance.now();
  if (now - next > 250) next = now; // slept or stalled: do not try to catch up
  while (next <= now) { for (const r of rooms.values()) r.tick(); next += 1000 / 60; }
}, 4);

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Try: PORT=3001 npm start` : e);
  process.exit(1);
});
server.listen(PORT, () => {
  console.log(`\n  RUMBLE RABBLE\n  You:      http://localhost:${PORT}`);
  if (!process.env.RAILWAY_ENVIRONMENT) for (const u of lan()) console.log(`  Friends:  ${u}   (same Wi-Fi)`);
  console.log();
});
