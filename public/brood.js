// Pictures for Defend the Crystal: its monsters and mini-bosses, and the warnings they leave on the floor.
import { shape, oval, limb, INK } from './beasts.js';
const TAU = Math.PI * 2;
// Shadow, height of the health bar and its width, for each kind.
export const SIZE = { guard: [19, 72, 34], slime: [24, 52, 34], slimelet: [12, 30, 18], bat: [11, 74, 24], boar: [27, 62, 36], mole: [18, 56, 30], lobber: [18, 76, 32], imp: [12, 54, 24], caller: [16, 92, 34], bone: [12, 52, 22], toad: [23, 54, 34], wisp: [13, 80, 30], egg: [15, 44, 24], spider: [15, 38, 20], bull: [46, 158, 96], queen: [58, 122, 96], frost: [50, 172, 96], siege: [50, 182, 96], lich: [28, 160, 96],
  scarab: [30, 78, 34], jackal: [19, 92, 34], yeti: [38, 142, 62], shard: [28, 128, 36], knight: [19, 98, 34], ghost: [20, 100, 34], myco: [27, 98, 36], magma: [46, 124, 62], warden: [38, 118, 60] };
const eyes = (g, list, color = '#ffe98a', r = 3.2) => { for (const [x, y] of list) { oval(g, x, y, r, r * 1.1, color, 1.5); g.fillStyle = INK; g.fillRect(x, y - 1.5, r * 0.75, r); } };
const glow = (g, x, y, r, c) => { oval(g, x, y, r, r, c + '30', 0); oval(g, x, y, r * 0.65, r * 0.65, c + '50', 0); };
const stars = (g, m, y, time) => { if (m.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 4 + i * 1.57; oval(g, 8 + Math.cos(a) * 30, y + Math.sin(a) * 8, 3.6, 3.6, '#ffe27a', 1.8); } };

const DRAW = {
  guard(g, m, st) {
    const skin = '#7fae4d', hit = m.sw > 0 ? 7 : 0;
    limb(g, [[-6, -13], [-8 + st, 0]], skin, 5.5); limb(g, [[6, -13], [8 - st, 0]], skin, 5.5); shape(g, [[-14, -34], [12, -34], [14, -9], [-15, -9]], '#5f6d78', 3.2); shape(g, [[-15, -17], [14, -17], [14, -11], [-15, -11]], '#6d4a34', 2);
    oval(g, 0, -44, 13, 11.5, skin); shape(g, [[-14, -44], [-12, -57], [1, -62], [14, -56], [15, -43], [6, -46], [-6, -46]], '#8d99a3', 3); shape(g, [[-3, -60], [1, -72], [6, -60]], '#c23b2e', 2.4); eyes(g, [[3, -42], [10, -42]]);
    g.save(); g.translate(hit, 0); shape(g, [[9, -47], [23, -51], [34, -45], [34, -19], [22, -3], [10, -18]], '#8a5a33', 4); shape(g, [[13, -43], [23, -46], [30, -42], [30, -21], [22, -10], [14, -21]], '#b3493c', 2); shape(g, [[20, -36], [24, -36], [24, -30], [28, -30], [28, -26], [24, -26], [24, -17], [20, -17], [20, -26], [16, -26], [16, -30], [20, -30]], '#f0d9a0', 0); for (const [x, y] of [[12, -44], [32, -42], [32, -21], [12, -20]]) oval(g, x, y, 2.2, 2.2, '#dbe5e8', 1.3); g.restore();
  },
  slime(g, m, st, time) {
    const q = Math.sin(time * 7 + m.id) * 0.1, small = m.k === 'slimelet', c = small ? ['#8fd86a', '#c7f59c', '#4f9a3f'] : ['#5fbf6a', '#a4eba0', '#357f4a']; g.save(); if (small) g.scale(0.52, 0.52); g.scale(1 + q, 1 - q);
    shape(g, [[-27, 0], [-29, -13], [-22, -30], [-7, -41], [9, -40], [23, -28], [29, -12], [27, 0], [12, 3], [-12, 3]], c[0], 4); shape(g, [[-27, -1], [-28, -9], [0, -3], [28, -9], [27, 0], [12, 2], [-12, 2]], c[2], 0); shape(g, [[-18, -25], [-7, -36], [2, -36], [-10, -23]], c[1], 0);
    if (!small) { limb(g, [[-14, -13], [-6, -17]], '#efe9d8', 3); for (const [x, y] of [[-15, -11], [-15, -15], [-5, -19], [-5, -15]]) oval(g, x, y, 2, 2, '#efe9d8', 1); } // an old bone inside
    oval(g, 6, -22, 6, 7, '#fff', 2.4); oval(g, 19, -21, 5, 6, '#fff', 2.4); g.fillStyle = INK; g.fillRect(7, -24, 4, 6); g.fillRect(20, -23, 4, 6); g.beginPath(); g.moveTo(5, -11); g.quadraticCurveTo(13, -5, 21, -11); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); g.restore();
  },
  bat(g, m, st, time) {
    const f = Math.sin(time * 17 + m.id) * 13; g.save(); g.translate(0, -40 + Math.sin(time * 5 + m.id) * 5);
    for (const s of [-1, 1]) shape(g, [[s * 5, -4], [s * 16, -15 - f], [s * 35, -11 - f], [s * 29, -1 - f * 0.4], [s * 24, 0 - f * 0.2], [s * 20, 8 - f * 0.2], [s * 13, 4], [s * 6, 9]], s < 0 ? '#5b3a66' : '#74498a', 2.8);
    oval(g, 0, 1, 10, 11, '#8a5a9e', 3); shape(g, [[-9, -5], [-10, -20], [-1, -9]], '#8a5a9e', 2.4); shape(g, [[2, -9], [11, -20], [10, -4]], '#8a5a9e', 2.4); eyes(g, [[0, -2], [7, -2]], '#ff7a6b', 2.8); shape(g, [[0, 5], [2, 10], [4, 5]], '#fff', 1); shape(g, [[5, 5], [7, 10], [9, 5]], '#fff', 1); g.restore();
  },
  boar(g, m, st) {
    const fur = '#8a5638', dark = '#5e3826'; if (m.dash > 0) g.rotate(0.08); for (const [x, k, c] of [[-17, 1, dark], [13, -1, dark], [-12, -1, fur], [18, 1, fur]]) limb(g, [[x, -15], [x + st * k, 0]], c, 6);
    shape(g, [[-29, -20], [-26, -36], [-8, -45], [14, -42], [28, -30], [24, -12], [-4, -9], [-26, -11]], fur, 3.8); shape(g, [[-27, -34], [-22, -47], [-15, -40], [-8, -52], [0, -43], [8, -51], [14, -40], [-4, -36]], dark, 2.6); limb(g, [[-28, -28], [-37, -33], [-34, -40]], dark, 2.4);
    shape(g, [[14, -39], [30, -38], [45, -27], [46, -17], [32, -12], [16, -15]], '#9c6645', 3.5); oval(g, 45, -22, 4.6, 6.5, '#d99a8a', 2.4); oval(g, 46, -23, 1.2, 1.7, INK, 0); shape(g, [[15, -37], [12, -49], [24, -40]], dark, 2.4); shape(g, [[34, -17], [40, -31], [45, -34], [40, -15]], '#fff3d6', 2.4); eyes(g, [[27, -30]], m.busy > 0 ? '#ff6b57' : '#ffe98a', 3.4); stars(g, m, -60, st);
    if (m.busy > 0 && !(m.dizzy > 0)) for (const x of [52, 59]) oval(g, x, -19 - (x - 52), 4, 3, '#ffffff90', 0);
  },
  mole(g, m, st, time) {
    const dirt = (n, h) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; shape(g, [[Math.cos(a) * 20 - 8, Math.sin(a) * 8 + 2], [Math.cos(a) * 20, Math.sin(a) * 8 - h - (i % 3) * 3], [Math.cos(a) * 20 + 8, Math.sin(a) * 8 + 2]], i % 2 ? '#7a5438' : '#94694a', 2.2); } };
    if (m.dig) { const j = Math.sin(time * 24) * 2; oval(g, -20, 2, 13, 5, '#7a543890', 0); g.save(); g.translate(0, j); dirt(7, 13); g.restore(); return; }
    limb(g, [[-7, -9], [-9 + st, 0]], '#c98f86', 5); limb(g, [[7, -9], [9 - st, 0]], '#c98f86', 5); shape(g, [[-17, -8], [-18, -28], [-8, -43], [8, -43], [18, -28], [16, -7]], '#57505f', 3.5); oval(g, 3, -19, 10, 11, '#8b8094', 0);
    const up = m.sw > 0 ? -14 : 0; for (const [x, k] of [[-17, -1], [19, 1]]) { limb(g, [[x * 0.75, -26], [x + k * 5, -20 + up]], '#57505f', 6); for (const v of [-4, 1, 6]) shape(g, [[x + k * 5, -22 + v + up], [x + k * 17, -21 + v * 1.5 + up], [x + k * 5, -18 + v + up]], '#efe9d8', 1.8); }
    shape(g, [[6, -40], [25, -33], [7, -26]], '#736a7d', 2.8); oval(g, 25, -33, 4.4, 4, '#f08a9a', 2.2); shape(g, [[-13, -45], [-9, -55], [6, -56], [12, -44]], '#e0a53c', 3); oval(g, 4, -51, 5, 5, '#fff3b0', 2.2); eyes(g, [[8, -37]], '#fff', 2.6);
  },
  lobber(g, m, st, time) {
    const skin = '#a9b84a', hit = m.sw > 0; limb(g, [[-6, -12], [-7 + st, 0]], skin, 5); limb(g, [[7, -12], [8 - st, 0]], skin, 5); limb(g, [[-13, -30], [-21, -19]], skin, 5);
    shape(g, [[-24, -47], [-7, -50], [-6, -17], [-24, -16]], '#8a5a33', 3.2); for (const [x, y] of [[-19, -51], [-10, -54]]) { oval(g, x, y, 7, 7, '#343c40', 2.6); limb(g, [[x + 2, y - 7], [x + 4, y - 12]], '#c79b62', 1.4); }
    shape(g, [[-12, -35], [13, -35], [16, -9], [-14, -9]], '#7a4a68', 3.2); g.fillStyle = '#e0b04a'; g.fillRect(-13, -18, 28, 4); oval(g, 2, -45, 14, 12, skin); shape(g, [[-11, -49], [-23, -54], [-11, -40]], skin, 2.4); shape(g, [[-12, -50], [-6, -60], [10, -60], [16, -49]], '#6d4a34', 2.8); for (const x of [0, 11]) { oval(g, x, -46, 5, 5, '#8a5a33', 2.4); oval(g, x, -46, 2.8, 2.8, '#9fdcff', 0); } limb(g, [[-1, -37], [10, -37]], INK, 0);
    const y = hit ? -58 : -32; limb(g, [[12, -30], [22, y + 6]], skin, 5); if (!hit) { oval(g, 24, y, 8.5, 8.5, '#343c40', 2.8); limb(g, [[27, y - 7], [30, y - 12]], '#c79b62', 1.6); oval(g, 31, y - 14, 3 + Math.sin(time * 20) * 0.8, 3, '#ffd35c', 0); }
  },
  imp(g, m, st, time) {
    const red = '#d9523c'; g.save(); g.translate(0, -Math.abs(st) * 1.3); limb(g, [[-3, -12], [-7 + st * 2, 0]], red, 3.6); limb(g, [[4, -12], [8 - st * 2, 0]], red, 3.6); limb(g, [[-6, -15], [-17, -12], [-21, -23 + st]], '#8f2f2a', 2.6); shape(g, [[-25, -22 + st], [-21, -32 + st], [-16, -23 + st]], '#8f2f2a', 1.8);
    shape(g, [[-8, -27], [8, -27], [7, -10], [-7, -10]], red, 2.8); limb(g, [[7, -23], [17, -26 - (m.sw > 0 ? 8 : 0)]], red, 3.4); limb(g, [[-6, -23], [6, -18]], red, 3.4); shape(g, [[15, -30], [23, -31], [21, -23]], '#efe9d8', 1.6); oval(g, 1, -36, 12, 11, red);
    shape(g, [[-8, -43], [-14, -57], [-1, -46]], '#efe9d8', 2.2); shape(g, [[5, -46], [15, -58], [11, -42]], '#efe9d8', 2.2); eyes(g, [[0, -37], [9, -37]], '#ffe27a', 3.4); shape(g, [[-3, -31], [11, -31], [4, -26]], '#4a1f22', 1.8); g.restore();
  },
  caller(g, m, st, time) {
    const cast = m.sw > 0, b = Math.sin(time * 3 + m.id) * 2; shape(g, [[-13, -46], [12, -46], [20, 0], [12, -4], [6, 1], [-1, -4], [-8, 1], [-13, -4], [-20, 0]], '#3f3557', 3.4); shape(g, [[-4, -45], [7, -45], [8, -6], [-5, -6]], '#62528a', 0); limb(g, [[-13, -30], [13, -30]], '#a89046', 1.6); oval(g, 1, -27, 4.6, 5, '#efe9d8', 2); 
    limb(g, [[22, 1], [21, -66]], '#6d5a48', 3); limb(g, [[9, -38], [21, -40 - (cast ? 12 : 0)]], '#3f3557', 5); glow(g, 22, -74 + b, cast ? 24 : 15, '#7dffb0'); oval(g, 22, -73, 9, 8.5, '#efe9d8', 2.6); shape(g, [[17, -68], [27, -68], [25, -62], [19, -62]], '#efe9d8', 1.8); g.fillStyle = '#2f9f62'; g.fillRect(18, -76, 3.5, 5); g.fillRect(24, -76, 3.5, 5);
    shape(g, [[-14, -43], [-16, -60], [-3, -76], [12, -66], [15, -44], [2, -39]], '#4d4169', 3.4); shape(g, [[-3, -47], [-4, -60], [4, -65], [12, -58], [12, -46], [4, -43]], '#17131f', 0); oval(g, 2, -54, 2.4, 2.8, '#7dffb0', 0); oval(g, 9, -54, 2.4, 2.8, '#7dffb0', 0);
  },
  bone(g, m, st) {
    const c = '#d8e6cf', y = m.sw > 0 ? -12 : -32; limb(g, [[-4, -13], [-6 + st, 0]], c, 2.6); limb(g, [[4, -13], [7 - st, 0]], c, 2.6); limb(g, [[0, -13], [1, -27]], c, 3); for (const v of [-24, -19]) limb(g, [[-7, v], [8, v]], c, 1.8); limb(g, [[7, -24], [15, -20]], c, 2.4); shape(g, [[13, -20], [27, y - 4], [30, y + 2], [17, -16]], '#9a8a6a', 2.2); limb(g, [[-6, -24], [-12, -16]], c, 2.4);
    shape(g, [[-9, -35], [-8, -45], [2, -49], [12, -44], [12, -34], [7, -32], [6, -28], [-2, -28], [-3, -32]], c, 2.8); oval(g, 0, -39, 2.8, 3.2, INK, 0); oval(g, 8, -39, 2.8, 3.2, INK, 0); oval(g, 0.6, -39, 1.4, 1.4, '#7dffb0', 0); oval(g, 8.6, -39, 1.4, 1.4, '#7dffb0', 0);
  },
  toad(g, m, st, time) {
    const spit = m.sw > 0, puff = spit ? 9 : 4 + Math.sin(time * 4 + m.id) * 2; shape(g, [[-26, -4], [-30, -16], [-18, -24], [-8, -8], [-12, 1]], '#4f7d58', 3); limb(g, [[-22, 0], [-8, 1]], '#4f7d58', 3.6); limb(g, [[12, -8], [17 + st * 0.4, 0], [25 + st * 0.4, 1]], '#6b9c68', 4);
    shape(g, [[-24, -10], [-18, -29], [2, -38], [20, -34], [27, -20], [20, -6], [-10, -3]], '#6b9c68', 3.8); oval(g, 14, -12, 13, puff + 4, '#e5e59a', 2.6); for (const [x, y, r] of [[-14, -24, 4], [-5, -31, 3.4], [-6, -20, 2.8], [-18, -14, 3]]) oval(g, x, y, r, r, '#b455c9', 1.8);
    limb(g, [[8, -22], [28, -20]], INK, 0); g.beginPath(); g.moveTo(6, -21); g.quadraticCurveTo(18, -15, 28, -21); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); oval(g, 5, -38, 6.5, 6.5, '#6b9c68', 2.8); oval(g, 18, -38, 6.5, 6.5, '#6b9c68', 2.8); eyes(g, [[6, -39], [19, -39]], '#ffd23c', 4); if (spit) oval(g, 32, -20, 5, 4, '#a7e04a', 2);
  },
  wisp(g, m, st, time) {
    const b = Math.sin(time * 3 + m.id) * 5, c = Math.sin(time * 6 + m.id) * 4; g.save(); g.translate(0, -8 + b); glow(g, 0, -34, 34, '#8fe4ff'); shape(g, [[-12, -28], [-10, -13], [-4 + c, 4], [2, -9], [9 + c, -1], [12, -28]], '#a9e8ff', 2.8); shape(g, [[-16, -34], [-12, -52], [-3, -45], [2, -66], [8, -46], [17, -53], [16, -33], [8, -22], [-7, -22]], '#d9f8ff', 3.2); shape(g, [[2, -66], [8, -46], [2, -36], [-3, -45]], '#8fd4f5', 0);
    eyes(g, [[0, -36], [9, -36]], '#3a6fd0', 3.4); oval(g, 5, -27, 3, 2.4, '#2b4a80', 0); for (let i = 0; i < 3; i++) { const a = time * 2 + i * 2.09, x = Math.cos(a) * 27, y = -34 + Math.sin(a) * 9; shape(g, [[x, y - 7], [x + 4, y], [x, y + 7], [x - 4, y]], '#fff', 1.8); } g.restore();
  },
  egg(g, m, st, time) {
    const late = m.busy < 1.5, w = Math.sin(time * (late ? 40 : 6)) * (late ? 0.12 : 0.03); g.save(); g.rotate(w); shape(g, [[-15, 1], [-24, 4], [-12, -9], [12, -9], [24, 4], [14, 1]], '#efefef', 2); oval(g, 0, -17, 14, 18, '#d8cbe8', 3.4); oval(g, -4, -24, 4, 6, '#fff', 0); for (const [x, y] of [[4, -12], [-6, -9], [7, -23]]) oval(g, x, y, 2.6, 2.6, '#8a5a9e', 0);
    if (late) { g.beginPath(); g.moveTo(-9, -28); g.lineTo(-3, -21); g.lineTo(2, -28); g.lineTo(8, -20); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); } g.restore();
  },
  spider(g, m, st) {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) limb(g, [[(i - 1) * 6, -11], [(i - 1) * 12 + s * 5, -22 + i], [(i - 1) * 14 + s * 9 + st * (i % 2 ? 1 : -1) * 0.7, 0]], '#4a3a5c', 1.6);
    oval(g, -8, -14, 11, 9, '#6b4a86', 2.8); shape(g, [[-10, -19], [-6, -14], [-10, -9], [-14, -14]], '#e0607a', 0); oval(g, 8, -12, 7.5, 6.5, '#57406d', 2.6); for (const [x, y] of [[8, -15], [12, -14], [10, -11], [14, -10]]) oval(g, x, y, 1.7, 1.7, '#ff8f6b', 0); shape(g, [[13, -8], [17, -2], [10, -7]], '#fff', 1.2);
  },

  bull(g, m, st, time) {
    const wild = m.hp < m.max * 0.5, fur = wild ? '#8f3f33' : '#7a4a38', dark = '#4c2c24', up = m.sw > 0.3 && !(m.dash > 0), run = m.dash > 0 ? Math.sin(time * 28) * 12 : st * 1.3; g.save(); if (m.dash > 0) { g.translate(6, 0); g.rotate(0.22); }
    limb(g, [[-15, -36], [-19 + run, -5]], dark, 14); limb(g, [[15, -36], [18 - run, -5]], fur, 14); for (const x of [-19 + run, 18 - run]) shape(g, [[x - 11, -8], [x + 10, -8], [x + 13, 2], [x - 12, 2]], '#2d2526', 3); limb(g, [[-24, -42], [-46, -34 + st], [-50, -52 + st]], dark, 4);
    limb(g, [[-31, -88], [-46, -64], [-38, -46]], fur, 14); shape(g, [[-34, -94], [-18, -108], [20, -108], [37, -92], [26, -56], [20, -36], [-20, -36], [-26, -58]], fur, 4.5); shape(g, [[-10, -92], [22, -92], [18, -58], [-6, -58]], '#a06a4e', 0); shape(g, [[-25, -50], [25, -50], [22, -26], [6, -18], [-6, -24], [-22, -20]], '#5b2230', 3.6); shape(g, [[-26, -55], [26, -55], [25, -46], [-25, -46]], '#c9963c', 3); oval(g, 2, -50, 8, 8, '#efe9d8', 2.8);
    limb(g, [[-30, -96], [18, -58]], '#3c2c2a', 4); g.save(); g.translate(34, -88); g.rotate(up ? -1 : 0.2); limb(g, [[0, 0], [14, 20]], fur, 14); limb(g, [[12, 36], [22, -44]], '#6d4a34', 6); for (const s of [-1, 1]) shape(g, [[21 + s * 3, -44], [21 + s * 26, -58], [21 + s * 31, -36], [21 + s * 26, -16], [20 + s * 3, -26]], '#b7c1c9', 3.6); g.restore();
    g.save(); g.translate(12, -110); if (m.dash > 0) g.rotate(0.35); for (const [x, s] of [[-14, -1], [20, 1]]) { shape(g, [[x, -8], [x + s * 24, -8], [x + s * 36, -34], [x + s * 26, -22], [x + s * 4, -24]], '#fff0cf', 3.6); shape(g, [[x + s * 28, -20], [x + s * 36, -34], [x + s * 31, -14]], '#c23b2e', 0); } shape(g, [[-20, -22], [4, -32], [26, -22], [29, 0], [22, 20], [-4, 20], [-16, 2]], fur, 4); shape(g, [[-18, -21], [4, -33], [25, -22], [12, -14], [4, -20], [-6, -13]], dark, 2.4); shape(g, [[0, 4], [28, 3], [32, 18], [22, 26], [2, 24]], '#d3a083', 3.4); oval(g, 11, 12, 2.6, 3.4, INK, 0); oval(g, 24, 12, 2.6, 3.4, INK, 0); g.beginPath(); g.arc(18, 20, 7, 0.1, 3.04); g.strokeStyle = '#f0c04a'; g.lineWidth = 3.4; g.stroke(); eyes(g, [[3, -6], [19, -6]], wild ? '#ff5a3c' : '#ffd23c', 4.4); limb(g, [[-5, -14], [7, -10]], dark, 2.4); limb(g, [[27, -14], [16, -10]], dark, 2.4);
    if (wild || m.busy > 0) for (const x of [38, 47, 57]) oval(g, x, 16 + (x % 3) * 2 + Math.sin(time * 8 + x) * 2, 6, 4.5, '#ffffff70', 0); stars(g, m, -48, time); g.restore(); g.restore();
  },
  queen(g, m, st, time) {
    const hop = m.hop > 0 ? Math.sin((1 - m.hop) * Math.PI) * 120 : 0, sk = '#4d3566', hi = '#6e4c94'; g.translate(0, -hop); const legs = (front) => { for (let i = 0; i < 4; i++) { const x = -10 + i * 11, s = i < 2 ? -1 : 1, k = Math.sin(time * 9 + i * 1.7 + front) * (m.busy > 0 ? 1 : 6), o = front * 8; limb(g, [[x, -46], [x + s * (s < 0 ? 58 - i * 16 : i * 14 - 8), -88 + o], [x + s * (s < 0 ? 88 - i * 26 : i * 24 - 16) + k, 2 + (front ? 4 : -8)]], front ? hi : sk, 6); const q = x + s * (s < 0 ? 58 - i * 16 : i * 14 - 8); shape(g, [[q - 5, -89 + o], [q, -103 + o], [q + 5, -89 + o]], '#e0607a', 2); } };
    legs(0); shape(g, [[-76, -48], [-70, -80], [-46, -98], [-18, -90], [-6, -62], [-16, -32], [-46, -20], [-70, -28]], sk, 4.6); shape(g, [[-64, -72], [-46, -88], [-26, -82], [-40, -72]], hi, 0); shape(g, [[-46, -80], [-34, -63], [-44, -56], [-32, -38], [-56, -38], [-46, -56], [-57, -64]], '#ff6b7d', 2.6); for (const [x, y] of [[-68, -40], [-22, -46], [-24, -72]]) oval(g, x, y, 4, 4, '#ffb0ba', 0);
    oval(g, 12, -50, 27, 22, hi, 4.2); legs(1); shape(g, [[12, -72], [18, -92], [28, -80], [36, -98], [42, -80], [54, -90], [53, -70]], '#f0c04a', 3.2); oval(g, 32, -58, 22, 19, sk, 4); for (const [x, y, r] of [[26, -64, 4.6], [40, -65, 5.4], [33, -72, 3], [48, -72, 3], [20, -72, 2.6]]) oval(g, x, y, r, r, m.hp < m.max * 0.5 ? '#ff5a4a' : '#ffd95c', 1.8);
    const j = m.sw > 0 ? 7 : 0; shape(g, [[26, -48], [22 - j, -34], [32, -24], [34, -44]], '#efe9d8', 3); shape(g, [[42, -46], [52 + j, -34], [42, -23], [36, -43]], '#efe9d8', 3); for (const x of [31, 43]) oval(g, x, -19 + ((time * 14 + x) % 16), 2.2, 3, '#a7e04a', 1);
  },
  frost(g, m, st, time) {
    const ice = '#8fc9e8', deep = '#4d86b5', lit = '#dff6ff', up = m.sw > 0.35 ? -34 : 0, wild = m.hp < m.max * 0.5; glow(g, 0, -70, 82, '#9fe6ff');
    for (const [x, k] of [[-20, 1], [20, -1]]) shape(g, [[x - 15, -44], [x + 14, -44], [x + 17 + st * k, 1], [x - 18 + st * k, 1]], deep, 4.2);
    shape(g, [[-46, -112], [-62, -84], [-66, -44], [-50, -32], [-38, -48], [-36, -84]], deep, 4.2); shape(g, [[-39, -128], [-10, -142], [28, -138], [47, -116], [38, -62], [22, -38], [-24, -38], [-38, -66]], ice, 5); shape(g, [[-39, -128], [-10, -142], [4, -112], [-18, -86]], lit, 0); shape(g, [[-18, -86], [4, -112], [26, -78], [2, -50]], '#a9dcf3', 0); shape(g, [[26, -78], [38, -62], [22, -38], [2, -50]], deep, 0); g.beginPath(); for (const [a, b] of [[[4, -112], [-18, -86]], [[4, -112], [26, -78]], [[26, -78], [2, -50]], [[-18, -86], [2, -50]]]) { g.moveTo(...a); g.lineTo(...b); } g.strokeStyle = '#ffffffb0'; g.lineWidth = 2.4; g.stroke();
    oval(g, 4, -80, 9, 10, wild ? '#ff8a6b' : '#5fe6ff', 3); oval(g, 2, -83, 3, 3, '#fff', 0); for (const [x, y, q, r] of [[-38, -122, -54, -158], [-22, -134, -26, -176], [40, -122, 58, -154], [26, -136, 34, -172]]) shape(g, [[x - 9, y + 5], [q, r], [x + 10, y + 1]], lit, 3.4);
    g.save(); g.translate(0, up); shape(g, [[40, -116], [58, -108], [68, -76], [70, -50], [46, -46], [42, -80]], ice, 4.4); shape(g, [[42, -62], [72, -64], [82, -42], [70, -22], [46, -24], [36, -42]], lit, 4.2); for (const x of [50, 62]) limb(g, [[x, -26], [x + 1, -36]], deep, 1.4); g.restore();
    shape(g, [[-10, -142], [-8, -164], [10, -172], [30, -166], [34, -140], [20, -128], [2, -128]], ice, 4.2); shape(g, [[-8, -164], [10, -172], [30, -166], [27, -156], [-5, -153]], '#fff', 2.4); eyes(g, [[8, -148], [24, -148]], wild ? '#ff7a5c' : '#2f6fd8', 4); shape(g, [[0, -138], [32, -138], [28, -112], [20, -124], [14, -106], [8, -124], [2, -116]], '#fff', 2.8);
    for (let i = 0; i < 5; i++) { const u = (time * 0.4 + i * 0.2) % 1; g.globalAlpha = 1 - u; oval(g, Math.sin(i * 9) * 60, -150 * (1 - u), 3.4, 3.4, '#fff', 0); } g.globalAlpha = 1;
  },
  siege(g, m, st, time) {
    const skin = '#6f9080', dark = '#48665a', up = m.sw > 0.35, wood = '#8a5a33'; limb(g, [[-18, -36], [-20 + st, -5]], dark, 18); limb(g, [[18, -36], [20 - st, -5]], skin, 18); for (const x of [-20 + st, 20 - st]) shape(g, [[x - 13, -8], [x + 14, -8], [x + 20, 2], [x - 13, 2]], dark, 3.2);
    shape(g, [[-52, -150], [-26, -158], [-20, -92], [-46, -86]], '#6d4a34', 4); for (const [x, y, r] of [[-44, -158, 13], [-27, -164, 12], [-37, -172, 11]]) { oval(g, x, y, r, r, '#8f949b', 3.4); oval(g, x - 3, y - 4, 3.4, 3, '#c6cad0', 0); }
    oval(g, 0, -78, 44, 44, skin, 5); oval(g, 8, -66, 29, 28, '#9cb8a4', 0); oval(g, 13, -56, 2.6, 3.4, dark, 0); shape(g, [[-42, -58], [42, -58], [36, -30], [14, -20], [-12, -20], [-37, -32]], '#5b4636', 4); shape(g, [[-43, -62], [43, -62], [42, -51], [-41, -51]], '#c9963c', 3); shape(g, [[-32, -112], [-14, -120], [42, -66], [36, -58]], '#4a3a34', 3); for (const u of [0.2, 0.5, 0.8]) oval(g, -23 + 62 * u, -115 + 53 * u, 3.6, 3.6, '#dbe5e8', 1.6);
    shape(g, [[-48, -106], [-36, -124], [-14, -114], [-22, -94]], '#8d959d', 3.8); shape(g, [[-38, -120], [-44, -138], [-26, -118]], '#efe9d8', 2.4);
    g.save(); g.translate(2, -122); shape(g, [[-18, -20], [6, -30], [26, -18], [30, 8], [16, 20], [-10, 18], [-22, 4]], skin, 4.2); shape(g, [[-20, -13], [-14, -34], [8, -40], [28, -28], [29, -14], [4, -20]], '#8d959d', 3.6); shape(g, [[2, -40], [8, -58], [15, -38]], '#c23b2e', 2.6); eyes(g, [[8, -8], [22, -8]], '#ff9a3c', 3.8); limb(g, [[0, -15], [13, -12]], dark, 2.4); limb(g, [[29, -15], [19, -12]], dark, 2.4); oval(g, 17, 0, 6, 5, '#9cb8a4', 2.6); shape(g, [[-4, 7], [27, 6], [22, 16], [2, 17]], '#3a2422', 2.6); for (const x of [1, 20]) shape(g, [[x - 4, 15], [x, -4], [x + 5, 15]], '#fff3d6', 2.2); g.restore();
    g.save(); g.translate(30, -88); g.rotate(up ? -0.75 : 0.06); limb(g, [[0, 0], [8, 26]], skin, 17); shape(g, [[-26, 18], [54, 12], [54, 36], [-26, 40]], wood, 4); for (const x of [-10, 18]) shape(g, [[x, 16], [x + 8, 15], [x + 8, 39], [x, 39]], '#566167', 2.6); shape(g, [[48, 6], [72, 4], [86, 24], [72, 44], [48, 42]], '#9aa4ac', 4.2); for (const y of [10, 36]) shape(g, [[66, y], [88, y + (y < 20 ? -7 : 7)], [74, y + (y < 20 ? 9 : -9)]], '#fff0cf', 2.8); oval(g, 70, 20, 3.4, 3.4, '#ffd23c', 1.8); oval(g, 10, 30, 10, 9, skin, 3.4); g.restore();
  },
  lich(g, m, st, time) {
    const b = Math.sin(time * 2.4) * 6, wild = m.hp < m.max * 0.5, fire = wild ? '#ff7ad9' : '#7dffd0', cast = m.sw > 0.2, w = Math.sin(time * 4) * 5; g.save(); g.translate(0, -16 + b); glow(g, 2, -78, 78, fire);
    shape(g, [[-22, -98], [-46, -54], [-52 + w, 2], [-34 + w, -12], [-22 + w, 9], [-6 + w, -8], [8 + w, 10], [20 + w, -10], [36 + w, 4], [32, -52], [24, -98]], '#2f2747', 4.4); shape(g, [[-10, -96], [16, -96], [20, -24], [4, -10], [-14, -24]], '#5b3a7a', 3); for (const y of [-78, -62, -46]) limb(g, [[-7, y], [3, y + 4], [14, y]], '#efe9d8', 2.4); limb(g, [[3, -88], [3, -38]], '#efe9d8', 2.4);
    shape(g, [[-40, -100], [-24, -116], [28, -116], [44, -100], [26, -88], [2, -98], [-22, -88]], '#c9a13c', 4); oval(g, 3, -101, 6, 6, fire, 2.4); limb(g, [[-28, -92], [-44, -76], [-42, cast ? -104 : -58]], '#efe9d8', 3.6); glow(g, -42, cast ? -112 : -52, 15, fire); shape(g, [[-49, cast ? -108 : -48], [-42, cast ? -130 : -70], [-35, cast ? -108 : -48]], fire, 1.8);
    limb(g, [[46, 8], [40, -124]], '#8a7a5c', 4); limb(g, [[26, -92], [42, -72]], '#efe9d8', 3.6); g.beginPath(); g.arc(34, -132, 22, -2.1, 1.2); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#cfe0e6'; g.lineWidth = 6.5; g.stroke(); glow(g, 34, -132, 14, fire); oval(g, 34, -132, 7, 7, fire, 2.4);
    shape(g, [[-17, -120], [-18, -138], [-6, -150], [14, -150], [25, -138], [23, -122], [15, -116], [14, -106], [-5, -106], [-7, -116]], '#f3eedc', 4); for (const x of [-3, 14]) { shape(g, [[x - 6, -136], [x + 5, -133], [x + 4, -123], [x - 5, -124]], '#17131f', 0); oval(g, x, -129, 3, 3.4, fire, 0); } shape(g, [[5, -121], [2, -116], [8, -116]], '#17131f', 0); for (const x of [-1, 4, 9]) limb(g, [[x, -112], [x, -107]], INK, 0);
    shape(g, [[-20, -140], [-26, -166], [-13, -154], [-7, -176], [3, -156], [13, -178], [18, -154], [32, -166], [26, -140], [3, -146]], '#e8bd45', 3.8); for (const x of [-9, 4, 17]) oval(g, x, -148, 3, 3, '#c23b7a', 1.5); g.restore();
  },
};
DRAW.slimelet = DRAW.slime;
export const mine = (k) => !!DRAW[k];
// Feet at the origin, looking right.
export function drawFoe(g, m, time) {
  const st = Math.sin(time * 11 + m.id) * 5; g.save();
  if (m.k === 'guard') { g.beginPath(); g.ellipse(0, 0, 32, 22, 0, m.a - 1.1, m.a + 1.1); g.strokeStyle = '#ffd9a0c0'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); } // the side the shield covers
  if (Math.cos(m.a) < 0) g.scale(-1, 1); DRAW[m.k](g, m, st, time); g.restore();
}

const TINT = { chill: '#6fc8ff', spike: '#6fc8ff', venom: '#9bd83a', web: '#e8e0ff', curse: '#c77dff', grave: '#5fe3a1', rise: '#ffb35c', bite: '#ff8a3c', spit: '#ff8a3c', gust: '#d8ecff' };
export function drawMark(g, z, time) {
  if (z.k === 'venom') {
    g.save(); g.globalAlpha = Math.min(1, z.t); g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, r = z.r + Math.sin(i * 2.5 + z.id) * 6 - 4; g.lineTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r); } g.fillStyle = '#6fa62ab0'; g.fill(); g.strokeStyle = '#c2f06a'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 7; i++) { const u = (time * 0.7 + i * 0.37) % 1, a = i * 2.4 + z.id, d = z.r * 0.75 * Math.sqrt((i + 0.5) / 7); oval(g, z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 3 + u * 7, 2.5 + u * 6, u > 0.85 ? '#e6ffb080' : '#a8dc4a', u > 0.85 ? 0 : 1.6); } g.restore(); return;
  }
  const c = TINT[z.n] ?? '#ff4b4b', u = Math.max(0, Math.min(1, 1 - z.t / z.T)), last = z.t < 0.14; g.save(); g.translate(z.x, z.y); g.rotate(z.a || 0); g.lineJoin = 'round';
  const path = (v) => { g.beginPath(); if (z.sh === 'cone') { g.moveTo(0, 0); g.arc(0, 0, z.r * v, -z.w, z.w); g.closePath(); } else if (z.sh === 'lane') g.rect(0, -z.w, z.r * v, z.w * 2); else if (z.sh === 'donut') { g.arc(0, 0, z.w + (z.r - z.w) * v, 0, TAU); g.moveTo(z.w, 0); g.arc(0, 0, z.w, TAU, 0, true); } else g.arc(0, 0, z.r * v, 0, TAU); };
  path(1); g.fillStyle = c + (last ? '80' : '30'); g.fill(); path(u); g.fillStyle = c + '45'; g.fill(); path(1); g.strokeStyle = '#1d2a2b90'; g.lineWidth = 8; g.stroke(); g.strokeStyle = last ? '#fff' : c; g.lineWidth = 4; g.stroke();
  if (z.sh === 'lane' && z.n === 'dash') { g.strokeStyle = '#ffe3a0'; g.lineWidth = 6; g.lineCap = 'round'; const w = z.w * 0.45; for (let x = 50 + (time * 260) % 90; x < z.r - 20; x += 90) { g.globalAlpha = 0.8; g.beginPath(); g.moveTo(x - 14, -w); g.lineTo(x + 6, 0); g.lineTo(x - 14, w); g.stroke(); } }
  if (z.n === 'rise') for (let i = 0; i < 6; i++) { const a = i * 1.05 + time * 9; oval(g, Math.cos(a) * 26 * u, Math.sin(a) * 18 * u, 6, 5, '#94694a', 2); }
  g.restore();
  if (z.fx !== undefined) { // whatever was thrown, on its way
    const x = z.fx + (z.x - z.fx) * u, y = z.fy + (z.y - z.fy) * u - 30 * (1 - u) - Math.sin(u * Math.PI) * 170, poison = z.n === 'venom', r = z.by === 'siege' ? 21 : poison ? 9 : 11; oval(g, x, z.fy + (z.y - z.fy) * u, r, r * 0.5, '#0003', 0);
    g.save(); g.translate(x, y); g.rotate(time * 7); if (z.by === 'siege') { shape(g, [[-19, -8], [-6, -20], [13, -17], [21, 1], [10, 18], [-12, 17]], '#8f949b', 4); shape(g, [[-10, -8], [2, -13], [-2, 0]], '#c6cad0', 0); } else if (z.n === 'spit') { for (const [k, col] of [[1.5, '#ff6a1c70'], [1, '#ff9a2a'], [0.6, '#ffe08a']]) oval(g, 0, 0, r * k, r * k, col, 0); } else if (poison) { oval(g, 0, 0, r, r, '#a7e04a', 2.8); oval(g, -3, -3, 3, 3, '#e6ffb0', 0); } else { oval(g, 0, 0, r, r, '#343c40', 3); limb(g, [[4, -10], [8, -16]], '#c79b62', 2); oval(g, 9, -18, 4, 4, '#ffd35c', 0); } g.restore();
  }
}
