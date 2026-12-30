// The Necromancer: a lich lord. Violet and black robes, bone armour, a soul burning in his ribs.
import { ramp, deep, mix, at, line, fill, dot, ball, glow, ff, plate, strap, chain, thorn, stud, gem, pose, strike, g, wear } from './mobkit.js';
const V = ramp('#12061f', '#4d2388', '#a673e6'), K = ramp('#06040c', '#241a38', '#6d5a94'), BONE = ramp('#3d2f2c', '#b9a88a', '#f4ead0'), GOLD = ramp('#472405', '#bd8226', '#ffdc7c'), E = ramp('#03301f', '#14b862', '#9dffc4'), WOOD = ramp('#0d080f', '#3d2b3c', '#8c6f84'), HIDE = ramp('#150a10', '#4c2c30', '#a3705c'), RED = ramp('#1c0510', '#5c1636', '#b8506c');
const GR = '#2dff8c', INK = '#050308';
const n1 = (v) => v.toFixed(1), J = (l) => l.map((p) => p.map(n1).join(' ')).join('L'), mid = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const bez = ([a, b, c, d], u) => [0, 1].map((i) => a[i] * (1 - u) ** 3 + 3 * b[i] * u * (1 - u) ** 2 + 3 * c[i] * u * u * (1 - u) + d[i] * u ** 3);
// A horn, rib or claw along a curve. w(u) is the half width.
const tusk = (P, w, S, o = {}) => { const A = [], B = [], hi = [], rings = [], n = 26; for (let i = 0; i <= n; i++) { const u = i / n, p = bez(P, u), q = bez(P, Math.min(1, u + 0.01)), r = bez(P, Math.max(0, u - 0.01)), l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, x = -(q[1] - r[1]) / l, y = (q[0] - r[0]) / l, k = w(u), s = x + y < 0 ? 1 : -1; A.push([p[0] + x * k, p[1] + y * k]); B.push([p[0] - x * k, p[1] - y * k]); if (u > 0.08 && u < 0.86) hi.push([p[0] + x * k * 0.45 * s, p[1] + y * k * 0.45 * s]); if (o.rings && i > 1 && i < n * 0.72 && i % 2 === 0) rings.push(`M${J([A[i]])}Q${n1(p[0] + (q[0] - r[0]) / l * k * 0.7)} ${n1(p[1] + (q[1] - r[1]) / l * k * 0.7)} ${J([B[i]])}`); }
  ff('M' + J([...A, ...B.reverse()]) + 'Z', S, o.t ?? 3, [...(o.rings ? [[rings.join(''), S[1], 1.2]] : []), ['M' + J(hi), S[6], o.hi ?? 1.3]], o.k ?? 3.4, o.w ?? 1.1); };
// One finger bone: knobs at the ends, a waist between.
const phal = (a, b, w, S = BONE) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); at(a[0], a[1], 1, () => ff(`M${-w} 0C${-w} ${-w} ${w} ${-w} ${w} 0C${w} ${l * 0.25} ${w * 0.5} ${l * 0.3} ${w * 0.55} ${l * 0.55}C${w * 0.6} ${l * 0.8} ${w * 0.95} ${l * 0.8} ${w * 0.8} ${l}C${w * 0.6} ${l + w * 0.7} ${-w * 0.6} ${l + w * 0.7} ${-w * 0.8} ${l}C${-w * 0.95} ${l * 0.8} ${-w * 0.6} ${l * 0.8} ${-w * 0.55} ${l * 0.55}C${-w * 0.5} ${l * 0.3} ${-w} ${l * 0.25} ${-w} 0Z`, S, 4, [], w * 0.5, 0.8), Math.atan2(a[0] - b[0], b[1] - a[1])); };
const claw = (a, b, w, S = BONE) => tusk([a, mid(a, b, 0.4), mid(a, b, 0.7), b], (u) => w * (1 - u * 0.95), S, { t: 4, k: 1.2, w: 0.8, hi: 0.6 });
// Green fire: three tongues, one inside the other.
const flame = (x, y, k, t, a = 0) => at(x, y, k, () => { const s = (i) => Math.sin(t * 5 + i * 2.1) * 3; for (const [z, c, al] of [[1, E[2], 0.75], [0.76, E[3], 0.9], [0.52, E[5], 1], [0.28, '#f2fff0', 1]]) { g.globalAlpha = al; at(0, 0, z, () => fill(`M-13 2C-22 -10 -13 -20 ${-15 + s(0)} -38C-6 -32 -5 -27 -4 -21C0 -34 -5 -44 ${3 + s(1)} -64C10 -48 6 -38 9 -26C13 -30 13 -36 ${14 + s(2)} -44C22 -26 21 -8 13 2C7 9 -7 9 -13 2Z`, c)); } g.globalAlpha = 1; }, a);
// Heavy cloth: L to R along the waist, hem as a list of points. Long folds run down to every hem point.
function drape(L, R, hem, S, t, o = {}) {
  const n = hem.length, low = (dy) => hem.map(([x, y], i) => i ? `Q${n1((hem[i - 1][0] + x) / 2)} ${n1((hem[i - 1][1] + y) / 2 + (o.sag ?? 5) + dy)} ${n1(x)} ${n1(y + dy)}` : `${n1(x)} ${n1(y + dy)}`).join(''), [a, z] = [hem[0], hem[n - 1]], bow = o.bow ?? 0;
  const d = `M${L}C${n1(L[0] + (a[0] - L[0]) * 0.15 + bow)} ${n1(L[1] + (a[1] - L[1]) * 0.4)} ${n1(L[0] + (a[0] - L[0]) * 0.6 + bow)} ${n1(L[1] + (a[1] - L[1]) * 0.75)} ${low(0)}C${n1(R[0] + (z[0] - R[0]) * 0.6 + bow)} ${n1(R[1] + (z[1] - R[1]) * 0.75)} ${n1(R[0] + (z[0] - R[0]) * 0.15 + bow)} ${n1(R[1] + (z[1] - R[1]) * 0.4)} ${R}Z`, pl = [];
  const down = (u, x, y, q) => { const p = mid(L, R, u); return `${n1(p[0] + (x - p[0]) * 0.15 + bow)} ${n1(p[1] + (y - p[1]) * 0.4)} ${n1(p[0] + (x - p[0]) * 0.6 + bow)} ${n1(p[1] + (y - p[1]) * 0.75)} ${n1(x)} ${n1(y + q)}`; };
  for (let i = 0; i < n - 1; i++) { const u = (i + 0.5) / (n - 1), p = mid(L, R, u), [x0, y0] = hem[i], [x1, y1] = hem[i + 1], w = x1 - x0, xm = x0 + w * 0.62, m = (y0 + y1) / 2 + 8, far = i / (n - 1) > 0.62;
    pl.push([`M${J([p])}C${down(u, xm, m, 4)}L${n1(x1 + w * 0.12)} ${n1(y1 + 8)}C${n1(p[0] + (x1 - p[0]) * 0.6 + bow)} ${n1(p[1] + (y1 - p[1]) * 0.75)} ${n1(p[0] + (x1 - p[0]) * 0.15 + bow + 2)} ${n1(p[1] + (y1 - p[1]) * 0.4)} ${J([p])}Z`, S[Math.max(0, t - 2)]]);
    pl.push([`M${J([p])}C${down(u, xm, m, 4)}`, S[0], 1.5]);
    const b = mid(p, [x0 + w * 0.3, y0], 0.12 + (i % 3) * 0.1), e = [x0 + w * 0.3, y0 - 6 - (i % 2) * 14]; pl.push([`M${J([b])}C${n1(b[0] + (e[0] - b[0]) * 0.18 + bow)} ${n1(b[1] + (e[1] - b[1]) * 0.4)} ${n1(b[0] + (e[0] - b[0]) * 0.6 + bow)} ${n1(b[1] + (e[1] - b[1]) * 0.75)} ${J([e])}`, S[Math.min(6, t + (far ? 1 : 2))], far ? 1.2 : 2]); }
  if (o.trim) { const T = o.trim, h = o.h ?? 6; for (const [q, c, w] of [[-h, T[0], h * 2 + 1.5], [-h, T[2], h * 2 - 1], [-h, K[1], h * 1.1], [-h * 1.75, T[5], 1], [-h * 0.3, T[4], 1]]) pl.push(['M' + low(q), c, w]);
    pl.push(['M' + low(-h * 3), T[3], 1.1], [hem.slice(1).map(([x, y], i) => { const [a, b] = mid(hem[i], [x, y], 0.5), v = b - h * 3.2; return `M${n1(a)} ${n1(v)}q-1 -7 -7 -7q-4 1 -2 4M${n1(a)} ${n1(v)}q1 -7 7 -7q4 1 2 4M${n1(a)} ${n1(v)}v-12`; }).join(''), T[4], 1.2]);
    pl.push([hem.slice(1).map(([x, y], i) => [0.2, 0.5, 0.8].map((u) => { const [a, b] = mid(hem[i], [x, y], u), v = b - h + (o.sag ?? 5) * 2 * u * (1 - u); return `M${n1(a - 2.6)} ${n1(v)}L${n1(a)} ${n1(v - 2.4)}L${n1(a + 2.6)} ${n1(v)}L${n1(a)} ${n1(v + 2.4)}Z`; }).join('')).join(''), T[5]]); }
  ff(d, S, t, pl, o.k ?? 9, 1.3);
}
// Torn points between a and b, each a little different.
const torn = (a, b, n, deepness, seed = 3) => { let q = seed * 7919; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, out = []; for (let i = 0; i <= n; i++) { const [x, y] = mid(a, b, i / n); out.push([x + (r() - 0.5) * 5, y + (i % 2 ? 0 : -deepness * (0.5 + r() * 0.6))]); } return out; };

// The skull under the hood, turned to the right. About 120 tall here.
function lich(t) {
  // jaw
  ff('M-28 6C-31 22 -28 36 -20 44C-12 52 -4 60 4 65C14 69 25 68 31 63C35 57 35 48 34 34L-8 28L-16 4Z', BONE, 3, [['M-24 6C-20 26 -8 42 10 47L34 48L36 70H-30Z', BONE[2]], ['M-19 8C-14 24 -4 34 8 38L-2 26L-12 6Z', BONE[0]], ['M-24 14C-22 28 -14 40 -4 49C2 55 8 58 14 59', BONE[5], 1.8], ['M10 58C16 61 24 60 29 56M14 50L13 56M24 50L25 56', BONE[1], 1.2], ['M-16 40l5 -3M-10 47l4 -4', BONE[1], 1]], 5, 1.3);
  fill('M-7 26L33 30L33 47C20 50 4 46 -4 38Z', '#10060d');
  for (let i = 0; i < 7; i++) { const x = 2 + i * 4.9 - i * i * 0.08, y = 37.5 + Math.sin(i * 0.5) * 2.6 + i * 0.5; ff(`M${x - 2} ${y + 10}C${x - 2.8} ${y + 4} ${x - 2.2} ${y + 1} ${x - 1.8} ${y}L${x + 1.8} ${y + (i % 3) * 0.7}C${x + 2.6} ${y + 4} ${x + 2.2} ${y + 7} ${x + 1.8} ${y + 10}Z`, BONE, i < 5 ? 4 : 3, [], 1.4, 0.8); }
  // cranium, brow, cheekbone and upper jaw in one outline
  const C = 'M-38 -18C-42 -46 -20 -67 8 -66C32 -65 45 -48 43 -27C46 -23 47 -18 45 -13C42 -8 40 -3 41 3C44 8 43 14 38 18C34 21 33 25 33 32L31 36L0 34L-6 24C-12 21 -18 17 -23 12L-30 13C-34 8 -34 0 -34 -5C-37 -9 -38 -13 -38 -18Z';
  ff(C, BONE, 4, [
    ['M-38 -20C-28 -26 -20 -20 -20 -10C-21 0 -26 6 -30 14H-44V-22Z', BONE[2]], ['M-34 -14C-28 -18 -24 -14 -24 -8C-25 -2 -28 4 -31 8Z', BONE[1]], // the temple
    ['M-22 12C-10 14 -2 20 4 30L2 38H-26Z', BONE[2]], ['M36 -60C44 -46 40 -34 36 -26L48 -20V-64Z', BONE[3]],
    ['M-12 17C-4 20 4 24 6 33', BONE[1], 1.4], ['M4 26C10 30 22 30 31 27', BONE[2], 1.6],
    ['M-28 -36C-24 -52 -8 -60 8 -60', '#fffdf2', 2.6], ['M-12 -34C-4 -40 6 -40 14 -34', BONE[3], 2], ['M24 -36C30 -40 36 -38 40 -34', BONE[3], 1.6],
    ['M12 -65L9 -56L13 -50L8 -43L11 -36M9 -56L3 -53M13 -50L18 -47', BONE[0], 1.2], ['M-34 -34C-26 -38 -18 -48 -12 -62', BONE[2], 1.2], ['M-24 -44l5 6l-2 6', BONE[1], 1.1], ['M36 4L38 12M-14 14l6 1', BONE[1], 1.1]], 5, 1.4);
  // cheekbone catching the light
  fill('M-33 3C-22 5 -14 10 -5 11C4 12 10 13 12 17C10 22 3 23 -4 20C-12 17 -20 13 -31 12Z', BONE[5]); fill('M-31 9C-20 10 -10 15 0 18C6 19 9 18 12 17C10 22 3 23 -4 20C-12 17 -20 13 -31 12Z', BONE[2]); line('M-31 12.500C-20 13.500 -12 17.500 -4 20.500C0 22 4 22 7 21', BONE[0], 1.3); line('M-23 5.500C-16 7 -10 11 -3 12', '#fffdf2', 1.2);
  // sockets
  fill('M-20 -12C-16 -22 0 -21 12 -11C13 -3 9 7 0 9C-10 10 -20 2 -20 -12Z', BONE[1]); fill('M-18 -12C-14 -19 0 -18 10.500 -9.500C11 -3 7 5 0 7C-9 8 -18 1 -18 -12Z', '#0a040c');
  fill('M25 -10C31 -19 41 -20 43 -14C43 -5 40 4 34 6C28 6 24 -1 25 -10Z', BONE[1]); fill('M27 -9C32 -16 40 -17 41.500 -12C41 -5 39 2 34 4C29 4 26 -2 27 -9Z', '#0a040c');
  // nose
  fill('M18 -3C22 1 27 10 27 17C24 20 21 18 20 16C18 19 14 20 12 17C12 10 15 2 18 -3Z', BONE[1]); fill('M18.500 1C22 5 25 11 25 16C23 18 21 16 20.500 13L19 13C18 17 15 18 13.500 16C14 10 16 5 18.500 1Z', '#10060d'); line('M17 -14C16 -8 16 -4 18 -2', BONE[6], 1.8);
  // upper teeth, long in the root
  for (let i = 0; i < 8; i++) { const x = 0 + i * 4.7 - i * i * 0.05, y = 27 + Math.sin(i * 0.45) * 1.6, h = [8, 9, 9.5, 11.5, 9.5, 10, 11, 8][i]; ff(`M${x - 1.6} ${y - 3}C${x - 2.8} ${y + 3} ${x - 2.4} ${y + h * 0.8} ${x - 1.6} ${y + h}L${x + 1.6} ${y + h - (i % 2)}C${x + 2.4} ${y + h * 0.8} ${x + 2.8} ${y + 3} ${x + 1.6} ${y - 3}Z`, BONE, i < 6 ? 5 : 4, [], 1.4, 0.8); line(`M${x} ${y - 7}V${y - 3}`, BONE[2], 0.9); }
  // brows, hard and angry
  ff('M-31 -12C-22 -29 2 -28 15 -13L13 -8C2 -17 -10 -20 -20 -14C-24 -12 -28 -11 -31 -12Z', BONE, 5, [['M-26 -14C-14 -21 2 -18 14 -8V-4H-28Z', BONE[3]], ['M-22 -21C-12 -26 2 -23 11 -15', '#fffdf2', 1.5]], 2.4, 1.1);
  ff('M22 -13C28 -23 40 -26 46 -20C47 -16 45 -13 42 -14C36 -17 30 -14 25 -7Z', BONE, 4, [['M27 -15C32 -21 39 -22 43 -19', BONE[6], 1.2]], 2.4, 1.1);
  // the shadow of the hood lies over crown and temple
  g.save(); g.clip(new Path2D(C)); let d = g.createLinearGradient(-4, -68, 8, -24); d.addColorStop(0, '#1a0a34e8'); d.addColorStop(0.55, '#24104a80'); d.addColorStop(1, '#24104a00'); g.fillStyle = d; g.fillRect(-60, -80, 120, 80); d = g.createLinearGradient(-42, 0, -16, 0); d.addColorStop(0, '#1a0a34c0'); d.addColorStop(1, '#1a0a3400'); g.fillStyle = d; g.fillRect(-60, -80, 60, 130); g.restore();
  // the eyes burn: small hot cores deep in the dark, fire licking up over the brow
  const f = Math.sin(t * 6) * 2;
  for (const [x, y, k, r] of [[-3, -5, 1, 0.3], [34.5, -6, 0.7, -0.3]]) { at(x, y, k, () => { g.globalAlpha = 0.55; fill('M-13 -2C-8 -9 6 -9 12 1C6 9 -8 9 -13 -2Z', E[1]); g.globalAlpha = 1; fill('M-10 -1C-5 -6 4 -5 9 1C4 5 -5 5 -10 -1Z', E[3]); fill('M-6 -0.500C-3 -3.500 3 -3 6 1C2 3.500 -3 3 -6 -0.500Z', E[5]); dot(0.5, 0.2, 2.2, '#fafff6'); }, r); glow(x, y, 21 * k, GR, 0.6); }
  g.globalAlpha = 0.6; fill(`M-14 -9C-20 -14 -24 -18 -27 -24C-29 -30 ${-34 + f} -34 ${-42 + f} -38C${-34 + f} -40 -24 -34 -20 -27C-17 -22 -13 -18 -6 -12Z`, E[3]); fill(`M-13 -9C-18 -14 -21 -18 -23 -23C-25 -28 ${-28 + f} -31 ${-33 + f} -34C-26 -33 -21 -28 -18 -23C-15 -18 -12 -15 -8 -11Z`, E[5]); g.globalAlpha = 1;
}
function hood() { // the inside first, then lich(), then the cloth in front of him
  ff('M4 152C-40 120 -66 20 -58 -40C-46 -70 -40 -80 -20 -88C10 -102 46 -92 58 -54C66 -14 60 90 4 152Z', ramp('#030206', '#0d0716', '#2a1840'), 2, [['M50 -66C56 -20 54 30 42 80', '#241238', 7], ['M-34 -70C-10 -86 20 -84 40 -66', '#1c0e2e', 5]], 6, 0);
}
const cowl = (...a) => wear('helm', () => cowlOwn(...a)); function cowlOwn() {
  const O = 'M-10 150C-84 128 -108 30 -92 -30C-86 -58 -80 -72 -96 -86C-108 -96 -128 -98 -142 -92C-126 -118 -94 -130 -62 -126C-30 -132 6 -134 34 -118C62 -102 74 -66 72 -26C76 30 70 112 12 152L4 138C46 100 58 30 55 -28C53 -62 36 -84 10 -86C-20 -86 -42 -62 -47 -24C-52 40 -36 110 4 138Z';
  ff(O, V, 3, [
    ['M-142 -92C-116 -106 -88 -98 -72 -76C-62 -58 -78 -40 -76 -14C-74 50 -56 110 -10 152H-110V-90Z', V[2]], ['M-96 -30C-84 -4 -84 50 -58 92L-60 110H-110V-30Z', V[1]],
    ['M-60 -112C-78 -70 -70 -10 -64 40C-60 66 -52 88 -44 104C-52 60 -58 20 -58 -20C-58 -56 -48 -84 -28 -104Z', V[1]], ['M-126 -108C-100 -118 -80 -108 -66 -92', V[0], 2], ['M-90 -122C-76 -112 -68 -100 -62 -84M-90 -60C-84 -20 -84 20 -72 70M-20 -128C-40 -112 -52 -90 -58 -60', V[0], 1.8],
    ['M-52 -120C-34 -126 -8 -126 14 -120M-84 -40C-90 0 -84 40 -70 76M-108 -112C-94 -118 -82 -118 -72 -114', V[5], 2.4], ['M-30 -112C-46 -98 -56 -76 -58 -50', V[4], 2]], 11, 1.5);
  // embroidered edge
  const T = 'M2 142C-42 108 -60 34 -54 -26C-48 -70 -22 -96 12 -95C44 -93 62 -64 63 -28C66 34 52 104 6 142'; line(T, INK, 17); line(T, GOLD[2], 14.500); line(T, K[1], 9); g.save(); g.translate(-2.6, -2.4); line(T, GOLD[5], 1.5); g.restore();
  g.save(); g.setLineDash([1, 11]); line(T, GOLD[5], 5); g.setLineDash([5, 7]); g.lineDashOffset = 8; line(T, GOLD[4], 1.3); g.restore();
  plate('M4 -114L18 -102L16 -82L6 -68L-5 -82L-8 -102Z', GOLD, 3, GOLD, [], 4, 2); gem(5, -93, 7, 13, E, GR);
}
// The horned beast skull on the staff. Origin where it sits on the shaft.
function beast(t) {
  tusk([[24, -64], [60, -62], [66, -100], [48, -128]], (u) => 10 * (1 - u * 0.94), deep(BONE, 0.3), { rings: 1 });
  const cast = pose.hit > 0 ? Math.min(pose.hit, 2 - pose.hit) : 0; flame(-12, -66, 0.6, t + 1, -0.35); flame(14, -66, 0.6, t + 2, 0.35); flame(0, -66, 0.95 + cast * 0.4, t); glow(0, -104, 54, GR, 0.5);
  tusk([[-22, -62], [-66, -64], [-76, -108], [-46, -138]], (u) => 12 * (1 - u * 0.94), BONE, { rings: 1, k: 4 });
  tusk([[-26, -50], [-44, -48], [-52, -38], [-54, -24]], (u) => 6 * (1 - u * 0.9), BONE); tusk([[30, -50], [44, -48], [48, -38], [48, -26]], (u) => 5 * (1 - u * 0.9), deep(BONE, 0.25));
  ff('M-29 -62C-20 -78 22 -80 33 -64C39 -55 37 -46 31 -40C26 -30 23 -18 22 -4C20 8 12 13 5 11C-4 13 -11 8 -13 -3C-15 -17 -20 -29 -31 -38C-38 -44 -36 -55 -29 -62Z', BONE, 4, [
    ['M14 -76C18 -50 16 -20 12 14H40V-76Z', BONE[3]], ['M-34 -36C-20 -30 -10 -14 -6 12H-34Z', BONE[2]], ['M-20 -68C-8 -74 8 -74 16 -70M-4 -52C-6 -34 -4 -18 -2 -6', '#fffdf2', 2.2], ['M6 -76L4 -64L9 -56L5 -46L8 -34M4 -64L-3 -60M9 -56L15 -53', BONE[0], 1.3], ['M12 -38C14 -24 14 -14 12 -4', BONE[2], 1.6]], 6, 1.4);
  fill('M-27 -50C-20 -58 -8 -52 -4 -42C-8 -34 -22 -34 -27 -50Z', '#0a040c'); fill('M31 -52C24 -58 15 -52 13 -43C17 -36 28 -37 31 -52Z', '#0a040c'); fill('M-24 -50C-17 -54 -9 -50 -6 -42C-11 -37 -21 -38 -24 -50Z', E[1]); fill('M29 -51C23 -54 17 -49 15 -43C19 -38 27 -40 29 -51Z', E[1]); fill('M-20 -46C-15 -48 -10 -46 -8 -42C-12 -40 -18 -41 -20 -46Z', E[3]); fill('M25 -47C22 -49 19 -46 17 -43C20 -41 24 -42 25 -47Z', E[3]); fill('M-16 -45C-13 -46 -11 -45 -10 -43C-12 -42 -15 -42 -16 -45Z', '#eafff0'); dot(21, -45, 1.4, '#eafff0'); line('M-11 -34C-7 -22 -5 -10 -5 -2M19 -34C16 -24 15 -14 15 -4M-22 -34L-16 -30M-27 -60C-20 -66 -10 -66 -4 -62', BONE[1], 1.3); line('M-8 -30C-5 -20 -3 -14 -3 -8', BONE[6], 1.2); line('M-27 -58l5 5M1 -24l4 4l-2 7', BONE[0], 1.1); glow(-14, -45, 15, GR, 0.55); glow(22, -46, 12, GR, 0.5);
  ff('M-33 -56C-22 -64 -8 -60 0 -46L-3 -42C-10 -52 -20 -54 -28 -48Z', BONE, 5, [], 2.4, 1); ff('M36 -58C26 -65 14 -60 9 -47L13 -43C18 -51 24 -54 31 -50Z', BONE, 4, [], 2.4, 1);
  fill('M-5 -9C-1 -8 1 -2 0 5C-5 4 -7 -3 -5 -9ZM13 -9C9 -8 7 -2 8 5C13 4 15 -3 13 -9Z', '#10060d'); for (let i = 0; i < 6; i++) ff(`M${-9 + i * 5} 7L${-8 + i * 5} ${15 + (i % 2) * 2}L${-5 + i * 5} 8Z`, BONE, 5, [], 1, 0.7);
  gem(5, -66, 4.5, 7, V, '#a060ff');
}
const staff = (...a) => wear('weapon', () => staffOwn(...a), a); function staffOwn(t) { // the hand is at 0,0
  for (const [x, l, s] of [[-3, 62, -1], [6, 48, 1]]) { const w = Math.sin(t * 1.7 + s) * 4 - 6; ff(`M${x - 4} -112C${x - 16 + w} ${-112 + l * 0.4} ${x - 6 + w} ${-112 + l * 0.7} ${x - 18 + w * 1.5} ${-112 + l}L${x - 11 + w * 1.5} ${-114 + l}L${x - 8 + w * 1.5} ${-106 + l}C${x + 6 + w} ${-112 + l * 0.7} ${x - 2 + w} ${-112 + l * 0.4} ${x + 5} -112Z`, s < 0 ? V : RED, 3, [], 4, 1.1); } // rags tied under the skull
  ff('M-6 178C-9 150 -3 110 -7 60C-9 20 -4 -20 -7 -60C-8 -84 -5 -100 -7 -130L7 -130C8 -100 5 -80 7 -56C10 -10 5 20 7 60C9 110 5 150 7 178Z', WOOD, 3, [['M-2 190C-5 140 2 110 -2 60C-4 20 2 -20 -1 -120', WOOD[5], 1.4], ['M4 180C1 140 6 100 3 50C1 10 6 -30 3 -110', WOOD[0], 2], ['M-4 90q5 -6 8 1q-4 5 -8 -1M-3 -46q4 -5 7 1', WOOD[0], 1.4]], 4, 1.3);
  for (const y of [-98, -34, 44, 128]) { plate(`M-10 ${y - 6}H10V${y + 6}H-10Z`, GOLD, 3, GOLD, [], 4, 1.4); gem(0, y, 3, 5, E); }
  for (let i = 0; i < 9; i++) line(`M-8 ${-24 + i * 7}L8 ${-29 + i * 7}`, i % 2 ? HIDE[3] : HIDE[2], 5.5); line('M-6 -26V30', HIDE[5], 1.2);
  plate('M-9 168H9L12 178L0 205L-12 178Z', GOLD, 3, GOLD, [], 5, 1.8);
  // claws of gold that hold the skull
  plate('M-13 -112H13L10 -98H-10Z', GOLD, 3, GOLD, [], 4, 1.8); at(-3, -118, 1, () => beast(t)); for (const s of [-1, 1]) tusk([[s * 8, -106], [s * 26, -112], [s * 26, -136], [s * 12, -140]], (u) => 4.5 * (1 - u * 0.85), GOLD, { t: s < 0 ? 4 : 3 });
}
const fist = () => { // bone fingers closed on the shaft; the wrist is to the right
  for (const y of [-11, -4, 3, 10]) phal([25, y * 0.45], [12, y], 3.6); for (const y of [-11, -3.5, 4, 11]) { phal([12, y], [0, y - 1.5], 4); phal([0, y - 1.5], [-9, y + 1], 3.5); claw([-9, y + 1], [-8, y + 9], 2.6); }
  phal([22, -7], [12, -17], 3.8); phal([12, -17], [1, -19], 3.5); claw([1, -19], [-9, -16], 2.6); ff('M4 -8L8 -8.500L8 1L4 1Z', GOLD, 4, [], 1.4, 0.8); gem(6, -4, 3, 3.6, E);
};
// Upper arm, forearm guard and a great hanging sleeve. The sleeve always falls straight down.
function arm(A, B, C, S, k, sway = 0) {
  const G = k ? deep(GOLD, 0.35) : GOLD, D = k ? deep(K, 0.3) : K, a = Math.atan2(C[1] - B[1], C[0] - B[0]), Q = mid(B, C, 0.6), W = mid(B, C, 0.93), ux = Math.sin(a), uy = -Math.cos(a), s = uy > 0 ? -1 : 1, T = [Q[0] + ux * 15 * s, Q[1] + uy * 15 * s], N = [Q[0] + sway + (C[0] - B[0]) * 0.12, Math.max(Q[1], B[1]) + 74], M = [B[0] - (C[0] - B[0]) * 0.18 + sway * 0.6, Math.max(B[1], Q[1]) + 42];
  // lining of the sleeve, dark inside
  ff(`M${J([T])}C${n1(T[0] + (C[0] - B[0]) * 0.34)} ${n1(T[1] + 20)} ${n1(N[0] + (C[0] - B[0]) * 0.3)} ${n1(N[1] - 24)} ${J([N])}C${n1(N[0] - (C[0] - B[0]) * 0.3)} ${n1(N[1] - 30)} ${n1(Q[0] - (C[0] - B[0]) * 0.2)} ${n1(Q[1] + 20)} ${J([T])}Z`, ramp('#07030c', '#2a1030', '#6a2c60'), k ? 1 : 2, [], 8, 1.2);
  tusk([mid(B, C, 0.2), mid(B, C, 0.4), mid(B, C, 0.7), W], (u) => 11 - u * 4, D, { k: 4 }); at(W[0], W[1], 1, () => { plate('M-26 -9L-2 -7.500L-2 7.500L-26 9C-29 4 -29 -4 -26 -9Z', D, 3, G, [], 4, 2); gem(-13, 0, 4, 5, k ? deep(E, 0.2) : E); plate('M-4 -9H3V9H-4Z', G, 3, G, [], 3, 1.2); }, a);
  ff(`M${J([T])}C${n1(mid(A, B, 0.5)[0] + ux * 22 * s)} ${n1(mid(T, B, 0.7)[1] - 10)} ${n1(A[0] - 16)} ${n1(A[1] + 10)} ${n1(A[0] - 14)} ${n1(A[1] - 8)}L${n1(A[0] + 16)} ${n1(A[1] - 4)}C${n1(A[0] + 14)} ${n1(A[1] + 40)} ${n1(M[0] + (B[0] - C[0]) * 0.3)} ${n1(M[1] - 22)} ${J([M])}Q${n1((M[0] + N[0]) / 2)} ${n1(M[1] + 22)} ${J([N])}C${n1(N[0] - (C[0] - B[0]) * 0.24)} ${n1(N[1] - 30)} ${n1(Q[0] - (C[0] - B[0]) * 0.16)} ${n1(Q[1] + 24)} ${J([T])}Z`, S, k ? 2 : 3, [
    [`M${n1(A[0] + 6)} ${n1(A[1])}C${n1(B[0] + 14)} ${n1(B[1])} ${n1(B[0] + 6)} ${n1(B[1] + 10)} ${n1(mid(M, N, 0.4)[0])} ${n1(mid(M, N, 0.4)[1] + 12)}L${n1(M[0])} ${n1(M[1] + 20)}L${n1(A[0] + 30)} ${n1(A[1] + 30)}Z`, S[1]], [`M${J([mid(B, A, 0.1)])}Q${n1(mid(B, N, 0.4)[0])} ${n1(mid(B, N, 0.5)[1] - 4)} ${J([mid(M, N, 0.72)])}M${J([mid(B, A, 0.3)])}Q${J([mid(B, M, 0.4)])} ${J([mid(M, N, 0.3)])}M${n1(A[0] - 4)} ${n1(A[1] + 14)}Q${n1(B[0] + 4)} ${n1(B[1] - 20)} ${n1(B[0] + 4)} ${n1(B[1])}`, S[0], 2], [`M${J([mid(B, T, 0.4)])}Q${J([mid(B, N, 0.4)])} ${J([mid(M, N, 0.86)])}M${n1(A[0] - 9)} ${n1(A[1] + 8)}Q${n1(A[0] - 14)} ${n1(A[1] + 28)} ${n1(B[0] - 6)} ${n1(B[1] - 12)}`, S[5], 1.8]], 8, 1.4);
  const e = `M${J([T])}C${n1(Q[0] - (C[0] - B[0]) * 0.16)} ${n1(Q[1] + 24)} ${n1(N[0] - (C[0] - B[0]) * 0.24)} ${n1(N[1] - 30)} ${J([N])}Q${n1((M[0] + N[0]) / 2)} ${n1(M[1] + 22)} ${J([M])}`; g.save(); g.lineCap = 'butt'; line(e, INK, 9.5); line(e, G[2], 7.6); line(e, D[1], 4); g.restore(); g.save(); g.setLineDash([1, 7]); line(e, G[5], 3); g.restore(); g.save(); g.translate(-1.4, -1.2); line(e, G[5], 1); g.restore();
}
function shoulder(S, G, D, k) { // spine along the top, ribs wrapped over the arm, horns behind
  for (const [p, w] of [[[[-30, -14], [-50, -20], [-62, -40], [-54, -68]], 8], [[[-14, -24], [-26, -40], [-32, -62], [-18, -88]], 9], [[[4, -26], [2, -40], [2, -56], [14, -72]], 7]]) tusk(p, (u) => w * (1 - u * 0.95), S, { rings: 1 });
  for (let i = 2; i >= 0; i--) plate(`M${-44 + i * 5} ${-4 + i * 13}C${-20 + i * 2} ${8 + i * 13} 10 ${8 + i * 13} ${34 - i * 4} ${-6 + i * 13}L${32 - i * 5} ${14 + i * 13}L${-3 - i} ${27 + i * 12}L${-42 + i * 5} ${16 + i * 13}Z`, D, 3, G, [], 5, 2.6);
  plate('M-46 4C-48 -18 -26 -36 2 -33C24 -32 37 -14 36 2C14 14 -22 16 -46 4Z', D, 3, G, [['M-38 -4C-34 -18 -18 -27 0 -27', D[5], 2], ['M-9 -11C-18 -20 -28 -14 -25 -7C-22 -3 -17 -6 -19 -9M19 -12C24 -18 32 -13 29 -7C27 -4 23 -6 24 -9M-9 -6C-16 2 -26 3 -34 0', G[4], 1.5]], 8, 3);
  plate('M4 -25L15 -13L4 3L-7 -13Z', G, 3, G, [], 4, 1.8); gem(4, -12, 5.5, 8.5, k ? deep(E, 0.3) : E);
  const w = (z) => (u) => z * Math.sin(Math.PI * (0.1 + u * 0.88)) ** 0.7; // ribs clasped round it, tips forward
  for (const [y, l, z] of [[32, 25, 4.6], [18, 32, 5.4], [3, 38, 6]]) tusk([[-l - 6, y - 8], [-l * 0.6, y + 14], [l * 0.3, y + 13], [l - 1, y - 9]], w(z), S, { t: 4, k: 3.2 });
  for (const [x, y, r, z] of [[26, -19, 0.7, 0.8], [15, -28, 0.4, 0.95], [1, -32, 0.05, 1.1], [-14, -30, -0.25, 1.1], [-28, -23, -0.6, 1], [-39, -12, -0.95, 0.85]]) at(x, y, z, () => ff('M-8 5C-9 0 -4 -2 -3 -7L0 -12L3 -7C4 -2 9 0 8 5C3 9 -3 9 -8 5Z', S, 4, [['M-4 2Q0 5 4 2', S[1], 1.2], ['M0 -10V-2', S[6], 1]], 2.4, 1.1), r);
}
function book() { // shut with a clasp, hung from the belt by two chains
  chain([-15, -40], [-16, -24], 0, GOLD, 3.6); chain([13, -42], [15, -24], 0, GOLD, 3.6);
  ff('M-19 -22L24 -22L24 32L-19 32Z', BONE, 2, [['M22 -20V30M19 -20V30', BONE[1], 0.9], ['M-19 29H24M-19 31H24', BONE[1], 0.9]], 2, 1.2);
  plate('M-23 -26C-10 -28 8 -28 20 -26L20 28C8 30 -10 30 -23 28Z', RED, 3, GOLD, [['M-17 -26V28', RED[0], 2], ['M-13 -20C-14 0 -14 10 -13 22', RED[5], 1.2]], 6, 2);
  for (const [x, y, sx, sy] of [[-22, -25, 1, 1], [19, -25, -1, 1], [-22, 27, 1, -1], [19, 27, -1, -1]]) at(x, y, sy, () => ff('M-1 -1H12L8 5L5 8L-1 12Z', GOLD, 4, [], 2, 1), 0, sx);
  ff('M2 -13L12 1L2 15L-8 1Z', GOLD, 3, [], 3, 1.1); fill('M-5 1C-1 -5 5 -5 9 1C5 6 -1 6 -5 1Z', '#0a040c'); fill('M-3 1C0 -3 4 -3 7 1C4 4 0 4 -3 1Z', E[4]); fill('M2 -2.500L3.500 1L2 4.500L0.500 1Z', INK); glow(2, 1, 16, GR, 0.6);
  strap('M12 1H24', 4.5, HIDE, GOLD[4]); stud(23, 1, 2.6, GOLD); chain([-22, -8], [20, -14], 5, GOLD, 2.6); chain([-22, 14], [20, 18], 4, GOLD, 2.6);
}
const puff = (x, y, r, a, sy = 0.4) => at(x, y, sy, () => { const d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, '#3fe89a'); d.addColorStop(0.45, '#1fae7490'); d.addColorStop(1, '#0c6a5000'); g.globalAlpha = a; g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.globalAlpha = 1; }, 0, 1);
const wisp = (x, y, h, a, i, t) => { const q = Math.sin(t * 1.3 + i * 1.9) * 7; g.globalAlpha = a; tusk([[x, y], [x + 16, y - h * 0.3], [x - 20 + q, y - h * 0.6], [x + 4 + q, y - h]], (u) => 6 * Math.sin(Math.PI * Math.min(1, u + 0.12)) ** 1.5 + 0.2, E, { t: 4, k: 0, w: 0, hi: 1 }); g.globalAlpha = 1; };

function draw(t) {
  const b = Math.sin(t * 1.8) * 2, sw = pose.near * 40, cast = Math.max(0, pose.hit > 1 ? 2 - pose.hit : pose.hit), DV = deep(V, 0.42), DB = deep(BONE, 0.36), DG = deep(GOLD, 0.38), DK = deep(K, 0.3);
  const joint = (S, u, f, l, m) => { const B = [S[0] + Math.cos(u) * l, S[1] + Math.sin(u) * l]; return [B, [B[0] + Math.cos(f) * m, B[1] + Math.sin(f) * m]]; };
  g.transform(1, 0, -0.055, 1, 0, 0); // leaning into it
  puff(-60, -6, 120, 0.75, 0.27); puff(60, -4, 110, 0.65, 0.27); wisp(-150, -2, 60, 0.5, 1, t); wisp(112, -4, 52, 0.5, 2, t);
  // cape, blown back
  const c = sw + b * 2, hem = torn([-214 + c, -44], [76, -12], 20, 20, 9).map(([x, y], i) => [x, y + 14 * Math.sin(i / 20 * Math.PI)]); drape([-54, -236], [44, -238], hem, K, 3, { bow: 12, k: 12, sag: 1 }); g.save(); g.lineCap = 'butt'; const ce = `M-54 -230C${n1(-66 + c * 0.15)} -160 ${n1(-138 + c * 0.6)} -92 ${n1(hem[0][0] + 5)} ${n1(hem[0][1] - 1)}`; line(ce, INK, 8); line(ce, GOLD[2], 6.4); line(ce, V[2], 3.2); line(ce, GOLD[4], 0.9); g.restore();
  // the far arm lifts the soul
  { const S = [44, -228], [B, C] = joint(S, 0.82 + strike(-0.25, -1), -0.52 + strike(-0.55, -0.75), 54, 52);
    arm(S, B, C, DV, 1, -b); const x = C[0] + 13, y = C[1] - 31 + b * 0.8, k = 1 + cast * 0.25;
    phal([C[0] + 1, C[1]], [C[0] + 9, C[1] - 5], 6, DB); for (const [p, q, r, s] of [[[7, -6], [0, -16], [-4, -28], [2, -38]], [[13, -8], [30, -14], [37, -26], [32, -38]]]) { const f = (v) => [C[0] + v[0], C[1] + v[1]]; phal(f(p), f(q), 3.4, DB); phal(f(q), f(r), 3, DB); claw(f(r), f(s), 2.4, DB); }
    at(x, y, k, () => { glow(0, 0, 52, GR, 0.6); ff(ball(0, 0, 18), E, 3, [], 7, 0); for (let i = 0; i < 3; i++) at(0, 0, 1, () => { line('M-16 4C-12 -10 4 -14 9 -5C12 3 2 8 -3 3', E[5], 2.6); line('M-13 8C-8 14 6 14 12 6', E[1], 2.2); }, t * 1.4 + i * 2.1); dot(0, 0, 6, '#f4fff2'); fill(ball(-7, -9, 4.5, 2.6), '#ffffff'); line(ball(0, 0, 18), E[5], 1);
      for (let i = 0; i < 3; i++) at(0, 0, 1, () => { fill('M20 0C24 -12 16 -24 2 -27C12 -20 17 -12 16 -2Z', E[4]); dot(1, -28, 1.8, E[6]); }, i * 2.09 - t * 1.6); });
    for (const [p, q, r, s] of [[[10, -4], [18, -9], [21, -18], [17, -26]], [[6, -3], [6, -12], [5, -19], [9, -26]]]) { const f = (v) => [C[0] + v[0], C[1] + v[1]]; phal(f(p), f(q), 3.8, deep(BONE, 0.2)); phal(f(q), f(r), 3.3, deep(BONE, 0.2)); claw(f(r), f(s), 2.6, deep(BONE, 0.2)); }
    if (cast) { glow(x, y, 80 * cast, GR, 0.6); } }
  at(54, -238, 0.72, () => shoulder(DB, DG, DK, 1), 0.12, -0.72);
  // feet
  for (const [x, l, S, R] of [[52 - pose.far * 55, pose.fl, DK, DG], [-22 - pose.near * 55, pose.nl, K, GOLD]]) at(x, -l, 0.9, () => { plate('M-18 -30C-6 -36 10 -34 16 -28C18 -16 32 -14 46 -6L62 -4L50 3H-18Z', S, 3, R, [['M12 -28C10 -14 14 -4 20 4M28 -14C24 -8 26 0 30 4', S[0], 2]], 6, 2.4); });
  // robe: torn black underneath, then violet, open down the front
  drape([-32, -160], [36, -160], torn([-104 + sw * 1.4, -6], [94 + sw, -10], 18, 17, 4), K, 3, { sag: 1, k: 10 });
  drape([12, -166], [38, -166], [[22, -30], [36, -22], [50, -28], [64, -22], [78 - sw * 0.4, -30]], V, 2, { trim: GOLD, h: 5, k: 8 });
  drape([-34, -166], [12, -166], [[-112 + sw * 1.5, -38], [-94 + sw * 1.4, -24], [-76 + sw * 1.2, -33], [-57 + sw, -20], [-38 + sw * 0.8, -30], [-20 + sw * 0.6, -18], [-3 + sw * 0.4, -27]], V, 3, { trim: GOLD, h: 6, bow: -4, k: 9 });
  // tabard
  drape([2, -164], [28, -164], [[-4, -40], [6, -32], [16, -22], [26, -32], [36, -42]], K, 3, { trim: GOLD, h: 4, sag: 0, k: 6 }); line('M3 -160C1 -120 -2 -80 -3 -46M27 -160C30 -120 34 -80 35 -48', GOLD[3], 2.6); line('M2.500 -160C0.500 -120 -2.500 -80 -3.500 -46M26.500 -160C29.500 -120 33.500 -80 34.500 -48', GOLD[5], 0.9);
  at(16, -92, 0.3, () => { fill('M-38 -18C-42 -46 -20 -62 2 -62C28 -62 44 -44 40 -16L30 6L28 30L-26 30L-28 6Z', GOLD[4]); fill('M-26 -16L-4 -8L-10 8L-26 4ZM28 -16L8 -8L12 8L28 4ZM2 8L8 20H-4Z', K[1]); line('M-12 20V32M0 22V32M12 20V32', K[1], 4); line('M-50 -30C-70 0 -50 50 0 70C52 50 70 0 50 -30M-20 60L-40 90M22 60L42 90M0 70V110', GOLD[4], 6); }); line('M8 -124L15 -132L22 -124L15 -116ZM15 -146V-134M15 -114V-108', GOLD[4], 1.6);
  for (const [x, w, s, S, G] of [[34, 24, 5, DK, DG], [-42, 32, -6, K, GOLD]]) for (let i = 2; i >= 0; i--) plate(`M${x + s * i} ${-162 + i * 17}H${x + w + s * i}L${x + w + 2 + s * i * 1.3} ${-138 + i * 17}L${x + w / 2 + s * i * 1.2} ${-126 + i * 17}L${x - 2 + s * i * 1.3} ${-138 + i * 17}Z`, S, 3, G, [], 5, 2.2);
  // body
  ff('M-54 -238C-34 -252 40 -254 56 -238C58 -214 46 -188 40 -160L-34 -160C-42 -186 -56 -212 -54 -238Z', V, 2, [['M-46 -232C-40 -204 -34 -184 -28 -160M-30 -190C-18 -176 -8 -168 0 -162M44 -200C38 -184 34 -172 32 -160', V[0], 2.4], ['M-42 -220C-38 -200 -32 -184 -28 -170', V[5], 1.8]], 9, 1.4);
  plate('M-40 -244C-20 -232 0 -230 14 -232C28 -232 42 -236 50 -244C52 -218 44 -196 34 -178L16 -166L-20 -176C-32 -196 -42 -218 -40 -244Z', K, 2, GOLD, [], 8, 2.6);
  glow(14, -196, 34, GR, 0.4); at(14, -202, 0.32, () => flame(0, 18, 1, t)); // the soul behind the ribs
  for (let i = 0; i < 5; i++) { const y = -231 + i * 11.5, l = [46, 47, 43, 36, 27][i], r = [27, 28, 26, 22, 16][i], w = (z) => (u) => z * (0.75 + 0.35 * Math.sin(u * 2.6)) * (u > 0.8 ? 1 - (u - 0.8) * 4 : 1);
    tusk([[19, y + 2], [19 + r * 0.6, y - 7], [19 + r * 1.1, y - 1], [18 + r, y + 14]], w(3.3), BONE, { t: 3, k: 2.6 }); tusk([[12, y + 2], [12 - l * 0.5, y - 9], [11 - l * 1.08, y - 3], [12 - l, y + 17]], w(4), BONE, { t: 4, k: 3 }); }
  for (let i = 0; i < 5; i++) at(15.5, -230 + i * 11.8, 1, () => ff('M-6 -5C-3 -7 3 -7 6 -5L5 0L7 4C3 7 -3 7 -7 4L-5 0Z', BONE, 4, [['M-4 3Q0 5 4 3', BONE[1], 1]], 2.4, 1.1));
  // belt
  ff('M-35 -172C-14 -160 20 -160 41 -172L40 -153C20 -143 -14 -143 -35 -153Z', HIDE, 3, [['M-36 -168C-14 -156 20 -156 42 -168M-36 -157C-14 -147 20 -147 42 -157', GOLD[4], 1.6]], 5, 1.3); for (const x of [-27, -16, 34]) stud(x, -160 + Math.abs(x) * -0.06 + 2, 2.6, GOLD);
  plate('M16 -180L32 -170L34 -156L16 -138L-2 -156L0 -170Z', GOLD, 3, GOLD, [], 6, 2.2); at(16, -159, 0.27, () => { ff('M-34 -10C-38 -44 -16 -58 2 -58C26 -58 40 -40 36 -10L26 8L24 34L-20 34L-24 8Z', BONE, 5, [], 8, 4); fill('M-26 -14L-3 -6L-8 10L-24 6ZM30 -14L9 -6L13 10L28 6ZM3 8L9 22H-3Z', '#0a040c'); line('M-8 22V34M3 24V34M13 22V34', BONE[0], 4); }); glow(16, -160, 13, GR, 0.4);
  at(-30 + sw * 0.15, -116, 0.86, () => book(), 0.1 + b * 0.008);
  // mantle under the hood
  ff('M-58 -230C-46 -250 -20 -262 14 -260C40 -260 56 -248 60 -232C50 -222 38 -219 28 -222L16 -208L2 -220C-20 -216 -42 -216 -58 -230Z', V, 3, [['M-30 -254C-34 -238 -32 -226 -26 -216M-10 -256C-12 -240 -8 -228 2 -218M36 -256C38 -240 36 -230 30 -220', V[0], 2.4], ['M-38 -248C-44 -240 -44 -232 -42 -224M-18 -252C-22 -240 -20 -230 -16 -222', V[5], 1.6]], 7, 1.4); const m = 'M-57 -231C-42 -219 -20 -219 2 -222L16 -211L28 -224C38 -221 50 -224 59 -233'; g.save(); g.lineCap = 'butt'; line(m, INK, 7); line(m, GOLD[2], 5.4); line(m, K[1], 2.6); g.restore(); g.save(); g.setLineDash([1, 5]); line(m, GOLD[5], 2); g.restore(); 
  // head
  at(15, -277, 0.44, () => { hood(); at(1, 3, 1.08, () => { for (let i = 3; i >= 0; i--) at(2 + i, 62 + i * 15, 1, () => ff('M-13 -6C-6 -9 6 -9 13 -6L11 0L22 5L12 8C6 11 -6 11 -12 8L-24 6L-11 0Z', BONE, 2 - (i > 1), [['M-10 5Q0 9 10 5', BONE[0], 1.4]], 3, 1.1)); lich(t); }); cowl(); }, 0.05 + cast * 0.05, 0.48); plate('M16 -229L28 -216L24 -204L16 -194L8 -204L4 -216Z', GOLD, 3, GOLD, [], 4, 1.8); gem(16, -212, 6, 10, E); glow(16, -212, 22, GR, 0.4);
  // near arm and staff
  { const S = [-50, -226], [B, C] = joint(S, 2.16 + strike(0.4, -1), 3.62 + strike(0.4, 2.35), 56, 50), r = -0.07 + strike(-0.3, 1.42);
    at(C[0], C[1], 1, () => staff(t), r); arm(S, B, C, V, 0, b + sw * 0.4); at(C[0], C[1], 0.8, fist, r); if (cast) { const h = [C[0] + Math.sin(r) * 165, C[1] - Math.cos(r) * 165]; glow(h[0] + 62, h[1] + 12, 70 * cast, GR, 0.35); } }
  at(-56, -238, 0.94, () => shoulder(BONE, GOLD, K), -0.08 + strike(0.1, 0.12));
  // soul mist over the hem, sparks rising
  puff(-70, 4, 74, 0.5, 0.22); puff(4, 7, 80, 0.42, 0.2); puff(80, 4, 62, 0.45, 0.22); for (const [x, h, i] of [[-96, 46, 3], [-48, 30, 4], [30, 34, 5], [76, 48, 6]]) wisp(x, 4, h, 0.6, i, t);
  for (let i = 0; i < 12; i++) { const u = (t * 0.25 + i * 0.37) % 1; g.globalAlpha = 1 - u; dot(-95 + (i * 47) % 200 + Math.sin(t + i) * 6, -6 - u * 80, 1.1 + (i % 3) * 0.6, E[5]); g.globalAlpha = 1; }
}
export const hero = { size: [660, 530], air: ['#d8c8ff', '#0c0530', '#b6ffd8'], draw };
export const dye = { L: [V], D: [K, RED], T: [GOLD], H: [BONE], G: [E] }; // what shop items may recolour: main, dark, trim, light, glow
