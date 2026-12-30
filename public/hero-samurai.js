// The Samurai: a wandering blade master in crimson lamellar, straw kasa and scarf. Feet at 0,0, facing right.
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, stud, gem, grip, pose, turn, done, strike, step, g, wear, outfit } from './mobkit.js';
const LAC = ramp('#24040a', '#8e1420', '#ee5a4a'), CLOTH = ramp('#36050c', '#bf2430', '#ff8468'), NAVY = ramp('#0a0d22', '#29356a', '#8a9cdc'), GOLD = ramp('#4a2606', '#c08322', '#ffd973'), IRON = ramp('#0d0f18', '#363d52', '#97a6c2'), STEEL = ramp('#2a3348', '#93a1b8', '#f0f6ff'), STRAW = ramp('#352010', '#b0844a', '#f2d798'), SKIN = ramp('#4a2018', '#c08058', '#f6cfa0'), HAIR = ramp('#06060c', '#1b1a26', '#66708e'), HIDE = ramp('#140a08', '#4a2c1e', '#9a6c46'), ROPE = ramp('#4a3418', '#cdb078', '#fff0c4');
const EMBER = '#ff3b1e', cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), J = (l) => l.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L'), noise = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };

// A crease in cloth: a sliver, thin at both ends, bowed through the middle point.
const crease = (x0, y0, mx, my, x1, y1, w) => `M${x0} ${y0}Q${mx} ${my - w} ${x1} ${y1}Q${mx} ${my + w} ${x0} ${y0}Z`;
// One lock of hair, thin at both ends, from root to tip.
const lock = (M, x0, y0, x1, y1, bend, w, t) => { const L = Math.hypot(x1 - x0, y1 - y0), u = -(y1 - y0) / L, v = (x1 - x0) / L, P = (q, o) => [x0 + (x1 - x0) * q + u * (bend * 4 * q * (1 - q) + o), y0 + (y1 - y0) * q + v * (bend * 4 * q * (1 - q) + o)], A = [], B = []; for (let i = 0; i <= 14; i++) { const q = i / 14, o = w * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.62)), 0.8) || 0; A.push(P(q, o)); B.push(P(q, -o)); } fill('M' + J([...A, ...B.reverse()]) + 'Z', M[t]); line('M' + J([0.12, 0.35, 0.6, 0.85].map((q) => P(q, w * 0.18))), M[Math.min(6, t + 2)], w * 0.12); line('M' + J(B), M[0], w * 0.1); };

// Lacquered scales laced in rows. Corners: top left, top right, bottom right, bottom left. Upper rows lap over lower ones.
function lames([a, b, c, d], rows, n, S, G, t = 3, bend = 5, last = null, step1 = 1.5) {
  let base = 0; const P = (u, v) => { const k = step1 * (v * rows - base - 0.5), x0 = a[0] + (d[0] - a[0]) * v - k, y0 = a[1] + (d[1] - a[1]) * v, x1 = b[0] + (c[0] - b[0]) * v + k, y1 = b[1] + (c[1] - b[1]) * v, s = u * 0.55 + (0.5 - Math.cos(u * Math.PI) / 2) * 0.45; return [x0 + (x1 - x0) * s, y0 + (y1 - y0) * s + bend * 4 * s * (1 - s)]; };
  const S0 = S; for (let r = rows - 1; r >= 0; r--) { base = r; const C = last && r === rows - 2 ? last[1] : G; S = last && r === rows - 1 ? last[0] : S0;
    const v0 = r / rows, v1 = (r + 1.16) / rows, h = 1 / rows, top = [], bot = [], cut = []; for (let i = 0; i <= 12; i++) top.push(P(i / 12, v0));
    for (let i = n; i > 0; i--) { const u = i / n, m = 0.5 / n; bot.push(P(u, v1 - h * 0.1), P(u - m * 0.6, v1), P(u - m * 1.4, v1)); } bot.push(P(0, v1 - h * 0.1));
    for (let i = 1; i < n; i++) cut.push(`M${J([P(i / n, v0 + h * 0.2), P(i / n, v1)])}`);
    const lit = []; for (let i = 0; i < n * 0.62; i++) lit.push(`M${J([P((i + 0.26) / n, v0 + h * 0.62), P((i + 0.26) / n, v1 - h * 0.16)])}`);
    ff(`M${J([...top, ...bot])}Z`, S, t, [[`M${J([P(0.66, v0), P(1, v0), P(1, v1), P(0.6, v1)])}Z`, S[Math.max(0, t - 1)]], [cut.join(''), S[0], 1.1], [lit.join(''), S[5], 1.1], [`M${J(bot)}`, G[1], 2.6], [`M${J(bot)}`, G[4], 1.1]], 3.4, 1.1);
    // cords: a raised silk row along the top, and short pairs hanging from it
    const cord = []; for (let i = 0; i < n; i++) cord.push(`M${J([P((i + 0.5) / n, v0 + h * 0.06), P((i + 0.5) / n, v0 + h * 0.5)])}`); line(cord.join(''), C[0], 2.6); line(cord.join(''), C[4], 1.4);
    line(`M${J(top)}`, S[0], 2.8); g.save(); g.setLineDash([2.4, 1.4]); line(`M${J(top)}`, C[4], 1.5); g.restore();
  }
}
// A long strip of cloth on the wind, from a point, tapering and torn at its end.
const tail = (...a) => wear('back', () => tailOwn(...a)); function tailOwn(x, y, L, w, rise, amp, ph, S, t) {
  const N = 30, A = [], B = [], C = [], M = [], F = (u) => [x - L * u, y + rise * u + Math.sin(u * 6.2 + ph) * amp * (0.25 + u)]; for (let i = 0; i <= N; i++) { const u = i / N, p = F(u), q = F(u + 0.01), a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = w * (0.5 + 0.62 * Math.sin(Math.min(1, u * 1.5) * 1.57)) * (0.8 + 0.2 * Math.cos(u * 6.2 + ph)); A.push([p[0] - Math.sin(a) * h / 2, p[1] + Math.cos(a) * h / 2]); B.push([p[0] + Math.sin(a) * h / 2, p[1] - Math.cos(a) * h / 2]); C.push(p); M.push(h); }
  const e = A[N], f = B[N], k = (a, b, q, o) => [a[0] + (b[0] - a[0]) * q - o, a[1] + (b[1] - a[1]) * q], end = [k(e, f, 0.1, 15), k(e, f, 0.28, 3), k(e, f, 0.48, 20), k(e, f, 0.62, 5), k(e, f, 0.86, 13)], sl = (q, w, i0, i1) => { const at = (k) => C.slice(i0, i1).map((p, i, l) => { const a = A[i + i0], b = B[i + i0], v = q + k * w * Math.sin(Math.PI * i / (l.length - 1)); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; }); return `M${J([...at(1), ...at(-1).reverse()])}Z`; }, fold = [];
  for (const c of [5, 13, 21]) fold.push([`M${J([A[c - 3], A[c], A[c + 2], C[c + 5], B[c + 3], C[c]])}Z`, S[Math.max(0, t - 2)]]);
  ff(`M${J([...A, ...end, ...[...B].reverse()])}Z`, S, t, [...fold, [sl(0.3, 0.09, 0, 22), S[1]], [sl(0.62, 0.1, 5, N + 1), S[1]], [sl(0.5, 0.05, 8, N), S[5]], [sl(0.16, 0.05, 3, N - 5), S[4]], [sl(0.84, 0.06, 0, 18), S[5]], [sl(0.86, 0.05, 19, N + 1), S[4]]], 4, 1.2);
}

// ---------- legs ----------
// Wide pleated hakama falling open over the shin; h is the hip, m the middle of the hem.
const hakama = (h, m, S, G, fat) => along(h, m, 100, () => {
  fill('M-50 92C-30 84 30 84 46 92L34 108L-38 108Z', S[0]);
  const D = 'M-25 -10C-37 12 -45 30 -46 48C-50 66 -56 84 -60 98L-46 107L-36 99L-22 111L-9 102L4 112L17 102L30 109L38 99L52 101C52 82 50 64 47 48C45 28 36 8 25 -10Z', hem = 'M-59 92L-46 100L-36 92L-22 104L-9 95L4 105L17 95L30 102L38 92L54 94';
  ff(D, S, 3, [['M12 -10C22 26 26 60 17 102L30 112H70V-10Z', S[2]], ['M26 -4C38 30 42 66 38 100L60 110V0Z', S[1]],
    ['M-8 -10C-16 22 -30 60 -36 99L-22 111L-13 100C-14 66 -8 26 -2 -10ZM9 -10C12 24 10 62 4 112L17 102C20 64 18 24 14 -10ZM-22 2C-34 34 -46 62 -50 104L-42 104C-38 66 -28 34 -17 4Z', S[1]],
    ['M-9 -4C-17 28 -30 62 -36 98M9 0C12 34 10 68 5 110M-22 4C-34 36 -44 64 -48 102M25 2C36 34 40 68 38 98', S[0], 1.6],
    ['M-13 0C-21 30 -33 60 -40 94M4 4C5 36 1 66 -5 98M-26 4C-37 34 -48 62 -54 92', S[5], 1.7], ['M19 14C25 42 27 68 23 98M-4 40C-8 60 -12 78 -17 98', S[4], 1.4],
    [crease(40, 26, 20, 48, -14, 42, 3.5), S[1]], [crease(44, 46, 26, 62, 2, 56, 3), S[0]], [crease(38, 23, 20, 43, -8, 38, 1.8), S[5]], [hem, G[0], 6.5], [hem, G[3], 4], [hem, G[5], 1.1]], 8, 1.4);
  for (const [x, y, r] of [[-31, 74, 6.5], [-4, 80, 7]]) { line(ball(x, y, r, r * 0.8), G[2], 1.5); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; dot(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.42, r * 0.25, G[4]); } } // the plum blossom of his house
}, fat);
const shin = (k, a, S, G, P, R) => along(k, a, 100, () => {
  ff('M-24 0C-32 26 -26 70 -20 106L20 106C26 70 28 28 22 0Z', P, 2, [], 6); 
  plate('M-18 26C-4 18 14 18 25 26C28 50 25 74 21 92C10 97 -6 97 -15 92C-20 70 -22 48 -18 26Z', S, 3, G, [['M-5 22C-7 48 -5 74 -2 94M6 22C9 48 8 74 5 94', S[0], 2.4], ['M-9 30C-11 50 -10 70 -6 86M2 28C3 50 3 70 1 88', S[6], 1.4]], 6, 2.6); for (const y of [44, 76]) { line(`M-21 ${y}C-6 ${y + 6} 10 ${y + 6} 21 ${y - 1}`, R[0], 6.6); line(`M-21 ${y}C-6 ${y + 6} 10 ${y + 6} 21 ${y - 1}`, R[3], 4.4); line(`M-19 ${y - 1}C-6 ${y + 4.5} 6 ${y + 4.5} 14 ${y + 2}`, R[5], 1); }
}, 0.72);
// Split-toed tabi in a straw sandal.
const foot = (x, S, R, C, k = 1) => at(x, 0, k, () => {
  ff('M-17 -7C-8 -3 30 -2 46 -6L48 -1C48 3 44 4 40 4H-14C-18 4 -19 -2 -17 -7Z', R, 3, [['M-18 0C0 3 30 3 48 -1', R[1], 1.4], ['M-13 -4l4 7M-5 -3l4 7M3 -2l4 7M11 -2l4 7M19 -2l4 7M27 -2l4 7M35 -3l4 7', R[1], 1.2]], 2, 1.2);
  ff('M-10 -27C-2 -30 7 -29 10 -26C11 -20 20 -15 31 -13C40 -12 45 -9 44 -5C30 -2 0 -2 -13 -4C-16 -12 -14 -20 -10 -27Z', S, 3, [['M-16 -9C0 -4 22 -5 44 -8L44 2H-16Z', S[1]], ['M2 -30C2 -20 10 -10 26 -6L44 -6L30 -14L10 -26Z', S[4]], [crease(-13, -14, 0, -8, 12, -12, 2), S[1]], [crease(-11, -20, -2, -15, 6, -18, 1.8), S[1]], ['M32 -13C36 -10 37 -7 36 -3', S[0], 1.8], ['M9 -24C13 -17 21 -14 30 -12', S[6], 1.2]], 4, 1.2);
  for (const d of ['M-15 -12C-6 -17 4 -21 11 -21', 'M2 -4C8 -10 14 -14 22 -15M30 -4C26 -9 21 -13 15 -18']) { line(d, C[0], 4.4); line(d, C[3], 2.8); line(d, C[5], 0.9); }
});

// ---------- the sword, blade up from the hand ----------
const Q = (u) => [-24 * u * u, -30 - 166 * u];
const katana = (...a) => wear('weapon', () => katanaOwn(...a), a); function katanaOwn(t) {
  // hilt: ray skin under a diamond wrap
  ff('M-5.500 27L5.500 27L5 -20L-5 -20Z', ROPE, 4, [], 2.4, 1.2); for (let i = 0; i < 5; i++) { const y = 23 - i * 8.6; line(`M-6 ${y}L6 ${y - 8.6}M6 ${y}L-6 ${y - 8.6}`, NAVY[0], 4.6); line(`M-6 ${y}L6 ${y - 8.6}M6 ${y}L-6 ${y - 8.6}`, IRON[2], 2.8); line(`M-6 ${y - 0.6}L6 ${y - 9.2}`, IRON[5], 0.8); }
  plate('M-7 23L7 23L7.500 31C3 35 -3 35 -7.500 31Z', GOLD, 3, GOLD, [], 2, 1);
  const top = [], hw = (u) => 7.2 - u * 1.4, E = [], B = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * 0.92, [x, y] = Q(u); E.push([x + hw(u), y]); B.push([x - hw(u), y]); } const tip = [Q(1)[0] - 5, Q(1)[1] - 2], w = (i) => 3.3 + Math.sin(i * 1.9) * 1.1 + Math.sin(i * 0.8) * 0.7, H = E.map(([x, y], i) => [x - w(i), y]);
  ff(`M${J([...E, tip, ...[...B].reverse()])}Z`, STEEL, 3, [
    [`M${J([...B.map(([x, y]) => [x + 6.4, y]), tip, ...[...B].reverse()])}Z`, STEEL[2]], [`M${J([...B.map(([x, y]) => [x + 4.6, y]), tip, ...[...B].reverse()])}Z`, STEEL[1]], // the back, dark
    [`M${J(B.map(([x, y]) => [x + 2, y]).slice(1, 19))}`, '#5c1420', 2], [`M${J(B.map(([x, y]) => [x + 2.4, y]).slice(1, 19))}`, '#ff5a3c', 0.9], // the runnel, an ember in it
    [`M${J(B.map(([x, y]) => [x + 4.6, y]))}L${tip.join(' ')}`, '#ffffff', 1],
    [`M${J([...E, tip, ...[...H].reverse()])}Z`, '#f6fbff'], [`M${J(H)}`, '#5f7298', 1.1], [`M${J(E.map(([x, y]) => [x - 0.7, y]))}L${tip.join(' ')}`, '#ffffff', 1.3], [`M${J([E[22], [B[22][0] + 1, B[22][1] - 3]])}`, STEEL[1], 1]], 0, 1.3);
  plate('M-7 -22H7.500V-33L-6.500 -35Z', GOLD, 4, GOLD, [], 2, 0.9); plate('M-17 -24C-8 -28 8 -28 17 -24L17 -18C8 -14.500 -8 -14.500 -17 -18Z', IRON, 3, GOLD, [], 3, 2.4); gem(0, -21, 4, 3.6, CLOTH);
  for (const u of [0.12, 0.36, 0.6, 0.84]) glow(...Q(u), 30, EMBER, 0.2 + 0.05 * Math.sin(t * 2.4 + u * 7)); glow(...Q(0.97), 12, '#ffe0d0', 0.2);
}
const arm = (a, b, w, S, I, G, C) => { // padded sleeve, then the splinted kote
  along(a, b, 100, () => { ff('M-24 -10C-34 24 -34 66 -22 100C-10 110 12 110 21 98C32 64 32 22 22 -10Z', S, 3, [['M8 -10C14 30 14 70 6 108H40V-10Z', S[2]], ['M-30 40C-16 50 0 50 12 42M-30 66C-14 78 6 76 24 62M-24 88C-10 96 6 94 18 84', S[1], 2.4], ['M-27 34C-16 43 -4 44 8 38M-28 60C-14 71 2 70 16 60', S[5], 1.6]], 8, 1.3); }, 0.66);
  along(b, w, 100, () => { ff('M-19 -10C-28 20 -22 60 -11 102L11 102C20 62 24 20 18 -10C6 -20 -8 -20 -19 -10Z', S, 2, [], 6, 1.3);
    plate('M-20 2C-24 30 -18 62 -11 92L13 92C20 62 24 30 20 2C8 -6 -8 -6 -20 2Z', I, 3, G, [['M-8 -2C-10 32 -7 62 -4 94M7 -2C10 32 8 62 5 94', I[0], 3], ['M-14 10C-16 34 -12 60 -8 82M-2 6C-3 34 -1 62 0 84', I[6], 1.8]], 7, 3); for (const y of [22, 66]) { line(`M-22 ${y}C-8 ${y + 7} 8 ${y + 7} 22 ${y}`, C[0], 8); line(`M-22 ${y}C-8 ${y + 7} 8 ${y + 7} 22 ${y}`, C[3], 5); line(`M-20 ${y - 1}C-8 ${y + 5} 4 ${y + 5} 12 ${y + 3}`, C[5], 1.3); } stud(0, 47, 4, G); }, 0.62); };

// ---------- head: drawn four times life size, the origin on the bridge between the eyes ----------
function face(t) {
  ff('M-74 -70C-82 -20 -74 40 -56 84L40 96C58 80 66 60 65 42C70 30 64 14 58 4C64 -8 66 -22 62 -40L56 -80Z', SKIN, 3, [
    ['M-80 -80V100H-36C-46 60 -40 26 -28 8C-34 -14 -36 -40 -30 -80Z', SKIN[2]], // the side plane
    ['M-36 34C-20 28 2 26 14 36C8 54 -6 70 -16 100H-60Z', SKIN[2]], ['M-28 22C-14 16 4 18 14 27C2 24 -14 26 -28 32Z', SKIN[5]], // cheekbone, and the hollow under it
    ['M22 -14C18 2 18 18 14 34C20 42 30 44 38 42L36 10L30 -14Z', SKIN[2]], ['M31 -12C34 4 41 20 50 32C48 40 42 42 37 40C36 22 31 6 27 -10Z', SKIN[5]], ['M33 -6C37 10 42 22 47 31', SKIN[6], 2.4], ['M18 38C24 34 28 42 36 42C42 44 48 42 51 36', SKIN[0], 2.6],
    ['M52 -4C58 4 62 16 62 30L70 30V-10Z', SKIN[2]]], 9, 0);
  g.save(); g.globalAlpha = 0.62; fill(outfit.crowned ? 'M-30 -40H48V-6C46 -5 44 -4 40 -2C32 4 24 2 14 6C-8 12 -20 8 -30 12Z' : 'M-90 -90H80V-4C64 -2 52 -8 40 -2C32 4 24 2 14 6C-8 12 -30 6 -90 26Z', '#2a0c1c'); g.restore(); // shade of the hat
  // eyes
  const eye = (x, y, w, h, r) => at(x, y, 1, () => {
    fill(`M${-w * 1.16} ${-h * 0.5}C${-w * 0.5} ${-h * 1.9} ${w * 0.7} ${-h * 1.6} ${w * 1.14} ${h * 0.5}C${w * 0.5} ${h * 1.55} ${-w * 0.5} ${h * 1.5} ${-w * 1.16} ${-h * 0.5}Z`, '#3a141a');
    const E = new Path2D(`M${-w} ${-h * 0.3}C${-w * 0.5} ${-h * 1.05} ${w * 0.5} ${-h * 0.9} ${w} ${h * 0.55}C${w * 0.4} ${h * 1.1} ${-w * 0.5} ${h * 1.05} ${-w} ${-h * 0.3}Z`); g.save(); g.clip(E); g.fillStyle = '#d8c8bc'; g.fill(E); fill(`M${-w} ${-h * 2}H${w}V${h * 0.1}C${w * 0.3} ${-h * 0.5} ${-w * 0.5} ${-h * 0.5} ${-w} 0Z`, '#a08488'); dot(r, -0.5, h * 1.12, '#2a0808'); dot(r, 0.4, h * 0.92, '#8a3414'); dot(r + h * 0.1, h * 0.36, h * 0.5, '#ffb04a'); dot(r, -0.4, h * 0.42, '#0c0406'); dot(r - h * 0.36, -h * 0.38, h * 0.24, '#ffffff'); g.restore();
    line(`M${-w * 1.24} ${-h * 0.55}C${-w * 0.5} ${-h * 1.35} ${w * 0.5} ${-h * 1.15} ${w * 1.12} ${h * 0.66}`, '#0b0408', 3.6); line(`M${-w * 0.8} ${h * 0.75}C${-w * 0.2} ${h * 1.3} ${w * 0.4} ${h * 1.3} ${w * 0.9} ${h * 0.8}`, SKIN[1], 1.8); });
  eye(-7, 2, 20, 5.6, 4); eye(45, 2, 11.5, 5.2, 2);
  line('M-24 -10C-12 -16 4 -14 14 -4M38 -6C44 -12 52 -12 57 -9', '#1c0810', 2.2); // the fold of the lid
  fill('M-40 -20C-26 -34 -4 -32 20 -13L19 -5C0 -18 -20 -23 -40 -20Z', HAIR[1]); fill('M34 -5C42 -18 52 -26 62 -24L61 -18C52 -18 44 -12 36 -3Z', HAIR[1]); line('M-34 -21C-20 -28 -4 -26 14 -14M40 -11C46 -18 52 -21 59 -21', HAIR[4], 1.6);
  line('M24 -14L22 -6M29 -15L30 -7', '#24101a', 2.2); line('M-22 -36L-14 -18M-9 12C-6 22 -2 30 4 40', '#e8a890', 3); line('M-20 -36L-12 -18M-7 12C-4 22 0 30 6 40', SKIN[1], 1.4); // the frown, and an old cut across the eye
  glow(-3, 2, 24, EMBER, 0.2 + 0.05 * Math.sin(t * 3)); glow(47, 2, 18, EMBER, 0.16);
}
// The kasa, seen a little from below. Origin at the middle of its rim.
const RX = 80, up = (x, y0 = 0) => y0 - 12 * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2));
function under() { if (outfit.crowned) return; ff(ball(0, 0, RX, 12.5), deep(STRAW, 0.62, '#1a0a14'), 3, [[Array.from({ length: 25 }, (_, i) => `M0 -14L${Math.cos(i * 0.2618) * RX} ${Math.sin(i * 0.2618) * 13}`).join(''), '#150a10', 1.6], [ball(0, 0, RX * 0.72, 8.6), '#150a10', 1.4]], 4, 1.4); }
const kasa = (...a) => outfit.crowned || wear('helm', () => kasaOwn(...a)); function kasaOwn() {
  const X = (a, q) => Math.cos(a) * RX * q, prof = (q) => -50 * (0.62 * (1 - q) + 0.38 * Math.pow(1 - q, 2.6)), Y = (a, q) => prof(q) - 12 * Math.sin(a) * q, arc = (q, a0 = 0, a1 = Math.PI) => { const l = []; for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; l.push([X(a, q), Y(a, q)]); } return l; }, L = [], R = []; for (let i = 0; i <= 14; i++) { const q = 1 - i / 14; L.push([-RX * q, prof(q)]); R.push([RX * (1 - q), prof(1 - q)]); }
  const rib = [], dark = [], lit = [], ring = []; for (let i = 0; i < 260; i++) { const a = 0.04 + noise(i) * 3.06, q = 0.1 + noise(i + 300) * 0.86, l = 0.04 + noise(i + 600) * 0.1, p = `M${X(a, q)} ${Y(a, q)}L${X(a, q + l)} ${Y(a, q + l)}`; (noise(i + 900) > 0.5 ? dark : lit).push(p); }
  for (let i = 1; i < 12; i++) { const a = i * Math.PI / 12; rib.push('M' + J([0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9, 1].map((q) => [X(a, q), Y(a, q)]))); } for (const q of [0.24, 0.43, 0.62, 0.81]) ring.push('M' + J(arc(q)));
  ff(`M${J([...L, ...R, ...arc(1).slice(1, -1)])}Z`, STRAW, 3, [[`M${J([[0, -54], [8, -36], [22, -8], [RX, 6], [RX, -60]])}Z`, STRAW[2]], [`M${J([[0, -54], [40, -30], [50, -6], [RX, 6], [RX, -60]])}Z`, mix(STRAW[1], STRAW[2], 0.4)],
    [dark.join(''), STRAW[1], 0.8], [lit.join(''), STRAW[5], 0.7], [ring.join(''), STRAW[0], 2], [ring.join(''), STRAW[4], 0.8], [rib.join(''), STRAW[0], 1.7], [rib.slice(5).join(''), STRAW[5], 0.8],
    ['M-62 -4L-52 -12L-44 -9L-47 -17L-38 -20L-34 -13L-42 -5L-50 -2Z', STRAW[1]], ['M-60 -5L-50 -12M-54 -3L-42 -12M-47 -3L-36 -16', STRAW[0], 1.2]], 5, 1.4);
  const rim = `M${J(arc(1))}`; line(rim, STRAW[0], 5.4); line(rim, STRAW[3], 3.6); g.save(); g.setLineDash([1.6, 2.6]); line(rim, STRAW[1], 3.4); g.restore(); line(`M${J(arc(0.985, 1.3))}`, STRAW[6], 0.9);
  for (let i = 0; i < 26; i++) { const a = 0.06 + noise(i + 40) * 3.02, s = noise(i + 80); line(`M${X(a, 0.98)} ${Y(a, 0.98)}l${(noise(i + 20) - 0.5) * 5 + Math.cos(a) * 4} ${1.5 + s * 4.5}`, STRAW[s > 0.5 ? 4 : 2], 0.9); } // loose straws
  // cap, cord and bead at the point
  ff('M-9 -42C-6 -48 -3 -52 0 -53C3 -52 6 -48 9 -42C4 -39 -4 -39 -9 -42Z', LAC, 3, [['M-9 -43C-4 -40 4 -40 9 -43', GOLD[4], 2]], 2, 1.2); ff('M-2.500 -51L0 -60L2.500 -51Z', GOLD, 4, [], 1.2, 1);
  g.save(); g.clip(new Path2D(`M${J([...L, ...R, ...arc(1).slice(1, -1)])}Z`)); g.globalAlpha = 0.3; for (const [x, y, a, b] of [[-58, -10, 22, 5], [20, -16, 26, 5], [52, -8, 20, 6], [-10, -34, 12, 5]]) { fill(ball(x, y, a, b), '#3a2016'); } g.restore(); // rain and road dust
}

function draw(t) {
  const DL = deep(LAC, 0.42), DN = deep(NAVY, 0.42), DG = deep(GOLD, 0.36), DI = deep(IRON, 0.35), DC = deep(CLOTH, 0.4), DR = deep(ROPE, 0.4), wind = Math.sin(t * 2) * 0.35;
  // scarf tails, far back
  tail(2, -244, 176, 19, -8, 13, 0.6 + wind, CLOTH, 2); tail(4, -240, 150, 18, 40, 12, 2.6 + wind, CLOTH, 3);
  // the sheathed second sword runs behind his hips
  const saya = 'M-112 -102C-60 -132 -10 -150 44 -162'; line(saya, '#050409', 15); line(saya, IRON[1], 12.4); line('M-111 -104C-60 -134 -10 -152 44 -164', IRON[3], 5); line('M-108 -107C-60 -136 -12 -153 40 -165', IRON[6], 1.4); at(-112, -102, 1, () => plate('M-12 -7L10 -7V7L-12 7C-16 3 -16 -3 -12 -7Z', GOLD, 3, GOLD, [], 3, 1.6), -0.52); for (const [x, y] of [[-78, -121], [-70, -125]]) at(x, y, 1, () => plate('M-2.500 -7.500H2.500V7.500H-2.500Z', GOLD, 3, GOLD, [], 2, 1), -0.45);
  // far leg, then near leg
  step([18, -150], [82, -20], pose.far, pose.fl, () => { shin([66, -80], [82, -18], DI, DG, deep(HIDE, 0.35), DL); hakama([18, -156], [70, -46], DN, DG, 0.64); }, () => foot(84, DN, DR, DL, 0.9));
  step([-16, -150], [-68, -20], pose.near, pose.nl, () => { shin([-54, -80], [-68, -18], IRON, GOLD, HIDE, LAC); hakama([-16, -156], [-58, -42], NAVY, GOLD, 0.7); }, () => foot(-68, NAVY, ROPE, LAC, 0.96));
  // skirt of armour: far, front, side
  const sway = (pose.near - pose.far) * 5; lames([[20, -160], [38, -160], [50 - sway, -116], [27 - sway, -112]], 4, 4, DL, DG, 3, 2); lames([[-4, -160], [22, -160], [28 - sway * 0.5, -106], [-7 - sway * 0.5, -106]], 4, 5, LAC, GOLD, 3, 3); lames([[-35, -160], [-6, -160], [-9 + sway * 0.6, -100], [-48 + sway * 0.6, -106]], 4, 6, LAC, GOLD, 3, 3);
  // body under the armour, then the cuirass, all leaning into the fight
  const lean = 0.07 + strike(-0.07, 0.1); turn(0, -156, lean);
  ff('M-46 -234C-30 -248 40 -250 56 -232C58 -206 44 -184 40 -158L-36 -158C-38 -184 -52 -206 -46 -234Z', NAVY, 2, [['M-14 -250L14 -214L40 -248', NAVY[5], 3]], 8);
  lames([[-46, -210], [52, -210], [33, -164], [-31, -164]], 4, 13, LAC, GOLD, 3, 6);
  plate('M-46 -232C-34 -238 -24 -232 -16 -226C0 -216 24 -216 36 -228C42 -234 50 -234 54 -228C56 -218 55 -208 53 -202C24 -192 -22 -192 -47 -202C-50 -212 -50 -224 -46 -232Z', LAC, 3, GOLD, [['M26 -240C32 -220 30 -200 24 -190H70V-240Z', LAC[2]], ['M-40 -224C-42 -216 -41 -210 -39 -206', LAC[6], 1.8], ['M-40 -207C-30 -203 -22 -204 -17 -209C-14 -213 -19 -217 -22 -213C-23 -210 -19 -209 -18 -212M-22 -206C-30 -209 -36 -213 -34 -218C-31 -221 -28 -216 -31 -215M52 -207C46 -203 41 -204 39 -209C38 -213 43 -215 44 -211M44 -206C48 -210 50 -214 47 -218', GOLD[4], 1.3]], 8, 2.8);
  for (const [a, b] of [[[-44, -222], [-20, -238]], [[50, -220], [34, -238]]]) strap(`M${a}L${b}`, 7, HIDE, GOLD[4]);
  // the crest: a rising sun between two crescent horns
  at(12, -203, 1, () => { ff('M-22 -13C-20 4 -10 12 0 12C10 12 20 4 22 -13C16 -2 9 3 0 3C-9 3 -16 -2 -22 -13Z', GOLD, 4, [['M-19 -5C-14 5 -8 9 0 9', GOLD[6], 1.2]], 2.6, 1.2); for (let i = 0; i < 9; i++) at(0, -2, 1, () => ff('M-2.200 -5L0 -12L2.200 -5Z', GOLD, 4, [], 0.8, 0.8), -1.7 + i * 0.425); ff(ball(0, -2, 6.4), GOLD, 3, [], 2, 1.1); gem(0, -2, 4.2, 4.6, CLOTH, EMBER); });
  // sash, rope and knot
  ff('M-33 -172C-14 -162 18 -162 35 -172L38 -156C20 -146 -16 -146 -36 -156Z', NAVY, 3, [['M-40 -163C-14 -153 20 -153 43 -163M-34 -168l6 14M-20 -164l5 14M28 -163l-4 14', NAVY[1], 1.5], ['M-36 -168C-14 -158 10 -158 24 -161', NAVY[5], 1.3]], 5, 1.3); strap('M-35 -160C-14 -150 20 -150 38 -160', 4.6, GOLD, GOLD[6]);
  for (const [x, l, a] of [[-10, 34, 0.16], [-4, 40, -0.06]]) at(x, -152, 1, () => { line(`M0 0C-3 ${l * 0.4} 3 ${l * 0.6} 0 ${l}`, GOLD[0], 4.4); line(`M0 0C-3 ${l * 0.4} 3 ${l * 0.6} 0 ${l}`, GOLD[3], 2.8); ff(`M-3 ${l}H3L4.500 ${l + 13}L-4.500 ${l + 13}Z`, CLOTH, 3, [[`M-1.500 ${l + 3}V${l + 14}M1.500 ${l + 3}V${l + 14}`, CLOTH[1], 0.9]], 1.6, 1); line(`M-3 ${l + 2}H3`, GOLD[4], 2.4); }, a + sway * 0.02); ff('M-14 -158C-18 -152 -14 -146 -7 -147C0 -146 5 -152 0 -158C-4 -161 -10 -161 -14 -158Z', GOLD, 3, [['M-12 -156L-1 -149M-2 -157L-12 -149', GOLD[1], 1.4]], 2.4, 1.2);
  // far arm: his other hand holds the hip sword at its mouth, thumb on the guard
  arm([62, -224], [84, -182], [50, -164], DN, DI, DG, DL);
  at(47, -163, 0.86, () => { ff('M-5 -20L5 -20L5 -66L-5 -66Z', ROPE, 3, [], 2, 1.2); for (let i = 0; i < 6; i++) { const y = -20 - i * 7.6; line(`M-5 ${y}L5 ${y - 7.6}M5 ${y}L-5 ${y - 7.6}`, NAVY[0], 4); line(`M-5 ${y}L5 ${y - 7.6}M5 ${y}L-5 ${y - 7.6}`, NAVY[4], 2.2); } plate('M-7 -64H7V-73C3 -77 -3 -77 -7 -73Z', GOLD, 3, GOLD, [], 2, 1); plate('M-7 2H7V-12H-7Z', IRON, 3, GOLD, [], 2, 1.2); plate('M-14 -20C-6 -23 6 -23 14 -20V-14C6 -11 -6 -11 -14 -14Z', IRON, 3, GOLD, [], 2, 2); }, 1.38);
  grip(44, -161, 0.6, 1.38, deep(SKIN, 0.25)); at(50, -168, 1, () => plate('M-8 -6C0 -9 8 -7 11 -2L8 4C2 2 -4 2 -9 4Z', DI, 3, DG, [], 2, 1.3), 0.3);
  at(66, -234, 1, () => { lames([[-17, -6], [17, -6], [27, 46], [-19, 50]], 4, 5, DL, DG, 3, 4, [DI, DR], 4); plate('M-19 -7C-14 -15 6 -17 14 -14C20 -16 26 -18 34 -17C27 -11 24 -6 22 2C8 6 -8 6 -20 2Z', DI, 3, DG, [['M29 -16C22 -12 19 -6 18 2', DI[1], 2.6], ['M-12 -8C-4 -11 4 -12 10 -10', DI[5], 1.2]], 4, 2.4); }, -0.22);
  // neck, hair and head
  for (const [x0, y0, x1, y1, b, w, s] of [[6, -264, -58, -240, 9, 8, 1], [4, -262, -70, -256, -7, 7, 2], [4, -258, -44, -226, 9, 7, 2], [2, -262, -54, -250, 3, 5, 3]]) lock(HAIR, x0, y0 + 2, x1, y1 + wind * 3, b, w, s);
  at(17, -274, 1, under, 0.06);
  ff('M-2 -262L-6 -232L36 -232L30 -256Z', SKIN, 1, [], 4);
  at(20, -276, 0.27, () => { face(t);
    for (const [x0, y0, x1, y1, b, w, s] of [[-66, -60, -70, 70, 12, 26, 1], [-52, -60, -54, 78, -8, 22, 2], [-42, -60, -38, 60, -9, 15, 1], [-36, -56, -24, 34, -7, 8, 3], [58, -44, 68, 30, 4, 9, 1]]) lock(HAIR, x0, y0, x1, y1, b, w, s); });
  for (const [d, w] of [['M2 -281C0 -272 1 -266 6 -258', 1], ['M37 -280C38 -274 37 -270 35 -264', 0.8]]) { line(d, LAC[0], 3.6 * w); line(d, LAC[4], 2 * w); }
  // scarf: the wrap round the neck, then the fold drawn up over nose and mouth
  ff('M-31 -238C-27 -250 0 -254 14 -252C32 -254 47 -247 49 -236C47 -228 38 -222 30 -219L22 -213L14 -216L2 -212L-8 -217C-20 -222 -30 -228 -31 -238Z', CLOTH, 2, [['M20 -254C34 -244 32 -228 24 -210H56V-254Z', CLOTH[1]], [crease(-30, -236, -8, -216, 24, -218, 3.4), CLOTH[0]], [crease(-6, -224, 20, -216, 48, -236, 2.6), CLOTH[0]], [crease(-27, -231, -10, -220, 10, -218, 1.4), CLOTH[4]], [crease(4, -226, 18, -222, 30, -226, 1.2), CLOTH[4]], [crease(-18, -232, 2, -224, 22, -226, 1.6), CLOTH[1]]], 6, 1.4);
  ff('M-27 -247C-16 -259 4 -254 14 -250C28 -248 42 -251 46 -244C45 -235 30 -227 14 -228C-4 -229 -25 -233 -27 -247Z', CLOTH, 3, [['M26 -252C31 -244 29 -236 23 -226H50V-252Z', CLOTH[2]], [crease(-26, -246, 0, -232, 26, -236, 2.6), CLOTH[1]], [crease(4, -240, 24, -233, 45, -244, 2.4), CLOTH[1]], [crease(-20, -238, -2, -230, 16, -230, 1.8), CLOTH[1]], [crease(-23, -243, -4, -231, 14, -234, 1.3), CLOTH[5]], [crease(-16, -249, 0, -243, 16, -244, 1.2), CLOTH[5]], [crease(8, -231, 20, -229, 32, -235, 1), CLOTH[4]], [crease(-25, -248, -22, -240, -15, -234, 1.2), CLOTH[0]]], 5, 1.3);
  ff('M-3 -268C4 -264 16 -263 24 -266C28 -270 33 -270 36 -265C38 -262 37 -258 36 -255C37 -250 34 -244 28 -240C16 -236 2 -240 -7 -248C-8 -256 -6 -263 -3 -268Z', CLOTH, 3, [['M25 -267C22 -258 24 -250 16 -236H44V-270Z', CLOTH[2]], ['M25 -264C24 -258 27 -254 34 -254L36 -240L22 -238C26 -246 22 -254 22 -262Z', CLOTH[1]], [crease(-7, -260, 6, -248, 28, -256, 1.8), CLOTH[1]], [crease(-7, -254, 6, -241, 27, -247, 1.9), CLOTH[1]], [crease(2, -266, 12, -258, 27, -264, 1.4), CLOTH[1]], [crease(-6, -248, 4, -240, 18, -240, 1.5), CLOTH[0]], [crease(-5, -258, 5, -247, 18, -251, 1), CLOTH[5]], [crease(-5, -251, 4, -241, 14, -243, 0.8), CLOTH[5]], [crease(0, -264, 8, -258, 18, -260, 0.8), CLOTH[5]], ['M-3 -267C4 -263 16 -262 24 -265C28 -269 32 -269 35 -265', CLOTH[6], 1.1], [crease(29, -267, 33, -262, 31, -256, 1), CLOTH[5]], [crease(28, -251, 33, -249, 34, -252, 0.8), CLOTH[4]]], 4.5, 1.3);
  at(17, -274, 1, kasa, 0.06);
  // near arm and the blade
  const r = strike(-2.55, -0.62) + pose.near * 0.14, H = [2, -160];
  turn(-44, -230, r); arm([-46, -228], [-66, -178], [-6, -164], NAVY, IRON, GOLD, LAC); at(H[0], H[1], 1, () => katana(t), 2.3); grip(H[0], H[1], 0.74, 2.3, SKIN); at(H[0] - 6, H[1] - 6, 1, () => plate('M-9 -8C0 -11 8 -9 11 -3L8 6C2 4 -4 5 -9 7C-12 2 -12 -4 -9 -8Z', IRON, 3, GOLD, [], 3, 1.6), 0.5); done();
  // the great shoulder guard, riding on the arm
  turn(-40, -238, cl(r, -1.1, 0.3) * 0.7); at(-50, -238, 1, () => { lames([[-22, -4], [21, -8], [27, 58], [-36, 62]], 5, 7, LAC, GOLD, 3, 6, [IRON, ROPE], 5);
    plate('M-27 3C-31 -8 -35 -18 -44 -27C-30 -27 -20 -24 -12 -22C2 -25 16 -22 24 -13L26 1C10 8 -12 10 -27 3Z', IRON, 3, GOLD, [['M-40 -25C-30 -20 -24 -10 -22 2', IRON[1], 3], ['M-14 -4C-8 -1 0 -2 3 -7C4 -11 -1 -14 -4 -10C-5 -7 -1 -6 0 -9M-2 -2C6 -1 14 -4 14 -10C12 -14 8 -10 11 -8', GOLD[4], 1.3], ['M-22 -20C-8 -21 4 -22 15 -17', IRON[6], 1.4]], 6, 2.8); stud(-19, 0, 2.2, GOLD); stud(20, -3, 2.2, GOLD); }, 0.2); done(); done();
}
export const hero = { size: [560, 560], air: ['#ffe2b0', '#0a1038', '#ffc9a0'], draw };
export const dye = { L: [LAC], D: [NAVY, IRON, CLOTH], T: [GOLD], H: [STEEL] }; // what shop items may recolour: main, dark, trim, light, glow
