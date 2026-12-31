// Defend the Crystal: what comes in each wave, how the monsters found only there behave, and the mini-bosses.
// Everything heavy is drawn on the floor first as a "mark", and lands when the mark runs out.
import { W, H, collide, walk, clear } from './map.js';
import { DT, foes, damage, push, shoot, afflict } from './sim.js';
import { KINDS, UPGRADES, PICKS, spawn, pick, near, reachOf } from './modes.js';

const LETTER = { g: 'goblin', a: 'archer', s: 'sapper', o: 'ogre', w: 'wolf', h: 'shaman', b: 'guard', j: 'slime', f: 'bat', r: 'boar', m: 'mole', l: 'lobber', i: 'imp', c: 'caller', t: 'toad', z: 'wisp', B: 'bull', Q: 'queen', F: 'frost', S: 'siege', L: 'lich', D: 'dragon' };
export const MINI = { bull: 'Gorehorn', queen: 'Silkfang the Brood Queen', frost: 'Old Hoarfrost', siege: 'Brakk the Wallbreaker', lich: 'Mortwen the Pale' };
// Shown when a kind turns up for the first time.
export const INFO = {
  goblin: ['Goblins', 'come in crowds'], archer: ['Archers', 'shoot from far away'], wolf: ['Wolves', 'hunt people, not the crystal'], imp: ['Imps', 'run straight for the crystal'], sapper: ['Sappers', 'blow up, so shoot them early'],
  guard: ['Shield bearers', 'block from the front, so hit them from behind'], slime: ['Slimes', 'split when they die'], bat: ['Bats', 'fly over walls'], ogre: ['Ogres', 'flatten everyone close'], toad: ['Toads', 'spit pools of poison'],
  boar: ['Boars', 'charge in a line'], shaman: ['Shamans', 'heal the others'], mole: ['Moles', 'dig, and cannot be hit until they come up'], lobber: ['Bombardiers', 'throw bombs over walls'], wisp: ['Frost wisps', 'freeze people'], caller: ['Gravecallers', 'raise the dead until you kill them'],
};
// Each group arrives together. Capitals are mini-bosses and the dragon, and come once whatever the team size.
export const WAVES = [
  ['Goblin raid', 'ggggg', 'gggaa', 'wwww', 'gggggaa'],
  ['Smash and grab', 'iiii', 'gggggss', 'wwwiii', 'aaagggss', 'iiiigggg'],
  ['The bull', 'bbggg', 'Bggaa', 'wwwww', 'bbggaaa', 'iiiiss'],
  ['Slime and wings', 'jjjgg', 'fffff', 'oggggaa', 'jjffff', 'iiiisss', 'ojjwww'],
  ['The brood queen', 'ttgggg', 'Qffff', 'bbttaa', 'wwwwww', 'jjjtt', 'offffss'],
  ['Stampede', 'rrrr', 'hbbggg', 'wwwwrr', 'oohaaa', 'rrriiii', 'ffffjjj', 'rroohg'],
  ['Cold and dark', 'mmmm', 'Fzzgg', 'llbbg', 'mmwwww', 'zzaajj', 'llffff', 'mmmiiii'],
  ['The battering ram', 'oobbgg', 'Sbbll', 'rrriiii', 'hhoaaa', 'mmmttt', 'ffffssss', 'llzzbbb', 'orrrww'],
  ['Night of the dead', 'ccggg', 'Lzzaa', 'ccbbll', 'wwwwwff', 'hhoott', 'mmmmiiii', 'ccrrrss', 'jjjjzz'],
  ['The last night', 'wwwwiiii', 'Bbbggaa', 'mmmffff', 'Dhhoo', 'ccllrr', 'zzttjjj', 'iiiissssff', 'Qoobbaa', 'rrrrmmww', 'cchhooll'],
];
const at = (w) => WAVES[w - 1] ?? WAVES[0], kinds = (w) => [...new Set(at(w).slice(1).join(''))].map((c) => LETTER[c]);
export const nameOf = (w) => at(w)[0];
export const freshOn = (w) => { const old = new Set(WAVES.slice(0, w - 1).flatMap((_, i) => kinds(i + 1))); return kinds(w).filter((k) => INFO[k] && !old.has(k)); };

// Beginner, Easy, Normal, Hard: monster health and damage, how many come, time between groups and attacks, and the crystal's health.
const HP = [0.66, 0.69, 0.71, 0.76], DMG = [1.02, 1.13, 1.23, 1.36], MANY = [1, 1.05, 1.12, 1.18], PACE = [1.25, 1.1, 0.97, 0.84], GEM = 2800;
const TEAM = [0.34, 0.68, 1.04, 1.4, 1.78]; // group and mini-boss size for one to five players
const GATES = [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60], [W / 2, 50], [W / 2, H - 50]];
export const crowdCap = (s) => 34 + 5 * s.f.length; // the most monsters alive at once. The rest wait outside
const alive = (s) => s.minions.reduce((n, m) => n + (m.o === -1), 0);

export function muster(s) { s.mhp = HP[s.hard]; s.mdmg = DMG[s.hard]; s.crystal.hp = s.crystal.max = GEM; s.wave = 0; s.queue = []; s.rest = 4; s.gate = 0; s.doors = []; }

export function waves(s, rand) {
  for (const e of s.ev) if (e.t === 'bones') { // some leave something behind
    if (e.k === 'slime') for (let i = 0; i < 3; i++) bring(s, 'slimelet', e.x + Math.cos(i * 2.1) * 24, e.y + Math.sin(i * 2.1) * 24);
    if (e.k === 'toad') pool(s, e.x, e.y, 60);
    if (MINI[e.k]) s.ev.push({ t: 'felled', k: e.k, x: e.x, y: e.y });
  }
  if (s.rest > 0) {
    s.f.forEach((p, i) => { const n = PICKS.findIndex((b) => p.in.b & b); if (n >= 0 && p.offer.length) choose(s, p, i, p.offer[n]); });
    if (s.wave && s.rest > 4 && s.f.every((p) => !p.offer.length)) s.rest = 4;
    if ((s.rest -= DT) > 0) return null;
    s.f.forEach((p, i) => { if (p.offer.length) choose(s, p, i, p.offer[0]); });
    s.wave++; s.rest = 0; s.gate = 0; s.doors = []; const k = TEAM[s.f.length - 1] * MANY[s.hard];
    s.queue = at(s.wave).slice(1).map((g) => { const big = g.replace(/[a-z]/g, ''), rest = g.replace(/[A-Z]/g, ''), n = Math.max(2, Math.round(rest.length * k)); return big + Array.from({ length: n }, (_, i) => rest[Math.floor((i + 0.5) * rest.length / n)]).join(''); });
    s.ev.push({ t: 'wave', n: s.wave });
    return null;
  }
  const n = alive(s);
  if (s.queue.length) {
    if (n < s.f.length * 0.7) s.gate = Math.min(s.gate, 1); // nobody left to fight: the next group hurries
    if ((s.gate -= DT) <= 0) {
      if (!s.doors.length) { const all = GATES.map((_, i) => i); for (let i = 0; i < Math.min(4, 1 + Math.ceil(s.wave / 3)); i++) s.doors.push(all.splice(Math.floor(rand(s) * all.length), 1)[0]); }
      if (n < crowdCap(s)) {
        const g = s.queue[0], door = GATES[s.doors[g.length % s.doors.length]]; bring(s, LETTER[g[0]], door[0] + (rand(s) - 0.5) * 50, door[1] + (rand(s) - 0.5) * 50); s.gate = 0.16;
        if (g.length > 1) s.queue[0] = g.slice(1); else { s.queue.shift(); s.doors = []; s.gate = (8 - s.wave * 0.25) * PACE[s.hard]; }
      } else s.gate = 0.3;
    }
  } else if (!n) {
    if (s.wave >= WAVES.length) return { team: true };
    s.rest = 14; s.zones = s.zones.filter((z) => z.o !== -1); s.crystal.hp = Math.min(s.crystal.max, s.crystal.hp + 240 + (5 - s.f.length) * 40);
    s.f.forEach((p) => { if (p.dead > 0) { p.dead = 0.01; p.saved = true; } else p.hp = Math.min(p.max, p.hp + p.max * 0.5); const pool = UPGRADES.map((_, i) => i); p.offer = [0, 1, 2].map(() => pool.splice(Math.floor(rand(s) * pool.length), 1)[0]); });
    s.ev.push({ t: 'cleared', n: s.wave });
  }
  return null;
}
function choose(s, p, i, n) {
  p.offer = []; p.up[n]++; s.ev.push({ t: 'upgrade', i, n, x: p.x, y: p.y });
  if (n === 1) { p.max += 30; p.hp += 30; } if (n === 6) s.crystal.hp = Math.min(s.crystal.max, s.crystal.hp + s.crystal.max * 0.3);
}
// Puts one monster in the arena.
function bring(s, k, x, y, more) {
  const w = s.wave, n = s.f.length, q = { x, y }; collide(q, 16);
  spawn(s, k, q.x, q.y, k === 'dragon' ? 0.12 + 0.07 * n : MINI[k] ? TEAM[n - 1] * 0.92 * (0.76 + w * 0.08) : 1 + (w - 1) * 0.06);
  const m = s.minions.at(-1); if (MINI[k]) { m.tough = 1e9; m.cd = 2.2; } if (k === 'bat' || k === 'lich') m.free = 1; if (k === 'mole') m.dig = m.free = 1; Object.assign(m, more);
  if (MINI[k] || k === 'dragon') s.ev.push({ t: 'mini', k, x: q.x, y: q.y });
  return m;
}

// ---------- moving and hitting ----------
export const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const gem = (s) => ({ e: s.crystal, x: s.crystal.x, y: s.crystal.y, r: 95, p: 0, key: 'c' });
function go(m, a, v) { if (m.slow > 0) v *= MINI[m.k] ? 0.7 : 0.5; m.x += Math.cos(a) * v * DT; m.y += Math.sin(a) * v * DT; }
export function toward(m, t, v = KINDS[m.k][1]) { m.a = angle(m, m.free ? t : walk(m, t)); go(m, m.a, v); }
// Walk up and hit. Returns true on the tick it lands.
export function fight(s, m, t, v) {
  if (near(m, t) >= reachOf(m, t) || !(m.free || t.key === 'c' || clear(m, t))) { toward(m, t, v); return false; }
  m.a = angle(m, t); if (m.cd > 0) return false;
  m.cd = KINDS[m.k][4]; m.sw = 0.25; damage(s, t.e, KINDS[m.k][3], -1, 'minion'); push(t.e, m.a, 90); return true;
}
// Nothing in the way. The crystal stands on a block, so for it only the way up to that counts.
const open = (m, t) => { if (m.free) return true; if (t.key !== 'c') return clear(m, t); const u = Math.max(0, 1 - 100 / near(m, t)); return clear(m, { x: m.x + (t.x - m.x) * u, y: m.y + (t.y - m.y) * u }); };
// Keep between two distances. Returns true when it can attack from here.
function hold(m, t, min, max, lob) {
  if (m.t < 9950) { min = 0; max = 150; lob = false; } // out here too long: come closer, so no wave drags on
  const d = near(m, t); if (d > max || !(lob || open(m, t))) { toward(m, t); return false; }
  m.a = angle(m, t); if (d < min && t.p) go(m, m.a + Math.PI, KINDS[m.k][1] * 0.8); return true;
}
export function rest(m) { if (!(m.busy > 0)) return false; m.busy -= DT; m.dizzy = Math.max(0, (m.dizzy || 0) - DT); m.hop = Math.max(0, (m.hop || 0) - DT); return true; }
// A charge. It ends at a wall or the crystal, and running into a wall leaves them dizzy.
export function charge(s, m, dmg, body, dizzy) {
  if (!(m.dash > 0)) return false;
  m.dash -= DT; m.x += m.dx * DT; m.y += m.dy * DT;
  for (const o of foes(s, -1)) if (near(o, m) < body + (o.key === 'c' ? 62 : 14) && !m.hits.includes(o.key)) { m.hits.push(o.key); damage(s, o.e, dmg, -1, MINI[m.k] ? m.k : 'minion'); push(o.e, angle(m, o), 620); if (o.key === 'c') m.dash = 0; }
  if (collide(m, 16)) { m.dash = 0; m.busy = m.dizzy = dizzy; m.cd = dizzy + 1.2; s.ev.push({ t: 'stomp', x: m.x, y: m.y }); }
  return true;
}

// ---------- marks on the floor ----------
// n is what happens when it lands, sh its shape. w: half width of a lane, half angle of a cone, or the safe middle of a donut. c: how hard it hits the crystal.
export const mark = (s, m, n, sh, x, y, r, t, dmg, more) => s.zones.push({ id: s.id++, k: 'mark', n, sh, x, y, r, a: 0, w: 0, t, T: t, o: -1, m: m.id, by: MINI[m.k] ? m.k : 'minion', dmg, ...more });
const pool = (s, x, y, r) => s.zones.push({ id: s.id++, k: 'venom', x, y, r, t: 5, o: -1, n: 0 });
export function inMark(z, p, pad = 22) {
  const d = near(z, p), a = angle(z, p) - (z.a || 0);
  if (z.sh === 'cone') return d < z.r + pad && (d < pad || Math.abs(turn(a)) < z.w + 0.05);
  if (z.sh === 'lane') return Math.cos(a) * d > -30 && Math.cos(a) * d < z.r + pad && Math.abs(Math.sin(a) * d) < z.w + pad;
  return d < z.r + pad && (z.sh !== 'donut' || d > z.w - pad * 0.3);
}
// Runs a mark or a poison pool for one tick. Returns false once it is gone.
export function ground(s, z) {
  if (z.k === 'venom') {
    if ((z.n -= DT) <= 0) { z.n = 0.25; for (const o of foes(s, -1)) if (o.p && near(o, z) < z.r + 8) { damage(s, o.e, 2.6, -1, 'venom'); afflict(o.e, 0, 0.35); } }
    return z.t > 0;
  }
  const m = s.minions.find((q) => q.id === z.m); if (!m && ['dash', 'rise', 'leap'].includes(z.n)) return false;
  if (z.t > 0) return true;
  if (z.n === 'dash') { m.dash = z.r / z.v; m.dx = Math.cos(z.a) * z.v; m.dy = Math.sin(z.a) * z.v; m.hits = []; return false; }
  if (z.n === 'leap') { m.x = z.x; m.y = z.y; m.hop = 0; } if (z.n === 'rise') { m.dig = m.free = 0; m.up = 4.5; m.cd = 0.5; m.x = z.x; m.y = z.y; collide(m, 14); }
  if (z.n === 'venom') { pool(s, z.x, z.y, z.r); s.ev.push({ t: 'splat', x: z.x, y: z.y }); } else if (z.n === 'spit') { s.ev.push({ t: 'boom', x: z.x, y: z.y, r: z.r, k: 'fire' }); s.zones.push({ id: s.id++, k: 'fire', x: z.x, y: z.y, r: z.r * 0.7, t: 2.2, o: -1, n: 0 }); } else if (z.n === 'chill') s.ev.push({ t: 'nova', x: z.x, y: z.y, r: z.r }); else if (z.n === 'blast') s.ev.push({ t: 'boom', x: z.x, y: z.y, r: z.r, k: 'rocket' });
  else if (z.sh === 'lane' || z.sh === 'cone') s.ev.push({ t: 'lash', n: z.n, x: z.x, y: z.y, a: z.a, r: z.r }); else s.ev.push(z.r > 90 ? { t: 'quake', x: z.x, y: z.y, r: z.r } : { t: 'spike', x: z.x, y: z.y });
  for (const o of foes(s, -1)) if (inMark(z, o, o.r * 0.7)) {
    damage(s, o.e, z.dmg * (o.key === 'c' ? z.c ?? 0.4 : 1), -1, z.by); push(o.e, angle(z, o), z.push ?? (z.n === 'venom' || z.n === 'web' ? 0 : 300));
    if (o.p && z.n === 'chill') afflict(o.e, 1, 2.2); if (o.p && z.n === 'web') afflict(o.e, 0.5, 2.5); if (o.p && z.n === 'stomp') afflict(o.e, 0.35, 0);
  }
  return false;
}
// The share of a hit that gets past a shield bearer. From the front it is very little. The bone knight drops his guard while he swings.
export function shielded(s, m, from) {
  if (m.stun > 0 || m.busy > 0 || Math.abs(turn(angle(m, from) - m.a)) > 1.15) return 1;
  s.ev.push({ t: 'block', x: m.x + Math.cos(m.a) * 20, y: m.y + Math.sin(m.a) * 20 }); return m.k === 'knight' ? 0.4 : 0.2;
}

// ---------- minds ----------
const MIND = {
  goblin(s, m) { fight(s, m, pick(s, m, 330)); },
  wolf(s, m) { const t = pick(s, m, 1500); fight(s, m, t, near(m, t) < 200 ? 250 : 186); },
  imp(s, m) { fight(s, m, gem(s)); },
  bone(s, m) { if (!s.minions.some((q) => q.id === m.by)) m.hp = 0; else fight(s, m, pick(s, m, 420)); }, // falls apart with whoever raised it
  spider(s, m) { fight(s, m, pick(s, m, 600)); },
  slime(s, m) { fight(s, m, pick(s, m, 260), KINDS[m.k][1] * Math.max(0, Math.sin(s.tick * 0.12 + m.id)) * 2.2); },
  guard(s, m) { // turns slowly, so people can get around the shield
    const t = pick(s, m, 280), d = near(m, t), close = d < reachOf(m, t), a = angle(m, close ? t : walk(m, t)), off = turn(a - m.a); m.a = turn(m.a + Math.max(-1.9 * DT, Math.min(1.9 * DT, off)));
    if (!close) go(m, a, KINDS.guard[1]); else if (m.cd <= 0 && Math.abs(off) < 0.8) { m.cd = KINDS.guard[4]; m.sw = 0.25; damage(s, t.e, KINDS.guard[3], -1, 'minion'); push(t.e, a, 420); }
  },
  bat(s, m) { // bites, then flits away
    if (m.busy > 0) { m.busy -= DT; go(m, m.a, 190); } else if (fight(s, m, pick(s, m, 380))) { m.busy = 0.9; m.a += Math.PI + Math.sin(m.id + s.tick); }
    go(m, m.a + 1.57, Math.sin(s.tick * 0.09 + m.id) * 70);
  },
  boar(s, m) {
    if (charge(s, m, 17, 26, 1.6) || rest(m)) return; const t = pick(s, m, 460), d = near(m, t);
    if (d < 380 && m.cd <= 0 && open(m, t)) { m.a = angle(m, t); m.cd = 4; m.busy = 0.72; mark(s, m, 'dash', 'lane', m.x, m.y, 420, 0.7, 0, { a: m.a, w: 30, v: 720 }); } else fight(s, m, t);
  },
  mole(s, m) {
    const t = pick(s, m, 700);
    if (!m.dig) { fight(s, m, t); if ((m.up -= DT) <= 0) { m.dig = m.free = 1; s.ev.push({ t: 'spike', x: m.x, y: m.y }); } return; }
    if (m.busy > 0) { m.busy -= DT; return; }
    if (near(m, t) < (t.key === 'c' ? 130 : 30)) { m.busy = 0.75; mark(s, m, 'rise', 'ring', m.x, m.y, 66, 0.65, 15); } else toward(m, t);
  },
  lobber(s, m) { const t = pick(s, m, 480); if (hold(m, t, 200, 450, true) && m.cd <= 0) { m.cd = 3.4; m.sw = 0.4; mark(s, m, 'blast', 'ring', t.x + (t.e.vx || 0) * 0.5, t.y + (t.e.vy || 0) * 0.5, 80, 1.15, 19, { fx: m.x, fy: m.y, c: 0.6 }); } },
  toad(s, m) { const t = pick(s, m, 400); if (hold(m, t, 110, 330) && m.cd <= 0) { m.cd = 3.8; m.sw = 0.4; mark(s, m, 'venom', 'ring', t.x, t.y, 72, 0.85, 9, { fx: m.x, fy: m.y, c: 1.3 }); } },
  wisp(s, m) {
    const t = pick(s, m, 420), ok = hold(m, t, 170, 330); if (!ok || m.cd > 0) return; m.sw = 0.35;
    if (t.p && m.n++ % 3 === 0) { m.cd = 2.2; mark(s, m, 'chill', 'ring', t.x, t.y, 100, 0.95, 10); } else { m.cd = 1.7; shoot(s, m, -1, 'ice', m.a, 380, 1.3, 7, 8, { slow: 1.1 }); }
  },
  shaman(s, m) {
    const t = pick(s, m, 420);
    if ((m.busy -= DT) <= 0) { const o = s.minions.filter((q) => q !== m && q.o === -1 && q.hp > 0 && q.hp < q.max && !q.dig && near(q, m) < 330).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (o) { o.hp += Math.min(o.max - o.hp, 40, 10 + o.max * 0.2); m.busy = 2.6; m.sw = 0.4; s.ev.push({ t: 'mend', x: o.x, y: o.y, tx: m.x, ty: m.y }); } }
    if (hold(m, t, 190, 330) && m.cd <= 0) { m.cd = 2.1; m.sw = 0.3; shoot(s, m, -1, 'soul', m.a, 260, 2, 8, 8); }
  },
  caller(s, m) {
    const t = pick(s, m, 480); if (!hold(m, t, 260, 420) || m.cd > 0) return;
    m.cd = 5.5; m.sw = 0.6; raise(s, m, 3, 6);
  },
  egg(s, m) { if ((m.busy -= DT) > 0) return; m.hp = 0; for (const x of [-16, 16]) bring(s, 'spider', m.x + x, m.y); },

  bull(s, m) { // charges again and again once he is hurt, and stamps when people crowd him
    if (charge(s, m, 28, 48, 1.9) || rest(m)) return; const t = pick(s, m, 800), d = near(m, t), wild = m.hp < m.max * 0.5;
    if (d > 105) toward(m, t); else m.a = angle(m, t);
    if (m.cd > 0) return; const n = m.n++ % 3; m.sw = 0.8;
    if (d < 170 && n === 0) { m.busy = 0.95; m.cd = 1.9 * PACE[s.hard]; mark(s, m, 'stomp', 'ring', m.x, m.y, 165, 0.85, 26); mark(s, m, 'stomp', 'donut', m.x, m.y, 310, 1.45, 20, { w: 165 }); }
    else if (!open(m, t)) m.cd = 0.3; // no straight run at them from here
    else { m.a = angle(m, t); m.busy = wild ? 0.65 : 0.85; m.cd = wild && n !== 2 ? 0.75 : 2.4 * PACE[s.hard]; mark(s, m, 'dash', 'lane', m.x, m.y, 640, wild ? 0.6 : 0.8, 0, { a: m.a, w: 52, v: 980 }); s.ev.push({ t: 'roar', x: m.x, y: m.y }); }
  },
  queen(s, m) { // poison in a fan, eggs that hatch unless you break them, webs, and a pounce
    if (rest(m)) return; const t = pick(s, m, 800), d = near(m, t); if (d > 210) toward(m, t); else m.a = angle(m, t);
    if (m.cd > 0 || d > 520) return; const n = m.n++ % 4, wild = m.hp < m.max * 0.5; m.sw = 0.7; m.busy = 0.8; m.cd = (wild ? 1.5 : 2.2) * PACE[s.hard];
    if (n === 0) for (let i = -2; i < 3; i++) for (const r of wild ? [170, 310] : [Math.min(300, d)]) mark(s, m, 'venom', 'ring', m.x + Math.cos(m.a + i * 0.42) * r, m.y + Math.sin(m.a + i * 0.42) * r, 64, 0.85 + Math.abs(i) * 0.1, 16, { fx: m.x, fy: m.y });
    else if (n === 1) for (let i = 0; i < 2 + Math.ceil(s.f.length / 2); i++) { if (alive(s) < crowdCap(s) + 6) bring(s, 'egg', m.x + Math.cos(i * 1.7 + m.a) * 85, m.y + Math.sin(i * 1.7 + m.a) * 85, { busy: 4.5 }); }
    else if (n === 2) mark(s, m, 'web', 'cone', m.x, m.y, 340, 0.85, 14, { a: m.a, w: 0.55 });
    else leap(s, m, t, 145, 28);
  },
  frost(s, m) { // slow and huge. Cold breath, a row of ice spikes, hail on everyone, and a blast with one safe place
    if (rest(m)) return; const t = pick(s, m, 800), d = near(m, t); if (d > 150) toward(m, t); else m.a = angle(m, t);
    if (m.cd > 0 || d > 560) return; const n = m.n++ % 4, wild = m.hp < m.max * 0.5; m.sw = 0.9; m.busy = 1; m.cd = (wild ? 1.6 : 2.4) * PACE[s.hard];
    if (d < 200 && n !== 3) { mark(s, m, 'chill', 'ring', m.x, m.y, 185, 1, 24); if (wild) mark(s, m, 'chill', 'donut', m.x, m.y, 360, 1.7, 22, { w: 185 }); }
    else if (n === 0) mark(s, m, 'chill', 'cone', m.x, m.y, 400, 1, 24, { a: m.a, w: 0.5 });
    else if (n === 1) for (const o of wild ? [-0.4, 0, 0.4] : [0]) for (let i = 1; i < 8; i++) mark(s, m, 'spike', 'ring', m.x + Math.cos(m.a + o) * i * 72, m.y + Math.sin(m.a + o) * i * 72, 46, 0.6 + i * 0.11, 24);
    else s.f.forEach((p) => { if (p.dead <= 0) for (let i = 0; i < (wild ? 3 : 2); i++) mark(s, m, 'chill', 'ring', p.x + p.vx * i * 0.5, p.y + p.vy * i * 0.5, 78, 1 + i * 0.35, 19); });
  },
  siege(s, m) { // pays nobody any attention: he is here for the crystal
    if (rest(m)) return; const t = gem(s), d = near(m, t); if (d > 165) toward(m, t); else m.a = angle(m, t);
    if (m.cd > 0) return; m.sw = 0.9;
    if (d <= 185) { m.busy = 1.3; m.cd = 2.6 * PACE[s.hard]; mark(s, m, 'stomp', 'ring', m.x + Math.cos(m.a) * 70, m.y + Math.sin(m.a) * 70, 165, 1.25, 30, { c: 1.3 }); }
    else { m.cd = 2.6 * PACE[s.hard]; for (const p of s.f) if (p.dead <= 0 && near(p, m) < 750 && (m.n++ + p.cls) % 2 === 0) mark(s, m, 'blast', 'ring', p.x + p.vx * 0.6, p.y + p.vy * 0.6, 105, 1.25, 27, { fx: m.x, fy: m.y }); if (s.f.some((p) => p.dead <= 0 && near(p, m) < 130)) { m.busy = 0.9; mark(s, m, 'stomp', 'ring', m.x, m.y, 150, 0.85, 26); } }
  },
  lich(s, m, rand) { // floats through walls, vanishes, raises the dead, and burns a star into the floor
    if (rest(m)) return; const t = pick(s, m, 900); hold(m, t, 220, 400); if (m.cd > 0) return;
    const n = m.n++ % 5, wild = m.hp < m.max * 0.5; m.sw = 0.8; m.busy = 0.9; m.cd = (wild ? 1.4 : 2.1) * PACE[s.hard];
    if (n === 0) raise(s, m, 3 + s.f.length, 5 + s.f.length);
    else if (n === 1) for (const p of s.f) { if (p.dead <= 0) for (let i = 0; i < (wild ? 4 : 3); i++) mark(s, m, 'grave', 'ring', p.x + p.vx * i * 0.4, p.y + p.vy * i * 0.4, 70, 0.8 + i * 0.35, 20); }
    else if (n === 2 || n === 4) { const k = wild ? 8 : 6, a = rand(s) * 6.28; m.busy = 1.2; for (let i = 0; i < k; i++) mark(s, m, 'curse', 'lane', m.x, m.y, 620, 1.05, 27, { a: turn(a + i * 6.283 / k), w: 30 }); }
    else { const a = rand(s) * 6.28; s.ev.push({ t: 'blink', x: m.x, y: m.y }); m.x = Math.max(70, Math.min(W - 70, t.x + Math.cos(a) * 280)); m.y = Math.max(70, Math.min(H - 70, t.y + Math.sin(a) * 280)); s.ev.push({ t: 'blink', x: m.x, y: m.y }); m.cd = 0.5; for (let i = 0; i < 12; i++) shoot(s, m, -1, 'soul', i * 0.5236, 230, 1.9, 9, 8); }
  },
};
MIND.slimelet = MIND.slime;
function raise(s, m, n, most) { const have = s.minions.filter((q) => q.by === m.id).length; for (let i = 0; i < Math.min(n, most - have, crowdCap(s) + 6 - alive(s)); i++) { const q = bring(s, 'bone', m.x + Math.cos(i * 1.3 + m.a) * 60, m.y + Math.sin(i * 1.3 + m.a) * 60, { by: m.id }); s.ev.push({ t: 'raise', x: q.x, y: q.y }); } }
export function leap(s, m, t, r, dmg) { const q = { x: t.x, y: t.y }; collide(q, 30); m.hop = 1; m.busy = 1.2; mark(s, m, 'leap', 'ring', q.x, q.y, r, 1, dmg); }

// One monster's turn. Returns true if it is one of ours, so the ordinary walk-and-hit should not run.
export function horde(s, m, rand) {
  const f = MIND[m.k]; if (!f) return false;
  const big = MINI[m.k]; f(s, m, rand);
  if (m.hop > 0 || m.dig) return true;
  for (const o of s.minions) if (o !== m && !o.dig) { const d = near(o, m) || 1, w = (big ? 40 : 26) - d; if (w > 0 && !(big && !MINI[o.k])) { m.x += (m.x - o.x) / d * w * 0.2; m.y += (m.y - o.y) / d * w * 0.2; } } // not all on one spot
  if (m.free) { m.x = Math.max(20, Math.min(W - 20, m.x + m.kx * DT)); m.y = Math.max(20, Math.min(H - 20, m.y + m.ky * DT)); }
  return true;
}
