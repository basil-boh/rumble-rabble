// The Moon Reaper: midnight armour, rose copper, a silver streak in raven hair and a scythe as big as the moon. Feet at 0,0, facing right.
import { ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, stud, gem, thigh, calf, upper, fore, grip, pose, turn, done, step, g, wear } from './mobkit.js';
const NIGHT = ramp('#080a1e', '#283166', '#93a5f2'), STEEL = ramp('#161c3a', '#5d6a9a', '#d2defc'), COPPER = ramp('#451809', '#cc7646', '#ffdcb4'), PEARL = ramp('#4b4a86', '#cfd0f6', '#ffffff'), VIOLET = ramp('#200b42', '#7443bd', '#d9b8ff'), HIDE = ramp('#0b0916', '#322b49', '#7c72a6'), LILAC = ramp('#3d1a86', '#ab7dff', '#f3e6ff');
const HAIR = ramp('#07060f', '#231d3a', '#8377bb'), SILVER = ramp('#4c5280', '#c8cfec', '#ffffff'), SKIN = ramp('#31130e', '#9a5c3e', '#ecb48a');
const { sin, cos, PI } = Math, SHADE = '#0a0a22';
const bez = (P, u) => { const v = 1 - u, f = (i) => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i], d = (i) => 3 * v * v * (P[1][i] - P[0][i]) + 6 * v * u * (P[2][i] - P[1][i]) + 3 * u * u * (P[3][i] - P[2][i]); return [f(0), f(1), Math.atan2(d(1), d(0))]; };
const soft = (x, y, r, c, a) => { g.save(); g.globalAlpha = a; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
const inside = (d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); };
// One lock of hair or ribbon: it swells and runs out to a point, with strands along it.
function lock(P, w, S, t = 3, o = {}) {
  const n = 16, L = [], R = [], mid = [[], [], []], lw = o.lw ?? 1, root = o.root ?? 0.5;
  for (let i = 0; i <= n; i++) { const u = i / n, [x, y, a] = bez(P, u), k = w * (u < 0.35 ? root + (1 - root) * sin(u / 0.35 * 1.571) : Math.pow(1 - (u - 0.35) / 0.65, 0.75)), c = -sin(a), s = cos(a); L.push([x + c * k, y + s * k]); R.unshift([x - c * k, y - s * k]); [-0.5, 0.05, 0.5].forEach((q, j) => mid[j].push([x + c * k * q, y + s * k * q])); }
  const J = (A) => A.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  ff(`M${J(L)}L${J(R)}Z`, S, t, [[`M${J(mid[2])}`, S[Math.max(0, t - 2)], lw * 1.1], [`M${J(mid[1])}`, S[Math.max(0, t - 1)], lw], [`M${J(mid[0].slice(1, 12))}`, S[Math.min(6, t + 2)], lw * 1.2]], o.k ?? w * 0.6, lw * 0.9);
}
// A crescent open to the right, its two horns drawn out to points.
const moon = (r) => `M${r * 0.56} ${-r * 0.83}A${r} ${r} 0 1 0 ${r * 0.56} ${r * 0.83}A${r * 0.86} ${r * 0.86} 0 1 1 ${r * 0.56} ${-r * 0.83}Z`;
const luna = (x, y, r, rot, S, t = 4, w = 1) => at(x, y, 1, () => ff(moon(r), S, t, [], r * 0.16, w), rot);
const elbow = (a, b, l, m, side) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.max(Math.abs(l - m) + 1, Math.min(l + m - 0.5, Math.hypot(x, y))), q = Math.atan2(y, x) + side * Math.acos(Math.max(-1, Math.min(1, (l * l + d * d - m * m) / (2 * l * d)))); return [a[0] + cos(q) * l, a[1] + sin(q) * l]; };
const curl = (d, w = 1.4) => { line(d, COPPER[0], w + 1.1); line(d, COPPER[4], w); line(d, COPPER[6], w * 0.35); };

// ---------- the scythe: the near hand at 0,0, the shaft along x, the blade hanging down from its far end ----------
const scythe = (...a) => wear('weapon', () => scytheOwn(...a), a); function scytheOwn(t) {
  const pu = 0.8 + sin(t * 2.4) * 0.2, w = sin(t * 2) * 5, q = pose.hit > 0 ? -26 * Math.min(1, pose.hit, 2 - pose.hit) : 0;
  lock([[138, 3], [126, 26], [112 + q, 34], [96 + q + w, 66]], 5.5, VIOLET, 2, { root: 0.7 }); lock([[142, 3], [138, 30], [122 + q, 46], [118 + q + w, 84]], 6.5, VIOLET, 3, { root: 0.7 });
  // the shaft
  ff('M-84 -3.6L156 -4.4L156 4.4L-84 3.6Z', HIDE, 3, [['M-82 -1.8H154', HIDE[6], 1], [Array.from({ length: 24 }, (_, i) => `M${-78 + i * 10} 4l4 -8`).join(''), HIDE[1], 1]], 2, 1.2);
  for (const x of [-70, -30, 28, 62, 104]) plate(`M${x} -5.4H${x + 8}V5.4H${x}Z`, COPPER, 3, COPPER, [], 3, 1);
  strap('M-18 0H18', 8.6, VIOLET); for (let i = 0; i < 7; i++) line(`M${-17 + i * 5.6} 4.6l4 -9`, VIOLET[1], 1.1);
  at(-88, 0, 1, () => { ff('M4 -4L-8 -6L-34 0L-8 6L4 4Z', STEEL, 4, [['M4 0H-34V8H4Z', STEEL[2]]], 2, 1.2); }); luna(-92, 0, 11, PI, COPPER, 4, 1.2);
  // the blade
  const B = 'M146 -15C196 -36 250 14 244 84C239 142 186 184 88 188C146 168 186 130 188 84C189 50 172 24 146 16Z', EDGE = 'M88 188C146 168 186 130 188 84C189 50 172 24 146 16';
  glow(196, 104, 104, '#b58cff', 0.34 * pu);
  ff('M152 -14C148 -36 160 -58 190 -68C180 -50 180 -34 190 -14Z', STEEL, 4, [['M190 -68C178 -48 176 -30 182 -12H204V-68Z', STEEL[2]], ['M156 -18C154 -34 162 -48 176 -58', '#ffffff', 1.4]], 3, 1.3); // the small blade behind
  for (const [x, y, r, l] of [[236, 34, 0.9, 20], [243, 78, 1.42, 23], [231, 124, 1.95, 20]]) at(x, y, 1, () => ff(`M-9 6C-6 -4 -4 -12 4 ${-l}C4 -10 8 -2 10 6Z`, COPPER, 3, [[`M4 ${-l}C2 -8 4 0 4 8H14V${-l}Z`, COPPER[2]]], 2, 1.2), r);
  ff(B, STEEL, 3, [
    ['M146 -15C196 -36 250 14 244 84C239 142 186 184 88 188C170 168 222 132 224 82C225 36 190 -2 146 0Z', NIGHT[2]], // the dark back
    [EDGE, PEARL[4], 25], [EDGE, PEARL[5], 15], [EDGE, '#ffffff', 5],
    ['M148 1C192 0 223 36 222 82C220 128 180 160 134 175', NIGHT[0], 3.2], ['M148 3.500C190 3 220 38 219 82C217 126 178 157 134 173', COPPER[4], 1.7],
    ['M150 -13C196 -32 246 16 241 84C236 138 188 178 104 187', NIGHT[5], 2.2]], 5, 1.6);
  // the moon's phases, let into the back
  for (const [x, y, r, f] of [[196, 0, 4, 0.2], [219, 25, 5, 0.6], [231, 56, 6, 1], [230, 94, 6, 1], [215, 128, 5, 0.6], [189, 154, 4, 0.2]]) { dot(x, y, r + 1.3, NIGHT[0]); dot(x, y, r, PEARL[5]); if (f < 1) inside(ball(x, y, r + 0.4), () => dot(x - r * (0.3 + f), y - r * 0.2, r * 0.95, NIGHT[1])); }
  
  // the full moon where blade and shaft meet, held in a copper crescent
  plate('M126 -10C138 -17 156 -19 168 -14L172 0L168 14C156 19 138 17 126 10Z', STEEL, 3, COPPER, [], 4, 2.4);
  dot(153, 0, 16.5, COPPER[0]); ff(ball(153, 0, 15), COPPER, 3, [], 4, 1); ff(ball(153, 0, 11), PEARL, 5, [[ball(149, -3, 3), PEARL[3]], [ball(157, 3, 2.4), PEARL[3]], [ball(153, 5.500, 1.5), PEARL[3]]], 4, 1); glow(153, 0, 34, '#d9c2ff', 0.75 * pu);
}

// ---------- hair ----------
function braid(t) { // a rope of hair thrown back by the wind, the silver streak plaited in
  const s = sin(t * 1.4) * 4, c = cos(t * 1.1) * 3, P = [[-20, -299], [-66, -316], [-80, -238], [-140 + s, -212 + c]], n = 17, E = bez(P, 0.98);
  for (const [a, b, w, S] of [[[-164 + s, -206], [-190 + s * 1.5, -214 + c], 7, HAIR], [[-160 + s, -222], [-186 + s * 1.5, -232 + c], 5, SILVER], [[-156 + s, -196], [-180 + s * 1.5, -194 + c], 5, HAIR]]) lock([[E[0], E[1]], [E[0] - 9, E[1] + 2], a, b], w, S, 3);
  for (let i = 0; i < n; i++) { const u = i / (n - 0.4), [x, y, a] = bez(P, u), k = 1.26 - u * 0.5; at(x, y, k, () => { for (const m of i % 2 ? [1, -1] : [-1, 1]) { const S = (i + (m > 0 ? 1 : 0)) % 4 === 0 ? SILVER : HAIR; g.save(); g.scale(m, 1); ff('M1 11C-8 9 -13 0 -10 -8C-4 -10 3 -3 5 6C5 10 3 12 1 11Z', S, 3, [['M-9 -6C-5 0 -1 6 2 9M-5 -8C-1 -3 2 2 4 7', S[1], 0.9], ['M-10 -3C-8 3 -4 7 0 9', S[5], 1.1]], 3, 1); g.restore(); } }, a - 1.571); }
  for (const u of [0.55, 0.95]) { const [x, y, a] = bez(P, u), k = 1.2 - u * 0.4; at(x, y, k, () => { plate('M-10 -4.500H10V4.500H-10Z', COPPER, 3, COPPER, [], 3, 1.5); gem(0, 0, 3, 3.6, LILAC); }, a - 1.571); }
}
function loose(t) { // what the braid could not hold
  const s = sin(t * 1.7) * 3; for (const [a, b, c, w, S, k] of [[[-26, -300], [-46, -306], [-70, -290 + s], 4.500, HAIR, 2], [[-28, -284], [-44, -268], [-66, -262 + s], 5, HAIR, 1], [[-24, -272], [-34, -256], [-52, -244 + s], 5, HAIR, 2], [[-24, -292], [-48, -288], [-62, -276 + s], 3, SILVER, 3]]) lock([[-8, -284], a, b, c], w, S, k);
}

// ---------- head: painted big, the eyes on y = 0, chin at 80, crown at -84 ----------
const head = (...a) => wear('helm', () => headOwn(...a)); function headOwn(t) {
  const s = sin(t * 1.4) * 4;
  const F = 'M-50 -44C-55 -14 -53 12 -47 30C-41 46 -20 67 3 79C10 82 20 82 26 77C36 66 45 48 48 32C51 24 52 18 50 10C48 4 48 -2 51 -10C54 -26 52 -44 46 -58Z';
  ff(F, SKIN, 3, [
    ['M51 -12C46 -2 46 6 50 14C50 28 44 34 40 44C36 56 34 66 26 80L60 80V-12Z', SKIN[2]],
    ['M-47 6C-34 24 -16 38 -5 56C-1 64 1 72 2 80L-60 60Z', SKIN[2]], ['M-50 20C-38 40 -18 56 4 70C12 74 20 76 28 72L26 90H-60Z', SKIN[1]],
    ['M-52 -56H60V-24C48 -29 34 -25 22 -13C6 -27 -22 -29 -52 -17Z', SKIN[2] + 'a0']], 0, 3.4);
  inside(F, () => { soft(-22, 26, 26, '#c2472e', 0.34); soft(44, 28, 13, '#c2472e', 0.3); soft(-14, 20, 19, '#ffd9b0', 0.62); soft(18, 70, 12, '#ffd0a4', 0.5); soft(-52, 8, 24, '#1c0a16', 0.55); soft(12, -46, 26, '#ffcf9e', 0.45); soft(48, 40, 16, '#9a7cff', 0.35); });
  // nose
  fill('M21 -14C26 -4 31 8 38 22C42 29 39 35 32 36L21 36C27 26 25 6 19 -10Z', SKIN[1]); fill('M15 -12C20 -10 23 2 28 16C31 24 32 28 29 30C23 29 20 22 19 12C18 4 16 -4 15 -12Z', SKIN[5]); line('M21 0C24 10 28 18 31 25', '#ffe9cf', 2.3);
  line('M15 35C19 38 24 35 28 37C33 38 36 36 39 32', SKIN[0], 2.2); fill('M18 34C21 30 26 32 28 36C25 37.500 21 37 18 34Z', '#260a0a'); line('M12 25C9 30 10 35 15 35.500', SKIN[1], 2.4);
  // mouth: full, one corner lifted
  fill('M3 55C9 49 16 45 21 46C24 48 27 48 29 46C35 46 40 48 45 49C38 57 14 60 3 55Z', '#6d2130'); fill('M5 55.500C14 58 32 57 42 51C38 64 30 70 22 70C14 69 9 63 5 55.500Z', '#a8434a'); line('M1 53C11 57 18 54 23 55.500C29 55 37 53 46 47.500', '#2c0a12', 2.6); line('M14 62C19 64.500 26 64 31 61', '#ffb4a4', 2.6); line('M46 47C48 45 49 43 49 41', SKIN[1], 1.8); line('M14 74C19 76 25 76 29 73', SKIN[1], 2.4); line('M24 40V45', SKIN[2], 3);
  // eyes: lined in black, the irises lit
  const eye = (x, y, a, b, ix) => {
    fill(`M${x - a - 5} ${y - 3}C${x - a * 0.5} ${y - b - 10} ${x + a * 0.6} ${y - b - 9} ${x + a + 4} ${y + 2}C${x + a * 0.4} ${y + b + 5} ${x - a * 0.5} ${y + b + 5} ${x - a - 5} ${y - 3}Z`, '#1d0b1c');
    const d = `M${x - a} ${y - 1.5}C${x - a * 0.5} ${y - b - 2} ${x + a * 0.45} ${y - b - 1.5} ${x + a} ${y + 3}C${x + a * 0.4} ${y + b} ${x - a * 0.5} ${y + b - 0.5} ${x - a} ${y - 1.5}Z`; fill(d, '#f1ecf6');
    inside(d, () => { const r = b * 1.25, k = a < 11 ? 0.78 : 0.95; fill(ball(ix, y, r * k, r), '#2d1266'); fill(ball(ix, y + 0.6, r * 0.82 * k, r * 0.84), '#a06bff'); fill(ball(ix, y + 2.4, r * 0.6 * k, r * 0.54), '#ead8ff'); fill(ball(ix, y - 0.3, r * 0.34 * k, r * 0.4), '#0d0420'); g.globalAlpha = 0.5; fill(`M${x - a} ${y - b - 6}H${x + a}V${y - b * 0.35}Q${x} ${y - b * 0.8} ${x - a} ${y - 1}Z`, '#1a1030'); });
    dot(ix - b * 0.42, y - b * 0.4, 1.9, '#ffffff'); };
  eye(-5, 1, 16.5, 6.6, 1); eye(39, 1, 10, 6.2, 41);
  fill('M-31 -13C-20 -10 -12 -12 -3 -11C5 -10 10 -4 13 5C6 0 2 -4 -4 -4.500C-12 -5 -18 -2 -20 0Z', '#100612'); fill('M28 5C30 -4 36 -9 42 -9C47 -8 51 -7 57 -10C54 -2 50 0 46 -2C40 -5 34 -3 28 5Z', '#100612'); // drawn out to points
  line('M-18 4C-12 10 0 11.500 9 8', '#3f1720', 1.6); line('M-20 -13C-12 -18 0 -17 9 -9', SKIN[1], 2);
  // moon paint: a crescent on the brow, a stroke under the eye
  luna(26, -40, 9.5, -1.35, PEARL, 6, 0.8); glow(26, -40, 20, '#cdb2ff', 0.5); for (const [x, y, r] of [[-13, 17, 2.6], [-5, 20.5, 2.2], [3, 21, 1.7]]) dot(x, y, r, '#f4eeff'); line('M-31 6C-29 16 -24 25 -16 32', '#f4eeff', 2.6);
  // brows, sharp, a scar through one
  fill('M-36 -21C-22 -31 -6 -29 12 -13C16 -9 17 -5 16 -2C11 -6 6 -10 0 -14C-10 -21 -22 -24 -36 -21Z', HAIR[1]); fill('M27 -5L28 -13C36 -22 46 -26 55 -22C46 -20 36 -15 27 -5Z', HAIR[1]); line('M-22 -24C-12 -26 -2 -23 8 -14', HAIR[4], 1.2); line('M-9 -30L-4 -14', SKIN[4], 2.8);
  // ear, with a crescent hung in it
  ff('M-52 -12C-66 -20 -72 -4 -64 10C-60 20 -54 26 -48 22C-46 10 -46 0 -52 -12Z', SKIN, 3, [['M-52 -6C-60 -10 -64 0 -58 10C-56 14 -54 14 -52 12', SKIN[0], 2.4], ['M-58 -12C-66 -10 -66 2 -61 12', SKIN[5], 1.8]], 4, 2.6); line('M-55 22V30', COPPER[4], 2.4); luna(-55, 40, 10, -PI / 2, COPPER, 4, 1.6);
  // hair: cropped close at the side with a moon shaved in, swept hard back above it
  ff('M-52 -14C-58 -44 -52 -72 -30 -86L-72 -80C-88 -50 -84 -14 -70 8C-68 -8 -62 -16 -52 -14Z', HAIR, 2, [['M-60 -30l8 -5M-64 -40l9 -6M-62 -52l8 -6M-70 -26l6 -5M-72 -44l6 -5M-60 -64l8 -5M-72 -12l5 -5', HAIR[4], 1.2]], 5, 3); at(-65, -40, 1, () => { fill(moon(9), SKIN[4]); }, 0.3);
  for (const [P, w, S, k] of [
    [[[50, -52], [34, -104], [-34, -118], [-96, -72]], 19, HAIR, 2], [[[40, -54], [18, -88], [-34, -96], [-92, -54]], 17, HAIR, 3], [[[20, -52], [-4, -76], [-44, -82], [-90, -42]], 14, HAIR, 2], [[[48, -60], [26, -108], [-30, -112], [-92, -78]], 9, HAIR, 4],
    [[[34, -56], [16, -98], [-30, -108], [-94, -66]], 9.5, SILVER, 4], [[[38, -58], [24, -100], [-20, -112], [-88, -80]], 4.5, SILVER, 5], [[[8, -50], [-16, -72], [-50, -72], [-88, -34]], 8, HAIR, 3]]) lock(P, w, S, k, { lw: 2.2, root: 0.35 });
  lock([[44, -58], [66, -46], [58, -10], [66, 26 + s]], 6, HAIR, 2, { lw: 2.4 }); lock([[42, -60], [60, -52], [54, -24], [58, 2 + s]], 3.4, SILVER, 4, { lw: 1.8 });
  at(-86, -58, 1, () => { plate('M-10 -27C-4 -32 4 -32 10 -27L11 25C5 31 -5 31 -11 25Z', COPPER, 3, COPPER, [['M-12 -9H12M-12 9H12', COPPER[1], 2.6]], 5, 3.4); gem(0, 0, 6, 8, LILAC); }, 0.42);
}
function neck() {
  plate('M-14 -252C-12 -260 24 -261 27 -252C25 -245 -11 -245 -14 -252Z', deep(NIGHT, 0.5, SHADE), 2, deep(COPPER, 0.3, SHADE), [], 2, 1.6);
  at(6, -282, 0.315, () => ff('M-32 40C-30 66 -31 88 -34 104V130H38V104C35 90 32 76 31 58Z', SKIN, 2, [['M-34 44C-10 74 14 88 40 86L40 60Z', SKIN[0]], ['M-34 50C-10 82 14 94 38 92L44 130H6C2 110 -14 80 -34 50Z', SKIN[1]], ['M-22 76C-14 90 -6 102 2 112', SKIN[4], 3], ['M-40 82C-20 94 18 95 44 84V130H-40Z', SKIN[0] + '88']], 8, 4), 0, 0.31);
}

// ---------- legs ----------
function leg(h, k, a, d) {
  const D = (S) => (d ? deep(S, d, SHADE) : S), P = D(NIGHT), R = D(COPPER), L = D(HIDE), T = D(STEEL);
  along(h, k, 100, () => { thigh(L); line('M10 4C14 34 11 66 5 96', L[1], 2); line('M12 4C16 34 13 66 7 96', L[5], 1); ff('M-27 6C-10 16 10 14 29 2C30 18 24 34 4 46C-14 40 -26 26 -27 6Z', P, 3, [['M2 4V48H34V0Z', P[2]], ['M-22 14C-18 26 -10 34 -2 38', P[5], 1.7], ['M-27 6C-10 16 10 14 29 2C30 18 24 34 4 46C-14 40 -26 26 -27 6Z', R[1], 5], ['M-27 6C-10 16 10 14 29 2C30 18 24 34 4 46C-14 40 -26 26 -27 6Z', R[4], 2.6]], 5, 1.2); strap('M-24 60C-8 68 10 68 25 58', 6, D(VIOLET), R[5]); strap('M-22 74C-8 82 10 82 22 72', 6, D(VIOLET), R[5]); plate('M-6 58H6V72H-6Z', R, 3, R, [], 2, 1.4); }, 0.58);
  along(k, a, 100, () => { calf(L); plate('M-16 0C-32 24 -26 58 -14 104L15 104C21 66 25 28 18 0C8 10 -6 10 -16 0Z', P, 3, R, [['M6 -8C14 30 10 70 4 108L40 108V-8Z', P[2]], ['M5 8C14 34 10 70 4 100', P[5], 2], ['M-17 20C-22 40 -17 58 -10 76', P[5], 2.4]], 8, 5); luna(-1, 40, 9, 0.3, R, 4, 1.2); line('M0 56V88', R[1], 3.4); line('M0 56V88', R[5], 1.7); plate('M-19 84C-8 92 10 92 20 84L18 100C8 106 -8 106 -17 100Z', T, 3, R, [], 5, 4); }, 0.6);
  at(k[0], k[1], 0.62, () => { plate('M-21 6C-12 18 14 20 23 8L19 28C10 36 -8 34 -17 26Z', P, 2, R, [], 5, 2.4); luna(4, -5, 25, -PI / 2 - 0.12, T, 4, 1.8); ff(ball(4, 1, 10.5), D(PEARL), 4, [], 4, 1.6); });
}
function shoe(x, k, d) { const D = (S) => (d ? deep(S, d, SHADE) : S), P = D(NIGHT), R = D(COPPER);
  at(x, 0, k, () => { ff('M-20 -4L-22 4H-6L-2 -3L56 0L58 4H-4', D(HIDE), 2, [], 2, 1.3); plate('M-19 -30C-8 -36 10 -36 17 -28C20 -18 38 -16 56 -5L62 1H-20C-26 -8 -24 -20 -19 -30Z', P, 3, R, [['M14 -26C8 -16 10 -6 14 2M26 -17C21 -10 22 -4 25 2', P[0], 2.2], ['M17 -25C11 -15 13 -5 17 2M29 -16C24 -9 25 -3 28 2', P[5], 1.3], ['M-15 -22C-18 -14 -18 -8 -15 -3', P[6], 2]], 7, 3.6); ff('M36 -13C48 -10 58 -4 68 2H40C36 -3 35 -8 36 -13Z', D(STEEL), 4, [['M40 -10C48 -7 56 -3 62 0', '#ffffff80', 1.4]], 3, 1.4); strap('M-22 -14C-8 -10 8 -12 18 -22', 5, D(HIDE)); luna(-2, -13, 7, -0.4, R, 4, 1.2); });
}

// ---------- coat ----------
const tail = (...a) => wear('back', () => tailOwn(...a)); function tailOwn(t) { // the long split coat, blown behind her, violet inside
  const s = sin(t * 1.4) * 4 + pose.near * 10, q = pose.hit > 0 ? 14 * Math.min(1, pose.hit, 2 - pose.hit) : 0;
  const far = `M-6 -166L34 -166C46 -120 40 -76 ${34 + s * 0.5} -30L${20 + s * 0.5} -40L${8 + s * 0.6} -22L${-6 + s * 0.6} -38L${-22 + s * 0.7} -20C-14 -70 -12 -120 -6 -166Z`; ff(far, deep(VIOLET, 0.45, SHADE), 2, [['M10 -160C16 -110 12 -70 8 -24M24 -160C32 -110 28 -70 22 -36', '#0a0620', 6]], 8, 1.3);
  const X = (x, y) => `${(x + s * Math.min(1, (y + 170) / 120) - q * Math.min(1, (y + 170) / 120)).toFixed(1)} ${(y - s * 0.2).toFixed(1)}`;
  const lining = `M-22 -168C-40 -130 ${X(-78, -92)} ${X(-150, -78)}L${X(-132, -58)}L${X(-128, -40)}L${X(-104, -46)}L${X(-92, -22)}L${X(-68, -34)}L${X(-48, -14)}L${X(-30, -34)}C-20 -80 -4 -130 4 -166Z`;
  ff(lining, VIOLET, 2, [[`M-14 -160C-24 -110 ${X(-60, -70)} ${X(-92, -24)}M-6 -156C-14 -110 ${X(-34, -70)} ${X(-48, -18)}`, VIOLET[0], 7], [`M-10 -158C-20 -108 ${X(-54, -68)} ${X(-84, -28)}`, VIOLET[4], 1.5]], 8, 1.3);
  const coat = `M-34 -172C-58 -146 ${X(-104, -124)} ${X(-184, -112)}Q${X(-166, -98)} ${X(-164, -80)}Q${X(-148, -88)} ${X(-138, -58)}Q${X(-124, -70)} ${X(-108, -40)}Q${X(-92, -58)} ${X(-74, -26)}C-58 -76 -30 -120 -12 -160Z`;
  const hem = `M${X(-178, -108)}Q${X(-162, -98)} ${X(-160, -86)}Q${X(-146, -92)} ${X(-136, -66)}Q${X(-122, -76)} ${X(-108, -49)}Q${X(-92, -64)} ${X(-76, -34)}`;
  ff(coat, NIGHT, 3, [[`M-26 -166C-50 -130 ${X(-100, -104)} ${X(-164, -80)}L${X(-150, -86)}C-90 -110 -46 -130 -22 -164Z`, NIGHT[1]], [`M-20 -164C-40 -120 ${X(-80, -84)} ${X(-108, -42)}L${X(-94, -56)}C-66 -96 -34 -124 -16 -162Z`, NIGHT[1]], [`M-32 -166C-60 -138 ${X(-104, -116)} ${X(-170, -106)}M-22 -160C-44 -122 ${X(-84, -96)} ${X(-130, -64)}`, NIGHT[5], 1.7], [hem, COPPER[1], 7], [hem, COPPER[4], 4.4], [hem, COPPER[6], 1.2]], 9, 1.4);
  // the moon waxing and waning along the hem
  for (const [x, y, r, a, f] of [[-160, -103, 5, 0.3, 0], [-139, -88, 6.2, 0.2, 0], [-116, -70, 7, 0, 1], [-92, -62, 6.2, 2.6, 0], [-78, -46, 4.6, 2.6, 0]]) { const [px, py] = X(x, y).split(' ').map(Number); if (f) { dot(px, py, r + 1, NIGHT[0]); dot(px, py, r, PEARL[5]); dot(px - 2, py - 1, 1.6, PEARL[3]); dot(px + 2, py + 2, 1.2, PEARL[3]); } else luna(px, py, r, a, PEARL, 5, 0.9); }
}

// ---------- body ----------
function torso() {
  const T = 'M-34 -236C-18 -246 22 -247 39 -236C46 -222 46 -206 40 -192C33 -180 26 -174 25 -164L34 -142L-32 -142L-23 -164C-24 -176 -32 -186 -36 -202C-39 -218 -38 -230 -34 -236Z';
  ff(T, HIDE, 3, [['M10 -246C16 -210 14 -176 12 -140H60V-246Z', HIDE[2]]], 8);
  // the waist: bands of night steel over leather
  for (let i = 2; i >= 0; i--) { const y = -178 + i * 9, w = [23, 23, 28][i]; ff(`M${2 - w} ${y - 7}C-8 ${y + 2} 14 ${y + 2} ${2 + w} ${y - 7}L${3 + w} ${y + 4}C16 ${y + 12} -10 ${y + 12} ${1 - w} ${y + 4}Z`, HIDE, 4, [[`M12 ${y - 14}V${y + 14}H50V${y - 14}Z`, HIDE[2]], [`M${3 - w} ${y + 2}C-8 ${y + 9.500} 14 ${y + 9.500} ${2 + w} ${y + 2}`, COPPER[4], 1.3]], 4, 1.2); }
  const C = 'M-33 -238C-18 -230 20 -230 38 -238C46 -230 48 -214 44 -201C39 -190 30 -184 22 -180C14 -176 8 -172 4 -168C-2 -172 -12 -176 -20 -180C-32 -186 -39 -200 -40 -214C-40 -226 -38 -234 -33 -238Z';
  plate(C, NIGHT, 3, COPPER, [['M8 -240C14 -214 12 -190 5 -164H70V-240Z', NIGHT[2]], ['M34 -238C40 -214 32 -194 18 -172L70 -160V-240Z', NIGHT[1]], ['M-34 -206C-26 -192 -10 -188 4 -190C20 -188 34 -194 42 -206', NIGHT[1], 3], ['M-33 -208C-25 -195 -10 -191 4 -193C20 -191 33 -197 41 -208', NIGHT[5], 1.1], ['M-34 -222C-32 -230 -26 -233 -18 -232', NIGHT[6], 2.2]], 8, 2.6);
  curl('M-26 -198C-20 -188 -10 -186 -4 -188C0 -192 -6 -196 -8 -192M32 -198C28 -188 20 -186 14 -188C10 -192 15 -196 17 -192', 1.2);
  // the crescent over her heart, holding a full moon
  luna(5, -210, 14, -PI / 2, COPPER, 4, 1.4); ff(ball(5, -213, 6.4), PEARL, 5, [[ball(3, -214.500, 1.6), PEARL[3]], [ball(7.500, -211, 1.3), PEARL[3]]], 2.4, 1.1); glow(5, -213, 24, '#cdb0ff', 0.6);
  // high collar, open at the throat
  plate('M-23 -243C-8 -235 22 -235 36 -243C42 -238 42 -233 39 -229C26 -223 16 -223 6 -217C-4 -223 -18 -223 -32 -229C-32 -236 -29 -240 -23 -243Z', STEEL, 3, COPPER, [['M9 -246V-210H50V-246Z', STEEL[2]]], 5, 2.6);
  plate('M-19 -258C-14 -248 -2 -242 6 -240C15 -242 25 -248 30 -257C35 -250 35 -242 31 -237C20 -230 -6 -230 -19 -237C-23 -243 -23 -251 -19 -258Z', NIGHT, 3, COPPER, [['M6 -240V-228H40V-258Z', NIGHT[1]], ['M-18 -248C-12 -241 -4 -237 2 -236', NIGHT[6], 1.3]], 4, 2);
}
function hips(t) {
  const s = sin(t * 1.6) * 2.5 + pose.near * 12;
  const F = `M-6 -150L22 -150C26 -122 ${24 + s} -98 ${20 + s} -70L${11 + s} -80L${6 + s} -62L${-2 + s} -78C-6 -100 -8 -124 -6 -150Z`; ff(F, VIOLET, 3, [[`M6 -148C10 -118 ${10 + s} -92 ${7 + s} -64M16 -148C20 -118 ${18 + s} -92 ${15 + s} -74`, VIOLET[1], 4], [`M0 -146C2 -118 ${2 + s} -96 ${2 + s} -78`, VIOLET[5], 1.4], [`M${21 + s} -76L${11 + s} -86L${6 + s} -69L${-1 + s} -84`, COPPER[4], 2.6]], 5, 1.3); luna(8 + s * 0.6, -106, 7, -PI / 2, COPPER, 4, 1);
  // side plates like slivers of moon, three deep
  for (const [x, r, k, m] of [[30, -0.34, 2, 0.86], [-27, 0.3, 3, 1.08]]) at(x, -154, m, () => { for (let i = 2; i >= 0; i--) plate(`M${-15 + i} ${i * 13 - 2}C-6 ${i * 13 + 4} 6 ${i * 13 + 4} ${15 - i} ${i * 13 - 2}C${19 - i} ${i * 13 + 10} ${12 - i} ${i * 13 + 22} ${-2} ${i * 13 + 30}C${-15 + i} ${i * 13 + 22} ${-19 + i} ${i * 13 + 10} ${-15 + i} ${i * 13 - 2}Z`, NIGHT, k, COPPER, [[`M-1 ${i * 13}V${i * 13 + 32}H30V${i * 13}Z`, NIGHT[k - 1]], [`M${-12 + i} ${i * 13 + 5}C${-12 + i} ${i * 13 + 14} -8 ${i * 13 + 20} -4 ${i * 13 + 24}`, NIGHT[6], 1.3]], 4, 2.4); }, r + pose.near * 0.14);
  strap('M-32 -159C-12 -150 18 -150 35 -160', 8, HIDE, COPPER[5]); strap('M-31 -150C-16 -138 6 -136 22 -146', 4.5, HIDE); for (const x of [-24, -13, 26]) stud(x, x < 0 ? -155.500 + (x + 24) * 0.14 : -155.500, 2.2, COPPER);
  plate(ball(6, -152, 11.5), COPPER, 3, COPPER, [], 4, 2); ff(ball(6, -152, 7.4), PEARL, 5, [[ball(3.5, -154, 1.8), PEARL[3]], [ball(8.5, -150, 1.4), PEARL[3]]], 3, 1); luna(6, -152, 10.8, 0.5, COPPER, 5, 1);
}
function arm(s, e, h, d) {
  const D = (S) => (d ? deep(S, d, SHADE) : S), P = D(NIGHT), R = D(COPPER), T = D(STEEL), L = D(HIDE);
  along(s, e, 100, () => { if (d) { const K = deep(SKIN, 0.16, SHADE); upper(K); for (const y of [52, 88]) { line(`M-24 ${y}C-8 ${y + 9} 8 ${y + 9} 22 ${y - 1}`, '#c9b0ff', 3); } luna(2, 68, 8, -PI / 2, PEARL, 5, 0.8); dot(-13, 71, 2.4, '#e9dcff'); dot(15, 69, 2.4, '#e9dcff'); glow(0, 70, 24, '#a67bff', 0.45); return; } upper(L); plate('M-26 40C-10 50 10 50 24 38L20 82C8 92 -8 92 -20 84Z', P, 3, R, [['M-24 60C-8 70 8 70 23 60', P[0], 2.2], ['M-24 63C-8 73 8 73 22 63', P[5], 1.3]], 7, 3); }, d ? 0.46 : 0.5);
  along(e, h, 100, () => { fore(L); plate('M-19 4C-30 30 -25 62 -14 92C-4 98 8 98 15 92C23 62 26 32 19 4C8 12 -8 12 -19 4Z', P, 3, R, [['M4 8C10 40 8 70 4 98H40V4Z', P[2]], ['M-17 24C-21 42 -17 60 -11 76', P[6], 2.2]], 7, 4.6); luna(-2, 38, 8.500, -PI / 2, R, 4, 1.4); line('M-2 54V78', R[1], 3.4); line('M-2 54V78', R[5], 1.6); for (const y of [20, 44, 68]) ff(`M-19 ${y + 8}C-28 ${y + 4} -36 ${y - 4} -40 ${y - 18}C-30 ${y - 10} -22 ${y - 8} -17 ${y - 8}Z`, T, 4, [], 2, 1.3); }, 0.5);
  at(e[0], e[1], 0.5, () => { plate('M-20 -14C-8 -26 14 -24 22 -8C26 8 12 22 -4 22C-20 18 -28 2 -20 -14Z', T, 3, R, [['M-12 -10C-6 -18 4 -18 10 -14', T[6], 2.4]], 6, 5); }, Math.atan2(h[1] - s[1], h[0] - s[0]));
}
// The near shoulder: crescents laid over one another, the biggest standing up behind.
function pauldron(S, R, k = 3) {
  luna(-16, -8, 25, -0.95, S, k - 1, 1.5); luna(-10, -15, 28, -0.6, STEEL, k, 1.5);
  for (const [y, w] of [[19, 17], [10, 21]]) plate(`M${-w - 4} ${y - 9}C-10 ${y + 3} 8 ${y + 3} ${w} ${y - 9}L${w - 2} ${y + 3}C8 ${y + 14} -12 ${y + 14} ${-w - 1} ${y + 5}Z`, S, k - (y > 10), R, [], 5, 2);
  plate('M-28 6C-34 -14 -20 -27 0 -27C18 -26 27 -13 24 3C10 13 -10 14 -28 6Z', S, k, R, [['M-20 -4C-18 -15 -10 -21 0 -22', S[6], 2.4], ['M9 -30C18 -14 16 2 9 14H42V-30Z', S[k - 1]], ['M-26 0C-10 8 10 7 24 -3', S[1], 1.6]], 7, 3); luna(1, -8, 9.500, -PI / 2, R, 4, 1.4); ff(ball(1, -10.500, 3.8), PEARL, 5, [], 1.4, 0.9);
}
const glove = (x, y, k, rot, d) => { const D = (S) => (d ? deep(S, d, SHADE) : S); grip(x, y, k, rot, D(HIDE)); at(x, y, k, () => { plate('M-17 -12C-10 -17 -4 -16 0 -12L1 12C-4 16 -11 16 -17 11C-20 4 -20 -5 -17 -12Z', D(NIGHT), 4, D(COPPER), [], 4, 2.2); for (let i = 0; i < 4; i++) ff(`M4 ${-15.500 + i * 7.6}h8l1 5h-9Z`, D(STEEL), 4, [], 1.4, 0.9); }, rot); };
function open(x, y, k, rot, d, t) { // the far hand, palm up, calling the moon
  const D = (S) => deep(S, d, SHADE), L = D(HIDE), T = D(STEEL); at(x, y, k, () => { for (const [a, v, l] of [[-0.95, -7, 21], [-0.55, -4, 25], [-0.2, 1, 25], [0.16, 6, 21]]) at(12, v, 1, () => { ff(`M-3 -3.600L${l * 0.55} -3.800L${l * 0.55} 3.400L-3 3.600Z`, L, 3, [], 2, 1); at(l * 0.52, 0, 1, () => { ff(`M-2 -3.500L${l * 0.34} -3L${l * 0.5} 0L${l * 0.32} 3L-2 3.200Z`, T, 4, [], 1.6, 1); }, -0.42); }, a); ff('M-12 -10C-4 -14 10 -14 16 -8C19 0 15 10 8 12C0 13 -8 11 -13 8Z', L, 3, [['M-6 -6C2 -3 8 0 12 5', L[1], 1.2]], 4, 1.2); at(4, 9, 1, () => ff('M-3 -4C6 -5 13 -4 18 -1L16 4C9 5 2 5 -4 4Z', L, 4, [], 2, 1), 0.3); plate('M-18 -12C-13 -15 -8 -14 -5 -11L-5 10C-9 13 -14 13 -18 10Z', D(NIGHT), 4, D(COPPER), [], 3, 1.8); }, rot);
  const u = sin(t * 2) * 2; at(x + 15, y - 34 + u, 1, () => { glow(0, 0, 40, '#c9a8ff', 0.85); fill(moon(12), '#ffffff'); line(moon(12), '#cdb0ff', 1.6); }, -0.5); for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * 1.7; dot(x + 15 + cos(a) * 21, y - 34 + u + sin(a) * 9, 1.5, '#f3e6ff'); }
}

// How she holds the scythe: by strike, where the near hand is, how far the shaft is turned (0 points right, up is negative), and how far down the shaft the far hand sits.
const HOLD = [[-1, -20, -188, -2.0, 56], [-0.5, -44, -166, -2.36, 0], [0, -68, -146, -2.62, 0], [0.6, 26, -200, -0.68, 58], [1, 46, -188, -0.24, 62], [1.5, 6, -186, -1.0, 50], [2, -68, -146, -2.62, 0]];
function hold(h) { let i = 0; while (i < HOLD.length - 2 && HOLD[i + 1][0] <= h) i++; const a = HOLD[i], b = HOLD[i + 1], u = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * u); }
function draw(t) {
  const DK = 0.4, h = pose.hit, [, nx, ny, A, both] = hold(h), wind = h < 0 ? -h : 0, hitting = h > 0 ? Math.min(1, h, 2 - h) : 0, lean = 0.05 - wind * 0.12 + hitting * 0.12, sx = -wind * 7 + hitting * 16, sy = hitting * 7, breathe = sin(t * 2.1) * 1;
  const N = [nx, ny + breathe], sN = [-34, -226 + breathe], sF = [37, -225 + breathe], two = both > 20, F = two ? [N[0] - cos(A) * both, N[1] - sin(A) * both] : [100 - wind * 20, -196 + breathe], side = h > 0.3 ? 1 : 1, eN = elbow(sN, N, 58, 55, side), eF = elbow(sF, F, 58, 54, two ? -1 : 1);
  const body = (fn) => { g.save(); g.translate(sx, sy); turn(0, -150, lean + (pose.near - pose.far) * 0.02); fn(); done(); g.restore(); };
  const cap = () => at(37, -231 + breathe, 1, () => { ff('M-14 -9C-4 -17 12 -15 18 -4C20 6 16 16 11 22C2 16 -8 14 -16 14Z', deep(HIDE, 0.25, SHADE), 3, [['M-12 -4C-4 -11 8 -10 14 -2', HIDE[5], 1.2], ['M-15 11C-7 11 3 13 11 19', deep(COPPER, 0.25, SHADE)[4], 2]], 4, 1.2); stud(4, -1, 2.4, deep(COPPER, 0.2, SHADE)); }); // a leather cap on the bare arm
  g.save(); g.translate(sx * 0.7, sy); tail(t); g.restore();
  body(() => { if (h <= 0 && !two) at(N[0], N[1], 1, () => scythe(t), A); braid(t); loose(t); });
  step([19, -150], [62, -20], pose.far, pose.fl, () => leg([19 + sx * 0.8, -150 + sy], [50 + sx * 0.3, -88 + sy * 0.5], [60, -20], DK), () => shoe(61, 0.68, DK));
  step([-14, -150], [-54, -20], pose.near, pose.nl, () => leg([-14 + sx * 0.8, -150 + sy], [-24 + sx * 0.4, -86 + sy * 0.6], [-56, -20], 0), () => shoe(-56, 0.74, 0));
  body(() => {
    if (!two) { arm(sF, eF, F, DK); open(F[0] + 5, F[1], 0.62, -0.25, DK * 0.7, t); }
    if (!two) cap();
    neck(); at(3, -150, 1, () => { g.translate(-3, 150); torso(); }, 0, 0.93); hips(t); at(6, -282 + breathe * 0.6, 0.315, () => head(t), 0, 0.355);
    if (two) { arm(sF, eF, F, DK); cap(); at(N[0], N[1], 1, () => scythe(t), A); glove(F[0], F[1], 0.6, A + PI / 2, 0.28); }
    arm(sN, eN, N, 0); glove(N[0], N[1], 0.66, A + PI / 2 + (Math.abs(A) > 1.571 ? PI : 0), 0); at(sN[0], sN[1] - 1, 0.9, () => pauldron(NIGHT, COPPER), 0.02);
  });
}
export const hero = { size: [700, 580], air: ['#e8dcff', '#0a0e30', '#e6dcff'], draw };
export const dye = { L: [NIGHT], D: [HIDE, VIOLET], T: [COPPER], H: [STEEL, PEARL], G: [LILAC] }; // what shop items may recolour: main, dark, trim, light, glow
