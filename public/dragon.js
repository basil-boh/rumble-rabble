// Morrakh, the dragon under the fort: the last fight of the first chapter. She fills the far end of her cave and never leaves it;
// what she does reaches out across the floor, and every bit of it is drawn there first. Her warnings are the ones from Boss Raid (raid.js).
import { W, collide, solid } from './map.js';
import { DT } from './sim.js';
import { KINDS, spawn, near } from './modes.js';
import { RAID } from './raid.js';

export const DEN = { x: 1500, y: 600 }, MAW = { x: 1450, y: 600 }, EDGE = 1400; // the middle of her, where her fire starts, and how close you can come
export const LANES = [440, 600, 760], WIDE = 78, WAKE = 2.8; // her breath burns a third of the cave at a time
const DECK = [['sear', 'rain', 'snap', 'sear', 'gale'], ['sear', 'snap', 'rain', 'call', 'sear', 'gale'], ['sear', 'rain', 'snap', 'inferno', 'sear', 'gale', 'call']];
const up = (s) => s.f.filter((p) => p.dead <= 0);
const warn = (s, k, x, y, t, more) => { t *= RAID.warn[s.hard]; s.zones.push({ id: s.id++, raid: 1, k, x, y, r: 90, a: 0, w: 0, o: -1, n: 0, ...more, t, full: t }); return t; };
const ahead = (p, t) => ({ x: Math.max(40, Math.min(EDGE, p.x + p.vx * t)), y: Math.max(385, Math.min(815, p.y + p.vy * t)) });
const rock = (s, q, t) => !solid(q.x, q.y) && warn(s, 'rock', q.x, q.y, t, { r: 86 });

export function morrakh(s, m, rand) {
  m.x = DEN.x; m.y = DEN.y; m.a = Math.PI; m.dizzy = Math.max(0, (m.dizzy || 0) - DT);
  for (const p of s.f) if (p.x > EDGE) p.x = EDGE; for (const o of s.minions) if (o !== m && o.x > EDGE) o.x = EDGE;
  if (!m.phase) { m.phase = 1; m.busy = WAKE; m.cd = 0.4; m.next = 0; s.ev.push({ t: 'wake', x: m.x, y: m.y }); return; }
  const left = m.hp / m.max, phase = left < 0.34 ? 3 : left < 0.67 ? 2 : 1;
  if (phase > m.phase) { m.phase = phase; m.next = 0; m.cd = 0.3; m.busy = 1.3; m.dizzy = 0; s.zones = s.zones.filter((z) => !z.raid); s.ev.push({ t: 'line', n: phase === 2 ? 'half' : 'rage' }, { t: 'fury', x: m.x, y: m.y }); m.now = phase === 2 ? 'call' : 'inferno'; return; }
  if (m.busy > 0) { m.busy -= DT; return; }
  if ((m.cd -= DT) > 0 || !up(s).length) return;
  let k = m.now || DECK[m.phase - 1][m.next++ % DECK[m.phase - 1].length]; m.now = '';
  if (k === 'snap' && !up(s).some((p) => p.x > 800)) k = 'rain'; if (k === 'gale' && !up(s).some((p) => p.x > 850)) k = 'sear';
  m.busy = ATTACK[k](s, m, rand); m.cd = [1.5, 1.2, 0.8][m.phase - 1] * (s.story?.hard ? 0.8 : 1) * [1.35, 1.15, 1.05, 1, 0.95][s.f.length - 1];
}
// Each attack draws its warnings and says how long it keeps her busy.
const ATTACK = {
  sear(s, m, rand) { // first one third at a time; later two at once, so there is one place to stand, and then it moves
    const order = rand(s) < 0.5 ? [0, 1, 2] : [2, 1, 0], burn = (i, t) => warn(s, 'sear', MAW.x, LANES[i], t, { a: Math.PI, r: MAW.x, w: WIDE, m: m.id }); let t;
    if (m.phase === 1) order.forEach((i, n) => { t = burn(i, 1.35 + n * 0.75); }); else { burn(order[0], 1.45); burn(order[1], 1.45); t = burn(order[2], 3); if (m.phase === 3) for (const p of up(s)) rock(s, ahead(p, 0.3), 1.6); }
    return t + 0.7;
  },
  rain(s, m, rand) { // her roar shakes the roof
    s.ev.push({ t: 'roar', x: m.x, y: m.y }); for (const p of up(s)) for (let i = 0; i < (m.phase > 1 && s.f.length < 4 ? 3 : 2); i++) { const q = ahead(p, i * 0.8); if (i === 2) q.x += (rand(s) - 0.5) * 240; rock(s, q, 1.15 + i * 0.25); }
    for (let i = 0; i < m.phase * 2; i++) rock(s, { x: 60 + rand(s) * (EDGE - 120), y: 390 + rand(s) * 420 }, 1.2 + i * 0.12); return 1.3;
  },
  snap(s, m) { // jaws come down on whoever is closest, or a foot, if they are right under her
    const p = up(s).sort((a, b) => near(a, m) - near(b, m))[0], q = ahead(p, 0.3); if (p.x > 1200) { const t = warn(s, 'pound', 1410, 650, 1.05, { r: 215, m: m.id }); return (m.phase > 1 ? warn(s, 'ring', 1410, 650, 1.7, { r0: 215, r: 360 }) : t) + 0.6; } q.x = Math.max(780, Math.min(1180, q.x)); const t = warn(s, 'pound', q.x, q.y, 1.15, { r: 135, m: m.id }); return (m.phase > 1 ? warn(s, 'ring', q.x, q.y, 1.75, { r0: 135, r: 275 }) : t) + 0.6;
  },
  gale(s, m) { return warn(s, 'gale', MAW.x, MAW.y, 1.1, { a: Math.PI, r: 760, w: 1.2, m: m.id }) + 0.4; }, // wings, for anyone who stays close
  call(s, m, rand) { // goblins who would rather serve a dragon
    const n = Math.min(8 - s.minions.filter((o) => o.o === -1 && o !== m).length, 1 + s.f.length + (s.story?.hard ? 1 : 0));
    for (let i = 0; i < n; i++) { const q = { x: 260 + rand(s) * 800, y: 400 + rand(s) * 400 }; collide(q, 18); spawn(s, ['goblin', 'sapper', 'goblin', 'archer'][i % 4], q.x, q.y); s.ev.push({ t: 'raise', x: q.x, y: q.y }); } return 0.9;
  },
  inferno(s, m) { // everything burns except where a pillar hides you; it leaves her worn out
    s.zones = s.zones.filter((z) => !z.raid); const t = RAID.hide[s.hard]; s.zones.push({ id: s.id++, raid: 1, k: 'inferno', ...MAW, r: 2200, a: 0, w: 0, o: -1, n: 0, t, full: t, m: m.id }); s.ev.push({ t: 'raid', k: 'hide', ...MAW }); return t + 3.4;
  },
};
