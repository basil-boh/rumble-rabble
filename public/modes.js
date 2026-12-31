// Game modes: setup, objectives, monsters and how each mode ends. Runs inside the shared simulation.
import { W, H, clear, walk, collide } from './map.js';
import { DT, foes, visible, damage, push, boom, burst, zone, shoot, afflict } from './sim.js';
import { begin, quest, shaman, king, idle, GATE } from './saga.js';
import { muster, waves, horde, inMark } from './horde.js';
import { feral } from './feral.js';
import { morrakh } from './dragon.js';
import { lair, raid, fallen, after, inRaid } from './raid.js';

// short: the one line phones get at the start of a match. goal: the score that ends a match early; Free for all always plays to the end.
export const MODES = {
  ffa: { name: 'Free for all', text: 'Everyone for themselves. Most kills when the time runs out wins.', short: 'Most kills when time runs out wins', time: 240 },
  crystal: { name: 'Defend the Crystal', coop: true, text: 'Team up. Hold off 10 big waves, five mini-bosses and a dragon. Get out of the shapes on the floor, choose an upgrade after each wave, and stand next to fallen friends to revive them.', short: 'Keep the crystal safe', time: 9999 },
  hill: { name: 'King of the Hill', text: 'Hold the glowing circle alone to score. It moves every 30 seconds. First to 35 points wins.', short: 'Hold the glowing circle alone', goal: 35, time: 240 },
  souls: { name: 'Soul Harvest', text: 'Collect souls and carry them to the altar. Die and you drop them all. First to 20 wins.', short: 'Carry souls to the altar', goal: 20, time: 240 },
  boss: { name: 'Boss Raid', coop: true, text: 'Slay a dragon that grows fiercer in three phases. Get out of the shapes on the ground, keep moving, and hide behind a wall when the whole arena burns. Stand next to fallen friends to revive them.', short: 'Slay the dragon together', time: 360 },
  giant: { name: 'One Against All', text: 'One player is a giant. Land the final blow to become the next giant. Killing the giant is worth 3, kills as the giant 1. First to 12 wins.', short: 'Bring down the giant', goal: 12, time: 240 },
};
// Story mode has its own page, so it is kept out of the lists that lobbies, matchmaking and the leaderboard make from MODES.
Object.defineProperty(MODES, 'story', { enumerable: false, value: { name: 'Story', coop: true, text: 'Beat enough monsters to open the gate. Those with red names attack anyone who comes close, the others only fight back.', time: 9999 } });
export const coop = (s) => !!MODES[s.mode].coop;
export const UPGRADES = [
  ['Power', '15% more damage'], ['Vitality', '30 more health'], ['Haste', 'Abilities recharge 12% faster'], ['Swift feet', 'Move 8% faster'],
  ['Life steal', 'Heal for 6% of your damage'], ['Second wind', 'Regain 2 health a second'], ['Repair', 'Restore 30% of the crystal'],
];
export const PICKS = [1024, 2048, 4096]; // input bits for choosing an upgrade
const SPOTS = [[390, 600], [1060, 980], [740, 220], [1410, 600], [900, 440]];
// Monster strength for Beginner, Easy, Normal, Hard.
const HP = [0.6, 0.8, 1.05, 1.35], DMG = [0.5, 0.75, 1, 1.3];
export const KINDS = { // health, speed, reach, damage, seconds between attacks, body radius
  skel: [30, 178, 42, 7.5, 0.85, 15], giant: [260, 150, 78, 27, 1.1, 34], turret: [60, 0, 350, 3.3, 0.3, 16], mega: [220, 0, 450, 21, 0.85, 30], decoy: [42, 95, 0, 0, 1, 18],
  goblin: [34, 118, 44, 8, 1, 16], archer: [26, 105, 380, 9, 1.9, 15], sapper: [22, 150, 46, 26, 1, 15], ogre: [200, 82, 74, 24, 1.6, 32], dragon: [6000, 130, 0, 0, 0, 62],
  wolf: [27, 186, 42, 7, 0.95, 15], shaman: [44, 88, 330, 8, 2.1, 15], king: [2100, 118, 0, 0, 0, 44], morrakh: [2700, 0, 0, 0, 0, 150], // only in story mode
  scarab: [46, 96, 56, 9, 1.2, 22], jackal: [46, 122, 60, 10, 1.1, 17], yeti: [165, 86, 0, 0, 0, 32], shard: [48, 138, 0, 0, 0, 21], knight: [54, 94, 0, 0, 0, 17], ghost: [40, 92, 0, 9, 0, 16], myco: [66, 72, 0, 0, 0, 22], magma: [150, 62, 0, 0, 0, 32], warden: [135, 128, 76, 13, 1.4, 28], // the far lands, also story only. How they behave is in feral.js
  whelp: [38, 185, 44, 9, 1, 16], // only in Boss Raid
  // Only in Defend the Crystal. How they behave is in horde.js.
  guard: [72, 86, 46, 11, 1.3, 19], slime: [78, 62, 44, 10, 1, 21], slimelet: [18, 105, 36, 4, 0.9, 11], bat: [20, 178, 34, 6, 0.6, 13], boar: [58, 104, 46, 9, 1.1, 20], mole: [40, 128, 44, 10, 0.9, 16], lobber: [48, 80, 0, 0, 0, 17], imp: [22, 205, 40, 6, 0.75, 13],
  caller: [70, 74, 0, 0, 0, 16], bone: [15, 150, 40, 5, 0.9, 13], toad: [60, 84, 0, 0, 0, 19], wisp: [42, 96, 0, 0, 0, 15], egg: [26, 0, 0, 0, 0, 15], spider: [16, 178, 38, 5, 0.8, 13],
  bull: [1500, 128, 0, 0, 0, 40], queen: [1500, 108, 0, 0, 0, 44], frost: [1900, 76, 0, 0, 0, 46], siege: [1750, 60, 0, 0, 0, 46], lich: [1500, 92, 0, 0, 0, 30],
};
export const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const spotAt = (n) => ({ x: SPOTS[n % SPOTS.length][0], y: SPOTS[n % SPOTS.length][1] });

// Which side something fights for. Different sides can hurt each other. Monsters belong to owner -1.
export const side = (s, o) => (coop(s) ? (o === -1 ? 1 : 0) : s.mode === 'giant' ? (o === s.big ? 1 : 0) : o);

export function setup(s, rand) {
  if (s.mode === 'story') { begin(s, rand); return; }
  s.t = 3; s.mdmg = DMG[s.hard]; s.mhp = HP[s.hard];
  if (s.mode === 'crystal') { s.crystal = { k: 'crystal', o: -5, x: W / 2, y: H / 2, hp: 1200, max: 1200, kx: 0, ky: 0, tough: 9, slow: 0, stun: 0, hurt: 9 }; muster(s); s.f.forEach((p, i) => { const a = 1.57 + i / s.f.length * 6.283; p.x = W / 2 + Math.cos(a) * 165; p.y = H / 2 + Math.sin(a) * 165; collide(p, 22); }); }
  if (s.mode === 'hill') s.hill = { ...spotAt(0), r: 130, t: 30, n: 0, by: -1 };
  if (s.mode === 'souls') { s.altar = { ...spotAt(4), r: 85, t: 45, n: 4 }; s.orbs = []; s.orbT = 2; }
  if (s.mode === 'boss') lair(s);
  if (s.mode === 'giant') crown(s, Math.floor(rand(s) * s.f.length));
}
export function spawn(s, k, x, y, scale = 1) {
  const hp = Math.round(KINDS[k][0] * scale * s.mhp);
  s.minions.push({ id: s.id++, o: -1, k, x, y, hp, max: hp, t: 9999, cd: 1, a: 0, sw: 0, kx: 0, ky: 0, slow: 0, stun: 0, tough: ['dragon', 'king', 'morrakh'].includes(k) ? 1e9 : 0, burn: 0, burnBy: -1, n: 0, busy: 0, dash: 0, dx: 0, dy: 0, hits: [] });
}
function crown(s, i) {
  s.big = i; const p = s.f[i];
  Object.assign(p, { big: true, max: 150 + 115 * (s.f.length - 1), dead: 0, burn: 0, stun: 0, slow: 0, inv: 1.2 }); p.hp = p.max;
  s.minions = s.minions.filter((m) => m.o !== i); s.ev.push({ t: 'giant', i, x: p.x, y: p.y });
}

// Called when a player dies. `f` is the killer, if there was one.
export function onDeath(s, e, f, rand) {
  if (s.mode === 'ffa' && f) f.score++;
  if (s.mode === 'boss') fallen(s, e);
  if (s.mode === 'souls') {
    for (let n = 0; n <= e.souls; n++) { const q = { x: e.x + (rand(s) - 0.5) * (30 + e.souls * 14), y: e.y + (rand(s) - 0.5) * (30 + e.souls * 14) }; collide(q, 14); s.orbs.push({ id: s.id++, x: q.x, y: q.y, t: 25 }); }
    e.souls = 0;
  }
  if (s.mode === 'giant') {
    if (e.big) { e.big = false; e.max = e.base; const next = f ? s.f.indexOf(f) : (s.big + 1) % s.f.length; if (f) f.score += 3; crown(s, next); }
    else if (f?.big) { f.score++; f.hp = Math.min(f.max, f.hp + 25); }
  }
}

// Runs every tick of a fight. Returns how the match ended, or null.
export function rules(s, rand) {
  const m = MODES[s.mode];
  if (s.mode === 'hill') {
    const h = s.hill; if ((h.t -= DT) <= 0) { h.n++; Object.assign(h, spotAt(h.n), { t: 30 }); s.ev.push({ t: 'moved' }); }
    const on = s.f.map((p, i) => i).filter((i) => s.f[i].dead <= 0 && near(s.f[i], h) < h.r);
    h.by = on.length === 1 ? on[0] : on.length ? -2 : -1; // -2 means contested
    if (h.by >= 0) s.f[h.by].hold += DT, s.f[h.by].score = Math.floor(s.f[h.by].hold);
  }
  if (s.mode === 'souls') {
    const a = s.altar; if ((a.t -= DT) <= 0) { a.n += 2; Object.assign(a, spotAt(a.n), { t: 45 }); s.ev.push({ t: 'moved' }); }
    if ((s.orbT -= DT) <= 0) { s.orbT = 3; if (s.orbs.length < 14) { const q = { x: 60 + rand(s) * (W - 120), y: 60 + rand(s) * (H - 120) }; collide(q, 20); s.orbs.push({ id: s.id++, x: q.x, y: q.y, t: 40 }); } }
    s.orbs = s.orbs.filter((o) => { const i = s.f.findIndex((p) => p.dead <= 0 && near(p, o) < 40); if (i >= 0) { s.f[i].souls++; s.ev.push({ t: 'orb', i, x: o.x, y: o.y }); return false; } return (o.t -= DT) > 0; });
    s.f.forEach((p, i) => { if (p.dead <= 0 && p.souls > 0 && near(p, a) < a.r && (p.hold -= DT) <= 0) { p.hold = 0.4; p.souls--; p.score++; s.ev.push({ t: 'bank', i, x: p.x, y: p.y }); } });
  }
  if (s.mode === 'story') return quest(s, rand);
  if (coop(s)) {
    if (s.f.every((p) => p.dead > 0) && !(s.crystal && s.f.length === 1)) return { team: false }; // alone with the crystal you get up again, but nobody guards it meanwhile
    if (s.mode === 'boss') { after(s); if (!s.minions.some((q) => q.k === 'dragon')) return { team: true }; if (s.t <= 0) return { team: false }; }
    if (s.mode === 'crystal') { s.crystal.hurt += DT; if (s.crystal.hp <= 0) { s.crystal.hp = 0; return { team: false }; } return waves(s, rand); }
    return null;
  }
  return s.t <= 0 || s.f.some((p) => p.score >= m.goal) ? { solo: true } : null;
}

// One monster's turn. Returns false if the ordinary walk-and-hit behaviour should run instead.
export function monster(s, m, rand) {
  if (s.crystal && horde(s, m, rand)) return true;
  if (m.home && idle(s, m)) return true;
  if (feral(s, m)) return true;
  if (m.k === 'morrakh') { morrakh(s, m, rand); return true; } if (m.k === 'king') { king(s, m, rand); return true; } if (m.k === 'shaman') return shaman(s, m);
  if (m.k === 'dragon') { if (s.raid) raid(s, m, rand); else dragon(s, m); return true; }
  if (m.k === 'archer') {
    const t = pick(s, m, 420); if (!t) return true; const d = near(m, t), see = t.key === 'c' ? d < 420 : clear(m, t);
    if (d < 370 && see) { m.a = Math.atan2(t.y - m.y, t.x - m.x); if (m.cd <= 0) { m.cd = KINDS.archer[4]; m.sw = 0.25; shoot(s, m, -1, 'bolt', m.a, 330, 1.6, KINDS.archer[3], 8); } return true; }
  }
  if (m.k === 'sapper') {
    const t = pick(s, m, 90);
    if (t && near(m, t) < KINDS.sapper[2] + t.r) { if (s.guess) return true; m.hp = 0; boom(s, m.x, m.y, 95, t.key === 'c' ? 45 : 26, -1, 'rocket', 420); return true; }
  }
  return false;
}
// Story monsters who are not in a fight. Skeletons and turrets leave them alone, so only their owner starts one.
export const asleep = (o) => !!o.e.home && !o.e.foe.length;
// Monsters head for the crystal but turn on players who come close.
export function pick(s, m, range) {
  let best = null, bd = Infinity;
  for (const o of visible(s, m.o)) { if (m.home && !m.foe.includes(o.p ? o.j : o.e.o)) continue; if (m.o >= 0 && asleep(o)) continue; if (o.key !== 'c' && o.p && o.e.inv > 0) continue; const d = near(o, m) + (o.p || o.key === 'c' ? 0 : o.e.k === 'decoy' ? -200 : 90); if (o.key !== 'c' && s.crystal && d > range) continue; if (d < bd - (o.key === 'c' && bd < range ? 1e4 : 0)) { bd = d; best = o; } }
  return best;
}
export const reachOf = (m, o) => KINDS[m.k][2] + (o.key === 'c' ? 78 : m.k === 'skel' || m.k === 'giant' ? 0 : o.r - 20);

function dragon(s, m) {
  const angry = m.hp < m.max * 0.4, t = pick(s, m, 600);
  if (m.dash > 0) {
    m.dash -= DT; m.x += m.dx * DT; m.y += m.dy * DT;
    for (const o of foes(s, -1)) if (near(o, m) < 78 + (o.key === 'c' ? 60 : 0) && !m.hits.includes(o.key)) { m.hits.push(o.key); damage(s, o.e, 30, -1, 'dragon'); push(o.e, Math.atan2(o.y - m.y, o.x - m.x), 700); }
  } else if (m.busy > 0) m.busy -= DT;
  else if (t) {
    const d = near(m, t); m.a = Math.atan2(t.y - m.y, t.x - m.x);
    if (d > 210) { const go = walk(m, t), dir = Math.atan2(go.y - m.y, go.x - m.x), v = KINDS.dragon[1] * (angry ? 1.35 : 1) * (m.slow > 0 ? 0.6 : 1); m.x += Math.cos(dir) * v * DT; m.y += Math.sin(dir) * v * DT; }
    if (m.cd <= 0 && d < 520) {
      const close = foes(s, -1).filter((o) => o.p && near(o, m) < 175).length, n = m.n++ % 4;
      m.busy = 1; m.cd = (angry ? 2.2 : 3.2) * [1.1, 1, 0.8, 0.62][s.hard]; m.sw = 1;
      if (close >= 2 || (close && n === 3)) zone(s, 'slam', m.x, m.y, 200, 1, -1);
      else if (n === 0) s.zones.push({ id: s.id++, k: 'cone', x: m.x, y: m.y, r: 370, a: m.a, t: 1, o: -1, n: 0 });
      else if (n === 1 || n === 3) s.f.forEach((p) => { if (p.dead <= 0) { zone(s, 'strike', p.x, p.y, 88, 1.1, -1); if (angry) zone(s, 'strike', p.x + p.vx * 0.7, p.y + p.vy * 0.7, 88, 1.5, -1); } });
      else s.zones.push({ id: s.id++, k: 'lane', x: m.x, y: m.y, r: 560, a: m.a, t: 0.95, o: -1, n: m.id });
      s.ev.push({ t: 'roar', x: m.x, y: m.y });
    }
  }
  m.x = Math.max(70, Math.min(W - 70, m.x)); m.y = Math.max(70, Math.min(H - 70, m.y));
  collide(m, 28); // walls stop it, so they are cover from its charge
}
// A dragon attack lands when its warning shape runs out.
export function strikeZone(s, z) {
  if (z.k === 'slam') { s.ev.push({ t: 'boom', x: z.x, y: z.y, r: z.r, k: 'rocket' }); burst(s, z.x, z.y, z.r, -1, (o, a) => { damage(s, o.e, 34, -1, s.story ? 'king' : 'dragon'); push(o.e, a, 650); }); const m = z.n && s.minions.find((q) => q.id === z.n); if (m) { m.x = z.x; m.y = z.y; m.hop = 0; } } // a leap lands here
  if (z.k === 'cone') {
    s.ev.push({ t: 'breath', x: z.x, y: z.y, a: z.a, r: z.r });
    for (const o of foes(s, -1)) if (near(o, z) < z.r + o.r && Math.abs(Math.atan2(Math.sin(Math.atan2(o.y - z.y, o.x - z.x) - z.a), Math.cos(Math.atan2(o.y - z.y, o.x - z.x) - z.a))) < 0.5) { damage(s, o.e, 32, -1, 'dragon'); if (o.p && o.e.inv <= 0) { o.e.burn = 2; o.e.burnBy = -1; } }
    for (let d = 110; d < z.r; d += 85) zone(s, 'fire', z.x + Math.cos(z.a) * d, z.y + Math.sin(z.a) * d, 30 + d * 0.12, 2.2, -1);
  }
  if (z.k === 'lane') { const m = s.minions.find((q) => q.id === z.n); if (m) { m.dash = 0.56; m.dx = Math.cos(z.a) * 1000; m.dy = Math.sin(z.a) * 1000; m.hits = []; } }
}
export const inZone = (z, p) => {
  if (z.k === 'mark') return inMark(z, p, 30);
  if (z.raid) return inRaid(z, p, 20);
  const d = near(z, p), a = Math.atan2(p.y - z.y, p.x - z.x) - z.a;
  if (z.k === 'cone') return d < z.r + 20 && Math.cos(a) > 0.8; if (z.k === 'lane') return Math.cos(a) * d > -40 && Math.abs(Math.sin(a) * d) < 95 && d < z.r + 60; return d < z.r + 25;
};

// Where a bot should be heading for the current mode.
export function objective(s, i) {
  const p = s.f[i];
  if (s.mode === 'hill') return { ...s.hill, r: 95, urgent: true };
  if (s.mode === 'souls') {
    if (p.souls >= 3 || (p.souls && near(p, s.altar) < 350)) return { x: s.altar.x, y: s.altar.y, r: 45, urgent: true };
    const o = s.orbs.reduce((b, q) => (near(q, p) < (b ? near(b, p) : 520) ? q : b), null); return o && { x: o.x, y: o.y, r: 5, urgent: true };
  }
  if (coop(s)) {
    const d = s.f.find((q) => q !== p && q.dead > 1 && near(q, p) < 800); if (d) return { x: d.x, y: d.y, r: 40, urgent: !s.zones.some((z) => z.o === -1 && near(z, d) < 150) };
    if (s.story?.open) return { x: GATE.x, y: GATE.y, r: 40, urgent: true };
    if (s.crystal) return { x: W / 2, y: H / 2 + 110, r: 260, urgent: false };
  }
  return null;
}
