// Rule checks plus headless bot matches. Parts: rules, classes, skill.
import assert from 'node:assert';
import { makeFighter, makeState, step, damage, foes, CLASSES, FIRE, Q, E, ULT, SK_W, GO } from '../public/sim.js';
import { bot, SKILL } from '../public/bots.js';
import { MODES, coop, spawn } from '../public/modes.js';
import { WAVES, MINI, INFO, freshOn, crowdCap } from '../public/horde.js';
import { MAPS, GRID, HEALS, PORTALS, COLS, ROWS, W, H, useMap, tileAt, wall, route, walk, clear, collide } from '../public/map.js';
const part = process.argv[2];
const ready = (...cls) => { const s = makeState(cls.map((c, i) => makeFighter('p' + i, c))); while (s.phase !== 'fight') step(s); s.f.forEach((p, i) => Object.assign(p, { x: 480 + i * 80, y: 700, inv: 0 })); return s; };
const run = (s, n, f = () => {}) => { const ev = []; for (let t = 0; t < n; t++) { f(t); step(s); ev.push(...s.ev); } return ev; };
if (!part || part === 'rules') {
  assert(GRID.every((r) => r.length === COLS));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!wall(c, r)) { // everywhere is reachable
    const p = { x: c * 60 + 30, y: r * 60 + 30 }; for (let n = 0; n < 80 && Math.hypot(p.x - 90, p.y - 90) > 5; n++) Object.assign(p, route(p, { x: 90, y: 90 }));
    assert(Math.hypot(p.x - 90, p.y - 90) < 5, `cell ${c},${r} cut off`);
  }
  assert(clear({ x: 480, y: 700 }, { x: 560, y: 700 }));
  for (const c of [1, 7]) { // two dashes, each on its own cooldown
    const s = ready(c, 0), f = s.f[0], tap = (t, ...at) => at.some((n) => t >= n && t < n + 2); s.f[1].x = 1500; s.f[1].y = 200; const n = () => run(s, 60, (t) => { f.in = { b: tap(t, 1, 25, 49) ? E : 0, a: 0, d: 120 }; }).filter((e) => e.t === (c === 1 ? 'dash' : 'blink') && e.i === 0).length;
    assert.equal(n(), c === 1 ? 2 : 6, 'two in a row, not three'); const cd = CLASSES[c].skills[3][2]; assert(f.cd[3] > cd - 1.1 && f.cd2 - f.cd[3] > 0.3 && f.cd2 - f.cd[3] < 0.5, 'they come back one after the other');
    run(s, Math.ceil(f.cd[3] * 60) + 2, () => { f.in = { b: 0, a: 0, d: 120 }; }); assert(f.cd[3] === 0 && f.cd2 > 0, 'the first is back before the second');
  }
  for (const c of CLASSES.keys()) {
    let s = ready(c, 0); run(s, 40, () => { s.f[0].in = { b: FIRE, a: 0, d: 80 }; }); assert(s.f[1].hp < 115, CLASSES[c].name + ' primary');
    s = ready(c, 0); s.f[0].cd[4] = 0; s.f[1].x = 620; run(s, 150, (t) => { s.f[1].x = 620; s.f[1].y = 700; s.f[0].in = { b: t < 2 ? ULT : 0, a: 0, d: 140 }; }); assert(s.f[1].deaths || s.f[1].hp < 115, CLASSES[c].name + ' ultimate');
    s = ready(c, 0); const x = s.f[0].x; s.f[1].y = 300; run(s, 30, (t) => { s.f[0].in = { b: t < 2 ? E : 0, a: 0, d: 200 }; }); assert(s.f[0].x > x + 100, CLASSES[c].name + ' dash');
  }
  let s = ready(1, 0); s.f[1].x = 760; s.f.forEach((p) => { p.y = 750; }); run(s, 110, (t) => { s.f[0].in = { b: t > 5 ? Q : 0, a: 0, d: 200 }; s.f[1].in = { b: t < 2 ? Q : 0, a: Math.PI, d: 200 }; });
  assert(s.f[0].hp === CLASSES[1].hp && s.f[1].hp < 115, 'deflected rocket hurts its owner');
  s = ready(2, 0); run(s, 5, () => { s.f[0].in = { b: Q, a: 0, d: 100 }; }); assert.equal(s.minions.length, 2);
  s = ready(0, 0); s.f[0].score = 30; s.f[1].score = 31; run(s, 30); assert.equal(s.phase, 'fight', 'free for all does not stop at a number of kills'); s.t = 0.05; run(s, 10); assert(s.phase === 'over' && s.winner === 1, 'most kills wins when the time runs out');
  s = ready(2, 0); s.f[1].hp = 1; run(s, 40, () => { s.f[0].in = { b: FIRE, a: 0, d: 100 }; }); assert(s.f[0].score === 1 && s.minions.length === 1, 'kills raise a skeleton');
  s = ready(4, 0); run(s, 20, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 50 }; }); assert(s.f[1].stun > 0, 'nova freezes');
  s = ready(5, 0); s.f[1].x = 700; s.f.forEach((p) => { p.y = 750; }); run(s, 120, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 120 }; s.f[1].in = { b: t > 60 ? GO : 0, a: 0, d: 9, g: Math.PI }; }); assert(s.f[1].stun > 0, 'trap holds');
  s = ready(6, 0); run(s, 40, (t) => { s.f[0].in = { b: SK_W, a: 0, d: 50 }; s.f[1].in = { b: FIRE, a: Math.PI, d: 50 }; }); assert(s.f[0].hp === CLASSES[6].hp && s.f[0].shield < 50, 'shield absorbs');
  s = ready(7, 0); s.f[1].in.a = 0; run(s, 30, (t) => { s.f[0].in = { b: t < 2 ? SK_W : t > 20 ? FIRE : 0, a: 0, d: 50 }; }); assert(s.f[1].hp < 115 - 30, 'ambush bonus');
  s = ready(0, 1, 1, 1); let kills = [];
  for (const j of [1, 2, 3]) { Object.assign(s.f[j], { hp: 1, x: s.f[0].x + 80, y: s.f[0].y, inv: 0, dead: 0 }); kills.push(...run(s, 25, () => { s.f[0].in = { b: FIRE, a: 0, d: 80 }; }).filter((e) => e.t === 'kill')); }
  assert.deepEqual(kills.map((e) => [e.multi, e.streak, e.first]), [[1, 1, true], [2, 2, false], [3, 3, false]]);
  s = ready(3, 0); s.f[0].cd[1] = 0.2; let cast = run(s, 30, (t) => { s.f[0].in = { b: t < 3 ? Q : 0, a: 1.5, d: 200 }; }); assert.equal(cast.filter((e) => e.t === 'cast').length, 1, 'an early press is remembered, and casts once');
  s = ready(3, 0); s.f[0].cd[1] = 0.6; cast = run(s, 60, (t) => { s.f[0].in = { b: t < 3 ? Q : 0, a: 1.5, d: 200 }; }); assert(!cast.some((e) => e.t === 'cast'), 'but not for long');
  s = ready(0, 1); s.f[1].x = 1500; s.f[0].cd[3] = 0.1; run(s, 40, (t) => { s.f[0].in = { b: 4 | (t < 3 ? E : 0), a: 0, d: 200 }; }); assert(s.f[0].x < 400, 'a remembered dodge follows the movement keys');
  s = ready(8, 0); s.f[1].x = 780; s.f.forEach((p) => { p.y = 750; }); run(s, 120, (t) => { s.f[0].in = { b: t < 2 ? Q : 0, a: 0, d: 100 }; }); assert(s.minions[0].k === 'turret' && s.f[1].hp < 115, 'turret shoots by itself');
  s = ready(8, 0); s.f[0].hp = 999; for (let n = 0; n < 4; n++) { s.f[0].cd[1] = 0; run(s, 20, (t) => { s.f[0].in = { b: t < 2 ? Q : 0, a: 1.5, d: 60 + n * 30 }; }); } assert.equal(s.minions.length, 2, 'two turrets at most');
  s = ready(8, 0, 0); s.f.forEach((p, i) => { p.x = [480, 640, 840][i]; p.y = 750; }); run(s, 70, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 260 }; }); assert(s.f[2].x - s.f[1].x < 110, 'magnet pulls people together');
  s = ready(9, 0, 0); s.f.forEach((p, i) => { p.x = [480, 640, 760][i]; p.y = 750; }); run(s, 5, () => { s.f[0].in = { b: FIRE, a: 0, d: 200 }; }); assert(s.f[2].hp < 115 && s.f[1].hp < s.f[2].hp, 'lightning jumps and weakens');
  s = ready(9); s.f[0].hp = 50; run(s, 300, (t) => { s.f[0].in = { b: t < 2 ? Q : 0, a: 0, d: 20 }; }); assert(s.f[0].hp > 80, 'totem heals');
  s = ready(10, 0); s.f[1].x = 860; s.f.forEach((p) => { p.y = 750; }); run(s, 60, (t) => { s.f[0].in = { b: t < 2 ? Q : 0, a: 0, d: 200 }; }); assert(s.f[1].x < 600 && s.f[1].x > 500, 'hook pulls them over: ' + s.f[1].x);
  s = ready(11, 0); s.f[0].hp = 60; run(s, 60, () => { s.f[0].in = { b: FIRE, a: 0, d: 80 }; }); assert(s.f[0].hp > 65, 'claws heal');
  s = ready(11, 0); run(s, 70, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 80 }; s.f[1].in = { b: t > 3 ? FIRE : 0, a: Math.PI, d: 80 }; }); assert.equal(s.f[0].hp, CLASSES[11].hp, 'nothing hurts a blood pool');
  s = ready(12, 0); s.f[0].cd[4] = 0; s.f[1].x = 560; run(s, 60, (t) => { s.f[1].x = 560; s.f[0].in = { b: t < 2 ? ULT : FIRE, a: 0, d: 80 }; }); assert(s.f[0].form > 0 && s.shots.length === 0 && s.f[1].hp < 80, 'bears bite instead of shooting');
  s = ready(13); s.f[0].y = 750; run(s, 200, (t) => { s.f[0].in = { b: 8 | (t === 190 ? SK_W : 0), a: 0, d: 100 }; if (t === 60) { s.f[0].x = 480; s.f[0].hp = 100; } if (t === 189) { assert(s.f[0].x > 850); s.f[0].hp = 10; } }); assert(s.f[0].hp >= 100 && s.f[0].x < 700, 'rewind restores place and health');
  s = ready(13, 0); s.f[1].x = 1000; s.f.forEach((p) => { p.y = 750; }); let n0 = run(s, 100, (t) => { s.f[1].x = 700; s.f[0].in = { b: t < 1 ? FIRE : 0, a: 0, d: 200 }; }).filter((e) => e.t === 'hit').length; assert.equal(n0, 2, 'cog hits going out and coming back');
  s = ready(13, 0); s.f[1].x = 900; s.f.forEach((p) => { p.y = 750; }); run(s, 70, (t) => { s.f[0].in = { b: t < 2 ? Q : 0, a: 0, d: 200 }; s.f[1].in = { b: t === 20 ? Q : 0, a: Math.PI, d: 200 }; }); assert(s.shots.some((q) => q.k === 'rocket' && q.x > 560), 'bubble slows shots');
  s = ready(15, 0); s.f.forEach((p, i) => { p.x = [480, 760][i]; p.y = 750; }); run(s, 3, () => { s.f[0].in = { b: E, a: 0, d: 280 }; }); assert(s.f[0].x > 740 && s.f[1].x < 500, 'swap places');
  s = ready(15, 0); s.f[1].x = 1500; run(s, 40, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 200 }; }); assert(s.minions[0].k === 'decoy' && s.f[0].veil > 0); s.f[1].x = s.minions[0].x + 40; s.f[1].y = s.minions[0].y; s.minions[0].hp = 0; run(s, 2); assert(s.f[1].hp < 115, 'decoy explodes');
  s = ready(15); s.f[0].in = { b: FIRE, a: -1.2, d: 200 }; { const ev = run(s, 70); assert(ev.some((e) => e.t === 'puff'), 'balls bounce'); }
  s = ready(16); Object.assign(s.f[0], { x: 780, y: 600 }); run(s, 60, (t) => { s.f[0].in = { b: t < 2 ? E : 0, a: 0, d: 240 }; }); assert(s.f[0].x > 990, 'valkyrie flies over the centre block');
  // The Moon Reaper: an eclipse cuts three times, hardest at the end; Reap drags people in; Moonstep goes through them unharmed; the third swing also hits behind her.
  s = ready(14, 0); s.f[0].cd[4] = 0; { const cuts = []; let was = s.f[1].hp = s.f[1].max = 300; run(s, 110, (t) => { const q = s.f[1]; if (q.hp < was - 1) cuts.push(was - q.hp); was = q.hp; q.x = 560; q.y = 700; s.f[0].in = { b: t < 2 ? ULT : 0, a: 0, d: 80 }; }); assert(cuts.length === 3 && cuts[2] > cuts[0] * 1.5, 'eclipse'); }
  s = ready(14, 0); Object.assign(s.f[1], { x: s.f[0].x + 190, y: s.f[0].y }); run(s, 40, (t) => { s.f[0].in = { b: t < 2 ? SK_W : 0, a: 0, d: 80 }; }); assert(Math.hypot(s.f[1].x - s.f[0].x, s.f[1].y - s.f[0].y) < 120 && s.f[1].hp < s.f[1].max, 'reap');
  s = ready(14, 0); { const x = s.f[0].x; Object.assign(s.f[1], { x: x + 100, y: s.f[0].y }); let safe = 0; run(s, 30, (t) => { s.f[0].in = { b: t < 2 ? E : 0, a: 0, d: 80 }; if (s.f[0].dash > 0) safe += s.f[0].inv > 0 ? 1 : -99; }); assert(s.f[0].x > x + 150 && safe > 8 && s.f[1].hp < s.f[1].max, 'moonstep'); }
  s = ready(14, 0); { let near = 0; run(s, 80, (t) => { Object.assign(s.f[1], { x: s.f[0].x - 80, y: s.f[0].y }); s.f[0].in = { b: FIRE, a: 0, d: 80 }; if (t < 55 && s.f[1].hp < s.f[1].max) near = 1; }); assert(!near && s.f[1].hp < s.f[1].max, 'third swing goes all the way round'); }
  let stuck = 0; // click-to-move: the same steering the client uses must reach any open spot
  for (let n = 0; n < 400; n++) {
    s = ready(0); const p = s.f[0], spot = () => { const q = { x: 30 + Math.random() * 1740, y: 30 + Math.random() * 1140 }; collide(q, 22); return q; }, to = spot(); Object.assign(p, spot());
    let t = 0; for (; t < 1200 && Math.hypot(to.x - p.x, to.y - p.y) > 9; t++) { s.phase = 'fight'; s.t = 99; const g = clear(p, to) ? to : route(p, to); p.in = { b: GO, a: 0, d: 0, g: Math.atan2(g.y - p.y, g.x - p.x) }; step(s); }
    if (t >= 1200) { stuck++; if (stuck < 4) console.log('stuck', p.x | 0, p.y | 0, '->', to.x | 0, to.y | 0); }
  }
  assert.equal(stuck, 0, stuck + ' of 400 walks got stuck');
  console.log('rules ok');
}
const IDS = Object.keys(MAPS);
function play(list, seed, mode = 'ffa', hard = 1, map = IDS[seed % IDS.length]) { // every kind of match runs across all the terrains
  const s = makeState(list.map(([c, l]) => makeFighter('b', c, l)), seed, mode, hard, map), mem = list.map(() => ({}));
  while (s.phase !== 'over') { assert(s.tick < 60 * 1500, 'never ends'); s.f.forEach((p, i) => { p.in = bot(s, i, mem[i]); }); step(s); for (const p of s.f) assert(Number.isFinite(p.x + p.y + p.hp), 'NaN'); }
  return s;
}
if (!part || part === 'maps') {
  for (const id of IDS) {
    useMap(id); assert(GRID.length === ROWS && GRID.every((r) => r.length === COLS && /^[.#HILSPB]+$/.test(r)), id + ' size');
    for (const [x, y] of [[90, 90], [W - 90, 90], [90, H - 90], [W - 90, H - 90], [W / 2, 90], [W / 2, H - 90], [90, H / 2 + 100], [W - 90, H / 2 - 100], [60, 60], [W / 2, 50], [900, 410], [900, 1070], [390, 600], [1060, 980], [740, 220], [1410, 600], [900, 440], ...HEALS.map((h) => [h.x, h.y])]) { const q = { x, y }; assert(!collide(q, 21) && !'LP'.includes(tileAt(x, y)), `${id} ${x},${y} must be open floor`); }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!wall(c, r)) { const p = { x: c * 60 + 30, y: r * 60 + 30 }; for (let n = 0; n < 90 && Math.hypot(p.x - 90, p.y - 90) > 5; n++) Object.assign(p, route(p, { x: 90, y: 90 })); assert(Math.hypot(p.x - 90, p.y - 90) < 5, `${id} cell ${c},${r} cut off`); }
    let stuck = 0, burnt = 0;
    for (let n = 0; n < 250; n++) {
      const s = makeState([makeFighter('a', 0)], 1, 'ffa', 1, id), p = s.f[0], spot = () => { const q = { x: 0, y: 0 }; do { q.x = 30 + Math.random() * 1740; q.y = 30 + Math.random() * 1140; collide(q, 22); } while ('LP#'.includes(tileAt(q.x, q.y))); return q; }, to = spot(); Object.assign(p, spot());
      let t = 0; for (; t < 1200 && Math.hypot(to.x - p.x, to.y - p.y) > 14; t++) { s.phase = 'fight'; s.t = 99; const g = walk(p, to); p.in = { b: GO, a: 0, d: 0, g: Math.atan2(g.y - p.y, g.x - p.x) }; step(s); }
      if (t >= 1200) { stuck++; if (stuck < 4) console.log(id, 'stuck', p.x | 0, p.y | 0, '->', to.x | 0, to.y | 0); } burnt += p.max - p.hp;
    }
    assert.equal(stuck, 0, id + ' walks got stuck'); assert(burnt / 250 < 4, id + ' walkers burn: ' + burnt / 250);
  }
  const on = (id, ch, n, b = 8) => { const s = makeState([makeFighter('a', 0), makeFighter('b', 0)], 1, 'ffa', 1, id); s.phase = 'fight'; s.t = 200; s.f[1].x = 90; const r = GRID.findIndex((q) => q.includes(ch)), p = s.f[0]; Object.assign(p, { x: (GRID[r].indexOf(ch) + 0.5) * 60, y: (r + 0.5) * 60, inv: 0 }); const x = p.x, ev = []; for (let i = 0; i < n; i++) { p.in = { b, a: 0, d: 9, g: 0 }; step(s); ev.push(...s.ev); } return { s, p, dx: p.x - x, ev }; };
  assert(on('volcano', 'L', 60, 0).p.hp < 105, 'lava burns'); { const q = on('volcano', 'L', 1, 0); q.p.hp = 0.1; q.p.foe = 1; q.p.foeT = 3; step(q.s); assert(q.s.f[1].kills === 1, 'the last attacker gets the lava kill'); }
  assert(on('grave', 'P', 1, 0).ev.some((v) => v.t === 'warp')); { const q = on('grave', 'P', 100, 0); assert(q.ev.filter((v) => v.t === 'warp').length === 1 && Math.hypot(q.p.x - PORTALS.at(-1).x, q.p.y - PORTALS.at(-1).y) < 5, 'portal goes to its twin, once'); }
  assert(on('grove', 'B', 40).dx > 1.25 * on('meadow', 'H', 40).dx, 'moss is fast'); assert(on('desert', 'S', 25).dx < 0.7 * on('meadow', 'H', 25).dx, 'sand is slow'); assert(on('ice', 'I', 12).dx < 0.5 * on('meadow', 'H', 12).dx, 'ice is slippery');
  for (const id of IDS) { // full matches in every mode
    const out = []; for (const mode of Object.keys(MODES)) { let secs = 0, lava = 0; for (let g = 0; g < 4; g++) { const s = play([0, 1, 2, 3, 4].map((n) => [(n * 4 + g * 5) % CLASSES.length, 2]), g * 97 + 3, mode, 1, id); secs += s.tick / 240; } out.push(`${mode} ${Math.round(secs)}s`); }
    console.log(MAPS[id].name.padEnd(18), out.join('  '));
  }
  console.log('maps ok');
}
if (!part || part === 'horde') { // the monsters of Defend the Crystal
  const fresh = WAVES.flatMap((_, i) => freshOn(i + 1)); assert.equal(new Set(fresh).size, 16); assert.deepEqual(new Set(fresh), new Set(Object.keys(INFO)), 'every kind turns up'); for (const c of 'BQFSLD') assert(WAVES.some((w) => w.slice(1).join('').includes(c)), c + ' turns up');
  const pit = (k, at = {}, cls = [0]) => { const s = makeState(cls.map((c) => makeFighter('p', c)), 5, 'crystal', 2, 'meadow'); while (s.phase !== 'fight') step(s); s.rest = 0; s.wave = 1; s.queue = []; s.gate = 1e9; s.queue = ['g']; s.f.forEach((p, i) => Object.assign(p, { x: 400 + i * 60, y: 750, inv: 0, max: 1e5, hp: 1e5 })); spawn(s, k, 620, 750); const m = s.minions[0]; Object.assign(m, { cd: 0, a: Math.PI }, at); return [s, m]; };
  { const [s, m] = pit('guard'); m.hp = m.max = 1e3; damage(s, m, 100, 0, 'bullet'); assert(m.hp > 960 && s.ev.some((e) => e.t === 'block'), 'a shield stops hits from the front'); const was = m.hp; m.a = 0; damage(s, m, 100, 0, 'bullet'); assert(was - m.hp > 90, 'but not from behind'); }
  { const [s, m] = pit('slime'); m.hp = 0; run(s, 2); assert.equal(s.minions.filter((q) => q.k === 'slimelet').length, 3, 'slimes split'); s.minions.forEach((q) => { q.hp = 0; }); run(s, 2); assert.equal(s.minions.length, 0, 'only once'); }
  { const [s, m] = pit('mole', { dig: 1, free: 1 }); assert.equal(foes(s, 0).length, 0, 'nobody can hit a mole underground'); const ev = run(s, 240); assert(!m.dig && s.f[0].hp < 1e5 && foes(s, 0).length === 1, 'it comes up and hurts'); assert(ev.length); }
  { const [s, m] = pit('bat', { free: 1, x: 900, y: 390 }); s.f[0].x = 90; s.f[0].y = 90; s.crystal.hp = 500; run(s, 240); assert(s.crystal.hp < 500, 'bats reach the crystal: ' + (m.x | 0) + ' ' + (m.y | 0)); }
  { const [s, m] = pit('imp', { x: 560 }); run(s, 300); assert(s.crystal.hp < s.crystal.max && s.f[0].hp === 1e5, 'imps ignore people'); assert(m); }
  { const [s, m] = pit('caller'); run(s, 30); assert(s.minions.length === 4, 'the dead rise'); m.hp = 0; run(s, 3); assert.equal(s.minions.length, 0, 'and fall with whoever raised them'); }
  { const [s] = pit('toad'); run(s, 90); assert(s.zones.some((z) => z.k === 'venom') && s.f[0].hp < 1e5, 'poison pools'); }
  { const [s] = pit('wisp'); run(s, 70); assert(s.f[0].tough > 0, 'wisps freeze'); }
  { const [s] = pit('egg', { busy: 0.5 }); run(s, 40); assert.equal(s.minions.filter((q) => q.k === 'spider').length, 2, 'eggs hatch'); }
  for (const k of ['boar', 'lobber', ...Object.keys(MINI)]) { // every big attack is shown on the floor before it lands
    const [s, m] = pit(k, k === 'siege' ? { x: 480 } : {}); m.hp = m.max = 1e6; let marks = 0, first = 0; run(s, 1500, (t) => { const n = s.zones.filter((z) => z.k === 'mark'); assert(n.every((z) => z.T >= 0.55), k + ' gives fair warning'); marks = Math.max(marks, n.length); if (!first && s.f[0].hp < 1e5) first = t; Object.assign(s.f[0], { x: 400, y: 750 }); });
    assert(marks > 0 && first > 25, `${k} hits someone who stands still, after a warning (${marks}, ${first})`);
  }
  { const [s] = pit('goblin', { x: 1700 }); s.f[0].hp = 0; s.f[0].dead = 12; run(s, 5); assert.equal(s.phase, 'fight', 'alone, falling is not the end'); }
  { let peak = 0, kinds = new Set(); const s = makeState([0, 5, 9, 12, 6].map((c) => makeFighter('b', c, 3)), 3, 'crystal', 3, 'meadow'), mem = s.f.map(() => ({})), t0 = performance.now(); // a whole match that nobody can lose
    while (s.phase !== 'over') { assert(s.tick < 60 * 1800, 'never ends'); s.crystal.hp = s.crystal.max; s.f.forEach((p, i) => { p.hp = p.max; p.in = bot(s, i, mem[i]); }); step(s); s.minions.forEach((m) => { if (m.o === -1) kinds.add(m.k); assert(Number.isFinite(m.x + m.y + m.hp), m.k + ' NaN'); }); peak = Math.max(peak, s.minions.filter((m) => m.o === -1).length); }
    assert(s.team && s.wave === WAVES.length && peak <= crowdCap(s) + 24, 'peak ' + peak); for (const k of [...Object.keys(INFO), ...Object.keys(MINI), 'dragon']) assert(kinds.has(k), k + ' never came'); console.log(`horde ok: peak ${peak} monsters, ${((performance.now() - t0) / s.tick).toFixed(3)} ms a step with bots`); }
}
if (!part || part.startsWith('classes')) { // run classes1, classes2... side by side for a bigger sample
  const N = 110, n = CLASSES.length, k = Array(n).fill(0), d = Array(n).fill(0), g = Array(n).fill(0), w = Array(n).fill(0); let secs = 0;
  for (let x = 0; x < N; x++) {
    const order = [...CLASSES.keys()].sort(() => Math.random() - 0.5).slice(0, 5), s = play(order.map((c) => [c, x % 3 ? 2 : 3]), x * 7717 + 5);
    s.f.forEach((p) => { g[p.cls]++; k[p.cls] += p.score; d[p.cls] += p.deaths; }); w[s.f[s.winner].cls]++; secs += 240 - s.t;
  }
  const avg = k.map((v, i) => v / g[i]);
  console.log(`match ${Math.round(secs / N)}s`, CLASSES.map((c, i) => `${c.name} ${avg[i].toFixed(1)}/${(d[i] / g[i]).toFixed(1)} won ${Math.round(w[i] / g[i] * 100)}%`).join(' | '));
  assert(Math.max(...avg) < 1.9 * Math.min(...avg), 'classes should be roughly even');
}
if (!part || part === 'skill') {
  const N = 40, k = [0, 0, 0, 0];
  for (let g = 0; g < N; g++) play([0, 1, 2, 3].map((l) => [(l + g) % CLASSES.length, l]), g * 91 + 7).f.forEach((p) => { k[p.level] += p.score / N; });
  console.log('kills beginner/easy/normal/hard', k.map((x) => x.toFixed(1))); assert(k[3] > k[2] && k[2] > k[1] && k[1] > k[0]);
}
if (!part || part === 'novice') { // a clumsy, slow new player (level -1, like any human) against four bots
  SKILL[-1] = { err: 0.35, think: 0.55, skill: 0.25, fire: 0.5, kind: 0 };
  const N = 40, wins = [];
  for (const l of [0, 1, 2, 3]) {
    let w = 0, k = 0, d = 0;
    for (let g = 0; g < N; g++) { const s = play([[g % CLASSES.length, -1], ...[1, 2, 3, 4].map((n) => [(g + n * 5) % CLASSES.length, l])], g * 131 + 11); w += s.winner === 0; k += s.f[0].score / N; d += s.f[0].deaths / N; }
    wins.push(w / N); console.log('new player vs', ['Beginner', 'Easy', 'Normal', 'Hard'][l].padEnd(8), `wins ${Math.round(w / N * 100)}%  kills ${k.toFixed(1)}  deaths ${d.toFixed(1)}`);
  }
  assert(wins[0] > 0.6 && wins[1] > 0.25 && wins[0] > wins[1] && wins[1] >= wins[2], 'the easy levels must be easy');
}
if (!part || part === 'raid') { // the dragon of Boss Raid
  const { RAID, cover, dodge, inRaid } = await import('../public/raid.js'), { KINDS } = await import('../public/modes.js');
  const den = (cls = [0], hard = 3, map = 'meadow') => { const s = makeState(cls.map((c, i) => makeFighter('p' + i, c)), 5, 'boss', hard, map); while (s.phase !== 'fight') step(s); s.f.forEach((p) => { p.inv = 0; }); return s; };
  const calm = (s) => { s.raid.rain = s.raid.claw = s.minions[0].cd = 99; s.raid.at = s.f.map((p) => [p.x, p.y, 0, 0]); }, go = (p, q) => { p.in = q && !q.stay ? { b: GO, a: 0, d: 0, g: Math.atan2(q.y - p.y, q.x - p.x) } : { b: 0, a: 0, d: 0, g: 0 }; };
  for (const id of IDS) { // cover from the inferno is always close enough, even for the slowest fighter on Hard
    useMap(id); const spots = cover(900, 410); assert(spots.length > 60, id + ' has too little cover');
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const p = { x: c * 60 + 30, y: r * 60 + 30 }; if (wall(c, r) || 'LP'.includes(tileAt(p.x, p.y))) continue; assert(Math.min(...spots.map((q) => Math.hypot(q.x - p.x, q.y - p.y))) < 185 * (RAID.hide[3] - 0.5), `${id} ${c},${r} is too far from cover`); }
    const s = den([17, 0], 3, id), [p, q] = s.f, hp = q.hp; Object.assign(p, { x: 900, y: 1070 }); s.raid.q = ['inferno']; s.raid.phase = 3; s.minions[0].hp = s.minions[0].max * 0.3; let burnt = 0;
    run(s, 60 * 4, () => { calm(s); Object.assign(q, { x: 900, y: 250 + 90 }); go(p, dodge(s, p, 0.3)); burnt = Math.max(burnt, hp - q.hp); }); assert(p.taken < 1, id + ' hiding must work'); assert(burnt > hp * 0.6 && (burnt < hp || q.taken > hp * 0.8), id + ' standing in the open must hurt');
  }
  for (const k of ['claw', 'rush', 'flame', 'rain', 'quake', 'pounce', 'pass']) { // hard but fair: the slowest fighter can walk out of everything on Hard, and no single hit takes a full health bar
    let clean = 0, worst = 0; const N = 30;
    for (let g = 0; g < N * 2; g++) {
      const s = den([g < N ? 17 : 7], 3, IDS[g % 6]), p = s.f[0], m = s.minions[0]; Object.assign(p, { x: m.x + Math.cos(g * 2.4) * (130 + g * 5), y: m.y + Math.sin(g * 2.4) * (130 + g * 5) }); collide(p, 25); m.a = Math.atan2(p.y - m.y, p.x - m.x); s.raid.q = [k];
      let was = p.max; run(s, 240, () => { calm(s); worst = Math.max(worst, (was - p.hp) / p.max); was = p.hp; go(p, g < N && dodge(s, p, 0.25)); }); if (g < N) clean += p.taken < 12;
    }
    assert(clean / N > 0.6, `${k} is not fair: ${clean} of ${N}`); assert(worst > 0.1 && worst < 0.85, `${k} takes ${worst} of a health bar in one hit`);
  }
  let s = den([0, 1], 2), m = s.minions[0]; const phases = []; for (const u of [0.6, 0.3]) { m.hp = m.max * u; phases.push(...run(s, 3).filter((e) => e.k === 'phase').map((e) => e.n)); } assert.deepEqual(phases, [2, 3]); assert(s.zones.length === 0 || s.zones.every((z) => z.raid)); run(s, 200); assert(s.minions[0].up >= 0);
  s = den([0]); let ev = run(s, 200, () => { const p = s.f[0]; s.raid.rain = s.raid.claw = s.minions[0].cd = 99; s.raid.at[0][3] = 0; go(p, null); }); assert(ev.some((e) => e.k === 'still' && e.i === 0) && s.f[0].taken > 0, 'nobody gets to stand around');
  s = den([0]); ev = run(s, 330, () => { const p = s.f[0]; s.raid.rain = s.raid.claw = s.minions[0].cd = 99; s.raid.at[0][2] = 0; s.minions[0].x = 200; s.minions[0].y = 200; if (s.minions[0].go) p.far = true; else Object.assign(p, { x: 1500, y: 1000 }); }); assert(s.f[0].far, 'it comes for whoever stays far away');
  s = den([0, 1], 2); s.f[0].hp = 40; Object.assign(s.f[0], HEALS[0]); calm(s); run(s, 1); assert(s.f[0].hp > 80 && s.heals[0] === RAID.pad[2] && s.zones.some((z) => z.k === 'rock' && Math.hypot(z.x - HEALS[0].x, z.y - HEALS[0].y) < 1), 'health pickups draw fire');
  s = den([0, 1], 3); s.f[0].hp = 0.1; s.f[0].burn = 1; run(s, 2, () => calm(s)); assert(s.f[0].dead > 20, 'a long way back up'); s.f[0].dead = 0.01; run(s, 1); assert(Math.abs(s.f[0].hp - s.f[0].max * 0.6) < 1, 'and still hurt');
  { const z = { k: 'ring', x: 500, y: 500, a: 0, r: 300, r0: 200 }; assert(!inRaid(z, { x: 600, y: 500 }) && inRaid(z, { x: 750, y: 500 }) && !inRaid(z, { x: 850, y: 500 })); }
  assert(!makeState([makeFighter('a', 0)], 1, 'crystal').raid && KINDS.whelp);
  const wins = [0, 0, 0, 0], falls = [0, 0, 0, 0]; for (const l of [0, 1, 2, 3]) for (let g = 0; g < 4; g++) { const t = play([0, 1, 2, 3, 4].map((n) => [(n * 4 + g * 5) % CLASSES.length, 2]), g * 97 + 3, 'boss', l); wins[l] += t.team; falls[l] += t.f.reduce((n, p) => n + p.deaths, 0) / 4; }
  console.log('raid wins of 4 by difficulty', wins.join(' '), 'deaths a match', falls.map((n) => n.toFixed(1)).join(' ')); assert(wins[0] >= 3 && wins[3] <= wins[0] && falls[2] > 5 && falls[3] > 5, 'harder levels must be harder'); console.log('raid ok');
}
if (part?.startsWith('mode-')) { // mode-hill, mode-crystal... A new player with four bots, at each difficulty.
  const mode = part.slice(5), N = coop({ mode }) ? 12 : 24; SKILL[-1] = { err: 0.35, think: 0.55, skill: 0.25, fire: 0.5, kind: 0 };
  for (const l of [0, 1, 2, 3]) {
    let w = 0, secs = 0, wave = 0, top = 0, falls = 0;
    for (let g = 0; g < N; g++) {
      const s = play([[g % CLASSES.length, -1], ...[1, 2, 3, 4].map((n) => [(g + n * 5) % CLASSES.length, coop({ mode }) ? 2 : l])], g * 131 + 11, mode, l);
      w += coop(s) ? s.team : s.winner === 0; secs += s.tick / 60; wave += s.wave || 0; falls += s.f[0].deaths; top += Math.max(...s.f.map((p) => p.score));
    }
    console.log(MODES[mode].name.padEnd(18), ['Beginner', 'Easy', 'Normal', 'Hard'][l].padEnd(8), `new player wins ${Math.round(w / N * 100)}%  ${Math.round(secs / N)}s  top score ${(top / N).toFixed(0)}  deaths ${(falls / N).toFixed(1)}` + (wave ? `  wave ${(wave / N).toFixed(1)}` : ''));
    if (l === 0) assert(w / N > 0.6, 'Beginner must be easy');
  }
}
