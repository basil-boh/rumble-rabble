// The Ranger: a woodland huntress at full draw. Leaf scale and leather, gold filigree, a carved recurve longbow.
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, stud, gem, cloth, upper, fore, thigh, calf, grip, pose, turn, done, strike, step, g, wear, outfit } from './mobkit.js';
const GREEN = ramp('#05140e', '#1f5c38', '#86d488'), SCALE = ramp('#04130f', '#1d5540', '#7ad0a2'), LEATHER = ramp('#1c0d07', '#70442a', '#c89660'), DARK = ramp('#120907', '#43291c', '#946a46'), GOLD = ramp('#4a2606', '#c08a2a', '#ffe08a'), WOOD = ramp('#200e08', '#7a4826', '#d79c5c'), STEEL = ramp('#1c2230', '#8494a8', '#eaf4fa');
const SKIN = ramp('#5e2418', '#e2a37e', '#ffe4c8'), HAIR = ramp('#34100a', '#a5411c', '#f7a052'), LIME = ramp('#0a4210', '#3ecb3a', '#d8ffa0');
const inside = (d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); };
const bez = (P, u) => { const v = 1 - u, c = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], e = [v * v, 2 * v * u, u * u], q = (i) => P.reduce((s, p, j) => s + p[i] * c[j], 0), w = (i) => [0, 1, 2].reduce((s, j) => s + (P[j + 1][i] - P[j][i]) * e[j], 0); return [q(0), q(1), Math.atan2(w(1), w(0))]; };
const join = (l) => l.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L');
// One soft lock of hair along a curve, thin at both ends.
const lock = (P, w, t = 3, S = HAIR, root = 0.25) => { const A = [], B = [], M = [], n = 18; for (let i = 0; i <= n; i++) { const u = i / n, [x, y, a] = bez(P, u), o = w * 0.5 * Math.max(root * (1 - u) * (1 - u), Math.pow(Math.sin(Math.PI * Math.pow(u, 0.6)), 0.8) || 0), s = Math.sin(a), c = Math.cos(a); A.push([x + s * o, y - c * o]); B.push([x - s * o, y + c * o]); M.push([x + s * o * 0.3, y - c * o * 0.3]); } ff('M' + join([...A, ...B.reverse()]) + 'Z', S, t, [['M' + join(M.slice(3, 15)), S[Math.min(6, t + 2)], w * 0.1], ['M' + join(B.reverse().slice(2, 16)), S[Math.max(0, t - 2)], w * 0.16]], w * 0.24, Math.max(0.7, w * 0.06)); };
// A leaf standing up from its root, with veins; rim makes it a plate of armour.
const leaf = (x, y, r, h, w, S, t = 3, rim, k = 1) => at(x, y, 1, () => { const d = `M0 0C${-w * 0.7} ${-h * 0.08} ${-w * 0.72} ${-h * 0.5} 0 ${-h}C${w * 0.72} ${-h * 0.5} ${w * 0.7} ${-h * 0.08} 0 0Z`, v = [0.2, 0.38, 0.56].map((q) => `M0 ${-h * q}L${-w * 0.42} ${-h * (q + 0.16)}M0 ${-h * q}L${w * 0.42} ${-h * (q + 0.16)}`).join(''); const more = [[`M0 0V${-h}H${w}V0Z`, S[Math.max(0, t - 1)]], [v, S[Math.max(0, t - 2)], h * 0.022 + 0.3], [`M0 0V${-h * 0.94}`, rim ? rim[4] : S[Math.min(6, t + 2)], h * 0.026 + 0.3]]; rim ? ff(d, S, t, [...more, [d, S[0], h * 0.06 + 3], [d, rim[3], h * 0.045 + 1.7], [d, rim[5], h * 0.012 + 0.5]], h * 0.09, 0.6 + h * 0.012) : ff(d, S, t, more, h * 0.08, 0.5 + h * 0.012); }, r, k);
const fil = (d, w = 1.2) => { line(d, '#1c0d05', w + 1.3); line(d, GOLD[4], w); g.save(); g.translate(-0.25, -0.3); line(d, GOLD[6], w * 0.35); g.restore(); };

const INK_ = '#120608', ROYAL = ramp('#2a020a', '#b01226', '#ff6a58'); // the last set's cape
const cloak = (...a) => wear('back', () => cloakOwn(...a)); function cloakOwn(t) { // blown back, torn at the hem
  const king = outfit.worn?.n === 5, C = king ? ROYAL : GREEN, s = Math.sin(t * 1.3) * 3, H = [[-20, -30], [-36, -46], [-48, -10], [-68, -44], [-80, -20], [-92, -58], [-126, -12], [-124, -62], [-150, -50], [-152, -88], [-190, -68], [-180, -104], [-212, -134]].map(([x, y], i) => [x - s * i / 12, y + s * i / 14]), n = H.length - 1, top = (u) => [22 - 62 * u, -236 + 6 * u], C1 = (u) => [6 - 72 * u, -160 - 18 * u], C2 = (u) => [H[0][0] + (H[n][0] - H[0][0]) * u * 0.62 + 4, -96 - 28 * u];
  const d = `M${top(0)}C${C1(0)} ${C2(0)} ${H[0]}` + H.slice(1).map(([x, y], i) => `Q${(H[i][0] + x) / 2 + (i % 2 ? 7 : -3)} ${(H[i][1] + y) / 2 - (i % 2 ? 1 : 7)} ${x} ${y}`).join('') + `C${C2(1)} ${C1(1)} ${top(1)}Z`, F = [];
  const fold = (u, v, x, y, w, c) => { const a = top(u), b = C1(u), e = C2(u); F.push([`M${top(v)}C${C1(v)} ${e[0] + w} ${e[1] - w * 0.3} ${x + w * 0.8} ${y - w * 0.2}L${x} ${y}C${e} ${b} ${a}Z`, c]); };
  H.forEach((p, i) => { if (!i || i === n) return; const u = i / n; if (i % 2) { fold(u, u - 0.02, p[0] - 4, p[1] + 4, 21, C[1]); fold(u, u - 0.01, p[0] - 1, p[1] + 4, 11, C[0]); } else { fold(u, u - 0.03, p[0] - 4, p[1] + 6, 10, C[3]); fold(u - 0.01, u - 0.02, p[0] + 1, p[1] + 6, 3.4, C[4 + (i > 5)]); } });
  F.push([d, '#04100b', 9], [d, GOLD[3], 6], [d, GOLD[5], 2]);
  if (king) { // embroidery in gold: a second hem line, and leaves above it
    const up = (i, k) => { const b = C2(i / n), l = Math.hypot(b[0] - H[i][0], b[1] - H[i][1]); return [H[i][0] + (b[0] - H[i][0]) / l * k, H[i][1] + (b[1] - H[i][1]) / l * k]; }, hem = 'M' + join(H.map((_, i) => up(i, i % 2 ? 9 : 21))); F.push([hem, C[0], 4.5], [hem, GOLD[3], 2.8], [hem, GOLD[5], 1]);
  }
  ff(d, C, king ? 3 : 2, F, 9, 1.3); for (let i = 2; i < n; i += 2) { const [x, y] = H[i], u = i / n, b = C2(u), a = Math.atan2(b[0] - x, y - b[1]); leaf(x + Math.sin(a) * 15, y - Math.cos(a) * 15, a, king ? 24 : 16, king ? 12 : 8, GOLD, king ? 4 : 3); }
  if (king) for (let i = 1; i < n; i += 2) { const [x, y] = H[i], b = C2(i / n), r = Math.atan2(b[0] - x, y - b[1]), P = (k) => [x + Math.sin(r) * k, y - Math.cos(r) * k]; for (const q of [-0.85, 0.85]) leaf(...P(26), r + q, 15, 8, GOLD, 4); leaf(...P(26), r, 24, 10, GOLD, 4); ff(ball(...P(26), 2.6), LIME, 4, [], 1, 0.9); }
}
function quiver() {
  if (outfit.look.back?.n === 5) return; // the last set brings a great quiver of its own
  at(-48, -218, 1, () => {
    const A = [[-15, -0.2, 50], [-9, -0.1, 58], [-3, -0.03, 54], [4, 0.05, 61], [10, 0.13, 52], [15, 0.22, 46]], F = ramp('#0f3a20', '#59b566', '#e2ffc6'), W = ramp('#5a4a34', '#dccfae', '#fffbe8');
    for (const [i, [x, a, l]] of A.entries()) at(x * 0.75, -26, 1, () => { const S = i % 2 ? W : F; line(`M0 0V${-l}`, '#1a0b06', 3.4); line(`M0 0V${-l}`, WOOD[4], 1.9); for (const q of [-1, 1]) ff(`M0 ${-l + 28}C${q * 9} ${-l + 24} ${q * 9} ${-l + 10} ${q * 7} ${-l + 1}L0 ${-l + 8}Z`, S, q < 0 ? 4 : 2, [[`M0 ${-l + 22}L${q * 9} ${-l + 15}M0 ${-l + 17}L${q * 9} ${-l + 10}`, S[1], 0.8]], 2, 0.9); ff(`M-1.700 ${-l + 7}V${-l - 3}L0 ${-l - 1}L1.700 ${-l - 3}V${-l + 7}Z`, GOLD, 4, [], 0.6, 0.7); }, a);
    ff('M-17 -30C-8 -26 8 -26 17 -30L13 62C6 68 -6 68 -11 62Z', LEATHER, 3, [['M6 -30H20V70H3Z', LEATHER[1]], ['M-14 -8L12 34M13 -8L-12 34', DARK[1], 2], ['M-14 -9L12 33M13 -9L-12 33', LEATHER[5], 0.8]], 6);
    fil('M0 38C-9 28 -8 14 0 4C8 14 9 28 0 38M0 4V38M-1 40C-10 44 -9 54 0 56C9 54 10 44 1 40'); gem(0, 21, 3.4, 5.5, LIME);
    plate('M-19 -34C-8 -28 8 -28 19 -34L18 -18C8 -12 -8 -12 -18 -18Z', DARK, 3, GOLD, [['M-14 -23Q-9 -29 -5 -22T4 -21T13 -24', GOLD[4], 1.2]], 3, 2); }, -0.52);
}
// Tall laced boots with leaf greaves.
const shoe = (x, S, D, R) => at(x, 0, 1, () => { ff('M-10 -42C-4 -45 6 -45 11 -40C10 -34 9 -30 10 -26C12 -16 22 -13 33 -7C39 -4 41 -1 40 2L-12 2C-15 -6 -14 -18 -10 -42Z', S, 3, [['M10 -22C6 -12 10 -4 18 3L44 3V-12Z', S[2]], ['M-12 -7C-4 -5 2 -9 7 -15', S[1], 1.3], ['M2 -28C8 -18 18 -12 30 -7', S[5], 1.4], ['M9 -19L14 -23M13 -15L18 -18M18 -12L22 -15', D[0], 1.6], ['M-14 0.500H42', D[1], 3.6]], 5); plate('M22 -11C31 -10 40 -5 42 2H26C28 -3 26 -7 22 -11Z', S, 2, R, [], 2, 1.3); strap('M-13 -14C-5 -11 4 -13 10 -21', 3.4, D); stud(-2, -12.5, 2, R); leaf(-3, -44, Math.PI + 0.12, 22, 13, S, 2, R); leaf(6, -43, Math.PI - 0.2, 18, 11, S, 3, R); ff('M-12 -46C-5 -42 5 -42 12 -45L12 -38C5 -35 -5 -35 -12 -39Z', S, 4, [['M-12 -40C-5 -36 5 -36 12 -39', R[4], 1.6]], 2, 1.1); });
function leg(hip, knee, ankle, near) {
  const k = near ? 0 : 0.42, T = deep(DARK, k), B = deep(LEATHER, k), G = deep(SCALE, k), R = deep(GOLD, k), D = deep(DARK, k);
  step(hip, ankle, near ? pose.near : pose.far, near ? pose.nl : pose.fl, () => {
    along(knee, ankle, 100, () => { calf(B);  }, 0.62);
    along(hip, knee, 100, () => { thigh(T); line('M-4 -4C-2 30 -4 60 -3 100', T[1], 1.4); line('M-1 -4C1 30 -1 60 0 100', T[5], 0.8); }, 0.7);
    along(knee, ankle, 100, () => { ff('M-19 -14C-6 -8 6 -8 17 -14L19 8C6 14 -10 14 -24 8Z', D, 3, [['M-22 2C-8 8 8 8 18 2', B[4], 1.2]], 4, 1.4); }, 0.58);
    const a = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]) - Math.PI / 2, dx = near ? 0 : 3; // greave: three leaves down the shin
    leaf(knee[0] - 5 + dx, knee[1] + 8, a + Math.PI + 0.1, 44, 14, G, 2, R); leaf(knee[0] + 9 + dx, knee[1] + 8, a + Math.PI - 0.04, 44, 13, G, 1, R); leaf(knee[0] + 3 + dx, knee[1] + 4, a + Math.PI, 58, 17, G, 3, R);
    leaf(knee[0] + 3 + dx, knee[1] + 13, a + 0.06, 31, 23, G, 4, R); gem(knee[0] + 3 + dx, knee[1] + 9, 3.6, 5, near ? LIME : deep(LIME, 0.3));
    if (near) { const at0 = [hip[0] + (knee[0] - hip[0]) * 0.62, hip[1] + (knee[1] - hip[1]) * 0.62]; at(at0[0], at0[1], 1, () => { strap('M-15 -3C-5 2 6 2 16 -4', 5, LEATHER, LEATHER[6]); }, 0.16); }
  }, () => shoe(ankle[0], B, D, R));
}
const knife = (x, y, r, k = 1) => at(x, y, k, () => { ff('M-5 0H5L4 26L0 34L-4 26Z', DARK, 3, [['M0 0V34H8V0Z', DARK[1]], ['M-2 4V24', LEATHER[5], 0.8]], 2, 1.1); plate('M-5 25L5 25L0 36Z', DARK, 3, GOLD, [], 1, 1); ff('M-2.800 -17H2.800L3.200 -2H-3.200Z', GREEN, 4, [['M-3 -14L3 -11M-3 -10L3 -7M-3 -6L3 -3', GOLD[5], 1]], 1.2, 1); ff('M-9 -4C-4 -2 4 -2 9 -4L6 2H-6Z', GOLD, 4, [], 1.4, 1); ff('M0 -23L4 -18L0 -14L-4 -18Z', GOLD, 4, [], 1.2, 1); }, r);

const TORSO = 'M-31 -234C-16 -246 22 -248 40 -235C46 -220 43 -204 37 -192C31 -180 26 -174 26 -164L35 -142L-33 -142L-24 -164C-24 -176 -30 -188 -32 -206C-34 -220 -35 -230 -31 -234Z';
function body() {
  cloth([[-29, -152], [33, -152]], GREEN, 2, 62, 4, { seed: 23, flare: 1.3, sway: -5, trim: GOLD });
  ff(TORSO, SCALE, 2, [], 8);
  inside(TORSO, () => { for (let i = 5; i >= 0; i--) for (let j = 0; j < 9; j++) { const x = -40 + j * 10.5 + (i % 2) * 5.2, y = -240 + i * 9.5; leaf(x, y, Math.PI - (x - 4) * 0.004, 18, 13, SCALE, x > 20 ? 2 : (i * 5 + j * 3) % 7 === 0 ? 4 : 3); } fill('M28 -250C34 -220 26 -190 12 -140H60V-250Z', '#03100c66'); });
  // leather bodice
  ff('M-32 -205C-26 -196 -10 -196 5 -212C18 -196 30 -198 39 -203C38 -190 27 -176 26 -164L35 -142L-33 -142L-24 -164C-24 -178 -30 -188 -32 -205Z', LEATHER, 3, [['M7 -212C14 -190 14 -166 11 -142H46V-212Z', LEATHER[2]], ['M-22 -199C-14 -182 -13 -166 -17 -144M27 -199C22 -182 20 -166 24 -144', LEATHER[1], 1.8], ['M-24 -199C-16 -182 -15 -166 -19 -144', LEATHER[5], 1], ['M-32 -188C-28 -180 -26 -172 -25 -162', LEATHER[5], 1.5]], 7);
  fil('M-32 -205C-26 -196 -10 -196 5 -212C18 -196 30 -198 39 -203', 2.2);
  fil('M5 -206C-2 -196 -1 -186 5 -178C11 -186 12 -196 5 -206M5 -206V-168M4 -184C-5 -180 -13 -184 -12 -190C-10 -194 -6 -191 -8 -188M6 -184C14 -180 21 -184 20 -190C18 -194 14 -191 16 -188M5 -174C-3 -168 -12 -168 -14 -174M5 -174C12 -168 19 -168 21 -174', 1.1); gem(5, -193, 4, 6.5, LIME);
  strap('M-32 -228C-10 -216 16 -206 36 -205', 6.5, DARK, LEATHER[6]); at(2, -212, 1, () => plate('M-5 -5H5V5H-5Z', GOLD, 4, GOLD, [['M-2 -2H2V2H-2Z', '#1c0d05']], 1.4, 1), 0.3);
  // tassets, then the belts
  leaf(30, -154, Math.PI - 0.42, 46, 24, LEATHER, 2, GOLD); leaf(16, -154, Math.PI - 0.2, 52, 26, LEATHER, 3, GOLD); leaf(-31, -154, Math.PI + 0.42, 50, 26, SCALE, 3, GOLD); leaf(-17, -154, Math.PI + 0.16, 56, 28, LEATHER, 3, GOLD); leaf(0, -154, Math.PI, 46, 20, SCALE, 3, GOLD);
  ff('M-34 -158C-12 -149 16 -149 34 -158L36 -147C16 -137 -12 -137 -36 -147Z', LEATHER, 2, [['M-34 -156C-12 -147 16 -147 34 -156M-36 -149C-12 -139 16 -139 36 -149', GOLD[4], 1.5], ['M-28 -152l4 3l3 -2l4 3l3 -2M16 -147l4 1l4 -3l4 0l4 -3', GOLD[5], 0.9]], 3, 1.2); strap('M-26 -162C-10 -156 12 -156 27 -162', 4.5, DARK); strap('M-31 -148C-20 -134 -2 -130 12 -146', 3.6, LEATHER);
  knife(-30, -139, 0.42, 1.15); knife(-17, -134, 0.28, 1.05); ff('M20 -146H34L36 -128C31 -124 23 -124 19 -128Z', LEATHER, 2, [['M19 -138C25 -134 31 -134 36 -138', LEATHER[0], 1.4]], 3, 1.1); stud(27.5, -136, 1.8, GOLD);
  plate('M1 -158L11 -148L1 -136L-9 -148Z', GOLD, 3, GOLD, [], 2, 1.6); leaf(-8, -148, -1.2, 13, 7, GOLD, 4); leaf(10, -148, 1.2, 13, 7, GOLD, 4); gem(1, -147.500, 5.5, 7, LIME, '#7dff4a');
}

function eye(x, y, k, kx, near) { // an almond, the outer corner a little higher
  at(x, y, k, () => { const s = near ? -1 : 1, d = `M${-s * 17} 5C${-s * 10} -6 ${s * 2} -13 ${s * 11} -10C${s * 15} -8 ${s * 18} -5 ${s * 20} -4C${s * 14} 4 ${s * 4} 9 ${-s * 6} 8C${-s * 11} 8 ${-s * 14} 6 ${-s * 17} 5Z`, i = near ? 3 : 1;
    fill(`M${-s * 20} 6C${-s * 12} -14 ${s * 8} -22 ${s * 26} -8C${s * 18} 10 0 15 ${-s * 20} 6Z`, SKIN[2] + 'b0');
    fill(d, '#e2dacf'); inside(d, () => { fill(ball(i, -1.500, 9.6), '#0c2a14'); fill(ball(i, -1.500, 8.2), '#2f9440'); fill(ball(i, 1.5, 6, 5), '#7fe25a'); fill(ball(i, -1.500, 3.9), '#041008'); fill('M-24 -16H24V-6C10 -9 -8 -9 -24 -3Z', '#2a100c90'); fill(ball(i - 3.4, -4.400, 2.1), '#ffffff'); });
    line(`M${-s * 18} 5.500C${-s * 10} -6.500 ${s * 2} -13.500 ${s * 11} -10.500C${s * 15} -8.500 ${s * 19} -5.500 ${s * 24} -8`, '#260b08', 3.4); line(`M${s * 20} -4C${s * 14} 4.500 ${s * 4} 9.500 ${-s * 6} 8.500`, '#7a3524', 1.4); line(`M${-s * 11} -7C${-s * 2} -17 ${s * 12} -18 ${s * 21} -10`, SKIN[1], 1.5); line(`M${s * 17} -7L${s * 26} -12`, '#260b08', 2); }, 0, kx);
}
const head = (...a) => wear('helm', () => headOwn(...a)); function headOwn(t) { // chin at 0,0; drawn four times as big
  const w = Math.sin(t * 1.3) * 4, FACE = 'M-50 -150C-30 -184 42 -186 58 -152C65 -138 66 -122 61 -108C59 -102 60 -97 63 -89C65 -76 60 -60 56 -47C52 -28 47 -11 39 -3C33 3 20 3 12 -1C-8 -9 -28 -24 -40 -44C-49 -58 -54 -80 -56 -100Z';
  ff('M68 -176C88 -140 88 -60 58 0L-30 24C-70 -20 -80 -120 -40 -190Z', deep(GREEN, 0.5), 1, [], 6, 4); // inside the hood
  for (const [P, k, c] of [[[[50, -160], [80, -130], [76, -70], [68, -20]], 20, 1], [[[56, -150], [76, -110], [66, -60], [74, -28]], 13, 2]]) lock(P, k, c);
  ff(FACE, SKIN, 4, [], 5, 3.4);
  inside(FACE, () => {
    const sh = SKIN[3], s2 = SKIN[2];
    fill('M34 -124C38 -104 42 -84 44 -70C40 -60 38 -54 42 -46C36 -40 34 -26 28 -20C30 -12 30 -4 26 6L80 6V-190H20C26 -160 30 -140 34 -124Z', sh); // the far side of the face
    fill('M-60 -92C-40 -78 -22 -66 -8 -44C0 -32 6 -18 12 6L-60 6Z', sh); fill('M-60 -70C-44 -56 -26 -38 -10 -26C0 -18 8 -10 12 6L-60 6Z', s2); // under the cheekbone, the jaw
    fill('M54 -108C58 -92 58 -72 50 -56C48 -36 44 -20 34 -6L36 8H80V-120Z', s2 + 'b0');
    fill('M-60 -190H80V-140C40 -158 -10 -158 -34 -122C-44 -104 -46 -76 -42 -50L-60 -50Z', SKIN[1] + 'b0'); fill('M-60 -190H80V-152C40 -168 -14 -166 -42 -122L-50 -60H-60Z', SKIN[0] + '90'); // shade of the hood
    fill('M-30 -86C-18 -80 0 -74 12 -74C2 -64 -16 -64 -28 -76Z', '#ff8a6640'); fill('M46 -76C52 -78 58 -80 62 -84L58 -66C52 -66 48 -70 46 -76Z', '#ff806050');
    fill('M-34 -78C-24 -66 -8 -58 6 -60C-2 -50 -20 -52 -32 -66Z', SKIN[5] + 'a0'); // light on the cheekbone
    fill('M10 -8C18 -14 28 -14 33 -8C30 -2 16 -2 10 -8Z', SKIN[5] + 'c0');
  });
  line(FACE, '#3a120c', 2.6);
  // nose
  fill('M30 -112C36 -96 44 -78 51 -66C52 -59 48 -55 42 -54C36 -50 30 -52 26 -55C34 -60 32 -84 30 -112Z', SKIN[3]); fill('M36 -108C42 -92 49 -78 52 -66C52 -60 48 -56 42 -55C46 -64 40 -86 36 -108Z', SKIN[2]);
  fill('M29 -110C31 -96 37 -80 44 -68C46 -68 46 -70 45 -72C40 -82 35 -96 33 -110Z', SKIN[5]); dot(46, -65, 1.9, '#fff4e4'); line('M52 -66C52 -59 48 -55 42.500 -54', SKIN[1], 2); line('M24 -61C20 -56 24 -51 29 -53C33 -50 38 -50 42 -53.500', SKIN[1], 2); fill('M29 -54C33 -58 38 -57 40 -53.500C36 -51.500 32 -51.500 29 -54Z', '#5e2418'); 
  // mouth: shut, one corner firm
  fill('M10 -35C18 -40 26 -43 31 -41C34 -43 40 -41 47 -36C40 -31 20 -30 10 -35Z', '#a8443a'); fill('M13 -34C22 -31 38 -31 45 -35.500C42 -25 36 -21.500 30 -22C23 -22 17 -27 13 -34Z', '#cc6253'); line('M8 -36C16 -34 24 -33.500 31 -35C37 -33.500 42 -34 48 -37', '#4e1512', 2.2); line('M22 -27.500C26 -25.500 31 -25.500 35 -27', '#ffb9a2', 2.2); line('M23 -17.500C28 -15.500 33 -15.500 37 -18', SKIN[2], 2.4); line('M32 -50L33.500 -45', SKIN[2], 2);
  eye(-6, -98, 0.84, 1, true); eye(51, -97, 0.8, 0.61, false);
  // brows, low and set
  ff('M21 -108C11 -118 -10 -127 -36 -116C-14 -121 6 -113 19 -104C21 -104 22 -106 21 -108Z', HAIR, 2, [['M16 -110L8 -115M4 -115L-4 -120M-10 -118L-18 -121', HAIR[4], 1.2]], 2, 1.2); ff('M39 -107C44 -115 53 -122 63 -117C54 -117 47 -110 41 -104C39 -104 38 -105 39 -107Z', HAIR, 1, [], 1.5, 1.2); line('M25 -108C24 -104 25 -100 27 -97', SKIN[2], 1.8);
  for (const [x, y, r] of [[-20, -72, 1.5], [-11, -67, 1.7], [-2, -71, 1.4], [4, -64, 1.6], [-14, -60, 1.3], [12, -69, 1.4], [30, -80, 1.2], [36, -74, 1.3], [54, -71, 1.3], [50, -76, 1.2], [-25, -64, 1.2], [58, -78, 1.1]]) dot(x, y, r, '#a9553a');
  line('M-34 -56L-20 -44M-31 -57L-18 -46', '#f6c0a0', 1.4); // an old scratch
  // hair: a parting under the hood, locks swept to both sides
  lock([[28, -188], [48, -180], [66, -158], [64, -112]], 17, 2); lock([[24, -190], [44, -176], [58, -156], [57, -128]], 12, 4);
  for (const [P, k, c] of [[[[34, -190], [0, -178], [-44, -160], [-52, -60]], 34, 2], [[[30, -190], [-14, -172], [-50, -130], [-42, -34]], 24, 3], [[[32, -188], [2, -178], [-38, -150], [-44, -84]], 15, 4], [[[-52, -168], [-74, -90], [-44, -40], [-52, 16]], 30, 3], [[[-44, -150], [-58, -80], [-28, -44], [-38, 6]], 12, 4], [[[36, -186], [26, -168], [2, -150], [-6, -130]], 8, 4]]) lock(P, k, c);
  // the hood, its peak trailing back
  const HOOD = `M72 -174C62 -214 22 -240 -24 -240C-74 -240 -112 -224 -${184 + w} -${232 + w}C-154 -208 -136 -188 -128 -160C-118 -110 -114 -60 -126 16L-24 34C-46 -6 -66 -50 -66 -92C-68 -142 -34 -178 18 -183C40 -186 58 -182 72 -174Z`;
  ff(HOOD, GREEN, 3, [['M72 -174C40 -196 -20 -196 -56 -158C-84 -126 -84 -60 -58 34L-100 34C-116 -40 -112 -120 -84 -170C-50 -214 20 -220 72 -174Z', GREEN[2]], ['M66 -180C20 -204 -36 -196 -66 -156C-90 -120 -88 -50 -70 30', GREEN[0], 7], ['M-90 -206C-116 -170 -118 -90 -108 24', GREEN[1], 9], ['M-130 -222C-116 -206 -110 -190 -108 -172', GREEN[1], 7], ['M-60 -226C-30 -234 10 -230 38 -210M-150 -225C-126 -220 -106 -216 -84 -220M-100 -176C-108 -130 -108 -70 -106 -10M-78 -196C-60 -212 -30 -218 -4 -216', GREEN[5], 4]], 14, 4);
  // a leaf vein stitched into the crown, and the leaf edge
  g.save(); g.scale(1, 1); fil('M-96 -204C-60 -226 0 -226 40 -206M-70 -215C-66 -204 -72 -192 -82 -186M-40 -221C-34 -210 -38 -200 -46 -194M-10 -221C-2 -214 -2 -206 -8 -200', 2.8); g.restore();
  const E = [[[72, -173], [40, -192], [-20, -192], [-50, -152]], [[-50, -152], [-82, -112], [-68, -40], [-26, 32]]];
  E.forEach((P, j) => { const n = j ? 7 : 5; for (let i = 0; i < n; i++) { const [x, y, a] = bez(P, (i + 0.2) / n); leaf(x, y, a + Math.PI - 0.85 + Math.PI * 0.5 + 0.35, 34, 22, i % 2 ? GREEN : SCALE, 4, GOLD); } });
  fil(`M${E[0][0]}C${E[0].slice(1).join(' ')}C${E[1].slice(1).join(' ')}`, 6.5);
  gem(66, -180, 9, 14, LIME, '#7dff4a'); leaf(60, -184, -1.3, 26, 14, GOLD, 4);
}
function locks(t) { // loose hair out of the hood, caught by the wind
  const s = Math.sin(t * 1.7) * 2.5; for (const [P, w, c] of [[[[-7, -272], [-14, -244], [-42, -256], [-72, -274 + s]], 10, 2], [[[-6, -268], [-16, -240], [-40, -246], [-62, -258 + s]], 9, 3], [[[-6, -274], [-14, -250], [-34, -262], [-56, -284 + s]], 6, 4], [[[-5, -264], [-14, -240], [-30, -238], [-50, -246 + s]], 7, 4]]) lock(P, w, c, HAIR, 0.12); }
function braid(t) { // over the shoulder, down the chest
  const s = Math.sin(t * 1.3) * 1.5, P = [[-8, -250], [-26, -226], [-13, -200], [-19 + s, -174]], n = 13;
  for (let i = 0; i < n; i++) { const [x, y, a] = bez(P, i / (n - 1)), z = 1.12 - i * 0.035, q = i % 2 ? 1 : -1; at(x, y, z, () => { g.scale(q, 1); ff('M-3 12C-9 8 -9 0 -3 -4C1 -8 6 -11 9 -8C12 -3 9 4 4 8C2 10 -1 12 -3 12Z', HAIR, 3, [['M-3 9C-5 3 2 -2 8 -7', HAIR[5], 1.1], ['M-1 10C-2 5 5 0 9 -4', HAIR[1], 0.9], ['M-6 7C-7 1 0 -4 6 -9', HAIR[4], 0.8], ['M1 10C2 6 7 3 10 0', HAIR[1], 0.8]], 2.2, 0.9); }, a - Math.PI / 2); }
  const [x, y] = bez(P, 1); lock([[x, y], [x - 4, y + 8], [x + 3, y + 14], [x - 3 + s, y + 24]], 9, 3); lock([[x + 1, y], [x + 4, y + 8], [x + 2, y + 14], [x + 5 + s, y + 20]], 5, 4); plate(`M${x - 5.500} ${y - 4}H${x + 5.500}V${y + 4}H${x - 5.500}Z`, GOLD, 3, GOLD, [], 1.4, 1); dot(x, y, 1.6, LIME[4]);
}

const BOW = [148, -241], HAND = [13, -241];
const LIMB = 'M-7 8C-2 22 1 34 0 48C-2 68 -14 84 -28 98C-36 106 -38 116 -30 124C-24 129 -15 127 -13 120C-18 121 -23 118 -21 112C-17 104 2 92 10 68C15 50 13 28 6 8Z';
const bow = (...a) => wear('weapon', () => bowOwn(...a), a); function bowOwn(loose) {
  const c = loose ? 0.78 : 1, sx = -33 * c, n = HAND[0] - BOW[0] + 3, str = loose ? `M${sx} -116L${sx} 116` : `M${sx} -114L${n} 0L${sx} 114`;
  line(str, '#0b1410', 2.4); line(str, '#eafbe0', 1.1);
  for (const s of [-1, 1]) { g.save(); g.scale(c, s * (loose ? 1.02 : 1));
    ff(LIMB, WOOD, 3, [['M10 30C12 60 0 84 -26 106L-10 126L30 60Z', WOOD[2]], ['M0 26C6 48 0 72 -20 94M4 40C6 60 -2 78 -16 92', WOOD[1], 1.3], ['M-1 30C2 50 -6 74 -24 95C-32 103 -34 112 -28 120', WOOD[5], 1.4]], 5, 1.4);
    fil('M3 34C12 42 -2 50 6 58C12 66 -6 70 -2 80C0 86 -12 86 -14 93', 1.5); // a golden vine
    leaf(9, 62, 2.0, 24, 11, GOLD, 4); leaf(12, 44, 1.5, 21, 10, SCALE, 4, GOLD); leaf(0, 82, 2.3, 22, 10, SCALE, 4, GOLD); leaf(8, 30, 1.9, 30, 13, GOLD, 4); leaf(-19, 100, 2.5, 18, 9, GOLD, 4);
    plate('M-9 14C-2 18 6 18 11 12L13 30C6 38 0 36 -4 32Z', DARK, 3, GOLD, [], 3, 1.6); gem(3, 24, 4, 6, LIME, '#7dff4a'); inside(LIMB, () => { for (let i = 0; i < 5; i++) { line(`M${-28 - i * 3} ${84 + i * 4}L${-3 - i * 4} ${98 + i * 4}`, '#1c0d05', 3.8); line(`M${-28 - i * 3} ${84 + i * 4}L${-3 - i * 4} ${98 + i * 4}`, GOLD[4], 2.2); } }); ff('M-16 118C-8 118 -6 126 -13 130C-19 133 -26 130 -29 125C-23 128 -17 126 -16 118Z', GOLD, 4, [], 1.6, 1);
    g.restore(); }
  ff('M-7 -16H7V16H-7Z', DARK, 3, [['M-8 -11L8 -7M-8 -4L8 0M-8 3L8 7M-8 10L8 14', DARK[0], 1.6]], 3, 1.2);
}
function arrow(t) {
  const n = HAND[0] - BOW[0]; line(`M${n} 0H40`, '#160a06', 4.4); line(`M${n} 0H40`, WOOD[4], 2.6); line(`M${n} -0.700H40`, WOOD[6], 0.8);
  leaf(34, 0, 1.0, 14, 7, GOLD, 4); leaf(34, 0, 2.14, 14, 7, GOLD, 4); ff('M34 -3L42 -10L72 0L42 10L34 3Z', LIME, 4, [['M34 0H74V12H34Z', LIME[3]], ['M42 -6L62 -1', '#ffffff', 1.4], ['M38 0H70', LIME[6], 1]], 2.4, 1.1); glow(52, 0, 44 + Math.sin(t * 5) * 3, '#6dff3a', 0.85);
  for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i * 0.21) % 1; dot(48 - u * 26 + i * 3, Math.sin(i * 2.4) * 9 + u * 18, 1.7 * (1 - u) + 0.3, LIME[5]); }
}
function mantle() { // short leaf cape over the collar
  const L = [[-34, -230, 0.55], [-22, -233, 0.32], [-8, -233, 0.12], [8, -233, -0.06], [23, -234, -0.24], [36, -235, -0.5]];
  for (const [i, [x, y, r]] of L.entries()) leaf(x, y - 6, Math.PI + r, 27, 21, i % 2 ? SCALE : GREEN, i > 3 ? 2 : 3, GOLD);
  ff('M-26 -254C-12 -246 16 -242 34 -252C44 -246 46 -238 42 -231C20 -222 -16 -222 -40 -230C-42 -240 -36 -249 -26 -254Z', GREEN, 3, [['M-30 -246C-10 -234 18 -232 40 -243M-36 -238C-12 -226 20 -225 42 -236', GREEN[1], 2.4], ['M-28 -250C-10 -239 16 -237 38 -248', GREEN[5], 1.3], ['M14 -244C18 -238 20 -230 18 -224H50V-256Z', GREEN[1] + '90']], 5);
}
// The drawing hand: the back of a half glove, three fingers hooked on the string.
const hook = (x, y, r, open) => at(x, y, 0.8, () => { for (let i = 3; i >= 0; i--) { const v = -8 + i * 5.6, l = open ? 21 - i * 1.5 : 14 - (i === 3 ? 3 : 0); at(2, v, 1, () => { ff(`M-4 -3.200C2 -4.200 ${l - 4} -4 ${l} -2.400C${l + 2.5} 0 ${l + 1} 3 ${l - 2} 3.200L-4 3.200Z`, SKIN, 3, [[`M${l * 0.55} -4Q${l * 0.68} 0 ${l * 0.55} 4`, SKIN[1], 0.9], [`M${l - 3} -2.200L${l + 0.5} -1.500`, SKIN[6], 1.2]], 1.8, 0.9); ff(`M-5 -3.600H${l * 0.42}V3.600H-5Z`, LEATHER, 3, [], 1.8, 0.9); }, open ? (i - 1.5) * 0.16 : 0.04 * (i - 1.5)); }
  ff('M-20 -9C-12 -13 -2 -14 5 -11C7 -4 7 5 4 12C-4 14 -14 12 -20 8Z', LEATHER, 3, [['M-14 -10C-8 -5 -4 -4 4 -6M-15 0C-8 1 -2 1 5 0M-14 7C-8 6 -2 6 4 7', LEATHER[1], 1]], 4, 1.1); leaf(-15, 0, 1.57, 17, 10, GOLD, 4); ff('M-10 -9C-5 -14 4 -15 11 -12C12 -9 8 -8 4 -7.500C-1 -6 -5 -5 -10 -9Z', SKIN, 4, [['M4 -14Q6 -11 5 -8', SKIN[1], 0.9]], 2, 1); }, r);

function draw(t) {
  const h = pose.hit, rel = h > 0 ? (h <= 1 ? h : Math.max(0, 2 - h)) : 0, loose = h > 0, pull = h < 0 ? -h * 5 : 0;
  cloak(t); quiver();
  leg([15, -150], [47, -88], [62, -20], false); leg([-13, -150], [-24, -86], [-54, -20], true);
  body();
  const S = [38, -232], a = strike(-0.1, 0.05), D = deep(SCALE, 0.4), L = deep(LEATHER, 0.36), R = deep(GOLD, 0.3);
  turn(4, -236, a); // far arm, straight behind the bow
  along(S, [92, -236], 100, () => { upper(D); line('M-14 30C-4 36 8 36 18 28M-13 56C-4 62 6 62 16 54', D[1], 2); }, 0.52); along([90, -236], [143, -240], 100, () => { fore(D); g.scale(0.9, 1); plate('M-21 14L19 10L12 92L-12 94Z', L, 3, R, [['M-12 24L-8 86M10 20L6 86', L[1], 1.6]], 6, 2.6); }, 0.6); leaf(100, -237, 1.52, 36, 13, D, 4, R);
  at(BOW[0], BOW[1], 1, () => { bow(loose); }); done();
  if (outfit.look.back?.n === 5) { const d = 'M-30 -238C-14 -214 8 -188 48 -152'; inside(TORSO, () => { line(d, INK_, 13); line(d, ROYAL[2], 10.5); line(d, GOLD[4], 8.6); line(d, ROYAL[3], 6); }); at(3, -196, 1, () => { plate('M-8 -8H8V8H-8Z', GOLD, 4, GOLD, [], 2, 1.2); gem(0, 0, 3, 4, LIME); }, 0.75); } // the strap of the great quiver
  mantle(); at(8, -254, 0.25, () => head(t), 0.03); locks(t); braid(t); for (const [P, w, c] of [[[[-3, -290], [-9, -270], [-20, -260], [-23, -236]], 9, 3], [[[-4, -284], [-7, -268], [-12, -256], [-17, -234]], 8, 2], [[[-3, -286], [-8, -268], [-17, -256], [-20, -236]], 5, 4]]) lock(P, w, c, HAIR, 0.12);
  turn(4, -236, a);
  if (!loose) at(BOW[0], BOW[1], 1, () => arrow(t)); grip(BOW[0] - 2, BOW[1] + 1, 0.62, 0, deep(SKIN, 0.22));
  // near arm: the elbow high and back
  const X = HAND[0] - rel * 26, Y = HAND[1] - rel * 3, E = [-68 - rel * 9 - pull, -231 - rel * 8], W = [X - 13, Y + 1];
  leaf(-30, -240, -1.25, 46, 24, SCALE, 2, GOLD); leaf(-28, -240, -0.85, 40, 22, SCALE, 3, GOLD); 
  along([-30, -226], E, 100, () => upper(SCALE), 0.62);
  leaf(-30, -238, Math.PI + 1.0, 50, 30, SCALE, 2, GOLD); leaf(-29, -240, Math.PI + 0.55, 46, 30, SCALE, 3, GOLD); leaf(-32, -234, Math.PI + 1.5, 46, 26, SCALE, 4, GOLD);
  along(E, W, 100, () => { fore(SCALE); plate('M-23 26C-8 20 8 20 21 24L13 94C4 98 -6 98 -13 94Z', LEATHER, 3, GOLD, [['M-14 34L-8 88M12 30L7 88', LEATHER[1], 1.5]], 6, 2.2); }, 0.62);
  at(E[0], E[1], 1, () => { leaf(24, 0, 1.57, 36, 13, SCALE, 4, GOLD); gem(30, 0, 5, 3.4, LIME); }, Math.atan2(W[1] - E[1], W[0] - E[0]));
  at(E[0], E[1], 1, () => { leaf(9, 0, -1.57, 27, 20, SCALE, 3, GOLD); }, 0.1);
  hook(X, Y, 0.02, loose); done();
}
export const hero = { size: [560, 440], air: ['#fff4c8', '#0a1c38', '#d8ffc0'], draw };
export const dye = { L: [GREEN, WOOD], D: [SCALE, LEATHER], T: [GOLD], H: [STEEL], G: [LIME] }; // what shop items may recolour: main, dark, trim, light, glow
