// The Engineer: a steampunk inventor with a clockwork shoulder, an engine on her back and a brass cannon.
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, thorn, stud, cloth, upper, fore, thigh, calf, grip, pose, turn, done, strike, step, g, wear } from './mobkit.js';
const SKIN = ramp('#2b110d', '#87502f', '#e0a673'), TEAL = ramp('#04191c', '#1c6c6c', '#74dccb'), BRASS = ramp('#3d1d07', '#bd8429', '#ffe493'), COPPER = ramp('#330e08', '#b0552b', '#ffbd8e'), HIDE = ramp('#190c08', '#613a22', '#b98552'), HAIR = ramp('#3a0530', '#c4287c', '#ff9fcb'), CREAM = ramp('#4a382f', '#cdb994', '#fff5da'), IRON = ramp('#10131d', '#454e63', '#a3b1c8'), STEEL = ramp('#1c2230', '#7f8ca3', '#e4edf7'), WOOD = ramp('#1f0c08', '#6b3820', '#c08050'), CY = ramp('#043c58', '#25bfdc', '#d2ffff'), RED = ramp('#3a0410', '#d8264a', '#ffb0a8');
const ENAM = ramp('#06151c', '#24525c', '#a4dcd6'), OLD = ramp('#2f1304', '#a5701f', '#ffe08e'), GLOVE = ramp('#1f0f08', '#7d4d2b', '#d8a468'), PANTS = ramp('#0c1220', '#36455c', '#93a9bd');

// A gear with real teeth, a rim, spokes and a hub.
function gear(x, y, r, n, S, a = 0, spokes = 5) {
  at(x, y, 1, () => { let d = ''; const P = (q, l) => `${(Math.cos(q) * l).toFixed(2)} ${(Math.sin(q) * l).toFixed(2)}`, s = 6.2832 / n; for (let i = 0; i < n; i++) { const q = i * s; d += `${i ? 'L' : 'M'}${P(q - s * 0.3, r * 0.82)}L${P(q - s * 0.17, r)}L${P(q + s * 0.17, r)}L${P(q + s * 0.3, r * 0.82)}`; } ff(d + 'Z', S, 3, [], r * 0.2, 1);
    for (let i = 0; i < spokes; i++) { const q = i * 6.2832 / spokes, w = 3.1416 / spokes * 0.72; fill(`M${P(q - w * 0.55, r * 0.34)}L${P(q - w, r * 0.64)}L${P(q, r * 0.68)}L${P(q + w, r * 0.64)}L${P(q + w * 0.55, r * 0.34)}Z`, mix(S[0], '#050409', 0.5)); }
    line(ball(0, 0, r * 0.74), S[5], 0.8); }, a); stud(x, y, r * 0.2, S);
}
// A plait along a curve: strands crossing left and right, a brass ring, a loose end.
function braid(P, w, S = HAIR, ring = 1) {
  const [a, b, c, d] = P, B = (u) => [0, 1].map((i) => (1 - u) ** 3 * a[i] + 3 * (1 - u) ** 2 * u * b[i] + 3 * (1 - u) * u * u * c[i] + u ** 3 * d[i]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1]), n = Math.round(L / (w * 0.5));
  const ang = (u) => { const p = B(Math.max(0, u - 0.02)), q = B(Math.min(1, u + 0.02)); return Math.atan2(q[1] - p[1], q[0] - p[0]) - 1.5708; }, W = (u) => w / 20 * (0.86 + 0.24 * Math.sin(u * 3)) * (1 - 0.34 * u);
  at(d[0], d[1], W(1), () => { for (const [q, l] of [[0.34, 24], [-0.32, 22], [0, 32]]) at(0, 0, 1, () => ff(`M-5 -4C-9 ${l * 0.4} -4 ${l * 0.7} 1 ${l}C5 ${l * 0.7} 8 ${l * 0.4} 5 -4Z`, S, 3, [[`M-2 0C-4 ${l * 0.4} -1 ${l * 0.6} 1 ${l * 0.9}`, S[5], 1.4]], 4, 1.4), q); }, ang(1));
  for (let i = 0; i <= n; i++) { const u = i / n, p = B(u), s = i % 2 ? 1 : -1, k = W(u); at(p[0], p[1], k, () => ff('M-5 -11C5 -13 12 -6 10 2C9 9 2 14 -5 16C-8 8 -9 -2 -5 -11Z', S, 3, [['M-5 -7C4 -8 8 -2 5 6M-6 -2C1 -3 5 2 2 9M-6 4C-2 3 0 6 -2 12', S[1], 1.1], ['M-3 -9.500C5 -10.500 9 -4 7.500 2M-5 -4.500C2 -5.500 6 0 4 6', S[5], 1.1], ['M1 -9.500C5 -9 8 -6 8 -3', S[6], 1.3]], 4, 1.2), ang(u), k * s); }
  if (ring) for (const u of [0.62, 0.97]) at(...B(u), W(u), () => { plate('M-11 -5Q0 -1 11 -5V5Q0 9 -11 5Z', BRASS, 3, BRASS, [], 4, 1.2); }, ang(u));
}
const dial = (x, y, r, a) => { ff(ball(x, y, r), BRASS, 3, [], r * 0.4, 1.2); ff(ball(x, y, r * 0.74), CREAM, 5, [], 1.4, 0.8); for (let i = 0; i < 7; i++) { const q = 2.5 + i * 0.72; line(`M${x + Math.cos(q) * r * 0.48} ${y + Math.sin(q) * r * 0.48}L${x + Math.cos(q) * r * 0.64} ${y + Math.sin(q) * r * 0.64}`, i > 4 ? '#c01c28' : '#2a1a14', 0.8); } line(`M${x} ${y}L${x + Math.cos(a) * r * 0.58} ${y + Math.sin(a) * r * 0.58}`, '#a01420', 1.2); dot(x, y, r * 0.12, '#2a1a14'); line(`M${x - r * 0.5} ${y - r * 0.15}Q${x - r * 0.35} ${y - r * 0.5} ${x} ${y - r * 0.55}`, '#ffffff', 1); };
// Glass with light moving in it.
const tube = (x, y, w, h, t) => { ff(`M${x - w} ${y}V${y + h}H${x + w}V${y}Z`, CY, 3, [[`M${x - w * 0.5} ${y}V${y + h}`, '#ffffff', w * 0.35]], w * 0.7, 1.1); for (let i = 0; i < 4; i++) dot(x + Math.sin(i * 2.1 + t) * w * 0.4, y + h - ((i * h * 0.27 + t * 9) % h), 1 + (i % 2) * 0.5, '#ffffff'); glow(x, y + h / 2, h * 0.72, '#3fe4ff', 0.5); for (const v of [y, y + h]) plate(`M${x - w - 2.4} ${v - 3.4}H${x + w + 2.4}V${v + 3.4}H${x - w - 2.4}Z`, BRASS, 3, BRASS, [], 2, 0.9); };

const engine = (...a) => wear('back', () => engineOwn(...a)); function engineOwn(t) { // on her back
  at(-80, -206, 1, () => {
    // antenna and chimneys, rooted in the cap
    ff('M-9 -60L-7 -92H7L9 -60Z', BRASS, 3, [['M-9 -70H9M-8 -78H8M-8 -86H8', BRASS[1], 1.6]], 4, 1.1); line('M0 -90L-7 -160', '#0c0a10', 5); line('M0 -90L-7 -160', STEEL[3], 2.8); line('M-1 -92L-8 -160', STEEL[6], 0.9);
    for (let i = 0; i < 6; i++) at(-1.2 - i * 0.62, -101 - i * 6, 1, () => { line(ball(0, 0, 7.5 - i * 0.6, 2.4), '#210a06', 3.4); line(ball(0, 0, 7.5 - i * 0.6, 2.4), COPPER[4], 1.7); }, -0.08); plate('M-14 -146L-1 -148L-1 -143L-13 -141Z', BRASS, 3, BRASS, [], 2, 0.8);
    ff(ball(-7.500, -165, 6.4), RED, 3, [], 4, 1.2); dot(-9.5, -167.5, 1.8, '#ffffff'); glow(-7.5, -165, 26, '#ff4a5e', 0.6 + 0.25 * Math.sin(t * 4));
    for (const [x, h, a] of [[-32, 44, -0.5], [-22, 54, -0.3]]) at(x, -44, 1, () => { ff(`M-6 6V${-h}H6V6Z`, COPPER, 3, [[`M-6 ${-h + 16}H6`, COPPER[1], 2]], 4, 1.2); plate(`M-9 ${-h - 7}L9 ${-h - 7}L7 ${-h + 3}H-7Z`, IRON, 3, BRASS, [], 3, 1.2); fill(ball(0, -h - 7, 7, 2), '#180806'); glow(0, -h - 8, 13, '#ff8a2a', 0.45); }, a);
    // the boiler
    ff('M-40 -40C-40 -62 -20 -70 0 -70C24 -70 40 -60 40 -40V46C36 62 -34 62 -40 46Z', HIDE, 3, [], 14, 1.5); plate('M-40 -38C-40 -62 -20 -70 0 -70C24 -70 40 -60 40 -38Q0 -28 -40 -38Z', ENAM, 3, BRASS, [['M-14 -70C-22 -58 -24 -46 -22 -34M14 -70C20 -58 22 -46 20 -34', BRASS[1], 4.6], ['M-14 -70C-22 -58 -24 -46 -22 -34M14 -70C20 -58 22 -46 20 -34', BRASS[4], 2.6], ['M-33 -44C-31 -54 -26 -59 -20 -62M-10 -64C-4 -65 2 -65 8 -64', ENAM[6], 2.2]], 10, 2.4); plate('M-41 40Q0 52 41 40V54C34 66 -34 66 -41 54Z', ENAM, 3, BRASS, [], 7, 2.2);
    for (const x of [-34, -19, -2, 15]) stud(x, -38 + (17 - Math.abs(x)) * 0.12, 2, BRASS); for (const x of [-32, -16, 2]) stud(x, 53, 2, BRASS);
    for (const x of [-34, -20]) tube(x, -24, 5, 34, t + x); 
    // side pipe
    line('M-40 28C-56 28 -56 -2 -48 -14C-44 -22 -46 -34 -36 -40', '#1d0906', 9); line('M-40 28C-56 28 -56 -2 -48 -14C-44 -22 -46 -34 -36 -40', COPPER[3], 6.4); line('M-42 27C-56 26 -57 0 -49 -14C-46 -22 -47 -32 -38 -40', COPPER[6], 1.6); for (const [x, y, a] of [[-52, 8, 0.1], [-46, -24, 0.1]]) at(x, y, 1, () => plate('M-6 -3.500H6V3.500H-6Z', BRASS, 3, BRASS, [], 2, 0.9), a);
    gear(-20, 30, 21, 14, BRASS, t * 0.5); gear(-42, 44, 11, 9, STEEL, -t * 0.95 + 0.2, 4); gear(2, 12, 12, 10, COPPER, -t * 0.88, 4); });
}
const legs = (S, B, R, C, h, k, a, f) => { // trousers, then a tall buckled boot and a knee plate
  along(h, k, 100, () => { thigh(S); line('M10 2C12 34 8 70 4 98', S[1], 1.6); g.setLineDash([3, 4]); line('M13 4C15 34 11 70 7 98', S[5], 1); g.setLineDash([]); }, 0.76 * f);
  along(k, a, 100, () => { calf(S); ff('M-24 16C-29 46 -20 72 -14 104L14 104C18 74 22 46 19 10C6 20 -12 22 -24 16Z', B, 3, [['M6 20C8 48 6 76 4 100', B[1], 2], ['M-17 24C-20 46 -14 74 -10 96', B[5], 2]], 8, 1.6); for (const y of [36, 60, 84]) { ff(`M-24 ${y - 5}Q0 ${y + 3} 21 ${y - 7}L20 ${y + 3}Q0 ${y + 13} -22 ${y + 5}Z`, B, 2, [], 3, 1.2); plate(`M2 ${y - 6}H13V${y + 8}H2Z`, R, 3, R, [], 2, 1.4); } plate('M-26 10C-12 20 8 18 21 6L22 18C8 30 -14 32 -27 22Z', B, 4, R, [], 4, 2); }, 0.72 * f);
  at(k[0] + 3, k[1], f, () => { plate('M-20 -14C-10 -26 10 -26 20 -14L18 6C12 18 4 24 0 26C-6 22 -14 16 -18 6Z', R, 3, R, [['M-12 -10C-6 -18 6 -18 12 -12', R[6], 1.8], ['M-13 6L0 14L13 6', R[1], 1.8]], 7, 2.4); gear(0, -3, 8, 8, C, 0.2, 4); }, -0.12); };

const shoe = (x, k, S, R) => at(x, 0, k, () => { // heavy sole, capped toe
  ff('M-19 -28C-8 -33 10 -33 18 -27C20 -18 32 -17 42 -13C50 -10 53 -4 52 1H-20C-24 -6 -22 -18 -19 -28Z', S, 3, [['M17 -28C12 -18 14 -8 18 2', S[1], 2.2], ['M-14 -22C-6 -26 6 -26 13 -23', S[5], 1.6]], 7, 1.4); plate('M30 -17C42 -16 52 -10 53 1H31C28 -5 28 -11 30 -17Z', R, 3, R, [['M36 -12C42 -11 46 -8 48 -4', R[6], 1.8]], 5, 1.6); plate('M-20 -12C-14 -14 -8 -12 -6 -6L-6 1H-21Z', R, 2, R, [], 3, 1.4); ff('M-23 -1H54V4H-22Z', deep(S, 0.55), 3, [], 1.4, 1.1);
  for (const y of [-25, -16]) line(`M6 ${y}L20 ${y + 5}`, S[0], 4), line(`M6 ${y}L20 ${y + 5}`, S[5], 1.8); });
function body(t) {
  ff('M-44 -230C-30 -246 -6 -250 14 -250C32 -250 48 -244 54 -230C58 -212 52 -196 44 -184C37 -172 36 -160 38 -140L-28 -140C-28 -162 -36 -178 -42 -192C-50 -206 -52 -220 -44 -230Z', TEAL, 3, [['M-36 -222C-36 -200 -24 -180 -22 -146M46 -222C48 -204 38 -184 34 -150', TEAL[1], 2.4]], 11, 1.5);
  // apron armour: a leather breastplate over the coat
  ff('M-8 -240C6 -234 22 -234 36 -240C48 -224 48 -206 40 -190L34 -140H-18L-23 -188C-30 -206 -24 -228 -8 -240Z', HIDE, 3, [['M20 -240C26 -210 24 -170 20 -138L60 -138V-244Z', HIDE[2]], ['M-22 -202C-6 -190 22 -190 43 -204', HIDE[0], 2.4], ['M-22 -205C-6 -193 22 -193 43 -207', HIDE[5], 1.2], ['M-6 -234C-18 -220 -18 -204 -14 -186', HIDE[5], 1.8]], 9, 1.5);
  line('M-8 -240C6 -234 22 -234 36 -240C48 -224 48 -206 40 -190L34 -140M-18 -140L-23 -188C-30 -206 -24 -228 -8 -240', '#1d0c06', 5); line('M-8 -240C6 -234 22 -234 36 -240C48 -224 48 -206 40 -190L34 -140M-18 -140L-23 -188C-30 -206 -24 -228 -8 -240', BRASS[3], 3); line('M-9 -240C6 -235 22 -235 35 -240M-19 -140L-24 -188C-31 -206 -25 -228 -9 -240', BRASS[6], 0.9);
  g.save(); g.globalAlpha = 0.8; line('M-14 -182L-10 -142M30 -184L27 -142M-4 -184L-2 -142M20 -184L18 -142', HIDE[1], 1.5); g.restore(); line('M-20 -199C-8 -188 24 -188 41 -201', '#1d0c06', 5.4); line('M-20 -199C-8 -188 24 -188 41 -201', BRASS[3], 3.2); line('M-20 -200C-8 -189 24 -189 41 -202', BRASS[6], 0.8); for (const [x, y] of [[-15, -196], [-4, -191.500], [24, -191.5], [36, -197]]) stud(x, y, 1.9, IRON);
  line('M30 -232C40 -226 40 -214 34 -208C28 -208 28 -216 33 -217M-6 -206C-12 -206 -14 -214 -9 -216C-5 -216 -5 -210 -9 -210', BRASS[1], 2.2); line('M30 -232C40 -226 40 -214 34 -208C28 -208 28 -216 33 -217M-6 -206C-12 -206 -14 -214 -9 -216C-5 -216 -5 -210 -9 -210', BRASS[4], 1.1);
  strap('M-16 -240C0 -218 20 -196 40 -184', 8, HIDE, CREAM[4]); for (const [x, y] of [[-7, -228], [31, -190]]) at(x, y, 1, () => { ff('M-3.600 -8H3.600V7Q0 11 -3.600 7Z', CY, 4, [['M-1.500 -6V6', '#ffffff', 1.2]], 2, 1); plate('M-5 -11H5V-6H-5Z', BRASS, 3, BRASS, [], 2, 0.8); ff('M-5.500 -1H5.500V4H-5.500Z', HIDE, 4, [], 2, 0.9); glow(0, 0, 13, '#3fe4ff', 0.45); }, 0.7);
  plate('M12 -231L24 -224V-209L12 -201L0 -209V-224Z', IRON, 3, BRASS, [], 4, 1.8); gear(12, -216, 8.6, 9, BRASS, t * 0.3, 4);
  // lapels
  ff('M-34 -242L-14 -250C-22 -230 -28 -214 -26 -192L-38 -204L-34 -214L-46 -220Z', TEAL, 4, [['M-18 -246C-26 -228 -30 -214 -29 -200', BRASS[4], 1.5]], 5, 1.3); ff('M34 -250L48 -240L56 -222L46 -216L48 -206L42 -196C46 -214 42 -232 34 -250Z', TEAL, 2, [['M37 -246C46 -230 48 -214 45 -202', BRASS[3], 1.4]], 4, 1.3);
  // harness of the engine: over the shoulders and round the ribs
  strap('M-26 -246C-18 -226 -20 -206 -40 -190', 7, HIDE, CREAM[4]); strap('M42 -244C48 -226 48 -206 42 -190', 6, HIDE, CREAM[4]); at(-20, -222, 1, () => { plate('M-7 -6H7V6H-7Z', BRASS, 3, BRASS, [['M-3 -2H3V2H-3Z', BRASS[0]]], 3, 1.5); }, -0.05);
}
function skirt(t) { // split coat, apron plates and the tool belt
  cloth([[-34, -150], [-10, -146]], TEAL, 3, 104, 2, { seed: 4, flare: 1.5, sway: -30 + Math.sin(t * 1.4) * 1.5, trim: BRASS, k: 9 }); cloth([[18, -146], [40, -148]], TEAL, 2, 78, 2, { seed: 8, flare: 1.3, sway: 8, trim: BRASS });
  for (let i = 2; i >= 0; i--) plate(`M${-10 - i} ${-148 + i * 19}H${31 + i}L${34 + i} ${-121 + i * 19}L${11} ${-110 + i * 19}L${-13 - i} ${-121 + i * 19}Z`, HIDE, 3, BRASS, [[`M${-6 - i} ${-126 + i * 19}L11 ${-117 + i * 19}L${28 + i} ${-126 + i * 19}`, HIDE[5], 1.2]], 6, 2.2), stud(-8 - i, -126 + i * 19, 1.5, BRASS), stud(29 + i, -126 + i * 19, 1.5, BRASS);
  strap('M-32 -148C-10 -138 20 -138 42 -148', 12, HIDE, CREAM[4]);
  // tools, each in its own loop
  at(-22, -142, 1, () => { ff('M-3.500 -6H3.500V24C9 26 10 34 6 40L4 33H-4L-6 40C-10 34 -9 26 -3.500 24Z', STEEL, 3, [['M-1 -4V24', STEEL[6], 1.2]], 3, 1.1); ff('M-6 -2H6V7H-6Z', HIDE, 4, [], 2, 1.1); }, 0.12);
  at(-9, -139, 1, () => { ff('M-2 2H2V24L0 28L-2 24Z', STEEL, 4, [], 2, 0.9); ff('M-4 -16C-5 -8 -4 -2 -3 4H3C4 -2 5 -8 4 -16Z', RED, 3, [['M-1 -14V2', RED[5], 1]], 2.6, 1); ff('M-6 -3H6V5H-6Z', HIDE, 4, [], 2, 1.1); }, 0.04);
  ff('M24 -148H44L43 -122C36 -116 28 -116 24 -121Z', HIDE, 3, [], 5, 1.3); ff('M22 -150H45V-136C38 -131 28 -131 22 -137Z', HIDE, 4, [['M24 -139C30 -134 38 -134 44 -138', CREAM[4], 0.9]], 4, 1.2); stud(34, -136, 2, BRASS);
  plate('M2 -152H20V-134H2Z', BRASS, 3, BRASS, [], 4, 2); gear(11, -143, 6.4, 8, IRON, 0.1, 4);
}
const cannon = (...a) => wear('weapon', () => cannonOwn(...a), a); function cannonOwn(t) { // origin at the trigger hand; the barrel runs along y = -24
  const hot = pose.hit > 0 ? 1 : 0, pu = 0.75 + 0.2 * Math.sin(t * 5) + hot * 0.3;
  // stock
  ff('M4 -38C-14 -40 -30 -36 -50 -34L-56 -2C-38 -4 -22 -10 -6 -8Z', WOOD, 3, [['M-50 -26C-32 -30 -14 -30 0 -30M-52 -16C-34 -20 -16 -22 0 -18', WOOD[1], 1.5], ['M-46 -32C-30 -35 -14 -37 0 -36', WOOD[6], 1.3]], 7, 1.4); plate('M-60 -38L-46 -37L-50 1L-64 2Z', BRASS, 3, BRASS, [], 4, 2);
  // trigger grip and guard
  ff('M-7 -12H9L6 20L-9 22Z', WOOD, 3, [], 4, 1.3); line('M9 -8C26 -6 24 8 8 8', '#1d0c06', 4.4); line('M9 -8C26 -6 24 8 8 8', BRASS[4], 2.4);
  // foregrip
  ff('M100 -12H116L113 24C108 29 100 28 97 24Z', WOOD, 3, [['M98 0H116M98 8H116M98 16H116', WOOD[1], 1.6]], 4, 1.3); plate('M95 -14H120V-6H95Z', BRASS, 3, BRASS, [], 3, 1.4);
  // barrel with copper coils
  ff('M48 -40H156V-8H48Z', IRON, 3, [['M50 -36H156', IRON[6], 2]], 10, 1.4); for (let i = 0; i < 9; i++) { const x = 66 + i * 7.6; ff(`M${x} -44C${x + 6} -43 ${x + 7} -36 ${x + 5} -24C${x + 4} -12 ${x + 2} -5 ${x - 2} -4C${x - 6} -6 ${x - 5} -18 ${x - 4} -26C${x - 3} -36 ${x - 3} -43 ${x} -44Z`, COPPER, 3, [[`M${x - 1} -38C${x} -32 ${x - 1} -26 ${x - 2} -20`, COPPER[6], 1.4]], 4, 1.1); }
  if (hot) glow(95, -24, 50, '#ff8a3a', 0.4);
  // the bell
  ff('M140 -40C166 -42 180 -52 200 -74C212 -60 212 10 200 26C180 4 166 -6 140 -8Z', BRASS, 3, [['M140 -20C166 -18 186 -2 202 16L200 30L140 0Z', BRASS[1]], ['M144 -36C168 -38 182 -48 198 -66', BRASS[6], 2.6], ['M156 -40C162 -30 162 -18 156 -8M168 -46C176 -32 176 -14 168 -3', BRASS[1], 1.8], ['M178 -52C186 -34 186 -12 178 4', IRON[0], 9], ['M178 -52C186 -34 186 -12 178 4', IRON[3], 6.4], ['M176 -52C184 -34 184 -12 176 4', IRON[6], 1.2], ['M148 -34C156 -36 160 -28 154 -26C150 -26 150 -31 154 -31M148 -14C156 -12 160 -20 154 -22C150 -22 150 -17 154 -17M190 -50C196 -42 194 -34 189 -36C186 -40 190 -43 192 -40M190 2C196 -6 194 -14 189 -12C186 -8 190 -5 192 -8M192 -30L196 -24L192 -18L188 -24Z', BRASS[0], 1.3]], 12, 1.5);
  ff(ball(202, -24, 15, 53), IRON, 3, [], 5, 1.5); line(ball(202, -24, 14, 51), BRASS[4], 1.8); ff(ball(204, -24, 10.5, 44), BRASS, 1, [], 0, 1.2); fill(ball(205, -24, 8.6, 38), '#160a0c'); g.save(); g.globalAlpha = 0.55; fill(ball(205, -22, 5.5, 24), CY[2]); g.restore(); glow(206, -24, 40, '#3fe4ff', 0.5 * pu); for (let i = 0; i < 8; i++) { const q = i * 0.785 + 0.3; stud(202 + Math.cos(q) * 12.8, -24 + Math.sin(q) * 48.5, 1.7, BRASS); }
  for (const x of [138, 60]) plate(`M${x - 6} -47H${x + 6}C${x + 9} -34 ${x + 9} -14 ${x + 6} -1H${x - 6}C${x - 3} -14 ${x - 3} -34 ${x - 6} -47Z`, BRASS, 3, BRASS, [], 5, 1.8), stud(x + 2, -36, 1.5, BRASS), stud(x + 2, -12, 1.5, BRASS);
  // receiver with the core
  line('M32 -4C36 9 58 9 74 -4', '#210a06', 7); line('M32 -4C36 9 58 9 74 -4', COPPER[3], 4.6); line('M33 -4C38 7 57 7 72 -5', COPPER[6], 1.2);
  plate('M-6 -46L48 -48L58 -40V-10L48 -2L-2 -4L-10 -14V-38Z', BRASS, 3, BRASS, [['M0 -40C8 -42 8 -32 2 -34M0 -10C8 -8 8 -18 2 -16M48 -40C42 -42 40 -36 46 -34M48 -10C42 -8 40 -14 46 -16', BRASS[0], 1.3], ['M-4 -42L46 -44', BRASS[6], 1.4]], 8, 2.6);
  ff(ball(26, -25, 18), IRON, 3, [], 5, 1.4); line(ball(26, -25, 15.4), BRASS[4], 1.8); fill(ball(26, -25, 13.6), CY[1]); ff(ball(26, -25, 11.5), CY, 4, [], 5, 0); at(26, -25, 1, () => { for (let i = 0; i < 6; i++) at(0, 0, 1, () => fill('M-1.500 -4L0 -13L1.500 -4Z', '#ffffff'), i * 1.047); dot(0, 0, 5, '#ffffff'); }, t * 0.8); for (const q of [0.4, 1.97, 3.54, 5.11]) stud(26 + Math.cos(q) * 16.500, -25 + Math.sin(q) * 16.5, 1.6, BRASS); glow(26, -25, 42, '#3fe4ff', 0.7 * pu);
  for (const [x, y] of [[50, -40], [71, -40]]) line(`M${x} ${y}V-56`, '#1d0c06', 7), line(`M${x} ${y}V-56`, BRASS[3], 4.4); dial(50, -57, 10, 3.6 + hot * 3 + Math.sin(t * 3) * 0.12); dial(72, -54, 7.500, 4.4 + hot * 2 + Math.sin(t * 4) * 0.1);
  // rear sight and a lever
  for (const x of [92, 124]) ff(`M${x - 3} -44V-54H${x + 3}V-44Z`, BRASS, 3, [], 2, 1); ff('M86 -60H130C134 -58 134 -53 130 -51H86Z', CY, 3, [['M88 -57H130', '#ffffff', 1.3]], 3, 1.1); for (const x of [86, 108, 130]) plate(`M${x - 3.500} -61.500H${x + 3.500}V-49.500H${x - 3.500}Z`, BRASS, 3, BRASS, [], 2, 0.9); glow(108, -55, 24, '#3fe4ff', 0.45 * pu);
  if (hot) at(214, -24, Math.min(1, 2.2 - pose.hit), () => { // the shot
    for (const [a, l, w] of [[0, 100, 17], [-0.34, 78, 13], [0.34, 78, 13], [-0.72, 58, 11], [0.72, 58, 11], [-1.15, 42, 8], [1.15, 42, 8]]) at(0, 0, 1, () => { fill(`M0 ${-w}Q${l * 0.5} ${-w * 0.7} ${l} 0Q${l * 0.5} ${w * 0.7} 0 ${w}Z`, '#ff9a2e'); fill(`M0 ${-w * 0.62}Q${l * 0.4} ${-w * 0.4} ${l * 0.76} 0Q${l * 0.4} ${w * 0.4} 0 ${w * 0.62}Z`, '#ffe07a'); fill(`M0 ${-w * 0.36}Q${l * 0.3} ${-w * 0.2} ${l * 0.55} 0Q${l * 0.3} ${w * 0.2} 0 ${w * 0.36}Z`, '#f2ffff'); }, a); for (let i = 0; i < 12; i++) { const a = -1 + i * 0.18, l = 56 + (i * 37) % 44; at(Math.cos(a) * l, Math.sin(a) * l, 1, () => fill('M-5 0L0 -1.800L6 0L0 1.800Z', i % 2 ? '#9cf6ff' : '#ffd56a'), a); } glow(24, 0, 105, '#ffb03a', 0.8); glow(8, 0, 50, '#7cf2ff', 0.8); });
}
function pauldron(t) { // clockwork, with the works showing; the shoulder joint is at 0,0
  at(-48, -230, 0.86, () => {
    gear(-27, -12, 15, 12, COPPER, t * 0.5); // the great cog, half behind the plate
    for (const [d, s] of [['M-25 34C-14 46 6 48 21 38L25 16H-28Z', 2], ['M-32 22C-18 36 9 38 28 26L31 4H-34Z', 3], ['M-37 9C-20 24 12 26 34 12L34 -8H-38Z', 4]]) plate(d, ENAM, s, BRASS, [], 7, 2.4); for (const [x, y] of [[-18, 34], [-1, 39], [15, 36], [-25, 22], [-2, 28], [22, 24], [-30, 10], [28, 12]]) stud(x, y, 1.6, BRASS);
    plate('M-42 2C-42 -20 -24 -34 0 -34C22 -34 38 -20 39 2C18 14 -20 15 -42 2Z', OLD, 3, BRASS, [['M-34 -10C-30 -20 -20 -27 -8 -29', BRASS[6], 2]], 8, 3);
    const W = 'M-33 -1C-31 -14 -18 -23 0 -23C17 -23 29 -14 30 -1C14 7 -16 8 -33 -1Z'; fill(W, '#150d10'); g.save(); g.clip(new Path2D(W)); gear(-18, -2, 12.5, 12, BRASS, t * 0.7); gear(2, -11, 10.500, 10, COPPER, -t * 0.84 + 0.3, 4); gear(20, 1, 12, 12, BRASS, t * 0.74 + 0.2); gear(2, 6, 6, 8, STEEL, t * 1.4, 4); g.restore(); line(W, OLD[0], 3.6); line(W, BRASS[5], 1.8); glow(0, -8, 26, '#ffb04a', 0.28);
    for (const [x, k] of [[-12, -4], [11, 4]]) { const d = `M${x + k * 0.2} -30C${x + k} -18 ${x + k * 1.3} -6 ${x + k} 8`; line(d, '#1d0c06', 6); line(d, BRASS[3], 3.8); line(d, BRASS[5], 1); stud(x + k * 0.4, -27, 1.7, IRON); stud(x + k, 7.5, 1.7, IRON); }
    for (const [x, y, q, h] of [[-30, -22, -0.75, 20], [-15, -31, -0.35, 25]]) thorn(x, y, q, h, 6, BRASS); }, 0.04, 0.96);
}
function face() { // four times life size; brow at y = 0, chin at y = 100
  const L = ramp('#2c0a10', '#8f3a3c', '#e8958a');
  // ear
  ff('M-52 -6C-66 -14 -74 0 -70 16C-67 30 -60 38 -52 38Z', SKIN, 3, [['M-54 2C-64 -2 -66 10 -61 20', SKIN[1], 3]], 6, 3.4);
  const F = 'M-54 -44H68L69 -14C69 -4 64 4 64 12C66 20 71 26 70 36C68 48 63 58 59 68C55 80 48 91 39 98C33 102 22 102 14 97C-4 86 -28 72 -41 55C-52 40 -56 20 -54 -44Z';
  ff(F, SKIN, 3, [
    ['M44 -44C54 -10 46 4 54 20C64 36 54 58 50 72C46 88 38 96 34 108L90 108V-44Z', SKIN[2]], // the side away from the light
    ['M-60 -44H80V-14C50 -24 0 -26 -34 -12C-46 -6 -50 10 -48 30L-62 30Z', SKIN[1]], // shadow of the helmet
    ['M-54 40C-40 52 -24 66 -10 84C2 94 12 100 20 110L-60 110Z', SKIN[2]], ['M-54 56C-36 68 -22 84 6 100L0 112H-60Z', SKIN[1]], // hollow cheek and jaw
    ['M-42 26C-28 36 -6 38 10 32C8 46 -8 54 -22 48C-34 42 -40 36 -42 26Z', mix(SKIN[3], SKIN[4], 0.55)], ['M-34 32C-22 38 -6 40 4 36C-2 44 -12 47 -20 44C-28 41 -32 38 -34 32Z', SKIN[4]], ['M-24 38C-16 41 -8 41 -2 39', SKIN[5], 2.6], // cheekbone
    ['M-32 2C-20 -8 6 -10 22 0C24 8 20 18 14 22C2 30 -20 26 -30 16Z', SKIN[2]], ['M37 1C46 -5 58 -5 65 1L64 16C56 24 44 22 38 16Z', SKIN[1]], // sockets
    ['M12 92C20 84 34 84 40 90C34 100 20 100 12 92Z', SKIN[4]], ['M18 90C24 87 30 87 34 89', SKIN[5], 2.4], ['M16 84C24 80 34 80 42 83', SKIN[1], 3]], 8, 3.6);
  // nose: lit bridge, shadow side, wing, nostril and tip
  fill('M22 -8C28 -2 26 10 28 22C28 34 22 42 20 50L30 58L46 57C52 53 52 48 48 42C42 28 38 12 38 -8Z', SKIN[3]); fill('M33 -6C36 12 40 28 47 42C52 50 50 56 44 58C42 48 38 40 36 28C34 16 32 6 33 -6Z', SKIN[1]); fill('M26 0C30 10 30 24 33 36C36 44 34 48 30 48C26 40 28 28 26 16Z', SKIN[4]); fill(ball(36, 47, 6, 5), SKIN[4]); line('M29 6C31 18 32 28 35 38', SKIN[5], 2.2); dot(35, 45, 2.4, SKIN[6]);
  line('M21 46C16 50 17 58 24 58', SKIN[0], 2.8); fill('M25 57C29 53 35 54 37 58C33 61 28 60 25 57Z', SKIN[0]); fill('M41 58C44 55 48 55 49 57C47 60 43 60 41 58Z', SKIN[0]);
  // lips: a sure, lopsided smile
  fill('M1 70C10 66 20 62 27 62.500C30 65 34 65 37 62.500C44 63 50 67 54 70C46 77 38 78 30 77C18 77 8 75 1 70Z', L[2]); fill('M6 72C18 75 28 74 34 75C40 75 48 73 52 71C49 84 41 90 32 90C21 90 12 84 6 72Z', L[3]); fill('M15 78C24 75 34 78 42 77C39 85 22 86 15 78Z', L[4]); line('M20 80C26 78 31 79 36 79', L[6], 2.4); line('M-5 66C2 72 14 73 24 73C30 75 34 75 38 73C44 73 50 72 55 68', '#22080a', 2.6); line('M-7 62C-9 65 -8 69 -5 71', SKIN[1], 2.2); line('M12 67.500C20 64 26 63 29 64', L[4], 1.8);
  // eyes
  const eye = (far) => { fill('M-20 3C-12 -8 6 -10 19 1C12 7.600 -8 9.400 -20 3Z', '#2a0e0c'); fill('M-15 3C-9 -4 6 -5 15 1C8 7 -6 8 -15 3Z', '#eadfd2'); fill('M-15 3C-9 -4 6 -5 15 1L14 0C6 -1 -6 -1 -15 3Z', '#9a8478'); g.save(); g.clip(new Path2D('M-15 3C-9 -4 6 -5 15 1C8 7 -6 8 -15 3Z')); dot(3, 0.5, 6.8, '#06343a'); dot(3, 0.8, 5.6, '#1f9c98'); fill('M-2 3A5.500 5.500 0 0 0 8 3Q3 5 -2 3Z', '#8ff5e0'); dot(3, 0.5, 2.7, '#04090c'); g.restore(); dot(0.6, -1.8, 1.7, '#ffffff'); line('M-22 4C-13 -9 6 -11 20 1', '#120506', 3); line('M-20 3L-26 -2', '#120506', far ? 0 : 3); line('M-14 -9C-4 -15 10 -13 18 -6', SKIN[1], 2.4); line('M-12 -7C-4 -12 8 -11 14 -6', SKIN[5], 1.6); line('M-12 8.500C-4 11 6 10 14 5', SKIN[1], 1.2); };
  at(-7, 14, 1.12, () => eye(0), -0.05); at(51, 13, 1.12, () => eye(1), 0.02, 0.7);
  // brows, one of them raised
  fill('M-37 -3C-26 -20 -4 -20 20 -9L20 0C-2 -10 -20 -10 -37 -3Z', '#4a0a32'); fill('M37 -4C46 -14 58 -16 67 -7C58 -8 48 -4 38 3Z', '#3a0828'); line('M-26 -10C-12 -17 2 -14 14 -8M-20 -9C-10 -12 2 -11 12 -5', HAIR[3], 1.3);
  // soot, and an old nick in the brow
  g.save(); g.globalAlpha = 0.35; fill('M-34 48L-14 54L-16 59L-36 53ZM-30 58L-14 63L-16 67L-30 63Z', '#0c0608'); g.restore();
}
const helmet = (...a) => wear('helm', () => helmetOwn(...a)); function helmetOwn(t) {
  // dome in riveted plates, a crest, a peak
  ff('M-80 -26C-86 -92 -46 -138 6 -138C58 -138 88 -96 84 -30Z', OLD, 3, [['M34 -138C60 -110 62 -60 56 -20H110V-138Z', OLD[2]], ['M66 -110C78 -80 78 -50 76 -20H110V-120Z', OLD[1]], ['M-68 -50C-68 -92 -44 -120 -14 -127', OLD[6], 5], ['M-30 -134C-46 -100 -48 -60 -44 -26', OLD[0], 9], ['M-27 -134C-43 -100 -45 -60 -41 -26', BRASS[5], 3],
    ['M-24 -52C-4 -58 0 -84 -14 -88C-24 -88 -24 -74 -14 -74M-18 -52C4 -46 18 -62 14 -78M-66 -48C-56 -54 -54 -68 -62 -72', OLD[0], 3.4], ['M-24 -50C-3 -56 1 -83 -13 -86M-17 -50C6 -44 20 -60 16 -77', BRASS[5], 1.4], ['M20 -48l8 6', OLD[0], 2.4]], 24, 4.6);
  plate('M-24 -146C-4 -164 30 -160 46 -142C62 -112 64 -70 60 -34H30C32 -72 16 -118 -24 -146Z', IRON, 3, BRASS, [['M2 -146C28 -116 40 -74 40 -40', IRON[6], 3]], 12, 7);
  for (const [x, y] of [[-68, -60], [-62, -84], [-50, -106]]) stud(x, y, 4, BRASS);
  fill('M-84 -14C-30 -36 70 -34 112 -6C70 -14 -20 -16 -84 -2Z', OLD[0]);
  plate('M-90 -34C-46 -58 46 -60 90 -38C112 -28 126 -14 126 -3C76 -28 -30 -32 -88 -8C-98 -14 -100 -26 -90 -34Z', OLD, 4, BRASS, [['M-80 -26C-40 -44 40 -46 100 -22', OLD[1], 3]], 9, 6); for (let i = 0; i < 7; i++) stud(-64 + i * 17, -33 - Math.sin(i / 6 * 2.4) * 6, 3, IRON);
  // cheek guard, hinged on a cog
  plate('M-94 -30L-48 -42L-40 -6C-38 16 -36 34 -46 54C-60 44 -84 22 -92 -4Z', OLD, 3, BRASS, [['M-62 16C-54 22 -50 32 -48 42', OLD[0], 3]], 9, 5); gear(-68, -10, 18, 9, COPPER, 0.2, 4);
  // lamp
  plate(ball(62, -84, 33, 35), IRON, 3, BRASS, [], 10, 8); plate(ball(66, -84, 25, 28), BRASS, 2, BRASS, [], 6, 5); const Y = ramp('#c06a10', '#ffd45a', '#fffbe0'); ff(ball(67, -84, 19, 22), Y, 4, [['M54 -96L78 -70M60 -102L84 -78', '#ffffff', 3]], 8, 3); fill(ball(66, -86, 10, 12), '#ffffff'); for (const q of [0.8, 2.4, 3.9, 5.5]) stud(62 + Math.cos(q) * 30, -84 + Math.sin(q) * 32, 3.4, BRASS); glow(67, -84, 100, '#ffd05a', 0.5 + 0.05 * Math.sin(t * 7));
}
function head(t) {
  at(20, -282, 0.292, () => {
    const s = Math.sin(t * 1.3) * 4;
    braid([[-52, -20], [-92, 30], [-84, 84], [-112 + s, 160]], 44, deep(HAIR, 0.3), 1); braid([[60, -24], [82, 20], [74, 60], [86, 104]], 24, deep(HAIR, 0.35), 0);
    face();
    braid([[-50, -22], [-66, 40], [-44, 90], [-66 + s, 188]], 42); braid([[-38, -26], [-46, 10], [-40, 46], [-42 + s, 108]], 25);
    at(0, -9, 1, () => helmet(t)); });
}
function draw(t) {
  const kick = pose.hit > 0 ? 14 * (pose.hit <= 1 ? pose.hit : 2 - pose.hit) : 0, D = deep(TEAL, 0.42), aim = () => { turn(-44, -232, strike(0.16, -0.13) + pose.near * 0.05); g.translate(-kick, 0); }, s = Math.sin(t * 1.3) * 1.2;
  engine(t);
  cloth([[-36, -170], [6, -160]], deep(TEAL, 0.35), 2, 122, 4, { seed: 6, flare: 1.75, sway: -26 + s * 2, trim: deep(BRASS, 0.3), k: 9 });
  step([18, -148], [60, -20], pose.far, pose.fl, () => legs(deep(PANTS, 0.42), deep(HIDE, 0.42), deep(BRASS, 0.4), deep(COPPER, 0.4), [18, -148], [58, -86], [60, -20], 0.97), () => shoe(60, 0.78, deep(HIDE, 0.42), deep(BRASS, 0.4)));
  step([-12, -148], [-50, -20], pose.near, pose.nl, () => legs(PANTS, HIDE, BRASS, COPPER, [-12, -148], [-26, -84], [-50, -20], 1.04), () => shoe(-51, 0.84, HIDE, BRASS));
  // braids down her back
  braid([[0, -268], [-24, -262], [-34, -230], [-70 + s, -200]], 13, deep(HAIR, 0.25)); braid([[2, -270], [-30, -272], [-62, -262], [-104 + s, -244 + s]], 13.5, deep(HAIR, 0.12));
  aim(); along([48, -232], [86, -178], 100, () => upper(D), 0.64); along([86, -178], [108, -140], 100, () => fore(deep(SKIN, 0.42)), 0.58); done();
  skirt(t); body(t);
  ff('M2 -276L32 -262L38 -240C22 -230 0 -232 -10 -242C0 -250 4 -260 2 -276Z', SKIN, 2, [['M2 -272L34 -254L36 -246C22 -246 8 -254 0 -262Z', SKIN[0]], ['M8 -258C12 -248 16 -242 20 -238M28 -252C26 -246 24 -242 22 -238', SKIN[1], 1.3], ['M3 -256C6 -248 10 -242 14 -238', SKIN[4], 1.4]], 4, 1.2);
  // collar and neckerchief
  ff('M-18 -250C-4 -240 26 -238 42 -250L40 -238C32 -230 26 -228 20 -222C8 -228 -10 -234 -20 -240Z', CREAM, 3, [['M-14 -244C0 -236 14 -232 20 -224M36 -246C30 -238 26 -234 21 -224', CREAM[1], 1.4], ['M-12 -247C4 -238 24 -238 38 -246', CREAM[6], 1]], 4, 1.2);
  ff('M-20 -254C-26 -246 -28 -238 -24 -230L-8 -236C-12 -242 -12 -248 -10 -254Z', TEAL, 4, [['M-19 -252C-24 -244 -25 -238 -22 -232', BRASS[5], 1.3]], 4, 1.2); ff('M40 -256C48 -250 50 -242 46 -234L34 -238C38 -244 39 -250 40 -256Z', TEAL, 2, [], 4, 1.2);
  aim(); const H = [4, -148];
  at(H[0], H[1], 1, () => { cannon(t); grip(107, 7, 0.64, 0.06, deep(GLOVE, 0.2)); }, -0.07);
  const E = [-62, -168];
  along([-46, -230], E, 100, () => { upper(TEAL); line('M-22 50C-8 60 8 56 18 48M-20 70C-6 78 10 72 19 62', TEAL[0], 2.4); line('M-21 46C-8 56 8 52 18 44M-19 66C-6 74 10 68 19 58', TEAL[5], 1.3); }, 0.76);
  along(E, H, 100, () => { fore(SKIN); plate('M-23 42C-8 50 10 48 22 38C22 60 16 80 13 98L-13 98C-18 80 -24 60 -23 42Z', ENAM, 3, BRASS, [['M-20 56C-6 63 8 61 21 52M-17 74C-6 80 6 79 18 70', BRASS[1], 4], ['M-20 56C-6 63 8 61 21 52M-17 74C-6 80 6 79 18 70', BRASS[4], 2], ['M-14 50C-16 62 -12 78 -9 92', ENAM[6], 1.6]], 7, 2.6); }, 0.68);
  at(E[0], E[1], 1, () => { ff('M-15 -15C-6 -10 8 -10 17 -16L20 -5C10 4 -8 5 -17 -2Z', TEAL, 4, [['M-15 -8C-6 -2 8 -3 18 -10', TEAL[1], 1.6]], 4, 1.4); line('M-16 -4C-8 2 9 1 19 -7', BRASS[4], 1.6); }, -0.12);
  grip(H[0], H[1] + 2, 0.72, 0.06, GLOVE); pauldron(t); done();
  head(t);
}
export const hero = { size: [700, 450], air: ['#ffe9b8', '#0d1a3c', '#ffe2a6'], draw };
export const dye = { L: [TEAL, ENAM], D: [IRON, PANTS], T: [BRASS, COPPER, OLD], H: [STEEL], G: [CY] }; // what shop items may recolour: main, dark, trim, light, glow
