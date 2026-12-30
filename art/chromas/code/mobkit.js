// The painting kit: every form gets a shadow on its lower right, light on its upper left, and a thin line in its own dark colour.
export let g; let glows = [];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// Seven steps from dark to light; 3 is the colour itself.
export const ramp = (a, b, c) => [a, mix(a, b, 0.4), mix(a, b, 0.72), b, mix(b, c, 0.42), c, mix(c, '#ffffff', 0.5)];
export const deep = (S, k = 0.5, to = '#0b0a18') => S.map((c) => mix(c, to, k)); // for limbs on the far side
// How the body is held right now: near and far leg (angle, lift), and the strike: -1 wound up, then 0 to 1 coming down, 1 landed, 1 to 2 easing back. All zero is the painted stance.
export const pose = { near: 0, far: 0, nl: 0, fl: 0, hit: 0, go: 0 };
export const turn = (x, y, r, lift = 0) => { g.save(); g.translate(x, y - lift); g.rotate(r); g.translate(-x, -y); };
export const done = () => g.restore();
export const strike = (up, down, h = pose.hit) => (h < 0 ? -h * up : h === 0 ? 0 : h <= 1 ? up + (down - up) * h : down * (2 - h));
// A leg swinging from the hip. The ankle never sinks below where it was painted, and the foot stays flat.
export const step = (hip, ankle, r, lift, leg, foot) => { const x = ankle[0] - hip[0], y = ankle[1] - hip[1]; turn(hip[0], hip[1], r, lift + Math.max(0, x * Math.sin(r) + y * Math.cos(r) - y)); leg(); outfit.greave?.(hip, ankle); turn(ankle[0], ankle[1], -r * 0.85); foot(); done(); done(); };
export const use = (ctx) => { g = ctx; glows = []; };
export const at = (x, y, k, fn, rot = 0, kx = k) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(kx, k); fn(); g.restore(); };
export const along = (a, b, len, fn, fat = 1) => { const x = b[0] - a[0], y = b[1] - a[1]; at(a[0], a[1], 1, () => { g.scale(fat, Math.hypot(x, y) / len); fn(); }, Math.atan2(-x, y)); };
export const line = (d, c, w = 1.2) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(new Path2D(d)); };
export const fill = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
export const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const ball = (x, y, r, b = r) => `M${x - r} ${y}a${r} ${b} 0 1 0 ${2 * r} 0a${r} ${b} 0 1 0 ${-2 * r} 0Z`;
export const light = { now: false }; // now: shine at once, so whatever is painted next covers it (things worn on the back)
export const glow = (x, y, r, c, a = 1) => { const l = [g.getTransform(), x, y, r, c, a]; if (light.now) { const was = glows; glows = [l]; shine(g); glows = was; } else glows.push(l); };
export const shine = (ctx) => { for (const [m, x, y, r, c, a] of glows) { ctx.save(); ctx.setTransform(m); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const d = ctx.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(0.35, c + '70'); d.addColorStop(1, c + '00'); ctx.fillStyle = d; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); } };
// k is how deep the shadow goes, w the line. More planes can be laid on top.
export function ff(d, S, t = 3, more = [], k = 6, w = 1.3) {
  const p = new Path2D(d), m = g.getTransform(), n = m.a * m.d - m.b * m.c, s = Math.sqrt(Math.abs(n)), flip = n < 0 ? -1 : 1, u = ((m.d * flip - m.c) / n) * s, v = ((m.a - m.b * flip) / n) * s; // the light, turned into this form's own space
  const off = (q) => { const o = new Path2D(d); o.addPath(p, new DOMMatrix([1, 0, 0, 1, u * q, v * q])); return o; };
  g.fillStyle = S[t]; g.fill(p); g.save(); g.clip(p);
  if (k) { g.fillStyle = S[Math.max(0, t - 1)]; g.fill(off(-k), 'evenodd'); g.fillStyle = S[Math.max(0, t - 2)]; g.fill(off(-k * 0.42), 'evenodd'); g.fillStyle = S[Math.min(6, t + 1)]; g.fill(off(k * 0.42), 'evenodd'); g.fillStyle = S[Math.min(6, t + 2)]; g.fill(off(k * 0.13), 'evenodd'); }
  for (const [q, c, lw] of more) lw ? line(q, c, lw) : fill(q, c); g.restore();
  if (w) { g.strokeStyle = mix(S[0], '#050409', 0.6); g.lineWidth = w; g.stroke(p); }
}
// A plate of metal with a bright bevelled rim.
export const plate = (d, S, t, rim, more = [], k = 7, r = 4) => ff(d, S, t, [...more, [d, mix(S[0], '#050409', 0.3), r + 2.6], [d, rim[3], r], [d, rim[5], r * 0.32]], k, 1.4);
export const strap = (d, w, S, stitch) => { line(d, mix(S[0], '#050409', 0.6), w + 2.4); line(d, S[2], w); g.save(); g.translate(-w * 0.12, -w * 0.18); line(d, S[4], w * 0.35); g.restore(); if (stitch) { g.save(); g.setLineDash([2.4, 3]); line(d, stitch, 0.9); g.restore(); } };
export const chain = (a, b, sag, S, r = 5) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 1.25)); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u), z = Math.atan2(b[1] - a[1] + sag * 4 * (1 - 2 * u), b[0] - a[0]); at(x, y, 1, () => { const d = ball(0, 0, r, i % 2 ? r * 0.62 : r * 0.24); line(d, '#08070c', 3.6); line(d, S[3], 2); line(`M${-r * 0.8} ${-r * 0.35}Q0 ${-r * 0.8} ${r * 0.5} ${-r * 0.5}`, S[6], 0.9); }, z); } };
export const thorn = (x, y, rot, h, w, S) => at(x, y, 1, () => ff(`M${-w} 3Q${-w * 0.9} ${-h * 0.45} ${w * 0.3} ${-h}Q${w * 0.9} ${-h * 0.4} ${w} 3Q0 7 ${-w} 3Z`, S, 4, [[`M${w * 0.3} ${-h}Q${w * 0.3} ${-h * 0.4} ${w * 0.1} 6L${w * 2} 6V${-h}Z`, S[2]], [`M${-w} ${-h * 0.1}Q0 ${-h * 0.02} ${w} ${-h * 0.1}M${-w} ${-h * 0.24}Q0 ${-h * 0.16} ${w} ${-h * 0.24}`, S[1], 1]], 2.4, 1.2), rot);
export const stud = (x, y, r, S) => { dot(x, y, r + 1, '#08070c'); dot(x, y, r, S[2]); dot(x - r * 0.25, y - r * 0.25, r * 0.62, S[4]); dot(x - r * 0.4, y - r * 0.4, r * 0.28, S[6]); };
export const gem = (x, y, a, b, S, c) => { ff(`M${x} ${y - b}L${x + a} ${y}L${x} ${y + b}L${x - a} ${y}Z`, S, 3, [[`M${x} ${y - b}L${x} ${y}L${x + a} ${y}Z`, S[2]], [`M${x} ${y + b}L${x} ${y}L${x + a} ${y}Z`, S[1]], [`M${x} ${y - b}L${x} ${y}L${x - a} ${y}Z`, S[5]], [`M${x - a * 0.5} ${y - b * 0.1}L${x - a * 0.1} ${y - b * 0.6}`, '#ffffff', 1.2]], 0, 1.2); if (c) glow(x, y, b * 2.6, c, 0.7); };
// Single teeth along a line, each a little different. dir 1 hangs down, -1 stands up.
export const teeth = (a, b, n, h, dir, S, bend = 0) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + bend * 4 * u * (1 - u), w = Math.hypot(b[0] - a[0], b[1] - a[1]) / n * 0.52, l = h * (0.62 + ((i * 37) % 10) / 16); ff(`M${x - w} ${y - dir}Q${x - w * 0.8} ${y + dir * l * 0.6} ${x + w * 0.35} ${y + dir * l}Q${x + w} ${y + dir * l * 0.5} ${x + w} ${y - dir}Z`, S, 5, [[`M${x + w * 0.2} ${y - dir * 2}V${y + dir * l}H${x + w * 2}V${y - dir * 2}Z`, S[3]]], 0, 0.8); } };
// Torn cloth hanging from a line, in folds.
export function cloth(P, S, t, len, n, o = {}) { // P: left and right end of the top; o.sway moves the hem sideways
  let q = (o.seed ?? 5) * 7919 + 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, [[ax, ay], [bx, by]] = P, W = o.flare ?? 1.15, sw = o.sway ?? 0, cx = (ax + bx) / 2, hem = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), x = cx + (ax + (bx - ax) * u - cx) * W + sw, y = ay + (by - ay) * u + len * (i % 2 ? 0.98 + r() * 0.1 : 0.74 + r() * 0.12); hem.push([x + (r() - 0.5) * 5, y]); }
  const d = `M${ax} ${ay}Q${cx} ${(ay + by) / 2 + (o.dip ?? 4)} ${bx} ${by}Q${bx + (hem.at(-1)[0] - bx) * 0.3} ${by + len * 0.5} ${hem.at(-1)}` + hem.slice(0, -1).reverse().map(([x, y], i, l) => { const p = i ? l[i - 1] : hem.at(-1); return `Q${(p[0] + x) / 2 + 1} ${(p[1] + y) / 2 - 3} ${x} ${y}`; }).join('') + `Q${ax + (hem[0][0] - ax) * 0.3} ${ay + len * 0.5} ${ax} ${ay}Z`;
  const pl = []; for (let i = 1; i < n * 2; i++) { const u = i / (n * 2), x = ax + (bx - ax) * u, y = ay + (by - ay) * u, [hx, hy] = hem[i], w = (bx - ax) / n * 0.32; if (i % 2 === 0) pl.push([`M${x} ${y}Q${x + (hx - x) * 0.3 - 2} ${y + len * 0.5} ${hx - w} ${hy + 4}L${hx + w * 1.5} ${hy + 6}Q${x + (hx - x) * 0.4 + 4} ${y + len * 0.45} ${x} ${y}Z`, S[Math.max(0, t - 2)]]); else pl.push([`M${x - w * 0.6} ${y + len * 0.12}Q${x + (hx - x) * 0.3 - w} ${y + len * 0.5} ${hx - w * 0.7} ${hy - len * 0.12}`, S[Math.min(6, t + (i < n ? 2 : 1))], 1.5]); }
  ff(d, S, t, [...pl, ...(o.trim ? [[`M${hem.map(([x, y]) => `${x} ${y - 7}`).join('L')}`, o.trim[2], 4.5], [`M${hem.map(([x, y]) => `${x} ${y - 8}`).join('L')}`, o.trim[5], 1.4]] : [])], o.k ?? 8, 1.3);
}
export const skull = (x, y, k, B, rot = 0) => at(x, y, k, () => { ff('M-11 -4C-12 -15 -5 -20 1 -20C9 -20 13 -13 12 -4L9 0L9 8L5 10L-4 10L-8 7L-8 0Z', B, 4, [['M-1 2L1 -2L3 2ZM-4 5V11M0 6V11M4 5V11', B[0], 1.1]], 4, 1.2); fill('M-8 -6L-1 -5L-2 0L-7 0ZM4 -5L10 -6L9 0L5 0Z', '#0d0810'); }, rot);

// ---------- limbs, hanging down from the joint, 100 long. The front is to the right. ----------
export const deltoid = (S) => ff('M-25 -12C-40 8 -34 36 -9 54C18 42 31 12 19 -14C5 -28 -13 -27 -25 -12Z', S, 3, [['M-8 -20C-14 6 -12 30 -9 50M8 -20C10 4 4 28 -6 46', S[1], 1.3], ['M-20 -4C-24 10 -22 22 -16 32M-2 -14C-5 4 -5 16 -7 28', S[5], 1.8]], 9);
export function upper(S, cap = true) {
  ff('M-19 -6C-33 22 -29 62 -14 102L13 102C26 72 30 28 20 -6Z', S, 3, [['M-20 26C-10 50 -10 74 -14 96', S[1], 1.5]], 8); ff('M4 28C-12 42 -12 74 2 94C17 88 25 58 18 34Z', S, 3, [['M5 40C-1 54 0 70 4 80', S[5], 2], ['M12 44C14 58 12 72 7 84', S[1], 1.2]], 6, 1.1); if (cap) deltoid(S);
}
export function fore(S) {
  ff('M-16 -8C-31 14 -27 46 -10 102L10 102C19 62 27 24 16 -8C6 -19 -8 -19 -16 -8Z', S, 3, [], 8); ff('M-10 -6C-24 14 -21 42 -9 66C1 48 5 18 -10 -6Z', S, 3, [['M-14 8C-18 24 -15 40 -10 52', S[5], 1.8]], 5, 1); line('M6 6C10 30 6 62 3 90M-4 66C-3 78 -3 88 -4 98M13 8C16 28 11 52 8 72', S[1], 1.3); line('M0 60C1 72 0 84 -1 96', S[4], 1.3);
}
export function thigh(S) {
  ff('M-25 -8C-35 30 -29 72 -15 104L14 104C28 72 35 26 24 -8Z', S, 3, [], 10); ff('M8 20C-6 40 -4 78 6 96C19 88 25 52 20 24Z', S, 3, [['M9 36C4 52 5 70 9 82', S[5], 1.8]], 6, 1); line('M-8 10C-16 40 -14 70 -7 94', S[1], 1.4); line('M-20 6C-24 30 -21 52 -16 70', S[5], 1.8);
}
export function calf(S) {
  ff('M-13 -8C-34 16 -26 50 -9 102L11 102C15 62 19 26 14 -8Z', S, 3, [], 8); ff('M-10 2C-26 18 -22 42 -8 64C2 44 2 18 -10 2Z', S, 3, [['M-15 14C-19 26 -16 38 -12 48', S[5], 1.7]], 5, 1); line('M8 6C9 34 7 64 5 96', S[5], 1.5); line('M2 60L0 98M-5 66L-5 98', S[1], 1.2);
}
// A closed hand round a handle that runs up and down through it.
export const grip = (x, y, k, rot, S, claw) => at(x, y, k, () => { ff('M-15 -14C-6 -18 4 -17 9 -13L10 14C2 18 -9 17 -15 13C-18 4 -18 -6 -15 -14Z', S, 3, [['M-8 -12L-6 12', S[1], 1]], 5, 1.2); for (let i = 0; i < 4; i++) { const v = -12.5 + i * 7.6; ff(`M-2 ${v - 3.6}C6 ${v - 5} 15 ${v - 4} 17 ${v}C16 ${v + 4} 6 ${v + 4.6} -2 ${v + 3.6}Z`, S, 3, [[`M6 ${v - 4}Q8 ${v} 6 ${v + 4}`, S[1], 1]], 2.6, 1.1); if (claw) ff(`M14 ${v - 2.4}L22 ${v + 1.500}L13.500 ${v + 2.8}Z`, claw, 3, [], 1, 0.9); } ff('M-12 -14C-6 -22 6 -23 12 -18C10 -13 2 -12 -4 -9Z', S, 4, [], 3, 1.1); }, rot);
// An open, clawed hand reaching to the right.
export const talons = (x, y, k, rot, S, claw) => at(x, y, k, () => { const F = [[-10, -0.75, 24], [-4, -0.32, 30], [3, 0.06, 30], [9, 0.45, 25]]; for (const [v, a, l] of F) at(8, v, 1, () => { ff(`M-3 -4.200L${l * 0.5} -4.600L${l * 0.52} 4L-3 4.200Z`, S, 3, [], 2.6, 1); at(l * 0.48, 0, 1, () => { ff(`M-3 -4C4 -5.500 ${l * 0.4} -4.500 ${l * 0.48} -2.500L${l * 0.46} 3C6 5 0 5 -3 3.600Z`, S, 3, [[`M0 -4Q3 0 0 4`, S[1], 1]], 2.4, 1); ff(`M${l * 0.42} -2.800Q${l * 0.72} -2 ${l * 0.86} 5Q${l * 0.6} 3 ${l * 0.42} 3Z`, claw, 4, [], 1.4, 0.9); }, 0.5); }, a); ff('M-10 -10C-2 -16 10 -16 14 -10C17 0 15 10 8 14C0 16 -8 12 -11 8Z', S, 3, [['M-4 -8L10 -9M-4 0L12 0M-4 7L8 8', S[1], 1.1]], 5, 1.2); at(-2, 11, 1, () => { ff('M-3 -4C6 -5 14 -2 18 3L14 8C8 7 0 6 -4 4Z', S, 4, [], 3, 1); ff('M14 1Q24 4 25 12Q18 9 13 8Z', claw, 4, [], 1.4, 0.9); }, 0.75); }, rot);
export const paw = (x, y, k, S, claw) => at(x, y, k, () => { ff('M-15 -20C-6 -24 8 -24 13 -18C20 -10 32 -11 40 -5L40 2L-14 2C-21 -3 -20 -12 -15 -20Z', S, 3, [['M-14 -8C-6 -3 6 -2 16 -4', S[1], 1.4], ['M-6 -18C0 -10 8 -8 16 -8', S[5], 1.6]], 6, 1.2); for (const [u, v, z] of [[24, -5, 0.95], [33, -4, 1], [42, -2.500, 1]]) at(u, v, z, () => { ff('M-7 -7C0 -10 8 -8 10 -2L9 5L-7 5Z', S, 3, [], 3, 1); ff('M6 -4Q17 -3 19 6Q12 4 6 5Z', claw, 4, [], 1.6, 0.9); }); });
export const boot = (x, y, k, S, rim) => at(x, y, k, () => { plate('M-19 -26C-6 -32 10 -32 17 -25C19 -14 34 -14 48 -6L52 3H-20C-25 -4 -23 -16 -19 -26Z', S, 3, rim, [['M15 -26C10 -14 12 -4 16 4M29 -14C25 -8 26 -2 29 4', S[0], 2.2], ['M-20 -4H52', S[1], 5]], 7, 3); ff('M38 -8L62 -3L56 4H40Z', rim, 3, [], 3, 1.2); });
// Paint one figure on its own sheet, then add the colour of the air and a bright edge.
export function figure(ctx, x, y, z, flip, W, H, air, draw) {
  const m = ctx.getTransform(), s = Math.hypot(m.a, m.b) * z, a = paint(W, H, s, air, draw, flip);
  ctx.save(); ctx.drawImage(a, x - a.width / s * z / 2, y - (H - 30) * z, W * z, H * z); ctx.restore();
}
export const floor = { pad: 30 }; // how much room there is under the feet
export function paint(W, H, s, air, draw, flip) {
  const w = Math.ceil(W * s), h = Math.ceil(H * s), mk = () => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, a = mk(), q = a.getContext('2d'); q.lineJoin = q.lineCap = 'round'; const place = () => { q.setTransform(flip ? -s : s, 0, 0, s, w / 2, h - floor.pad * s); }; place(); use(q); draw(); q.setTransform(1, 0, 0, 1, 0, 0);
  const copy = mk(), c = copy.getContext('2d'); c.drawImage(a, 0, 0); // the shape, for the edge light
  q.globalCompositeOperation = 'source-atop'; let d = q.createLinearGradient(w * 0.2, 0, w * 0.75, h); d.addColorStop(0, air[0] + '38'); d.addColorStop(0.45, air[0] + '00'); d.addColorStop(0.55, air[1] + '00'); d.addColorStop(1, air[1] + '8c'); q.fillStyle = d; q.fillRect(0, 0, w, h);
  const rim = mk(), r = rim.getContext('2d'), e = 1.7 * s; r.drawImage(copy, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(copy, -e, e * 0.55); r.globalCompositeOperation = 'source-in'; r.fillStyle = air[2]; r.fillRect(0, 0, w, h); q.globalAlpha = 0.75; q.drawImage(rim, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; shine(q); return a;
}

// ---------- outfits: a champion's own colours are lent to a shop item while that part of them is painted ----------
export const outfit = { dye: null, look: {}, worn: null, own: new Map() }; // look: colours for weapon, armor, helm and back; dye: which of the champion's ramps is which
const tint = (c) => ramp(mix(c, '#06040c', 0.76), c, mix(c, '#ffffff', 0.62));
export function lend(C) {
  const was = outfit.worn, n = C?.n ?? 5; outfit.worn = C ?? null; if (!outfit.dye) return was;
  for (const k in outfit.dye) for (const S of outfit.dye[k]) { if (!outfit.own.has(S)) outfit.own.set(S, [...S]); const O = outfit.own.get(S), T = C ? tint(C[k]) : O, u = (k === 'D' ? 0.55 : 1) * (C?.mix ?? [0.36, 0.6, 0.85, 1, 1, 1][n]); for (let i = 0; i < 7; i++) S[i] = C ? mix(O[i], T[i], u) : O[i]; } // the first sets keep most of the champion's own colours, and the dark parts always keep some
  return was;
}
// a: where the part is, for those that are drawn in more than one place. The forge adds what better weapons have, below and on top.
export function wear(part, fn, a) { const was = lend(outfit.look[part]), F = part === 'weapon' && outfit.look.weapon ? outfit.forge : null; try { if (F) F(fn, a); else fn(); } finally { lend(was); } }
