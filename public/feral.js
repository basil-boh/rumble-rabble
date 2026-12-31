// The monsters of the lands beyond the valley: how each one fights. Anything heavy is drawn on the floor first and lands when that runs out, so it can always be walked out of.
import { W, H, collide, walk, clear } from './map.js';
import { DT, shoot } from './sim.js';
import { KINDS, pick, near } from './modes.js';
import { mark, charge, rest, fight, toward, leap, angle, turn } from './horde.js';

export const BULKY = ['yeti', 'magma', 'warden']; // big ones: hard to shove, and stuns last half as long
const step = (m, a, v) => { v *= m.slow > 0 ? 0.5 : 1; m.x += Math.cos(a) * v * DT; m.y += Math.sin(a) * v * DT; };
// Every blow: the picture swings while the shape on the floor fills up, and both land together.
const swing = (s, m, secs, cd) => { m.sw = 0.9; m.busy = secs + 0.25; m.cd = secs + cd * (s.story?.hard ? 0.8 : 1); };
const sees = (m, t) => m.free || clear(m, t), level = (m, t) => { const q = walk(m, t); return Math.hypot(q.x - t.x, q.y - t.y) < 1; }; // level: nothing in the way on foot, so a jump never strands them below a ledge

const MIND = {
  scarab(s, m, t, d) { // rolls straight at you, and is dizzy if it hits something
    if (d < 360 && d > 90 && m.cd <= 0 && sees(m, t)) { m.a = angle(m, t); swing(s, m, 0.7, 2.8); mark(s, m, 'dash', 'lane', m.x, m.y, 380, 0.7, 0, { a: m.a, w: 32, v: 700 }); } else fight(s, m, t);
  },
  jackal(s, m, t, d) { // two cuts, then a lunge
    if (m.cd > 0 || !sees(m, t) || d > 270) { if (d > 85) toward(m, t); else m.a = angle(m, t); return; }
    if (m.n % 3 === 2) { m.n++; m.a = angle(m, t); swing(s, m, 0.6, 1.5); mark(s, m, 'dash', 'lane', m.x, m.y, 250, 0.6, 0, { a: m.a, w: 26, v: 820 }); }
    else if (d < 105) { m.n++; m.a = angle(m, t); swing(s, m, 0.5, 0.75); mark(s, m, 'cut', 'cone', m.x, m.y, 130, 0.5, 14, { a: m.a, w: 0.75 }); } else toward(m, t);
  },
  yeti(s, m, t, d) { // the hammer freezes the ground, and he jumps further than anyone that size should
    if (m.cd <= 0 && sees(m, t)) {
      if (d < 150) { m.n++; m.a = angle(m, t); swing(s, m, 0.95, 1.4); mark(s, m, 'chill', 'ring', m.x + Math.cos(m.a) * 85, m.y + Math.sin(m.a) * 60, 118, 0.95, 23); return; }
      if (d < 340 && d > 190 && m.n % 2 === 1 && level(m, t)) { m.n++; m.a = angle(m, t); leap(s, m, t, 125, 23); m.cd = 2.8; return; }
    }
    if (d > 95) toward(m, t); else m.a = angle(m, t);
  },
  shard(s, m, t, d) { // three splinters of ice, or the antlers
    if (m.cd <= 0 && d < 370 && sees(m, t)) {
      m.a = angle(m, t); if (m.n++ % 3 === 2 && d > 100) { swing(s, m, 0.65, 2); mark(s, m, 'dash', 'lane', m.x, m.y, 360, 0.65, 0, { a: m.a, w: 30, v: 800 }); }
      else { m.sw = 0.5; m.cd = 2; m.busy = 0.35; for (const o of [-0.2, 0, 0.2]) shoot(s, m, -1, 'ice', m.a + o, 360, 1.2, 6, 8, { slow: 0.9 }); }
    } else if (d > 250 || !sees(m, t)) toward(m, t); else { m.a = angle(m, t); if (d < 140) step(m, m.a + Math.PI, KINDS.shard[1] * 0.7); }
  },
  knight(s, m, t, d) { // his shield stops most of what comes from the front, until he swings. He is slow to turn
    const close = d < 92 && sees(m, t), a = angle(m, close ? t : walk(m, t)), off = turn(a - m.a); m.a = turn(m.a + Math.max(-2.4 * DT, Math.min(2.4 * DT, off)));
    if (!close) step(m, a, KINDS.knight[1]); else if (m.cd <= 0 && Math.abs(off) < 0.6) { swing(s, m, 0.55, 1.3); mark(s, m, 'cut', 'cone', m.x, m.y, 125, 0.55, 15, { a: m.a, w: 0.7 }); }
  },
  ghost(s, m, t, d) { // floats through walls and over gaps, and is gone when you get close
    m.fade = Math.max(0, (m.fade || 0) - DT); m.a = angle(m, t);
    if (d < 95 && m.fade <= 0) { // she steps to your other side, never further from home than she may go
      m.fade = 5; const a = m.a + (m.id % 2 ? 0.5 : -0.5), q = { x: t.x + Math.cos(a) * 210, y: t.y + Math.sin(a) * 150 }; if (near(q, m.home) > 330) { q.x = m.home.x; q.y = m.home.y; }
      s.ev.push({ t: 'blink', x: m.x, y: m.y }); m.x = q.x; m.y = q.y; m.cd = Math.max(m.cd, 0.7); s.ev.push({ t: 'blink', x: m.x, y: m.y }); return;
    }
    if (m.cd <= 0 && d < 390) {
      if (m.n++ % 3 === 2) { swing(s, m, 0.9, 1.9); for (let i = 0; i < 2; i++) mark(s, m, 'grave', 'ring', t.x + (t.e.vx || 0) * i * 0.6, t.y + (t.e.vy || 0) * i * 0.6, 66, 0.9 + i * 0.35, 15); }
      else { m.sw = 0.5; m.cd = 2.1; shoot(s, m, -1, 'soul', m.a, 250, 2.2, KINDS.ghost[3], 8); }
    }
    if (d > 280) step(m, m.a, KINDS.ghost[1]); else if (d < 170) step(m, m.a + Math.PI, KINDS.ghost[1] * 0.8);
  },
  myco(s, m, t, d) { // one swing in three shakes his cap, and what falls out is not good for you
    if (m.cd > 0 || d > 110 || !sees(m, t)) { if (d > 80) toward(m, t); else m.a = angle(m, t); return; }
    m.a = angle(m, t); if (m.n++ % 3 === 2) { m.busy = 0.9; m.cd = 2.2; mark(s, m, 'venom', 'ring', m.x, m.y, 105, 0.8, 9); } else { swing(s, m, 0.65, 1.2); mark(s, m, 'cut', 'cone', m.x, m.y, 140, 0.65, 17, { a: m.a, w: 0.85 }); }
  },
  magma(s, m, t, d) { // the bite is long and straight. Keep away and it spits fire instead
    if (m.cd <= 0 && sees(m, t) && d < 420) {
      m.a = angle(m, t); if (d < 190 && m.n % 3 !== 2) { m.n++; swing(s, m, 0.6, 1.2); mark(s, m, 'bite', 'lane', m.x, m.y, 230, 0.6, 22, { a: m.a, w: 34 }); return; }
      m.n++; swing(s, m, 0.5, 2.3); for (let i = 0; i < 3; i++) mark(s, m, 'spit', 'ring', t.x + (t.e.vx || 0) * i * 0.4 + (i - 1) * 40, t.y + (t.e.vy || 0) * i * 0.4 + (i % 2) * 50, 62, 0.95 + i * 0.22, 14, { fx: m.x + Math.cos(m.a) * 40, fy: m.y - 60 }); return;
    }
    if (d > 150) toward(m, t); else m.a = angle(m, t);
  },
  warden(s, m, t, d) { // beats its wings to blow you away, then comes down on top of you
    if (m.cd <= 0 && sees(m, t)) {
      if (d < 200 && m.n % 2 === 0) { m.n++; m.a = angle(m, t); swing(s, m, 0.7, 1.3); mark(s, m, 'gust', 'cone', m.x, m.y, 270, 0.7, 9, { a: m.a, w: 0.55, push: 900 }); return; }
      if (d < 400 && m.n % 2 === 1 && level(m, t)) { m.n++; m.a = angle(m, t); leap(s, m, t, 112, 23); m.cd = 2.4; return; }
    }
    if (d > 80) toward(m, t); else if (m.cd > 0) m.a = angle(m, t); else fight(s, m, t);
  },
};
const LAND = { scarab: 15, jackal: 15, shard: 14 }; // what a charge does

// One monster's turn. Returns true if it is one of ours.
export function feral(s, m) {
  const f = MIND[m.k]; if (!f) return false; m.free = m.k === 'ghost' ? 1 : 0;
  if (!charge(s, m, LAND[m.k] ?? 15, 26, 1.4) && !rest(m)) { const t = pick(s, m, 1200); if (t) f(s, m, t, near(m, t)); }
  if (m.hop > 0) return true;
  for (const o of s.minions) if (o !== m) { const d = near(o, m) || 1, w = (BULKY.includes(m.k) ? 44 : 32) - d; if (w > 0) { m.x += (m.x - o.x) / d * w * 0.2; m.y += (m.y - o.y) / d * w * 0.2; } }
  if (m.free) { m.x = Math.max(30, Math.min(W - 30, m.x + m.kx * DT)); m.y = Math.max(30, Math.min(H - 30, m.y + m.ky * DT)); } else if (BULKY.includes(m.k)) collide(m, 24);
  return true;
}
