// Where story mode's champions are painted: one pose, one outfit, one picture at a time. Runs in a worker, so the game never waits for paint.
import { CLASSES } from './sim.js';
import { colorsOf } from './gear.js';
import { headgear, backpiece, behind, sling } from './regalia.js';
import { forgeWeapon, shoulders, greave, GROW } from './forge.js';
import { ITEMS } from './story.js';
import * as K from './mobkit.js';
export const SLUG = ['gunner', 'samurai', 'necromancer', 'pyromancer', 'frost-witch', 'ranger', 'paladin', 'assassin', 'engineer', 'shaman', 'pirate', 'vampire', 'druid', 'time-mage', 'moon-reaper', 'jester', 'valkyrie', 'golem'];
// Where shop items sit: top of the head and between the shoulder blades, each x, y, size and tilt. Both grow with the set.
const FIT = [[[5, -306, 1], [-22, -228, 1]], [[18, -280, 1], [-14, -226, 1]], [[24, -298, 1], [-10, -226, 1]], [[16, -301, 1], [-12, -226, 1]], [[2, -303, 1], [-6, -222, 1]], [[-8, -300, 1], [-14, -222, 1]], [[17, -290, 1], [-8, -222, 1]], [[4, -276, 1], [-20, -196, 1]], [[21, -300, 1], [-14, -222, 1]], [[-16, -300, 1], [-10, -222, 1]], [[16, -316, 1], [-14, -222, 1]], [[20, -298, 1], [-12, -222, 1]], [[9, -290, 1], [-8, -226, 1]], [[14, -318, 1], [0, -216, 1]], [[11, -300, 1], [-8, -222, 1]], [[-14, -298, 1], [-12, -222, 1]], [[-10, -290, 1], [-4, -222, 1]], [[148, -212, 1], [-20, -200, 1]]];
const HITS = [-0.5, -1, 0.6, 1, 1.5], STEPS = 8, RESTS = 8, own = {};
function stance(name, cls) {
  const n = +name.slice(1); Object.assign(K.pose, { near: 0, far: 0, nl: 0, fl: 0, hit: 0 });
  if (name[0] === 'w') { const f = n / STEPS * Math.PI * 2, crawl = cls === 17 || cls === 'bear', A = crawl ? 0.32 : 0.38, m = crawl ? 0 : 0.15; Object.assign(K.pose, { near: -m - A * Math.sin(f), far: m + A * Math.sin(f), nl: Math.max(0, Math.cos(f)) * 11, fl: Math.max(0, -Math.cos(f)) * 11 }); }
  else if (name[0] === 'h') K.pose.hit = HITS[n];
  return name[0] === 'r' ? 1 + n * 0.13 : 1;
}
const piece = (id, [x, y, k], fn, t, up = 0.03) => K.at(x, y, k * (0.96 + ITEMS[id].set * up), () => fn(id, t));
function trim(c, W, H, s) { // only keep the part that has paint on it
  const q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(c.width, x1 + 3); y1 = Math.min(c.height, y1 + 3); const o = typeof document === 'undefined' ? new OffscreenCanvas(Math.max(1, x1 - x0), Math.max(1, y1 - y0)) : Object.assign(document.createElement('canvas'), { width: Math.max(1, x1 - x0), height: Math.max(1, y1 - y0) });
  o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: (x0 - c.width / 2) / s, y: y0 / s + K.floor.pad - H, W: o.width / s, H: o.height / s };
}
export async function paintChampion({ cls, gear, name, s }) {
  if (cls === 'bear') { const { size: [W, H], air, draw } = (own.bear ??= await import('./hero-bear.js')).hero, t = stance(name, cls); K.outfit.dye = null; try { return trim(K.paint(W, H, s, air, () => draw(t)), W, H, s); } finally { Object.assign(K.pose, { near: 0, far: 0, nl: 0, fl: 0, hit: 0 }); } }
  const M = own[cls] ??= await import(`./hero-${SLUG[cls]}.js`), { size: [W, H], air, draw } = M.hero, id = (k) => (ITEMS[gear?.[k]]?.cls === cls ? gear[k] : -1), look = {}, big = 200; ['weapon', 'armor', 'helm', 'back'].forEach((p, k) => { look[p] = id(k) >= 0 ? { ...colorsOf(id(k)), n: ITEMS[id(k)].set, mix: [0.1, 0.24, 0.42, 0.65, 0.88, 1][ITEMS[id(k)].set] } : null; }); // they take on a set's colours slowly
  const [head, back] = FIT[cls], t = stance(name, cls), any = [0, 1, 2, 3].some((k) => id(k) >= 0), w = any ? W + 2 * big : W, h = any ? H + 2 * big : H; K.floor.pad = any ? 110 : 30;
  Object.assign(K.outfit, { dye: M.dye, look, worn: null });
  try {
    return trim(K.paint(w, h, s, air, () => {
      const under = (fn) => { K.light.now = true; try { fn(); } finally { K.light.now = false; } }, lean = (fn) => { K.turn(0, -140, K.strike(-0.06, 0.11)); fn(); K.done(); }, helm = id(2) >= 0;
      if (id(3) >= 0 && back) under(() => lean(() => piece(id(3), back, backpiece, t, 0.06)));
      if (helm && behind(cls)) under(() => lean(() => piece(id(2), head, headgear, t)));
      K.outfit.crowned = helm; if (id(1) >= 0 && cls !== 17) K.outfit.greave = (hip, ankle) => greave(id(1), ankle[0] < 0, ankle);
      const under2 = (a) => under(() => forgeWeapon(id(0), t, false, a)); K.outfit.forge = (fn, a) => { const k = 1 + GROW[cls] * (cls ? [-1, 0, 1, 2.2, 3.5, 5][ITEMS[id(0)].set] : ITEMS[id(0)].set); K.g.save(); if (a && [3, 11, 15, 17].includes(cls)) { K.g.translate(a[0], a[1]); K.g.scale(k, k); K.g.translate(-a[0], -a[1]); } else K.g.scale(k, k); under2(a); fn(); forgeWeapon(id(0), t, true, a); K.g.restore(); }; K.lend(look.armor); try { draw(t); } finally { K.lend(null); Object.assign(K.outfit, { crowned: false, greave: null, forge: null }); }
      if (cls === 0 && id(3) >= 0) sling(id(3));
      if (id(1) >= 0) lean(() => shoulders(id(1), t));
      if (helm && !behind(cls)) lean(() => piece(id(2), head, headgear, t));
    }), w, h, s);
  } finally { K.floor.pad = 30; Object.assign(K.pose, { near: 0, far: 0, nl: 0, fl: 0, hit: 0 }); }
}
if (typeof document === 'undefined' && typeof self !== 'undefined') self.onmessage = async ({ data }) => { try { const p = await paintChampion(data), c = p.c.transferToImageBitmap(); self.postMessage({ ...p, c, key: data.key }, [c]); } catch (e) { self.postMessage({ key: data.key, err: String(e?.stack ?? e) }); } };
void CLASSES;
