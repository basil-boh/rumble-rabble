// Deterministic arena combat, shared by the server and client prediction. Units: pixels and seconds.
import { MODES, KINDS, coop, side, setup, rules, onDeath, monster, pick, reachOf, strikeZone, asleep } from './modes.js';
import { anger } from './saga.js';
import { land } from './raid.js';
import { ground, shielded } from './horde.js';
import { BULKY } from './feral.js';
import { W, H, HEALS, PORTALS, useMap, tileAt, collide, clear, solid, walk } from './map.js';
export const DT = 1 / 60, R = 20, MAX = 5;
export const UP = 1, DOWN = 2, LEFT = 4, RIGHT = 8, FIRE = 16, Q = 32, E = 64, ULT = 128, SK_W = 256, GO = 512;
export const BITS = [FIRE, Q, SK_W, E, ULT]; // basic attack, then Q W E R
export const E_AIMED = [1, 2, 6, 7, 9, 13, 14, 15, 16, 17];          // classes whose E goes at the cursor rather than where they walk

// size: how big they are, and how easy to hit. power: multiplies all their damage. armor: the share of damage they shrug off.
// skills: basic attack, Q, W, E, R. The number is the cooldown in seconds. A second number is how many uses it holds.
export const CLASSES = [
  { name: 'Gunner', hp: 115, speed: 215, size: 1, power: 1, armor: 0, role: 'Keeps enemies at range with bullets and explosives.', skills: [
    ['Machine gun', 'Hold to spray. Gets less accurate the longer you fire.', 0.1], ['Rocket', 'Big blast that knocks people back.', 4], ['Stun grenade', 'Pops at your cursor and stuns.', 9],
    ['Combat roll', 'Quick roll. Nothing hurts you mid-roll.', 4], ['Airstrike', 'Bombs rain down around your cursor.', 32]] },
  { name: 'Samurai', hp: 130, speed: 236, size: 1, power: 1.02, armor: 0, role: 'Gets in close, cuts people down, gets out.', skills: [
    ['Katana', 'Wide slashes. Every third hits harder.', 0.43], ['Deflect', 'Send shots and spells back at people.', 5], ['Whirlwind', 'Spin and cut everyone around you.', 7],
    ['Dash slash', 'Two dashes that cut through your path. A kill gives one back.', 5, 2], ['Thousand cuts', 'Flash between nearby enemies, untouchable.', 32]] },
  { name: 'Necromancer', hp: 105, speed: 205, size: 0.95, power: 0.95, armor: 0, role: 'Lets the dead do the fighting. Kills raise more of them.', skills: [
    ['Soul bolt', 'Curves toward enemies.', 0.42], ['Raise dead', 'Summon two skeletons, six at most.', 6], ['Grasping hands', 'Hands from the ground slow and hurt.', 8],
    ['Shadow step', 'Teleport toward your cursor.', 6], ['Bone giant', 'Summon a huge skeleton for 14 seconds.', 32]] },
  { name: 'Pyromancer', hp: 128, speed: 220, size: 1, power: 1, armor: 0, role: 'Sets people, and the floor, on fire.', skills: [
    ['Flamethrower', 'Hold to burn everything in front of you.', 0.1], ['Fireball', 'Explodes and leaves burning ground.', 4], ['Flame burst', 'Blast everyone near you away, alight.', 8],
    ['Flame dash', 'Dash, leaving a trail of fire.', 5], ['Meteor', 'Aim with your cursor. Lands after a moment.', 32]] },
  { name: 'Frost Witch', hp: 122, speed: 212, size: 0.95, power: 1.08, armor: 0, role: 'Slows people down, then freezes them solid.', skills: [
    ['Ice shard', 'Each hit slows.', 0.42], ['Ice lance', 'Pierces. Freezes anyone already slowed.', 5], ['Frost nova', 'Freeze everyone close to you.', 10],
    ['Ice slide', 'Slide, leaving slippery ice behind.', 5], ['Blizzard', 'A storm that slows and shreds a huge area.', 32]] },
  { name: 'Ranger', hp: 104, speed: 230, size: 0.92, power: 1.05, armor: 0, role: 'Long shots, sneaky traps and quick feet.', skills: [
    ['Longbow', 'Fast arrows with huge range.', 0.5], ['Volley', 'Seven arrows in a fan.', 5], ['Bear trap', 'Hidden trap that holds whoever steps in it.', 7],
    ['Vault', 'Leap out of trouble.', 4.5], ['Hunter\'s arrow', 'Giant arrow that flies through walls and stuns.', 32]] },
  { name: 'Paladin', hp: 155, speed: 208, size: 1.15, power: 1.06, armor: 0.15, role: 'Hard to kill. Stuns people and shields up.', skills: [
    ['Warhammer', 'Heavy swings that shove people.', 0.55], ['Holy hammer', 'Throw a hammer that stuns.', 6], ['Divine shield', 'Absorbs the next 50 damage.', 9],
    ['Charge', 'Crash into people and stun them.', 6], ['Judgement', 'Light strikes around you and heals you.', 32]] },
  { name: 'Assassin', hp: 100, speed: 256, size: 0.88, power: 0.97, armor: 0, role: 'Vanishes, appears behind you, vanishes again.', skills: [
    ['Daggers', 'Very quick stabs.', 0.27], ['Fan of knives', 'Knives in every direction.', 5], ['Vanish', 'Turn invisible. Your next stab hits harder.', 9],
    ['Shadow strike', 'Appear behind the enemy near your cursor. Two uses.', 8, 2], ['Execute', 'Strike from anywhere near. Double if they are weak.', 32]] },
  { name: 'Engineer', hp: 118, speed: 208, size: 0.95, power: 1, armor: 0.05, role: 'Builds turrets and lets them do the work.', skills: [
    ['Scrap gun', 'Short blast of junk. Brutal up close.', 0.72], ['Turret', 'Shoots anyone near it. Two at most.', 8], ['Magnet bomb', 'Drags everyone together and slows them.', 8],
    ['Rocket boots', 'Blast off, scorching anyone behind you.', 5], ['Mega turret', 'A huge turret that fires rockets.', 32]] },
  { name: 'Shaman', hp: 120, speed: 216, size: 1, power: 0.95, armor: 0.05, role: 'Lightning for enemies, healing for friends.', skills: [
    ['Chain lightning', 'Jumps to two more enemies nearby.', 0.58], ['Healing totem', 'Heals you and teammates who stand near it.', 12], ['Thunderclap', 'Lightning strikes your cursor and stuns.', 9],
    ['Ball lightning', 'Zip through people, shocking them.', 5.5], ['Thunderstorm', 'A storm follows you, striking enemies.', 32]] },
  { name: 'Pirate', hp: 128, speed: 216, size: 1.06, power: 1.05, armor: 0, role: 'Hooks people in, then blows them up.', skills: [
    ['Flintlocks', 'Heavy pistol shots at medium range.', 0.48], ['Grappling hook', 'Yank the first enemy it hits over to you.', 8], ['Powder keg', 'Short fuse. Very big bang.', 8],
    ['Rope swing', 'Swing away. Nothing hurts you mid-swing.', 4.5], ['Broadside', 'Cannonballs pound a line in front of you.', 32]] },
  { name: 'Vampire', hp: 134, speed: 236, size: 1.02, power: 1.12, armor: 0, role: 'Heals from every wound it causes.', skills: [
    ['Claws', 'Quick swipes that heal you.', 0.36], ['Bat swarm', 'Three bats that chase people down.', 5], ['Blood pool', 'Melt into a puddle. Nothing can hurt you.', 11],
    ['Bat flight', 'Burst into bats and fly away unharmed.', 5], ['Crimson feast', 'Drain everyone around you as you move.', 32]] },
  { name: 'Druid', hp: 132, speed: 216, size: 1.08, power: 1.06, armor: 0.08, role: 'Roots, regrowth and a very angry bear.', skills: [
    ['Thorns', 'Sharp thorns at medium range.', 0.42], ['Tangling roots', 'Roots burst up and hold people still.', 8], ['Regrowth', 'Heal yourself and nearby teammates.', 11],
    ['Cat leap', 'Spring out of trouble.', 4.5], ['Bear form', 'Become a tough, mauling bear for 9 seconds.', 32]] },
  { name: 'Time Mage', hp: 117, speed: 218, size: 0.95, power: 1.1, armor: 0, role: 'Slows, stops and rewinds time.', skills: [
    ['Returning cog', 'Cuts through people, then flies back.', 0.55], ['Slow time', 'A bubble that slows people and their shots.', 8], ['Rewind', 'Return to where, and how healthy, you were.', 12],
    ['Skip ahead', 'Teleport toward your cursor.', 6], ['Time stop', 'Everyone near you freezes completely.', 32]] },
  { name: 'Moon Reaper', hp: 136, speed: 238, size: 1, power: 1.08, armor: 0.05, role: 'A giant scythe, and the moon to swing it by.', skills: [
    ['Moon scythe', 'Long, wide cuts. Every third spins all the way round.', 0.5], ['Crescent', 'A flying moon blade that cuts through everyone.', 5], ['Reap', 'Hook everyone in front of you and drag them in.', 8],
    ['Moonstep', 'Cut through people. Nothing hurts you on the way.', 4], ['Eclipse', 'The moon goes dark, and three great scythes fall.', 32]] },
  { name: 'Jester', hp: 114, speed: 240, size: 0.9, power: 1.1, armor: 0, role: 'Tricks, decoys and bouncing bombs.', skills: [
    ['Juggling balls', 'Bounce off walls, around corners.', 0.42], ['Jack-in-the-box', 'Hidden box that pops and stuns.', 7], ['Decoy', 'Vanish and leave a copy that explodes.', 9],
    ['Switcheroo', 'Swap places with the enemy near your cursor.', 7], ['Grand finale', 'Bouncing bombs in every direction.', 32]] },
  { name: 'Valkyrie', hp: 148, speed: 224, size: 1.06, power: 1.08, armor: 0.1, role: 'Long spear, and wings to fly over walls.', skills: [
    ['Spear', 'Long, narrow thrusts.', 0.5], ['Javelin', 'Flies through people and slows them.', 5.5], ['Wing gust', 'Blow people and their shots away.', 8],
    ['Winged leap', 'Fly to your cursor and land hard.', 6], ['Skyfall', 'Soar up and crash down far away.', 32]] },
  { name: 'Golem', hp: 215, speed: 185, size: 1.45, power: 1.16, armor: 0.2, role: 'A crawling boulder. Slow, huge and very hard to move.', skills: [
    ['Stone fists', 'Heavy punches.', 0.62], ['Boulder', 'Rolls through people, shoving them along.', 6], ['Fissure', 'A line of spikes that stuns.', 8],
    ['Rock roll', 'Roll over people in your way.', 6], ['Earthquake', 'Three growing shockwaves.', 32]] },
];
// Abilities you place: held to preview, cast on release. Anything missing here casts on press.
// Indexed by class, then ability (1 = Q, 2 = W, 4 = R). len: how far the middle of a shot gets. w: how wide it hits. r: how big the blast is.
// v: speed, as shots clip past corners in steps. ghost: walls do not stop it. floor: it runs along the ground instead of flying at chest height. body: needs room to stand. test/reticle.js checks them all.
export const PREVIEW = [
  { 1: { k: 'line', len: 890, w: 18, v: 540, r: 100 }, 2: { k: 'spot', far: 380, r: 100 }, 4: { k: 'spot', far: 600, r: 230 } },
  {},
  { 2: { k: 'spot', far: 460, r: 112 } },
  { 1: { k: 'line', len: 626, w: 26, v: 500, r: 85 }, 4: { k: 'spot', far: 560, r: 180 } },
  { 1: { k: 'line', len: 746, w: 24, v: 900 }, 4: { k: 'spot', far: 520, r: 215 } },
  { 1: { k: 'rays', len: 542, w: 16, v: 860, at: [-0.39, -0.26, -0.13, 0, 0.13, 0.26, 0.39] }, 2: { k: 'spot', far: 220, r: 24, body: 20 }, 4: { k: 'line', len: 2126, w: 52, v: 1050, ghost: true } },
  { 1: { k: 'line', len: 602, w: 28, v: 640 } },
  { 4: { k: 'target', far: 520 } },
  { 1: { k: 'spot', far: 200, r: 24, body: 18 }, 2: { k: 'spot', far: 420, r: 150 }, 4: { k: 'spot', far: 200, r: 34, body: 18 } },
  { 1: { k: 'spot', far: 200, r: 130, body: 20 }, 2: { k: 'spot', far: 420, r: 105 } },
  { 1: { k: 'line', len: 548, w: 26, v: 950 }, 2: { k: 'spot', far: 300, r: 135 }, 4: { k: 'line', len: 870, w: 190, ghost: true, floor: true } },
  { 1: { k: 'rays', len: 656, w: 22, v: 450, at: [-0.45, 0, 0.45] } },
  { 1: { k: 'spot', far: 430, r: 85 } },
  { 1: { k: 'spot', far: 420, r: 130 } },
  { 1: { k: 'line', len: 491, w: 56, v: 620 }, 2: { k: 'cone', len: 215, a: 0.85, floor: true }, 4: { k: 'spot', far: 420, r: 190 } },
  { 1: { k: 'spot', far: 220, r: 24, body: 20 } },
  { 1: { k: 'line', len: 698, w: 22, v: 960 }, 2: { k: 'cone', len: 230, a: 0.85, ghost: true, floor: true }, 4: { k: 'spot', far: 650, r: 190, body: 20 } },
  { 1: { k: 'line', len: 598, w: 46, v: 440 }, 2: { k: 'line', len: 411, w: 96, ghost: true, floor: true } },
];
// E for the classes that dash: speed and seconds. DASH_CUTS hurt whoever they pass. The rest teleport, at most BLINK far, or fly.
export const DASH = { 0: [640, 0.3], 1: [1250, 0.2], 3: [900, 0.26], 4: [760, 0.36], 5: [820, 0.3], 6: [880, 0.32], 8: [820, 0.3], 9: [1050, 0.25], 10: [760, 0.34], 11: [880, 0.3], 12: [880, 0.29], 14: [1050, 0.24], 17: [640, 0.42] };
export const DASH_CUTS = [1, 6, 9, 14, 17], BLINK = 270;
const SKILLS = Q | SK_W | E | ULT;
export const noInput = () => ({ b: 0, a: 0, d: 200, g: 0 });
const SPAWNS = [[90, 90], [W - 90, 90], [90, H - 90], [W - 90, H - 90], [W / 2, 90], [W / 2, H - 90], [90, H / 2 + 100], [W - 90, H / 2 - 100]];

export function makeFighter(name, cls, level = -1) {
  return { name, cls, level, score: 0, kills: 0, deaths: 0, dealt: 0, taken: 0, best: 0, streak: 0, multi: 0, multiT: 0, x: 0, y: 0, in: noInput(), pb: 0, dead: 0, base: CLASSES[cls].hp, max: CLASSES[cls].hp, up: [0, 0, 0, 0, 0, 0, 0], offer: [], souls: 0, hold: 0, big: false, saved: false, ...fresh(cls) };
}
const fresh = (cls) => ({
  vx: 0, vy: 0, kx: 0, ky: 0, hp: CLASSES[cls].hp, cd: [0, 0, 0, 0, 14], cd2: 0, slow: 0, stun: 0, tough: 0, veil: 0, shield: 0, shT: 0, want: 0, wantT: 0, heat: 0, combo: 0, swing: 0, flame: 0,
  burn: 0, burnBy: -1, guard: 0, storm: 0, pool: 0, form: 0, regen: 0, air: 0, airT: 1, ax: 0, ay: 0, sky: 0, hist: [], dash: 0, dx: 0, dy: 0, trail: 0, hits: [], inv: 1.5, hurt: 9, foe: -1, foeT: 0, warp: 0,
});
export function makeState(f, seed = 1, mode = 'ffa', hard = 1, map = 'meadow', more = {}) {
  useMap(map); const s = { ...more, tick: 0, phase: 'intro', t: 3, map, mode, hard, seed, id: 1, first: false, f, shots: [], zones: [], minions: [], heals: HEALS.map(() => 0), winner: -1, ev: [] };
  f.forEach((p, i) => { Object.assign(p, fresh(p.cls), { score: 0, kills: 0, deaths: 0, dealt: 0, taken: 0, best: 0, streak: 0, multi: 0, multiT: 0, dead: 0, max: p.base, up: [0, 0, 0, 0, 0, 0, 0], offer: [], souls: 0, hold: 0, big: false, x: SPAWNS[i][0], y: SPAWNS[i][1] }); });
  setup(s, rand); if (s.map !== map) { useMap(s.map); s.heals = HEALS.map(() => 0); }
  return s;
}
function rand(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const down = (v) => Math.max(0, v - DT);

export const HEAL_WAIT = 14; // seconds before a health pickup comes back
export function step(s) {
  useMap(s.map);
  s.ev = []; s.tick++;
  if (s.phase === 'over') return;
  s.t -= DT;
  if (s.phase === 'intro') {
    if (s.t <= 0) { s.phase = 'fight'; s.t = MODES[s.mode].time; s.ev.push({ t: 'go' }); }
    s.f.forEach((p) => { p.pb = p.in.b; });
    return;
  }
  s.f.forEach((p, i) => player(s, p, i));
  shots(s); zones(s); minions(s);
  s.heals.forEach((v, k) => {
    s.heals[k] = down(v);
    if (v > 0) return;
    const i = s.f.findIndex((p) => p.dead <= 0 && p.hp < p.max && dist(p, HEALS[k]) < 38);
    if (i >= 0) { const p = s.f[i]; p.hp = Math.min(p.max, p.hp + 50); p.burn = 0; s.heals[k] = HEAL_WAIT; s.ev.push({ t: 'heal', i, x: p.x, y: p.y }); }
  });
  const end = rules(s, rand);
  if (end?.solo === undefined && end) { s.team = end.team; s.phase = 'over'; s.ev.push({ t: 'over', i: -1, team: end.team }); }
  else if (end) {
    const best = s.f.map((p, i) => i).sort((a, b) => s.f[b].score - s.f[a].score || s.f[a].deaths - s.f[b].deaths);
    s.winner = best[0]; s.phase = 'over'; s.ev.push({ t: 'over', i: s.winner });
  }
}

function player(s, p, i) {
  p.multiT = down(p.multiT); p.cd[4] = down(p.cd[4]);
  if (p.dead > 0) {
    const help = coop(s) && s.f.some((o) => o !== p && o.dead <= 0 && dist(o, p) < 75); if (help) p.saved = true;
    p.dead -= help ? DT * 5 : DT; p.pb = p.in.b; if (s.guess && p.dead <= 0) p.dead = 0.01; // the server says when and where they get up
    if (p.dead <= 0) {
      let best = SPAWNS[0], bd = -1;
      for (const q of SPAWNS) { const d = Math.min(...s.f.filter((o) => o !== p && o.dead <= 0).map((o) => Math.hypot(o.x - q[0], o.y - q[1])), 2000) + rand(s) * 200; if (d > bd) { bd = d; best = q; } }
      if (s.story) best = [110, H / 2];
      const r = p.cd[4]; Object.assign(p, fresh(p.cls), p.saved ? { dead: 0 } : { x: best[0], y: best[1], dead: 0 }); p.cd[4] = r; p.hp = p.max; p.saved = false;
      s.ev.push({ t: 'spawn', i, x: p.x, y: p.y });
    }
    return;
  }
  const c = CLASSES[p.cls], q = p.in, tap = q.b & ~p.pb; p.pb = q.b;
  for (let k = 0; k < 4; k++) p.cd[k] = down(p.cd[k]); p.cd2 = down(p.cd2);
  for (const k of ['swing', 'guard', 'inv', 'flame', 'slow', 'stun', 'tough', 'veil', 'shT', 'pool', 'form', 'regen', 'foeT', 'warp']) p[k] = down(p[k]);
  // Remember ability presses briefly, so one made just before the cooldown ends still counts.
  if (tap & SKILLS) { p.want = p.wantT > 0 ? p.want | (tap & SKILLS) : tap & SKILLS; p.wantT = 0.3; } else if ((p.wantT = down(p.wantT)) <= 0) p.want = 0;
  if (p.up[5]) p.hp = Math.min(p.max, p.hp + p.up[5] * 2 * DT);
  if (p.regen > 0) p.hp = Math.min(p.max, p.hp + 9 * DT);
  if (p.cls === 13 && s.tick % 15 === 0) { p.hist.push([p.x, p.y, p.hp]); if (p.hist.length > 11) p.hist.shift(); }
  p.hurt += DT; p.heat = Math.max(0, p.heat - DT * 1.6); if (p.shT <= 0) p.shield = 0;
  if (p.burn > 0) { p.burn = down(p.burn); damage(s, p, 8 * DT, p.burnBy, 'burn'); if (p.dead > 0) return; }

  const under = p.dash > 0 || p.air > 0 || p.storm > 0 ? '.' : tileAt(p.x, p.y); // dashing and flying skip whatever is on the floor
  if (under === 'L') { damage(s, p, 13 * DT, p.foeT > 0 ? p.foe : -1, 'lava'); if (p.dead > 0) return; }
  if (under === 'P' && p.warp <= 0) {
    const n = PORTALS.findIndex((o) => dist(o, p) < 26);
    if (n >= 0) { const to = PORTALS[PORTALS.length - 1 - n]; s.ev.push({ t: 'warp', i, x: p.x, y: p.y, tx: to.x, ty: to.y }); p.x = to.x; p.y = to.y; p.warp = 2; p.inv = Math.max(p.inv, 0.3); }
  }
  if (p.storm > 0) { storm(s, p, i); return; }
  if (p.air > 0) { // flying over everything, then landing hard
    const u = DT / p.air; p.air = down(p.air); p.inv = Math.max(p.inv, 0.1); p.x += (p.ax - p.x) * Math.min(1, u); p.y += (p.ay - p.y) * Math.min(1, u);
    if (p.air > 0) return;
    collide(p, R); const r = p.sky ? 190 : 95; s.ev.push({ t: 'land', i, x: p.x, y: p.y, r });
    burst(s, p.x, p.y, r, i, (o, a) => { damage(s, o.e, p.sky ? 66 : 20, i, 'spear'); push(o.e, a, p.sky ? 500 : 300); afflict(o.e, p.sky ? 0.8 : 0, 1); }); return;
  }
  if (p.stun > 0) { p.dash = 0; p.kx *= 0.9; p.ky *= 0.9; p.vx = p.vy = 0; p.x += p.kx * DT; p.y += p.ky * DT; collide(p, R); return; }
  let mx = (q.b & RIGHT ? 1 : 0) - (q.b & LEFT ? 1 : 0), my = (q.b & DOWN ? 1 : 0) - (q.b & UP ? 1 : 0);
  const m = Math.hypot(mx, my) || 1; mx /= m; my /= m;
  if (q.b & GO) { mx = Math.cos(q.g); my = Math.sin(q.g); } // click-to-move sends an exact direction

  if (p.dash > 0) {
    p.dash = down(p.dash); p.x += p.dx * DT; p.y += p.dy * DT;
    if (DASH_CUTS.includes(p.cls)) foes(s, i).forEach((o) => {
      if (dist(o, p) > 62 || p.hits.includes(o.key)) return;
      p.hits.push(o.key); s.ev.push({ t: 'cut', x: o.e.x, y: o.e.y, a: Math.atan2(p.dy, p.dx) });
      if (p.cls === 6) { damage(s, o.e, 22, i, 'holy'); afflict(o.e, 0.7, 0); push(o.e, Math.atan2(p.dy, p.dx), 420); }
      else if (p.cls === 14) { damage(s, o.e, 20, i, 'moon'); afflict(o.e, 0, 0.8); }
      else if (p.cls === 17) { damage(s, o.e, 22, i, 'stone'); push(o.e, Math.atan2(p.dy, p.dx), 560); afflict(o.e, 0.4, 0); }
      else if (p.cls === 9) { damage(s, o.e, 18, i, 'zap'); afflict(o.e, 0, 1.2); }
      else if (damage(s, o.e, 19, i, 'blade') && o.p) { if (p.cd[3] > 0) p.cd[3] = 0; else p.cd2 = 0; }
    });
    if ((p.cls === 3 || p.cls === 4) && (p.trail -= DT) <= 0) { p.trail = 0.05; zone(s, p.cls === 3 ? 'fire' : 'ice', p.x, p.y, p.cls === 3 ? 34 : 42, 2.6, i); }
    collide(p, R);
    if (p.dash <= 0) { p.vx = p.dx * 0.2; p.vy = p.dy * 0.2; }
    return;
  }
  const speed = c.speed * (p.sp ?? 1) * (1 + p.up[3] * 0.08) * (p.big ? 0.88 : 1) * (p.flame > 0 ? 0.82 : p.guard > 0 ? 0.6 : p.cls === 0 && q.b & FIRE ? 0.85 : 1) * (p.slow > 0 ? 0.55 : 1) * (p.veil > 0 || p.pool > 0 ? 1.2 : p.form > 0 ? 1.15 : 1) * (under === 'S' ? 0.6 : under === 'B' ? 1.4 : 1), grip = under === 'I' ? 0.045 : 0.22;
  if (p.pool > 0) { p.inv = Math.max(p.inv, 0.1); if (s.tick % 15 === 0) burst(s, p.x, p.y, 95, i, (o) => { damage(s, o.e, 5, i, 'blood'); afflict(o.e, 0, 0.6); }); }
  p.vx += (mx * speed - p.vx) * grip; p.vy += (my * speed - p.vy) * grip;
  p.kx *= 0.9; p.ky *= 0.9;
  p.x += (p.vx + p.kx) * DT; p.y += (p.vy + p.ky) * DT;
  collide(p, R);

  const use = (n) => p.pool <= 0 && (n ? p.want : q.b) & BITS[n] && p.cd[n] <= 0 && ((p.want &= ~BITS[n]), true);
  const keyed = (mx || my) && !(q.b & GO); // dodges follow movement keys, otherwise the cursor
  if (use(0) && p.guard <= 0) { p.cd[0] = c.skills[0][2]; p.inv = 0; PRIMARY[p.cls](s, p, i, q.a); p.veil = 0; }
  if (use(1)) { p.cd[1] = cool(p, 1); p.inv = 0; SKILL_Q[p.cls](s, p, i, q.a); p.veil = 0; }
  if (use(2)) { p.cd[2] = cool(p, 2); p.inv = 0; SKILL_W[p.cls](s, p, i, q.a); }
  if (use(3)) { // with two uses, each has its own cooldown: cd[3] is always the one that is ready first
    if (c.skills[3][3]) { p.cd[3] = p.cd2; p.cd2 = cool(p, 3); } else p.cd[3] = cool(p, 3);
    SKILL_E[p.cls](s, p, i, keyed && !E_AIMED.includes(p.cls) ? Math.atan2(my, mx) : q.a); }
  if (use(4)) { p.cd[4] = cool(p, 4); s.ev.push({ t: 'ult', i, x: p.x, y: p.y }); ULTS[p.cls](s, p, i, q.a); }
}

const cool = (p, n) => CLASSES[p.cls].skills[n][2] * 0.88 ** p.up[2];
const ignite = (e, t, by) => { if (!(e.inv > 0)) { e.burn = Math.max(e.burn, t); e.burnBy = by; } };
export const shoot = (s, p, i, k, a, v, life, dmg, r, more) => s.shots.push({ ...more, id: s.id++, k, x: p.x + Math.cos(a) * 26, y: p.y + Math.sin(a) * 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: life, o: i, dmg, r });
export const zone = (s, k, x, y, r, t, o) => s.zones.push({ id: s.id++, k, x, y, r, t, o, n: 0 });
const lunge = (p, a, v, t) => { p.dash = t; p.dx = Math.cos(a) * v; p.dy = Math.sin(a) * v; p.hits = []; p.trail = 0; };
// Where the cursor is, kept inside the arena and within `far`.
const spot = (p, far) => { const d = Math.min(far, p.in.d); return { x: Math.max(20, Math.min(W - 20, p.x + Math.cos(p.in.a) * d)), y: Math.max(20, Math.min(H - 20, p.y + Math.sin(p.in.a) * d)) }; };

// Swing a blade or hammer at everyone in front.
function swing(s, p, i, a, reach, dmg, kind, force, big) {
  p.combo = (p.combo + 1) % 3; p.swing = 0.22; p.kx += Math.cos(a) * 170; p.ky += Math.sin(a) * 170;
  s.ev.push({ t: 'slash', i, x: p.x, y: p.y, a, big, r: reach });
  for (const o of foes(s, i)) if (dist(o, p) < reach + o.r && Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)) < 1.15 && clear(p, o)) { damage(s, o.e, dmg, i, kind); push(o.e, a, force); }
}
// Hits everyone around a point.
export function burst(s, x, y, r, i, fn) { for (const o of foes(s, i)) if (Math.hypot(o.x - x, o.y - y) < r + o.r) fn(o, Math.atan2(o.y - y, o.x - x)); }
// The enemy closest to the cursor, for abilities that pick a target.
export function target(s, p, i, far) {
  const c = spot(p, 900); let best = null, bd = 260;
  for (const o of visible(s, i)) if ((o.p || o.e.o === -1) && dist(o, p) < far && !(o.e.inv > 0)) { const d = dist(o, c); if (d < bd) { bd = d; best = o; } }
  return best;
}
function behind(p, o) { const a = Math.atan2(o.y - p.y, o.x - p.x); p.x = o.x + Math.cos(a) * 46; p.y = o.y + Math.sin(a) * 46; collide(p, R); }

const PRIMARY = [
  (s, p, i, a) => { p.heat = Math.min(1, p.heat + 0.22); shoot(s, p, i, 'bullet', a + (rand(s) - 0.5) * (0.05 + p.heat * 0.22), 880, 0.75, 6.2, 5); s.ev.push({ t: 'gun', i, x: p.x, y: p.y, a }); },
  (s, p, i, a) => { const big = p.combo === 2; swing(s, p, i, a, big ? 108 : 94, big ? 27 : 17, 'blade', big ? 420 : 200, big); },
  (s, p, i, a) => { shoot(s, p, i, 'soul', a, 470, 1.4, 15, 9); s.ev.push({ t: 'soul', i, x: p.x, y: p.y }); },
  (s, p, i, a) => {
    p.flame = 0.16;
    for (const o of foes(s, i)) { const d = dist(o, p); if (d < 225 + o.r && Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)) < 0.4 + 18 / Math.max(30, d) && clear(p, o)) { damage(s, o.e, 4.1, i, 'fire'); ignite(o.e, 2, i); } }
  },
  (s, p, i, a) => { shoot(s, p, i, 'ice', a, 660, 1, 17, 9, { slow: 1 }); s.ev.push({ t: 'soul', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'arrow', a, 1020, 0.95, 21, 8); s.ev.push({ t: 'bow', i, x: p.x, y: p.y }); },
  (s, p, i, a) => swing(s, p, i, a, 100, 24, 'holy', 330, p.combo === 2),
  (s, p, i, a) => swing(s, p, i, a, 82, 12.5, 'blade', 60, false),
  (s, p, i, a) => { for (let n = -2; n <= 2; n++) shoot(s, p, i, 'scrap', a + n * 0.1 + (rand(s) - 0.5) * 0.06, 800, 0.4, 7.6, 6); p.kx -= Math.cos(a) * 90; p.ky -= Math.sin(a) * 90; s.ev.push({ t: 'gun', i, x: p.x, y: p.y, a, big: true }); },
  (s, p, i, a) => { // hits the enemy closest to the aim line, then jumps
    const list = foes(s, i).filter((o) => !(o.e.inv > 0)), pts = [[p.x + Math.cos(a) * 40, p.y - 20 + Math.sin(a) * 40]], got = []; let at = p, n = 15.5;
    const off = (o) => Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)), first = list.filter((o) => dist(o, p) < 350 + o.r && off(o) < 0.3 + 20 / Math.max(30, dist(o, p)) && clear(p, o)).sort((x, y) => off(x) - off(y))[0];
    for (let o = first; o && got.length < 3; o = list.filter((q) => !got.includes(q.key) && dist(q, at) < 190 && clear(at, q)).sort((x, y) => dist(x, at) - dist(y, at))[0]) { got.push(o.key); pts.push([o.x, o.y - 24]); damage(s, o.e, n, i, 'zap'); n *= 0.65; at = o; }
    if (!first) { let d = 40; while (d < 350 && !solid(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d)) d += 10; pts.push([p.x + Math.cos(a) * d, p.y - 20 + Math.sin(a) * d]); }
    s.ev.push({ t: 'zap', i, x: p.x, y: p.y, pts });
  },
  (s, p, i, a) => { shoot(s, p, i, 'shot', a, 900, 0.55, 25, 8); s.ev.push({ t: 'gun', i, x: p.x, y: p.y, a, big: true }); },
  (s, p, i, a) => swing(s, p, i, a, 98, 19, 'claw', 60, false),
  (s, p, i, a) => { if (p.form > 0) { swing(s, p, i, a, 112, 27, 'claw', 260, true); return; } shoot(s, p, i, 'thorn', a, 740, 0.78, 25, 10); s.ev.push({ t: 'soul', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'cog', a, 640, 1.2, 14, 13, { hits: [] }); s.ev.push({ t: 'soul', i, x: p.x, y: p.y }); },
  (s, p, i, a) => {
    if (p.combo !== 2) { swing(s, p, i, a, 108, 19, 'blade', 90, false); return; }
    p.combo = 0; p.swing = 0.22; s.ev.push({ t: 'spin', i, x: p.x, y: p.y, r: 122 }); burst(s, p.x, p.y, 116, i, (o, b) => { if (clear(p, o)) { damage(s, o.e, 25, i, 'blade'); push(o.e, b, 260); } });
  },
  (s, p, i, a) => { shoot(s, p, i, 'ball', a, 640, 1.3, 19.5, 10, { bounce: 3 }); s.ev.push({ t: 'soul', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { // a long thrust: far reach, but you have to line it up
    p.swing = 0.22; p.combo = (p.combo + 1) % 3; p.kx += Math.cos(a) * 120; p.ky += Math.sin(a) * 120; s.ev.push({ t: 'thrust', i, x: p.x, y: p.y, a, r: 158 });
    for (const o of foes(s, i)) { const d = dist(o, p); if (d < 158 + o.r && Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)) < 0.22 + 20 / Math.max(28, d) && clear(p, o)) { damage(s, o.e, 24.5, i, 'spear'); push(o.e, a, 200); } }
  },
  (s, p, i, a) => swing(s, p, i, a, 100, 25, 'stone', 360, p.combo === 2),
];
const SKILL_Q = [
  (s, p, i, a) => { shoot(s, p, i, 'rocket', a, 540, 1.6, 44, 9); p.kx -= Math.cos(a) * 260; p.ky -= Math.sin(a) * 260; s.ev.push({ t: 'rocket', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.guard = 0.75; s.ev.push({ t: 'guard', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { for (const d of [-1.2, 1.2]) raise(s, i, 'skel', p.x + Math.cos(a + d) * 45, p.y + Math.sin(a + d) * 45); },
  (s, p, i, a) => { shoot(s, p, i, 'fireball', a, 500, 1.2, 30, 13); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'lance', a, 900, 0.8, 38, 12, { hits: [] }); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { for (let n = -3; n <= 3; n++) shoot(s, p, i, 'arrow', a + n * 0.13, 860, 0.6, 14, 8); s.ev.push({ t: 'bow', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'hammer', a, 640, 0.9, 26, 14, { stun: 0.9 }); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { for (let n = 0; n < 10; n++) shoot(s, p, i, 'knife', a + n * Math.PI / 5, 720, 0.38, 17, 8); s.ev.push({ t: 'slash', i, x: p.x, y: p.y, a, r: 60 }); },
  (s, p, i) => { const q = spot(p, 200); raise(s, i, 'turret', q.x, q.y); },
  (s, p, i) => { const q = spot(p, 200); collide(q, 20); zone(s, 'totem', q.x, q.y, 130, 6, i); s.ev.push({ t: 'guard', i, x: q.x, y: q.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'hook', a, 950, 0.55, 24, 13); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { for (const d of [-0.45, 0, 0.45]) shoot(s, p, i, 'bat', a + d, 450, 1.4, 16, 11); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 430); zone(s, 'roots', q.x, q.y, 85, 0.5, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 420); zone(s, 'bubble', q.x, q.y, 130, 4, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'moon', a, 620, 0.75, 26, 28, { hits: [] }); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 220), old = s.zones.filter((z) => z.k === 'jack' && z.o === i); if (old.length > 1) s.zones.splice(s.zones.indexOf(old[0]), 1); collide(q, 20); zone(s, 'jack', q.x, q.y, 24, 25, i); s.ev.push({ t: 'guard', i, x: q.x, y: q.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'spear', a, 960, 0.7, 29, 11, { hits: [], slow: 1.5 }); s.ev.push({ t: 'bow', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { shoot(s, p, i, 'boulder', a, 440, 1.3, 27, 23, { hits: [], push: 620 }); s.ev.push({ t: 'rocket', i, x: p.x, y: p.y }); },
];
const SKILL_W = [
  (s, p, i) => { const q = spot(p, 380); zone(s, 'flash', q.x, q.y, 100, 0.5, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.swing = 0.22; s.ev.push({ t: 'spin', i, x: p.x, y: p.y, r: 122 }); burst(s, p.x, p.y, 118, i, (o, a) => { damage(s, o.e, 25, i, 'blade'); push(o.e, a, 330); }); },
  (s, p, i) => { const q = spot(p, 460); zone(s, 'hands', q.x, q.y, 112, 3.5, i); s.ev.push({ t: 'raise', x: q.x, y: q.y, big: true }); },
  (s, p, i) => { s.ev.push({ t: 'boom', x: p.x, y: p.y, r: 130, k: 'fire' }); burst(s, p.x, p.y, 130, i, (o, a) => { damage(s, o.e, 18, i, 'fire'); push(o.e, a, 700); ignite(o.e, 2.5, i); }); },
  (s, p, i) => { s.ev.push({ t: 'nova', i, x: p.x, y: p.y, r: 145 }); burst(s, p.x, p.y, 140, i, (o) => { damage(s, o.e, 22, i, 'ice'); afflict(o.e, 1, 2.2); }); },
  (s, p, i) => { const q = spot(p, 220), old = s.zones.filter((z) => z.k === 'trap' && z.o === i); if (old.length > 2) s.zones.splice(s.zones.indexOf(old[0]), 1); collide(q, 20); zone(s, 'trap', q.x, q.y, 24, 30, i); s.ev.push({ t: 'guard', i, x: q.x, y: q.y }); },
  (s, p, i) => { p.shield = 50; p.shT = 4; s.ev.push({ t: 'guard', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.veil = 3; s.ev.push({ t: 'blink', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 420); zone(s, 'magnet', q.x, q.y, 150, 0.55, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 420); zone(s, 'bolt', q.x, q.y, 105, 0.5, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { const q = spot(p, 300); zone(s, 'keg', q.x, q.y, 135, 0.95, i); s.ev.push({ t: 'cast', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.pool = 1.4; p.burn = 0; s.ev.push({ t: 'melt', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.burn = 0; s.f.forEach((f, j) => { if (f.dead <= 0 && side(s, j) === side(s, i) && dist(f, p) < 180) { f.regen = 4; s.ev.push({ t: 'grow', x: f.x, y: f.y }); } }); },
  (s, p, i) => { const h = p.hist[0]; s.ev.push({ t: 'rewind', i, x: p.x, y: p.y, tx: h?.[0] ?? p.x, ty: h?.[1] ?? p.y }); if (!h) return; p.x = h[0]; p.y = h[1]; p.hp = Math.max(p.hp, Math.min(p.max, h[2])); p.hist = []; p.burn = p.slow = 0; p.inv = Math.max(p.inv, 0.25); collide(p, R); },
  (s, p, i, a) => {
    p.swing = 0.22; s.ev.push({ t: 'reap', i, x: p.x, y: p.y, a, r: 215 });
    for (const o of foes(s, i)) { const d = dist(o, p); if (d < 215 + o.r && Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)) < 0.85 && clear(p, o)) { damage(s, o.e, 19, i, 'blade'); push(o.e, Math.atan2(p.y - o.y, p.x - o.x), Math.max(0, d - 62) * 6); afflict(o.e, 0.35, 1.2); } }
  },
  (s, p, i, a) => { raise(s, i, 'decoy', p.x, p.y); s.minions.at(-1).a = a; p.veil = 1.6; s.ev.push({ t: 'blink', i, x: p.x, y: p.y }); },
  (s, p, i, a) => {
    const inCone = (o) => dist(o, p) < 230 + (o.r ?? 0) && Math.abs(turn(Math.atan2(o.y - p.y, o.x - p.x) - a)) < 0.85; s.ev.push({ t: 'gust', i, x: p.x, y: p.y, a });
    s.shots = s.shots.filter((q) => side(s, q.o) === side(s, i) || !inCone(q)); for (const o of foes(s, i)) if (inCone(o)) { damage(s, o.e, 16, i, 'spear'); push(o.e, a, 950); afflict(o.e, 0, 1); }
  },
  (s, p, i, a) => { for (let n = 0; n < 5; n++) zone(s, 'spike', p.x + Math.cos(a) * (75 + n * 72), p.y + Math.sin(a) * (75 + n * 72), 48, 0.18 + n * 0.08, i); s.ev.push({ t: 'stomp', x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 30 }); },
];
const SKILL_E = [
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.32); p.heat = 0; s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i) => {
    const to = spot(p, BLINK); s.ev.push({ t: 'blink', i, x: p.x, y: p.y });
    if (solid(to.x, to.y)) { const a = p.in.a, d = Math.hypot(to.x - p.x, to.y - p.y); for (let k = d; k > 0 && solid(to.x, to.y); k -= 10) { to.x = p.x + Math.cos(a) * k; to.y = p.y + Math.sin(a) * k; } }
    p.x = to.x; p.y = to.y; collide(p, R); if (p.cls === 2) p.inv = Math.max(p.inv, 0.25); s.ev.push({ t: 'blink', i, x: p.x, y: p.y });
  },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.burn = 0; s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.2); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => {
    s.ev.push({ t: 'blink', i, x: p.x, y: p.y }); const o = target(s, p, i, 360);
    if (o) { behind(p, o); damage(s, o.e, 10, i, 'blade'); s.ev.push({ t: 'cut', x: o.x, y: o.y, a }); } else SKILL_E[2](s, p, i);
  },
  (s, p, i, a) => { boom(s, p.x, p.y, 95, 18, i, 'rocket', 420); lunge(p, a, ...DASH[p.cls]); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.27); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.34); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.32); p.burn = 0; s.ev.push({ t: 'melt', i, x: p.x, y: p.y }); },
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.2); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
  (s, p, i) => SKILL_E[2](s, p, i),
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); p.inv = Math.max(p.inv, 0.26); s.ev.push({ t: 'moonstep', i, x: p.x, y: p.y, a }); },
  (s, p, i) => {
    const o = target(s, p, i, 430); if (!o || o.e.k === 'dragon' || o.e.k === 'morrakh') { SKILL_E[2](s, p, i); return; }
    s.ev.push({ t: 'blink', i, x: p.x, y: p.y }, { t: 'blink', i, x: o.x, y: o.y }); [p.x, p.y, o.e.x, o.e.y] = [o.x, o.y, p.x, p.y]; p.inv = Math.max(p.inv, 0.35); damage(s, o.e, 12, i, 'ball'); afflict(o.e, 0.35, 1.2);
  },
  (s, p, i) => fly(s, p, i, 320, 0.42, 0),
  (s, p, i, a) => { lunge(p, a, ...DASH[p.cls]); s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); },
];
function fly(s, p, i, far, t, sky) { const q = spot(p, far); collide(q, R); p.ax = q.x; p.ay = q.y; p.air = p.airT = t; p.sky = sky; p.vx = p.vy = p.kx = p.ky = 0; s.ev.push({ t: 'dash', i, x: p.x, y: p.y }); if (sky) zone(s, 'sky', q.x, q.y, 190, t, i); }
const ULTS = [
  (s, p, i) => { const q = spot(p, 600); for (let n = 0; n < 9; n++) { const a = rand(s) * 7, d = n ? 40 + rand(s) * 120 : 0; zone(s, 'strike', q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, 92, 0.7 + n * 0.17, i); } },
  (s, p) => { p.storm = 1.3; p.hits = [0]; p.inv = 1.5; },
  (s, p, i, a) => raise(s, i, 'giant', p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60),
  (s, p, i) => { const q = spot(p, 560); zone(s, 'meteor', q.x, q.y, 180, 1.05, i); },
  (s, p, i) => { const q = spot(p, 520); zone(s, 'blizzard', q.x, q.y, 215, 5, i); },
  (s, p, i, a) => { shoot(s, p, i, 'hunter', a, 1050, 2, 68, 26, { hits: [], stun: 1.1, ghost: true }); p.kx -= Math.cos(a) * 300; p.ky -= Math.sin(a) * 300; s.ev.push({ t: 'rocket', i, x: p.x, y: p.y }); },
  (s, p, i) => { p.shield = Math.max(p.shield, 40); p.shT = 2; zone(s, 'holy', p.x, p.y, 215, 0.75, i); },
  (s, p, i, a) => {
    const o = target(s, p, i, 520); if (!o) { p.cd[4] = 1; return; } // no target: give it back
    s.ev.push({ t: 'blink', i, x: p.x, y: p.y }); behind(p, o); s.ev.push({ t: 'cut', x: o.x, y: o.y, a, big: true });
    damage(s, o.e, o.e.hp < o.e.max * 0.45 ? 90 : 45, i, 'blade'); p.veil = 1.6;
  },
  (s, p, i) => { const q = spot(p, 200); raise(s, i, 'mega', q.x, q.y); },
  (s, p, i) => zone(s, 'thunder', p.x, p.y, 330, 5, i),
  (s, p, i, a) => { for (let n = 0; n < 8; n++) zone(s, 'strike', p.x + Math.cos(a) * (110 + n * 95), p.y + Math.sin(a) * (110 + n * 95), 95, 0.5 + n * 0.08, i); s.ev.push({ t: 'rocket', i, x: p.x, y: p.y }); },
  (s, p, i) => zone(s, 'feast', p.x, p.y, 230, 4, i),
  (s, p, i) => { p.form = 9; p.shield = 60; p.shT = 9; s.ev.push({ t: 'bear', i, x: p.x, y: p.y }); burst(s, p.x, p.y, 125, i, (o, a) => { damage(s, o.e, 20, i, 'claw'); push(o.e, a, 450); }); },
  (s, p, i) => zone(s, 'stop', p.x, p.y, 290, 0.35, i),
  (s, p, i) => { const q = spot(p, 420); zone(s, 'eclipse', q.x, q.y, 190, 1.6, i); Object.assign(s.zones.at(-1), { n: 0.65, c: 0 }); },
  (s, p, i) => { for (let n = 0; n < 14; n++) shoot(s, p, i, 'bomb', n / 14 * 6.283, n % 2 ? 420 : 270, 1.1 + (n % 3) * 0.3, 27, 10, { bounce: 4 }); s.ev.push({ t: 'rocket', i, x: p.x, y: p.y }); },
  (s, p, i) => fly(s, p, i, 650, 1.05, 1),
  (s, p, i) => { for (let n = 0; n < 3; n++) zone(s, 'quake', p.x, p.y, 140 + n * 85, 0.35 + n * 0.5, i); },
];

function storm(s, p, i) {
  p.storm = down(p.storm); p.inv = Math.max(p.inv, 0.2); p.swing = 0.1;
  if ((p.hits[0] -= DT) > 0) return;
  p.hits[0] = 0.17;
  const o = foes(s, i).filter((e) => dist(e, p) < 320).sort((a, b) => (b.p - a.p) || dist(a, p) - dist(b, p));
  if (!o.length) return;
  const e = o[s.tick % Math.min(o.length, 3)], a = rand(s) * 6.28;
  s.ev.push({ t: 'cut', x: e.x, y: e.y, a, big: true, fx: p.x, fy: p.y });
  p.x = e.x + Math.cos(a) * 44; p.y = e.y + Math.sin(a) * 44; collide(p, R);
  damage(s, e.e, 16, i, 'blade');
}

function raise(s, o, k, x, y) {
  const mine = s.minions.filter((m) => m.o === o && m.k === k), gun = k === 'turret' || k === 'mega';
  if (k === 'skel' && mine.length >= 6) return;
  if (k === 'turret' && mine.length >= 2) mine[0].t = 0; // the oldest makes way
  const big = k === 'giant' || k === 'mega', q = { x, y }; collide(q, 18);
  s.minions.push({ id: s.id++, o, k, x: q.x, y: q.y, hp: KINDS[k][0], max: KINDS[k][0], burn: 0, burnBy: -1, t: big ? 14 : k === 'decoy' ? 6 : 20, cd: 0.5, a: 0, sw: 0, kx: 0, ky: 0, slow: 0, stun: 0, tough: 0 });
  if (k !== 'decoy') s.ev.push({ t: gun ? 'build' : 'raise', x: q.x, y: q.y, big });
}

// Everything player i can hurt: other players and their minions.
export function foes(s, i) {
  const out = [];
  s.f.forEach((e, j) => { if (j !== i && e.dead <= 0 && side(s, j) !== side(s, i)) out.push({ e, x: e.x, y: e.y, r: e.big ? 34 : R * CLASSES[e.cls].size, p: 1, j, key: -1 - j }); });
  s.minions.forEach((e) => { if (side(s, e.o) !== side(s, i) && e.hp > 0 && !e.dig) out.push({ e, x: e.x, y: e.y, r: KINDS[e.k][5], p: 0, key: e.id }); });
  if (s.crystal && i === -1) out.push({ e: s.crystal, x: s.crystal.x, y: s.crystal.y, r: 95, p: 0, key: 'c' });
  return out;
}
// What player i can see: an invisible assassin only shows up close.
export const visible = (s, i) => foes(s, i).filter((o) => !(o.p && o.e.veil > 0 && (i < 0 || dist(o, s.f[i]) > 85)));
// Stuns cannot be chained: each one gives a short immunity.
export function afflict(e, stun, slow) {
  if (e.inv > 0 || e.dead > 0) return;
  if (slow) e.slow = Math.max(e.slow, slow);
  if (e.big || e.k === 'ogre' || BULKY.includes(e.k)) stun *= 0.5;
  if (stun && e.tough <= 0) { e.stun = stun; e.tough = stun + 1.6; e.flame = 0; }
}
export const push = (e, a, v) => { const k = { giant: 0.2, ogre: 0.25, dragon: 0, king: 0, morrakh: 0, crystal: 0, bull: 0, queen: 0, frost: 0, siege: 0, lich: 0, egg: 0, guard: 0.4, yeti: 0.25, magma: 0.15, warden: 0.35, knight: 0.6 }[e.k] ?? (e.big ? 0.3 : e.cls === 17 ? 0.4 : 1); e.kx += Math.cos(a) * v * k; e.ky += Math.sin(a) * v * k; };

// Aim assist: nudges a basic attack toward an enemy you are already nearly aiming at, leading their movement.
const SHOT = { 0: 880, 2: 470, 4: 660, 5: 1020, 8: 800, 9: 1e5, 10: 900, 12: 720, 13: 640, 15: 640 };
export function assist(s, i, a) {
  const p = s.f[i], v = p.form > 0 ? 0 : SHOT[p.cls]; if (!v) return a;
  let best = null, bd = 0.24;
  for (const o of visible(s, i)) {
    const d = dist(o, p); if (d > 720 || !clear(p, o)) continue;
    const t = d / v, off = turn(Math.atan2(o.y + (o.e.vy || 0) * t - 14 - p.y, o.x + (o.e.vx || 0) * t - p.x) - a);
    if (Math.abs(off) < bd) { bd = Math.abs(off); best = off; }
  }
  return best === null ? a : a + best * 0.75;
}

const sip = (f, n, kind) => { if (f?.cls === 11 && f.dead <= 0) f.hp = Math.min(f.max, f.hp + n * (kind === 'blood' ? 0.5 : 0.3)); }; // vampires feed
const BOT_DAMAGE = [0.6, 0.72, 0.88]; // Beginner, Easy and Normal bots hit softer
// Returns true if this killed the target.
export function damage(s, e, n, by, kind) {
  const from = s.f[by];
  if (from) n *= (BOT_DAMAGE[from.level] ?? 1) * (1 + from.up[0] * 0.15) * (from.big ? 1.45 : 1) * CLASSES[from.cls].power * (from.pw ?? 1); else if (by === -1 && coop(s)) n *= s.mdmg;
  if (e.cls !== undefined) n *= 1 - CLASSES[e.cls].armor;
  if (e.o !== undefined) { // minion
    if (e.hp <= 0) return false;
    if (e.k === 'crystal') { e.hurt = 0; e.hp -= n; return false; }
    if ((e.k === 'guard' || e.k === 'knight') && from && kind !== 'burn') n *= shielded(s, e, from);
    if (s.guess && n >= e.hp) n = Math.max(0, e.hp - 0.01); // a browser playing ahead never decides a death: the server may see it differently, and the monster would blink out and back
    e.hp -= n; sip(from, n, kind); if (from && e.home) anger(s, e, by);
    if (from && e.o === -1) {
      from.dealt += n; if (from.up[4]) from.hp = Math.min(from.max, from.hp + n * 0.06 * from.up[4]);
      if (kind !== 'burn') s.ev.push({ t: 'hit', i: by, j: -1, n, x: e.x, y: e.y, id: e.id, k: e.k });
      if (e.hp <= 0) { from.kills++; from.score = from.kills; if (s.story && from.dead <= 0) from.hp = Math.min(from.max, from.hp + 5); if (from.cls === 2 && rand(s) < 0.3) raise(s, by, 'skel', e.x, e.y); }
    }
    return e.hp <= 0;
  }
  if (e.dead > 0 || e.inv > 0) return false;
  const f = s.f[by], j = s.f.indexOf(e);
  if (f?.veil > 0 && kind === 'blade') { n += 22; f.veil = 0; } // ambush
  if (e.guard > 0 && kind !== 'burn' && kind !== 'lava') n *= 0.3;
  if (e.shield > 0) { const k = Math.min(e.shield, n); e.shield -= k; n -= k; if (n <= 0) return false; }
  if (f) { f.dealt += Math.min(n, e.hp); sip(f, Math.min(n, e.hp), kind); }
  e.taken += Math.min(n, e.hp); e.hp -= n; e.hurt = 0; if (s.guess && e.hp <= 0) e.hp = 0.01; // nor does it kill a fighter
  if (f && f !== e && kind !== 'lava') { e.foe = by; e.foeT = 4; } // lava kills count for whoever hit them last
  if (f && kind !== 'burn' && kind !== 'lava') s.ev.push({ t: 'hit', i: by, j, n, x: e.x, y: e.y });
  if (e.hp > 0) return false;
  e.hp = 0; e.dead = s.story?.goal ? 7 : coop(s) ? 12 : 3; e.deaths++; e.burn = 0; e.veil = 0;
  const shut = e.streak >= 3 ? e.streak : 0, first = !!f && !s.first; e.streak = 0; e.multi = 0;
  if (f) {
    s.first = true; f.kills++; f.streak++; f.best = Math.max(f.best, f.streak); f.multi = f.multiT > 0 ? f.multi + 1 : 1; f.multiT = 8;
    if (f.cls === 2) raise(s, by, 'skel', e.x, e.y); f.hp = Math.min(f.max, f.hp + 20); }
  onDeath(s, e, f, rand);
  s.ev.push({ t: 'kill', i: by, j, x: e.x, y: e.y, k: kind, first, shut, streak: f?.streak ?? 0, multi: f?.multi ?? 0 });
  return true;
}

export function boom(s, x, y, r, dmg, by, kind, force = 520) {
  s.ev.push({ t: 'boom', x, y, r, k: kind });
  for (const o of foes(s, by)) {
    const d = Math.hypot(o.x - x, o.y - y) - o.r;
    if (d > r) continue;
    damage(s, o.e, dmg * (1 - 0.45 * Math.max(0, d) / r), by, kind); push(o.e, Math.atan2(o.y - y, o.x - x), force);
    if (kind === 'fire') ignite(o.e, 2, by);
  }
}

// Distance from a shot to a target's whole drawn body, feet to head, not just the spot they stand on.
const bodyDist = (o, q) => { const tall = o.p ? (o.e.big ? 85 : 50 * CLASSES[o.e.cls].size) : { giant: 50, ogre: 45, dragon: 50, king: 75, morrakh: 60, crystal: 0, decoy: 50, bull: 75, queen: 45, frost: 90, siege: 95, lich: 70, scarab: 30, jackal: 50, yeti: 85, shard: 60, knight: 55, ghost: 60, myco: 55, magma: 75, warden: 65 }[o.e.k] ?? 12, y = Math.max(o.y - tall, Math.min(o.y, q.y)); return Math.hypot(o.x - q.x, y - q.y); };
const SPLASH = { rocket: 100, fireball: 85, bomb: 85 };
function shots(s) {
  const bubbles = s.zones.filter((z) => z.k === 'bubble');
  s.shots = s.shots.filter((q) => {
    q.t -= DT;
    if (q.k === 'soul' || q.k === 'bat') {
      let best = null, bd = 240;
      for (const o of foes(s, q.o)) { const d = dist(o, q); if (d < bd && Math.abs(turn(Math.atan2(o.y - q.y, o.x - q.x) - Math.atan2(q.vy, q.vx))) < 1) { bd = d; best = o; } }
      if (best) { const a = Math.atan2(q.vy, q.vx), t = turn(Math.atan2(best.y - q.y, best.x - q.x) - a), v = Math.hypot(q.vx, q.vy), n = a + Math.max(-2.6 * DT, Math.min(2.6 * DT, t)); q.vx = Math.cos(n) * v; q.vy = Math.sin(n) * v; }
    }
    if (q.k === 'cog') { // out, then back to whoever threw it
      const by = s.f[q.o]; if (!q.back && (q.t < 0.68 || solid(q.x + q.vx * DT, q.y + q.vy * DT))) { q.back = 1; q.ghost = true; q.hits = []; q.t = 1.5; }
      if (q.back) { const a = Math.atan2(by.y - q.y, by.x - q.x); q.vx = Math.cos(a) * 700; q.vy = Math.sin(a) * 700; if (dist(by, q) < 30 || by.dead > 0) return false; }
    }
    const lag = bubbles.some((z) => side(s, z.o) !== side(s, q.o) && dist(z, q) < z.r) ? 0.25 : 1, ox = q.x, oy = q.y;
    q.x += q.vx * DT * lag; q.y += q.vy * DT * lag;
    if (q.bounce > 0 && solid(q.x, q.y)) { const h = solid(q.x, oy), v = solid(ox, q.y); if (h || !v) q.vx *= -1; if (v || !h) q.vy *= -1; q.x = ox; q.y = oy; q.bounce--; s.ev.push({ t: 'puff', x: q.x, y: q.y, k: q.k }); }
    const splash = !!SPLASH[q.k];
    let hit = q.t <= 0 || (!q.ghost && solid(q.x, q.y));
    if (q.ghost && (q.x < -50 || q.y < -50 || q.x > W + 50 || q.y > H + 50)) return false;
    if (!hit) for (const o of foes(s, q.o)) {
      if (bodyDist(o, q) > o.r + q.r || q.hits?.includes(o.key)) continue;
      if (o.p && o.e.guard > 0) {
        const a = o.e.in.a, v = Math.hypot(q.vx, q.vy) * 1.15;
        q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v; q.o = o.j; q.t = 1.2; if (q.hits) q.hits = []; q.dmg *= 1.2;
        s.ev.push({ t: 'deflect', i: o.j, x: q.x, y: q.y }); return true;
      }
      if (o.p && o.e.inv > 0) continue;
      if (!splash) {
        const freeze = q.k === 'lance' && o.e.slow > 0 ? 1.1 : 0;
        damage(s, o.e, q.dmg, q.o, q.k); push(o.e, Math.atan2(q.vy, q.vx), q.push || 60); afflict(o.e, q.stun || freeze, q.slow || (q.k === 'lance' ? 1.5 : 0));
        if (q.k === 'hook') { const by = s.f[q.o], d = dist(by, o); push(o.e, Math.atan2(by.y - o.y, by.x - o.x), Math.max(0, d - 60) * 6); afflict(o.e, 0.45, 0.8); s.ev.push({ t: 'hooked', x: o.x, y: o.y }); }
        if (q.hits) { q.hits.push(o.key); s.ev.push({ t: 'puff', x: q.x, y: q.y, k: q.k }); continue; }
      }
      hit = true; break;
    }
    if (!hit) return true;
    if (splash) {
      boom(s, q.x, q.y, SPLASH[q.k], q.dmg, q.o, q.k === 'fireball' ? 'fire' : 'rocket');
      if (q.k === 'fireball') zone(s, 'fire', q.x - q.vx * DT, q.y - q.vy * DT, 72, 3.2, q.o);
    } else s.ev.push({ t: 'puff', x: q.x, y: q.y, k: q.k });
    return false;
  });
}

function zones(s) {
  const list = s.zones; s.zones = [];
  for (const z of list) {
    z.t -= DT;
    if (z.raid) { if (z.t > 0) s.zones.push(z); else land(s, z); continue; } // a warning from the raid dragon
    if (z.k === 'fire') {
      if ((z.n -= DT) <= 0) { z.n = 0.2; for (const o of foes(s, z.o)) if (dist(o, z) < z.r + 8) { damage(s, o.e, 2.6, z.o, 'fire'); ignite(o.e, 1, z.o); } }
      if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'ice' || z.k === 'hands' || z.k === 'blizzard' || z.k === 'bubble') {
      if ((z.n -= DT) <= 0) { z.n = 0.25; for (const o of foes(s, z.o)) if (dist(o, z) < z.r + 8) { afflict(o.e, 0, 0.6); if (z.k !== 'ice') damage(s, o.e, z.k === 'hands' ? 3 : z.k === 'bubble' ? 2.6 : 4.6, z.o, z.k === 'hands' ? 'soul' : z.k === 'bubble' ? 'time' : 'ice'); } }
      if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'mark' || z.k === 'venom') { if (ground(s, z)) s.zones.push(z);
    } else if (z.k === 'totem') {
      if ((z.n -= DT) <= 0) { z.n = 0.5; s.f.forEach((f, j) => { if (f.dead <= 0 && side(s, j) === side(s, z.o) && dist(f, z) < z.r + 10) f.hp = Math.min(f.max, f.hp + 4); }); }
      if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'thunder' || z.k === 'feast') { // these follow whoever cast them
      const f = s.f[z.o]; if (f.dead > 0) continue; z.x = f.x; z.y = f.y;
      if ((z.n -= DT) <= 0) {
        const near = foes(s, z.o).filter((o) => dist(o, z) < z.r + o.r && !(o.e.inv > 0));
        if (z.k === 'feast') { z.n = 0.25; for (const o of near) { damage(s, o.e, 6, z.o, 'blood'); s.ev.push({ t: 'drain', x: o.x, y: o.y, tx: f.x, ty: f.y }); } }
        else { z.n = 0.36; const o = near[Math.floor(rand(s) * near.length)]; if (o) { damage(s, o.e, 13, z.o, 'zap'); s.ev.push({ t: 'zap', x: o.x, y: o.y, pts: [[o.x + 40, o.y - 420], [o.x, o.y - 10]] }); } }
      }
      if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'eclipse') { // three cuts, the last one hardest
      if ((z.n -= DT) <= 0) { const last = z.c === 2; z.n = 0.4; s.ev.push({ t: 'eclipse', x: z.x, y: z.y, r: z.r, c: z.c++ }); burst(s, z.x, z.y, z.r, z.o, (o, a) => { damage(s, o.e, last ? 34 : 19, z.o, 'moon'); if (last) { push(o.e, a, 420); afflict(o.e, 0.5, 1); } else { push(o.e, a + Math.PI, Math.hypot(o.x - z.x, o.y - z.y) * 2); afflict(o.e, 0, 0.7); } }); }
      if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'trap') {
      const o = z.t < 29.3 && foes(s, z.o).find((q) => dist(q, z) < z.r + q.r - 6 && !(q.e.inv > 0));
      if (o) { damage(s, o.e, 22, z.o, 'trap'); o.e.tough = 0; afflict(o.e, 1.3, 2); s.ev.push({ t: 'snap', x: z.x, y: z.y }); } else if (z.t > 0) s.zones.push(z);
    } else if (z.k === 'jack') {
      const o = z.t < 24.5 && foes(s, z.o).find((q) => dist(q, z) < z.r + q.r + 4 && !(q.e.inv > 0));
      if (o) { s.ev.push({ t: 'pop', x: z.x, y: z.y }); burst(s, z.x, z.y, 90, z.o, (q, a) => { damage(s, q.e, 25, z.o, 'ball'); q.e.tough = 0; afflict(q.e, 1, 1.5); push(q.e, a, 200); }); } else if (z.t > 0) s.zones.push(z);
    } else if (z.t > 0) s.zones.push(z);
    else if (z.k === 'sky') continue; // only a warning; the landing does the damage
    else if (z.k === 'roots') { s.ev.push({ t: 'roots', x: z.x, y: z.y, r: z.r }); burst(s, z.x, z.y, z.r, z.o, (o) => { damage(s, o.e, 24, z.o, 'thorn'); afflict(o.e, 1.1, 1.8); }); }
    else if (z.k === 'spike') { s.ev.push({ t: 'spike', x: z.x, y: z.y }); burst(s, z.x, z.y, z.r, z.o, (o) => { damage(s, o.e, 17, z.o, 'stone'); afflict(o.e, 0.8, 1); }); }
    else if (z.k === 'quake') { s.ev.push({ t: 'quake', x: z.x, y: z.y, r: z.r }); burst(s, z.x, z.y, z.r, z.o, (o, a) => { damage(s, o.e, 27, z.o, 'stone'); push(o.e, a, 160); afflict(o.e, 0.5, 1.5); }); }
    else if (z.k === 'stop') { s.ev.push({ t: 'stop', x: z.x, y: z.y, r: z.r }); burst(s, z.x, z.y, z.r, z.o, (o) => { damage(s, o.e, 34, z.o, 'time'); o.e.tough = 0; afflict(o.e, 1.7, 2.5); }); }
    else if (z.k === 'slam' || z.k === 'cone' || z.k === 'lane') strikeZone(s, z);
    else if (z.k === 'magnet') { s.ev.push({ t: 'magnet', x: z.x, y: z.y, r: z.r }); burst(s, z.x, z.y, z.r, z.o, (o, a) => { damage(s, o.e, 18, z.o, 'rocket'); push(o.e, a + Math.PI, Math.hypot(o.x - z.x, o.y - z.y) * 5); afflict(o.e, 0, 1.8); }); }
    else if (z.k === 'bolt') { s.ev.push({ t: 'zap', x: z.x, y: z.y, r: z.r, pts: [[z.x + 50, z.y - 500], [z.x, z.y]] }); burst(s, z.x, z.y, z.r, z.o, (o) => { damage(s, o.e, 22, z.o, 'zap'); afflict(o.e, 0.9, 0); }); }
    else if (z.k === 'keg') boom(s, z.x, z.y, z.r, 52, z.o, 'rocket', 650);
    else if (z.k === 'flash') { s.ev.push({ t: 'boom', x: z.x, y: z.y, r: z.r, k: 'flash' }); burst(s, z.x, z.y, z.r, z.o, (o) => { damage(s, o.e, 13, z.o, 'rocket'); afflict(o.e, 1.1, 0); }); }
    else if (z.k === 'holy') { const f = s.f[z.o]; s.ev.push({ t: 'holy', x: z.x, y: z.y, r: z.r }); burst(s, z.x, z.y, z.r, z.o, (o, a) => { damage(s, o.e, 58, z.o, 'holy'); push(o.e, a, 300); afflict(o.e, 0.6, 0); }); if (f.dead <= 0) f.hp = Math.min(f.max, f.hp + 55); }
    else if (z.k === 'strike') boom(s, z.x, z.y, z.r, 30, z.o, 'rocket', 260);
    else { boom(s, z.x, z.y, z.r, 88, z.o, 'fire', 700); s.zones.push({ id: s.id++, k: 'fire', x: z.x, y: z.y, r: 120, t: 4, o: z.o, n: 0 }); }
  }
}

function minions(s) {
  for (const m of s.minions) {
    m.t -= DT; m.cd = down(m.cd); m.sw = down(m.sw);
    m.slow = down(m.slow); m.stun = down(m.stun); m.tough = down(m.tough);
    if (m.burn > 0) { m.burn = down(m.burn); damage(s, m, 8 * DT, m.burnBy, 'burn'); }
    if (m.stun > 0 || m.hp <= 0) continue;
    const [, speed, , hurt, every] = KINDS[m.k], smash = m.k === 'giant' || m.k === 'ogre';
    if (m.k === 'decoy') { m.x += (Math.cos(m.a) * speed + m.kx) * DT; m.y += (Math.sin(m.a) * speed + m.ky) * DT; m.kx *= 0.88; m.ky *= 0.88; collide(m, 18); continue; }
    if (m.k === 'turret' || m.k === 'mega') { // turrets stay put and shoot whoever is closest
      const o = visible(s, m.o).filter((q) => dist(q, m) < KINDS[m.k][2] && !(q.e.inv > 0) && !asleep(q) && clear(m, q)).sort((a, b) => dist(a, m) - dist(b, m))[0]; m.kx = m.ky = 0;
      if (o) { m.a = Math.atan2(o.y - m.y, o.x - m.x); if (m.cd <= 0) { m.cd = every; m.sw = 0.1; if (m.k === 'mega') shoot(s, m, m.o, 'rocket', m.a, 560, 1, hurt, 9); else shoot(s, m, m.o, 'bullet', m.a + (rand(s) - 0.5) * 0.12, 800, 0.5, hurt, 5); s.ev.push({ t: 'gun', i: -1, x: m.x, y: m.y, a: m.a }); } }
      continue;
    }
    if (m.o === -1 && monster(s, m, rand)) { m.kx *= 0.88; m.ky *= 0.88; if (m.k !== 'dragon' && m.k !== 'king' && m.k !== 'morrakh' && !m.free) { m.x += m.kx * DT; m.y += m.ky * DT; collide(m, 14); } continue; }
    const best = pick(s, m, m.o === -1 ? (m.k === 'sapper' ? 90 : 230) : 900), owner = s.f[m.o];
    const to = best && (m.o === -1 || dist(best, m) < 900) ? best : owner && owner.dead <= 0 && dist(owner, m) > 90 ? owner : null;
    if (to) {
      const reach = best ? reachOf(m, best) : 0, near = best && dist(best, m) < reach && (best.key === 'c' || clear(m, best)), go = near ? to : walk(m, to);
      m.a = Math.atan2(go.y - m.y, go.x - m.x);
      if (near) {
        if (m.cd <= 0) {
          m.cd = every; m.sw = 0.25;
          for (const o of smash ? foes(s, m.o) : [best]) if (dist(o, m) < reachOf(m, o) + 6) { damage(s, o.e, hurt, m.o, 'minion'); push(o.e, m.a, smash ? 480 : 90); }
          if (smash) s.ev.push({ t: 'stomp', x: m.x + Math.cos(m.a) * 40, y: m.y + Math.sin(m.a) * 40 });
        }
      } else { const v = speed * (m.slow > 0 ? 0.5 : 1); m.x += Math.cos(m.a) * v * DT; m.y += Math.sin(m.a) * v * DT; }
    }
    m.kx *= 0.88; m.ky *= 0.88; m.x += m.kx * DT; m.y += m.ky * DT;
    for (const o of s.minions) if (o !== m) { const d = dist(o, m) || 1, w = 26 - d; if (w > 0) { m.x += (m.x - o.x) / d * w * 0.2; m.y += (m.y - o.y) / d * w * 0.2; } }
    collide(m, smash ? 28 : 14);
  }
  const gone = s.minions.filter((m) => m.k === 'decoy' && (m.hp <= 0 || m.t <= 0)); for (const m of gone) { m.hp = 0; boom(s, m.x, m.y, 105, 32, m.o, 'rocket', 480); }
  s.minions = s.minions.filter((m) => { if (m.hp > 0 && m.t > 0) return true; if (m.k === 'decoy') return false; s.ev.push({ t: 'bones', x: m.x, y: m.y, big: m.k === 'giant' || m.k === 'ogre' || BULKY.includes(m.k) || m.k === 'dragon' || m.k === 'king' || m.k === 'mega', k: m.k, id: m.id }); return false; });
}
