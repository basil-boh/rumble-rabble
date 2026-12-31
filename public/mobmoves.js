// Story mode's monsters in motion. Each pose is painted once (mobs.js) and kept as a picture, so a crowd costs next to nothing to draw.
import { still } from './mobs.js';
import { pose } from './mobkit.js';
const TAU = Math.PI * 2, STEPS = 8;
// size against the old drawings, how big the story draws them, leg length, how far the legs swing, seconds a strike takes, moving pictures at rest and how long they last
const BODY = { goblin: [0.224, 1.38, 112, 0.4, 0.36, 1, 1], archer: [0.224, 1.38, 112, 0.36, 0.42, 1, 1], sapper: [0.224, 1.38, 112, 0.4, 0.36, 3, 0.7], wolf: [0.4, 1.38, 94, 0.3, 0.34, 1, 1], shaman: [0.23, 1.38, 90, 0.4, 0.5, 4, Math.PI], ogre: [0.277, 1.38, 146, 0.26, 0.62, 1, 1], king: [0.304, 1.75, 160, 0.27, 1.06, 1, 1],
  scarab: [0.28, 1.38, 60, 0.3, 0.85, 1, 1], jackal: [0.27, 1.38, 120, 0.4, 0.62, 1, 1], yeti: [0.262, 1.38, 120, 0.24, 1.14, 1, 1], shard: [0.235, 1.38, 150, 0.32, 0.72, 4, Math.PI], knight: [0.265, 1.38, 110, 0.38, 0.66, 1, 1], ghost: [0.265, 1.38, 100, 0.16, 0.7, 4, Math.PI], myco: [0.27, 1.38, 70, 0.34, 0.78, 1, 1], magma: [0.3, 1.38, 120, 0.4, 0.72, 4, Math.PI / 2], warden: [0.27, 1.38, 130, 0.34, 0.8, 1, 1] };
const HELD = new Set(['king', 'scarab', 'jackal', 'yeti', 'knight', 'myco', 'magma', 'warden']); // they hold a blow up until the shape on the floor has filled
const HITS = [-0.5, -1, 0.6, 1, 1.5], LEAN = [-0.5, -1, 0.4, 1, 0.5], WHEN = [0.1, 0.24, 0.36, 0.8, 1], SLOW = [0.08, 0.8, 0.86, 0.97, 1]; // the king holds his hammer up until the ground is struck
const store = new Map(), seen = new Map(); let last = 0;

function build(k, name, s) {
  const n = +name.slice(1), [, , , A, , rest, secs] = BODY[k]; let t = 1;
  if (name[0] === 'w') { const f = n / STEPS * TAU; const mid = k === 'wolf' ? 0 : k === 'ogre' || k === 'king' ? 0.1 : 0.22; Object.assign(pose, { near: -mid - A * Math.sin(f), far: mid + A * Math.sin(f), nl: Math.max(0, Math.cos(f)) * 11, fl: Math.max(0, -Math.cos(f)) * 11 }); t = n / STEPS * secs; }
  else if (name[0] === 'h') pose.hit = HITS[n]; else t = rest > 1 ? n / rest * secs : 1;
  try { return still(k, t, s); } finally { Object.assign(pose, { near: 0, far: 0, nl: 0, fl: 0, hit: 0 }); }
}
// The picture for a pose. If it is not painted yet and another was painted a moment ago, stand in with the resting one.
function picture(k, name, px) {
  const size = Math.min(1.5, 2 ** (Math.ceil(Math.log2(px) * 2) / 2)), key = k + size, set = store.get(key) ?? store.set(key, {}).get(key), now = performance.now();
  if (!set[name] && (name === 'r0' || now - last > 30)) { set[name] = build(k, name, size); last = performance.now(); }
  else if (now - last > 30 && set.n !== -1) { set.n ??= 0; const all = [...HITS.map((_, i) => 'h' + i), ...Array.from({ length: STEPS }, (_, i) => 'w' + i)], q = all[set.n]; if (!q || k === 'sapper' && q[0] === 'h') set.n = q ? set.n + 1 : -1; else { set.n++; if (!set[q]) { set[q] = build(k, q, size); last = performance.now(); } } }
  return set[name] ?? set.r0 ?? (set.r0 = build(k, 'r0', size));
}
// The same picture in red, for the moment something hits. Kept small: it is only seen for a blink.
function reddened(pic) {
  if (pic.red) return pic.red; const c = pic.red = document.createElement('canvas'); c.width = Math.ceil(pic.c.width / 2); c.height = Math.ceil(pic.c.height / 2); const q = c.getContext('2d');
  q.drawImage(pic.c, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#ff1e14'; q.globalAlpha = 0.86; q.fillRect(0, 0, c.width, c.height); return c;
}
// Draws m with its feet at 0,0 in the old drawings' units. In a fight m has a place; on cards and in talk it has none and simply stands.
export function drawMob(g, m, time) {
  const k = m.k, [u, big, leg, A, strikes, rest, secs] = BODY[k]; let name = 'r' + Math.floor(((time / secs) % 1 + 1) % 1 * rest), hurt = 1, p = 1, run = 0;
  if (m.x !== undefined) {
    let q = seen.get(m.id); if (!q || q.k !== k || q.t > time || time - q.t > 1 || Math.hypot(m.x - q.x, m.y - q.y) > 160) { if (seen.size > 300) seen.clear(); q = { k, x: m.x, y: m.y, t: time, v: 0, f: m.id * 0.37, hp: m.hp, sw: 0, hit: -9, hurt: -9 }; seen.set(m.id, q); }
    const dt = time - q.t; if (dt > 0) { const d = Math.hypot(m.x - q.x, m.y - q.y); q.v += (d / dt - q.v) * (1 - Math.exp(-dt * 14)); q.f += d / (4 * A * leg * u * big * (m.dash > 0 ? 1.6 : 1)); if (m.hp < q.hp - 0.6) q.hurt = time; if (m.sw > q.sw + 0.01) q.hit = time; Object.assign(q, { x: m.x, y: m.y, t: time, hp: m.hp, sw: m.sw }); }
    p = (time - q.hit) / strikes; hurt = Math.min(1, (time - q.hurt) / 0.26);
    if (p >= 0 && p < 1 && k !== 'sapper') name = 'h' + (HELD.has(k) ? SLOW : WHEN).findIndex((e) => p < e); else if (q.v > 14 && !(m.stun > 0) && !(m.dizzy > 0)) { run = q.f; name = 'w' + Math.floor((((q.f % 1) + 1) % 1) * STEPS); }
  } else if (m.sw > 0 && k !== 'sapper') name = 'h3';
  if (m.red !== undefined) hurt = 1 - m.red; // falling over (corpse in draw.js)
  const tr = g.getTransform(), pic = picture(k, name, Math.hypot(tr.a, tr.b) * u), breath = run ? 0 : Math.sin(time * 2.2 + (m.id || 0)) * 0.008, lean = name[0] === 'h' ? LEAN[name[1]] : 0;
  g.save(); if (Math.cos(m.a) < 0) g.scale(-1, 1);
  if (m.hop > 0) g.translate(0, -Math.sin(Math.min(1, (1.05 - m.hop) / 1.05) * Math.PI) * 130);
  if (k === 'king' && m.hp < m.max * 0.5) { const r = 95, d = g.createRadialGradient(0, -80, 10, 0, -80, r); d.addColorStop(0, '#ff5a1e'); d.addColorStop(1, '#ff5a1e00'); g.save(); g.globalAlpha *= 0.4 + Math.sin(time * 6) * 0.12; g.fillStyle = d; g.fillRect(-r, -80 - r, 2 * r, 2 * r); g.restore(); } // the fury of the second half
  g.translate(lean * 5 - (1 - hurt) * 5, run ? -Math.abs(Math.sin(run * TAU)) * 2 : 0); g.rotate(lean * 0.05 - (1 - hurt) * 0.09 + (m.dash > 0 ? 0.13 : 0)); g.scale(u * (1 - breath), u * (1 + breath));
  const x = -pic.W / 2, y = 30 - pic.H; g.drawImage(pic.c, x, y, pic.W, pic.H);
  if (hurt < 1) { // glows red all over, strongest at the start
    const v = Math.min(1, (1 - hurt) * 1.5), a = g.globalAlpha, cy = -pic.H * 0.4, r = pic.H * 0.62, d = g.createRadialGradient(0, cy, 0, 0, cy, r); g.globalAlpha = a * v * (k === 'king' ? 0.55 : 0.68); g.drawImage(reddened(pic), x, y, pic.W, pic.H);
    d.addColorStop(0, '#ff3a24'); d.addColorStop(1, '#ff3a2400'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * v * (k === 'king' ? 0.28 : 0.4); g.fillStyle = d; g.fillRect(-r, cy - r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a;
  }
  g.restore();
  if (m.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 4 + i * 1.57; g.beginPath(); g.arc(8 + Math.cos(a) * 36, -168 + Math.sin(a) * 9, 4, 0, TAU); g.fillStyle = '#ffe27a'; g.fill(); g.strokeStyle = '#1d2a2b'; g.lineWidth = 2; g.stroke(); }
}
