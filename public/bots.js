import { GO, UP, DOWN, LEFT, RIGHT, FIRE, Q, E, ULT, SK_W, E_AIMED, CLASSES, visible } from './sim.js';
import { objective, inZone, coop, PICKS } from './modes.js';
import { dodge } from './raid.js';
import { MINI } from './horde.js';
import { HEALS, useMap, avoid, clear, walk } from './map.js';
export const BOT_NAMES = ['Grimble', 'Ash', 'Mordo', 'Quill', 'Vex', 'Thistle', 'Brakka', 'Sable'];
// Beginner, Easy, Normal, Hard. err: aim error in radians. think: seconds between decisions.
export const SKILL = [
  { err: 0.5, think: 0.8, skill: 0.16, fire: 0.38, kind: 200 },
  { err: 0.42, think: 0.65, skill: 0.26, fire: 0.45, kind: 120 },
  { err: 0.32, think: 0.5, skill: 0.4, fire: 0.6, kind: 40 },
  { err: 0.07, think: 0.16, skill: 0.95, fire: 1, kind: 0 },
];
// Per class: distance to keep, attack reach, shot speed, then when to use Q, W, E and R.
// d is the distance to the target, inc means a shot is incoming, low means badly hurt.
const AI = [
  [340, 560, 880, ({ d }) => d > 90 && d < 480, ({ d }) => d < 350, ({ d, low }) => low || d < 130, ({ d }) => d < 480],
  [60, 105, 9999, ({ inc }) => inc, ({ d }) => d < 110, ({ d }) => d > 80 && d < 270, ({ d }) => d < 280],
  [330, 560, 470, ({ d }) => d < 600, ({ d }) => d < 440, ({ d }) => d < 130, ({ d }) => d < 480],
  [130, 215, 9999, ({ d }) => d > 60 && d < 480, ({ d }) => d < 115, ({ d }) => d > 180 && d < 380, ({ d }) => d < 480],
  [300, 540, 620, ({ d }) => d < 540, ({ d }) => d < 130, ({ d, low }) => low || d < 120, ({ d }) => d < 480],
  [430, 800, 980, ({ d }) => d < 400, ({ d }) => d < 260, ({ d }) => d < 140, ({ d }) => d < 900],
  [60, 108, 9999, ({ d }) => d < 480, ({ d, inc, low }) => d < 240 || inc || low, ({ d }) => d > 90 && d < 280, ({ d }) => d < 170],
  [55, 88, 9999, ({ d }) => d < 170, ({ d, low }) => low || (d > 150 && d < 420), ({ d }) => d > 110 && d < 340, ({ d, weak }) => d < 480 && weak],
  [170, 330, 800, ({ d }) => d < 430, ({ d }) => d < 420, ({ d, low }) => low || d < 90, ({ d }) => d < 440],
  [240, 345, 9999, ({ hurt }) => hurt, ({ d }) => d < 420, ({ d }) => d > 90 && d < 250, ({ d }) => d < 290],
  [290, 450, 900, ({ d }) => d > 110 && d < 450, ({ d }) => d < 300, ({ d, low }) => low || d < 100, ({ d }) => d < 600],
  [56, 92, 9999, ({ d }) => d < 480, ({ d, low, inc }) => d < 130 && (low || inc), ({ d }) => d > 120 && d < 330, ({ d }) => d < 190],
  [260, 480, 720, ({ d }) => d < 430, ({ hurt }) => hurt, ({ d, low }) => low || d < 110, ({ d }) => d < 260],
  [250, 360, 640, ({ d }) => d < 420, ({ low }) => low, ({ d, low }) => low || d < 100, ({ d }) => d < 250],
  [70, 110, 9999, ({ d }) => d < 430, ({ d }) => d > 80 && d < 220, ({ d, inc }) => (d > 90 && d < 270) || inc, ({ d }) => d < 430],
  [280, 560, 640, ({ d }) => d < 230, ({ d }) => d < 330, ({ d }) => d > 200 && d < 420, ({ d }) => d < 260],
  [125, 155, 9999, ({ d }) => d < 600, ({ d }) => d < 190, ({ d }) => d > 170 && d < 340, ({ d }) => d < 600],
  [60, 106, 9999, ({ d }) => d < 480, ({ d }) => d < 330, ({ d }) => d > 90 && d < 270, ({ d }) => d < 230],
];

export function bot(s, i, m) {
  useMap(s.map);
  let [range, reach, speed, useQ, useW, useE, useR] = AI[s.f[i].cls];
  const p = s.f[i], k = SKILL[p.level] ?? SKILL[1], out = { b: 0, a: p.in.a, d: p.in.d, g: 0 };
  if (s.phase !== 'fight' || p.dead > 0) return out;
  if (p.form > 0) [range, reach] = [60, 112]; // bears bite
  if (p.offer.length && s.tick % 40 === i * 7) out.b |= PICKS[Math.floor(Math.random() * 3)];
  m.t = (m.t ?? 0) - 1 / 60;
  if (m.t <= 0) {
    m.t = k.think * (0.6 + Math.random() * 0.8);
    m.err = (Math.random() - 0.5) * 2 * k.err; m.side = Math.random() < 0.5 ? 1 : -1;
    m.fire = Math.random() < k.fire; m.use = Math.random() < k.skill;
    m.seen = null; let best = Infinity;
    for (const o of visible(s, i)) {
      if (o.p && o.e.inv > 0.4) continue;
      const v = Math.hypot(o.x - p.x, o.y - p.y) * (clear(p, o) ? 1 : 1.6) + (o.p ? o.e.hp : o.e.k === 'decoy' ? 60 : 160) + (o.e.level === -1 ? k.kind : 0); // gentler bots would rather fight each other
      if (v < best) { best = v; m.seen = o.key; }
    }
  }
  const t = visible(s, i).find((o) => o.key === m.seen), worthy = t && (t.p || ['ogre', 'dragon', 'king', 'morrakh', 'yeti', 'magma', 'warden'].includes(t.e.k) || MINI[t.e.k] || (s.crystal && visible(s, i).filter((o) => Math.hypot(o.x - p.x, o.y - p.y) < 300).length > 5)), low = p.hp < p.max * 0.4;
  let go = null, hop = false;
  if (low) { let bd = 900; HEALS.forEach((h, n) => { const d = Math.hypot(h.x - p.x, h.y - p.y); if (s.heals[n] <= 0 && d < bd) { bd = d; go = h; } }); }
  if (t) {
    const d = Math.max(20, Math.hypot(t.x - p.x, t.y - p.y) - (t.e.k === 'morrakh' ? t.r - 20 : 0)), see = clear(p, t), lead = d / speed * k.skill;
    out.a = Math.atan2(t.y + (t.e.vy || 0) * lead - p.y, t.x + (t.e.vx || 0) * lead - p.x) + m.err; out.d = d;
    if (see) {
      if (d < reach && m.fire && !(p.veil > 0 && d > 80)) out.b |= FIRE;
      if (m.use) {
        const c = { d, low, hurt: p.hp < p.max * 0.7, inc: s.shots.some((q) => q.o !== i && Math.hypot(q.x - p.x, q.y - p.y) < 150), weak: t.e.hp < t.e.max * 0.45 };
        if (useQ(c)) out.b |= Q;
        if (useW(c)) out.b |= SK_W;
        if (worthy && useR(c)) out.b |= ULT;
        if (useE(c) && p.cd[3] <= 0) { out.b |= E; hop = !E_AIMED.includes(p.cls); if (p.cls === 2 || p.cls === 13) { out.a += Math.PI; out.d = 260; out.b &= ~FIRE; } }
      }
    }
    if (!go) {
      if (!see || d > range + 40) go = walk(p, t);
      else { const a = Math.atan2(p.y - t.y, p.x - t.x) + m.side * (d < range - 60 ? 0.6 : 1.5); go = { x: p.x + Math.cos(a) * 100, y: p.y + Math.sin(a) * 100 }; }
    } else go = walk(p, go);
  } else if (go) go = walk(p, go);
  // Do what the mode asks for, unless hurt or already busy with someone close.
  const job = !low && objective(s, i);
  if (job && Math.hypot(job.x - p.x, job.y - p.y) > job.r && (job.urgent || !t || Math.hypot(t.x - p.x, t.y - p.y) > 520)) go = walk(p, job);
  if (p.level !== 0) for (const z of s.zones) if (z.o !== i && 'strike slam meteor cone lane keg bolt magnet roots spike quake sky stop eclipse mark venom'.includes(z.k) && coop(s) === (z.o === -1) && inZone(z, p)) {
    const side = z.k === 'cone' || z.k === 'lane' || z.sh === 'cone' || z.sh === 'lane' ? z.a + (Math.sin(Math.atan2(p.y - z.y, p.x - z.x) - z.a) > 0 ? 1.57 : -1.57) : Math.atan2(p.y - z.y, p.x - z.x);
    go = { x: p.x + Math.cos(side) * 100, y: p.y + Math.sin(side) * 100 };
  }
  const flee = (s.raid || (s.story && s.zones.some((z) => z.raid))) && dodge(s, p, k.react ?? [0.85, 0.6, 0.42, 0.22][p.level] ?? 0.4); // the raid dragon's shapes
  if (flee) { go = flee.stay ? null : flee; if (flee.soon && m.use && p.cd[3] <= 0 && !E_AIMED.includes(p.cls)) { out.b |= E; hop = true; } }
  if (go) {
    let a = Math.atan2(go.y - p.y, go.x - p.x);
    a += [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1].find((v) => !avoid(p.x + Math.cos(a + v) * 48, p.y + Math.sin(a + v) * 48)) ?? 0; // never stroll into lava
    const x = Math.cos(a), y = Math.sin(a);
    out.b |= (x > 0.38 ? RIGHT : x < -0.38 ? LEFT : 0) | (y > 0.38 ? DOWN : y < -0.38 ? UP : 0);
    if (s.story?.open) { out.b |= GO; out.g = a; } // steer exactly, so nobody catches on a corner on the way to the gate
    if (hop) out.a = a;
  }
  out.b &= ~(m.last & (Q | SK_W | E | ULT)); m.last = out.b; // re-press instead of holding
  return out;
}
