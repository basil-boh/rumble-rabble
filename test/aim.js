// What a person experiences: aim at a part of the drawn character and count the damage.
// Bodies are drawn from their feet up to about 75px; shots are drawn 20px above their real position.
import assert from 'node:assert';
import { clear } from '../public/map.js';
import { lock } from '../public/touch.js';
import { makeFighter, makeState, step, CLASSES, FIRE, assist } from '../public/sim.js';
const parts = { feet: 5, belt: 20, chest: 35, face: 52, hat: 68 };
let worst = 1;
for (const y of [40, 90, 110]) assert(clear({ x: 480, y: 90 }, { x: 800, y }), 'the test range must be free of walls');
for (const c of [0, 2, 4, 5, 8, 9, 10, 12, 13, 15]) {
  const row = {};
  for (const [name, up] of Object.entries(parts)) {
    const s = makeState([makeFighter('me', c), makeFighter('foe', 6)]); while (s.phase !== 'fight') step(s);
    const [p, o] = s.f; let dmg = 0;
    for (let t = 0; t < 180; t++) {
      Object.assign(p, { x: 480, y: 90 }); Object.assign(o, { x: 800, y: 90, inv: 0, hp: 172, kx: 0, ky: 0 });
      p.in = { b: FIRE, a: Math.atan2(o.y - up - (p.y - 20), o.x - p.x), d: 300, g: 0 }; step(s);
      for (const e of s.ev) if (e.t === 'hit' && e.i === 0) dmg += e.n;
    }
    row[name] = Math.round(dmg);
  }
  const top = Math.max(...Object.values(row)); worst = Math.min(worst, row.face / top, row.chest / top);
  console.log(CLASSES[c].name.padEnd(12), row);
}
assert(worst > 0.75, `aiming at the chest or face only lands ${Math.round(worst * 100)}% of the damage`);
// Aim assist: a slightly-off shot at a strafing target should land far more often with it on.
for (const c of [0, 4, 5, 10]) {
  const got = [false, true].map((on) => {
    const s = makeState([makeFighter('me', c), makeFighter('foe', 6)]); while (s.phase !== 'fight') step(s);
    const [p, o] = s.f; let n = 0;
    for (let t = 0; t < 600; t++) {
      Object.assign(p, { x: 780, y: 60 }); Object.assign(o, { inv: 0, hp: 172, kx: 0, ky: 0, stun: 0, slow: 0 }); if (t === 0) Object.assign(o, { x: 1000, y: 90 });
      o.in = { b: t % 60 < 30 ? 8 : 4, a: 0, d: 0, g: 0 };
      const a = Math.atan2(o.y - p.y, o.x - p.x) + Math.sin(t * 0.37) * 0.17; p.in = { b: FIRE, a: on ? assist(s, 0, a) : a, d: 200, g: 0 }; step(s);
      for (const e of s.ev) if (e.t === 'hit' && e.i === 0) n += e.n;
    }
    return Math.round(n);
  });
  console.log(CLASSES[c].name.padEnd(12), 'shaky aim damage without/with assist', got); assert(got[1] > got[0] * 1.15);
}
// Phone auto aim: it must cope with a fighter somebody has just hurt (this once froze every versus match on phones).
{ const s = makeState([makeFighter('a', 14), makeFighter('b', 0)]); s.f.forEach((p, i) => Object.assign(p, { x: 480 + i * 80, y: 700, inv: 0 })); for (const foe of [undefined, 0, 1]) { s.f[1].foe = foe; assert.equal(lock(s, 0, 0)?.e, s.f[1], 'auto aim finds a hurt fighter'); } }
console.log('aim ok');
