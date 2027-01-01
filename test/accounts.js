// Accounts, sessions, which matches count, and the leaderboard, against the real server with a throwaway database.
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { Ledger } from '../accounts.js';
{ // 100 ticks long: two who stayed, a late arrival, one who walked out
  const l = new Ledger(); l.enter(1, 0); l.enter(2, 40); l.enter(3, 60); l.enter(4, 0); l.exit(4, 55); assert.deepEqual(l.finish(100, [1, 4]), [{ pid: 1, won: true }, { pid: 2, won: false }, { pid: 4, won: false }]);
  const q = new Ledger(); q.enter(1, 0); q.enter(2, 0); q.exit(2, 10); assert.equal(q.finish(100, [1]), null, 'one real player is not enough'); q.enter(2, 20); assert.equal(q.finish(100, [1]).length, 2);
}
const port = 3981, base = `http://localhost:${port}`, srv = spawn('node', ['server.js'], { env: { ...process.env, PORT: port, PUBLIC_WAIT: 1, TEST_SECONDS: 3, ...(process.env.TEST_DATABASE_URL ? { DB: '', DATABASE_URL: process.env.TEST_DATABASE_URL } : { DB: 'memory', DATABASE_URL: '' }) }, stdio: ['ignore', 'pipe', 'inherit'] });
const wait = (n) => new Promise((r) => setTimeout(r, n));
async function call(what, body, cookie = '', extra = {}) {
  const r = await fetch(`${base}/api/${what}`, { method: body ? 'POST' : 'GET', headers: { cookie, ...(body && { 'content-type': 'application/json' }), ...extra }, body: body && JSON.stringify(body) }), set = r.headers.get('set-cookie');
  return { status: r.status, ...(await r.json()), cookie: set?.split(';')[0], set };
}
const conn = (msg, cookie = '', headers = {}) => new Promise((res) => { const ws = new WebSocket(`ws://localhost:${port}`, { headers: { cookie, ...headers } }), c = { ws, counted: [], send: (o) => ws.send(JSON.stringify(o)) }; ws.on('message', (d) => { const m = JSON.parse(d); if (m.lobby) c.lobby = m.lobby; if (m.err) c.err = m.err; if (m.s) c.game = m; if ('counted' in m) c.counted.push(m.counted); }); ws.on('open', async () => { c.send(msg); await wait(100); res(c); }); });
try {
  await new Promise((r) => srv.stdout.once('data', r));
  const a = await call('signup', { name: 'phoenix', password: 'hunter2222', country: 'SG' }), b = await call('signup', { name: 'Phoenix', password: 'another-one', country: 'JP' });
  assert(a.me && b.me && a.me.tag !== b.me.tag && /^\d{4}$/.test(a.me.tag), 'same name, different number'); assert(/HttpOnly/.test(a.set) && /SameSite=Lax/.test(a.set)); assert.match(a.code, /^\w{4}-\w{4}-\w{4}$/);
  for (const bad of [{ name: 'x', password: 'longenough' }, { name: 'sh1t', password: 'longenough' }, { name: 'okay#1', password: 'longenough' }, { name: 'okay', password: 'short' }, { name: 'okay', password: 'longenough', country: 'XX' }, { name: {}, password: [] }]) assert.equal((await call('signup', bad)).status, 400, JSON.stringify(bad));
  assert.equal((await call('me', null, a.cookie)).me.name, 'phoenix'); assert.equal((await call('me')).me, null); assert.equal((await call('me', null, 'rr=' + 'x'.repeat(43))).me, null);
  const full = `phoenix#${a.me.tag}`;
  assert.equal((await call('signin', { name: full, password: 'wrong-wrong' })).status, 401); assert.equal((await call('signin', { name: 'nobody#1', password: 'wrong-wrong' })).status, 401); assert.equal((await call('signin', { name: 'phoenix', password: 'hunter2222' })).status, 400);
  const again = await call('signin', { name: ` PHOENIX # ${a.me.tag} `, password: 'hunter2222' }); assert.equal(again.me.id, a.me.id);
  assert.equal((await call('signin', { name: full, password: 'hunter2222' }, '', { origin: 'https://evil.example' })).status, 403, 'other sites are refused');
  assert.equal((await call('signin', { name: "' or 1=1 --#1", password: "' or '1'='1" })).status, 401);
  await call('signout', {}, again.cookie); assert.equal((await call('me', null, again.cookie)).me, null, 'signing out ends the session');
  // Recovery changes the password, ends old sessions, and works once.
  const rec = await call('recover', { name: full, code: a.code.toLowerCase(), password: 'brand-new-pass' }); assert(rec.me && rec.code !== a.code); assert.equal((await call('me', null, a.cookie)).me, null); assert.equal((await call('recover', { name: full, code: a.code, password: 'brand-new-pass' })).status, 401); assert(!(await call('signin', { name: full, password: 'hunter2222' })).me);
  const A = rec.cookie, B = b.cookie;
  // Two signed-in players online: it counts, once each. A signed-in player and a guest: it does not. Private lobbies never do.
  const p1 = await conn({ t: 'quick', mode: 'ffa' }, A), p2 = await conn({ t: 'quick', mode: 'ffa' }, B), twin = await conn({ t: 'quick', mode: 'ffa' }, A);
  assert.equal(p1.lobby.code, p2.lobby.code); assert.notEqual(p1.lobby.code, twin.lobby.code, 'one account cannot fill two seats'); assert.deepEqual(p2.lobby.members.map((m) => [m.name, m.country, m.signed]), [[full, 'SG', true], [`Phoenix#${b.me.tag}`, 'JP', true]]);
  const g1 = await conn({ t: 'quick', mode: 'hill' }, A), g2 = await conn({ t: 'quick', mode: 'hill', name: `phoenix#${a.me.tag}` }); assert.equal(g2.lobby.members[1].name, `phoenix${a.me.tag}`, 'guests cannot wear a number');
  const h1 = await conn({ t: 'create' }, A), h2 = await conn({ t: 'join', code: h1.lobby.code }, B); for (const c of [h1, h2]) c.send({ t: 'ready', on: true }); await wait(60); h1.send({ t: 'start' });
  const evil = await conn({ t: 'create', name: 'Mallory' }, A, { origin: 'https://evil.example' }); assert.equal(evil.lobby.members[0].name, 'Mallory', 'another site cannot play as you');
  const c1 = await conn({ t: 'quick', mode: 'boss' }, A), c2 = await conn({ t: 'quick', mode: 'boss' }, B);
  const until = async (ok, ms) => { for (const end = Date.now() + ms; !ok() && Date.now() < end;) await wait(50); };
  await until(() => [p1, p2, c1, c2].every((c) => c.counted.length), 20000); assert.equal(p1.counted.length, 1); assert.equal(p2.counted.length, 1); assert.equal(g1.counted.length + twin.counted.length + h1.counted.length + h2.counted.length, 0); assert.deepEqual(c1.counted, [false], 'the dragon got away: a loss for both'); assert.deepEqual(c2.counted, [false]);
  await until(() => c1.lobby.last, 9000); assert.equal(c1.lobby.last.rows.length, 5); assert.equal(c1.lobby.last.rows[c1.lobby.row].name, c1.lobby.members[c1.lobby.you].name); assert(c1.lobby.last.rows.every((r) => r.dealt >= 0 && r.taken >= 0));
  // The board only lists winners, so play until one of the two has won.
  let won = p1.counted[0] || p2.counted[0]; if (!won) { await until(() => [...p1.counted, ...p2.counted].includes(true), 45000); won = [...p1.counted, ...p2.counted].includes(true); } await wait(100);
  for (const c of [p1, p2, twin, g1, g2, h1, h2, evil, c1, c2]) c.ws.close();
  const all = await call('board?mode=overall', null, A), wins = [p1, p2].map((c) => c.counted.filter(Boolean).length);
  assert.equal(all.rows.reduce((t, r) => t + r.wins, 0), wins[0] + wins[1]); assert(all.rows.every((r) => !('id' in r) && !('pass' in r) && r.games === p1.counted.length));
  if (won) { const i = wins[0] ? 0 : 1, c = ['SG', 'JP'][i]; assert((await call(`board?mode=ffa&when=month&country=${c}`)).rows.length === 1); assert(all.countries.includes(c)); }
  assert.equal((await call('board?mode=boss')).rows.length, 0); assert.equal((await call('board?mode=__proto__')).status, 400); assert.equal((await call("board?mode=ffa&country=';drop")).status, 400);
  assert.equal((await call('country', { country: 'FR' }, A)).status, 400, 'once a week'); assert.equal((await call('country', { country: null }, A)).me.country, null); assert.equal((await call('country', { country: 'FR' })).status, 401);
  assert.equal((await call('remove', { password: 'nope-nope' }, A)).status, 401); assert.equal((await call('remove', { password: 'brand-new-pass' }, A)).me, null); assert.equal((await call('me', null, A)).me, null);
  let last; for (let n = 0; n < 10; n++) last = await call('signin', { name: `phoenix#${b.me.tag}`, password: 'guess-' + n + 'xxx' }); assert.equal(last.status, 429, 'guessing is stopped');
  for (const f of ['db.js', 'accounts.js', 'data/PG_VERSION', 'package.json']) assert.equal((await fetch(`${base}/${f}`)).status, 404);
  console.log('accounts ok', wins);
} finally { srv.kill(); setTimeout(() => process.exit(), 50); }
