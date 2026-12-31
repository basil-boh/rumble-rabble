// How a quest plays out inside the shared simulation: the places it goes through, the monsters that live there, the gate between them, and the monsters only found in story mode.
import { W, H, HEALS, MAP, useMap, collide, walk, clear, wall, CELL, MAPS } from './map.js';
import { DT, foes, damage, push, zone, shoot } from './sim.js';
import { KINDS, spawn, pick, near } from './modes.js';
import { questOf, FOES } from './story.js';

export const GATE = { get x() { return MAPS[MAP].gate?.[0] ?? W - 75; }, get y() { return MAPS[MAP].gate?.[1] ?? H / 2; }, r: 95 }; // of the place in use
const START = (i, n) => { const [x, y] = MAPS[MAP].start ?? [90, H / 2]; return { x: x + ((i * 2) % 3) * 85, y: y + (i - (n - 1) / 2) * 75 }; };
export const stageOf = (s) => questOf(s.story.id).stages[s.story.stage];
const BOSS = { K: 'king', D: 'morrakh' }; // a boss is alone, and the quest ends with it
const wake = (p) => { p.dead = 0.01; p.saved = true; }; // the simulation gets them up where they are

// Monsters stand in their own spot and come back a while after they are beaten. Most mind their own business until somebody hurts them; these go for anyone who comes this close.
export const HOT = { wolf: 215, ogre: 190, sapper: 200, jackal: 215, ghost: 230, yeti: 200, magma: 220, warden: 210 };
const TOUGH = { ogre: 1.25, shaman: 1.6, yeti: 1.25, magma: 1.25, warden: 1.25 }, ORDER = 'gacinmwsjhlovyr', ROAM = 370, LOSE = 380; // they fight one or two at a time, so each can take more. They go no further than ROAM from home, and give up when everyone has been further than LOSE from it, without hurting them, for a moment
const boss = (s) => BOSS[stageOf(s).mobs];
const FRESH = { stage: 0, open: false, hold: 0, beaten: 0, goal: 0, camps: [] };

export function begin(s, rand) {
  s.t = 4; s.mdmg = s.story.hard ? 1.35 : 0.95; s.mhp = s.story.hard ? 1.3 : 1;
  Object.assign(s.story, FRESH, { rest: 1.2, lives: s.story.hard ? 1 : 2, angry: false }); s.map = stageOf(s).map; useMap(s.map);
  s.f.forEach((p, i) => { Object.assign(p, START(i, s.f.length)); p.max = p.base = Math.round(p.base * (p.vit ?? 1)); p.hp = p.max; if (p.perk) p.up = [...p.perk]; });
  settle(s, rand);
}
function enter(s, rand) {
  s.map = stageOf(s).map; useMap(s.map); s.heals = HEALS.map(() => 0); s.zones = []; s.shots = []; s.minions = [];
  s.f.forEach((p, i) => { Object.assign(p, START(i, s.f.length), { vx: 0, vy: 0, kx: 0, ky: 0, dash: 0, air: 0, hist: [] }); if (p.dead > 0) wake(p); else p.hp = Math.min(p.max, p.hp + p.max * 0.4); });
  Object.assign(s.story, FRESH, { stage: s.story.stage, rest: 1.6 }); s.ev.push({ t: 'stage', n: s.story.stage }, { t: 'line', n: 's' + s.story.stage }); settle(s, rand);
}
// Everyone who lives here, spread out from the road to the gate, the calm ones first.
function settle(s, rand) {
  const st = s.story, n = s.f.length, mobs = stageOf(s).mobs; if (boss(s)) return;
  st.goal = Math.round(mobs.length * (0.7 + 0.3 * n)); const total = Math.min(11, Math.round(mobs.length * (0.85 + 0.15 * n))), list = Array.from({ length: total }, (_, i) => mobs[i % mobs.length]).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  st.camps = list.map((l) => ({ k: FOES[l], id: 0, back: 0 })); st.camps.forEach((c, i) => {
    let best = null, bd = -1; const hill = MAPS[MAP].tall && START(0, 1);
    for (let t = 0; t < 40; t++) {
      const q = { x: 540 + (i + 0.5 + (rand(s) - 0.5) * 1.6) / total * 1020, y: 415 + rand(s) * 370 }; if (hill) { q.x = 70 + rand(s) * (W - 140); q.y = 80 + rand(s) * (H - 160); if (near(q, hill) < 420 || near(q, GATE) < 190) continue; } if (wall(Math.floor(q.x / CELL), Math.floor(q.y / CELL)) || (!hill && q.x > GATE.x - 170)) continue; collide(q, 30);
      const d = Math.min(400, ...st.camps.slice(0, i).map((o) => near(o, q)), ...HEALS.map((h) => near(h, q) * 1.6)); if (d > bd) { bd = d; best = q; }
    }
    Object.assign(c, best ?? { x: 900, y: H / 2 }); rise(s, c);
  });
}
function rise(s, c) { spawn(s, c.k, c.x, c.y, TOUGH[c.k] ?? 1.8); const m = s.minions.at(-1); Object.assign(m, { home: { x: c.x, y: c.y }, foe: [], calm: 1.2, lost: 0, a: m.id % 2 ? Math.PI : 0 }); c.id = m.id; c.back = 0; }
// Somebody hurt it, or came too close.
export function anger(s, m, j) { if (m.away) return; m.lost = 0; if (m.foe.includes(j)) return; if (!m.foe.length) s.ev.push({ t: 'alert', x: m.x, y: m.y, id: m.id, k: m.k }); m.foe.push(j); m.lost = 0; }
// At its own spot, until there is someone to fight. Returns false when there is.
export function idle(s, m) {
  if (m.calm > 0) m.calm -= DT; m.foe = m.foe.filter((j) => s.f[j]?.dead <= 0);
  if (m.foe.length && (near(m, m.home) > ROAM || (m.lost = m.foe.some((j) => near(s.f[j], m.home) < LOSE) ? 0 : m.lost + DT) > 1.8)) { m.foe = []; m.away = true; } // it walks all the way home before it minds anyone again
  if (m.away && near(m, m.home) <= 14) { m.away = false; m.calm = 0.8; }
  if (!m.foe.length && !m.away && HOT[m.k] && m.calm <= 0) { const j = s.f.findIndex((p) => p.dead <= 0 && p.veil <= 0 && p.inv <= 0 && near(p, m) < HOT[m.k] && clear(p, m)); if (j >= 0) anger(s, m, j); }
  if (m.foe.length) return false;
  if (near(m, m.home) > 14) { const go = walk(m, m.home), v = KINDS[m.k][1] * 1.7 * (m.slow > 0 ? 0.5 : 1); m.a = Math.atan2(go.y - m.y, go.x - m.x); m.x += Math.cos(m.a) * v * DT; m.y += Math.sin(m.a) * v * DT; }
  else m.a = Math.floor(s.tick / 260 + m.id * 0.37) % 2 ? Math.PI : 0; // looks around now and then
  m.hp = Math.min(m.max, m.hp + m.max * 0.3 * DT); return true;
}
// Runs every tick. Returns how the quest ended, or null.
export function quest(s, rand) {
  const st = s.story, q = questOf(st.id), who = boss(s);
  if (s.tick && !st.said) { st.said = true; s.ev.push({ t: 'line', n: 's0' }); }
  if (who) {
    if (s.f.every((p) => p.dead > 0)) { // only a boss can end a quest
      if (st.lives <= 0) return { team: false };
      st.lives--; s.f.forEach(wake); s.zones = s.zones.filter((z) => z.o !== -1); for (const m of s.minions) if (m.o === -1) { m.stun = 2; m.dash = 0; } s.ev.push({ t: 'second', n: st.lives }); return null;
    }
    if (st.rest > 0) { if ((st.rest -= DT) <= 0) { st.rest = 0; const x = { x: W * 0.62, y: H / 2 }; collide(x, 20); spawn(s, who, x.x, x.y, 0.42 + 0.58 * s.f.length); if (who === 'king') s.ev.push({ t: 'raise', x: x.x, y: x.y, big: true }); } return null; }
    return s.minions.some((m) => m.k === who) ? null : { team: true };
  }
  st.rest = Math.max(0, st.rest - DT);
  for (const p of s.f) if (p.dead <= 0 && p.hurt > 4) p.hp = Math.min(p.max, p.hp + p.max * 0.07 * DT); // catch your breath between fights
  if (!s.guess) for (const c of st.camps) { // the server says who is beaten and who is back
    if (c.back > 0) { if ((c.back -= DT) <= 0) { rise(s, c); s.ev.push({ t: 'pop', x: c.x, y: c.y }); } continue; }
    const b = s.ev.find((e) => e.t === 'bones' && e.id === c.id); if (!b) continue;
    c.back = 15 - s.f.length; st.beaten++; s.ev.push({ t: 'loot', x: b.x, y: b.y, k: c.k, rich: rand(s) < 0.1 });
    if (!st.open && st.beaten >= st.goal) { st.open = true; s.f.forEach((p) => { if (p.dead > 0) wake(p); }); s.ev.push({ t: 'gate', last: st.stage === q.stages.length - 1 }); }
  }
  if (!st.open) return null;
  const up = s.f.filter((p) => p.dead <= 0), there = up.filter((p) => near(p, GATE) < GATE.r).length; // everyone together goes at once; otherwise the rest get a few seconds
  st.hold = there ? st.hold + (there === up.length ? DT * 5 : DT) : 0;
  if (st.hold >= 5 && !s.guess) { if (st.stage === q.stages.length - 1) return { team: true }; st.stage++; enter(s, rand); }
  return null;
}

// Goblin shamans keep their distance, throw sparks, and mend whoever is hurt worst.
export function shaman(s, m) {
  const t = pick(s, m, 900); if (!t) return true; const d = near(m, t); m.a = Math.atan2(t.y - m.y, t.x - m.x);
  if ((m.busy -= DT) <= 0) {
    const o = s.minions.filter((q) => q !== m && q.o === -1 && q.hp > 0 && q.hp < q.max && near(q, m) < 330).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (o) { const n = Math.min(o.max - o.hp, o.k === 'ogre' ? 34 : 18); o.hp += n; m.busy = 3; m.sw = 0.4; s.ev.push({ t: 'mend', x: o.x, y: o.y, tx: m.x, ty: m.y }); }
  }
  if (d < 330 && clear(m, t)) { if (m.cd <= 0) { m.cd = KINDS.shaman[4]; m.sw = 0.3; shoot(s, m, -1, 'soul', m.a, 260, 2, KINDS.shaman[3], 8); } if (d > 190) return true; }
  const go = d < 190 ? { x: m.x * 2 - t.x, y: m.y * 2 - t.y } : walk(m, t), a = Math.atan2(go.y - m.y, go.x - m.x), v = KINDS.shaman[1] * (m.slow > 0 ? 0.5 : 1);
  m.x += Math.cos(a) * v * DT; m.y += Math.sin(a) * v * DT; return true;
}
// Grubnik. Everything he does is drawn on the ground first: a club slam, a bull rush, a leap, bombs, and a shout for help.
export function king(s, m, rand) {
  if (!m.up) { if (m.hp >= m.max && !s.f.some((p) => p.dead <= 0 && near(p, m) < 400)) { m.a = Math.PI; return; } m.up = true; m.cd = 1; s.ev.push({ t: 'roar', x: m.x, y: m.y }); } // he waits on his throne
  if (!s.story.angry && m.hp < m.max * 0.5) { s.story.angry = true; m.cd = 1.2; s.ev.push({ t: 'line', n: 'half' }, { t: 'roar', x: m.x, y: m.y }); for (let i = 0; i < 2 + s.f.length; i++) { const a = i * 1.3; const q = { x: m.x + Math.cos(a) * 150, y: m.y + Math.sin(a) * 150 }; collide(q, 18); spawn(s, i % 3 === 2 ? 'archer' : 'goblin', q.x, q.y); s.ev.push({ t: 'raise', x: q.x, y: q.y }); } }
  const angry = s.story.angry, t = pick(s, m, 2000);
  if (m.dash > 0) {
    m.dash -= DT; m.x += m.dx * DT; m.y += m.dy * DT; const hit = collide(m, 40); // running into a wall leaves him dizzy
    for (const o of foes(s, -1)) if (near(o, m) < 66 && !m.hits.includes(o.key)) { m.hits.push(o.key); damage(s, o.e, 26, -1, 'king'); push(o.e, Math.atan2(o.y - m.y, o.x - m.x), 700); }
    if (hit) { m.dash = 0; m.busy = 2.2; m.dizzy = 2.2; s.ev.push({ t: 'stomp', x: m.x, y: m.y }); }
  } else if (m.busy > 0) { m.busy -= DT; m.dizzy = Math.max(0, (m.dizzy || 0) - DT); m.hop = Math.max(0, (m.hop || 0) - DT); }
  else if (t) {
    const d = near(m, t); m.a = Math.atan2(t.y - m.y, t.x - m.x);
    if (d > 95) { const go = walk(m, t), a = Math.atan2(go.y - m.y, go.x - m.x), v = KINDS.king[1] * (angry ? 1.25 : 1) * (m.slow > 0 ? 0.65 : 1); m.x += Math.cos(a) * v * DT; m.y += Math.sin(a) * v * DT; }
    if (m.cd <= 0) {
      const n = m.n++ % 4; m.cd = (angry ? 1.5 : 2.3) * (s.story.hard ? 0.8 : 1); m.sw = 0.9; m.busy = 0.9;
      if (d < 150 && n !== 3) zone(s, 'slam', m.x, m.y, 165, 0.9, -1);
      else if (n === 0 || n === 1) { if (clear(m, t)) s.zones.push({ id: s.id++, k: 'lane', x: m.x, y: m.y, r: 560, a: m.a, t: 0.85, o: -1, n: m.id }); else leap(s, m, t); }
      else if (n === 2) leap(s, m, t);
      else for (const p of s.f) if (p.dead <= 0) for (let i = 0; i < (angry ? 3 : 2); i++) zone(s, 'strike', p.x + (i ? (rand(s) - 0.5) * 260 : 0), p.y + (i ? (rand(s) - 0.5) * 260 : 0), 82, 1.1 + i * 0.25, -1);
    }
  }
  m.x = Math.max(50, Math.min(W - 50, m.x)); m.y = Math.max(50, Math.min(H - 50, m.y)); collide(m, 30);
}
function leap(s, m, t) { m.hop = 1.05; m.busy = 1.25; const q = { x: t.x, y: t.y }; collide(q, 34); s.zones.push({ id: s.id++, k: 'slam', x: q.x, y: q.y, r: 150, t: 1.05, o: -1, n: m.id }); }
