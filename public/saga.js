// How a quest plays out inside the shared simulation: stages, waves, the gate between them, and the monsters only found in story mode.
import { W, H, HEALS, useMap, collide, walk, clear, wall, CELL, MAPS } from './map.js';
import { DT, foes, damage, push, zone, shoot } from './sim.js';
import { KINDS, spawn, pick, near } from './modes.js';
import { questOf, FOES } from './story.js';

export const GATE = { x: W - 75, y: H / 2, r: 95 };
const START = (i, n) => ({ x: 90 + ((i * 2) % 3) * 85, y: H / 2 + (i - (n - 1) / 2) * 75 });
export const stageOf = (s) => questOf(s.story.id).stages[s.story.stage];
const BOSS = { K: 'king', D: 'morrakh' }; // a boss comes alone, and the quest ends with it
const wake = (p) => { p.dead = 0.01; p.saved = true; }; // the simulation gets them up where they are

export function begin(s) {
  s.t = 4; s.mdmg = s.story.hard ? 1.2 : 0.8; s.mhp = s.story.hard ? 1.3 : 1;
  Object.assign(s.story, { stage: 0, wave: 0, open: false, hold: 0, rest: 1.2, lives: s.story.hard ? 1 : 2, angry: false }); s.map = stageOf(s).map;
  s.f.forEach((p, i) => { Object.assign(p, START(i, s.f.length)); p.max = p.base = Math.round(p.base * (p.vit ?? 1)); p.hp = p.max; if (p.perk) p.up = [...p.perk]; });
}
function enter(s) {
  s.map = stageOf(s).map; useMap(s.map); s.heals = HEALS.map(() => 0); s.zones = []; s.shots = []; s.minions = [];
  s.f.forEach((p, i) => { Object.assign(p, START(i, s.f.length), { vx: 0, vy: 0, kx: 0, ky: 0, dash: 0, air: 0, hist: [] }); if (p.dead > 0) wake(p); else p.hp = Math.min(p.max, p.hp + p.max * 0.4); });
  Object.assign(s.story, { wave: 0, open: false, hold: 0, rest: 1.6 }); s.ev.push({ t: 'stage', n: s.story.stage }, { t: 'line', n: 's' + s.story.stage });
}
function wave(s, letters, rand) {
  const n = s.f.length, total = BOSS[letters] ? 1 : Math.max(2, Math.round(letters.length * (0.75 + 0.45 * n)));
  for (let i = 0; i < total; i++) {
    const k = FOES[letters[i % letters.length]], q = { x: W * 0.62, y: H / 2 };
    if (!BOSS[letters]) for (let tries = 0; tries < 25; tries++) { q.x = W * 0.36 + rand(s) * (W * 0.58); q.y = 390 + rand(s) * (H - 780); if (!wall(Math.floor(q.x / CELL), Math.floor(q.y / CELL)) && s.f.every((p) => near(p, q) > 380)) break; }
    collide(q, 20); spawn(s, k, q.x, q.y, BOSS[letters] ? 0.42 + 0.58 * n : 1); if (k !== 'morrakh') s.ev.push({ t: 'raise', x: q.x, y: q.y, big: k === 'king' });
  }
}
// Runs every tick. Returns how the quest ended, or null.
export function quest(s, rand) {
  const st = s.story, q = questOf(st.id), stage = q.stages[st.stage];
  if (s.tick && st.rest > 0 && !st.said) { st.said = true; s.ev.push({ t: 'line', n: 's0' }); }
  if (s.f.every((p) => p.dead > 0)) {
    if (st.lives <= 0) return { team: false };
    st.lives--; s.f.forEach(wake); s.zones = s.zones.filter((z) => z.o !== -1); for (const m of s.minions) if (m.o === -1) { m.stun = 2; m.dash = 0; } s.ev.push({ t: 'second', n: st.lives }); return null;
  }
  if (st.open) {
    for (const p of s.f) if (p.dead <= 0) p.hp = Math.min(p.max, p.hp + p.max * 0.12 * DT);
    const up = s.f.filter((p) => p.dead <= 0), there = up.filter((p) => near(p, GATE) < GATE.r).length; // everyone together goes at once; otherwise the rest get a few seconds
    st.hold = there ? st.hold + (there === up.length ? DT * 5 : DT) : 0;
    if (st.hold >= 5) { st.stage++; enter(s); }
    return null;
  }
  if (st.rest > 0) { if ((st.rest -= DT) <= 0) { st.rest = 0; wave(s, stage.waves[st.wave++], rand); } return null; }
  if (s.minions.some((m) => m.o === -1 && (!BOSS[stage.waves[0]] || m.k === BOSS[stage.waves[0]]))) return null;
  if (st.wave < stage.waves.length) { st.rest = 1; return null; }
  if (st.stage === q.stages.length - 1) return { team: true };
  st.open = true; s.f.forEach((p) => { if (p.dead > 0) wake(p); }); s.ev.push({ t: 'gate' });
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
