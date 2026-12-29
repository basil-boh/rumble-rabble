import http from 'node:http';
import os from 'node:os';
import { readFile } from 'node:fs/promises';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { WebSocketServer } from 'ws';
import { randomUUID } from 'node:crypto';
import { cleanName } from './names.js';
import { openDb } from './db.js';
import { makeAccounts, sameSite, Ledger } from './accounts.js';
import { makeFighter, makeState, step, MAX, CLASSES, noInput } from './public/sim.js';
import { bot, BOT_NAMES } from './public/bots.js';
import { MODES } from './public/modes.js';
import { MAPS } from './public/map.js';

const PORT = process.env.PORT || 3000;
const PUBLIC_WAIT = +(process.env.PUBLIC_WAIT || 15), MAX_ROOMS = 300; // seconds an online match waits for more players
if (process.env.TEST_SECONDS) for (const m of Object.values(MODES)) m.time = +process.env.TEST_SECONDS; // short matches for the tests
const accounts = makeAccounts(await openDb().catch((e) => { console.error('No accounts, the database did not open:', e.message); return null; }));
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', mp3: 'audio/mpeg' };
const FILES = new Set(['index.html', 'style.css', 'sim.js', 'map.js', 'bots.js', 'draw.js', 'heroes.js', 'beasts.js', 'scenes.js', 'modes.js', 'client.js', 'account.js', 'countries.js', 'music.js']);
const lan = () => Object.values(os.networkInterfaces()).flat().filter((a) => a.family === 'IPv4' && !a.internal).map((a) => `http://${a.address}:${PORT}`);
const server = http.createServer(async (req, res) => {
  const f = req.url.split('?')[0].slice(1) || 'index.html';
  if (f.startsWith('api/')) { await accounts.handle(req, res); return; }
  if (f === 'status') { // how many people are in online matches, for the menu
    let players = 0; for (const r of rooms.values()) if (r.open) players += r.members.length;
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ players })); return;
  }
  if (!FILES.has(f) && !/^(voice\/[a-z]+-[a-z]+|music\/(lobby|battle))\.mp3$/.test(f)) { res.writeHead(404).end('Not found'); return; }
  const body = await readFile(new URL('./public/' + f, import.meta.url)).catch(() => null);
  if (!body) { res.writeHead(404).end('Not found'); return; }
  const head = { 'content-type': TYPES[f.split('.')[1]] + '; charset=utf-8', 'cache-control': f.endsWith('.mp3') ? 'public, max-age=604800' : 'no-cache', 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
  if (f.endsWith('.mp3') || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, head).end(body); return; }
  res.writeHead(200, { ...head, 'content-encoding': 'gzip' }).end(await promisify(gzip)(body));
});

const rooms = new Map();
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
  const any = !Object.hasOwn(MODES, want), ok = [...rooms.values()].filter((r) => r.open && r.members.length < MAX && !(pid && r.members.some((m) => m.pid === pid)) && (any || r.mode === want)).sort((a, b) => b.members.length - a.members.length);
  const r = ok.find((q) => !q.s) ?? ok.find((q) => q.spare()); if (r) return r;
  if (rooms.size >= MAX_ROOMS) return null;
  const n = new Room(true, any ? randomMode() : want); n.any = any; return n;
}

class Room {
  constructor(open = false, mode = 'ffa') {
    this.open = open; this.any = false; this.wait = PUBLIC_WAIT; // open rooms are online matches: no host, they start by themselves
    this.code = newCode(); this.members = []; this.level = open ? 1 : 0; this.mode = mode; this.fill = true; this.terrain = 'random'; this.s = null; this.chat = []; rooms.set(this.code, this);
  }

  // In team modes bots are your teammates, so they play well whatever the difficulty.
  botLevel() { return MODES[this.mode].coop ? 2 : this.level; }
  join(ws, name, account) {
    const m = { ws, name, account, pid: account?.id, cls: this.free(this.members.length), row: -1, wins: 0, f: null, q: [], ack: 0, seen: Date.now(), ready: false, said: [] };
    this.members.push(m); if (this.chat.length) send(ws, { chat: this.chat });
    if (this.open) {
      this.wait = this.members.length >= MAX ? Math.min(this.wait, 5) : Math.max(this.wait, 8);
      const b = this.spare(); // match already running: take over from a bot
      if (b) { Object.assign(b, { name: this.title(m), level: -1, in: noInput() }); m.f = b; if (m.pid) this.ledger.enter(m.pid, this.s.tick); }
    }
    this.lobby(); this.say(null, `${this.title(m)} joined`);
    return m;
  }
  // Lobby chat, for private lobbies only: strangers in online matches cannot write to each other. Lines without a name are news.
  say(m, text) {
    if (this.open) return;
    const line = { by: m ? this.title(m) : '', text }; this.chat.push(line); this.chat = this.chat.slice(-40);
    for (const o of this.members) send(o.ws, { chat: [{ ...line, you: o === m || undefined }] });
  }
  // Everyone in a lobby plays a different fighter.
  taken(cls, me) { return this.members.some((m) => m !== me && m.cls === cls); }
  free(from) { let c = from; while (this.taken(c % CLASSES.length)) c++; return c % CLASSES.length; }
  // How the match went, shown back in the lobby.
  sum() {
    const s = this.s, r = Math.round; for (const m of this.members) m.row = s.f.indexOf(m.f);
    this.last = { id: this.match, mode: this.mode, map: this.map, secs: r(s.tick / 60) - 3, winner: s.winner, team: s.team, rows: s.f.map((f) => ({ name: f.name, cls: f.cls, bot: f.level >= 0, score: r(f.score), kills: f.kills, deaths: f.deaths, dealt: r(f.dealt), taken: r(f.taken), best: f.best })) };
  }
  // Players who share a name show their number too, or a count if they are guests.
  title(m) {
    const same = this.members.filter((o) => o.name.toLowerCase() === m.name.toLowerCase()); if (same.length < 2) return m.name;
    return m.account ? `${m.name}#${m.account.tag}` : same.indexOf(m) ? `${m.name} (${same.indexOf(m) + 1})` : m.name;
  }
  // Hands a member's fighter to a bot.
  drop(m) { if (!m.f) return; m.f.level = this.botLevel(); m.f.in = noInput(); m.f = null; if (m.pid) this.ledger.exit(m.pid, this.s.tick); }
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
    const members = this.members.map((m) => ({ name: this.title(m), cls: m.cls, wins: m.wins, country: m.account?.country || undefined, signed: !!m.pid, ready: m.ready }));
    this.members.forEach((m, you) => send(m.ws, { lobby: { code: this.code, members, you, level: this.level, mode: this.mode, fill: this.fill, terrain: this.terrain, last: this.s ? undefined : this.last, row: m.row, playing: !!this.s, open: this.open, starts: Math.ceil(this.wait), lan: this.open ? '' : lan()[0] || '' } }));
  }
  start() {
    if (this.s || (!this.fill && this.members.length < 2 && !MODES[this.mode].coop)) return;
    const f = this.members.map((m) => { m.q = []; m.ack = 0; m.seen = Date.now(); m.ready = false; return (m.f = makeFighter(this.title(m), m.cls)); });
    this.ledger = new Ledger(); this.match = randomUUID(); for (const m of this.members) if (m.pid) this.ledger.enter(m.pid, 0);
    const names = BOT_NAMES.filter((n) => !f.some((p) => p.name === n)).sort(() => Math.random() - 0.5);
    while (this.fill && f.length < MAX) f.push(makeFighter(names.pop(), rarest(f), this.botLevel()));
    f.sort(() => Math.random() - 0.5);
    const maps = Object.keys(MAPS).filter((k) => k !== this.map); this.map = MAPS[this.terrain] ? this.terrain : maps[Math.floor(Math.random() * maps.length)]; // random never repeats the last one
    this.s = makeState(f, Math.floor(Math.random() * 2 ** 32), this.mode, this.level, this.map); this.mem = f.map(() => ({})); this.over = 0; this.n = 0; this.ev = [];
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
    if (s.phase === 'over' && !this.over++) { for (const m of this.members) if (m.f && (s.team || m.f === s.f[s.winner])) m.wins++; this.sum(); this.settle(); }
    if (this.over > 60 * 2.5) { this.s = null; this.members.forEach((m) => { m.f = null; }); this.wait = PUBLIC_WAIT; if (this.any) this.mode = randomMode(this.mode); this.lobby(); return; }
    if (++this.n % 2) return;
    const body = JSON.stringify({ ...s, ev: this.ev }, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
    this.ev = [];
    for (const m of this.members) send(m.ws, `{"you":${s.f.indexOf(m.f)},"ack":${m.ack},"s":${body}}`);
  }
}

const wss = new WebSocketServer({ server, maxPayload: 1024, perMessageDeflate: { threshold: 256, zlibDeflateOptions: { level: 2, memLevel: 8 } } }); // snapshots repeat themselves a lot, so they shrink well
// Drop connections that died without saying so, such as a phone that lost signal.
setInterval(() => { for (const ws of wss.clients) { if (ws.quiet) { ws.terminate(); continue; } ws.quiet = true; ws.ping(); } }, 20000);
process.on('SIGTERM', () => process.exit(0));
wss.on('connection', (ws, req) => {
  let room = null, me = null, busy = false;
  ws.on('error', () => {}); ws.on('pong', () => { ws.quiet = false; });
  ws.on('message', async (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (!room) {
      if (busy || !['create', 'join', 'quick'].includes(m.t)) return;
      busy = true; const account = sameSite(req) ? await accounts.who(req).catch(() => null) : null; busy = false; if (ws.readyState !== 1) return;
      const r = m.t === 'quick' ? matchmake(String(m.mode), account?.id) : m.t === 'join' ? rooms.get(String(m.code || '').toUpperCase().trim()) : rooms.size < MAX_ROOMS ? new Room() : null;
      if (!r && m.t !== 'join') { send(ws, { err: 'The server is full right now. Try again in a few minutes.' }); return; }
      if (!r) { send(ws, { err: 'No lobby with that code. Check it with your friend.' }); return; }
      if (r.members.length >= MAX) { send(ws, { err: 'That lobby is full (5 players).' }); return; }
      room = r; me = r.join(ws, account?.name ?? cleanName(m.name), account);
      return;
    }
    const host = !room.open && room.members[0] === me;
    if (m.t === 'in') { if (me.f && me.q.length < 60 && Number.isInteger(m.b) && Number.isInteger(m.seq) && Number.isFinite(m.a) && Number.isFinite(m.d) && Number.isFinite(m.g)) me.seen = Date.now(), me.q.push({ b: m.b & 8191, g: m.g % 7, a: m.a % 7, d: Math.max(0, Math.min(2000, m.d)), seq: m.seq }); }
    else if (m.t === 'watch') { if (room.s) room.drop(me); } // a bot plays on, they look on
    else if (room.s) return;
    else if (m.t === 'class' && Number.isInteger(m.cls) && CLASSES[m.cls]) { if (m.cls !== me.cls && !room.taken(m.cls, me)) { me.cls = m.cls; me.ready = false; } room.lobby(); }
    else if (m.t === 'ready' && !room.open && typeof m.on === 'boolean') { me.ready = m.on; room.lobby(); } // tells the host they have settled on a fighter
    else if (m.t === 'say' && typeof m.text === 'string') {
      const text = m.text.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu, ' ').trim().slice(0, 120), now = Date.now();
      me.said = me.said.filter((t) => now - t < 8000); if (text && me.said.length < 6) { me.said.push(now); room.say(me, text); } // at most 6 lines in 8 seconds
    }
    else if (m.t === 'opts' && host) { if ([0, 1, 2, 3].includes(m.level)) room.level = m.level; if (Object.hasOwn(MODES, m.mode)) room.mode = m.mode; if (m.terrain === 'random' || Object.hasOwn(MAPS, m.terrain)) room.terrain = m.terrain; if (typeof m.fill === 'boolean') room.fill = m.fill; room.lobby(); }
    else if (m.t === 'start' && (host || (room.open && room.members.length === 1))) room.start();
  });
  ws.on('close', () => room?.leave(me));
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
