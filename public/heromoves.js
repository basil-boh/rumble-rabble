// Story mode's champions in motion. Every pose is painted once by easel.js, in the background, and kept as a picture.
import { colorsOf } from './gear.js';
import { aura } from './painted.js';
const TAU = Math.PI * 2, U = 0.385, STEPS = 8, RESTS = 8, WHEN = [0.03, 0.08, 0.13, 0.25, 0.36], LEAN = [-0.4, -1, 0.5, 1, 0.4];
// how tall each stands in the painting, hat and all but not staffs
const TOP = [292, 292, 312, 300, 372, 292, 296, 268, 300, 350, 318, 296, 306, 330, 304, 316, 316, 250], LEG = 146;
export const topOf = (cls) => TOP[cls] * U;
// In story mode everyone stands eye to eye with the Valkyrie, and only the Golem towers. The Assassin crouches, so stays a touch lower. Just the picture: what can be hit is still CLASSES[].size.
const BODY = [1.13, 1.13, 1.09, 1.13, 1.08, 1.13, 1.13, 1.12, 1.13, 1.13, 1.12, 1.13, 1.16, 1.11, 1.13, 1.13, 1.06, 1.45];
export const bodyOf = (cls) => BODY[cls];
// Where the middle of each face is in the painting, and how a picture frames it: size, then where the feet go.
const FACE = [[8, -262], [4, -258], [0, -262], [6, -262], [10, -276], [10, -262], [4, -262], [10, -238], [8, -262], [6, -262], [8, -264], [16, -270], [6, -254], [4, -268], [13, -281], [6, -262], [10, -280], [116, -160]];
// Left edge, right edge and height of each one standing still, weapon and all.
const BOX = [[-152, 227, 346], [-196, 163, 372], [-208, 205, 478], [-194, 235, 406], [-190, 185, 480], [-218, 241, 374], [-162, 195, 366], [-216, 231, 306], [-150, 247, 398], [-182, 175, 416], [-128, 181, 380], [-284, 221, 366], [-170, 221, 462], [-186, 235, 448], [-276, 164, 440], [-162, 203, 378], [-222, 284, 446], [-184, 213, 310]];
export function frameOf(cls, how, w, h, zoom, gear) { if (how === 'face' || how === 'hat') { const hat = how === 'hat', k = Math.min(w, h) / (cls === 17 ? 62 : 50) / (hat ? 1.25 : 1), [x, y] = FACE[cls]; return [k, w / 2 - x * U * k, h * (hat ? 0.7 : 0.52) - y * U * k]; } if (how === 'chest' || how === 'pack') { const k = h / ((how === 'chest' ? 250 : 350) * (cls === 17 ? 1.25 : 1)) / U, [x, y] = FACE[cls]; return [k, w / 2 - (cls === 17 ? 20 : how === 'chest' ? x - 14 : x - 20) * U * k, h * 0.5 - (cls === 17 ? -190 : how === 'chest' ? y + 26 : y + 10) * U * k]; } if (how === 'body') { const n = gear ? Math.max(-1, ...gear.map((x) => (x >= 0 ? x % 24 >> 2 : -1))) : -1, q = n < 0 ? 0 : cls ? [8, 16, 27, 41, 56, cls === 13 ? 56 : 71][n] : 16 + n * 11, [L, R, B] = BOX[cls], l = L - q * (cls === 16 ? 2.2 : cls === 10 ? 1.6 : cls === 8 ? [2.2, 2, 1.8, 1.7, 1.5, 1.2][n] ?? 1 : cls === 0 && n > 3 ? 1.3 : 1), r = R + q * (cls === 0 && n > 2 ? [1.3, 2.2, 3][n - 3] : 1) * ([1, 6, 7, 10, 16].includes(cls) ? 1.9 : 1), t = B, tall = n >= 0 ? Math.max(t + q * ([2, 4, 9, 12, 13].includes(cls) ? 1.7 : 1.1), TOP[cls] + (cls === 17 ? 110 : 90) + n * 8) + (cls === 15 && n > 4 ? 30 : cls === 6 && n > 1 ? [44, 42, 26, 14][n - 2] : 0) : t, k = Math.min(h * 0.92 / tall, w * 0.95 / (r - l)) / U; return [k, w / 2 - (l + r) / 2 * U * k, h * (n > 1 ? 0.91 : 0.96)]; } return [zoom, w / 2 - 6 * zoom, h * how]; }
const phone = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, ROOM = phone ? 16e6 : 40e6, MAXS = phone ? 1 : 1.42;
const store = new Map(), jobs = new Map(), seen = new Map(); let held = 0, clock = 0, busy = null, hand = null, missing = null;

function painter() { // a worker where there is one, the page itself where there is not
  if (hand) return hand; const inline = () => { hand = (d) => import('./easel.js').then((m) => m.paintChampion(d)).then((p) => done({ ...p, key: d.key }), (e) => done({ key: d.key, err: String(e) })); return hand; };
  try { if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(1, 1).getContext('2d')) return inline(); const w = new Worker(new URL('./easel.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => done(e.data); w.onerror = () => { w.terminate(); inline(); const j = jobs.get(busy); busy = null; if (j) next(); }; hand = (d) => w.postMessage(d); return hand; } catch { return inline(); }
}
function done(p) {
  const j = jobs.get(p.key); jobs.delete(p.key); busy = null; if (p.err) { console.error('champion', p.key, p.err); store.set(p.key, { bad: true, n: 0, used: Infinity }); }
  else { const n = p.c.width * p.c.height; store.set(p.key, { ...p, n, used: ++clock }); held += n; if (held > ROOM) for (const [k, v] of [...store].sort((a, b) => a[1].used - b[1].used)) { if (held < ROOM * 0.8 || clock - v.used < 40) break; if (v.bad) continue; store.delete(k); held -= v.n; v.c.close?.(); } }
  j?.ready.forEach((f) => f()); next();
}
function next() { if (busy) return; let best = null; for (const j of jobs.values()) if (!best || j.rank < best.rank || (j.rank === best.rank && j.asked > best.asked)) best = j; if (!best) return; busy = best.d.key; painter()(best.d); }
// The picture for a pose if it is painted, otherwise it is put on the list. Low ranks are painted first.
function picture(cls, gear, name, px, rank) {
  const s = Math.min(MAXS, 2 ** (Math.ceil(Math.log2(Math.max(0.12, px)) * 2) / 2)), key = `${cls}/${gear?.join() ?? ''}/${name}/${s.toFixed(2)}`, p = store.get(key); if (p) { p.used = ++clock; return p.bad ? null : p; }
  let j = jobs.get(key); if (!j) { j = { d: { key, cls, gear: gear ? [...gear] : null, name, s }, rank, ready: [] }; jobs.set(key, j); } j.rank = Math.min(j.rank, rank); j.asked = ++clock; if (missing) missing.push(new Promise((r) => j.ready.push(r))); if (jobs.size > 90) for (const [k, v] of jobs) if (k !== busy && !v.ready.length && v.rank > 2) { jobs.delete(k); break; } next(); return null;
}
// For pictures that are drawn once: draws now, and again as soon as every champion in it is painted.
const latest = new WeakMap();
export function settle(canvas, fn) { const was = missing, mine = missing = [], me = {}; latest.set(canvas, me); try { fn(); } finally { missing = was; } if (mine.length) Promise.all(mine).then(() => { if (latest.get(canvas) === me) settle(canvas, fn); }); }

export function drawChampion(g, p, time, size) {
  const bare = p.gear?.some((x) => x >= 0) ? p.gear : null, cls = p.form > 0 ? 'bear' : p.cls, gear = cls === 'bear' ? null : bare, tr = g.getTransform(), u = cls === 'bear' ? 0.45 : U, px = Math.hypot(tr.a, tr.b) * size * u;
  const wag = Math.floor((time * 7) % (RESTS * 2 - 2)), rest = 'r' + (p.who === undefined && !p.lively ? 0 : wag < RESTS ? wag : RESTS * 2 - 2 - wag); let name = rest, hurt = 1, run = 0, q;
  if (p.who !== undefined) {
    q = seen.get(p.who); if (!q || q.cls !== cls || q.t > time || time - q.t > 1) { if (seen.size > 200) seen.clear(); q = { cls, x: p.x, y: p.y, t: time, v: 0, f: 0, hp: p.hp, cd: [...p.cd], sw: p.swing, hit: -9, hurt: -9 }; seen.set(p.who, q); }
    const dt = time - q.t; if (dt > 0) {
      const d = p.x === undefined ? Math.hypot(p.vx, p.vy) * dt : Math.hypot(p.x - q.x, p.y - q.y); q.v += ((d > 160 ? 0 : d / dt) - q.v) * (1 - Math.exp(-dt * 16)); q.f += Math.min(d, 60) / (4 * 0.38 * LEG * U * 1.12 * size);
      if (p.hp < q.hp - 0.5) q.hurt = time; if (p.cd.some((c, i) => c > q.cd[i] + 0.04) || p.cd2 > (q.cd2 ?? 9) + 0.04 || p.swing > q.sw + 0.01) q.hit = time - q.hit < 0.42 ? time - WHEN[1] : time; Object.assign(q, { x: p.x, y: p.y, t: time, hp: p.hp, cd: [...p.cd], cd2: p.cd2, sw: p.swing });
    }
    const w = time - q.hit; hurt = Math.min(1, (time - q.hurt) / 0.16); const flying = p.air > 0 || p.storm > 0;
    if (w < WHEN[4]) name = 'h' + WHEN.findIndex((e) => w < e); else if (p.guard > 0) name = 'h1'; else if (flying) name = 'w2'; else if (q.v > 16 && !(p.stun > 0)) { run = q.f; name = 'w' + Math.floor((((q.f % 1) + 1) % 1) * STEPS); }
  }
  let pic = picture(cls, gear, name, px, name !== rest ? 0 : name === 'r0' ? 1 : 2.5); // breathing comes after portraits that are still empty
  if (!pic && name !== 'r0') pic = picture(cls, gear, 'r0', px, -1);
  if (q && pic && !busy && jobs.size === 0) for (const n of ['w0', 'w2', 'w4', 'w6', 'h3', 'h1', 'h2', 'w1', 'w3', 'w5', 'w7', 'h4', 'h0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']) if (!picture(cls, gear, n, px, 3)) break; // nothing to do: get the next pose ready
  if (!pic && gear) pic = picture(cls, null, 'r0', px, 2); if (!pic) return;
  if (gear) aura(g, gear, time + (typeof p.who === 'number' ? p.who * 1.7 : 0), size, false, calm());
  const lean = name[0] === 'h' ? LEAN[name[1]] : 0, still = calm() || run ? 0 : Math.sin(time * 2.2 + (typeof p.who === 'number' ? p.who : 0)) * 0.006;
  g.save(); g.scale((Math.cos(p.in.a) < 0 ? -1 : 1) * size, size); if (p.spin) g.rotate(p.spin);
  g.translate(lean * 3 - (1 - hurt) * 4, run ? -Math.abs(Math.sin(run * TAU)) * 2 : 0); g.rotate(lean * 0.03 - (1 - hurt) * 0.07 + (p.dash > 0 ? 0.14 : 0)); g.scale(u * (1 - still), u * (1 + still));
  g.drawImage(pic.c, pic.x, pic.y, pic.W, pic.H);
  if (hurt < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.7 * (1 - hurt); g.drawImage(pic.c, pic.x, pic.y, pic.W, pic.H); g.globalCompositeOperation = 'source-over'; }
  g.restore(); if (gear?.[0] >= 0 && gear[0] % 24 >= 8 && !calm()) embers(g, p, gear[0], time, size); if (gear) aura(g, gear, time + (typeof p.who === 'number' ? p.who * 1.7 : 0), size, true, calm());
}
// Better weapons shed light: small sparks in the set's colour, rising from the hands.
function embers(g, p, id, time, size) {
  const c = colorsOf(id).G, n = 2 + (id % 24 >> 2), f = Math.cos(p.in.a) < 0 ? -1 : 1, [l, r, h] = BOX[p.cls];
  g.save(); g.globalCompositeOperation = 'lighter'; const a = g.globalAlpha;
  for (let i = 0; i < n; i++) { const u = (time * 0.45 + i * 0.31) % 1, x = f * (l * 0.1 + r * (0.35 + ((i * 7) % 10) / 16) + Math.sin(time * 2 + i * 3) * 8) * U * size, y = -(h * 0.42 + u * 90 + (i % 3) * 14) * U * size, q = (1.1 + (i % 3) * 0.4) * (1 - u * 0.5) * size, d = g.createRadialGradient(x, y, 0, x, y, q * 3.4); d.addColorStop(0, '#ffffff'); d.addColorStop(0.25, c); d.addColorStop(1, c + '00'); g.globalAlpha = a * Math.min(1, u * 6, (1 - u) * 2); g.fillStyle = d; g.fillRect(x - q * 4, y - q * 4, q * 8, q * 8); }
  g.restore();
}
const quiet = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)'), calm = () => !!quiet?.matches;
