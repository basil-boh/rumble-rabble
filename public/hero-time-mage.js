// The Time Mage: a keeper of hours with a turning clock for a halo and star sand on his staff.
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, chain, thorn, stud, gem, upper, fore, thigh, calf, grip, boot, pose, turn, done, strike, step, g, wear } from './mobkit.js';
const BLUE = ramp('#0a1140', '#2b4cb4', '#8db8ff'), NAVY = ramp('#060922', '#1b2768', '#5d7cd0'), IVORY = ramp('#54442f', '#d6c7a0', '#fff8e2'), WHITE = ramp('#39426a', '#b4bbd2', '#f4f4fa'), GOLD = ramp('#4a2606', '#c98c24', '#ffe28a');
const SKIN = ramp('#1a0a08', '#663522', '#b87850'), HAIR = ramp('#4a5070', '#b3b9cc', '#f6f7fc'), SAND = ramp('#9a4a08', '#ffc13a', '#fff3b0'), GLASS = ramp('#12275e', '#5d9be0', '#dff4ff'), LAPIS = ramp('#0a1a6a', '#3f7bff', '#d0ecff'), LIGHT = '#bfeaff';
const TAU = Math.PI * 2, mid = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
const inside = (d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); line(d, '#070817', 1.2); };
const hole = (r) => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`, oval = (x, y, a, b, r = 0) => { const c = Math.cos(r) * a, s = Math.sin(r) * a, z = r * 180 / Math.PI; return `M${x - c} ${y - s}A${a} ${b} ${z} 1 1 ${x + c} ${y + s}A${a} ${b} ${z} 1 1 ${x - c} ${y - s}Z`; };
const star = (x, y, r, q = 0.2, n = 4, z = 0) => { let d = ''; for (let i = 0; i < n * 2; i++) { const [u, v] = pol(i % 2 ? r * q : r, z + i * Math.PI / n - Math.PI / 2); d += `${i ? 'L' : 'M'}${x + u} ${y + v}`; } return d + 'Z'; };
const spokes = (a, b, n, z = 0) => { let d = ''; for (let i = 0; i < n; i++) { const w = z + i * TAU / n; d += `M${pol(a, w)}L${pol(b, w)}`; } return d; };
const cog = (r, n, h, inner) => { let d = ''; for (let i = 0; i < n; i++) for (const [u, q] of [[0, r], [0.28, r + h], [0.6, r + h], [0.86, r]]) d += `${d ? 'L' : 'M'}${pol(q, (i + u) * TAU / n)}`; return d + 'Z' + hole(inner); };
const wheel = (x, y, r, n, a, S) => at(x, y, 1, () => { ff(cog(r * 0.84, n, r * 0.18, r * 0.6), S, 3, [], 2.4, 1); line(spokes(r * 0.12, r * 0.66, 5), '#120a08', r * 0.2); line(spokes(r * 0.12, r * 0.66, 5), S[4], r * 0.11); stud(0, 0, r * 0.18, S); }, a);
// Roman numerals, drawn as strokes, reading from outside the dial.
const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], WIDE = { I: 3.6, V: 7, X: 7 };
const numeral = (s, h, c, w = 1.5) => { const k = h / 11; let x = -[...s].reduce((a, q) => a + WIDE[q], 0) * k / 2, B = '', T = ''; for (const q of s) { const l = WIDE[q] * k, a = x + 0.7 * k, b = x + l - 0.7 * k, m = x + l / 2, y = h / 2; if (q === 'I') B += `M${m} ${-y}V${y}`; if (q === 'V') { B += `M${a} ${-y}L${m} ${y}`; T += `M${b} ${-y}L${m} ${y}`; } if (q === 'X') { B += `M${a} ${-y}L${b} ${y}`; T += `M${b} ${-y}L${a} ${y}`; } x += l; } const W = [...s].reduce((a, q) => a + WIDE[q], 0) * k / 2; line(B, c, w); line(T, c, w * 0.6); line(`M${-W} ${-h / 2}H${W}M${-W} ${h / 2}H${W}`, c, w * 0.42); };
// Gold thread: an astrolabe, and a constellation.
const astro = (x, y, r, a = 0, c = GOLD[4]) => at(x, y, 1, () => { line(oval(0, 0, r, r) + oval(0, 0, r * 0.86, r * 0.86), c, r * 0.05 + 0.35); line(spokes(r * 0.86, r, 24), c, 0.6); line(oval(0, -r * 0.2, r * 0.62, r * 0.62) + oval(0, 0, r * 0.84, r * 0.3, 0.6) + oval(0, 0, r * 0.84, r * 0.3, -0.6), c, r * 0.03 + 0.35); fill(star(0, 0, r * 0.5, 0.2, 8), c); dot(0, 0, r * 0.12, BLUE[1]); for (let i = 0; i < 4; i++) fill(star(...pol(r * 1.2, i * TAU / 4 + 0.785), r * 0.16), c); }, a);
const stars = (P, c = GOLD[5]) => { line('M' + P.map((p) => p.slice(0, 2)).join('L'), mix(c, NAVY[2], 0.45), 0.6); for (const [x, y, r = 2.6] of P) fill(star(x, y, r, 0.26), c); };
// A length of heavy cloth: top left, top right, bottom right, bottom left; n folds.
function drape(tl, tr, br, bl, S, t, n, o = {}) {
  const cl = o.cl ?? 0, cr = o.cr ?? 0, sag = o.sag ?? 5, W = br[0] - bl[0], hem = []; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = mid(bl, br, u); hem.push([x + (i % n ? Math.sin(i * 2.7 + (o.seed ?? 0)) * W * 0.03 : 0), y + sag * 4 * u * (1 - u) + (i % 2 ? 3 : 0)]); }
  const run = (dy) => { let d = `M${hem[0][0]} ${hem[0][1] - dy}`; for (let i = 1; i <= n; i++) { const [a, b] = [hem[i - 1], hem[i]]; d += `Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + (i % 2 ? 6 : -3) - dy} ${b[0]} ${b[1] - dy}`; } return d; };
  const L = mid(tl, bl, 0.5), R = mid(tr, br, 0.5), d = `${run(0)}Q${R[0] + cr} ${R[1]} ${tr[0]} ${tr[1]}L${tl[0]} ${tl[1]}Q${L[0] + cl} ${L[1]} ${hem[0][0]} ${hem[0][1]}Z`;
  ff(d, S, t, [], o.k ?? 9, 0); g.save(); g.clip(new Path2D(d));
  for (let i = 1; i < n; i++) { const [hx, hy] = hem[i], [x, y] = mid(tl, tr, i / n), w = W / n * 0.42, b = cl + (cr - cl) * i / n, mx = (x + hx) / 2 + b, my = (y + hy) / 2, s = i % 2 ? 0.02 : 0.16, x0 = x + (hx - x) * s, y0 = y + (hy - y) * s;
    if (i % 2) { fill(`M${x0} ${y0}Q${mx - w * 0.2} ${my} ${hx - w * 0.5} ${hy + 9}L${hx + w} ${hy + 9}Q${mx + w * 0.7} ${my} ${x0} ${y0}Z`, S[Math.max(0, t - 1)]); fill(`M${x0} ${y0 + 6}Q${mx} ${my} ${hx - w * 0.1} ${hy + 9}L${hx + w * 0.45} ${hy + 9}Q${mx + w * 0.35} ${my} ${x0} ${y0 + 6}Z`, S[Math.max(0, t - 2)]); }
    else { fill(`M${x0} ${y0}Q${mx - w * 0.5} ${my} ${hx - w * 0.5} ${hy + 9}L${hx + w * 0.25} ${hy + 9}Q${mx} ${my} ${x0} ${y0}Z`, S[Math.min(6, t + 1)]); line(`M${x0 + 1} ${y0 + 10}Q${mx - w * 0.3} ${my} ${hx - w * 0.2} ${hy}`, S[Math.min(6, t + 2)], 1.1); } }
  if (o.deco) o.deco();
  if (o.trim !== 0) { const q = o.trim ?? 1, G = o.gold ?? GOLD; line(run(5 * q), G[0], 11 * q); line(run(5 * q), G[3], 8 * q); line(run(8 * q), G[5], 1.1); line(run(1.6 * q), G[2], 1.4); g.save(); g.setLineDash([0.1, 5]); line(run(5 * q), G[0], 2.6 * q); g.restore(); line(run(15 * q), G[4], 1); }
  if (o.edge) { const e = (p, q, b, G) => { const m = mid(p, q, 0.5), z = `M${p}Q${m[0] + b} ${m[1]} ${q}`; line(z, G[0], 8); line(z, G[3], 5.4); line(z, G[5], 1.2); }; if (o.edge & 1) e(tl, hem[0], cl, o.gold ?? GOLD); if (o.edge & 2) e(tr, hem[n], cr, o.gold ?? GOLD); }
  g.restore(); line(d, mix(S[0], '#050409', 0.6), 1.3);
}
// An open hand reaching right, palm up, fingers fanned and lightly bent. Thumb nearest the viewer.
const palm = (x, y, k, rot, S) => at(x, y, k, () => {
  for (const [u, v, a, b, l, w] of [[17, -8, -0.95, 0.5, 13, 3.3], [21, -4, -0.6, 0.42, 15.5, 3.5], [22, 1, -0.24, 0.36, 16, 3.6], [20, 6, 0.1, 0.2, 14, 3.4]]) at(u, v, 1, () => { at(l, 0, 1, () => { ff(`M-3 ${-w * 0.86}C${l * 0.3} ${-w} ${l * 0.8} ${-w * 0.8} ${l} ${-w * 0.2}C${l} ${w * 0.7} ${l * 0.6} ${w * 0.9} -3 ${w * 0.86}Z`, S, 3, [[`M${l * 0.62} ${-w * 0.7}L${l * 0.95} ${-w * 0.35}`, S[6], 1.3]], 2.2, 0.9); }, -b); ff(`M-4 ${-w}C${l * 0.3} ${-w * 1.1} ${l * 0.8} ${-w * 1.05} ${l + 2} ${-w * 0.8}L${l + 2} ${w * 0.8}C${l * 0.7} ${w * 1.1} ${l * 0.3} ${w} -4 ${w}Z`, S, 3, [[`M${l - 1} ${-w}Q${l + 1.4} 0 ${l - 1} ${w}`, S[1], 0.9]], 2.4, 0.9); }, a);
  ff('M-10 -7C-2 -10 8 -13 18 -12C25 -8 26 4 22 10C14 14 0 12 -10 7Z', S, 3, [['M0 -4C8 -7 16 -6 21 -3M2 3C10 2 16 4 20 8', S[1], 1], ['M-6 -6C2 -9 10 -11 17 -10', S[5], 1.3]], 4, 1.1);
  at(3, 6, 1, () => { ff('M-6 -4C4 -6 12 -4 17 -1C22 -1 27 -4 29 -3C31 0 26 5 19 6C10 8 0 7 -6 4Z', S, 4, [['M16 -1Q18 2 17 6', S[2], 0.9], ['M24 -3L28 -2.4', S[6], 1.2]], 3, 1); }, 0.28);
}, rot);

// ---------- the halo: a dial of lapis and ivory with the works showing ----------
const halo = (...a) => wear('back', () => haloOwn(...a)); function haloOwn(t) {
  const a = g.createRadialGradient(0, 0, 60, 0, 0, 150); a.addColorStop(0, '#ffd05acc'); a.addColorStop(0.5, '#ffb83c55'); a.addColorStop(1, '#ffb83c00'); g.fillStyle = a; g.fillRect(-150, -150, 300, 300); // behind him, so it never washes out the face
  for (let i = 0; i < 24; i++) at(0, 0, 1, () => { const l = i % 6 === 0 ? 33 : i % 2 ? 12 : 21, w = i % 6 === 0 ? 8 : i % 2 ? 3.6 : 5.4; ff(`M${-w} -88L${-w * 0.45} ${-94 - l * 0.35}L0 ${-94 - l}L${w * 0.45} ${-94 - l * 0.35}L${w} -88Z`, GOLD, 4, [[`M0 ${-96 - l}L${w * 2} -86H0Z`, GOLD[2]]], 1.4, 1.1); if (i % 6 === 0) gem(0, -101, 3.2, 5.4, LAPIS); }, i * TAU / 24);
  at(0, 0, 1, () => ff(cog(88, 48, 5, 78), GOLD, 2, [], 3, 1.1), t * 0.12);
  ff(oval(0, 0, 87, 87) + hole(79), GOLD, 3, [], 4, 1.2); line(oval(0, 0, 84.500, 84.500), GOLD[6], 1);
  ff(oval(0, 0, 80, 80), NAVY, 2, [[oval(-14, -14, 60, 60), NAVY[3]], [oval(-20, -22, 42, 42), BLUE[2]]], 0, 1);
  for (const [a, r] of [[0.4, 48], [1.5, 40], [2.4, 50], [3.3, 45], [4.0, 50], [4.9, 47], [5.8, 50]]) fill(star(...pol(r, a), 3 + Math.sin(t * 2 + a * 5) * 0.8, 0.22), '#dfeaff');
  wheel(-38, -20, 21, 16, t * 0.5, GOLD); wheel(-20, -46, 13, 10, -t * 0.8 + 0.2, deep(GOLD, 0.2)); wheel(38, -25, 18, 14, -t * 0.55, GOLD); wheel(19, -46, 11, 9, t * 0.9, deep(GOLD, 0.2)); wheel(-42, 18, 15, 12, -t * 0.7, deep(GOLD, 0.2)); wheel(42, 14, 16, 12, t * 0.6, deep(GOLD, 0.2));
  ff(oval(0, 0, 80, 80) + hole(57), IVORY, 4, [], 0, 1); g.save(); g.clip(new Path2D(oval(0, 0, 80, 80) + hole(57))); fill('M-10 -90L90 -90V90H-60Z', IVORY[3]); fill('M60 -90L100 -90V90H-40Q50 50 60 -90Z', mix(IVORY[2], IVORY[3], 0.4)); g.restore(); // ring of hours, turning into shade
  line(oval(0, 0, 57, 57), GOLD[0], 4.6); line(oval(0, 0, 57, 57), GOLD[4], 2.6); line(oval(0, 0, 77, 77) + oval(0, 0, 73.6, 73.6), '#5a3a12', 0.7); line(spokes(73.6, 77, 60), '#3a2410', 0.8); line(spokes(73.6, 77, 12), '#3a2410', 2.2);
  for (let i = 0; i < 12; i++) at(0, 0, 1, () => at(0, -65.500, 1, () => numeral(NUM[i], 12, '#1a1c4c', 2)), i * TAU / 12);
  const hand = (a, l, w) => at(0, 0, 1, () => ff(`M${-w * 0.5} 0L${-w * 0.4} ${-l * 0.56}C${-w * 2.6} ${-l * 0.64} ${-w * 2} ${-l * 0.8} ${-w * 0.4} ${-l * 0.78}L0 ${-l}L${w * 0.4} ${-l * 0.78}C${w * 2} ${-l * 0.8} ${w * 2.6} ${-l * 0.64} ${w * 0.4} ${-l * 0.56}L${w * 0.5} 0Z`, GOLD, 5, [[`M0 0V${-l}H9V0Z`, GOLD[3]], [oval(0, -l * 0.7, w * 0.62, l * 0.05), '#241206']], 0, 1.3), a); hand(-0.86 + t * 0.02, 70, 4); hand(0.62 + t * 0.24, 80, 3.2);
}
// ---------- the hourglass on the staff ----------
function hourglass(t, hot) {
  const b = Math.sin(t * 2.2) * 0.08; glow(0, 0, 70 + hot * 34, '#ffb43a', 0.36 + b + hot * 0.3);
  const ring = (f) => at(0, 0, 1, () => { const d = f ? 'M-41 0A41 12 0 0 0 41 0' : 'M-41 0A41 12 0 0 1 41 0'; line(d, '#1a0d05', 6.4); line(d, GOLD[f ? 3 : 2], 4.2); line(d, GOLD[f ? 6 : 4], 1.1); if (f) for (const u of [0.5, 1.05, 1.57, 2.1, 2.65]) line(`M${Math.cos(u) * 41} ${Math.sin(u) * 12 - 2}v4`, GOLD[0], 1); }, -0.36);
  ring(0); for (const x of [-19, 19]) { line(`M${x} -30Q${x * 0.78} 0 ${x} 30`, '#1a0d05', 6); line(`M${x} -30Q${x * 0.78} 0 ${x} 30`, GOLD[2], 3.6); line(`M${x - 0.8} -30Q${x * 0.78 - 0.8} 0 ${x - 0.8} 30`, GOLD[5], 1); }
  const d = 'M-16 -29C-19 -13 -4 -6 -3 0C-4 6 -19 13 -16 29H16C19 13 4 6 3 0C4 -6 19 -13 16 -29Z'; ff(d, GLASS, 3, [['M-16 -29H16L4 -4H-4Z', GLASS[2]]], 5, 0);
  inside(d, () => { fill('M-20 -17Q-8 -13 0 -15Q10 -18 20 -15L4 0H-4Z', SAND[3]); fill('M-13 -16Q-4 -12 0 -4L-3 0Q-10 -6 -13 -16Z', SAND[5]); fill('M-20 30L-13 22Q-4 9 0 8Q6 10 14 22L20 30Z', SAND[3]); fill('M-14 30L-8 19Q-3 11 0 9L-3 30Z', SAND[5]); line('M0 -6V12', '#fff8d8', 1.7); for (let i = 0; i < 12; i++) fill(star(Math.sin(i * 2.4) * 11, i % 2 ? 26 - (i * 3.7) % 14 : -26 + (i * 2.9) % 13, 1.7 + Math.sin(t * 4 + i) * 0.6, 0.25), '#ffffff'); line('M-12.500 -25C-13 -17 -8 -11 -4.500 -6M-12.500 25C-13 18 -10 13 -7 9', '#ffffff', 2); line('M13 -24Q13 -16 8 -10M13 25Q14 19 10 13', '#cfeaff', 1); });
  ff(oval(0, 0, 5.500, 3), GOLD, 4, [], 1.6, 1);
  at(0, 0, 1, () => { plate('M-25 -36Q0 -31 25 -36V-30Q0 -25 -25 -30Z', GOLD, 3, GOLD, [], 3, 1); plate('M-19 -43Q0 -39 19 -43L22 -36Q0 -31 -22 -36Z', GOLD, 3, GOLD, [], 3, 1); for (const x of [-11, 0, 11]) gem(x, -37.500 + (x ? 0 : 1.500), 2.2, 2.6, LAPIS); for (const x of [-22, 22]) thorn(x, -36, x > 0 ? 0.7 : -0.7, 12, 2.6, GOLD); });
  at(0, 0, 1, () => { plate('M-25 30Q0 35 25 30V36Q0 41 -25 36Z', GOLD, 3, GOLD, [], 3, 1); plate('M-22 36Q0 41 22 36L14 45Q0 49 -14 45Z', GOLD, 3, GOLD, [], 3, 1); });
  ff('M-7 -42L-4 -52L0 -72L4 -52L7 -42Q0 -39 -7 -42Z', GOLD, 4, [['M0 -74V-38H9Z', GOLD[2]]], 1.5, 1.2); gem(0, -49, 3.6, 6, LAPIS, '#6aa8ff');
  ring(1); const a = t * 1.1, q = pol(41, a); if (Math.sin(a) > 0) at(0, 0, 1, () => { dot(q[0], q[1] * 0.29, 3.6, GOLD[0]); dot(q[0], q[1] * 0.29, 2.8, LAPIS[5]); }, -0.36);
}
// The staff, standing from the ground at 0,0. The hourglass sits at the top.
const staff = (...a) => wear('weapon', () => staffOwn(...a), a); function staffOwn(L, t, hot) {
  ff(`M-3.6 0L-3.2 ${-L}H3.2L3.6 0Z`, GOLD, 3, [[`M-1.4 0V${-L}`, GOLD[6], 1], [`M2 0V${-L}`, GOLD[1], 1.8]], 0, 1.3); let d = ''; for (let y = 24; y < L - 60; y += 9) d += `M-4 ${-y}L4 ${-y - 5}`; line(d, GOLD[1], 1.4);
  thorn(0, -6, Math.PI, 16, 5, GOLD); for (const y of [14, 78, 212]) plate(`M-6 ${-y}Q0 ${-y + 3} 6 ${-y}V${-y - 9}Q0 ${-y - 6} -6 ${-y - 9}Z`, GOLD, 3, GOLD, [], 2, 0.9); gem(0, -218, 2.6, 3.8, LAPIS);
  for (const s of [-1, 1]) at(0, -L + 2, 1, () => { ff('M-3 14C8 10 22 0 24 -20C28 -4 24 14 12 22C6 26 0 28 -3 30Z', GOLD, 3, [['M2 20C14 14 22 4 24 -8', GOLD[s < 0 ? 6 : 5], 1.1]], 3, 1.1); ff('M-3 30C6 28 16 30 20 20C20 32 10 38 -3 42Z', BLUE, 3, [['M2 34C8 34 14 32 18 27', BLUE[5], 1]], 2, 1); }, 0, s); ff(oval(0, -L - 4, 7, 8), GOLD, 3, [], 3, 1.1);
  at(0, -L - 46, 1, () => hourglass(t, hot));
}
// ---------- the clock of light over his palm ----------
function runeClock(t, h) {
  const b = h > 0 ? (h <= 1 ? h : 2 - h) : 0, w = h < 0 ? -h : 0, k = 1 + b * 0.42 - w * 0.22, c = '#e8fbff', e = '#58b8ff';
  glow(0, 0, 74 * k, '#4aa8ff', 0.6 + b * 0.35); glow(0, 0, 30 * k, '#fff0b0', 0.4 + b * 0.5);
  const ray = (d, x, l) => { line(d, x === 2 ? '#1c4fae' : '#17469e', l + 2.2); line(d, x === 2 ? SAND[4] : e, l + 0.7); line(d, x === 2 ? '#fff6cf' : c, l * 0.5); };
  at(0, 0, k, () => {
    g.save(); g.globalAlpha = 0.34 * (1 - b * 0.7); fill(oval(0, 0, 44, 44), '#1c55c8'); g.restore();
    const split = (r, n, off) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * TAU / n + off, m = a + Math.PI / n, [ox, oy] = pol(b * 9, m), p = pol(r, a + b * 0.07), q = pol(r, a + TAU / n - b * 0.07); d += `M${p[0] + ox} ${p[1] + oy}A${r} ${r} 0 0 1 ${q[0] + ox} ${q[1] + oy}`; } return d; };
    ray(split(44, 6, t * 0.5), 1, 2.4); ray(split(39, 6, t * 0.5), 1, 0.8); ray(split(24, 4, -t * 0.7), 1, 1.2); at(0, 0, 1, () => { ray(spokes(39, 44, 24), 1, 0.7); }, t * 0.5);
    for (let i = 0; i < 12; i++) at(0, 0, 1, () => at(0, -31.500 - b * 12, 1, () => { numeral(NUM[i], 9, '#17469e', 3); numeral(NUM[i], 9, c, 1.5); }), i * TAU / 12 - t * 0.12);
    at(0, 0, 1, () => ray(star(0, 0, 24, 0.5, 8), 1, 0.6), -t * 0.3);
    ray(`M0 0L${pol(30, -1.9 + t * 0.4 + b * 5)}M0 0L${pol(20, 0.4 + t * 0.1 + b)}`, 2, 2); dot(0, 0, 4, '#ffffff');
    if (b) for (let i = 0; i < 14; i++) at(0, 0, 1, () => { const l = 50 + b * (18 + (i * 13) % 24); fill(`M-2.6 -46L0 ${-l}L2.6 -46Z`, i % 2 ? SAND[5] : c); at((i % 3 - 1) * 5, -l - 2, 1, () => ff('M-3 3L0 -6L3.500 1Z', i % 2 ? SAND : LAPIS, 5, [], 1, 0.7), i); }, i * TAU / 14 + 0.2);
  }, 0.1, k * 0.72);
}
// ---------- the head, painted large: eyes on y 0, chin at 56 ----------
const head = (...a) => wear('helm', () => headOwn(...a)); function headOwn(t) {
  const S = SKIN;
  // the far fall of the hood
  ff('M20 -62C44 -50 52 -24 48 4C48 30 56 54 62 78L30 84L26 20Z', deep(WHITE, 0.28), 3, [['M42 -30C46 0 44 40 54 80', WHITE[1], 2.4]], 8, 1.6); line('M40 -30C45 0 41 36 50 80', GOLD[2], 3.4);
  ff('M-26 30C-24 56 -28 74 -34 92L34 92C26 76 24 62 26 46Z', S, 2, [['M-30 40C-10 58 12 64 28 56L36 96H-6C-2 80 -10 60 -30 40Z', S[0]], ['M-16 56C-12 70 -10 80 -4 92', S[3], 2.4]], 6, 1.6); // neck
  const F = 'M-32 -46C-10 -58 22 -56 35 -40C40 -31 41 -22 39.500 -15C41.500 -12 41 -8 38 -5C36.500 -1 38 4 39.500 9C40 17 37 26 34.500 34C33 44 30 52 24 57C15 62 3 61 -5 55C-17 47 -27 37 -31 22C-35 4 -37 -26 -32 -46Z';
  ff(F, S, 3, [
    ['M-38 -50H46V-22C30 -30 0 -32 -24 -20C-26 0 -26 14 -22 30L-40 30Z', S[1]], // shade of the hood
    ['M-20 -16C-12 -22 6 -22 16 -13C17 -6 14 4 7 7C-4 9 -18 4 -20 -16Z', S[2]], ['M22 -14C28 -20 36 -19 40 -14L38 4C32 7 25 5 23 -2Z', S[2]], // sockets
    ['M-34 12C-20 24 -6 27 8 25C6 36 -2 44 -10 48C-24 42 -34 28 -34 12Z', S[2]], ['M-34 20C-22 32 -10 34 0 34C-4 42 -10 46 -14 48C-26 42 -34 32 -34 20Z', S[1]], // hollow of the cheek
    ['M-23 7C-14 9 -6 11 1 10C6 13 8 17 6 21C-6 22 -18 18 -23 7Z', S[4]], ['M-17 10C-9 13 -3 13 2 13.500C3 16 2 18 0 19C-8 18 -14 15 -17 10Z', S[5]], // cheekbone
    ['M34 7C38 9 39 12 38 17L33 26C32 18 32 12 34 7Z', S[2]],
    ['M16 -15C14 -8 14 0 15 8C14 14 13 19 16 24C22 27 29 26 32 22C27 20 22 12 21 2C20 -6 20 -11 22 -16Z', S[2]], // side of the nose
    ['M20 -17C19 -8 21 4 24 12C25 17 27 20 31 21C35 20 35 16 33 12C29 4 26 -6 26 -17Z', S[4]], ['M22.500 -12C23 -2 26 8 29 14C30.500 17 32.500 17 32.500 14C29 7 25.500 -3 25 -12Z', S[5]],
    ['M14 24C20 22 28 24 33 21C32 26 28 28 24 28C20 29 15 28 14 24Z', S[0]],
    ['M13 20C12 24 15 27 19 26', S[1], 1.4], ['M11 17C8 22 4 27 4 33', S[1], 1.5], ['M15 -20C17 -17 17 -14 16 -11M25 -20C24 -18 24 -16 25 -14', S[0], 1.3], ['M-15 6C-8 10 2 10 9 6', S[1], 1.2], ['M-22 0L-27 -3M-21 3L-27 3M-20 6L-25 8', S[1], 1.1], ['M-22 -27C-6 -34 14 -34 34 -30', S[2], 1.4],
  ], 0, 1.7);
  // the near eye
  fill('M-15 2C-10 -8 6 -10 14 -0.500C8 6 -6 7 -15 2Z', S[0]); const e = 'M-12 1.500C-7 -4.500 4 -6 12 0.500C6 4 -5 5 -12 1.500Z'; fill(e, '#d9cdbf'); g.save(); g.clip(new Path2D(e)); dot(2.500, -0.8, 5, '#2e1204'); dot(2.500, -0.6, 4.1, '#b86c14'); dot(2, 0.8, 2.6, '#f4b440'); dot(2.8, -1, 1.9, '#0e0503'); fill('M-14 -8H14V-1.600C6 -4 -6 -3.500 -14 1.500Z', '#3c1c1470'); g.restore(); dot(0.8, -2, 1.1, '#ffffff');
  line('M-16 2.500C-10 -5 4 -7 13.500 0.500', '#0f0504', 2.8); line('M-13 -4C-6 -9.500 5 -10 13 -4', S[0], 1.3); line('M-10 4.500C-3 6.400 5 5.600 10 2.200', S[0], 1.1); line('M-9 6.600C-2 8.400 5 7.500 10 4', S[4], 1);
  // lips
  fill('M12 38C17 35.500 22 35 25 36.500C28 35.500 31 36 34 38C28 40.500 18 41 12 38Z', '#4c2019'); fill('M14 39C20 40.500 28 40.500 33 38.500C31 44 27 45.500 23 45.500C19 45 16 42.500 14 39Z', '#8d4a3a'); line('M20 42.500Q25 44 29 42', '#c88470', 1.4); line('M11 38C18 40.500 28 40.500 34.500 38', '#1c0807', 1.5);
  // beard: a soft mass, then locks over it
  const lock = (x0, y0, x1, y1, bend, w, s) => { const L = Math.hypot(x1 - x0, y1 - y0), u = -(y1 - y0) / L, v = (x1 - x0) / L, mx = (x0 + x1) / 2 + u * bend, my = (y0 + y1) / 2 + v * bend; fill(`M${x0} ${y0}Q${mx - u * w} ${my - v * w} ${x1} ${y1}Q${mx + u * w} ${my + v * w} ${x0} ${y0}Z`, HAIR[s]); };
  ff('M-34 0C-31 14 -26 27 -17 34C-9 39 1 38 8 33C10 42 16 48 24 49C31 48 34 42 35.500 35C39 46 36 59 30 68C27 75 23 80 18 86C15 80 13 79 10 81C7 76 3 75 -2 75C-6 69 -12 67 -16 62C-27 54 -34 40 -35 26Z', HAIR, 2, [['M-34 30C-18 54 6 64 34 54L30 92H-34Z', HAIR[1]], ['M-20 52C-6 66 10 70 28 62L24 90H-20Z', mix(HAIR[0], HAIR[1], 0.5)]], 0, 0);
  for (let i = 0; i < 15; i++) { const u = i / 14, x = -33 + u * 42, y = 8 + Math.sin(u * 1.9) * 27; lock(x + 1, y - 5 - (i % 3), x + 5 + u * 3, y + 15, 2.500, 2.6, 2 + (i % 2)); } // short hair growing out of the cheek
  for (const q of [[-33, 6, -29, 34, 3, 3.4, 3], [-30, 18, -21, 46, 4, 3.8, 4], [-25, 28, -14, 58, 5, 4.2, 3], [-19, 33, -5, 65, 5, 4.4, 4], [-11, 37, 2, 71, 4, 4.4, 3], [-3, 38, 9, 78, 4, 4.4, 5], [5, 38, 14, 81, 3, 4.4, 4], [11, 45, 18, 86, 2, 4.2, 5], [18, 49, 21, 80, -1, 4.2, 4], [25, 49, 25, 73, -2, 3.6, 3], [32, 45, 30, 66, -3, 3, 2], [-27, 32, -16, 60, 4, 2, 1], [-14, 46, -1, 72, 4, 2, 1], [2, 50, 11, 79, 3, 1.8, 1], [15, 52, 19, 82, 1, 1.4, 1], [-31, 12, -26, 40, 3, 1, 6], [-21, 35, -8, 60, 4, 1.4, 6], [-6, 42, 6, 72, 4, 1.4, 6], [8, 46, 15, 76, 2, 1.4, 6], [22, 52, 22, 74, -1, 1.1, 6]]) lock(...q);
  ff('M24 28.500C18 27 11 31 7 38C5 43 4 48 5 54C9 49 11 44 14 40C18 37 22 35 25 33C29 35 33 38 36 46C38 40 34 31 27 28.500Z', HAIR, 3, [], 2, 0.8); for (const q of [[24, 30, 6, 50, 6, 1.6, 5], [24, 32, 10, 44, 4, 1.4, 2], [23, 29, 8, 40, 4, 1.2, 6], [26, 30, 35, 43, -4, 1.4, 5]]) lock(...q); lock(24, 46, 24, 57, 0, 3, 5);
  // white brows, drawn down in thought
  fill('M-20 -13C-12 -19 4 -18 17 -9C18 -13 15 -17 10 -20C0 -25 -12 -23 -20 -13Z', HAIR[3]); fill('M-18 -12.500C-10 -17 4 -16 17 -9L14 -8C4 -14 -8 -15 -18 -12.500Z', SKIN[0]); for (const q of [[16, -10, 0, -19, 2, 1.6, 5], [11, -13, -8, -20, 2, 1.6, 4], [5, -16, -15, -18, 2, 1.4, 5], [15, -13, 3, -21, 1, 1.2, 6], [-2, -18, -20, -14, 2, 1.2, 4]]) lock(...q); fill('M25 -10C30 -15 35 -18 41 -16C38 -23 28 -21 25 -10Z', HAIR[3]); lock(26, -12, 39, -18, -2, 1.2, 6);
  // the monocle: a gold clockwork lens over the far eye
  at(31, -1, 1, () => { at(0, 0, 1, () => { ff(cog(13, 16, 3.4, 9), GOLD, 3, [], 1.6, 1.3); }, t * 0.3); ff(oval(0, 0, 11, 11), ramp('#4a1c04', '#d07a14', '#ffd45a'), 3, [[oval(-1, 2, 8, 7.500), '#f0a428'], [oval(0, 2, 5, 5), '#ffd968']], 3, 0); line(spokes(7.500, 10, 12), '#4a1c04', 1.1); line(oval(0, 0, 6, 6), '#7a3606', 0.8); line('M0 0L-2 -6.500M0 0L4.500 2', '#3a1402', 1.5); dot(0, 0, 1.8, '#fff6d0'); line(oval(0, 0, 11.500, 11.500), '#1c0d04', 3.6); line(oval(0, 0, 11.500, 11.500), GOLD[4], 2); line('M-8 -8A11.500 11.500 0 0 1 0 -11.500', GOLD[6], 1.4); fill('M-7.500 -4Q-6 -8 -1 -9Q-5 -6 -5.500 -2Z', '#ffffffd0'); }, 0, 0.84); glow(31, -1, 26, '#ffb52e', 0.42);
  line('M24 -16C20 -24 22 -30 21 -36', '#1c0d04', 4.4); line('M24 -16C20 -24 22 -30 21 -36', GOLD[4], 2.4);
  // hood: crown, then the near fall down to the shoulder
  const N = 'M-24 -44C-34 -34 -34 -14 -35 4C-35 26 -30 44 -22 62C-16 74 -10 86 -8 98C-28 108 -62 106 -84 94C-72 72 -68 44 -68 16C-70 -14 -66 -44 -46 -66Z';
  ff(N, WHITE, 4, [['M-50 -40C-60 20 -50 70 -56 104L-50 104C-42 66 -44 10 -50 -40Z', WHITE[1]], ['M-38 -40C-46 -10 -46 40 -24 100L-6 104V40Z', WHITE[3]], ['M-58 -44C-66 0 -58 60 -72 98L-60 104C-46 64 -52 10 -58 -44Z', WHITE[3]], ['M-46 -40C-54 4 -46 60 -44 106L-34 106C-34 66 -46 10 -46 -40Z', WHITE[2]], ['M-60 -20C-62 20 -60 60 -68 92', '#ffffff', 2.6], ['M-84 84C-60 96 -30 98 -4 88', GOLD[1], 13], ['M-84 84C-60 96 -30 98 -4 88', GOLD[3], 10], ['M-84 80C-60 92 -30 94 -4 84', GOLD[5], 1.6], ['M-84 68C-60 80 -30 82 -8 74', GOLD[3], 2.4], ['M-24 -44C-34 -34 -34 -14 -35 4C-35 26 -30 44 -22 62C-16 74 -10 86 -8 98', GOLD[1], 15], ['M-24 -44C-34 -34 -34 -14 -35 4C-35 26 -30 44 -22 62C-16 74 -10 86 -8 98', GOLD[3], 11], ['M-28 -44C-38 -34 -38 -14 -39 4C-39 26 -34 44 -26 62C-20 74 -14 86 -12 98', GOLD[6], 1.4]], 9, 1.8);
  for (const [x, y] of [[-38, 8], [-36, 26], [-30, 46], [-22, 65], [-15, 83]]) gem(x, y, 2.4, 4, LAPIS); for (const x of [-68, -54, -40, -26]) fill(star(x, 88 + (x + 46) ** 2 * -0.004, 4.4, 0.3), GOLD[0]);
  ff('M-46 -14C-64 -30 -62 -62 -42 -78C-24 -92 4 -98 22 -90C38 -82 46 -62 45 -36C28 -48 -4 -50 -28 -34C-36 -28 -42 -22 -46 -14Z', WHITE, 4, [['M22 -92C50 -84 50 -50 46 -30L20 -44C32 -58 32 -76 22 -92Z', WHITE[2]], ['M8 -94C20 -78 22 -60 14 -44L26 -42C34 -60 26 -82 8 -94Z', WHITE[3]], ['M-20 -90C-40 -66 -42 -44 -40 -24L-32 -30C-34 -50 -28 -72 -20 -90Z', WHITE[3]], ['M-4 -94C-18 -72 -20 -54 -16 -40', WHITE[2], 2.4], ['M-50 -40C-48 -62 -30 -78 -10 -84', '#ffffff', 3]], 8, 1.8);
  // gold ribs and the diadem
  for (const d of ['M-34 -80C-46 -62 -48 -40 -42 -20', 'M4 -94C-6 -76 -6 -60 -2 -46', 'M28 -86C34 -74 36 -60 34 -46']) { line(d, GOLD[0], 5.4); line(d, GOLD[3], 3.6); line(d, GOLD[6], 0.9); }
  plate('M-48 -10C-44 -34 -18 -50 8 -51C26 -51 40 -45 46 -36L44 -24C34 -33 22 -37 6 -37C-14 -36 -32 -26 -40 -8Z', GOLD, 3, GOLD, [], 5, 2); g.save(); g.setLineDash([0.1, 5]); line('M-42 -16C-36 -32 -12 -43 8 -44C24 -44 36 -39 43 -32', GOLD[0], 2.2); g.restore();
  for (const [x, y, a, l, w] of [[-14, -48, -0.32, 22, 5], [44, -42, 0.36, 20, 4.500], [4, -50, -0.12, 30, 6], [34, -48, 0.22, 28, 5.500]]) thorn(x, y, a, l, w, GOLD); ff('M12 -40L9 -58L14 -70L20 -98L26 -70L31 -58L28 -40Q20 -34 12 -40Z', GOLD, 4, [['M20 -100V-30H36V-70Z', GOLD[2]], ['M13 -56L20 -88', GOLD[6], 1.4]], 3, 1.5); gem(20, -55, 7, 12, LAPIS, '#6aa8ff');
  ff(oval(-46, -8, 8, 8), GOLD, 3, [[oval(-46, -8, 4.500, 4.500), BLUE[2]]], 3, 1.3); fill(star(-46, -8, 4.500, 0.3), GOLD[6]);
}
const watch = (x, y, r, a, t) => at(x, y, 1, () => { line(oval(0, -r - 3, 2.6, 2.6), '#1a0d05', 3); line(oval(0, -r - 3, 2.6, 2.6), GOLD[4], 1.5); ff(oval(0, 0, r, r), GOLD, 3, [], 3, 1.2); ff(oval(0, 0, r * 0.74, r * 0.74), IVORY, 5, [], 1.4, 0.8); line(spokes(r * 0.54, r * 0.7, 12), '#1a1c4c', 0.8); line(`M0 0L${pol(r * 0.56, t)}M0 0L${pol(r * 0.38, t * 0.2 - 1.2)}`, '#1a1c4c', 1.2); dot(0, 0, 1, GOLD[1]); line(`M${-r * 0.5} ${-r * 0.7}Q0 ${-r * 1.05} ${r * 0.5} ${-r * 0.7}`, GOLD[6], 1); }, a);

function draw(t) {
  const h = pose.hit, b = h > 0 ? (h <= 1 ? h : 2 - h) : 0, n = -Math.sin(pose.near) * 60, f = -Math.sin(pose.far) * 60, sw = Math.sin(t * 1.3) * 3 - (n + f) * 0.2;
  const lean = () => turn(0, -168, 0.05); lean(); at(6, -290, 1, () => halo(t)); done();
  // cape
  drape([-52, -236], [46, -232], [72 + sw, -16], [-176 + sw * 2.4, -44], NAVY, 3, 10, { cl: 30, cr: -14, sag: 10, k: 12, seed: 2, deco: () => { stars([[-112, -74, 3], [-92, -92, 4], [-102, -114], [-80, -130, 3.4], [-72, -158]]); stars([[-150, -66], [-134, -58, 3.4], [-118, -62]]); } });
  lean(); // the far arm, sleeve falling open, palm up under the clock of light
  turn(44, -230, strike(0.12, -0.12)); const B = deep(BLUE, 0.16);
  along([98, -192], [140, -206], 100, () => fore(SKIN), 0.42); const LIN = deep(IVORY, 0.34, '#3a2210'), lin = `M130 -220C146 -210 150 -190 ${142 + sw * 0.4} -166C${134 + sw * 0.5} -140 ${118 + sw * 0.6} -118 ${92 + sw * 0.5} -106L80 -118C96 -150 112 -184 130 -220Z`; ff(lin, LIN, 2, [[`M134 -210C130 -180 118 -146 98 -110L108 -112C130 -144 138 -180 138 -212Z`, LIN[1]], ['M130 -204C122 -174 108 -146 90 -118', LIN[0], 5], [`M143 -204C146 -186 138 -160 124 -138`, LIN[4], 1.6], [lin, GOLD[1], 7], [lin, GOLD[3], 4.6]], 7, 1.2);
  ff('M36 -238C54 -246 74 -236 90 -220C104 -216 118 -218 128 -220L132 -198C122 -186 112 -168 104 -150C96 -134 90 -124 84 -116C80 -140 74 -158 60 -178C44 -190 34 -212 36 -238Z', B, 3, [['M56 -230C70 -206 82 -180 84 -120L104 -140C104 -170 92 -206 56 -230Z', B[2]], ['M72 -212C88 -190 94 -170 92 -134M62 -222C70 -206 78 -196 84 -176', B[1], 2.4], ['M50 -236C68 -234 84 -218 96 -212C108 -210 118 -212 126 -214', B[5], 1.8]], 8, 1.3);
  { const e = 'M130 -221C133 -212 132 -204 131 -198C121 -186 111 -168 103 -150C96 -134 90 -124 84 -116'; line(e, GOLD[0], 8.6); line(e, GOLD[3], 6); line(e, GOLD[5], 1.3); } stars([[78, -200, 3], [92, -188, 3.6], [98, -170, 3]]);
  plate('M122 -219C130 -222 138 -220 142 -216L144 -201C138 -196 130 -196 124 -198Z', GOLD, 3, GOLD, [], 4, 1.4); gem(133, -208, 3.4, 5, LAPIS); palm(150, -209, 0.84, -0.1, SKIN); done(); done();
  // legs: the front one steps out through the open robe, in ivory greaves
  const W = ramp('#4a3520', '#c4ae80', '#fff4d8'), FW = deep(W, 0.24, '#141236'), leg = (K, G) => { calf(K); plate('M-22 6C-28 34 -22 62 -14 96H14C20 60 24 34 18 6L-2 -10Z', K, 3, G, [['M-2 -10V96', K[1], 2.4], ['M-16 14C-20 40 -16 62 -10 84', K[6], 2.4]], 8, 4); };
  step([26, -140], [88, -20], pose.far, pose.fl, () => { along([26, -140], [76, -92], 100, () => thigh(deep(NAVY, 0.1)), 0.6); along([76, -90], [88, -18], 100, () => leg(FW, deep(GOLD, 0.2)), 0.62); plate('M62 -100C68 -110 86 -108 90 -96L86 -78L74 -72L64 -82Z', FW, 3, deep(GOLD, 0.1), [], 4, 2); gem(76, -92, 3.4, 5, LAPIS); }, () => boot(88, 0, 0.66, FW, deep(GOLD, 0.2)));
  step([-18, -140], [-62, -20], pose.near, pose.nl, () => { along([-18, -140], [-46, -84], 100, () => thigh(deep(NAVY, 0.1)), 0.6); along([-46, -84], [-62, -18], 100, () => leg(W, GOLD), 0.62); }, () => boot(-62, 1, 0.7, W, GOLD));
  // robes, from the back forward
  drape([2, -170], [34, -168], [104 + f * 0.7 + sw, -46], [30 + sw, -16], deep(BLUE, 0.22), 3, 5, { cr: 14, cl: 4, sag: 3, seed: 1, gold: deep(GOLD, 0.12), deco: () => stars([[62, -108], [74, -92, 3.4], [66, -74], [80, -66, 3]]) });
  drape([-22, -170], [26, -168], [62 + f * 0.4 + sw, -20], [-24 + n * 0.5 + sw, -12], IVORY, 4, 6, { cr: 8, sag: 3, seed: 4, edge: 2 });
  drape([-37, -172], [10, -168], [8 + n * 0.3 + sw, -13], [-112 + n * 0.7 + sw * 1.4, -26], BLUE, 3, 7, { cl: 16, cr: -7, sag: 8, k: 11, edge: 2, deco: () => { at(-38 + n * 0.4 + sw * 0.6, -70, 1, () => astro(0, 0, 21, t * 0.02), 0.12, 0.9); stars([[-66, -44], [-78, -58, 3.4], [-68, -80], [-52, -102, 3.4], [-42, -120], [-26, -108, 3]]); stars([[-4, -38, 3], [-8, -92, 3], [-16, -130, 2.6]]); } });
  // tabard
  { const x = 38 + (n + f) * 0.3 + sw, d = `M2 -168H27C32 -130 40 -90 ${x + 14} -50L${x - 3} -26L${x - 20} -46C12 -86 6 -130 2 -168Z`; plate(d, NAVY, 3, GOLD, [['M22 -170C28 -130 36 -80 48 -40L70 -40V-170Z', NAVY[2]]], 7, 3); astro(17, -128, 8.500); line(`M20 -112L${x - 7} -70`, GOLD[4], 1); fill(star(24, -96, 5, 0.25), GOLD[5]); astro(x - 6, -62, 8.500); }
  // hip guards, pointed and layered
  for (const [x, y, k, r] of [[-37, -168, 1, 0.34], [-20, -166, 0.94, 0.1]]) at(x, y, k, () => { for (const [q, S] of [[14, NAVY], [0, BLUE]]) plate(`M-15 ${-4 + q}Q0 ${2 + q} 15 ${-4 + q}L16 ${24 + q}L0 ${46 + q}L-16 ${24 + q}Z`, S, 3, GOLD, [], 5, 2.2); astro(0, 18, 7.500); }, r); at(38, -166, 0.9, () => plate('M-12 -4Q0 2 11 -4L14 26L0 48L-13 26Z', deep(BLUE, 0.2), 3, deep(GOLD, 0.12), [], 5, 2.2), -0.24);
  lean(); // chest
  ff('M-50 -238C-30 -250 28 -250 50 -236C52 -212 42 -186 36 -162L-34 -162C-40 -186 -54 -212 -50 -238Z', BLUE, 3, [['M26 -250C30 -220 28 -190 22 -160H60V-250Z', BLUE[2]], ['M-34 -214C-30 -196 -28 -182 -26 -166M-22 -210C-18 -194 -16 -180 -14 -166M40 -212C34 -196 32 -180 30 -166', BLUE[1], 2], ['M-42 -222C-36 -200 -34 -184 -32 -168', BLUE[5], 1.8]], 9, 1.3);
  ff('M-20 -250L36 -248C34 -220 28 -192 25 -160H1C-2 -196 -10 -224 -20 -250Z', IVORY, 4, [['M22 -250L10 -160H40V-250Z', IVORY[3]], ['M4 -214C6 -196 7 -180 8 -164M18 -214C17 -196 16 -180 15 -164', IVORY[2], 1.4]], 5, 1.2); for (const e of ['M-20 -250C-10 -224 -2 -196 1 -160', 'M37 -248C34 -220 28 -192 25 -160']) { line(e, GOLD[0], 7.6); line(e, GOLD[3], 5.4); line(e, GOLD[5], 1.1); } for (const y of [-194, -182]) { gem(13, y, 2.8, 4, LAPIS); }
  // belt, buckle and watches
  plate('M-37 -178Q2 -168 38 -178L39 -162Q2 -151 -38 -162Z', GOLD, 3, GOLD, [['M-40 -170Q2 -160 40 -170', BLUE[2], 5.500]], 5, 2); for (const x of [-29, -17, -6, 31]) stud(x, -166.500 + (1 - (x / 38) ** 2) * 4 - 3, 1.8, GOLD); 
  chain([-32, -164], [-14, -148], 5, GOLD, 2.2); watch(-14, -136, 9.500, 0.08 + Math.sin(t * 1.6) * 0.06, t); chain([-24, -162], [-40, -132], 2, GOLD, 2.2); watch(-41, -118, 7.500, -0.1 + Math.sin(t * 1.6 + 1) * 0.07, t * 0.7); chain([28, -162], [36, -142], 2, GOLD, 2); watch(36, -130, 7, -0.06, 2);
  at(13, -166, 1, () => { ff(cog(13, 14, 3.6, 0.1), GOLD, 3, [], 4, 1.2); ff(oval(0, 0, 9.500, 9.500), LAPIS, 2, [], 3, 1); line(spokes(7, 9, 12), GOLD[5], 1); fill(star(0, 0, 8, 0.26), GOLD[5]); dot(0, 0, 2, '#ffffff'); });
  // far shoulder
  const D = deep(BLUE, 0.16), DG = deep(GOLD, 0.12); plate('M18 -224C36 -214 62 -212 86 -222C80 -206 66 -194 50 -188C36 -196 22 -210 18 -224Z', deep(NAVY, 0.1), 3, DG, [], 6, 2.4); plate('M16 -238C38 -228 66 -226 94 -240C88 -220 70 -206 52 -202C34 -208 20 -222 16 -238Z', D, 3, DG, [], 7, 2.8); plate('M14 -252C38 -248 68 -248 96 -264C92 -240 74 -222 52 -218C32 -224 18 -238 14 -252Z', D, 3, DG, [['M30 -246C54 -240 76 -244 90 -254', D[6], 1.6]], 8, 3); astro(56, -235, 8);
  // the near arm and the staff turn from the shoulder; the staff tips forward in the hand
  const A = strike(0.28, -1.65), Z = strike(-0.55, 2.7), gx = -106, gy = -148; turn(-48, -230, A + pose.far * 0.12);
  turn(-88, -188, -A * 0.75); drape([-104, -192], [-70, -196], [-66 + sw, -104], [-122 + sw, -96], deep(IVORY, 0.16, '#3a2210'), 3, 5, { sag: 8, trim: 0.7 }); done();
  turn(gx, gy, Z - 0.1); at(gx + 1, -6, 1, () => staff(316, t, b)); done();
  along([-88, -188], [-104, -152], 60, () => { g.scale(1, 0.6); fore(SKIN); }, 0.5); turn(gx, gy, Z * 0.55); grip(gx - 1, gy, 0.68, -0.1, SKIN); ff(oval(gx + 7, gy + 1, 2, 3.4), GOLD, 4, [], 1, 0.8); done();
  ff('M-42 -244C-66 -238 -88 -214 -102 -194C-114 -182 -120 -172 -122 -164C-110 -158 -96 -158 -88 -162C-80 -176 -70 -188 -56 -196C-42 -206 -32 -226 -42 -244Z', BLUE, 3, [['M-46 -222C-64 -208 -86 -190 -96 -158L-80 -160C-72 -186 -54 -194 -40 -210Z', BLUE[2]], ['M-62 -218C-78 -204 -94 -186 -106 -166M-60 -204C-72 -196 -84 -182 -92 -168', BLUE[1], 2], ['M-60 -230C-80 -214 -96 -196 -110 -176', BLUE[5], 2]], 8, 1.3);
  plate('M-126 -172C-112 -166 -98 -166 -85 -168L-88 -156C-100 -152 -112 -152 -124 -157Z', GOLD, 3, GOLD, [], 4, 1.6); gem(-104, -161, 3.4, 4.6, LAPIS); stars([[-70, -214, 3], [-82, -200, 3.6], [-92, -184, 3]]); done();
  // near shoulder: three pointed tiers
  plate('M-6 -222C-34 -206 -66 -202 -98 -212C-90 -192 -72 -178 -52 -172C-30 -180 -10 -200 -6 -222Z', NAVY, 3, GOLD, [], 7, 2.8); plate('M-4 -236C-32 -220 -70 -218 -106 -232C-96 -208 -76 -194 -54 -188C-30 -194 -8 -214 -4 -236Z', BLUE, 3, GOLD, [], 8, 3); plate('M-2 -254C-32 -250 -74 -248 -110 -264C-102 -234 -80 -212 -56 -206C-30 -212 -6 -230 -2 -254Z', BLUE, 3, GOLD, [['M-94 -250C-70 -240 -40 -242 -20 -248', BLUE[6], 2]], 9, 3.4); astro(-56, -229, 11.500, 0.1); fill(star(-85, -243, 5, 0.25) + star(-28, -236, 4.500, 0.25), GOLD[5]);
  // collar and its great jewel
  plate('M-34 -250C-16 -236 32 -234 48 -248C46 -230 34 -220 16 -206C-6 -216 -28 -230 -34 -250Z', WHITE, 4, GOLD, [], 6, 3); for (const x of [-16, 32]) fill(star(x, -236, 4, 0.25), GOLD[3]); at(15, -222, 1, () => { ff(cog(9, 12, 2.8, 0.1), GOLD, 3, [], 3, 1.1); gem(0, 0, 6, 8, LAPIS, '#6aa8ff'); });
  at(10, -283, 0.53, () => head(t));
  done(); at(196 + b * 14, -258 - b * 6 - Math.sin(t * 1.8) * 2, 1, () => runeClock(t, h)); for (let i = 0; i < 8; i++) { const u = (t * 0.3 + i / 8) % 1; fill(star(168 + Math.sin(i * 2.2 + t) * 14 + u * 14, -210 - u * 40, 2.6 * (1 - u) + 0.6, 0.25), i % 2 ? SAND[5] : LIGHT); }
}
export const hero = { size: [700, 520], air: ['#fff0c0', '#0c1444', '#ffeeb8'], draw };
export const dye = { L: [BLUE], D: [NAVY], T: [GOLD], H: [IVORY, WHITE], G: [SAND, LAPIS, GLASS] }; // what shop items may recolour: main, dark, trim, light, glow
