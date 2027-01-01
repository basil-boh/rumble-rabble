// Boots the real server and walks five players through a lobby and into a fight.
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
const port = 3980, srv = spawn('node', ['server.js'], { env: { ...process.env, PORT: port, PUBLIC_WAIT: 9, DB: 'off', STORY: 'on' } });
const wait = (n) => new Promise((r) => setTimeout(r, n));
const conn = (msg) => new Promise((res) => {
  const ws = new WebSocket(`ws://localhost:${port}`), c = { ws, send: (o) => ws.send(JSON.stringify(o)) };
  ws.on('message', (d) => { const m = JSON.parse(d); if (m.lobby) c.lobby = m.lobby; if (m.err) c.err = m.err; if (m.chat) (c.chat ??= []).push(...m.chat); if (m.s) c.game = m; });
  ws.on('open', async () => { c.send(msg); await wait(60); res(c); });
});
const b0 = () => watched.game.s.f; let watched;
try {
  await new Promise((r) => srv.stdout.once('data', r));
  assert.equal((await fetch(`http://localhost:${port}/server.js`)).status, 404);
  const a = await conn({ t: 'create', name: 'P0' }), code = a.lobby.code, all = [a];
  for (let i = 1; i < 5; i++) all.push(await conn({ t: 'join', code: code.toLowerCase(), name: 'P' + i }));
  assert.equal(a.lobby.members.length, 5);
  all[2].send({ t: 'class', cls: 9 }); all[2].send({ t: 'class', cls: 99 }); await wait(60); assert.equal(a.lobby.members[2].cls, 9); all[3].send({ t: 'class', cls: 9 }); await wait(60); assert.equal(a.lobby.members[3].cls, 9, 'a fighter nobody has locked in is open to everyone');
  // Confirming a fighter, and lobby chat.
  all[2].send({ t: 'ready', on: true }); all[3].send({ t: 'ready', on: 'x' }); await wait(60); assert.deepEqual(a.lobby.members.map((m) => m.ready), [false, false, true, false, false]);
  all[3].send({ t: 'ready', on: true }); await wait(60); assert(!a.lobby.members[3].ready, 'whoever locks in first gets the fighter'); all[4].send({ t: 'class', cls: 9 }); await wait(60); assert.notEqual(a.lobby.members[4].cls, 9, 'a locked-in fighter cannot be picked');
  all[3].send({ t: 'class', cls: 8 });
  all[2].send({ t: 'class', cls: 9 }); await wait(60); assert(a.lobby.members[2].ready, 'same fighter, still ready'); all[2].send({ t: 'class', cls: 12 }); await wait(60); assert(!a.lobby.members[2].ready, 'a new fighter must be confirmed again'); all[2].send({ t: 'ready', on: true });
  all[1].send({ t: 'say', text: '  hi <b>\n\u202e there ' }); all[1].send({ t: 'say', text: '   ' }); all[1].send({ t: 'say', text: 5 }); await wait(60); const said = (c) => c.chat.filter((l) => l.by);
  assert.deepEqual(said(a), [{ by: 'P1', text: 'hi <b>   there' }]); assert.equal(said(all[1])[0].you, true); assert(all[4].chat.some((l) => l.text === 'P3 joined'), 'late arrivals see what was said');
  for (let i = 0; i < 20; i++) all[2].send({ t: 'say', text: 'x'.repeat(200) }); await wait(80); assert.equal(said(a).length, 7, 'no flooding'); assert.equal(said(a)[6].text.length, 120);
  assert.match((await conn({ t: 'join', code, name: 'x' })).err, /full/);
  assert.match((await conn({ t: 'join', code: '????', name: 'x' })).err, /No lobby/);
  all[1].send({ t: 'start' }); await wait(60); assert(!a.lobby.playing, 'only the host can start');
  all[4].ws.close(); await wait(60); assert.equal(a.lobby.members.length, 4);
  a.ws.send('junk'); a.ws.send('null'); a.send({ t: 'in', b: 'x' }); a.send({ t: 'in', b: 1, seq: 1, a: 'x', d: null });
  all[1].send({ t: 'opts', mode: 'boss' }); a.send({ t: 'opts', mode: 'constructor' }); await wait(60); assert.equal(a.lobby.mode, 'ffa', 'only the host picks, and only real modes');
  a.send({ t: 'opts', mode: 'crystal' }); await wait(60); assert.equal(a.lobby.mode, 'crystal');
  for (const c of all.slice(1, 4)) c.send({ t: 'ready', on: true }); a.send({ t: 'start' }); await wait(100); assert(!a.lobby.playing, 'nobody starts until everyone has locked in, the host too');
  watched = a; a.send({ t: 'ready', on: true }); a.send({ t: 'start' }); await wait(200); assert(a.game.s.crystal.hp > 0); assert(a.lobby.members.every((m) => !m.ready), 'everyone confirms again next time');
  assert.equal(a.game.s.f.length, 5); assert.equal(a.game.s.f.filter((f) => f.level >= 0).length, 1);
  assert.equal(new Set(all.slice(0, 4).map((c) => c.game.you)).size, 4);
  // Joining a lobby mid-match means watching; giving up your fighter hands it to a bot.
  const w = await conn({ t: 'join', code, name: 'Watcher' }); await wait(120); assert.equal(w.game.you, -1); assert.equal(w.game.s.f.length, 5); assert(w.lobby.playing);
  all[3].send({ t: 'watch' }); await wait(120); assert.equal(all[3].game.you, -1); assert.equal(b0().filter((f) => f.level >= 0).length, 2); w.ws.close(); await wait(60);
  let seq = 0; const iv = setInterval(() => all.slice(0, 4).forEach((c) => c.ws.readyState === 1 && c.send({ t: 'in', b: 24, a: 0.5, d: 200, g: 0, seq: ++seq })), 16);
  a.ws.close(); await wait(4200); clearInterval(iv);
  const b = all[1]; assert.equal(b.lobby.you, 0, 'host passes on'); assert.equal(b.game.s.phase, 'fight'); assert(b.game.ack > 0);
  assert.equal(b.game.s.f.filter((f) => f.level >= 0).length, 3, 'bot takes over a leaver');
  // Online matchmaking: strangers share a room, nobody is host, matches start alone, latecomers replace a bot.
  const q1 = await conn({ t: 'quick', mode: 'hill', name: 'Q1' }), q2 = await conn({ t: 'quick', mode: 'any', name: 'Q2' }), q3 = await conn({ t: 'quick', mode: 'boss', name: 'Q3' });
  assert.equal(q1.lobby.code, q2.lobby.code); assert.notEqual(q1.lobby.code, q3.lobby.code); assert.notEqual(q1.lobby.code, code, 'never put into a private lobby'); assert.equal(q1.lobby.members.length, 2); assert.equal(q1.lobby.lan, '');
  assert.equal((await (await fetch(`http://localhost:${port}/status`)).json()).players, 3);
  q1.send({ t: 'say', text: 'hey' }); q1.send({ t: 'ready', on: true }); await wait(60); assert(!q2.chat && !q2.lobby.members[0].ready, 'no chat between strangers');
  q1.send({ t: 'opts', mode: 'ffa', level: 3 }); q1.send({ t: 'start' }); await wait(80); assert.equal(q1.lobby.mode, 'hill'); assert.equal(q1.lobby.level, 1); assert(!q1.lobby.playing, 'one of several cannot start it');
  q3.send({ t: 'start' }); await wait(150); assert(q3.lobby.playing, 'alone you can start with bots');
  const late = await conn({ t: 'quick', mode: 'boss', name: 'Late' }); await wait(120);
  assert.equal(late.lobby.code, q3.lobby.code); assert.equal(late.game.s.f[late.game.you].name, 'Late'); assert.equal(late.game.s.f.filter((f) => f.level === -1).length, 2);
  late.ws.close(); await wait(100); assert.equal(q3.game.s.f.filter((f) => f.level === -1).length, 1, 'and a bot takes over again');
  await wait(9200); assert(q1.lobby.playing && q2.game.s.f.length === 5, 'starts by itself');
  // The town: everyone sees who is there, where they walk and what they say.
  const town = async (name, more) => { const ws = new WebSocket(`ws://localhost:${port}`), c = { ws, got: [], send: (o) => ws.send(JSON.stringify(o)) }; ws.on('message', (d) => c.got.push(JSON.parse(d))); await new Promise((r) => ws.on('open', r)); c.send({ t: 'town', name, ...more }); await wait(80); return c; }, last = (c, k) => c.got.filter((m) => m[k] !== undefined).at(-1)?.[k];
  const t1 = await town('T1', { cls: 6, x: 700, y: 600 }), t2 = await town('T2', { cls: 'x', x: 1e9, y: -5 }), id = (c) => last(c, 'town').you;
  assert.equal(last(t2, 'town').folk[0].name, 'T1'); assert.equal(last(t2, 'town').folk[0].x, 700); assert.equal(last(t1, 'come').cls, 0); assert.equal(last(t1, 'come').x, 1776, 'kept inside the town'); assert.equal(last(t1, 'come').lv, 1);
  t2.send({ t: 'at', x: 500, y: 650, left: true }); t2.send({ t: 'at', x: 'far', y: null }); await wait(220); assert.deepEqual(last(t1, 'at').find((p) => p[0] === id(t2)), [id(t2), 500, 650, 1]);
  t2.send({ t: 'say', text: 'what the f u c k, see evil.com or call 0812 345 6789' }); await wait(60); assert.deepEqual(last(t1, 'said'), { id: id(t2), text: 'what the *** see *** or call ***' });
  for (let i = 0; i < 20; i++) t2.send({ t: 'say', text: 'spam' }); await wait(80); assert.equal(t1.got.filter((m) => m.said).length, 5, 'no flooding'); t2.send({ t: 'look', cls: 99 }); t2.send({ t: 'start' }); t2.ws.send('null'); await wait(320); t2.send({ t: 'look', cls: 4 }); await wait(60); assert.equal(last(t1, 'come').cls, 4);
  assert.equal((await (await fetch(`http://localhost:${port}/status`)).json()).town, 2); t2.ws.close(); await wait(60); assert.equal(last(t1, 'gone'), id(t2)); t1.ws.close(); await wait(60); assert.equal((await (await fetch(`http://localhost:${port}/status`)).json()).town, 0);
  // Friends can talk during a quest.
  const s1 = await conn({ t: 'create', name: 'S1', quest: '1-1' }), s2 = await conn({ t: 'join', code: s1.lobby.code, name: 'S2' }); for (const c of [s1, s2]) c.send({ t: 'ready', on: true }); await wait(60); s1.send({ t: 'start' }); await wait(150); assert(s1.lobby.playing); s2.send({ t: 'say', text: 'left side' }); await wait(60); assert.equal(s1.chat.at(-1).text, 'left side');
  // Files come with a tag, and nobody downloads the same one twice.
  const js = await fetch(`http://localhost:${port}/client.js`), tag = js.headers.get('etag'); assert.equal(js.status, 200); assert(tag && (await js.text()).length > 5e4);
  assert.equal((await fetch(`http://localhost:${port}/client.js`, { headers: { 'if-none-match': tag } })).status, 304); assert.equal((await fetch(`http://localhost:${port}/client.js`, { headers: { 'if-none-match': 'W/"old"' } })).status, 200);
  assert.equal((await fetch(`http://localhost:${port}/server.js`)).status, 404); assert((await (await fetch(`http://localhost:${port}/`)).text()).includes('data-story'));
  // Put away, as it is unless the server is told otherwise, story mode and its town cannot be reached. Everything else can.
  const shut = spawn('node', ['server.js'], { env: { ...process.env, PORT: 3985, DB: 'off', STORY: '' } });
  try {
    await new Promise((r) => shut.stdout.once('data', r)); const ask = (msg) => new Promise((res) => { const ws = new WebSocket('ws://localhost:3985'); ws.on('message', (d) => { res(JSON.parse(d)); ws.close(); }); ws.on('open', () => ws.send(JSON.stringify(msg))); });
    assert.equal((await (await fetch('http://localhost:3985/status')).json()).story, false); { const page = await (await fetch('http://localhost:3985/')).text(); assert(!page.includes('data-story') && !page.includes('wonders.js') && page.includes('modulepreload')); }
    assert((await ask({ t: 'town', name: 'A', cls: 0 })).err); assert((await ask({ t: 'create', name: 'A', quest: '1-1' })).err); assert((await ask({ t: 'create', name: 'A' })).lobby);
  } finally { shut.kill(); }
  console.log('net ok');
} finally { srv.kill(); process.exitCode ||= 0; setTimeout(() => process.exit(), 50); }
