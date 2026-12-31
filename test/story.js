// Story mode and friends: the quests can be finished, saves add up, and nobody can cheat the shop or pester people.
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { PER, gearOf, QUESTS, drop, ITEMS, SETS, FOES, CAST, TOP, MAX_EXP, need, levelAt, points, perksOk, prize, isOpen, outfit, blank } from '../public/story.js';
import { MODES, KINDS } from '../public/modes.js';
import { MAPS, useMap, route, wall, COLS, ROWS, CELL } from '../public/map.js';
import { CLASSES, makeFighter, makeState, step, damage } from '../public/sim.js';
import { bot } from '../public/bots.js';
import { openDb } from '../db.js';
import { makeProgress } from '../progress.js';
{ // the numbers
  assert.equal(levelAt(0), 1); assert.equal(levelAt(need(1) - 1), 1); assert.equal(levelAt(need(1)), 2); assert.equal(levelAt(MAX_EXP), TOP); assert.equal(levelAt(MAX_EXP * 9), TOP);
  assert(points(4) === 0 && points(5) === 1 && points(100) === 11); assert(perksOk([1, 0, 0, 0, 0, 0], 5) && !perksOk([1, 1, 0, 0, 0, 0], 5) && !perksOk([4, 0, 0, 0, 0, 0], 100) && !perksOk([-1, 2, 0, 0, 0, 0], 5) && !perksOk('111111', 100));
  assert.equal(ITEMS.length, CLASSES.length * PER); assert.equal(new Set(ITEMS.map((i) => i.name)).size, ITEMS.length, 'no two items share a name'); assert.equal(new Set(QUESTS.flatMap((q) => q.stages.map((s) => s.map))).size, QUESTS.flatMap((q) => q.stages).length, 'no place is used twice'); assert.equal(new Set(QUESTS.map((q) => MAPS[q.stages[0].map].look)).size, QUESTS.length, 'each quest has its own land'); assert(QUESTS.every((q) => new Set(q.stages.map((s) => MAPS[s.map].look)).size === 1)); assert(ITEMS.every((it, i) => it.id === i));
  for (const q of QUESTS) { for (const s of q.stages) { assert(MAPS[s.map], s.map); for (const l of s.mobs) assert(KINDS[FOES[l]], l); } for (const [who] of [q.brief, ...Object.values(q.says)]) assert(CAST[who], who); assert(q.stages.every((_, i) => q.says['s' + i])); if (q.stages.at(-1).mobs === 'D') assert(q.says.half && q.says.rage); assert(prize(q, true, 5, true).coins > prize(q, false, 5, true).coins); }
  assert(isOpen([], '1-1', false) && !isOpen([], '1-1', true) && !isOpen([], '1-2', false) && isOpen(['1-1'], '1-2', false) && isOpen(['1-1'], '1-1', true) && !isOpen(['1-1'], 'nope', false));
  assert(!Object.keys(MODES).includes('story') && !Object.keys(MAPS).includes('road'), 'story places stay out of the ordinary lists');
  const strong = outfit({ ...blank(), heroes: { 1: { exp: MAX_EXP, perks: [3, 3, 3, 2, 0, 0], gear: gearOf(1, 5) } } }, 1, QUESTS[0], false), plain = outfit(blank(), 1, QUESTS[0], false); assert(strong.pw > 1.3 && strong.pw < 2, 'strong, but friends still have something to do'); assert.equal(plain.pw, 1); assert.equal(outfit({ ...blank(), heroes: { 1: { exp: 0, perks: [0, 0, 0, 0, 0, 0], gear: gearOf(2, 0) } } }, 1, QUESTS[0], false).pw, 1, 'gear made for someone else does nothing');
  for (const q of QUESTS) for (const { map } of q.stages) { useMap(map); assert(MAPS[map].grid.length === ROWS && MAPS[map].grid.every((l) => l.length === COLS), map); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!wall(c, r)) { const a = { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL }, b = { x: COLS * CELL - 75, y: 10.5 * CELL }; if (c === COLS - 2 && r === 10) continue; assert(Math.hypot(route(a, b).x - a.x, route(a, b).y - a.y) < CELL * 1.6 || Math.hypot(a.x - b.x, a.y - b.y) < CELL * 1.6, `${map}: stuck at ${c},${r}`); } for (const h of MAPS[map].heals) assert(!wall(Math.floor(h.x / CELL), Math.floor(h.y / CELL)), map); }
}
{ // every quest can be won by three ordinary bots, on both difficulties
  let won = 0, all = 0;
  for (const q of QUESTS) for (const hard of [false, true]) for (const k of [0, 6]) {
    const f = [k, k + 1, k + 9].map((c) => Object.assign(makeFighter('b' + c, c, 2), outfit(blank(), c, { ...q, lv: [1, 1] }, hard))), s = makeState(f, 11 + k, 'story', 1 + hard, 'meadow', { story: { id: q.id, hard } }), mem = f.map(() => ({})), stages = new Set();
    for (let i = 0; i < 60 * 480 && s.phase !== 'over'; i++) { s.f.forEach((p, j) => { p.in = bot(s, j, mem[j]); }); step(s); stages.add(s.story.stage); for (const p of s.f) assert(Number.isFinite(p.x + p.y + p.hp), 'numbers stay numbers'); }
    all++; assert.equal(s.phase, 'over', `${q.id} ends`); if (s.team) { won++; assert.equal(stages.size, q.stages.length); }
  }
  assert(won >= all * 0.75, `bots won only ${won} of ${all}`);
}
{ // monsters keep to themselves until hurt, the red ones come for you, and all of them come back
  const make = (id, n = 1) => { const f = Array.from({ length: n }, (_, i) => makeFighter('p' + i, 0)), s = makeState(f, 4, 'story', 1, 'meadow', { story: { id, hard: false } }); s.phase = 'fight'; s.t = 999; return s; }, run = (s, secs, each = () => {}) => { const ev = []; for (let i = 0; i < secs * 60; i++) { each(s); step(s); ev.push(...s.ev); } return ev; };
  let s = make('1-1'), p = s.f[0], m = s.minions[0]; assert(s.minions.length >= 6 && s.minions.every((o) => o.home && Math.hypot(o.x - p.x, o.y - p.y) > 250), 'everyone is home, and not on top of you');
  const at = s.minions.map((o) => [o.x, o.y]); Object.assign(p, { x: m.x - 60, y: m.y, inv: 0 }); let ev = run(s, 6); assert(!ev.some((e) => e.t === 'alert') && p.hp === p.max, 'a calm goblin lets you stand right next to it'); assert(s.minions.every((o, i) => Math.hypot(o.x - at[i][0], o.y - at[i][1]) < 40), 'they stay in their spots');
  damage(s, m, 3, 0, 'bullet'); assert(m.foe.includes(0)); ev = run(s, 4); assert(p.hp < p.max, 'hit it, and it hits back'); assert(s.minions.slice(1).every((o) => !o.foe.length), 'the others do not mind');
  // lead it away: it follows for a bit, then turns round, walks home without minding anyone, and gets better
  Object.assign(p, { x: m.x, y: 600 }); m.foe = [0]; m.hp = m.max * 0.4; let far = 0, turned = false; run(s, 14, () => { p.hp = p.max; if (!m.foe.length) turned = true; p.x = turned ? 110 : Math.max(110, m.x - 90); p.y = 600; far = Math.max(far, Math.hypot(m.x - m.home.x, m.y - m.home.y)); }); assert(far < 450, 'it does not leave its patch'); assert(!m.foe.length && !m.away && m.hp === m.max && Math.hypot(m.x - m.home.x, m.y - m.home.y) < 20, 'back home and well again');
  { const o = s.minions.reduce((a, b) => (b.home.x > a.home.x ? b : a)); o.hp = o.max; damage(s, o, o.max / 2, 0, 'bullet'); run(s, 9, () => { p.x = 110; p.y = 600; }); assert(!o.foe.length && o.hp === o.max && Math.hypot(o.x - o.home.x, o.y - o.home.y) < 20, 'walk off and it settles down'); }
  damage(s, m, 999, 0, 'bullet'); ev = run(s, 1); const l = ev.find((e) => e.t === 'loot'); assert(l && s.story.beaten === 1); ev = run(s, 16); assert(ev.some((e) => e.t === 'pop') && s.minions.length === at.length, 'it comes back to the same spot');
  while (!s.story.open) { s.minions.forEach((o) => damage(s, o, 999, 0, 'bullet')); run(s, 15); } assert.equal(s.story.stage, 0, 'nobody is pushed on'); run(s, 20); assert(s.minions.length && s.story.stage === 0, 'hunting goes on for as long as you like'); Object.assign(p, { x: 1725, y: 600 }); run(s, 3, () => { p.inv = 1; }); assert.equal(s.story.stage, 1);
  s = make('1-2'); p = s.f[0]; m = s.minions.find((o) => o.k === 'wolf'); Object.assign(p, { x: m.x - 150, y: m.y, inv: 0 }); ev = run(s, 3, () => { p.inv = 0; p.hp = p.max; }); assert(ev.some((e) => e.t === 'alert' && e.k === 'wolf'), 'wolves come for you');
  s = make('1-1'); p = s.f[0]; damage(s, p, 9999, -1, 'x'); p.inv = 0; damage(s, p, 9999, -1, 'x'); assert(p.dead > 0); run(s, 9); assert(p.dead <= 0 && s.phase === 'fight', 'falling on the road costs time, not the quest');
  s = make('1-5'); s.story.stage = 1; Object.assign(s.story, { goal: 0, camps: [], open: false, rest: 1 }); s.map = 'keep'; s.minions = []; p = s.f[0]; Object.assign(p, { x: 110, y: 600 }); run(s, 5); m = s.minions.find((o) => o.k === 'king'); const kx = m.x; run(s, 4); assert(m.x === kx && !m.up, 'the king waits on his throne'); Object.assign(p, { x: kx - 250, y: m.y }); run(s, 1); assert(m.up);
  const q = QUESTS[0]; assert(drop(q, false, 1, 'ogre').exp > drop(q, false, 1, 'goblin').exp && drop(q, false, 40, 'goblin').exp <= drop(q, false, 1, 'goblin').exp && drop(q, true, 1, 'goblin').coins > drop(q, false, 1, 'goblin').coins);
}
process.env.DB = 'memory'; delete process.env.DATABASE_URL;
class Oops extends Error {}
{ // saves
  const sql = await openDb(), P = makeProgress(sql, Oops); for (const n of [1, 2]) await sql(`insert into players (name, name_key, tag, pass, recovery) values ('p', 'p', $1, 'x', 'x')`, [n]);
  const me = { id: 1 }, no = (p, re) => assert.rejects(p, re); assert.deepEqual(await P.load(1), blank());
  const sum = (first) => ({ exp: first ? 300 : 100, coins: first ? 200 : 50 });
  assert.equal(await P.reward(1, 3, '1-1', sum), true); assert.equal(await P.reward(1, 3, '1-1', sum), false); const two = await Promise.all([P.reward(1, 3, '1-2', sum), P.reward(1, 3, '1-2', sum)]); assert.equal(two.filter(Boolean).length, 1, 'only one first clear, even at the same moment');
  let s = await P.load(1); assert.equal(s.coins, 500); assert.equal(s.heroes[3].exp, 800); assert.deepEqual(s.cleared, ['1-1', '1-2']); await P.reward(1, 3, null, () => ({ exp: 5, coins: 1 })); assert.equal((await P.load(1)).cleared.length, 2, 'a loss clears nothing');
  await no(P.POST.buy({ item: 0 }, { me: null }), /Sign in/); for (const item of [9999, -1, '0', null, 1.5]) await no(P.POST.buy({ item }, { me }), /No such/); await no(P.POST.buy({ item: 20 }, { me }), /more coins/);
  const both = await Promise.allSettled([P.POST.buy({ item: 0 }, { me }), P.POST.buy({ item: 0 }, { me })]); assert.equal(both.filter((r) => r.status === 'fulfilled').length, 1, 'a double click pays once'); s = await P.load(1); assert.equal(s.coins, 501 - 120); assert.deepEqual(s.items, [0]);
  s = (await P.POST.equip({ cls: 0, slot: 0, item: 0 }, { me })).story; assert.deepEqual(s.heroes[0].gear, [0, -1, -1, -1]); assert.equal(s.heroes[3].exp, 805, 'dressing up costs no EXP');
  await no(P.POST.equip({ cls: 0, slot: 1, item: 0 }, { me }), /do not own/); await no(P.POST.equip({ cls: 0, slot: 0, item: 4 }, { me }), /do not own/); await no(P.POST.equip({ cls: 3, slot: 0, item: 0 }, { me }), /made for the Gunner/); await no(P.POST.equip({ cls: 77, slot: 0, item: 0 }, { me }), /No such/); await sql(`update story set items = '[0, 4]' where player_id = 1`); await no(P.POST.equip({ cls: 0, slot: 0, item: 4 }, { me }), /needs level/);
  await no(P.POST.perks({ cls: 3, perks: [3, 3, 3, 3, 3, 3] }, { me }), /Not enough/); await no(P.POST.perks({ cls: 5, perks: [1, 0, 0, 0, 0, 0] }, { me }), /Not enough/); await sql('update heroes set exp = $1', [MAX_EXP - 1]); await P.reward(1, 3, null, sum); s = (await P.POST.perks({ cls: 3, perks: [3, 1, 0, 0, 0, 0] }, { me })).story; assert.equal(s.heroes[3].exp, MAX_EXP); assert.deepEqual(s.heroes[3].perks, [3, 1, 0, 0, 0, 0]);
  assert.deepEqual(await P.load(2), blank(), 'nobody else is touched'); await sql('delete from players where id = 1'); assert.equal((await sql('select * from heroes')).length, 0);
}
const port = 3983, base = `http://localhost:${port}`, srv = spawn('node', ['server.js'], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] }), wait = (n) => new Promise((r) => setTimeout(r, n));
const call = async (what, body, cookie = '') => { const r = await fetch(`${base}/api/${what}`, { method: body ? 'POST' : 'GET', headers: { cookie, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) }); return { status: r.status, ...(await r.json()), cookie: r.headers.get('set-cookie')?.split(';')[0] }; };
const conn = (msg, cookie = '') => new Promise((res) => { const ws = new WebSocket(`ws://localhost:${port}`, { headers: { cookie } }), c = { ws, send: (o) => ws.send(JSON.stringify(o)) }; ws.on('message', (d) => { const m = JSON.parse(d); if (m.lobby) c.lobby = m.lobby; if (m.err) c.err = m.err; if (m.s) c.game = m; if (m.prize) c.prize = m.prize; }); ws.on('open', async () => { c.send(msg); await wait(150); res(c); }); });
try { // friends, over the real server
  await new Promise((r) => srv.stdout.once('data', r));
  const [a, b, c] = await Promise.all(['Anna', 'Benno', 'Carla'].map((name) => call('signup', { name, password: 'long-enough' }))), A = a.cookie, B = b.cookie, C = c.cookie, full = (o) => `${o.me.name}#${o.me.tag}`, names = (l) => l.map((p) => p.name);
  assert.equal((await call('friends')).status, 401); assert.equal((await call('friend', { who: full(b) })).status, 401); assert.equal((await call('friend', { who: 'Nobody#1' }, A)).status, 404); assert.equal((await call('friend', { who: full(a) }, A)).status, 400); assert.equal((await call('friend', { who: 5 }, A)).status, 400);
  assert.deepEqual(names((await call('friend', { who: full(b).toLowerCase() }, A)).sent), ['Benno']); let l = await call('friends', null, B); assert.deepEqual(names(l.asks), ['Anna']); assert.equal(l.friends.length, 0); assert(!JSON.stringify(l).match(/pass|recovery|"id":\d+.*"id":\d+/), 'only names go out');
  l = await call('friend', { who: full(a) }, B); assert.deepEqual(names(l.friends), ['Anna']); assert(l.friends[0].online); assert.deepEqual(names((await call('friends', null, A)).friends), ['Benno']); assert.equal((await call('friend', { who: full(b) }, A)).status, 400, 'already friends');
  assert.equal((await call('invite', { who: full(b) }, A)).status, 400, 'no lobby yet'); const host = await conn({ t: 'create' }, A); assert.equal((await call('invite', { who: full(c) }, A)).status, 400, 'only friends'); assert.equal((await call('invite', { who: full(b) }, A)).status, 200);
  l = await call('friends', null, B); assert.equal(l.invites[0].code, host.lobby.code); assert.equal(l.friends[0].code, host.lobby.code); await call('noinvite', { n: l.invites[0].n }, B); assert.equal((await call('friends', null, B)).invites.length, 0);
  await call('block', { who: full(c) }, B); assert.equal((await call('friend', { who: full(b) }, C)).status, 200, 'the blocked person is not told'); l = await call('friends', null, B); assert.equal(l.asks.length, 0); assert.deepEqual(names(l.blocked), ['Carla']); await call('unblock', { who: full(c) }, B);
  await call('unfriend', { who: full(b) }, A); assert.equal((await call('friends', null, B)).friends.length, 0, 'gone on both sides');
  // Story lobbies: locked quests stay locked, whatever is sent.
  const g = await conn({ t: 'create', quest: '1-4', hard: true, now: true, cls: 9 }); assert(!g.game && g.lobby.story.id === '1-1' && !g.lobby.story.hard); g.send({ t: 'quest', id: '1-2' }); g.send({ t: 'quest', id: '1-1', hard: true }); g.send({ t: 'opts', mode: 'ffa' }); g.send({ t: 'quest', id: '__proto__' }); await wait(80); assert.equal(g.lobby.mode, 'story'); assert.equal(g.lobby.story.id, '1-1'); assert(!g.lobby.story.hard);
  const p = await conn({ t: 'create' }); p.send({ t: 'opts', mode: 'story', terrain: 'keep' }); p.send({ t: 'quest', id: '1-1' }); await wait(80); assert.equal(p.lobby.mode, 'ffa'); assert.equal(p.lobby.terrain, 'random'); const q = await conn({ t: 'quick', mode: 'story' }); assert.notEqual(q.lobby.mode, 'story');
  const solo = await conn({ t: 'create', quest: '1-1', cls: 6, now: true }, C); await wait(200); assert.equal(solo.game.s.mode, 'story'); assert.equal(solo.game.s.f.length, 1, 'alone, no bots'); assert.equal(solo.game.s.f[0].cls, 6); assert.equal(solo.game.s.f[0].lv, 1);
  assert.equal((await call('buy', { item: 0 }, C)).status, 400); assert.equal((await call('story', null, C)).story.coins, 0); assert.equal((await call('board?mode=story', null)).status < 500, true);
  assert.match(solo.game.s.f[solo.game.you].name, /^Carla#\d{4}$/, 'your number is next to your name on a quest');
  { // what monsters drop is kept, even by someone who leaves halfway
    let bag; solo.ws.on('message', (d) => { const o = JSON.parse(d); if (o.bag) bag = o.bag; }); let seq = 1e6; const until = Date.now() + 45000;
    while (!(bag?.coins > 0) && Date.now() < until) { const { s, you } = solo.game, p = s.f[you], o = s.minions.filter((m) => m.home).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0]; if (o) { const an = Math.atan2(o.y - p.y, o.x - p.x), d = Math.hypot(o.x - p.x, o.y - p.y); solo.send({ t: 'in', b: (d > 60 ? 512 : 0) | (d < 110 ? 16 : 0), a: an, d, g: an, seq: ++seq }); } await wait(16); }
    assert(bag?.coins > 0 && bag.exp > 0, 'a beaten monster pays'); solo.ws.close(); await wait(400); const kept = (await call('story', null, C)).story; assert.equal(kept.coins, bag.coins); assert.equal(kept.heroes[6].exp, bag.exp);
  }
  console.log('story ok'); srv.kill(); process.exit(0);
} catch (e) { console.error(e); srv.kill(); process.exit(1); }
