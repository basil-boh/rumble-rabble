// The dragon of Boss Raid: three phases, what each attack does, and how its warnings are drawn. Runs inside the shared simulation.
// Whatever hurts is drawn on the floor first, in exactly the shape that hurts. No single hit takes more than most of a full health bar.
import { W, H, HEALS, MAP, MAPS, CELL, COLS, ROWS, walk, collide, clear, solid, wall, avoid } from './map.js';
import { DT, foes, damage, push, zone, afflict } from './sim.js';
import { KINDS, spawn, pick, near } from './modes.js';

// For Beginner, Easy, Normal, Hard. hp: health. hurt: damage. warn: how long warnings last. gap: time between attacks. still: seconds you may linger in one place.
// back: seconds a fallen fighter is out (a friend is five times faster). pad: seconds before a health pickup returns. hide: seconds to find cover from the inferno.
export const RAID = {
  hp: [0.88, 0.94, 1, 1.05], hurt: [0.84, 0.98, 1.12, 1.4], brood: [0.7, 0.85, 1, 1.25], warn: [1.3, 1.12, 1, 0.9], gap: [1.3, 1.12, 0.96, 0.72], still: [4, 3, 2.3, 1.8],
  back: [11, 13, 16, 20], pad: [16, 20, 24, 28], hide: [4.8, 4.2, 3.7, 3.3],
  few: [[0.6, 1.35], [0.8, 1.18], [0.9, 1.08], [1, 0.95], [1.06, 0.86]], // damage and time between attacks for one to five fighters: with fewer of you, it is always your turn
};
const gapOf = (s) => RAID.gap[s.hard] * RAID.few[s.f.length - 1][1];
const DECK = [ // the big attacks of each phase, in turn
  ['rush', 'rain', 'flame', 'quake', 'rush', 'gale'],
  ['rain', 'raid', 'flame', 'quake', 'brood', 'raid', 'gale'],
  ['flame', 'rush', 'rain', 'raid', 'inferno', 'quake', 'brood', 'gale'],
];
const NEST = { x: W / 2, y: H / 2 - 190 }; // open floor on every terrain, with cover close by
const SHAPE = { claw: 'cone', tail: 'cone', flame: 'cone', gale: 'cone', rush: 'lane', pass: 'lane', sear: 'lane', ring: 'ring', inferno: 'all' }; // everything else is a circle
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ahead = (o, t) => ({ x: Math.max(30, Math.min(W - 30, o.x + (o.vx || 0) * t)), y: Math.max(30, Math.min(H - 30, o.y + (o.vy || 0) * t)) });
const standing = (s) => s.f.filter((p) => p.dead <= 0);
const warn = (s, k, x, y, t, more) => { t *= RAID.warn[s.hard]; s.zones.push({ id: s.id++, raid: 1, k, x, y, r: 90, a: 0, w: 0, o: -1, n: 0, ...more, t, full: t }); return t; };
const rock = (s, q, t) => warn(s, 'rock', q.x, q.y, t, { r: 92 });
const show = (s, k, more) => s.ev.push({ t: 'raid', k, ...more });

export function lair(s) {
  const n = s.f.length; s.mdmg = RAID.hurt[s.hard] * RAID.few[n - 1][0]; s.mhp = RAID.brood[s.hard];
  spawn(s, 'dragon', NEST.x, NEST.y, (1500 + 3400 * n) * RAID.hp[s.hard] / KINDS.dragon[0] / s.mhp); s.minions.at(-1).cd = 2;
  s.raid = { phase: 1, n: 0, q: [], claw: 1, rain: 3, prey: -1, at: s.f.map(() => [0, 0, 0, 0]) };
  s.f.forEach((p, i) => { p.x = W / 2 + (i - (n - 1) / 2) * 90; p.y = H - 130; });
}
export const fallen = (s, e) => { e.dead = Math.min(30, RAID.back[s.hard] + e.deaths * 2); };
// Runs at the end of every tick: getting up leaves you hurt, and the dragon keeps an eye on the health pickups.
export function after(s) {
  for (const e of s.ev) {
    if (e.t === 'spawn') s.f[e.i].hp = s.f[e.i].max * 0.6;
    if (e.t === 'heal') { const k = HEALS.findIndex((h) => near(h, e) < 40); if (k >= 0) { s.heals[k] = RAID.pad[s.hard]; rock(s, HEALS[k], 1.15); } }
  }
}

export function raid(s, m, rand) {
  const r = s.raid; watch(s, m, r, rand);
  m.up = Math.max(0, Math.min(1, (m.up || 0) + (m.sky ? DT * 3 : -DT * 5))); m.dizzy = Math.max(0, (m.dizzy || 0) - DT);
  if (m.dash > 0) dash(s, m, r);
  else if (m.go) { const g = m.go, u = Math.min(1, DT / g.t); m.x += (g.x - m.x) * u; m.y += (g.y - m.y) * u; m.busy -= DT; if ((g.t -= DT) <= 0) m.go = null; }
  else if (m.busy > 0) m.busy -= DT;
  else if (r.q.length) ATTACK[r.q.shift()](s, m, r, rand);
  else hunt(s, m, r, rand);
  m.x = Math.max(70, Math.min(W - 70, m.x)); m.y = Math.max(70, Math.min(H - 70, m.y));
  if (!m.sky) collide(m, 28); // walls stop it on the ground, so they are cover from its charge
}
// Phase changes, falling embers, and trouble for anyone who stands around or stays far away.
function watch(s, m, r, rand) {
  const left = m.hp / m.max, phase = left < 0.34 ? 3 : left < 0.68 ? 2 : 1;
  if (phase > r.phase) {
    r.phase = phase; r.n = 0; r.q = phase === 2 ? ['brood', 'pass', 'pass', 'pass', 'pounce'] : ['inferno']; m.cd = 1; m.dash = 0; m.go = null; m.busy = 1.4; m.dizzy = 0; m.sky = true;
    s.zones = s.zones.filter((z) => !z.raid); show(s, 'phase', { n: phase, x: m.x, y: m.y });
    for (const o of foes(s, -1)) if (near(o, m) < 260) push(o.e, Math.atan2(o.y - m.y, o.x - m.x), 900);
  }
  if (s.zones.some((z) => z.k === 'inferno')) return;
  r.rain -= DT; const up = standing(s);
  if (r.phase > 1 && r.rain <= 0 && up.length) { r.rain = (r.phase === 3 ? 1.7 : 2.8) * gapOf(s); rock(s, ahead(up[Math.floor(rand(s) * up.length)], 0.85), 1.05); }
  s.f.forEach((p, i) => {
    const q = r.at[i] ??= [0, 0, 0, 0]; if (p.dead > 0) { q[2] = q[3] = 0; return; }
    if (Math.hypot(p.x - q[0], p.y - q[1]) > 110) { q[0] = p.x; q[1] = p.y; q[2] = 0; }
    if ((q[2] += DT) > RAID.still[s.hard]) { q[2] -= 1.4 * gapOf(s); rock(s, ahead(p, 0.2), 0.95); show(s, 'still', { i, x: p.x, y: p.y }); }
    q[3] = near(p, m) > 480 ? q[3] + DT : Math.max(0, q[3] - DT * 2);
    if (q[3] > RAID.still[s.hard] * 2) { q[3] = 0; r.prey = i; r.q.push('pounce'); } // too far away for too long: it comes to you
  });
}
function hunt(s, m, r, rand) {
  const t = pick(s, m, 600); if (!t) return; m.sky = false;
  const d = near(m, t), gap = gapOf(s); m.a = Math.atan2(t.y - m.y, t.x - m.x); r.claw -= DT;
  if (d > 120) { const go = walk(m, t), a = Math.atan2(go.y - m.y, go.x - m.x), v = (140 + r.phase * 20 + s.hard * 8) * (m.slow > 0 ? 0.7 : 1); m.x += Math.cos(a) * v * DT; m.y += Math.sin(a) * v * DT; }
  if (m.cd <= 0) {
    const deck = DECK[r.phase - 1]; let k = deck[r.n++ % deck.length]; if (k === 'quake' && d > 300) k = 'pounce';
    m.cd = [1.7, 1.4, 0.9][r.phase - 1] * gap; m.sw = 1; s.ev.push({ t: 'roar', x: m.x, y: m.y });
    r.q.push(...(k === 'rush' ? Array(r.phase === 3 ? 3 : 2).fill('rush') : k === 'raid' ? ['pass', 'pass', ...(r.phase === 3 ? ['pass'] : []), 'pounce'] : k === 'gale' ? ['gale', 'rush'] : k === 'flame' && r.phase === 3 ? ['flame', 'flame'] : [k]));
  } else if (r.claw <= 0 && d < 185) r.q.push('claw');
}

// Each attack draws its warning and keeps the dragon busy. `land` below is what happens when a warning runs out.
const ATTACK = {
  claw(s, m, r) { // in front, then behind: the gaps are at its sides
    const back = r.phase > 1 || foes(s, -1).some((o) => o.p && near(o, m) < 200 && Math.abs(turn(Math.atan2(o.y - m.y, o.x - m.x) - m.a)) > 1.9);
    let t = warn(s, 'claw', m.x, m.y, 0.85, { a: m.a, r: 215, w: 0.85 }); if (back) t = warn(s, 'tail', m.x, m.y, 1.2, { a: m.a + Math.PI, r: 215, w: 0.95 });
    m.sw = 0.6; m.busy = t + 0.1; r.claw = [1.3, 1, 0.6][r.phase - 1] * gapOf(s);
  },
  rush(s, m, r) {
    const t = pick(s, m, 900); if (!t) return; const q = ahead({ x: t.x, y: t.y, vx: t.e.vx, vy: t.e.vy }, 0.55); m.sky = false; m.a = Math.atan2(q.y - m.y, q.x - m.x);
    m.busy = warn(s, 'rush', m.x, m.y, r.phase === 3 ? 0.95 : 1.05, { a: m.a, r: 640, w: 74, m: m.id }) + 0.1;
  },
  flame(s, m, r) { // sweeps after whoever it looks at, so turn back or run in close behind it
    const t = pick(s, m, 900); if (!t) return; const a = m.a = Math.atan2(t.y - m.y, t.x - m.x), way = (r.way = r.q[0] === 'flame' || !r.way ? (Math.cos(a) * (t.e.vy || 0) - Math.sin(a) * (t.e.vx || 0) < 0 ? -1 : 1) : -r.way), g = s.id;
    let end = 0; for (let i = 0; i < 7; i++) end = warn(s, 'flame', m.x, m.y, 1.05 + i * 0.16, { a: a + way * i * 0.34, r: 500, w: 0.2, g }); m.busy = end + 0.15;
  },
  rain(s, m, r, rand) { // one where you are, one where you are going, one where you would turn
    for (const p of standing(s)) for (let i = 0; i < (r.phase === 1 || s.f.length > 3 ? 2 : 3); i++) { const q = ahead(p, i * 0.9); if (i === 2) { q.x += (rand(s) - 0.5) * 260; q.y += (rand(s) - 0.5) * 260; } rock(s, q, 1 + i * 0.2); }
    if (r.phase === 3) for (let i = 0; i < 5; i++) rock(s, { x: 80 + rand(s) * (W - 160), y: 80 + rand(s) * (H - 160) }, 1.1 + i * 0.12);
    m.busy = 0.8 * RAID.warn[s.hard];
  },
  quake(s, m, r) { warn(s, 'pound', m.x, m.y, 1.2, { r: 215 }); let t = warn(s, 'ring', m.x, m.y, 1.85, { r0: 215, r: 410 }); if (r.phase === 3) t = warn(s, 'ring', m.x, m.y, 2.45, { r0: 410, r: 600 }); m.busy = t; },
  gale(s, m) { m.busy = warn(s, 'gale', m.x, m.y, 0.85, { a: m.a, r: 470, w: 0.95 }); },
  pounce(s, m, r, rand) { // onto whoever has kept away, otherwise whoever is farthest
    const up = standing(s); if (!up.length) return; const prey = s.f[r.prey]?.dead <= 0 ? s.f[r.prey] : up.sort((a, b) => near(b, m) - near(a, m))[0], q = ahead(prey, 0.35); r.prey = -1; collide(q, 40);
    const t = warn(s, 'pound', q.x, q.y, 1.6, { r: 150 }); warn(s, 'ring', q.x, q.y, 2.25, { r0: 150, r: 320 }); m.a = Math.atan2(q.y - m.y, q.x - m.x); m.sky = true; m.go = { ...q, t }; m.busy = t + 0.65;
  },
  pass(s, m, r, rand) { // a burning run across the whole arena, through one of you
    const up = standing(s); if (!up.length) return; const q = ahead(up[Math.floor(rand(s) * up.length)], 0.6); let a = [0, 1.57, 0.6, -0.6][Math.floor(rand(s) * 4)]; if (Math.cos(a) * (q.x - m.x) + Math.sin(a) * (q.y - m.y) < 0) a += Math.PI;
    const c = Math.cos(a), v = Math.sin(a), wallAt = (k) => Math.min(Math.abs(c) < 0.01 ? 1e9 : ((c * k > 0 ? W : 0) - q.x) / (c * k), Math.abs(v) < 0.01 ? 1e9 : ((v * k > 0 ? H : 0) - q.y) / (v * k)), from = wallAt(-1), len = from + wallAt(1), x = q.x - c * from, y = q.y - v * from;
    m.sky = true; m.a = a; const t = warn(s, 'pass', x, y, 1.15, { a, r: len, w: 88, m: m.id }); m.go = { x, y, t }; m.busy = t + 0.1;
  },
  brood(s, m, r, rand) { // whelps hatch around whoever is farthest away
    const up = standing(s).sort((a, b) => near(b, m) - near(a, m)), n = Math.min(9 - s.minions.filter((o) => o.k === 'whelp').length, 1 + Math.ceil(up.length * 0.7) + (s.hard > 1 ? 1 : 0)); if (!up.length) return;
    for (let i = 0; i < n; i++) { const a = rand(s) * 6.283, p = up[i % up.length], q = { x: p.x + Math.cos(a) * 240, y: p.y + Math.sin(a) * 240 }; collide(q, 20); spawn(s, 'whelp', q.x, q.y); s.ev.push({ t: 'raise', x: q.x, y: q.y }); }
    m.busy = 0.7; show(s, 'brood', { x: m.x, y: m.y });
  },
  inferno(s, m) { // the whole arena burns, except where a wall hides you from it
    const t = RAID.hide[s.hard]; m.sky = true; m.go = { ...NEST, t: Math.min(1, t) }; r0(s); m.busy = t + 2.6; s.zones.push({ id: s.id++, raid: 1, k: 'inferno', ...NEST, r: 2200, a: 0, w: 0, o: -1, n: 0, t, full: t, m: m.id }); show(s, 'hide', NEST);
  },
};
const r0 = (s) => { s.zones = s.zones.filter((z) => !z.raid); s.raid.q = []; }; // nothing else falls while everyone looks for cover
function dash(s, m, r) {
  const x = m.x, y = m.y; m.dash -= DT; m.x += m.dx * DT; m.y += m.dy * DT;
  if (m.sky) return; // the warning of a flying run already did the damage
  collide(m, 28);
  for (const o of foes(s, -1)) if (near(o, m) < 76 && !m.hits.includes(o.key)) { m.hits.push(o.key); hurt(s, o, 46); push(o.e, Math.atan2(o.y - m.y, o.x - m.x), 750); }
  if (Math.hypot(m.x - x, m.y - y) < Math.hypot(m.dx, m.dy) * DT * 0.35) { m.dash = 0; r.q = []; m.busy = m.dizzy = 1.5 * RAID.gap[s.hard] ** 0.5; s.ev.push({ t: 'stomp', x: m.x, y: m.y }); } // ran into a wall: a good moment to strike
}
const hurt = (s, o, n, kind = 'dragon') => damage(s, o.e, o.p ? Math.min(n, o.e.max * 0.8 / s.mdmg) : n, -1, kind);

// Is this spot inside the shape? `pad` widens it.
export function inRaid(z, p, pad = 0) {
  const d = near(z, p), a = turn(Math.atan2(p.y - z.y, p.x - z.x) - z.a), k = SHAPE[z.k];
  if (k === 'all') return clear(z, p);
  if (k === 'cone') return d < z.r + pad && (d < 24 || Math.abs(a) < z.w + pad / Math.max(d, 60));
  if (k === 'lane') return Math.cos(a) * d > -30 - pad && Math.cos(a) * d < z.r + pad && Math.abs(Math.sin(a) * d) < z.w + pad;
  return d < z.r + pad && (k !== 'ring' || d > z.r0 - pad);
}
const HURT = { claw: 32, tail: 26, flame: 42, rock: 36, pound: 46, ring: 34, gale: 12, pass: 46, sear: 44, inferno: 100 };
export function land(s, z) {
  const m = s.minions.find((q) => q.id === z.m), at = { x: z.x, y: z.y, a: z.a, r: z.r, w: z.w };
  if (z.k === 'rush') { if (m) { m.dash = 0.48; m.dx = Math.cos(z.a) * 1330; m.dy = Math.sin(z.a) * 1330; m.hits = []; } return; }
  show(s, z.k, at);
  for (const o of foes(s, -1)) {
    if (!inRaid(z, o, 8) || (z.g && o.e.swept === z.g)) continue;
    if (z.g) o.e.swept = z.g; const safe = o.e.inv > 0, away = Math.atan2(o.y - z.y, o.x - z.x); hurt(s, o, HURT[z.k]); if (safe) continue;
    if ('flame inferno pass sear'.includes(z.k)) { if (o.p) { o.e.burn = Math.max(o.e.burn, 2); o.e.burnBy = -1; } }
    if (z.k === 'gale') { push(o.e, z.a, 1300); afflict(o.e, 0, 1.4); } else push(o.e, z.k === 'claw' ? z.a : away, { claw: 380, tail: 800, pound: 560, ring: 260, rock: 240 }[z.k] || 0);
  }
  const burn = (x, y, r, t) => !solid(x, y) && zone(s, 'fire', x, y, r, t, -1);
  if (z.k === 'rock') burn(z.x, z.y, 58, s.raid?.phase === 1 ? 2.4 : 3.6);
  if (z.k === 'pass') { for (let d = 90; d < z.r; d += 170) burn(z.x + Math.cos(z.a) * d, z.y + Math.sin(z.a) * d, 52, 3); if (m) { m.dash = z.r / 2600; m.dx = Math.cos(z.a) * 2600; m.dy = Math.sin(z.a) * 2600; m.hits = []; } }
  if (z.k === 'sear') for (let d = 160; d < z.r; d += 230) burn(z.x - d, z.y, 40, 1.1);
  if (z.k === 'inferno' && m) { m.sky = false; m.dizzy = m.k === 'morrakh' ? 3.3 : 2.4; } // worn out: everyone in
}

// Cells hidden from a point, remembered because the same few points come up again and again.
const covers = {};
export const cover = (x, y) => (covers[`${MAP} ${x} ${y}`] ??= (() => {
  const out = [], from = { x, y }; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const q = { x: (i + 0.5) * CELL, y: (j + 0.5) * CELL }; if (!wall(i, j) && !avoid(q.x, q.y) && [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].every(([a, b]) => !clear(from, { x: q.x + a, y: q.y + b }))) out.push(q); } return out; })());
// Where a bot should run to get out of trouble, or null if it is fine. `react` is how long it takes to notice a warning.
export function dodge(s, p, react = 0) {
  const seen = s.zones.filter((z) => (z.raid ? z.full - z.t >= react : z.k === 'fire' && z.o === -1)), v = Math.max(120, Math.hypot(p.vx, p.vy), 185);
  // How bad it is to run to q: every warning is checked against where you would be when it lands.
  const hit = (q, d, pad) => seen.reduce((n, z) => { if (z.k === 'inferno') return n; if (!z.raid) return n + (near(z, q) < z.r + 24 ? 200 : 0); const u = d ? Math.min(1, z.t * v / d) : 1; return n + (inRaid(z, { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }, pad) ? (z.t < 0.9 ? 1500 : 700) * (z.k === 'gale' ? 0.4 : 1) : 0); }, 0);
  const fire = seen.find((z) => z.k === 'inferno'); let best = null, bd = Infinity, way = null, wd = Infinity;
  if (fire) {
    if (cover(fire.x, fire.y).some((c) => near(c, p) < 24)) return { x: p.x, y: p.y, stay: true };
    for (const c of cover(fire.x, fire.y)) { const d = near(c, p) * (clear(c, p) ? 1 : 1.35); if (d < bd) { bd = d; best = c; } }
    return best && { ...walk(p, best), soon: false };
  }
  const here = hit(p, 0, 14); if (!here) return null; const soon = seen.some((z) => z.raid && z.t < 0.4 && inRaid(z, p, 10)); bd = here;
  for (let i = 0; i < 16; i++) for (const d of [60, 120, 190, 270, 360]) {
    const a = i * 0.3927, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; if (q.x < 25 || q.y < 25 || q.x > W - 25 || q.y > H - 25 || solid(q.x, q.y) || avoid(q.x, q.y)) break; const i1 = -Math.sin(a) * 17, j1 = Math.cos(a) * 17; if (!clear({ x: p.x + i1, y: p.y + j1 }, { x: q.x + i1, y: q.y + j1 }) || !clear({ x: p.x - i1, y: p.y - j1 }, { x: q.x - i1, y: q.y - j1 })) break; // wide enough to walk through
    const n = hit(q, d, 12) + d - (Math.cos(a) * p.vx + Math.sin(a) * p.vy) * 0.4; // carry on the way you are going
    const e = d + seen.reduce((k, z) => k + (z.raid && inRaid(z, q, 12) ? 300 : 0), 0); if (e < wd) { wd = e; way = q; }
    if (n < bd) { bd = n; best = q; }
  }
  best ??= way; // no clean way out: run for the nearest open spot anyway
  return best && { ...best, soon };
}

// ---------- pictures ----------
const RED = '#ff4b4b', TAU = Math.PI * 2;
export function drawWarning(g, z, time) {
  const u = Math.max(0, Math.min(1, 1 - z.t / z.full)), k = SHAPE[z.k], hot = { flame: '#ff8a2a', pass: '#ff8a2a', sear: '#ff8a2a', rock: '#ff6a2a', gale: '#bfe6ff', tail: '#ff5c7a' }[z.k] ?? RED;
  g.save(); g.lineJoin = g.lineCap = 'round';
  if (k === 'all') { drawInferno(g, z, time, u); g.restore(); return; }
  g.translate(z.x, z.y); g.rotate(z.a); const last = z.t < 0.18; // a flash just before it lands
  const shape = (v) => { g.beginPath(); if (k === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * v, -z.w, z.w); g.closePath(); } else if (k === 'lane') g.rect(0, -z.w, z.r * v, z.w * 2); else if (k === 'ring') { g.arc(0, 0, z.r0 + (z.r - z.r0) * v, 0, TAU); g.moveTo(z.r0, 0); g.arc(0, 0, z.r0, 0, TAU, true); } else g.arc(0, 0, z.r * v, 0, TAU); };
  g.globalAlpha = z.t > 1.2 ? 0.55 : 1; shape(1); g.fillStyle = hot + (last ? '70' : '2c'); g.fill(); shape(u); g.fillStyle = hot + '46'; g.fill();
  g.strokeStyle = '#1d2a2ba0'; g.lineWidth = 9; shape(1); g.stroke(); g.strokeStyle = last ? '#fff3c4' : hot; g.lineWidth = 4.5; g.stroke();
  if (k === 'lane') { g.strokeStyle = '#ffe3a0'; g.lineWidth = 6; for (let x = 60 + (time * 260) % 120; x < z.r - 30; x += 120) { g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x - 20, -30); g.lineTo(x + 10, 0); g.lineTo(x - 20, 30); g.stroke(); } }
  if (z.k === 'claw' || z.k === 'tail') { g.strokeStyle = '#ffe3a0'; g.lineWidth = 6; g.globalAlpha = 0.35 + u * 0.6; for (const q of z.k === 'claw' ? [0.62, 0.76, 0.9] : [0.8]) { g.beginPath(); g.arc(0, 0, z.r * q, -z.w * 0.75, z.w * (1.5 * u - 0.75)); g.stroke(); } }
  if (z.k === 'gale') { g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { const v = (time * 1.2 + i / 4) % 1; g.globalAlpha = 0.8 * (1 - v); g.beginPath(); g.arc(0, 0, 40 + v * (z.r - 40), -0.7, 0.7); g.stroke(); } }
  if (z.k === 'rock') { // the rock itself, falling from the upper right
    const q = Math.min(1, z.t / 0.9), y = -q * 760, x = q * 230; g.rotate(-z.a); if (MAPS[MAP].side) g.scale(1.25, 1.25 / 0.6); if (q < 1) { for (let i = 5; i > 0; i--) { g.globalAlpha = 0.5 - i * 0.08; g.beginPath(); g.arc(x + i * 11, y - i * 36, 27 - i * 3, 0, TAU); g.fillStyle = i > 2 ? '#e2451f' : '#ff9a2a'; g.fill(); } g.globalAlpha = 1; g.beginPath(); g.moveTo(x - 26, y + 4); g.lineTo(x - 15, y - 21); g.lineTo(x + 11, y - 25); g.lineTo(x + 27, y - 5); g.lineTo(x + 17, y + 20); g.lineTo(x - 11, y + 24); g.closePath(); g.fillStyle = '#5a3026'; g.fill(); g.strokeStyle = '#ffb13b'; g.lineWidth = 5; g.stroke(); }
  }
  g.restore();
}
// Everything glows except the shadows of the walls, which are blue and striped so they stand out from the red.
function drawInferno(g, z, time, u) {
  g.beginPath(); if (MAPS[MAP].side) g.rect(0, 352, W, 520); else g.rect(0, 0, W, H); g.clip(); g.fillStyle = '#ff3b1f'; g.globalAlpha = 0.2 + u * 0.22 + Math.sin(time * (6 + u * 14)) * 0.05; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(z.x, z.y, ((time * 0.5 + i / 3) % 1) * 900, 0, TAU); g.strokeStyle = '#ffb13b60'; g.lineWidth = 8; g.stroke(); }
  const quad = (pts) => { let n = 0; pts.forEach(([x, y], i) => { const [a, b] = pts[(i + 1) % 4]; n += x * b - a * y; }); if (n < 0) pts.reverse(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const far = (x, y) => { const d = Math.hypot(x - z.x, y - z.y) || 1; return [x + (x - z.x) / d * 2500, y + (y - z.y) / d * 2500]; };
  g.beginPath(); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (wall(c, r)) { const x = c * CELL, y = r * CELL, q = [[x, y], [x + CELL, y], [x + CELL, y + CELL], [x, y + CELL]]; q.forEach((a, i) => { const b = q[(i + 1) % 4]; quad([a, b, far(...b), far(...a)]); }); }
  g.fillStyle = '#1f6fb0'; g.globalAlpha = 0.62; g.fill(); g.clip(); g.globalAlpha = 0.5; g.strokeStyle = '#a9e4ff'; g.lineWidth = 7; g.beginPath(); for (let x = -H + (time * 30) % 60; x < W; x += 60) { g.moveTo(x, H); g.lineTo(x + H, 0); } g.stroke();
}
// Sounds, sparks and announcements. `u` holds the tools from the client.
export function raidShow(e, me, far, u) {
  const fan = (n, r, w, a, colors, size) => { for (let i = 0; i < n; i++) { const d = r * Math.sqrt((i + 1) / n), q = a + ((i * 0.618) % 1 - 0.5) * 2 * w; u.sparks(e.x + Math.cos(q) * d, e.y + Math.sin(q) * d, 2, colors[i % colors.length], 170, size); } };
  if (e.k === 'phase') { u.announce(e.n === 2 ? 'The dragon takes flight!' : 'The dragon is enraged!', 2.2); u.voice(e.n === 2 ? 'dragon' : 'danger', 5); u.effect({ k: 'ring', x: e.x, y: e.y, r: 420, color: '#ff8a5c', life: 0.9 }); u.tone(150, 38, 1.2, 'sawtooth', 0.3); u.noise(0.9, 0.5, 500); u.kick(22); }
  if (e.k === 'hide') { u.announce('Hide behind a wall!', 2.4); u.voice('danger', 4); u.tone(90, 420, 2.4, 'sawtooth', 0.14); }
  if (e.k === 'brood') { u.announce('Whelps are hatching!', 1.4); u.tone(700, 1100, 0.25, 'square', 0.07); }
  if (e.k === 'still' && e.i === me) u.say('Keep moving!', e.x, e.y - 20, '#ffd35c', 24);
  if (e.k === 'claw' || e.k === 'tail') { u.effect({ k: 'slash', x: e.x, y: e.y, a: e.a, r: e.r * 0.8, big: true, life: 0.24 }); u.noise(0.16, 0.6 * far, 1600); u.kick(6 * far); }
  if (e.k === 'flame') { fan(26, e.r, e.w, e.a, ['#ff9a2a', '#ffe27a', '#e2451f'], 14); u.noise(0.28, 0.6 * far, 900); u.kick(5 * far); }
  if (e.k === 'gale') { fan(30, e.r, e.w, e.a, ['#fff', '#bfe6ff'], 7); u.effect({ k: 'gust', x: e.x, y: e.y, a: e.a, life: 0.45 }); u.noise(0.5, 0.6 * far, 1300); u.kick(8 * far); }
  if (e.k === 'rock') { u.effect({ k: 'boom', x: e.x, y: e.y, r: e.r, life: 0.35 }); u.sparks(e.x, e.y, 12, '#ffb13b', 320, 9); u.noise(0.35, 0.6 * far, 500); u.kick(7 * far); }
  if (e.k === 'pound' || e.k === 'ring') { u.effect({ k: 'ring', x: e.x, y: e.y + 15, r: e.r, color: '#ffb35c', life: 0.45 }); for (let i = 0; i < 16; i++) u.sparks(e.x + Math.cos(i * 0.39) * e.r * 0.85, e.y + Math.sin(i * 0.39) * e.r * 0.85, 2, '#a39a86', 160, 9, 60); u.noise(0.5, 0.8 * far, 260); u.tone(80, 28, 0.5, 'sine', 0.4 * far); u.kick(16 * far); }
  if (e.k === 'sear') { for (let d = 60; d < e.r; d += 70) u.sparks(e.x - d, e.y + ((d * 7) % 90) - 45, 3, d % 3 ? '#ff9a2a' : '#ffe27a', 240, 12, 40); u.noise(0.6, 0.8, 900); u.kick(9); }
  if (e.k === 'pass') { for (let d = 40; d < e.r; d += 45) u.sparks(e.x + Math.cos(e.a) * d, e.y + Math.sin(e.a) * d, 4, d % 2 ? '#ff9a2a' : '#ffe27a', 260, 13); u.noise(0.7, 0.8, 1000); u.kick(12); }
  if (e.k === 'inferno') { u.effect({ k: 'boom', x: e.x, y: e.y, r: 900, life: 0.6 }); for (let i = 0; i < 60; i++) u.sparks((i * 733) % W, (i * 419) % H, 3, i % 2 ? '#ff9a2a' : '#ffe27a', 300, 14); u.noise(1.2, 1, 500); u.tone(110, 24, 1.1, 'sawtooth', 0.35); u.kick(30); }
}
