// Character art. Everyone is drawn facing right with their feet at 0,0; the caller flips the canvas.
import { CLASSES } from './sim.js';
import { mantle, plate, crown, forge, aura, bootsOf } from './gear.js';
import { drawChampion, bodyOf } from './heromoves.js';
const INK = '#1d2a2b', TAU = Math.PI * 2;
let g;
const cache = new Map();
const P = (d) => { let p = cache.get(d); if (!p) cache.set(d, (p = new Path2D(d))); return p; };
const paint = (p, fill, w, ink) => { if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(p); } };
const put = (d, fill, w = 3, ink = INK) => paint(P(d), fill, w, ink);
const live = (d, fill, w = 3, ink = INK) => paint(new Path2D(d), fill, w, ink); // for shapes that move
// Two-tone shading: the dark colour stays visible along the lower left edge.
function tone(d, light, dark, w = 3, dx = 4, dy = -3, moving = false) { // and a soft light runs down the upper right edge
  const p = moving ? new Path2D(d) : P(d);
  g.fillStyle = dark; g.fill(p); g.save(); g.clip(p); g.translate(dx, dy); g.fillStyle = light; g.fill(p); if (!plain) { g.translate(-dx - 1.6, -dy + 1.8); g.strokeStyle = '#ffffff4d'; g.lineWidth = 2.6; g.stroke(p); } g.restore();
  if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(p); }
}
const dot = (x, y, r, fill, w = 0) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
const stroke = (d, c, w) => put(d, null, w, c);

export const brush = { put, live, tone, dot, stroke, get g() { return g; }, set g(v) { g = v; } }; // gear.js paints with the same tools

const CLAW = 'M-8 -3.6Q-3 -5 0 -7.6Q6 -13 14 -12.6Q17 -12.2 19.5 -9.4Q13.5 -8.8 9.4 -3.9Q15 -5 19 -3Q22 -1.4 23.5 2.4Q17.6 1.2 9.6 3.4Q14 5 15.8 8.4Q17 11 16.4 14.4Q12.6 9.8 6 9Q0 8 -2.4 5Q-5 4 -8 3.8Z';
function claw(x, y, turn = 0, k = 1) { // wrist, palm and three claws in one single shape
  const p = P(CLAW); g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.fillStyle = '#ebe3f2'; g.fill(p); g.save(); g.clip(p); put('M-9 2Q0 3 6 2.6L9 9L-9 9Z', '#c9bcd6', 0); for (const [a, b] of [[19, -10.6], [23, 0.6], [17.4, 13.4]]) dot(a, b, 6.8, '#e0304f'); g.restore(); g.strokeStyle = INK; g.lineWidth = 2.3; g.stroke(p); g.restore();
}
function sleeve(sx, sy, ex, ey, hx, hy, w = 1) { // hero space: shoulder, elbow, wrist; widens towards the cuff
  const a = Math.atan2(hy - ey, hx - ex), c = Math.cos(a), d = Math.sin(a), n = 7.5 * w, line = `M${sx} ${sy}Q${ex} ${ey} ${hx - c * 4} ${hy - d * 4}`; g.lineCap = 'butt';
  live(line, null, 14, INK); live(`M${sx} ${sy}l0.1 0`, null, 0, INK); dot(sx, sy, 7, INK); live(line, null, 8.8, '#4a2f55'); dot(sx, sy, 4.4, '#4a2f55'); g.lineCap = 'round';
  live(`M${hx - c * 7 + d * 5.4} ${hy - d * 7 - c * 5.4}L${hx + d * n} ${hy - c * n}L${hx - d * n} ${hy + c * n}L${hx - c * 7 - d * 5.4} ${hy - d * 7 + c * 5.4}Z`, '#c22643', 2.6);
}
const toHero = (a, x, y) => [Math.cos(a) * x - Math.sin(a) * y, -20 + Math.sin(a) * x + Math.cos(a) * y];
const TORSO = 'M-13 -33Q0 -37 13 -33L16 -7Q0 -1 -16 -7Z', HEAD = 'M-14 -45Q-15 -60 0 -60Q15 -60 15 -46Q14 -31 1 -30Q-13 -31 -14 -45Z';
const PLAIN = new Set([1, 2, 3, 4, 8, 11, 16]); let plain = false;
const shades = new Map(); // a colour, darker or lighter
const shade = (c, k = 0.32, to = 0) => { const id = c + k + to; let r = shades.get(id); if (!r) shades.set(id, (r = '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join(''))); return r; };
function drape(d, c, w = 3) { // a cloak: folds running down it and a dark hem
  const p = new Path2D(d); g.fillStyle = c; g.fill(p); g.save(); g.clip(p); g.lineCap = 'butt';
  for (const [x, k] of [[-17, 5], [-8, 3.4], [7, 3.4], [16, 5]]) live(`M${x * 0.55} -36Q${x * 0.7} -16 ${x * 1.15} 6`, null, k, shade(c, 0.3)); for (const x of [-12, 12, 20]) live(`M${x * 0.55} -34Q${x * 0.75} -16 ${x * 1.1} 6`, null, 1.8, shade(c, 0.18, 255));
  g.restore(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(p);
}
function boots(st, main, dark, trim) {
  if (plain) { boots0(st, main, dark, trim); return; }
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 7 + s * st * 0.35, -Math.max(0, s * st) * 0.7);
    tone('M-5.4 -11L4.4 -11L5 -4.6Q9.4 -4 9.2 1.4L-5.4 1.4Z', main, dark, 2.4, 1.8, -2); put('M-6 1.6L9.8 1.6L9.4 4L-6 4Z', shade(dark, 0.2), 1.5); stroke('M-5 -9L4.4 -9', trim, 2.6); stroke('M0 -4.6L4 -5.4M0.6 -2.2L5 -3', shade(dark, 0.25), 1.3); stroke('M5.6 -2.6Q7.6 -2.4 8 -0.8', shade(main, 0.55, 255), 1.5); g.restore();
  }
}
function eyes(iris, angry = 0, white = '#fff') {
  if (plain) { eyes0(iris, angry, white); return; }
  for (const x of [3, 11]) {
    g.fillStyle = white; g.beginPath(); g.ellipse(x, -45, 3.3, 4.1, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    dot(x + 0.8, -44.5, 2.55, shade(iris, 0.45)); dot(x + 0.9, -44.1, 1.9, iris); dot(x + 1, -44.5, 1.15, INK); dot(x + 1.8, -45.9, 0.9, '#fff'); dot(x, -43, 0.5, '#ffffffc0');
    stroke(`M${x - 3.6} -46.6Q${x - 1} -50 ${x + 3.6} -47`, INK, 2);
  }
  stroke(`M-1.5 ${-51.6 - angry * 0.4}L6 ${-50.4 + angry}M9 ${-50.4 + angry}L15.5 ${-51.6 - angry * 0.4}`, INK, 2.6);
}
let base = null, pad = null; // where the hero stands, and the shoulder piece that goes over the arm
function pads(fn) { pad = fn; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(); g.restore(); } }
// From the shoulder, through a bent elbow, to a wrist at x, y in the weapon's own space. `far`: the arm on the other side of the body.
function limb(x, y, sleeve, cuff, far = false) {
  const h = base.inverse().multiply(g.getTransform()).transformPoint({ x, y }), sx = far ? 13 : -12, sy = far ? -24 : -26, dx = h.x - sx, dy = h.y - sy, d = Math.max(1, Math.hypot(dx, dy)), l = 14.5;
  const out = d < l * 2 ? Math.sqrt(l * l - d * d / 4) : 0, s = dx >= 0 ? 1 : -1, ex = sx + dx / 2 - dy / d * out * s, ey = sy + dy / 2 + dx / d * out * s, a = Math.atan2(h.y - ey, h.x - ex), dark = shade(sleeve, far ? 0.42 : 0.3), main = far ? shade(sleeve, 0.14) : sleeve;
  g.save(); g.setTransform(base); g.lineCap = g.lineJoin = 'round'; const line = `M${sx} ${sy}L${ex} ${ey}L${h.x} ${h.y}`;
  live(line, null, 13, INK); live(line, null, 8.2, dark); g.save(); g.translate(0.5, -1.3); live(line, null, 5.4, main); g.restore(); g.save(); g.translate(0.6, -2.6); live(`M${sx} ${sy}L${ex} ${ey}`, null, 1.5, shade(sleeve, 0.4, 255)); g.restore();
  if (!plain) live(`M${ex - 2.4} ${ey - 1}l2.6 2.4M${ex + 0.6} ${ey - 2.6}l2 2.6`, null, 1.4, shade(sleeve, 0.5)); // creases at the elbow
  g.translate(h.x, h.y); g.rotate(a); tone('M-9.5 -5.6L-4 -6.2L-4 6.2L-9.5 5.6Z', cuff, shade(cuff), 2.2, 1.4, -2);
  if (pad) { g.setTransform(base); g.clip(P(far ? 'M45 -52L17 -52L15 -33L10 -30L6 -18L45 -18Z' : 'M-45 -52L-15 -52L-14 -33L-7 -29L0 -18L-45 -18Z')); if (!far) g.scale(-1, 1); pad(); } // the shoulder piece sits over the top of the sleeve
  g.restore();
}
const GRIP = 'M-5.6 -3.6Q-5.4 -6.4 -2 -6.3L3.4 -6.1Q6.6 -5.6 6.5 -1L6.1 3.8Q5.6 6.5 2 6.4L-3 6.1Q-6 5.2 -5.6 -3.6Z';
function hand(x, y, c, kind = 'grip', turn = 0) {
  const d = shade(c, 0.3), l = shade(c, 0.6); g.save(); g.translate(x, y); if (turn) g.rotate(turn);
  if (kind === 'open') { // palm up, ready to hold something
    for (const [r, k] of [[-0.75, 0.9], [-0.42, 1], [-0.1, 1]]) { g.save(); g.translate(3, 0); g.rotate(r); g.scale(k, k); put('M-1 -2.2L6 -2.4Q9 -2 9 0Q8.6 2 6 2.2L-1 2.4Z', c, 1.9); g.restore(); }
    put('M-6.4 -3.6Q0 -4.6 4.4 -3Q7 0 4.6 3.6Q0 6.6 -6.4 4Z', c, 2.3); put('M-5 1.6Q0 3 4.4 1.4Q2.6 5 -1 4.6Q-4 4.4 -5 3.2Z', d, 0); put('M-3 -3Q-2.4 -8.6 1 -9Q3.4 -8.4 2.6 -5.6L1.6 -2Z', c, 1.9);
  } else if (kind === 'bone') {
    put('M-7 -3L-2 -3.4L-2 3.4L-7 3Z', c, 1.8); put('M-3 -5Q2 -7 7.4 -4.4L7 0L-3 0.6Z', c, 2); for (const k of [-0.6, 3.2, 7]) put(`M${k - 1.5} -1Q${k} -2.4 ${k + 1.5} -1L${k + 1.1} 2L${k + 1.5} 5Q${k} 7.4 ${k - 1.5} 5L${k - 1.1} 2Z`, c, 1.5); put('M-4 -3Q0 -6.4 4 -4.2Q3.6 -1.8 0 -2Z', c, 1.4);
  } else {
    tone(GRIP, c, d, 2.4, 1.6, -1.8); stroke('M-2.4 0.8L-2.5 5.4M0.9 1L0.9 5.6M4 0.8L3.9 5', l, 1.4); put('M-5 -2.6Q-1.4 -6 3.4 -3.6Q4.6 -1.2 0.6 -0.6L-4 1Z', c, 1.7);
    if (kind === 'plate') { put('M-6.4 -6.6L1 -7.4L2 -2.4L-5.6 -1Z', '#e8eef2', 1.9); stroke('M-4.8 -4.2L0.6 -4.9', '#97a6b1', 1.3); }
  }
  g.restore();
}
function arm(x, y, sleeve, cuff, fill, kind, far) { if (plain) { arm0(x, y, sleeve, cuff, fill); return; } limb(x, y, sleeve, cuff, far); hand(x + 1, y, fill, kind); }
// The simpler tools, for the heroes in PLAIN.
function boots0(st, main, dark, trim) {
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 7 + s * st * 0.35, -Math.max(0, s * st) * 0.7);
    tone('M-6 -9L5 -9L6 -3Q11 -2 10 3L-6 3Z', main, dark, 2.6, 2, -2); stroke('M-6 -7L5 -7', trim, 2.4); g.restore();
  }
}
function eyes0(iris, angry = 0, white = '#fff') {
  for (const x of [3, 11]) { g.fillStyle = white; g.beginPath(); g.ellipse(x, -45, 3.1, 3.9, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); dot(x + 0.9, -44.6, 2.2, iris); dot(x + 1.1, -44.5, 1.1, INK); dot(x + 1.7, -45.8, 0.75, '#fff'); }
  stroke(`M-1 ${-51 - angry * 0.4}L6 ${-50 + angry}M9 ${-50 + angry}L15 ${-51 - angry * 0.4}`, INK, 2.4);
}
function arm0(x, y, sleeve, cuff, hand) {
  g.lineCap = 'round'; live(`M-2 3L${x - 5} ${y}`, null, 11.5, INK); live(`M-2 3L${x - 5} ${y}`, null, 7, sleeve); live(`M${x - 7} ${y - 4}L${x - 7} ${y + 4}`, null, 3.4, cuff); dot(x, y, 5.4, hand, 2.4);
}
export function flame(q, x, y, s, time) {
  for (const [k, c] of [[1, '#d63a1a'], [0.7, '#ff8f22'], [0.38, '#ffe27a']]) { const w = Math.sin(time * 17 + x) * s * 0.25 * k; q.beginPath(); q.moveTo(x - s * k, y); q.quadraticCurveTo(x - s * k, y - s * k, x + w, y - s * 2.1 * k); q.quadraticCurveTo(x + s * k, y - s * k, x + s * k, y); q.arc(x, y, s * k, 0, Math.PI); q.fillStyle = c; q.fill(); }
}

// Each hero: back (behind the body), body, head, weapon (rotated to the aim). `v` is { t, fl, st, back, p }.
const HEROES = [
  { // Gunner: stocky dwarf-ish trooper with a ginger beard and a rocket tube on their back
    back({ fl }) {
      g.save(); g.translate(-13, -30); g.rotate(-0.45); tone('M-6 -24L6 -24L6 20L-6 20Z', '#7c8a90', '#566167'); put('M-7 -24L7 -24L7 -18L-7 -18Z', '#c23b2e'); put('M-4 -24L0 -34L4 -24Z', '#e7e2d2', 2.4); stroke('M-6 6L6 6', INK, 2); g.restore();
      drape(`M-13 -28L13 -28L${18 + fl} 1L${2 + fl} -3L${-18 + fl} 1Z`, '#4b572c');
    },
    body() {
      tone(TORSO, '#7f8f48', '#59662f'); put('M-5 -34L5 -34L2 -8L-3 -8Z', '#d8c79b', 2); stroke('M-9 -33L-3 -20M9 -33L3 -20', '#59662f', 3.5);
      stroke('M-14 -29L13 -11', INK, 9); stroke('M-14 -29L13 -11', '#6b4626', 6); for (let k = 0; k < 5; k++) { g.save(); g.translate(-10 + k * 5, -26.5 + k * 3.4); g.rotate(0.6); g.fillStyle = '#f2c14e'; g.fillRect(-1.5, -4, 3, 7); g.fillStyle = '#b5672a'; g.fillRect(-1.5, -5.5, 3, 2.2); g.restore(); }
      put('M-16 -10L16 -10L16 -5Q0 1 -16 -5Z', '#5a3a20', 2.4); put('M-4 -10.5L4 -10.5L4 -3.5L-4 -3.5Z', '#e0b345', 2); put('M8 -9L14 -9L14 -1L8 -1Z', '#7a5230', 2);
      pads(() => { tone('M20 -30Q14 -39 7 -34L8 -25L20 -23Z', '#93a355', '#66743a', 2.6); stroke('M10 -27L18 -25.5', '#dfe6a8', 1.6); });
    },
    head({ back }) {
      tone(HEAD, back ? '#b5552a' : '#f0bd93', back ? '#8f3f18' : '#cf8f66');
      if (!back) { eyes('#4c7a3a', 1.5); put('M-13 -44Q-14 -27 1 -24Q15 -27 15 -43Q12 -38 8 -39Q3 -41 -3 -38Q-9 -37 -13 -44Z', '#c9602a', 2.6); stroke('M-6 -34L-5 -29M1 -33L1 -27M8 -34L7 -29', '#8f3f18', 1.8); put('M4 -38Q7 -36 10 -38', null, 2, '#5a2410'); dot(7.5, -41, 2.4, '#e09a72', 1.6); }
      tone('M-17 -49Q-17 -66 0 -67Q17 -66 18 -49Q0 -54 -17 -49Z', '#6d7c3c', '#4a5628', 3); stroke('M0 -66L0 -53', '#4a5628', 2); dot(-9, -58, 1.5, '#b9c47c');
      stroke('M-17 -53Q0 -58 18 -53', '#3a2a1c', 4); if (!back) for (const x of [2, 12]) { dot(x, -57, 5.6, '#b8863b', 2.4); dot(x, -57, 3.7, '#8fdcec'); stroke(`M${x - 2} -57L${x + 1} -60`, '#fff', 1.5); }
    },
    weapon({ p }) {
      const k = p.cd[0] > 0.05 ? -4 : 0; g.translate(k, 0); limb(40, 7, '#7f8f48', '#d8c79b', true);
      tone('M4 -8L38 -8L38 7L22 7L4 5Z', '#8b979e', '#5b666c'); put('M38 -5L57 -5L57 3L38 3Z', '#4a5358', 2.6); stroke('M43 -5L43 3M48 -5L48 3M53 -5L53 3', '#aab5ba', 1.6); put('M56 -7L62 -7L62 5L56 5Z', '#2f373b', 2.4);
      put('M-7 -5L5 -7L5 5L-9 8Z', '#7a4d28', 2.6); dot(25, 11, 8.5, '#b8863b', 2.8); dot(25, 11, 3, '#7a5230', 1.6); put('M14 -12L28 -12L28 -8L14 -8Z', '#39444a', 2); stroke('M8 -4L34 -4', '#c4ced2', 1.8);
      arm(12, 7, '#7f8f48', '#d8c79b', '#3f3a34'); hand(40, 5, '#5a5248'); stroke('M8 1L20 1M27 1L35 1', '#5b666c', 1.6); for (const x of [12, 31]) dot(x, -1, 1.2, '#39444a'); put('M46 -9L50 -9L50 -5L46 -5Z', '#c23b2e', 1.6);
    },
  },
  { // Samurai: lacquered red armour, straw kasa and a red half-mask
    back({ t }) { g.save(); g.translate(-8, -16); g.rotate(2.65); tone('M-3 -4L36 -4L38 0L36 4L-3 4Z', '#33385e', '#20243f', 2.6); stroke('M8 -4L8 4M26 -4L26 4', '#e0b345', 2.4); g.restore(); live(`M-10 -56Q-22 ${-52 + Math.sin(t * 6) * 3} -27 ${-42 + Math.sin(t * 6 + 1) * 4}`, null, 3, '#c43a2f'); },
    body() {
      tone('M-15 -14L15 -14L19 1L2 -1L0 -6L-2 -1L-19 1Z', '#3a4070', '#262b4f', 2.8); stroke('M-9 -10L-11 -1M9 -10L11 -1', '#262b4f', 1.8);
      tone('M-13 -34Q0 -37 13 -34L14 -14L-14 -14Z', '#c43a2f', '#8c211c'); for (const y of [-28, -22]) { stroke(`M-13 ${y}L13 ${y}`, '#6e1814', 2); g.strokeStyle = '#f2d389'; g.lineWidth = 1.5; for (let x = -10; x <= 10; x += 5) { g.beginPath(); g.moveTo(x, y - 2.5); g.lineTo(x, y + 2.5); g.stroke(); } }
      put('M-14 -17L14 -17L15 -11L-15 -11Z', '#f0c75a', 2.4); put('M3 -14L10 -4L6 -3L1 -12Z', '#f0c75a', 2);
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); tone('M7 -35Q18 -38 22 -27L21 -18L10 -20Z', '#d9483b', '#8c211c', 2.6); stroke('M10 -29L22 -26M10 -24L21.5 -21', '#f2d389', 1.7); g.restore(); }
    },
    head({ back }) {
      tone(HEAD, back ? '#3a3036' : '#f1c49c', back ? '#2a2226' : '#cf9468'); put('M-14 -48Q-16 -60 0 -60Q-6 -52 -9 -38Z', '#2a2226', 0);
      if (!back) { eyes('#6a3a22', 2.4); put('M-10 -40Q3 -44 15 -41Q14 -29 3 -28Q-8 -30 -10 -40Z', '#a82c24', 2.6); stroke('M2 -36L12 -36M4 -33L10 -33', '#5e130f', 1.8); stroke('M-2 -39Q1 -35 -1 -32', '#f2d389', 1.6); }
      tone('M-29 -48Q-14 -57 0 -74Q14 -57 29 -48Q0 -40 -29 -48Z', '#e6c582', '#b98f4c', 3, 5, -3); stroke('M0 -73L-17 -47M0 -73L-6 -45M0 -73L6 -45M0 -73L17 -47', '#b98f4c', 1.7); stroke('M-20 -52Q0 -46 20 -52M-11 -60Q0 -56 11 -60', '#a57b3c', 1.6); dot(0, -72, 2.6, '#c43a2f', 1.8);
    },
    weapon({ p }) {
      const q = p.swing > 0 ? (1 - p.swing / 0.22) * 2.5 - 1.25 : p.guard > 0 ? -1.3 : 0.7; g.rotate((p.combo % 2 ? -1 : 1) * q);
      arm(12, 1, '#f3ead6', '#c43a2f', '#33385e'); put('M4 -3L20 -3L20 3L4 3Z', '#2a2f52', 2.4); stroke('M7 -3L10 3M12 -3L15 3', '#f0c75a', 1.6); put('M19 -8L23 -8L23 8L19 8Z', '#e0b345', 2.2);
      put('M23 -4Q52 -9 76 -1Q50 -1 23 4Z', '#f4f8f8', 2.6); stroke('M26 1Q50 -3 70 -2', '#9fb4bb', 1.8);
    },
  },
  { // Necromancer: bone armour over a ragged robe, skull face deep in the hood
    back({ fl }) { live(`M-14 -34L14 -34L${23 + fl} 3L${15 + fl} -3L${9 + fl} 5L${2 + fl} -2L${-6 + fl} 5L${-13 + fl} -3L${-23 + fl} 3Z`, '#2a1f45'); },
    body({ fl }) {
      tone(`M-12 -34Q0 -37 12 -34L${17 + fl} 0L${9 + fl} -4L${3 + fl} 2L${-4 + fl} -4L${-10 + fl} 2L${-17 + fl} -2Z`, '#5a4490', '#3d2d68', 3, 4, -3, true); live(`M-3 -32L3 -32L${5 + fl} -4L${-3 + fl} -4Z`, '#2a1f45', 0);
      for (const y of [-27, -22, -17]) stroke(`M-8 ${y}Q0 ${y - 4} 8 ${y}`, INK, 5), stroke(`M-8 ${y}Q0 ${y - 4} 8 ${y}`, '#efe9d8', 2.6); stroke('M0 -31L0 -14', '#efe9d8', 2.6);
      stroke('M-15 -11Q0 -6 15 -11', '#d2a640', 3); g.save(); g.translate(-10, -5); g.rotate(0.15); put('M-5 -5L5 -5L5 6L-5 6Z', '#6b2f3a', 2.4); dot(0, 0.5, 2, '#5fe3a1'); g.restore();
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); tone('M7 -36Q17 -40 20 -29Q14 -25 8 -28Z', '#efe9d8', '#bdb49a', 2.6); put('M17 -35L25 -42L21 -31Z', '#efe9d8', 2.2); g.restore(); }
    },
    head({ back, t }) {
      tone('M-17 -40Q-22 -60 -9 -66L-20 -76Q-2 -76 8 -66Q20 -58 17 -40Q12 -28 0 -28Q-13 -28 -17 -40Z', '#4b3880', '#2f2256');
      if (back) { stroke('M-2 -70Q-6 -50 -3 -32', '#2f2256', 2.4); return; }
      put('M-9 -44Q-9 -59 4 -59Q16 -58 16 -45Q15 -31 4 -30Q-8 -32 -9 -44Z', '#120d1e', 2.4, '#d2a640'); put('M-4 -46Q-4 -56 5 -56Q14 -56 14 -46Q14 -41 11 -40L11 -34L0 -34L0 -40Q-4 -41 -4 -46Z', '#efe9d8', 2.2);
      for (const x of [1, 9.5]) { dot(x, -46, 3.3, '#120d1e'); dot(x + 0.5, -46, 1.7 + Math.sin(t * 5) * 0.3, '#5ff0a8'); } put('M5 -43L3.8 -40L6.4 -40Z', '#120d1e', 0); stroke('M3 -38L3 -34M5.8 -38L5.8 -34M8.5 -38L8.5 -34', '#120d1e', 1.3);
    },
    weapon({ t }) {
      stroke('M-16 6L46 6', INK, 9); stroke('M-16 6L46 6', '#7d5a3c', 5); stroke('M-6 4L0 8M10 4L16 8M28 4L34 8', '#4f3623', 2);
      arm(18, 6, '#5a4490', '#d2a640', '#efe9d8'); g.save(); g.translate(54, 5); g.rotate(Math.PI / 2 - 0.3); flame(g, 0, -8, 7, t); g.fillStyle = '#5fe3a1b0'; g.beginPath(); g.ellipse(0, -14, 8, 12, 0, 0, TAU); g.fill();
      put('M-7 -7Q-18 -8 -16 -20Q-11 -14 -5 -13ZM7 -7Q18 -8 16 -20Q11 -14 5 -13Z', '#cfc6ab', 2.2); put('M-9 -3Q-9 -13 0 -13Q9 -13 9 -3L5 1L5 7L-5 7L-5 1Z', '#f4eedd', 2.4); dot(-3.6, -3, 2.6, '#1f7a52'); dot(3.6, -3, 2.6, '#1f7a52'); dot(-3.6, -3, 1.3, '#8dffc6'); dot(3.6, -3, 1.3, '#8dffc6'); g.restore();
    },
  },
  { // Pyromancer: a grinning fire mage with a burning mane and a charred coat split by molten seams
    back({ t, fl }) {
      const tail = `M-13 -32L13 -32L${22 + fl * 1.4} 3L${14 + fl} -3L${8 + fl} 6L${1 + fl} -2L${-7 + fl} 6L${-13 + fl} -3L${-23 + fl * 1.4} 4Z`; live(tail, '#2f191d');
      live(`M${22 + fl * 1.4} 3L${14 + fl} -3L${8 + fl} 6L${1 + fl} -2L${-7 + fl} 6L${-13 + fl} -3L${-23 + fl * 1.4} 4`, null, 2.6, '#ff7a22');
      mane(t, 1, '#c8321a', 3); mane(t, 0.8, '#ff7d1c', 0);
    },
    body({ t, fl }) {
      tone(TORSO, '#5a3132', '#38191f'); live(`M-15 -9L-4 -9L${-6 + fl} 2L${-18 + fl} 0ZM15 -9L5 -9L${7 + fl} 2L${18 + fl} 0Z`, '#4a262a', 2.6);
      put('M-5 -34L6 -34L4 -9L-3 -9Z', '#c23b1c', 2.2); put('M-2.5 -33L3.5 -33L2 -10L-1 -10Z', '#ffb03a', 0); stroke('M0.5 -32L-0.5 -26L1.5 -20L0 -13', '#fff1b0', 1.7);
      const hot = 0.65 + Math.sin(t * 4) * 0.35; g.globalAlpha *= hot; stroke('M-12 -27L-8 -23L-11 -18L-8 -13M12 -26L9 -21L12 -16', '#ff8a2a', 1.9); g.globalAlpha /= hot;
      put('M-16 -12L16 -12L16 -7Q0 -3 -16 -7Z', '#7a4a22', 2.4); put('M0 -16Q6 -11 4 -7Q0 -3 -4 -7Q-5 -11 0 -16Z', '#ffd35c', 2.2); for (const x of [-11, 11]) { put(`M${x - 2} -9L${x + 2} -9L${x + 3.6} -1L${x - 3.6} -1Z`, '#ff8a2a', 2); stroke(`M${x - 1.5} -9L${x + 1.5} -9`, '#efe6cf', 2.4); }
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); put('M6 -33L20 -48L19 -31Z', '#38191f', 2.6); stroke('M9 -34L18.5 -44', '#ff8a2a', 1.8); tone('M7 -35Q18 -40 22 -29Q15 -24 8 -27Z', '#e2a640', '#a3661f', 2.6); dot(15, -31, 2, '#7a3c14'); put('M19 -34L27 -39L22 -29Z', '#e2a640', 2.2); g.restore(); }
    },
    head({ t, back }) {
      if (back) { tone(HEAD, '#c8321a', '#8f2012'); mane(t, 0.8, '#ff7d1c', 0); mane(t, 0.5, '#ffd24a', 0); return; }
      tone(HEAD, '#e0986a', '#b5683f'); dot(-11, -43, 3.4, '#c97b50', 2); dot(-11, -38, 1.9, '#e2a640', 1.4);
      eyes('#ff6a13', 2.6, '#fff3cf'); stroke('M-1 -39L-3 -35L0 -37L-1 -33M13.5 -40L13 -36', '#c8321a', 2); put('M1 -37.5Q8 -36 12.5 -39Q11 -32.5 6 -32.5Q2.5 -33 1 -37.5Z', '#6e1f16', 1.8); put('M2.5 -37L11.2 -38L10.5 -36Q7 -35 3.4 -35.3Z', '#fff', 0); stroke('M7 -43L8.6 -40.5L7 -40', '#a5552f', 1.6);
      // burning fringe swept back from the forehead
      const w = Math.sin(t * 9) * 1.6; for (const [k, c, l] of [[1, '#c8321a', 2.6], [0.74, '#ff7d1c', 0], [0.44, '#ffd24a', 0]]) { g.save(); g.translate(-1, -56); g.scale(k, k); live(`M-15 11Q-17 -4 -6 -6Q${-4 + w} -17 ${4 + w} -20Q3 -12 8 -9Q${13 + w} -14 ${18 + w} -13Q14 -7 16.5 5Q13 -1 10 0Q9 4 11 7Q4 5 3 0Q0 5 1 8Q-6 5 -7 0Q-13 4 -15 11Z`, c, l); g.restore(); }
    },
    weapon({ t }) {
      arm(18, 0, '#4a262a', '#e2a640', '#e0986a'); put('M7 -6L15 -5L15 5L7 6Z', '#e2a640', 2.4); stroke('M11 -5L11 5', '#a3661f', 1.8); dot(18, 0, 5.2, '#e0986a', 2.4);
      g.save(); g.translate(35, 0); for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; dot(Math.cos(a) * 15, Math.sin(a) * 9, 2.3, '#ffb03a'); } flame(g, 0, 4, 11, t); g.restore();
    },
  },
  { // Frost Witch: tall icy hat, long white hair and a crystal staff
    back({ fl }) { live(`M-13 -50Q${-24 + fl} -34 ${-19 + fl} -10Q-10 -14 0 -12Q10 -14 ${17 + fl} -10Q21 -32 13 -50Z`, '#dcebf5'); live(`M${-16 + fl} -32L${-15 + fl} -14M${13 + fl} -32L${13 + fl} -14`, null, 2, '#a9c6da'); },
    body({ fl }) {
      tone(`M-11 -34Q0 -37 11 -34L${19 + fl} 0Q${10 + fl} 4 ${1 + fl} 1Q${-9 + fl} 4 ${-19 + fl} 0Z`, '#3f6fae', '#28497d', 3, 4, -3, true); live(`M${-18 + fl} -2Q${-9 + fl} 2 ${1 + fl} -1Q${10 + fl} 2 ${18 + fl} -2`, null, 3, '#cfeefb'); stroke('M-5 -12L-9 -3M5 -12L9 -3', '#28497d', 2);
      put('M-12 -17L12 -17L13 -12L-13 -12Z', '#cfeefb', 2.2); put('M0 -20L5 -14.5L0 -9L-5 -14.5Z', '#7fe0ff', 2.2); stroke('M-6 -31L0 -20L6 -31', '#cfeefb', 2);
      put('M-17 -31Q-15 -38 -8 -36Q0 -39 8 -36Q15 -38 17 -31Q14 -26 8 -29Q0 -25 -8 -29Q-14 -26 -17 -31Z', '#f6fbff', 2.6);
    },
    head({ back }) {
      tone(HEAD, back ? '#dcebf5' : '#d7e6f3', back ? '#a9c6da' : '#a7bfd9');
      if (!back) { eyes('#2aa5d8', 0.6); dot(-1, -39, 2.4, '#e8a9c4'); dot(13, -39, 2, '#e8a9c4'); stroke('M5 -36.5Q8 -34.5 10.5 -37', '#5a3a5e', 2); put('M-15 -52Q-17 -38 -12 -30Q-9 -42 -3 -53ZM15 -52Q17 -44 14 -38Q13 -47 7 -53Z', '#f0f7fc', 2.2); }
      tone('M-15 -55Q-11 -74 -20 -88Q-2 -84 8 -70Q13 -62 15 -55Z', '#35609c', '#223f6d', 3); put('M-27 -53Q0 -64 27 -53Q14 -47 0 -48Q-14 -47 -27 -53Z', '#4a80c2', 3); put('M-14 -57Q0 -62 13 -57L12 -61Q0 -66 -13 -61Z', '#cfeefb', 1.8); put('M-20 -51L-18 -43L-15 -50ZM-2 -48M18 -50L20 -42L22 -51Z', '#bff0ff', 1.8); stroke('M4 -65L4 -57M0.5 -63L7.5 -59M7.5 -63L0.5 -59', '#fff', 1.7); dot(-19, -87, 3, '#cfeefb', 2);
    },
    weapon({ t }) {
      stroke('M-16 5L42 5', INK, 8); stroke('M-16 5L42 5', '#9ab6cc', 4.4); arm(17, 5, '#3f6fae', '#f6fbff', '#d7e6f3'); put('M40 -2L46 -8L46 18L40 12Z', '#5d86ab', 2.2);
      put('M44 5L51 -7L68 5L51 17Z', '#7fe0ff', 2.8); put('M51 -7L68 5L52 5Z', '#d5f7ff', 0); put('M44 -4L49 -15L52 -5ZM44 14L49 25L52 15Z', '#a9ecff', 2.2); const a = t * 2.4; for (const k of [0, 2.1, 4.2]) dot(56 + Math.cos(a + k) * 17, 5 + Math.sin(a + k) * 15, 1.8, '#fff');
    },
  },
  { // Ranger: hooded archer with an auburn braid and a full quiver
    back({ fl }) {
      g.save(); g.translate(-12, -30); g.rotate(-0.5); for (const [x, c] of [[-4, '#e5607a'], [0, '#f3ead6'], [4, '#f0b23c']]) { stroke(`M${x} -20L${x} 0`, '#8a6a48', 2); put(`M${x - 2.6} -26L${x} -29L${x + 2.6} -26L${x + 2.6} -18L${x - 2.6} -18Z`, c, 1.7); } tone('M-7 -14L7 -14L5 16L-5 16Z', '#8a5a32', '#5e3b1e'); stroke('M-6.5 -8L6.5 -8', '#e0b345', 2.4); g.restore();
      drape(`M-12 -34L12 -34L${19 + fl * 1.3} 0Q${8 + fl} 5 ${-2 + fl} 1Q${-12 + fl} 6 ${-22 + fl * 1.3} 0Z`, '#2c5a3c');
    },
    body() {
      tone(TORSO, '#9a6a3e', '#6d4724'); put('M-7 -34L7 -34L3 -24L-3 -24Z', '#f0e3c4', 2); stroke('M-2 -23L2 -20M2 -23L-2 -20M-2 -18L2 -15M2 -18L-2 -15', '#f0e3c4', 1.6); stroke('M12 -32L-13 -12', INK, 6.5); stroke('M12 -32L-13 -12', '#5e3b1e', 4);
      tone('M-15 -11L15 -11L17 -1L6 -4L0 0L-6 -4L-17 -1Z', '#4c8a57', '#336540', 2.6); put('M-15 -13L15 -13L15 -9L-15 -9Z', '#5e3b1e', 2); put('M-3 -14L3 -14L3 -8L-3 -8Z', '#e0b345', 1.8);
      pads(() => { tone('M6 -36Q17 -39 20 -28L9 -25Z', '#4c8a57', '#336540', 2.6); }); put('M0 -36L4 -32L0 -28L-4 -32Z', '#e0b345', 1.8);
    },
    head({ back, fl }) {
      tone('M-17 -42Q-20 -62 -4 -65Q-12 -69 -19 -67Q-3 -76 9 -65Q20 -57 17 -42Q14 -29 0 -28Q-14 -29 -17 -42Z', '#4c8a57', '#2f5f3c');
      if (back) { stroke('M0 -68Q-4 -48 0 -30', '#2f5f3c', 2.4); return; }
      put('M-8 -45Q-8 -59 4 -59Q16 -58 16 -45Q14 -31 4 -30Q-7 -32 -8 -45Z', '#efbd94', 2.4); put('M-8 -46Q-9 -60 5 -60Q16 -59 16 -48Q12 -54 7 -55Q4 -50 -3 -50Q-6 -48 -8 -46Z', '#b5512a', 2); g.save(); g.translate(3, 0); g.scale(0.88, 1); eyes('#3f8f4e', 0.8); g.restore(); stroke('M5 -36Q8 -34.5 11 -36.5', '#8a3b2a', 2); for (const [x, y] of [[1, -40], [3.5, -39], [13, -40]]) dot(x, y, 0.8, '#c0794f');
      for (let k = 0; k < 4; k++) dot(-9 - k * 0.8 + fl * k * 0.25, -34 + k * 5.4, 4.2 - k * 0.5, k % 2 ? '#c9632f' : '#b5512a', 2); dot(-12 + fl, -13, 1.9, '#e0b345', 1.4);
    },
    weapon({ p, t }) {
      const pull = Math.min(1, 1 - p.cd[0] / 0.5) * 13; g.lineCap = 'round'; limb(41, 0, '#4c8a57', '#6d4724', true); live(`M22 -30L${22 - pull} 0L22 30`, null, 1.8, '#f6f1e2'); stroke('M22 -31Q46 -18 42 0Q46 18 22 31', INK, 8.5); stroke('M22 -31Q46 -18 42 0Q46 18 22 31', '#a3662f', 4.8); stroke('M41 -6L41 6', '#4c8a57', 6); dot(22, -31, 2.6, '#e0b345', 1.7); dot(22, 31, 2.6, '#e0b345', 1.7);
      if (pull > 3) { live(`M${22 - pull} 0L56 0`, null, 2.8, '#8a6a48'); put('M54 -5L65 0L54 5Z', '#dbe5e8', 2); } stroke('M27 -27Q33 -24 36 -19M27 27Q33 24 36 19', '#d9a45c', 1.6); hand(41, 0, '#efbd94', 'grip', Math.PI / 2); arm(24 - pull, 0, '#4c8a57', '#6d4724', '#efbd94');
    },
  },
  { // Paladin: full plate, winged helm, sun tabard
    back({ fl }) { drape(`M-15 -34L15 -34L${22 + fl * 1.3} 2Q${10 + fl} 6 ${fl} 2Q${-12 + fl} 7 ${-25 + fl * 1.3} 2Z`, '#2e5fb0'); live(`M${-24 + fl * 1.3} 0Q${-12 + fl} 5 ${fl} 0Q${10 + fl} 4 ${21 + fl * 1.3} 0`, null, 2.6, '#e8b93f'); },
    body() {
      tone('M-15 -34Q0 -38 15 -34L17 -7Q0 -1 -17 -7Z', '#dde5ea', '#97a6b1'); put('M-8 -35L8 -35L9 0L0 4L-9 0Z', '#3a72c8', 2.4); stroke('M-7.5 -34L-8 -1M7.5 -34L8 -1', '#e8b93f', 1.9);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; live(`M${Math.cos(a) * 4} ${-20 + Math.sin(a) * 4}L${Math.cos(a) * 7.4} ${-20 + Math.sin(a) * 7.4}`, null, 1.9, '#ffd75e'); } dot(0, -20, 3.4, '#ffd75e', 1.6);
      put('M-17 -11L17 -11L17 -7L-17 -7Z', '#8a5a32', 2.2); put('M-4 -12.5L4 -12.5L4 -5.5L-4 -5.5Z', '#e8b93f', 1.9);
      pads(() => { tone('M7 -37Q21 -44 26 -29Q25 -22 11 -24Z', '#eef3f6', '#9fb0bb', 2.8); stroke('M9 -26Q19 -23 25 -28', '#e8b93f', 2.4); stroke('M13 -35Q19 -34 22 -29', '#fff', 1.8); });
    },
    head({ back }) {
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); put('M13 -54Q26 -56 30 -72Q21 -69 18 -64Q17 -68 13 -70Z', '#fbf7e8', 2.4); stroke('M16 -58Q22 -60 26 -67', '#d5c89c', 1.6); g.restore(); }
      tone('M-16 -44Q-17 -64 0 -65Q17 -64 17 -44L15 -32Q0 -26 -14 -32Z', '#dde5ea', '#97a6b1'); put('M-3 -66L3 -66L3 -48L-3 -48Z', '#e8b93f', 2); if (back) { stroke('M-15 -40Q0 -35 16 -40', '#97a6b1', 2.4); return; }
      put('M-9 -51L16 -51L16 -43L9 -42L8 -31L2 -31L1 -42L-9 -43Z', '#e8b93f', 2.2); put('M-6.5 -49L15 -49L15 -45L7 -44L6 -33L4 -33L3 -44L-6.5 -45Z', '#16222b', 0); dot(0, -47, 2, '#8fe3ff'); dot(11, -47, 2, '#8fe3ff'); stroke('M-11 -38L-6 -38M-11 -35L-6 -35M11 -37L14 -37', '#7c8b96', 1.8);
    },
    weapon({ p }) {
      const q = p.swing > 0 ? (1 - p.swing / 0.22) * 2.5 - 1.25 : 0.35; g.rotate((p.combo % 2 ? -1 : 1) * q); stroke('M-6 2L48 2', INK, 9); stroke('M-6 2L48 2', '#7a4d28', 5); stroke('M20 -1L23 5M36 -1L39 5', '#e8b93f', 2); arm(28, 2, '#dde5ea', '#e8b93f', '#b4c0c9', 'plate', true); arm(12, 2, '#dde5ea', '#e8b93f', '#b4c0c9', 'plate');
      tone('M44 -17L62 -17L65 -11L65 15L62 21L44 21L41 15L41 -11Z', '#dde5ea', '#97a6b1', 3); put('M41 -5L65 -5L65 9L41 9Z', '#e8b93f', 2.2); dot(53, 2, 4, '#8fe3ff', 2); stroke('M46 -13L60 -13', '#fff', 2); stroke('M46 14L59 14M46 -8L60 -8', '#7c8b96', 1.4); for (const y of [-14, 18]) dot(53, y, 1.3, '#7c8b96'); dot(51.8, 0.6, 1.3, '#fff');
    },
  },
  { // Assassin: wrapped face, long crimson scarf, twin curved daggers
    back({ t, st }) { const w = (k) => Math.sin(t * 7 + k) * 4, l = Math.abs(st) > 0.5 ? 10 : 0; for (const [o, c] of [[0, '#8f1f3f'], [6, '#c92f58']]) live(`M-6 ${-37 + o * 0.4}Q${-20 - l} ${-42 + w(o)} ${-34 - l} ${-34 + o + w(o + 1)}Q${-30 - l} ${-28 + o + w(o + 1)} ${-36 - l} ${-25 + o + w(o + 1.5)}Q-18 ${-29 + w(o)} -4 -29Z`, c, 2.6); },
    body({ fl }) {
      tone(TORSO, '#454063', '#2a2640'); stroke('M-12 -31L10 -9M12 -31L-10 -9', INK, 5); stroke('M-12 -31L10 -9M12 -31L-10 -9', '#7a5a3c', 2.8); dot(0, -20, 3.4, '#c9ced6', 2);
      live(`M-15 -10L-3 -10L${-6 + fl} 3L${-19 + fl} -1ZM15 -10L3 -10L${7 + fl} 3L${18 + fl} -1Z`, '#332e4e', 2.6); put('M-15 -12L15 -12L15 -8L-15 -8Z', '#7a5a3c', 2.2); for (const x of [-10, -5, 6, 11]) { put(`M${x - 1.4} -11L${x + 1.4} -11L${x} -3Z`, '#c9ced6', 1.5); }
      pads(() => { tone('M7 -35Q16 -38 19 -28L10 -25Z', '#5b5580', '#332e4e', 2.6); stroke('M10 -31L18 -28', '#8b84b5', 1.7); });
    },
    head({ back, t }) {
      tone('M-16 -41Q-20 -60 -6 -65Q-3 -72 5 -73Q4 -67 11 -63Q19 -56 17 -41Q12 -28 0 -28Q-13 -29 -16 -41Z', '#454063', '#2a2640'); if (back) { stroke('M3 -70Q-3 -50 0 -31', '#2a2640', 2.4); put('M-14 -36Q0 -29 15 -36L13 -30Q0 -25 -12 -30Z', '#c92f58', 2.2); return; }
      put('M-8 -46Q-7 -58 5 -58Q16 -57 16 -46Q15 -31 4 -30Q-7 -32 -8 -46Z', '#1a1728', 2.4); put('M-7 -50Q4 -55 16 -50L16 -42Q5 -40 -7 -43Z', '#d9a27c', 0);
      for (const [x, k] of [[1, 1], [10, 1]]) { put(`M${x - 4} -48L${x + 4} -46.5L${x + 3} -43.6L${x - 2.5} -44Z`, '#fff', 1.6); dot(x + 0.8, -45.7, 1.7, '#e0407a'); } stroke('M-6 -51L5 -48.6M8 -48.6L16 -51', INK, 2.8); stroke('M12 -52L9.5 -41', '#9c4f45', 1.7);
      put('M-9 -41Q4 -37 17 -41L15 -32Q3 -25 -8 -32Z', '#c92f58', 2.4); stroke('M-5 -37Q4 -33 13 -37', '#8f1f3f', 1.9);
    },
    weapon({ p }) {
      const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0; const knife = () => { put('M3 -3L12 -3L12 3L3 3Z', '#7a2a44', 2); put('M11 -6L14 -6L14 6L11 6Z', '#c9a24a', 1.8); put('M14 -4Q28 -9 38 2Q26 0 14 4Z', '#e8eef2', 2.3); stroke('M16 1Q26 -3 33 -1', '#9fb0bb', 1.5); };
      for (const s of [-1, 1]) { g.save(); g.translate(0, s * 9 + 2); g.rotate(s * (0.5 - q * 0.6)); const x = 13 + (p.combo % 2 === (s > 0 ? 1 : 0) ? q * 20 : 0); limb(x, 0, '#454063', '#7a5a3c', s < 0); g.save(); g.translate(x - 3, 0); knife(); g.restore(); hand(x + 3, 0, '#3a3558'); g.restore(); }
    },
  },
  { // Engineer: hard hat, pink bunches, toolbox backpack and a copper blunderbuss
    back({ t, fl }) {
      stroke('M-19 -40L-22 -62', INK, 5); stroke('M-19 -40L-22 -62', '#aab5ba', 2.2); dot(-22, -64, 3.6, Math.sin(t * 6) > 0 ? '#ff5a4a' : '#8f2a22', 2);
      tone('M-27 -41L-7 -41L-7 -9L-27 -9Z', '#c9793a', '#8f4f20'); stroke('M-27 -30L-8 -30', '#8f4f20', 2.4); put('M-20 -33L-14 -33L-14 -27L-20 -27Z', '#f0c75a', 1.8);
      g.save(); g.translate(-18, -18); g.rotate(t * 1.4); for (let k = 0; k < 6; k++) { g.rotate(TAU / 6); put('M-2 -9L2 -9L2 -5L-2 -5Z', '#dbe5e8', 1.6); } dot(0, 0, 6, '#dbe5e8', 2); dot(0, 0, 2, '#566167'); g.restore();
      live(`M-13 -47Q${-24 + fl} -48 ${-25 + fl} -35Q${-20 + fl} -30 -12 -38Z`, '#f07fa8', 2.6);
    },
    body() {
      tone(TORSO, '#f3ead6', '#cdbf9d'); tone('M-11 -27L11 -27L16 -7Q0 -1 -16 -7Z', '#2f8f8a', '#1f6562'); stroke('M-9 -34L-8 -26M9 -34L8 -26', INK, 6.5); stroke('M-9 -34L-8 -26M9 -34L8 -26', '#2f8f8a', 3.6); dot(-8, -25, 2, '#f0c75a', 1.4); dot(8, -25, 2, '#f0c75a', 1.4);
      put('M-6 -22L6 -22L5 -14L-5 -14Z', '#257571', 2); stroke('M-2 -26L-2 -20M2 -27L2 -20', '#dbe5e8', 2); put('M-16 -11L16 -11L16 -6Q0 -1 -16 -6Z', '#7a4d28', 2.4); put('M-13 -9L-6 -9L-7 0L-12 0Z', '#a3662f', 2); stroke('M10 -9L12 1', '#dbe5e8', 3); dot(12, 2, 2.6, '#dbe5e8', 1.6);
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); tone('M7 -35Q17 -37 19 -27L10 -25Z', '#f3ead6', '#cdbf9d', 2.6); g.restore(); }
    },
    head({ back }) {
      tone(HEAD, back ? '#f07fa8' : '#a8693f', back ? '#c4557f' : '#7f4a28');
      if (!back) { put('M-15 -52Q-17 -38 -11 -35Q-9 -44 -4 -53Z', '#f07fa8', 2.2); put('M16 -52Q17 -45 14 -41Q12 -48 8 -53Z', '#f07fa8', 2); eyes('#2f8f8a', -0.6); dot(-2, -39, 2.4, '#d9835c'); dot(14, -39, 1.8, '#d9835c'); put('M2 -38Q7 -36 12 -38Q10 -33 7 -33Q3.5 -33 2 -38Z', '#fff', 1.8); stroke('M-6 -41L-3 -37', '#3a2a1c', 2.4); }
      tone('M-17 -51Q-17 -70 0 -71Q17 -70 17 -51Z', '#ffc93c', '#d6952a'); put('M-3.5 -72L3.5 -72L4 -52L-4 -52Z', '#ffe08a', 2); put('M-20 -53Q0 -58 24 -52Q25 -48 21 -48Q0 -53 -19 -49Z', '#ffc93c', 2.6); if (!back) { dot(9, -61, 5, '#566167', 2.2); dot(9, -61, 3, '#fff7c9'); }
    },
    weapon({ p }) {
      g.translate(p.cd[0] > 0.55 ? -7 : 0, 0); put('M-9 -4L6 -6L6 5L-11 9Z', '#7a4d28', 2.6); tone('M4 -7L34 -6L34 5L4 6Z', '#d98a4a', '#9c5626', 2.8); stroke('M13 -6L13 5M24 -6L24 5', '#f0c75a', 2.6);
      tone('M33 -6Q42 -7 50 -14L50 13Q42 6 33 5Z', '#e8a566', '#9c5626', 2.8); put('M49 -15Q54 -1 49 14Q45 -1 49 -15Z', '#3a2a1c', 2.2); put('M10 -14L22 -14L20 -6L12 -6Z', '#aab5ba', 2.2); dot(16, -17, 3.4, '#ff8f6b', 1.8); arm(11, 6, '#f3ead6', '#2f8f8a', '#6b4626'); dot(28, 7, 5.2, '#6b4626', 2.4);
    },
  },
  { // Shaman: antlered wolf hood, face paint and a staff that holds a storm
    back({ fl }) { drape(`M-15 -36L15 -36L${22 + fl} -1L${15 + fl} -5L${10 + fl} 3L${3 + fl} -4L${-4 + fl} 4L${-11 + fl} -4L${-17 + fl} 3L${-24 + fl} -3Z`, '#6f6a76'); live(`M${-20 + fl} -10L${-14 + fl} -14L${-8 + fl} -8M${8 + fl} -9L${14 + fl} -14L${19 + fl} -9`, null, 2, '#9a94a3'); },
    body({ t, fl }) {
      tone(TORSO, '#7a4f33', '#543320'); stroke('M-10 -31L0 -17L10 -31', '#efe9d8', 2); for (const [x, y] of [[-7, -26], [-3, -21], [3, -21], [7, -26]]) put(`M${x - 2} ${y}L${x + 2} ${y}L${x} ${y + 6}Z`, '#fff8e6', 1.4); dot(0, -15, 4, '#58e0e6', 2); dot(0, -15, 1.4 + Math.sin(t * 5) * 0.6, '#fff');
      live(`M-14 -11L14 -11L${15 + fl} 0L${7 + fl} -3L${1 + fl} 3L${-6 + fl} -3L${-15 + fl} 1Z`, '#2f7f8c', 2.6); stroke('M-12 -6L-8 -9L-4 -6L0 -9L4 -6L8 -9L12 -6', '#ffd35c', 1.9);
      pads(() => { tone('M5 -37L12 -42L14 -37L21 -38L20 -31L25 -26L17 -24L8 -26Z', '#a9a3b1', '#6f6a76', 2.6); });
    },
    head({ back }) {
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (const [c, w] of [[INK, 7], ['#d8c49a', 3.6]]) stroke('M9 -62Q14 -74 24 -78Q30 -84 29 -93M20 -76Q17 -84 19 -92M26 -80Q33 -79 37 -84', c, w); g.restore(); }
      tone('M-18 -40Q-22 -62 -10 -67L-14 -78L-3 -70L4 -70L13 -78L11 -66Q22 -58 18 -40Q12 -28 0 -28Q-13 -28 -18 -40Z', '#a9a3b1', '#6f6a76'); if (back) { stroke('M-8 -62L-5 -52M0 -64L0 -48M8 -62L5 -52', '#6f6a76', 2.4); return; }
      put('M-10 -44Q-10 -57 4 -57Q16 -57 16 -45Q15 -30 4 -29Q-9 -31 -10 -44Z', '#8a5638', 2.4); put('M-10 -53L-7 -48L-4 -54L0 -49L4 -55L8 -49L12 -54L15 -48L15 -58L-9 -59Z', '#d9d4df', 1.8);
      stroke('M-7 -41L1 -38M-6 -37L1 -35M15 -41L12 -38', '#58e0e6', 2.4); eyes('#2fc5d0', 1.2); stroke('M5 -34Q8 -33 11 -35', '#4a2a1a', 2); for (const x of [-5, 6]) { dot(x, -65, 2.2, '#ffd35c', 1.5); }
    },
    weapon({ t }) {
      stroke('M-18 5L42 5', INK, 9); stroke('M-18 5L42 5', '#8a5a33', 5); stroke('M26 2L30 8M31 2L35 8', '#ffd35c', 2.2); live(`M24 8Q${20 + Math.sin(t * 5) * 3} 17 26 22`, null, 3, '#e5607a'); arm(16, 5, '#7a4f33', '#a9a3b1', '#8a5638');
      for (const [c, w] of [[INK, 8], ['#8a5a33', 4.4]]) stroke('M42 5Q46 -10 60 -9M42 5Q46 20 60 19', c, w); dot(56, 5, 9, '#2a9fc2', 2.4); dot(56, 5, 5.5, '#a5f6ff'); g.strokeStyle = '#fff'; g.lineWidth = 2; const n = Math.floor(t * 14); for (let k = 0; k < 3; k++) { const a = (n * 1.7 + k * 2.1) % TAU, c = Math.cos(a), d = Math.sin(a); g.beginPath(); g.moveTo(56 + c * 5, 5 + d * 5); g.lineTo(56 + c * 10 - d * 4, 5 + d * 10 + c * 4); g.lineTo(56 + c * 16, 5 + d * 16); g.stroke(); }
    },
  },
  { // Pirate: tricorn, eyepatch, brass-buttoned coat, hook hand and a parrot
    back({ fl, t }) {
      drape(`M-14 -34L14 -34L${22 + fl * 1.3} 1L${9 + fl} 3L${1 + fl} -5L${-8 + fl} 4L${-23 + fl * 1.3} 1Z`, '#6e1f35'); live(`M${-22 + fl * 1.3} -1L${-8 + fl} 2L${1 + fl} -7L${9 + fl} 1L${21 + fl * 1.3} -1`, null, 2.4, '#e8b93f');
      g.save(); g.translate(-19, -39 + Math.sin(t * 4) * 1); put('M-4 6L-13 18L-6 15L-2 18L1 7Z', '#2a78c9', 2); tone('M-7 -6Q-8 -14 0 -14Q8 -13 6 -3Q5 8 -2 8Q-8 4 -7 -6Z', '#3fbf62', '#26874a', 2.4); put('M-6 -3Q-10 4 -4 9Q0 4 -1 -3Z', '#ffc93c', 1.8); put('M5 -11Q12 -11 9 -4L4 -6Z', '#f2a23c', 1.8); dot(1, -9, 2.3, '#fff', 1.2); dot(1.7, -9, 1, INK); g.restore();
    },
    body() {
      tone(TORSO, '#f6efdc', '#cfc3a2'); stroke('M-2 -30L2 -26M2 -30L-2 -26M-2 -24L2 -20M2 -24L-2 -20', '#8a6a48', 1.5); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); tone('M4 -35L14 -33L18 -5L7 -4Q9 -20 4 -35Z', '#a52f4c', '#6e1f35', 2.6); for (const y of [-26, -19, -12]) dot(9.6 + (-26 - y) * -0.1, y, 1.6, '#ffd75e', 1.1); g.restore(); }
      put('M-14 -13L14 -13L14 -7L-14 -7Z', '#3a2a1c', 2.2); put('M-4.5 -14.5L4.5 -14.5L4.5 -5.5L-4.5 -5.5Z', '#e8b93f', 2); stroke('M11 -33L-11 -13', INK, 6); stroke('M11 -33L-11 -13', '#5a3a20', 3.4);
      pads(() => { tone('M7 -36Q18 -39 21 -28L10 -25Z', '#a52f4c', '#6e1f35', 2.6); stroke('M10 -27L20.5 -29.5', '#e8b93f', 2.4); });
    },
    head({ back }) {
      tone(HEAD, back ? '#3a2430' : '#e8ab7c', back ? '#25161f' : '#bd7d50'); for (const [x, y] of [[-15, -42], [-16, -35], [-13, -29]]) { dot(x, y, 4, '#4a2e3b', 2); } dot(-14, -31, 1.7, '#ffd75e', 1.2);
      if (!back) { eyes('#3a86b8', 1.8); put('M-3 -50L8 -49.5L7 -41Q2 -38 -2 -42Z', '#1d1520', 2); stroke('M-14 -51L-2 -49M8 -49L16 -52', '#1d1520', 2.4); put('M-9 -39Q-5 -26 5 -25Q14 -27 15 -38Q11 -36 8 -37.5Q3 -39 -1 -37Q-5 -36 -9 -39Z', '#4a2e3b', 2.2); put('M3 -34.5Q8 -32.5 12 -35.5Q10 -31 7 -31Q4 -31.5 3 -34.5Z', '#fff', 1.5); put('M8.4 -34L10.4 -34.6L10 -32L8.8 -32Z', '#ffd75e', 0); }
      tone('M-26 -57Q-22 -68 -14 -63Q-10 -78 2 -77Q13 -77 15 -64Q23 -69 27 -57Q14 -50 0 -51Q-14 -50 -26 -57Z', '#473243', '#2b1d2a'); stroke('M-25 -57Q-13 -51 0 -52Q14 -51 26 -57', '#e8b93f', 2.6); if (!back) { dot(2, -65, 4.6, '#f6efdc', 1.8); put('M-0.5 -62L4.5 -62L4 -58.6L0 -58.6Z', '#f6efdc', 1.5); dot(0.4, -65, 1.2, INK); dot(3.6, -65, 1.2, INK); } live('M-12 -66Q-24 -80 -31 -72Q-24 -72 -20 -62Z', '#f0605a', 2.2);
    },
    weapon({ p }) {
      g.save(); g.translate(p.cd[0] > 0.32 ? -5 : 0, 0); g.translate(9, 0); limb(9, 3, '#a52f4c', '#f6efdc', true); put('M3 -4L14 -5L11 8Q8 15 3 13Q5 5 3 -4Z', '#7a4d28', 2.6); dot(5, 12, 3.2, '#e8b93f', 1.8); tone('M10 -8L42 -7L42 1L12 3Z', '#aab5ba', '#6d7a80', 2.6); put('M12 -1L34 -1L32 4L12 4Z', '#8a5a33', 2.2); put('M41 -9L47 -10L47 4L41 3Z', '#e8b93f', 2.2); put('M15 -8L20 -15L23 -8Z', '#566167', 2);
      stroke('M26 -8L26 -1M35 -8L35 0', '#e8b93f', 2.2); stroke('M14 1.6L30 1.6', '#c08a52', 1.2); dot(19, -4, 2, '#e8b93f', 1.4); hand(9, 3, '#e8ab7c'); g.restore();
      limb(8, 15, '#a52f4c', '#f6efdc'); g.save(); g.translate(10, 16); tone('M-5 -5.5L3 -4.5L5 0L3 4.5L-5 5.5Z', '#8a5a33', '#5a3a20', 2.2); stroke('M-2 -4.6L-2 4.6', '#e8b93f', 1.8); for (const [c, w] of [[INK, 7], ['#c3ced3', 3.8], ['#f6fafb', 1.3]]) stroke('M5 0Q17 -4 17 6Q16 14 8 12', c, w); g.restore();
    },
  },
  { // Vampire: slick widow's peak, towering red-lined collar, long pale claws
    back({ fl, t }) {
      live(`M-15 -36L15 -36L${25 + fl * 1.4} -1L${17 + fl} -6L${11 + fl} 4L${3 + fl} -4L${-4 + fl} 5L${-11 + fl} -4L${-18 + fl} 4L${-27 + fl * 1.4} -2Z`, '#26182c'); live(`M${25 + fl * 1.4} -1L${17 + fl} -6L${11 + fl} 4L${3 + fl} -4L${-4 + fl} 5L${-11 + fl} -4L${-18 + fl} 4L${-27 + fl * 1.4} -2`, null, 2.2, '#c22643');
      put('M-10 -32L-29 -64Q-16 -60 -4 -50L-2 -32ZM10 -32L29 -64Q18 -60 8 -50L4 -32Z', '#c22643', 3); put('M-14 -36L-29 -64L-23 -42Z', '#26182c', 2); put('M14 -36L29 -64L23 -42Z', '#26182c', 2); for (const k of [0, 3.1]) { const a = t * 1.8 + k; g.save(); g.translate(Math.cos(a) * 30, -58 + Math.sin(a) * 9); const w = Math.sin(t * 16 + k) * 3; live(`M0 2L-4 ${-2 - w}L-9 ${-1 - w}L-6 3L0 5L6 3L9 ${-1 - w}L4 ${-2 - w}Z`, '#4b2a4f', 1.4); g.restore(); }
    },
    body({ fl }) {
      tone(TORSO, '#4a2f55', '#2f1c38'); put('M-7 -35L7 -35L3 -13L-3 -13Z', '#f4eef6', 2); put('M-5 -35L5 -35L3 -30L6 -25L0 -21L-6 -25L-3 -30Z', '#fff', 1.7); dot(0, -30, 3, '#e0304f', 1.7); dot(-0.8, -30.8, 0.9, '#ffc2cc'); stroke('M-9 -31L-5 -12M9 -31L5 -12', '#c22643', 2);
      live(`M-15 -11L-2 -11L${-5 + fl} 1L${-18 + fl} -1ZM15 -11L2 -11L${6 + fl} 1L${18 + fl} -1Z`, '#3a2444', 2.4); put('M-15 -13L15 -13L15 -9L-15 -9Z', '#c22643', 2); dot(0, -11, 3, '#e8b93f', 1.7);
      pads(() => { tone('M7 -35Q16 -38 19 -28L10 -25Z', '#4a2f55', '#2f1c38', 2.6); stroke('M10 -27L18 -29', '#c22643', 2); });
    },
    head({ back }) {
      if (back) { tone(HEAD, '#2b2233', '#17111d'); stroke('M-6 -58Q-9 -46 -5 -33M3 -59Q4 -46 2 -31', '#4b3d59', 2); return; }
      put('M-12 -47L-23 -53L-13 -38Z', '#d6cbe0', 2.4); tone(HEAD, '#ebe3f2', '#b9abc9'); stroke('M-3 -39.5Q1 -41 4 -40M10 -40Q13 -41 14.5 -39.5', '#a894bb', 2); eyes('#e0203f', 2.8, '#fff4d6'); stroke('M7.5 -42L9 -39.6L7 -39', '#a894bb', 1.6);
      put('M0 -37Q7 -35 13 -38Q11 -32 7 -32Q3 -32 0 -37Z', '#6e1226', 1.7); put('M2.6 -36.4L5.4 -35.9L4 -31.4ZM9 -36L11.6 -37L10.8 -32.2Z', '#fff', 1);
      tone('M-15 -40Q-21 -64 -2 -67Q17 -68 17 -48Q15 -55 10 -56L5 -49L0 -57Q-9 -55 -11 -43Z', '#33283d', '#17111d', 2.8); stroke('M-12 -58Q-5 -64 4 -64M-13 -52Q-8 -60 0 -60', '#6a5a7c', 1.9);
    },
    weapon({ p }) {
      const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0, a = Math.atan2(Math.sin(p.in.a), Math.abs(Math.cos(p.in.a))), hit = p.combo % 2; g.save(); g.setTransform(base);
      for (const [n, sx, sy, rx, ry, turn] of [[0, 12, -26, 24, -20, 0.1], [1, -12, -25, 7, -13, 0.15]]) { const r = hit === n ? q : 0, [tx, ty] = toHero(a, 42, n ? 3 : -3), hx = rx + (tx - rx) * r, hy = ry + Math.sin(a) * 9 * (1 - r) + (ty - ry) * r, ex = (sx + hx) / 2 - 2 * (1 - r), ey = (sy + hy) / 2 + 7 * (1 - r), t = turn * (1 - r) + a * (r + (1 - r) * 0.5); claw(hx + Math.cos(t) * 6, hy + Math.sin(t) * 6, t, 0.86); sleeve(sx, sy, ex, ey, hx, hy); }
      g.restore();
    },
  },
  { // Druid: leaf crown, mossy cloak, long beard and a living wooden staff
    back({ fl }) { drape(`M-15 -36L15 -36L${22 + fl} -2L${16 + fl} 3L${10 + fl} -3L${3 + fl} 4L${-4 + fl} -3L${-11 + fl} 4L${-17 + fl} -2L${-23 + fl} 2Z`, '#3f6b35'); for (const [x, y] of [[-14, -14], [-9, -5], [11, -8], [16, -16]]) live(`M${x + fl} ${y}q5 -5 8 0q-4 5 -8 0Z`, '#7fb84a', 1.6); },
    body({ fl }) {
      tone(`M-12 -34Q0 -37 12 -34L${17 + fl} -1Q${8 + fl} 3 ${fl} 0Q${-9 + fl} 4 ${-17 + fl} -1Z`, '#c9a878', '#9b7b4d', 3, 4, -3, true); stroke('M-12 -12Q0 -8 13 -12', '#5d7f3a', 4.5); for (const x of [-7, 0, 7]) put(`M${x} -13q4 3 0 8q-4 -5 0 -8Z`, '#8fc75a', 1.5);
      pads(() => { tone('M6 -36Q15 -43 22 -32Q19 -24 9 -27Z', '#6fa045', '#466b2c', 2.6); stroke('M10 -31Q15 -34 19 -31', '#a7d66e', 1.8); });
    },
    head({ back }) {
      tone(HEAD, back ? '#8a6a45' : '#e6b48a', back ? '#5f4629' : '#b98358');
      if (!back) { eyes('#4f8a3a', -0.4); stroke('M-2 -51Q2 -54 6 -51M9 -51Q12 -54 15 -51', '#8a6a45', 3); put('M-14 -44Q-16 -24 -6 -18L-2 -22L3 -13L7 -21L12 -18Q18 -28 15 -43Q12 -37 8 -38Q3 -40 -3 -37Q-10 -37 -14 -44Z', '#8a6a45', 2.6); stroke('M-7 -32L-5 -24M2 -31L3 -20M9 -32L9 -24', '#5f4629', 1.8); put('M3 -36.5Q7 -34.5 10.5 -36.5Q7 -32.5 3 -36.5Z', '#6e1f16', 1.3); dot(7.5, -40.5, 2.6, '#d99a72', 1.6); }
      stroke('M-16 -52Q0 -60 17 -52', '#7a5230', 6); for (const [x, y, r] of [[-17, -53, -0.9], [-11, -58, -0.5], [-4, -60, -0.15], [4, -60, 0.15], [11, -58, 0.5], [17, -53, 0.9]]) { g.save(); g.translate(x, y); g.rotate(r); put('M0 3Q-7 -5 0 -15Q7 -5 0 3Z', '#7fb84a', 2.2); stroke('M0 1L0 -10', '#4c7a2e', 1.3); g.restore(); } dot(0, -57, 3, '#ff8f6b', 1.8);
    },
    weapon({ t }) {
      stroke('M-18 6Q-2 2 10 6T42 4', INK, 9.5); stroke('M-18 6Q-2 2 10 6T42 4', '#8a5a33', 5.4); arm(16, 5, '#6fa045', '#a7d66e', '#e6b48a'); for (const [c, w] of [[INK, 7.5], ['#8a5a33', 4]]) stroke('M40 4Q44 -12 58 -9Q66 -5 60 2M40 4Q48 17 60 14', c, w);
      const b = Math.sin(t * 4) * 0.8; dot(55, 3, 6.5 + b, '#c8f58a', 2.2); dot(54, 1.5, 2.4, '#fff'); for (const [x, y] of [[44, -9], [62, -8], [60, 15], [28, 2]]) put(`M${x} ${y}q5 -7 10 -2q-3 6 -10 2Z`, '#7fb84a', 1.7);
    },
  },
  { // Time Mage: midnight robe, clock halo and hourglass staff
    back({ t, fl }) {
      g.save(); g.translate(-1, -46); dot(0, 0, 25, '#e8d29a', 3); dot(0, 0, 20.5, '#fbf3da', 1.8); for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * TAU / 12); stroke(k % 3 ? 'M0 -19L0 -17' : 'M0 -19.5L0 -15', INK, k % 3 ? 1.6 : 2.6); g.restore(); } g.save(); g.rotate(t * 2); stroke('M0 0L0 -16', '#c2513a', 2.4); g.restore(); g.save(); g.rotate(t * 0.3); stroke('M0 0L0 -12', INK, 3); g.restore(); g.restore();
      drape(`M-14 -34L14 -34L${22 + fl} 1Q${10 + fl} 6 ${fl} 2Q${-11 + fl} 6 ${-23 + fl} 1Z`, '#1f2752');
    },
    body({ fl }) {
      tone(`M-12 -34Q0 -37 12 -34L${18 + fl} 0Q${9 + fl} 4 ${fl} 1Q${-9 + fl} 4 ${-18 + fl} 0Z`, '#3a4a94', '#232d63', 3, 4, -3, true); live(`M-3 -34L4 -34L${5 + fl} 1L${-4 + fl} 1Z`, '#f0dca6', 1.8); live(`M${-17 + fl} -2Q${-9 + fl} 2 ${fl} -1Q${9 + fl} 2 ${17 + fl} -2`, null, 2.8, '#e8b93f'); for (const [x, y] of [[-9, -10], [-10, -22], [11, -14]]) put(`M${x} ${y - 3}l1 2l2 1l-2 1l-1 2l-1 -2l-2 -1l2 -1Z`, '#ffe9a8', 0);
      stroke('M-14 -15Q0 -11 14 -15', '#e8b93f', 3.4); dot(9, -8, 5, '#e8b93f', 2); dot(9, -8, 3, '#fff'); stroke('M9 -10L9 -8L11 -7', INK, 1.2); pads(() => { tone('M6 -36Q17 -40 21 -29L9 -25Z', '#3a4a94', '#232d63', 2.6); stroke('M9.5 -26L20.5 -30', '#e8b93f', 2.2); });
    },
    head({ back }) {
      tone(HEAD, back ? '#c9d2e6' : '#8f5a3c', back ? '#97a3c2' : '#653c25'); if (back) { stroke('M-7 -56L-6 -36M1 -57L1 -34M8 -55L7 -36', '#97a3c2', 2); }
      else { eyes('#e0a63a', 0.8); dot(11, -45, 6.2, null, 2.2); g.strokeStyle = '#e8b93f'; g.lineWidth = 2.2; g.beginPath(); g.arc(11, -45, 6, 0, TAU); g.stroke(); stroke('M16 -41Q18 -34 14 -30', '#e8b93f', 1.4); stroke('M4 -35.5Q8 -33.5 12 -36', '#4a2415', 2); stroke('M-10 -40L-7 -37', '#653c25', 1.8); }
      put('M-15 -44Q-22 -60 -10 -67Q0 -75 11 -67Q21 -62 17 -48Q13 -57 4 -56Q-6 -56 -9 -50Q-10 -42 -13 -34Q-17 -38 -15 -44Z', '#e3e9f5', 2.8); stroke('M-11 -60Q-3 -67 6 -64M-14 -53Q-9 -60 -3 -60', '#a9b5d0', 1.9); put('M-13 -61L12 -65L13 -61L-13 -57Z', '#e8b93f', 1.8);
    },
    weapon({ t }) {
      stroke('M-16 5L40 5', INK, 8); stroke('M-16 5L40 5', '#e8b93f', 4.2); arm(16, 5, '#3a4a94', '#e8b93f', '#8f5a3c'); g.save(); g.translate(52, 5);
      put('M-12 -12L-8 -12L-8 12L-12 12ZM12 -12L8 -12L8 12L12 12Z', '#e8b93f', 2.2); put('M-8 -9Q0 -7 0 0Q0 7 -8 9ZM8 -9Q0 -7 0 0Q0 7 8 9Z', '#d8f4ff', 1.8); put('M-8 -5Q-3 -4 -1 0Q-3 4 -8 5Z', '#ffb84a', 0); const u = (t * 1.5) % 1; dot(-1 + u * 7, 0, 1.2, '#ffb84a'); put('M8 -3L5 0L8 3Z', '#ffb84a', 0); g.restore(); g.save(); g.translate(52, 5); g.rotate(t * 1.3); for (const a of [0, 2.09, 4.19]) { g.save(); g.rotate(a); put('M0 -22l2 3l3 1l-3 1l-2 3l-2 -3l-3 -1l3 -1Z', '#ffe9a8', 1.2); g.restore(); } g.restore();
    },
  },
  { whole: monk }, // the Monk has a stance of his own, so he is drawn all at once
  { // Jester: two-tone motley, belled cap, white-painted grin
    back({ fl }) { live(`M-14 -34L0 -34L${-2 + fl} -4L${-11 + fl} 3L${-14 + fl} -5L${-22 + fl} 0Z`, '#5b2a86'); live(`M0 -34L14 -34L${22 + fl} 0L${14 + fl} -5L${9 + fl} 3L${-2 + fl} -4Z`, '#1f8f8a'); },
    body() {
      tone(TORSO, '#28b0a8', '#177570'); put('M-13 -33Q-6 -36 0 -35.5L0 -3Q-9 -3 -16 -7Z', '#8a3fc4', 2.4); for (const [x, y, c] of [[-7, -24, '#ffd35c'], [-8, -14, '#ffd35c'], [7, -24, '#f2578c'], [8, -14, '#f2578c']]) put(`M${x} ${y - 5}l4 5l-4 5l-4 -5Z`, c, 1.6); put('M-16 -9L16 -9L16 -5Q0 0 -16 -5Z', '#ffd35c', 2.2);
      put('M-18 -31L-13 -38L-7 -34L0 -39L7 -34L13 -38L18 -31L13 -25L7 -29L0 -23L-7 -29L-13 -25Z', '#fff6e4', 2.4); for (const x of [-13, 0, 13]) dot(x, x ? -25 : -23, 2.6, '#ffd35c', 1.5);
    },
    head({ back, t }) {
      const w = Math.sin(t * 7) * 2.5; live(`M-14 -50Q${-22} -72 ${-33 + w} -62Q${-37 + w} -55 ${-34 + w} -50Q-24 -58 -14 -44Z`, '#8a3fc4', 2.8); live(`M12 -52Q22 -76 ${33 + w} -66Q${38 + w} -59 ${35 + w} -53Q26 -62 15 -44Z`, '#28b0a8', 2.8);
      live(`M-13 -50Q-13 -66 -2 -66Q${-4 + w} -78 ${4 + w} -84Q14 -76 11 -64Q17 -60 16 -50Z`, '#f2578c', 2.8); dot(-34 + w, -47.5, 4, '#ffd35c', 2); dot(35 + w, -50, 4, '#ffd35c', 2); dot(5 + w, -86, 4, '#ffd35c', 2); if (back) { tone(HEAD, '#8a3fc4', '#5b2a86'); put('M0 -60Q15 -60 15 -46Q14 -31 0 -30Z', '#28b0a8', 0); return; }
      tone(HEAD, '#fff9ef', '#d8cdbf'); put('M-13 -52Q0 -58 15 -52L14 -57Q0 -64 -13 -57Z', '#ffd35c', 2); eyes('#8a3fc4', 1.4); put('M3 -39L1 -35.5L4 -36ZM11 -39.5L13 -35L9.5 -36Z', '#28b0a8', 0); dot(7.5, -41.5, 2.7, '#f2445e', 1.6); put('M-4 -38.5Q6 -33 15 -39.5Q14 -31 6 -30.5Q-2 -31 -4 -38.5Z', '#c42a48', 2); put('M-2.4 -37Q6 -33 13.5 -37.8L12.8 -35.5Q6 -31.5 -1.4 -35Z', '#fff', 0);
    },
    weapon({ p, t }) {
      const cols = ['#f2578c', '#ffd35c', '#28b0a8']; limb(20, -7, '#28b0a8', '#f2578c', true); hand(23, -8, '#fff9ef', 'open'); limb(17, 8, '#8a3fc4', '#ffd35c'); hand(20, 9, '#fff9ef', 'open'); const n = p.cd[0] > 0.2 ? 2 : 3; for (let k = 0; k < n; k++) { const a = t * 5 + k * TAU / 3; dot(33 + Math.cos(a) * 11, Math.sin(a) * 15, 5.4, cols[k], 2.3); dot(31.5 + Math.cos(a) * 11, -1.6 + Math.sin(a) * 15, 1.5, '#fff'); }
    },
  },
  { // Valkyrie: white wings, golden braid, silver and sky-blue armour, long spear
    back({ t, st }) {
      const f = Math.sin(t * (Math.abs(st) > 0.5 ? 9 : 3)) * 5; for (const s of [-1, 1]) { live(`M${s * 6} -30Q${s * 22} ${-58 - f} ${s * 42} ${-56 - f}Q${s * 40} ${-46 - f} ${s * 45} ${-41 - f * 0.7}Q${s * 37} ${-38 - f * 0.6} ${s * 39} ${-29 - f * 0.4}Q${s * 31} -28 ${s * 31} -19Q${s * 20} -18 ${s * 7} -18Z`, '#f7fbff', 2.8); live(`M${s * 14} -32Q${s * 25} ${-44 - f * 0.7} ${s * 37} ${-46 - f}M${s * 14} -27Q${s * 24} -34 ${s * 34} ${-34 - f * 0.5}M${s * 13} -23L${s * 27} -24`, null, 2, '#b8cbe0'); }
      live('M-10 -52Q-21 -38 -15 -20Q-14 -13 -18 -8Q-9 -10 -8 -20Q-6 -32 -3 -44Z', '#f3c54b', 2.6); stroke('M-16 -34L-9 -32M-16 -26L-8 -25M-15 -18L-9 -18', '#c4922a', 1.8);
    },
    body({ fl }) {
      live(`M-14 -13L14 -13L${19 + fl} 0L${11 + fl} -2L${6 + fl} 3L${fl} -2L${-6 + fl} 3L${-11 + fl} -2L${-19 + fl} 0Z`, '#4aa3dc', 2.8); live(`M${-7} -11L${-9 + fl} -1M7 -11L${9 + fl} -1M0 -11L${fl} -3`, null, 1.8, '#2c78ab'); tone('M-13 -34Q0 -38 13 -34L14 -12Q0 -8 -14 -12Z', '#e8eef3', '#a4b4c1');
      put('M-12 -31Q0 -22 12 -31L10 -36Q0 -31 -10 -36Z', '#f3c54b', 2); put('M0 -27L5 -20L0 -13L-5 -20Z', '#4aa3dc', 2); stroke('M-12 -17L-7 -19M12 -17L7 -19', '#8396a5', 1.8); put('M-14 -14L14 -14L14 -10L-14 -10Z', '#f3c54b', 2); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); tone('M7 -36Q19 -42 23 -30L20 -24L10 -26Z', '#e8eef3', '#a4b4c1', 2.6); stroke('M10 -27L21 -29', '#f3c54b', 2.2); g.restore(); }
    },
    head({ back }) {
      tone(HEAD, back ? '#f3c54b' : '#f6cfa8', back ? '#c4922a' : '#d49f74'); if (!back) { put('M-15 -50Q-18 -36 -11 -29Q-10 -40 -5 -51ZM15 -50Q18 -42 14 -36Q12 -45 9 -51Z', '#f3c54b', 2.2); eyes('#2f8fd0', 1.2); stroke('M4 -35.5Q8 -33.5 11.5 -36', '#a8443a', 2.2); dot(-1, -39, 2.2, '#f0a58c'); }
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); put('M12 -56Q20 -62 23 -78Q15 -76 11 -66Z', '#f7fbff', 2.3); put('M12 -54Q26 -58 32 -69Q22 -70 14 -61Z', '#f7fbff', 2.3); g.restore(); }
      tone('M-16 -49Q-17 -67 0 -68Q17 -67 17 -49L10 -52L7 -46L4 -52Q-6 -53 -16 -49Z', '#e8eef3', '#a4b4c1'); put('M-16 -52Q0 -58 17 -52L17 -48L10 -51L7 -45L4 -51Q-6 -52 -16 -48Z', '#f3c54b', 2); dot(6.5, -56.5, 3, '#4aa3dc', 1.7);
    },
    weapon({ p, t }) {
      const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) * 38 : 0; g.translate(q, 0); stroke('M-30 4L62 4', INK, 8.5); stroke('M-30 4L62 4', '#a8713d', 4.6); live(`M46 7Q${44 + Math.sin(t * 6) * 3} 18 38 23L50 17L53 7Z`, '#4aa3dc', 2); put('M56 -3L62 -3L62 11L56 11Z', '#f3c54b', 2.2); put('M61 -5L70 -9L94 4L70 17L61 13Z', '#eef4f8', 2.8); stroke('M64 4L87 4', '#9fb0bb', 2.2); arm(14 - q * 0.4, 4, '#e8eef3', '#f3c54b', '#f6cfa8'); dot(34 - q * 0.2, 4, 5.2, '#f6cfa8', 2.3);
    },
  },
  { whole: golem }, // the Golem crawls, so it is drawn all at once
];
const BOOTS = [['#6b4626', '#43290f', '#b8863b'], ['#33385e', '#20243f', '#f3ead6'], ['#3d2d68', '#281c48', '#efe9d8'], ['#5a2f22', '#38191f', '#ff8a2a'], ['#dfeefa', '#9ab6cc', '#7fe0ff'], ['#7a4d28', '#4f2f14', '#4c8a57'], ['#dde5ea', '#97a6b1', '#e8b93f'], ['#332e4e', '#1d1930', '#c92f58'], ['#7a4d28', '#4f2f14', '#ffc93c'], ['#8a5a33', '#543320', '#d9d4df'], ['#3a2a30', '#21161b', '#e8b93f'], ['#33283d', '#17111d', '#c22643'], ['#7a5230', '#523318', '#7fb84a'], ['#232d63', '#151b40', '#e8b93f'], ['#e0a06c', '#b67443', '#c2412d'], ['#8a3fc4', '#5b2a86', '#ffd35c'], ['#e8eef3', '#a4b4c1', '#f3c54b'], ['#868c95', '#5d636c', '#6fa045']];

// The burning mane behind the Pyromancer's head.
function mane(t, k, c, w) {
  const s = (n) => Math.sin(t * 8 + n) * 2.6; g.save(); g.translate(-2, -47); g.scale(k, k);
  live(`M-8 16Q${-18 + s(1)} 14 ${-27 + s(1)} 18Q-19 9 -19 4Q${-28 + s(2)} 4 ${-35 + s(2)} -1Q-23 -3 -20 -9Q${-28 + s(3)} -15 ${-31 + s(3)} -24Q-20 -19 -14 -20Q${-17 + s(4)} -31 ${-13 + s(4)} -42Q-5 -32 -1 -25Q${4 + s(5)} -33 ${12 + s(5)} -38Q9 -27 12 -21Q${18 + s(6)} -24 ${23 + s(6)} -23Q17 -14 17 -3L10 12Z`, c, w); g.restore();
}

// The Druid in bear form.
function bear(p, t, st) {
  const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0, f = '#8a5a35', d = '#5f3b20', w = Math.sin(t * 5) * 0.8;
  for (const [x, k] of [[-24, 1], [-10, -1], [14, 1], [26, -1]]) { g.save(); g.translate(x + st * k * 0.7, -Math.max(0, st * k) * 0.6); tone('M-8 -20L8 -20L9 0Q0 5 -9 0Z', f, d, 3); stroke('M-5 1L-5 -3M0 2L0 -2M5 1L5 -3', '#f3ead6', 1.8); g.restore(); }
  dot(-38, -36, 5.5, f, 2.8); live(`M-37 -20Q-42 -48 -16 -54Q4 ${-62 + w} 22 -50Q36 -38 30 -18Q10 -8 -14 -10Q-34 -10 -37 -20Z`, f, 3.6); live('M-33 -18Q-14 -9 12 -11Q2 -20 -14 -19Q-26 -18 -33 -18Z', d, 0); for (const [x, y] of [[-22, -50], [-10, -55], [2, -56]]) put(`M${x} ${y}q5 -9 11 -3q-3 7 -11 3Z`, '#7fb84a', 1.8);
  g.save(); g.translate(30, -46 + w); g.rotate(q * 0.25); for (const x of [-11, 9]) { dot(x, -17, 6.5, f, 2.8); dot(x, -17, 3, '#d99a72'); } tone('M-20 -4Q-20 -21 0 -21Q19 -20 20 -4Q19 13 1 13Q-18 13 -20 -4Z', f, d, 3.2); tone('M2 -4Q14 -9 24 -2Q27 7 17 10Q5 12 1 5Z', '#d9b083', '#b0855a', 2.6); put('M16 -7Q24 -8 25 -2Q21 2 16 -1Z', INK, 1.5);
  put(`M4 6L20 5L${17} ${9 + q * 7}L7 ${9 + q * 6}Z`, '#6e1f16', 2); put('M7 6L10 6L8.5 11ZM15 6L18 5.6L17 10.5Z', '#fff', 1); for (const x of [-4, 9]) { dot(x, -8, 3, '#c8f58a', 1.8); dot(x + 0.8, -8, 1.3, INK); } stroke('M-9 -14L-1 -11.5M13 -13.5L6 -11.5', INK, 2.8); g.restore();
  if (q > 0) { g.save(); g.translate(34 + q * 22, -26 - q * 8); tone('M-14 -8L4 -9Q13 -4 11 5Q4 11 -14 8Z', f, d, 3); for (const y of [-6, 0, 6]) put(`M9 ${y - 2}L20 ${y}L9 ${y + 2}Z`, '#f3ead6', 1.6); g.restore(); }
}

function monkHead(back, sway) {
  const skin = '#d99a66', shade = '#ad6d3f';
  dot(-14, -45, 4, shade, 2.4); tone(HEAD, skin, shade, 3.2);
  if (back) { stroke('M-9 -56Q-3 -59 3 -58', '#f0c08f', 2.6); live(`M-12 -34Q${-1} -28 13 -34L10 -30L${sway} -26L-9 -30Z`, '#f3f1ea', 2); }
  else {
    stroke('M-9 -54Q-4 -58 2 -58', '#f0c08f', 2.6); for (const x of [0, 4.2, 8.4]) for (const y of [-56.5, -53.5]) dot(x, y, 0.95, '#8f4a2b');
    eyes('#5b3a1e', 0.6); live(`M-12 -41Q-6 -36 2 -38Q9 -40 15 -38Q17 -30 ${12 + sway * 0.5} -22L${7 + sway} -9L${2 + sway * 0.7} -20Q-10 -26 -12 -41Z`, '#f7f5ee', 2.6); live(`M1 -31Q${3 + sway * 0.4} -24 ${6 + sway * 0.8} -17M9 -31Q${10 + sway * 0.4} -25 ${8 + sway * 0.8} -18`, null, 1.8, '#c9c6b8');
    put('M7 -39Q1 -40 -5 -33Q2 -33 7.5 -36Q13 -33 18 -34Q14 -40 7 -39Z', '#ffffff', 2); put('M-5 -50Q0 -54 7 -49L6 -46.5Q0 -49 -8 -45ZM9 -49Q14 -53 21 -47Q15 -49 9.5 -46.5Z', '#ffffff', 1.8);
  }
}
// What the Monk looks like on the tall frame.
const MONK = {
  body({ fl, back }) {
    live(`M-12 -12Q${-24 + fl * 2} -14 ${-32 + fl * 2} -3L${-26 + fl * 2} 4Q-18 -5 -10 -6Z`, '#d9483b', 2.4); tone('M-15 -33Q0 -39 15 -33L15 -8Q0 -2 -15 -8Z', '#f2a02e', '#c8741a'); if (!back) put('M-8 -36L4 -14L9 -14L13 -33L8 -35L5 -22L-2 -37Z', '#f4ead2', 2);
    put('M-15 -14L15 -14L15 -7L-15 -7Z', '#d9483b', 2.4); live(`M5 -9L11 -9L${14 + fl} 5L${7 + fl} 4Z`, '#d9483b', 2); for (let k = 0; k < 9; k++) { const q = 0.05 + k * 0.38; dot(Math.cos(q) * 13.5, -33 + Math.sin(q) * 11, 3, k === 4 ? '#f0c75a' : '#6d3a22', 1.7); }
  },
  head({ back, fl }) { monkHead(back, fl); },
  weapon({ p, t }) {
    const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0, near = p.combo % 2 === 1;
    for (const [y, hx, hy, on] of [[-6, 24, -13, !near], [3, 17, 5, near]]) { const r = on ? q : 0, x = hx + r * 26, yy = hy * (1 - r); dot(x, yy, 10 + r * 5, r ? '#ffd35c90' : '#ffd35c48'); live(`M-6 ${y}L${(x - 6) / 2} ${(y + yy) / 2 + 6 * (1 - r)}L${x} ${yy}`, null, 12, INK); live(`M${(x - 6) / 2} ${(y + yy) / 2 + 6 * (1 - r)}L${x} ${yy}`, null, 7, '#d99a66'); live(`M-6 ${y}L${(x - 6) / 2} ${(y + yy) / 2 + 6 * (1 - r)}`, null, 8.5, '#f2a02e'); dot(x, yy, 6.4, '#f7ecd2', 2.5); live(`M${x - 3} ${yy - 5}L${x - 1} ${yy + 5}M${x + 1.5} ${yy - 5}L${x + 3} ${yy + 5}`, null, 1.5, '#cbb588'); }
  },
};
Object.assign(HEROES[14], MONK);
// The Monk: an old kung fu master with a long white beard, wide trousers, heavy prayer beads and glowing wrapped fists.
function monk({ p, t, st, fl, back }, a) {
  const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0, near = p.combo % 2 === 1, way = Math.atan2(Math.sin(a), Math.abs(Math.cos(a))), kick = p.dash > 0, sway = Math.sin(t * 3) * 1.2 + fl * 0.8;
  const skin = '#d99a66', shade = '#ad6d3f', robe = '#f2a02e', fold = '#c8741a', red = '#a8322a', dark = '#741f1c';
  if (kick) { g.translate(0, -10); g.rotate(-0.42); }
  const leg = (x, k) => { // puffed trousers tied at the ankle, cloth shoes
    g.save(); g.translate(x + (kick ? -4 : st * k * 0.5), kick ? -4 : -Math.max(0, st * k) * 0.6);
    tone('M-6 -6L6 -6L7 -1Q13 0 12 4L-6 4Z', '#2f3440', '#1c2029', 2.6, 2, -2); stroke('M-5 -5L6 -5', '#f4ead2', 3);
    tone('M-9 -21L9 -21Q17 -11 8 -6L-7 -6Q-16 -11 -9 -21Z', red, dark, 3); stroke('M-3 -17Q-6 -12 -3 -8M4 -17Q7 -12 4 -8', dark, 1.8); g.restore();
  };
  const fist = (x, y, hx, hy, on) => { // shoulder, resting hand, whether this one is punching
    const r = on ? q : 0, ex = hx + (x + Math.cos(way) * 46 - hx) * r, ey = hy + (y + 2 + Math.sin(way) * 44 - hy) * r, mx = (x + ex) / 2 + 1, my = (y + ey) / 2 + 6 * (1 - r), d = Math.atan2(ey - my, ex - mx);
    dot(ex, ey, 10 + Math.sin(t * 6 + x) * 0.8 + r * 5, r ? '#ffd35c90' : '#ffd35c48'); g.lineCap = 'round';
    live(`M${x} ${y}L${mx} ${my}L${ex} ${ey}`, null, 12, INK); live(`M${mx} ${my}L${ex} ${ey}`, null, 7, skin); live(`M${x} ${y}L${mx} ${my}`, null, 14, INK); live(`M${x} ${y}L${mx} ${my}`, null, 9, robe); live(`M${x - 1} ${y + 3}L${mx - 1} ${my + 3}`, null, 2.6, fold); live(`M${x + 1} ${y - 2.6}L${mx} ${my - 2.6}`, null, 1.5, '#ffd08a'); live(`M${mx} ${my + 2.4}L${ex} ${ey + 2.4}`, null, 2, shade);
    g.save(); g.translate(ex, ey); g.rotate(d); put('M-9 -5L-4 -5L-4 5L-9 5Z', red, 2); dot(0, 0, 6.6, '#f7ecd2', 2.6); stroke('M-3 -5L-1 5M1.5 -5.5L3.5 5', '#cbb588', 1.6); stroke('M3 -3.4L6 -3.8M3.6 0L6.4 0M3.2 3.4L6 3.8', '#8a7448', 1.5); stroke('M-7.5 -4L-7.5 4', '#f0c75a', 1.4); g.restore();
  };
  live(`M-12 -18Q${-25 + fl * 2} ${-20 + Math.sin(t * 6) * 3} ${-35 + fl * 2} ${-10 + Math.sin(t * 6 + 1) * 4}L${-30 + fl * 2} ${-3 + Math.sin(t * 6 + 1) * 4}Q-20 -10 -10 -11Z`, '#d9483b', 2.6);
  if (back) fist(12, -30, 22, -36, !near); leg(-10, -1); if (!back) fist(12, -30, 28, -33, !near);
  if (kick) { dot(45, -12, 15, '#ffd35c70'); live('M6 -14L30 -12', null, 19, INK); live('M6 -14L30 -12', null, 13.5, red); put('M34 -19L39 -19L39 -5L34 -5Z', '#f4ead2', 2.2); tone('M39 -29Q47 -30 48 -22L48 -4L39 -4Z', '#3c4352', '#1c2029', 2.6); } else leg(10, 1);
  tone('M-19 -33Q0 -41 19 -33L15 -13L-15 -13Z', robe, fold, 3.2); stroke('M-12 -21L-9 -15M-7 -20L-6 -15M14 -22L12 -15', fold, 1.6); if (!back) { put('M-9 -37L4 -18L9 -18L16 -34L9 -36L5 -25L-3 -38Z', '#f4ead2', 2); stroke('M-14 -27L-6 -17M13 -26L11 -18', fold, 2); } else stroke('M-8 -32L-5 -17M8 -32L5 -17', fold, 2);
  put('M-17 -18L17 -18L17 -11L-17 -11Z', '#d9483b', 2.6); live(`M6 -14L12 -14L${15 + fl} 0L${8 + fl} -1Z`, '#d9483b', 2.2); put('M4 -19L12 -19L12 -10L4 -10Z', '#f0c75a', 2); dot(8, -14.5, 2.2, '#c23b2e', 1.2); stroke('M-14 -15.5L1 -15.5M-14 -13L1 -13', '#a8322a', 1.3);
  for (let k = 0; k < 9; k++) { const b = back ? -0.2 - k * 0.345 : 0.05 + k * 0.38; dot(Math.cos(b) * 15.5, (back ? -33 : -35) + Math.sin(b) * (back ? 5 : 13), 3.7, k === 4 && !back ? '#f0c75a' : '#6d3a22', 1.9); }
  g.save(); g.translate(0, -3); monkHead(back, sway); g.restore();
  fist(-13, -27, 17, -19, near);
}

// The Golem: a mossy boulder that crawls on its huge fists, with short back legs.
function golem({ p, t, st }, a) {
  const q = p.swing > 0 ? Math.sin((1 - p.swing / 0.22) * Math.PI) : 0, w = Math.sin(t * 2.4) * 0.8, near = p.combo % 2 === 1, way = Math.atan2(Math.sin(a), Math.abs(Math.cos(a)));
  if (p.dash > 0) { // rolling along as a ball
    g.save(); g.translate(0, -27); g.rotate(t * 20); tone('M-27 -6L-19 -22L-2 -28L18 -21L28 -4L22 17L5 27L-15 23L-26 10Z', '#9aa0a8', '#6b717a', 3.4); put('M-19 -22L-2 -28L18 -21Q10 -14 3 -18Q-4 -11 -11 -16Q-17 -14 -19 -22Z', '#7fb84a', 2.2); stroke('M-14 0L-4 6L-6 16M10 -4L16 6L10 14', '#565b64', 2.6); dot(1, 1, 6, '#ff9a3c', 2.6); g.restore(); return;
  }
  const leg = (x, k, c, d) => { g.save(); g.translate(x + st * k * 0.6, -Math.max(0, st * k) * 0.5); tone('M-9 -18L8 -18L11 -1L5 2L-9 2L-12 -3Z', c, d, 3); stroke('M-6 1L-6 -3M0 1L0 -3', d, 2); g.restore(); };
  const fist = (x, y, k, c, d, on) => { // shoulder, step phase, colours, whether this one is punching
    const r = on ? q : 0, hx = (x + 13 + st * k) * (1 - r) + (x + Math.cos(way) * 47) * r, hy = (-10 - Math.max(0, st * k) * 0.9) * (1 - r) + (y + 10 + Math.sin(way) * 36) * r;
    const ex = (x + hx) / 2 + 7 * (1 - r), ey = (y + hy) / 2 - 2; g.lineCap = 'round'; live(`M${x} ${y}L${ex} ${ey}L${hx} ${hy - 4 * (1 - r)}`, null, 19, INK); live(`M${x} ${y}L${ex} ${ey}L${hx} ${hy - 4 * (1 - r)}`, null, 13, d); g.save(); g.translate(0.5, -3.4); live(`M${x} ${y}L${ex} ${ey}`, null, 4.6, c); g.restore(); live(`M${x + 1} ${y + 5}l5 -3M${(x + ex) / 2} ${(y + ey) / 2 - 1}l3 4l-3 3`, null, 1.7, '#3b4048'); dot(ex, ey, 3, '#ffb35c', 1.4);
    g.save(); g.translate(hx, hy); g.rotate(way * r); tone('M-14 -8L-6 -14L8 -13L15 -4L14 8L6 12L-10 12L-15 5Z', c, d, 3.2); put('M-4 -5L7 -9L13 -3L9 4L-2 3Z', '#c0c5cc', 0); stroke('M-12 2L-6 5L-7 10M9 4L13 3', d, 1.7); stroke('M5 11L5 4M-2 11L-2 5M11 9L11 3', '#565b64', 2.2); put('M-14 -8L-6 -14L4 -13.5Q1 -7 -5 -8Q-9 -3 -14 -8Z', '#6fa045', 1.7); g.restore();
  };
  leg(-14, -1, '#7c8189', '#565b64'); fist(17, -33, 1, '#8b9199', '#5d636c', !near);
  g.save(); g.translate(0, w * 0.6);
  for (const [x, y, k] of [[-20, -47, 7], [-13, -52, 9]]) { stroke(`M${x} ${y}l-2 ${-k}`, '#4c7a2e', 2.4); dot(x - 2, y - k - 1, 3, '#ff9fc0', 1.5); }
  tone('M-34 -17L-36 -33L-25 -48L-6 -57L14 -53L26 -40L25 -22L12 -11L-20 -9Z', '#9aa0a8', '#6b717a', 3.6); put('M-36 -33L-25 -48L-6 -57L14 -53L20 -46Q12 -42 7 -47Q2 -38 -6 -43Q-12 -34 -20 -39Q-27 -30 -36 -33Z', '#7fb84a', 2.4); for (const d of ['M-31 -30L-22 -35L-13 -30L-17 -20L-28 -20Z', 'M4 -32L14 -37L21 -30L17 -21L6 -20Z', 'M-4 -15L5 -17L9 -13L-2 -11Z']) put(d, '#b3b8bf', 0); stroke('M6 -20L17 -21L21 -30M-28 -20L-17 -20L-13 -30', '#6b717a', 1.8);
  g.save(); g.globalAlpha *= 0.75 + Math.sin(t * 3) * 0.25; stroke('M-17 -22L-23 -19L-26 -23M-23 -19L-24 -14', INK, 4.6); stroke('M-17 -22L-23 -19L-26 -23M-23 -19L-24 -14', '#ffb35c', 2); g.restore();
  stroke('M-30 -37l-1 5M-22 -40l0 5M-8 -44l-1 6M4 -47l0 5M14 -48l1 5M-25 -45l4 -2M-8 -53l5 -1M6 -52l4 0', '#a9dc72', 1.6); stroke('M-17 -40Q-19 -30 -15 -24M-15 -27l-3 1M-17 -33l3 1', '#4c7a2e', 1.8);

  const b = 0.5 + Math.sin(t * 3) * 0.5; dot(-8, -23, 7.5, '#3b4048', 2.6); dot(-8, -23, 4.4 + b, '#ff9a3c'); dot(-8, -23, 2.2 + b * 0.6, '#ffe9a8'); g.restore();
  leg(-24, 1, '#aab0b8', '#6b717a');
  g.save(); g.translate(27 + q * 3, -34 + w); g.rotate(way * 0.2); tone('M-14 -8L-7 -17L8 -17L17 -8L17 6L9 14L-6 13L-14 4Z', '#aab0b8', '#757b85', 3.2); put('M-14 -8L-7 -17L8 -17L15 -10Q9 -7 6 -11Q1 -6 -4 -10Q-9 -5 -14 -8Z', '#7fb84a', 2.1); put('M-3 -5L16 -6L16 2L-2 3Z', '#2c3037', 1.8); for (const x of [2.5, 11]) { g.fillStyle = '#ffb35c'; g.fillRect(x - 2.4, -4, 4.8, 5); g.fillStyle = '#fff0c4'; g.fillRect(x - 1, -2.6, 2, 2.2); } stroke('M2 8L7 7L12 8', '#3b4048', 2.4); put('M-3 -7L16 -8L17 -5L-3 -4Z', '#c0c5cc', 1.8); stroke('M-9 -3L-7 2L-10 7M12 4L13 8', '#5d636c', 1.7); stroke('M-6 -14l1 4M3 -15l0 4M11 -14l1 3', '#a9dc72', 1.5); g.restore();
  fist(7, -30, -1, '#aab0b8', '#757b85', near);
}

// The finer drawing on top of each hero, only seen from the front. `v` is { t, fl, st, back, p }.
const each = (list, fn) => { for (const q of list) fn(...q); };
const HAIR = new Set([0, 1, 4, 8, 10, 12, 16]); // whose hair shows from behind
const DETAIL = [
  { // Gunner
    body() { stroke('M4 -33Q9 -24 6 -19', '#c4ced2', 1.4); put('M4 -20L9 -19L8 -13L3.4 -14Z', '#dbe5e8', 1.5); stroke('M5 -17L7.4 -16.6', '#7d8c94', 1.1); put('M-13 -20L-6 -19L-6.6 -12L-13.4 -13Z', '#8f9f55', 1.8); stroke('M-13 -17.6L-6.4 -16.8', '#59662f', 1.6); dot(-9.8, -16.6, 1, '#f2c14e'); stroke('M10 -7.5L12.4 -7.5', '#e0b345', 1.8); },
    head() { stroke('M-10 -40Q-10 -33 -5 -28M-3 -36Q-3 -30 -1 -26M4 -36L4 -27M11 -37Q12 -31 8 -27M13 -40Q14 -36 12 -32', '#e88a48', 1.4); put('M7 -39Q2 -41 -3 -36.5Q1 -34.6 7 -36.4Q12 -34.8 16 -37Q12 -41 7 -39Z', '#d9713a', 1.8); stroke('M-14 -50Q-14 -40 -9 -33', '#3a2a1c', 2); put('M-11 -61l1.5 3l3.3 .3l-2.4 2.2l.8 3.2l-3 -1.8l-2.9 1.8l.8 -3.2l-2.5 -2.2l3.3 -.3Z', '#e8dcae', 1.2); stroke('M-3 -63L-6 -60M-4 -60L-6 -58', '#4a5628', 1.4); },
  },
  { // Samurai
    body({ fl }) { dot(0, -25, 4.6, '#f0c75a', 1.8); each([[0, -27.4], [-2.2, -23.8], [2.2, -23.8]], (x, y) => dot(x, y, 1.5, '#8c211c')); stroke('M-17 -2L-3 -4M3 -4L17 -2', '#e0b345', 2); stroke('M-14 -9L-16 -4M-4 -9L-4 -5M5 -8L6 -4M14 -9L16 -4', '#5a62a0', 1.5); live(`M4 -12Q${10 + fl} -8 ${7 + fl} -1`, null, 1.8, '#fff0c0'); },
    head() { stroke('M-13 -44Q-12 -34 -6 -29M14 -44Q13 -36 9 -31', '#c43a2f', 1.8); stroke('M-9 -47Q-11 -44 -10 -40', '#2a2226', 2); g.save(); g.translate(0, -6); stroke('M-26 -48.4Q0 -42.4 26 -48.4', '#fff0c0', 1.6); stroke('M-24 -50L-20 -47M-14 -48L-11 -45.6M-3 -47L0 -45M10 -45.4L13 -47.6M20 -47L24 -50', '#8a6430', 1.5); stroke('M-7 -64L-12 -56M5 -66L12 -56', '#fbe6b4', 1.5); g.restore(); },
  },
  { // Necromancer
    body({ t, fl }) { const p = 0.6 + Math.sin(t * 3) * 0.4; g.globalAlpha *= p; live(`M${-12 + fl * 0.8} -6l2 -3l2 3l-2 2ZM${9 + fl * 0.8} -8l2 -3l2 3l-2 2ZM${2 + fl * 0.8} -5l1.6 -2.6l1.6 2.6l-1.6 1.6Z`, '#5ff0a8', 0); g.globalAlpha /= p; stroke('M4 -9Q8 -4 13 -9', '#c9ced6', 1.8); dot(8.4, -5.4, 2.4, '#efe9d8', 1.5); dot(7.6, -5.8, 0.6, INK); dot(9.3, -5.8, 0.6, INK); stroke('M-14 -23L-11 -17M12 -24L14 -16', '#2a1f45', 1.7); stroke('M9 -32Q14 -36 18 -31', '#fff', 1.4); },
    head() { stroke('M8 -56L6.5 -53L8.5 -51M-3 -50L-1 -48.6', '#a89f86', 1.4); stroke('M-2 -41Q-1 -39 1 -39M12.6 -41L11 -39', '#a89f86', 1.4); stroke('M-14 -58L-11 -56M-15.6 -53L-12.4 -52M-16 -48L-13 -47.4', '#a08ad8', 1.5); stroke('M-9 -66Q-14 -58 -13 -46M4 -65Q0 -64 -4 -62', '#2f2256', 1.8); stroke('M-14 -73Q-6 -72 0 -68', '#7a62bc', 1.8); },
  },
  { // Pyromancer
    body({ t }) { each([[-9, -31, 2], [9, -31, 2]], (x, y, r) => dot(x, y, r, '#ffb03a', 1.3)); stroke('M-9 -30Q0 -23 9 -30', '#e2a640', 1.8); dot(0, -26, 2.8, '#ff5a1c', 1.6); dot(-0.7, -26.8, 0.9, '#ffe9a8'); stroke('M-13 -18L-9 -17M9 -17L13 -18M-13 -5L-10 -1M12 -5L9 -1', '#7d4a48', 1.6); },
    head() { put('M-9 -35Q-3 -29 5 -29Q12 -30 14 -36Q14 -31 9 -28Q3 -25 -4 -28Q-8 -31 -9 -35Z', '#8f2012', 0); stroke('M12.5 -51L10.5 -47M-5 -45L-2 -44', '#b5683f', 1.4); stroke('M-12 -44Q-10 -43 -10 -41', '#8a4a28', 1.4); },
  },
  { // Frost Witch
    body({ fl }) { live(`M${-13 + fl * 0.6} -9l0 6M${-15.6 + fl * 0.6} -7.5l5.2 3M${-10.4 + fl * 0.6} -7.5l-5.2 3M${12 + fl * 0.6} -10l0 6M${9.4 + fl * 0.6} -8.5l5.2 3M${14.6 + fl * 0.6} -8.5l-5.2 3`, null, 1.4, '#cfeefb'); live(`M-3 -11L${-3 + fl} -1M4 -11L${5 + fl} -1`, null, 1.7, '#28497d'); stroke('M-14 -31Q-12 -33 -9 -32M-4 -30Q0 -31 3 -30M8 -32Q12 -34 15 -31', '#b9cfe2', 1.7); stroke('M-2 -17L0 -19.4L2 -17', '#fff', 1.4); },
    head() { put('M-13 -53Q-8 -46 -3 -44Q-3 -50 1 -53Q4 -49 8 -48Q8 -52 12 -53Z', '#f0f7fc', 1.9); stroke('M-14 -48Q-15 -40 -12 -34M-10 -50Q-12 -44 -11 -39', '#a9c6da', 1.5); stroke('M-0.6 -48L-2.4 -49.6M14.6 -48L16.4 -49.6', INK, 1.6); stroke('M7.4 -42L8.4 -40.4L7 -40', '#8fa8c8', 1.3); stroke('M-9 -66Q-3 -64 3 -67M-13 -76Q-9 -75 -5 -77', '#223f6d', 2); stroke('M-20 -53.4Q0 -60 20 -53.4', '#8fc0ee', 1.5); each([[-9, -59.6], [9, -60]], (x, y) => dot(x, y, 1.6, '#7fe0ff', 1.1)); },
  },
  { // Ranger
    top({ fl }, bob) { // the braid hangs in front of the shoulder
      g.save(); g.translate(0, -bob * 0.3); for (let k = 4; k >= 0; k--) { const x = -10.5 - k * 0.7 + fl * k * 0.25, y = -34 + k * 5; dot(x, y, 4.9 - k * 0.5, k % 2 ? '#d9713a' : '#b5512a', 2.1); stroke(`M${x - 1.8} ${y - 1.4}Q${x} ${y + 1.2} ${x + 2} ${y - 1.4}`, '#f0a060', 1.2); }
      const x = -13.6 + fl * 1.15; live(`M${x - 2} -11.6L${x + 2} -11.6L${x + 2.6} -6.4L${x} -4L${x - 2.6} -6.4Z`, '#d9713a', 1.9); live(`M${x - 2.6} -11.6L${x + 2.6} -11.6`, null, 3, '#e0b345'); g.restore();
    },
    body() { stroke('M-12 -6Q-9 -9 -7 -5M7 -5Q9 -9 12 -6', '#a7d66e', 1.6); tone('M8 -10L15 -10L15 -3L8 -3Z', '#8a5a32', '#5e3b1e', 2); stroke('M8 -8L15 -8', '#e0b345', 1.4); stroke('M-11 -28L-9 -20M11 -22L10 -16', '#6d4724', 1.7); stroke('M9 -33L17 -30', '#a7d66e', 1.6); },
    head() { stroke('M-5 -56Q0 -57 3 -54M7 -57Q12 -56 14 -52', '#e0854a', 1.5); stroke('M7.6 -42L9 -40L7.4 -39.6', '#b9784c', 1.4); stroke('M-12 -61Q-16 -52 -14 -42M-9 -64Q-2 -66 6 -63', '#7ab884', 1.7); stroke('M-13 -36L-10 -34M-15 -41L-12 -40M-15 -47L-12 -46.4', '#2f5f3c', 1.5); put('M-11 -66q-7 -5 -11 1q6 4 11 -1Z', '#8fc75a', 1.5); },
  },
  { // Paladin
    body() { stroke('M-14 -27L-10 -26M10 -26L14 -27M-15 -19L-10 -18M10 -18L15 -19', '#7c8b96', 1.7); each([[-12, -30], [12, -30], [-13, -14], [13, -14]], (x, y) => dot(x, y, 1.2, '#7c8b96')); stroke('M-5 -3L0 0L5 -3', '#ffd75e', 1.8); stroke('M-5 -31L5 -31', '#8fb6ee', 1.4); },
    head() { stroke('M-10 -62Q-14 -57 -14 -50M6 -63Q11 -61 14 -55', '#fff', 1.7); each([[-12, -45], [-11, -33], [13, -34]], (x, y) => dot(x, y, 1.2, '#7c8b96')); stroke('M-1.6 -64L-1.6 -51', '#fff3b8', 1.4); each([[-1, 1], [1, 1]], (s) => { g.save(); g.scale(s, 1); stroke('M17 -56Q23 -58 28 -69M16 -62Q20 -64 21 -67', '#b9a870', 1.5); dot(14, -56, 3, '#e8b93f', 1.7); g.restore(); }); stroke('M8 -60L11 -57M10 -61L12 -59', '#97a6b1', 1.3); },
  },
  { // Assassin
    body({ fl }) { stroke('M-6 -32Q0 -27 6 -32', '#6a6494', 1.7); stroke('M-12 -21L-8 -19M8 -19L12 -21M-12 -16L-8 -15', '#2a2640', 1.6); dot(-0.8, -20.8, 1, '#fff'); live(`M-13 -7L${-15 + fl} -1M12 -7L${14 + fl} -1`, null, 1.6, '#6a6494'); stroke('M-10 -26L-6 -22M7 -23L10 -26', '#c9a24a', 1.5); },
    head() { stroke('M-13 -57Q-15 -50 -13 -40M-4 -64Q2 -64 8 -60', '#7a74a4', 1.8); stroke('M2 -70Q-1 -64 1 -59', '#2a2640', 1.7); stroke('M-7 -39Q4 -35 15 -39', '#f06a8c', 1.4); stroke('M-3 -34L0 -31M8 -33L10 -31', '#8f1f3f', 1.5); put('M-2 -58l4 3l4 -3l-1.6 5l-4.8 0Z', '#c9ced6', 1.5); },
  },
  { // Engineer
    body() { put('M-4 -20L4 -20L3.4 -15L-3.4 -15Z', '#2f8f8a', 1.4); stroke('M-9 -26L9 -26M-13 -13L-10 -13M10 -13L13 -13', '#7fd0c8', 1.4); each([[-3, -13], [4, -13]], (x, y) => dot(x, y, 1.2, '#1f6562')); stroke('M-11 -7L-8 -7', '#f0c75a', 1.6); stroke('M-13 -30L-10 -27M12 -31L10 -27', '#cdbf9d', 1.6); dot(0, -8.4, 2.6, '#f0c75a', 1.5); },
    head() { stroke('M-13 -48Q-14 -42 -12 -38M-9 -50Q-10 -45 -9 -41M13 -50Q15 -46 14 -44', '#ffc0d6', 1.4); stroke('M7.6 -42L9 -40.2L7.2 -39.8', '#7f4a28', 1.4); each([[-3, -41], [-1, -37], [13, -41]], (x, y) => dot(x, y, 0.8, '#6b3a1c')); stroke('M-13 -61Q-10 -67 -6 -68', '#fff3b8', 2.2); each([[-13, -55.6], [16, -55]], (x, y) => dot(x, y, 1.3, '#9c6a14')); stroke('M6.6 -62.6L9 -63.8', '#fff', 1.4); },
  },
  { // Shaman
    body({ t }) { stroke('M-13 -27l3 3M-14 -21l3 3M13 -27l-3 3M14 -21l-3 3', '#543320', 1.7); each([[-11, 0], [11, 1]], (x, k) => { live(`M${x} -11q${2 + Math.sin(t * 4 + k) * 1.5} 5 0 10`, null, 3.6, INK); live(`M${x} -11q${2 + Math.sin(t * 4 + k) * 1.5} 5 0 10`, null, 1.8, k ? '#e5607a' : '#f3ead6'); }); stroke('M-12 -11L12 -11', '#efe9d8', 1.8); stroke('M9 -34l3 3M14 -36l2 4M19 -33l1 3', '#6f6a76', 1.6); },
    head() { stroke('M-14 -58l-3 3M-15 -52l-3 3M-14 -46l-4 3M13 -58l3 3M14 -51l3 2M-8 -63l2 4M9 -63l-2 4', '#6f6a76', 1.7); put('M-2.6 -60L4 -60L0.8 -56.4Z', '#2c2a33', 1.4); put('M-13 -76L-12 -69L-7 -70ZM12 -76L11 -69L7 -70Z', '#e0a8b4', 0); stroke('M8 -42.6L9.4 -40.6L7.4 -40', '#5a3220', 1.4); each([[-17, -74], [17, -74]], (x, y) => stroke(`M${x - 2} ${y - 2}l4 4`, '#e5607a', 2.6)); stroke('M22 -76L22 -69', '#58e0e6', 2.2); dot(22, -67, 2, '#ffd35c', 1.3); },
  },
  { // Pirate
    body({ fl }) { stroke('M-13 -11.5L13 -11.5', '#6a4c32', 1.4); live(`M-13 -13L13 -13L13 -9.6Q0 -7 -13 -9.6Z`, '#d9483b', 1.8); live(`M-9 -11Q${-13 + fl} -6 ${-11 + fl} 0L${-7 + fl} -1Q-8 -6 -6 -10Z`, '#d9483b', 1.8); put('M-4.5 -14.5L4.5 -14.5L4.5 -5.5L-4.5 -5.5Z', '#e8b93f', 2); put('M-1.8 -12L1.8 -12L1.8 -8L-1.8 -8Z', '#3a2a1c', 0); stroke('M5 -33Q9 -20 7.6 -6M-5 -33Q-9 -20 -7.6 -6', '#e8b93f', 1.6); dot(0, -28, 2, '#ffd75e', 1.3); },
    head() { stroke('M-6 -36Q-3 -29 2 -27M10 -29Q13 -32 13 -35M-3 -33L0 -29', '#7a5264', 1.5); stroke('M4 -26L4 -19', INK, 5); stroke('M4 -26L4 -19', '#4a2e3b', 2.6); dot(4, -20, 2, '#ffd75e', 1.3); stroke('M8 -43L9.4 -40.6L7.6 -40', '#a86a40', 1.5); stroke('M14 -48L12.6 -41', '#b5563c', 1.4); stroke('M-10 -70Q-6 -75 2 -75', '#7a5a74', 2); stroke('M-19 -61L-15 -58M-9 -58L-7 -55M12 -57L13 -54M18 -61L21 -57', '#2b1d2a', 1.6); stroke('M-27 -74Q-22 -72 -18 -66', '#ffb0a0', 1.5); stroke('M-1 -47L5 -43', '#4a3a50', 1.5); },
  },
  { // Vampire
    body() { put('M-4 -24L0 -20L4 -24L3 -13L-3 -13Z', '#8a1c34', 1.6); each([[-20.6], [-17]], (y) => dot(0, y + 1, 1.1, '#e8b93f')); stroke('M-12 -26Q-9 -22 -11 -17M12 -26Q9 -22 11 -17M-11.6 -21.6l2 0M9.6 -21.6l2 0', '#7a5288', 1.6); stroke('M-8 -31Q-6 -26 0 -25.4Q6 -26 8 -31', '#e8b93f', 1.4); stroke('M-12 -7L-14 -2M12 -7L14 -2', '#6a4878', 1.6); dot(-0.7, -11.6, 0.9, '#fff3b8'); },
    head() { stroke('M-19 -50L-14 -43', '#a894bb', 1.8); put('M-12 -44Q-9 -36 -2 -33Q-6 -31 -10 -35Q-13 -39 -12 -44Z', '#b9abc9', 0); stroke('M-6 -65Q1 -67 8 -64M-12 -47Q-12 -54 -8 -57M12 -62Q15 -58 15.6 -53', '#8a7a9c', 1.6); dot(-12, -39.6, 1.6, '#e8b93f', 1.1); dot(4, -29.8, 1, '#e0304f'); },
  },
  { // Druid
    body({ fl }) { live(`M-7 -30Q-9 -18 ${-7 + fl * 0.5} -2M7 -30Q8 -18 ${8 + fl * 0.5} -3M12 -26L${13 + fl * 0.5} -8M-12 -24L${-13 + fl * 0.5} -8`, null, 1.6, '#9b7b4d'); },
    head() { stroke('M-11 -38Q-12 -28 -7 -22M-2 -34Q-3 -26 -1 -21M6 -30L5.4 -20M13 -37Q14 -28 11 -22', '#b8935f', 1.5); each([[-8, -27, '#ff9fc0'], [9, -24, '#fff']], (x, y, c) => { for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.257) * 1.9, y + Math.sin(k * 1.257) * 1.9, 1.3, c); dot(x, y, 1.1, '#ffd35c'); }); put('M1 -22q4 -4 7 0q-3 4 -7 0Z', '#8fc75a', 1.3); stroke('M-15 -53.6Q0 -61 16 -53.6', '#a9754a', 1.6); stroke('M-9 -57l2 3M8 -58l-1 3', '#523318', 1.5); stroke('M-6 -43Q-5 -41 -3 -41', '#b98358', 1.3); },
  },
  { // Time Mage
    body({ fl, t }) { stroke('M-9 -22L-9.5 -10L-13 -5', '#8fa4ee', 1.1); live(`M-1 -30l3 0M-1 -26l3 0M${-1 + fl * 0.3} -20l3.4 0M${-1 + fl * 0.6} -6l4 0`, null, 1.5, '#b98a2a'); stroke('M9 -8Q4 -15 -1 -14', '#e8b93f', 1.4); g.save(); g.translate(0.6, -23); g.rotate(t); for (let k = 0; k < 6; k++) { g.rotate(TAU / 6); put('M-1.2 -5L1.2 -5L1.2 -3L-1.2 -3Z', '#e8b93f', 1); } dot(0, 0, 3.3, '#e8b93f', 1.4); dot(0, 0, 1.2, '#232d63'); g.restore(); },
    head() { stroke('M8 -47.4L11 -49', '#fff', 1.8); stroke('M7.4 -41L8.8 -39L7 -38.6', '#4a2415', 1.4); put('M-6 -36Q-2 -30 4 -30.4Q0 -27 -5 -30Q-8 -33 -6 -36Z', '#e3e9f5', 1.6); stroke('M-7 -63.4l2 3M-1 -64.4l2 3M5 -65.4l2 3', '#8a5a14', 1.4); stroke('M-13 -45Q-15 -40 -13 -37', '#a9b5d0', 1.5); stroke('M4 -69Q9 -67 12 -63', '#fff', 1.6); },
  },
  null, // Monk: in his own drawing
  { // Jester
    body() { each([[0, -14, '#fff6e4'], [0, -5, '#f2578c']], (x, y, c) => dot(x, y, 1.6, c, 1.2)); stroke('M0 -21L0 -10', INK, 1.4); stroke('M-14 -31L-12 -27M-7 -33L-7 -30M0 -37L0 -27M7 -33L7 -30M14 -31L12 -27', '#d8c8a8', 1.6); stroke('M-14 -19l3 2M-14 -10l3 -1M14 -19l-3 2', '#5b2a86', 1.5); stroke('M-13 -7.6L13 -7.6', '#fff3b8', 1.3); },
    head({ t }) { const w = Math.sin(t * 7) * 2.5; dot(-3, -39, 2.6, '#ffb0c0'); dot(14, -40, 1.6, '#ffb0c0'); put('M3 -51L4.6 -47L1.4 -47Z', '#8a3fc4', 0); put('M12.4 -39.4q1.8 3 0 4q-1.8 -1 0 -4Z', '#5ac8f0', 0.9); each([[-34 + w, -47.5], [35 + w, -50], [5 + w, -86]], (x, y) => { live(`M${x - 2.6} ${y + 0.6}L${x + 2.6} ${y + 0.6}`, null, 1.3, '#8a5a14'); dot(x - 1.2, y - 1.6, 1, '#fff'); }); live(`M-18 -61Q${-26 + w} -64 ${-31 + w} -58`, null, 2, '#c48af0'); live(`M20 -65Q${28 + w} -66 ${32 + w} -61`, null, 2, '#8ae8e0'); live(`M3 -78Q${6 + w} -78 ${7 + w} -74`, null, 2, '#ffb0cc'); stroke('M-10 -54.6L12 -55.6', '#fff3b8', 1.5); },
  },
  { // Valkyrie
    body() { stroke('M-10 -24Q-6 -18 -2 -17M10 -24Q6 -18 2 -17', '#8396a5', 1.6); stroke('M-9 -31L-6 -28M9 -31L6 -28', '#fff3b8', 1.5); dot(-1.2, -21.6, 1.2, '#fff'); stroke('M11 -33L19 -31', '#fff', 1.6); each([[-10, -12], [0, -12], [10, -12]], (x, y) => dot(x, y, 1.1, '#a8701c')); },
    head() { stroke('M-14 -47Q-15 -39 -12 -33M-10 -48Q-12 -42 -11 -37M14 -46Q15.6 -42 14 -39', '#fff0a8', 1.4); stroke('M7.6 -42L9 -40L7.2 -39.6', '#c98a5c', 1.4); stroke('M-0.6 -48L-2.6 -49.4', INK, 1.5); stroke('M-10 -61Q-6 -66 0 -66', '#fff', 1.9); stroke('M-12 -55Q-6 -60 -1 -58M10 -58Q14 -57 15 -54', '#8396a5', 1.6); each([[-1, 0], [1, 0]], (s) => { g.save(); g.scale(s, 1); stroke('M14 -60Q19 -66 21 -74M16 -58Q24 -61 28 -66', '#a8bdd4', 1.5); dot(13, -56, 2.6, '#f3c54b', 1.6); g.restore(); }); dot(5.6, -57.4, 1, '#fff'); },
  },
  null, // Golem: in its own drawing
];

export const style = { tall: false }; // tall: story mode, where the champions are painted (heromoves.js)
export function drawHero(ctx, p, time) {
  if (style.tall) { drawChampion(ctx, p, time, p.big ? 1 : p.form > 0 ? CLASSES[p.cls].size : bodyOf(p.cls)); return; }
  g = ctx; g.save(); g.lineJoin = g.lineCap = 'round';
  const a = p.in.a, f = Math.cos(a) < 0 ? -1 : 1, moving = Math.hypot(p.vx, p.vy) > 40 && !(p.stun > 0), st = moving ? Math.sin(time * 12) * 8 : 0;
  const v = { p, t: time, st, fl: (moving ? -4 : 0) + Math.sin(time * (moving ? 9 : 2.5)) * (moving ? 2.5 : 1), back: Math.sin(a) < -0.45 }, h = HEROES[p.cls];
  const bob = moving ? Math.abs(Math.sin(time * 12)) * 3.5 : Math.sin(time * 3) * 0.8;
  const k = p.big ? 1 : CLASSES[p.cls].size; g.scale(f * k, k);
  if (p.form > 0) { bear(p, time, st); g.restore(); return; }
  const G = p.gear; // story mode items: weapon, armour, headgear, back
  if (h.whole) { if (G) { mantle(G[3], v, p.cls); aura(G[0], v, p.cls); } h.whole(v, a); if (G) { plate(G[1], v, p.cls); crown(G[2], v, p.cls); } g.restore(); return; }
  const weapon = () => { base = g.getTransform(); g.save(); g.translate(0, -20); g.rotate(Math.atan2(Math.sin(a), Math.abs(Math.cos(a)))); if (G?.[0] >= 0) forge(G[0], v, h); else h.weapon(v); g.restore(); };
  const cloak = () => { h.back(v); if (G) mantle(G[3], v, p.cls); }, more = DETAIL[p.cls]; pad = null; const was = p.cls !== 11 && PLAIN.has(p.cls); plain = PLAIN.has(p.cls);
  g.save(); g.translate(0, -bob); if (v.back) weapon(); if (was || !v.back) cloak(); g.restore();
  boots(st, ...(bootsOf(G?.[1]) ?? BOOTS[p.cls]));
  g.translate(0, -bob); h.body(v); if (G) plate(G[1], v, p.cls); else if (!v.back && !plain) more?.body?.(v); if (G?.[1] >= 0) pad = null; if (v.back && !was) cloak(); // from behind, the cloak hangs over the back
  g.save(); g.translate(0, -bob * 0.3); h.head(v); if (plain) ; else if (!v.back) more?.head?.(v); else if (HAIR.has(p.cls)) stroke('M-8 -47Q-9 -40 -5 -34M0 -48L0 -32M8 -47Q9 -40 6 -34', '#0000002e', 2); if (G) crown(G[2], v, p.cls); g.restore();
  if (!v.back) { weapon(); more?.top?.(v, bob); }
  plain = false; g.restore();
}
