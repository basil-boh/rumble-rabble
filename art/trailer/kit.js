// The film studio: fights played by the game itself, painted sets, titles and small effects. Used by reels.js in a headless browser.
const [S, D, T, B, M, WLD, H, RAIDM, HORDE, MAPM, HM, SUM, MOBS] = await Promise.all(['sim', 'draw', 'story', 'bots', 'modes', 'world', 'heroes', 'raid', 'horde', 'map', 'heromoves', 'summons', 'mobs'].map((f) => import('/' + f + '.js')));
export { S, D, T, M, WLD, H, HM, SUM, MOBS };
export const FPS = 60, VW = 1920, VH = 1080, INK = '#1d2a2b', cv = document.getElementById('c'), out = document.getElementById('o'), o = out.getContext('2d'); o.imageSmoothingQuality = 'high';
export const prng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => 1 - (1 - clamp(u)) ** 3, soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2;

// ---------- the game's own sounds and effects, taken from client.js ----------
let quiet = false, log = [], now = 0, delay = 0, state = null, eye = 0;
const src = await (await fetch('/client.js')).text(), from = src.indexOf('function onEvents(ev) {'), body = src.slice(from, src.indexOf('\n}\n', from) + 2);
const note = (k) => (...a) => log.push({ t: now + delay, k, a });
const fake = { append() {}, replaceChildren() {}, children: [], remove() {} };
const tools = { announce() {}, announceVoice() {}, effect: D.effect, sparks: D.sparks, say: (text, ...a) => { if (!/[A-Z]{3}/.test(text) || quiet) D.say(text, ...a); }, kick: D.kick, tone: note('tone'), noise: note('noise'), nameOf: HORDE.nameOf, MINI: HORDE.MINI, questOf: T.questOf, MAPS: MAPM.MAPS, UPGRADES: M.UPGRADES, raidShow: RAIDM.raidShow, TEAM: D.TEAM, CLASSES: S.CLASSES, coop: M.coop, speak() {}, slain() {}, face: () => '', VERB: {}, $: () => fake, W: MAPM.W, H: MAPM.H,
  setTimeout: (f, ms) => { if (ms > 2000) return; const d = delay; delay = d + ms / 1000; f(); delay = d; }, performance: { now: () => now * 1000 }, document: { createElement: () => fake }, grown: () => 1 };
const onEvents = new Function('env', `with (env) { let lastBeep = 0, warned = 0, clanged = 0; ${body}; return onEvents; }`)(new Proxy(tools, { has: (t, k) => k in t || k === 'S' || k === 'me', get: (t, k) => (k === 'S' ? state : k === 'me' ? eye : t[k]) }));

// ---------- a fight ----------
// c: { map, mode, team: [classes], quest: [id, stage], seed, skip: seconds before the shot, secs, slow, hard, ult: [seconds into the shot], cam }
const NAMES = ['Ash', 'Quill', 'Mordo', 'Brakka', 'Vex'];
export function fight(c) {
  const rnd = prng(c.seed * 7919 + 13), real = Math.random, sim = (fn) => { Math.random = rnd; try { return fn(); } finally { Math.random = real; } };
  const f = c.team.map((cls, i) => { const p = S.makeFighter(NAMES[i], cls, 3); return c.quest ? Object.assign(p, T.outfit(T.blank(), cls, T.questOf(c.quest[0]), false), { name: '', gear: c.plain ? p.gear ?? [-1, -1, -1, -1] : T.gearOf(cls, c.set ?? 5) }) : p; }), mem = f.map(() => ({}));
  const s = sim(() => S.makeState(f, 7 + c.seed, c.mode, c.hard ?? 2, c.map ?? 'meadow', c.quest ? { story: { id: c.quest[0], hard: false } } : {}));
  let shot = -1; // steps since the shot began, or negative
  const step = () => sim(() => {
    f.forEach((p, j) => { p.in = B.bot(s, j, mem[j]); if (shot >= 0) for (const [who, at] of c.ult ?? []) { if (who === j && Math.abs(shot / 60 - at) < 0.009) p.cd[4] = 0, p.pb = 0; if (who === j && shot / 60 >= at && shot / 60 < at + 0.12 && p.cd[4] <= 0) { p.in = { ...p.in, b: p.in.b | S.ULT }; } } });
    if (c.noult && shot < 0) f.forEach((p) => { p.cd[4] = 9; }); if (shot < 0 || c.tough) f.forEach((p) => { if (c.quest || s.raid || s.crystal || c.tough) p.hp = p.dead > 0 ? p.hp : Math.max(p.hp, p.max * 0.55); });
    S.step(s); if (shot >= 0) shot++;
  });
  const stage = c.quest?.[1] ?? 0;
  if (c.quest) for (let n = 0; (s.story.stage < stage || s.phase !== 'fight') && s.phase !== 'over' && n < 60 * 300; n++) { if (s.story.stage < stage) { for (const m of s.minions) if (m.o === -1) m.hp = Math.min(m.hp, 12); } step(); }
  if (c.wave) { while (s.phase !== 'fight') step(); s.wave = c.wave - 1; s.rest = 0.5; s.minions = s.minions.filter((m) => m.o !== -1); s.queue = []; }
  if (c.phase && s.raid) { while (s.phase !== 'fight') step(); const d = s.minions.find((m) => m.k === 'dragon'); d.hp = d.max * c.phase; }
  for (let n = 0; n < c.skip * 60; n++) step();
  return { s, f, step, roll: () => { shot = 0; f.forEach((p) => { p.cd = p.cd.map((v, i) => (i === 4 && c.noult ? 9 : Math.min(v, 0.4))); if (c.full !== false) p.hp = Math.max(p.hp, p.max * 0.8); }); } };
}
const WEIGHT = { kill: 7, boom: 3, quake: 5, holy: 6, ult: 5, zap: 0.6, nova: 4, land: 4, spin: 2, slash: 0.4, hit: 0.35, felled: 20, raise: 1, bear: 5, stop: 5, spike: 1, gust: 2, pop: 3, warp: 2, bank: 3, giant: 5, breath: 4, puff: 0, raid: 2.5, hooked: 3, thrust: 0.3, gun: 0.1, rocket: 1, dash: 0.8, stomp: 2, blink: 1.5 };
// Tries many fights and says which one is the most exciting to film.
export function scout(c, seeds = 24, late = [0]) {
  const best = [];
  for (let seed = 1; seed <= seeds; seed++) for (const more of late) {
    const q = { ...c, seed, skip: c.skip + more }, r = fight(q); if (r.s.phase !== 'fight') continue; r.roll(); let v = 0, near = 0, ok = true; const n = Math.round(c.secs * 60 * (c.slow ?? 1)), h = r.f[0]; let seen = {};
    for (let i = 0; i < n; i++) { r.step(); if (h.dead > 0 || (c.big && !(r.s.big >= 0 && r.f[r.s.big].dead <= 0)) || r.s.phase !== 'fight') { ok = false; break; } for (const e of r.s.ev) { const w = c.big && r.s.big >= 0 ? r.f[r.s.big] : h, d = e.x === undefined ? 300 : Math.hypot(e.x - w.x, e.y - w.y); if (d < 560) { const k = e.t + (e.k ?? ''); seen[k] = (seen[k] ?? 0) + 1; v += (c.want?.[e.t === 'raid' ? e.k : e.t] ?? WEIGHT[e.t] ?? 0.1) / (1 + seen[k] * 0.12); } }
      if (i % 10 === 0) near += Math.min(10, r.s.minions.filter((m) => Math.hypot(m.x - h.x, (m.y - h.y) * 1.3) < 480).length + r.f.filter((p) => p !== h && p.dead <= 0 && Math.hypot(p.x - h.x, p.y - h.y) < 480).length); }
    if (ok) best.push({ seed, skip: q.skip, v: v + near * 10 / n * 3, map: r.s.map });
  }
  return best.sort((a, b) => b.v - a.v).slice(0, 3);
}


// ---------- titles ----------
export const TALE = 'Luminari, "Big Caslon", serif', ARENA = 'Copperplate, Georgia, serif'; let FONT = TALE; export const useFont = (f) => { FONT = f; };
const GOLD = [[0, '#fffbe0'], [0.42, '#ffd968'], [0.52, '#f2a92c'], [1, '#a85c14']], SILVER = [[0, '#ffffff'], [1, '#cfdbe6']], BLOOD = [[0, '#fff0d8'], [0.45, '#ff9a4a'], [0.55, '#f0501c'], [1, '#8a1408']];
export function words(text, x, y, size, { a = 1, scale = 1, sub = false, hot = false, font = FONT, space = 0.03, spin = 0 } = {}) {
  if (a <= 0) return; o.save(); o.globalAlpha = a; o.translate(x, y); o.rotate(spin); o.scale(scale, scale); o.font = `700 ${size}px ${font}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.letterSpacing = `${(size * space).toFixed(1)}px`;
  o.shadowColor = '#000c'; o.shadowBlur = size * 0.3; o.shadowOffsetY = size * 0.06; o.strokeStyle = '#150d12'; o.lineWidth = size * 0.15; o.strokeText(text, 0, 0); o.shadowColor = 'transparent';
  const f = o.createLinearGradient(0, -size * 0.42, 0, size * 0.38); for (const [p, c] of hot ? BLOOD : sub ? SILVER : GOLD) f.addColorStop(p, c); o.fillStyle = f; o.fillText(text, 0, 0); o.restore();
}
export const slam = (text, x, y, size, t, len, more = {}) => { if (t < 0 || t > len) return; words(text, x, y, size, { ...more, a: Math.min(clamp(t / 0.07), clamp((len - t) / 0.12)), scale: 1 + 0.9 * (1 - ease(t / 0.16)) + t * 0.012 }); };
export const rise = (text, x, y, size, t, len, more = {}) => { if (t < 0 || t > len) return; const u = ease(t / 0.7); words(text, x, y + (1 - u) * 26, size, { ...more, a: Math.min(u, clamp((len - t) / 0.4)), space: mix(0.16, more.space ?? 0.05, u) }); };
export const bars = (h) => { o.fillStyle = '#000'; o.fillRect(0, 0, VW, h); o.fillRect(0, VH - h, VW, h); };
export const flash = (a, c = '#fff') => { if (a > 0) { o.save(); o.globalAlpha = Math.min(1, a); o.fillStyle = c; o.fillRect(0, 0, VW, VH); o.restore(); } };
let vig = null; export const vignette = (a = 1) => { if (!vig) { vig = o.createRadialGradient(VW / 2, VH / 2, 520, VW / 2, VH / 2, 1180); vig.addColorStop(0, '#0000'); vig.addColorStop(1, '#0a0612b8'); } o.save(); o.globalAlpha = a; o.fillStyle = vig; o.fillRect(0, 0, VW, VH); o.restore(); };
export const print = (z = 1, fx = 0.5, fy = 0.5, to = o) => { const w = cv.width / z, h = cv.height / z; to.drawImage(cv, (cv.width - w) * fx, (cv.height - h) * fy, w, h, 0, 0, VW, VH); };
const orbs = {}; const orb = (c) => (orbs[c] ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 128; const q = v.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, c); d.addColorStop(0.4, c + '66'); d.addColorStop(1, c + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); return v; })());
export const glow = (x, y, r, c, a = 1) => { if (a <= 0) return; o.save(); o.globalCompositeOperation = 'lighter'; o.globalAlpha = Math.min(1, a); o.drawImage(orb(c), x - r, y - r, r * 2, r * 2); o.restore(); };
export const embers = (time, n = 70, c = '#ffb14a', up = 1, size = 1) => { for (let i = 0; i < n; i++) { const x = (((i * 293.7 + Math.sin(time * 0.9 + i) * 60 + time * 25 * (i % 3)) % VW) + VW) % VW, q = (i * 157.3 + time * (60 + i % 5 * 34)) % (VH + 60), r = (1.5 + i % 4 * 1.2) * size * 3; glow(x, up > 0 ? VH - q : q, r, c, 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i))); } };
export const rays = (x, y, r, c, time, a = 1, n = 14) => { o.save(); o.translate(x, y); o.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const q = i / n * TAU + time * 0.12, w = 0.05 + 0.05 * Math.abs(Math.sin(i * 2.3)); const d = o.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); o.fillStyle = d; o.globalAlpha = a * (0.16 + 0.12 * Math.sin(time * 1.3 + i * 1.7)); o.beginPath(); o.moveTo(0, 0); o.arc(0, 0, r, q - w, q + w); o.fill(); } o.restore(); };

// ---------- champions, outside a fight ----------
// c: { cls, gear or set, x, y, k, left, who, hits: [seconds], run }
export const gearFor = (cls, set) => (set < 0 ? [-1, -1, -1, -1] : T.gearOf(cls, set));
export function champion(c, t, g = o) {
  const last = Math.max(-9, ...(c.hits ?? []).filter((h) => h <= t)), cd = Math.max(0, 1 - (t - last)), k = c.k * (c.cls === 17 ? 0.94 : 1);
  H.style.tall = c.old !== true; g.save(); g.translate(c.x, c.y); if (c.shade !== false) { g.fillStyle = '#0007'; g.beginPath(); g.ellipse(0, 1, (c.cls === 17 ? 56 : 30) * k, 8 * k, 0, 0, TAU); g.fill(); } g.scale(k, k);
  H.drawHero(g, { cls: c.cls, gear: c.old ? undefined : c.gear ?? gearFor(c.cls, c.set ?? 5), lively: true, ...(c.who && { who: c.who }), in: { a: c.left ? Math.PI - 0.06 : 0.06 }, vx: c.run ?? 0, vy: 0, swing: 0, guard: 0, combo: 0, cd: [cd, 0, 0, 0, 0], stun: 0, hp: 1 }, 20 + t + c.cls); g.restore(); H.style.tall = false;
}
// One champion filling a frame w by h, gear and all, feet near the bottom
export function framed(cls, set, x, y, w, h, t, more = {}) { const gear = gearFor(cls, set), [k, fx, fy] = HM.frameOf(cls, 'body', w, h, 1, gear); champion({ cls, gear, x: x + fx, y: y + fy, k, ...more }, t); }

// ---------- places without a fight ----------
export const NPC = [[10, 1068, 545, true], [8, 560, 470, false], [5, 1385, 480, true]];
export function town(t, cx, time, folk = [], set = -1) {
  D.townView(cx, time, (g) => { [...WLD.townThings(time, false).map((q) => ({ y: q.y, d: () => q.draw(g) })), ...folk.map((p) => ({ y: p.y, d: () => { const k = WLD.depth(p.y) * 1.08 * S.CLASSES[p.cls].size; champion({ ...p, set: p.set ?? set, k, y: WLD.floorY(p.y), run: p.vx, who: p.vx ? 'town' + p.cls : undefined, left: p.left }, time, g); H.style.tall = true; } }))].sort((a, b) => a.y - b.y).forEach((q) => q.d()); });
}
const still = {}; const empty = (key, map, fill) => (still[key] ??= (() => { const s = S.makeState([], 3, 'story', 1, 'meadow', { story: { id: '1-1', hard: false } }); delete s.story; s.map = map; MAPM.useMap(map); s.heals = MAPM.HEALS.map(() => 9); s.mhp = 1; s.phase = 'fight'; s.t = 99; fill?.(s); s.minions.forEach((m) => { m.n = 0; }); return s; })());
export const pan = (map, a, b, fill, each) => { const key = map + Math.random(); return (t, len, time) => { const s = empty(key, map, fill); each?.(s, t, time); D.cam.x = mix(a, b, soft(t / len * 0.9 + 0.05)); D.draw(s, -1, 1e-6, time, { x: 960, y: 540 }, false); }; };
export const crowd = (list) => (s) => list.forEach(([k, x, y, a = Math.PI]) => { M.spawn(s, k, x, y); Object.assign(s.minions.at(-1), { a, vx: 0, vy: 0, x0: x }); });

// ---------- a fight, filmed live from its best moment ----------
export const PICK = {};
export function live(c) {
  let r, time = 0, acc = 0, eyeOn = null;
  function look() { const h = r.f[0]; if (c.big && r.s.big >= 0 && r.f[r.s.big].dead <= 0) { const q = r.f[r.s.big]; eyeOn ??= { x: q.x, y: q.y }; eyeOn.x += (q.x - eyeOn.x) * 0.06; eyeOn.y += (q.y - eyeOn.y) * 0.06; return eyeOn; } if (eyeOn) return eyeOn; const boss = r.s.minions.find((m) => ['dragon', 'king'].includes(m.k) || HORDE.MINI[m.k]) ?? r.s.crystal; return boss && c.boss ? { x: mix(h.x, boss.x, c.boss), y: mix(h.y, boss.y - 60, c.boss) } : h; }
  return { start() { eyeOn = null; r = fight({ ...c, ...PICK[c.name] }); D.resetDraw(); r.roll(); const p = look(); D.cam.x = p.x; D.cam.y = p.y; time = (PICK[c.name]?.seed ?? c.seed ?? 1) * 3; acc = 0; }, paint(t, at = 0, hush = false) {
    quiet = hush; const v = typeof c.slow === 'function' ? c.slow(t) : c.slow ?? 1; acc += v; while (acc >= 1) { acc--; r.step(); state = r.s; eye = 0; now = at + t; onEvents(r.s.ev); }
    time += v / FPS; const p = look(), h = r.f[0], k = Math.max(D.cam.k, 0.1); D.draw(r.s, 0, v / FPS, time, { x: 960 + (p.x - h.x) * k / 0.04, y: 540 + (p.y - h.y + 15) * k / 0.04 }, false); quiet = false; } };
}
export const grab = (q = 0.94) => new Promise((ok) => out.toBlob((b) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(23)); r.readAsDataURL(b); }, 'image/jpeg', q));
export const takeLog = () => { const l = log; log = []; return l; };
export const seedLook = (n) => { Math.random = prng(n); };
// Paints every pose a shot needs before it is filmed, so nobody flickers in late.
export async function warm(shot, len) {
  for (let round = 0; round < 3; round++) { globalThis.WANT = new Map(); shot.start?.(); const n = shot.fight ? 3 : Math.min(60, Math.ceil(len * 8)); for (let i = 0; i < n; i++) shot.paint(shot.fight ? i / 60 : i / n * len); const want = [...WANT.values()]; globalThis.WANT = null;
    for (const [cls, gear, px, moves] of want) await HM.warmUp(cls, gear, px, ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', ...(moves ? ['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'h0', 'h1', 'h2', 'h3', 'h4'] : [])]); await HM.ready(); if (shot.fight || round) break; }
  log = []; D.resetDraw(); D.cam.x = 900;
}
