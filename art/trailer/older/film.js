// The trailer, shot with the game's own simulation and drawing. Loaded by make.mjs in a headless browser.
const [S, D, T, B, M, WLD, H, TOWN, RAIDM, HORDE, MAPM] = await Promise.all(['sim', 'draw', 'story', 'bots', 'modes', 'world', 'heroes', 'story', 'raid', 'horde', 'map'].map((f) => import('/' + f + '.js')));
export const FPS = 60, DROP = 14, BEAT = 60 / 144, BAR = BEAT * 4, END = DROP + BAR * 24, TOTAL = 60.5;
const VW = 1920, VH = 1080, INK = '#1d2a2b', cv = document.getElementById('c'), out = document.getElementById('o'), o = out.getContext('2d');
const prng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => 1 - (1 - clamp(u)) ** 3, soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;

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
  const f = c.team.map((cls, i) => { const p = S.makeFighter(NAMES[i], cls, 3); return c.quest ? Object.assign(p, T.outfit(T.blank(), cls, T.questOf(c.quest[0]), false)) : p; }), mem = f.map(() => ({}));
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
    for (let i = 0; i < n; i++) { r.step(); if (h.dead > 0 || r.s.phase !== 'fight') { ok = false; break; } for (const e of r.s.ev) { const d = e.x === undefined ? 300 : Math.hypot(e.x - h.x, e.y - h.y); if (d < 560) { const k = e.t + (e.k ?? ''); seen[k] = (seen[k] ?? 0) + 1; v += (c.want?.[e.t === 'raid' ? e.k : e.t] ?? WEIGHT[e.t] ?? 0.1) / (1 + seen[k] * 0.12); } }
      if (i % 10 === 0) near += Math.min(10, r.s.minions.filter((m) => Math.hypot(m.x - h.x, (m.y - h.y) * 1.3) < 480).length + r.f.filter((p) => p !== h && p.dead <= 0 && Math.hypot(p.x - h.x, p.y - h.y) < 480).length); }
    if (ok) best.push({ seed, skip: q.skip, v: v + near * 10 / n * 3, map: r.s.map });
  }
  return best.sort((a, b) => b.v - a.v).slice(0, 3);
}

// ---------- titles ----------
const FONT = '"Copperplate", "Papyrus", Georgia, serif';
function words(text, x, y, size, { a = 1, scale = 1, sub = false, align = 'center' } = {}) {
  if (a <= 0) return; o.save(); o.globalAlpha = a; o.translate(x, y); o.scale(scale, scale); o.font = `700 ${size}px ${FONT}`; o.textAlign = align; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.letterSpacing = `${Math.round(size * 0.03)}px`;
  o.shadowColor = '#000a'; o.shadowBlur = size * 0.25; o.shadowOffsetY = size * 0.06; o.strokeStyle = '#141c22'; o.lineWidth = size * 0.17; o.strokeText(text, 0, 0); o.shadowColor = 'transparent';
  const f = o.createLinearGradient(0, -size * 0.45, 0, size * 0.4); for (const [p, c] of sub ? [[0, '#ffffff'], [1, '#d3dde6']] : [[0, '#fff8d6'], [0.45, '#ffd35c'], [0.55, '#f0a92c'], [1, '#b8691a']]) f.addColorStop(p, c); o.fillStyle = f; o.fillText(text, 0, 0); o.restore();
}
// Slams in, holds, then goes. t: seconds since it appeared, len: how long it stays
const slam = (text, x, y, size, t, len, more = {}) => { if (t < 0 || t > len) return; words(text, x, y, size, { ...more, a: Math.min(clamp(t / 0.07), clamp((len - t) / 0.12)), scale: 1 + 0.9 * (1 - ease(t / 0.16)) + t * 0.012 }); };
const caption = (text, t, len, y = 1012) => { if (t < 0 || t > len) return; const a = Math.min(clamp(t / 0.3), clamp((len - t) / 0.3)); o.save(); o.globalAlpha = a; o.font = `600 46px ${FONT}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#f7efdc'; o.letterSpacing = '3px'; o.fillText(text, VW / 2, y); o.restore(); };
const bars = (h) => { o.fillStyle = '#000'; o.fillRect(0, 0, VW, h); o.fillRect(0, VH - h, VW, h); };
const flash = (a, c = '#fff') => { if (a > 0) { o.globalAlpha = a; o.fillStyle = c; o.fillRect(0, 0, VW, VH); o.globalAlpha = 1; } };
let vig = null; const vignette = () => { if (!vig) { vig = o.createRadialGradient(VW / 2, VH / 2, 520, VW / 2, VH / 2, 1180); vig.addColorStop(0, '#0000'); vig.addColorStop(1, '#0a0612a8'); } o.fillStyle = vig; o.fillRect(0, 0, VW, VH); };
const print = (z = 1, fx = 0.5, fy = 0.5) => { const w = VW / z, h = VH / z; o.drawImage(cv, (VW - w) * fx, (VH - h) * fy, w, h, 0, 0, VW, VH); };

// ---------- the shots ----------
const BAR14 = 131, NPC = [[10, 1068, 545, true], [8, 560, 470, false], [5, 1385, 480, true]];
function town(t, cx, time) {
  const folk = [...NPC.map(([cls, x, y, left]) => ({ cls, x, y, left, vx: 0 })), { cls: 6, x: 330 + t * 105, y: 655, vx: 105 }, { cls: 16, x: 165 + t * 105, y: 690, vx: 105 }, { cls: 15, x: 1330 - t * 80, y: 700, vx: -80, left: true }];
  D.townView(cx, time, (g) => { [...WLD.townThings(time, false).map((q) => ({ y: q.y, d: () => q.draw(g) })), ...folk.map((p) => ({ y: p.y, d: () => { const k = WLD.depth(p.y) * 1.08 * S.CLASSES[p.cls].size; g.save(); g.translate(p.x, WLD.floorY(p.y)); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, 1, 27, 8, 0, 0, 7); g.fill(); g.scale(k, k); hero(g, p.cls, time + p.cls, { vx: p.vx, a: p.left ? Math.PI - 0.06 : 0.06 }); g.restore(); } }))].sort((a, b) => a.y - b.y).forEach((q) => q.d()); });
}
const hero = (g, cls, time, more = {}) => H.drawHero(g, { cls, in: { a: more.a ?? 0.1 }, vx: more.vx ?? 0, vy: 0, swing: more.swing ?? 0, guard: 0, combo: 0, cd: [0, 0, 0, 0, 0], stun: 0 }, time);
const still = {}; const empty = (map, fill) => (still[map] ??= (() => { const s = S.makeState([], 3, 'story', 1, 'meadow', { story: { id: '1-1', hard: false } }); delete s.story; s.map = map; MAPM.useMap(map); s.heals = MAPM.HEALS.map(() => 9); s.mhp = 1; s.phase = 'fight'; s.t = 99; fill?.(s); s.minions.forEach((m) => { m.n = 0; }); return s; })());
const pan = (map, a, b, fill) => ({ paint(t, len, time) { const s = empty(map, fill); D.cam.x = mix(a, b, soft(t / len * 0.9 + 0.05)); D.draw(s, -1, 0, time, { x: 960, y: 540 }, false); } });
const crowd = (list) => (s) => list.forEach(([k, x, y, a = Math.PI]) => { M.spawn(s, k, x, y); Object.assign(s.minions.at(-1), { a, vx: 0, vy: 0 }); });

function film(c) { // a fight shot, played live from its best moment
  let r, time = 0, acc = 0;
  return { start() { r = fight(c); D.resetDraw(); r.roll(); const p = look(); D.cam.x = p.x; D.cam.y = p.y; time = c.seed * 3; }, paint(t, len, _, z) {
    acc += (typeof c.slow === 'function' ? c.slow(t) : c.slow ?? 1); while (acc >= 1) { acc--; r.step(); state = r.s; eye = 0; now = c.at + t; onEvents(r.s.ev); }
    time += 1 / FPS * (c.slow && typeof c.slow !== 'function' ? c.slow : 1); const p = look(), h = r.f[0], k = Math.max(D.cam.k, 0.1); D.draw(r.s, 0, 1 / FPS, time, { x: 960 + (p.x - h.x) * k / 0.04, y: 540 + (p.y - h.y + 15) * k / 0.04 }, false); } };
  function look() { const h = r.f[0], boss = r.s.minions.find((m) => ['dragon', 'king'].includes(m.k) || HORDE.MINI[m.k]) ?? r.s.crystal; return boss && c.boss ? { x: mix(h.x, boss.x, c.boss), y: mix(h.y, boss.y - 60, c.boss) } : h; }
}
const LINE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], TINT = ['#4a6b3a', '#a83232', '#4b2f7a', '#c4561c', '#2f7fae', '#3f7d46', '#c79a2c', '#3a3550', '#b8752a', '#1f8a8a', '#7a2436', '#8a1f3a', '#4d7a2f', '#3f4fa0', '#c9762a', '#a83a94', '#4f86c4', '#6f6a62'];
function three(t, len, n, time) { // three fighters sliding in side by side
  for (let i = 0; i < 3; i++) { const cls = LINE[n * 3 + i], x0 = i * 640, up = i % 2 ? 1 : -1, e = ease((t - i * 0.05) / 0.16), dy = (1 - e) * up * 1080; o.save(); o.beginPath(); o.moveTo(x0 + 45, 0); o.lineTo(x0 + 685, 0); o.lineTo(x0 + 595, 1080); o.lineTo(x0 - 45, 1080); o.closePath(); o.clip(); o.translate(0, dy);
    const g = o.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, TINT[cls]); g.addColorStop(1, '#120d1c'); o.fillStyle = g; o.fillRect(x0 - 60, -1100, 780, 3300);
    o.globalAlpha = 0.13; o.fillStyle = '#fff'; for (let k = 0; k < 9; k++) { const y = ((k * 170 + time * 900 * up) % 1530 + 1530) % 1530 - 200; o.save(); o.translate(x0 + 320, y); o.rotate(-0.5); o.fillRect(-520, 0, 1040, 26 + k % 3 * 22); o.restore(); } o.globalAlpha = 1;
    const l = o.createRadialGradient(x0 + 320, 560, 30, x0 + 320, 560, 430); l.addColorStop(0, '#ffffff66'); l.addColorStop(1, '#fff0'); o.fillStyle = l; o.fillRect(x0 - 60, 0, 780, 1080);
    const size = S.CLASSES[cls].size, z = cls === 17 ? 6.4 : 5.9 / Math.max(0.94, size * 0.97) * size + t * 0.35; H.style.tall = true; o.save(); o.translate(x0 + 300 + t * 26 * -up, 880); o.fillStyle = '#0006'; o.beginPath(); o.ellipse(10, 4, 190, 34, 0, 0, 7); o.fill(); o.scale(z, z); hero(o, cls, time + cls, { a: 0.1 }); o.restore(); H.style.tall = false; o.restore();
    o.save(); o.beginPath(); o.moveTo(x0 + 685, 0); o.lineTo(x0 + 595, 1080); o.lineWidth = 12; o.strokeStyle = '#0d0a14'; o.stroke(); o.restore();
    if (e > 0.6) words(S.CLASSES[cls].name.toUpperCase(), x0 + 312, 985, 62, { a: (e - 0.6) / 0.4 }); }
}
function lineup(t, time, y = 905, z = 2.75, gone = 0) { // everyone, in two rows
  H.style.tall = true; const back = [17, 6, 16, 14, 9, 12, 10, 8, 11], front = [2, 3, 4, 1, 0, 5, 7, 13, 15];
  for (const [row, yy, zz, gap] of [[back, y - 165, z * 0.95, 205], [front, y, z * 1.08, 212]]) row.forEach((cls, i) => { const u = ease((t - Math.abs(i - 4) * 0.035) / 0.22), x = 960 + (i - 4) * gap, k = zz * (cls === 17 ? 0.92 : S.CLASSES[cls].size); o.save(); o.globalAlpha = u * (1 - gone); o.translate(x, yy + (1 - u) * 260); o.fillStyle = '#0007'; o.beginPath(); o.ellipse(0, 2, 34 * zz, 8 * zz, 0, 0, 7); o.fill(); o.scale(k, k); hero(o, cls, time + cls * 0.7, { a: i > 4 ? Math.PI - 0.1 : 0.1 }); o.restore(); });
  H.style.tall = false;
}
const embers = (time, n = 70, c = '#ffb14a') => { o.save(); o.globalCompositeOperation = 'lighter'; o.fillStyle = c; for (let i = 0; i < n; i++) { const x = (i * 293.7 + Math.sin(time * 0.9 + i) * 60 + time * 25 * (i % 3)) % VW, y = VH - ((i * 157.3 + time * (60 + i % 5 * 34)) % (VH + 60)), r = 1.5 + i % 4 * 1.2; o.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(time * 2 + i)); o.beginPath(); o.arc(x, y, r, 0, 7); o.fill(); } o.restore(); };
let sky = null; const stagebg = (time) => { sky ??= (() => { D.townView(900, 3, (g) => WLD.townThings(3, false).forEach((q) => q.draw(g))); const c = document.createElement('canvas'); c.width = VW; c.height = VH; const g = c.getContext('2d'); g.filter = 'blur(9px) saturate(1.1) brightness(0.62)'; g.drawImage(cv, -20, -20, VW + 40, VH + 40); g.filter = 'none'; const f = g.createLinearGradient(0, 0, 0, VH); f.addColorStop(0, '#1a0f3acc'); f.addColorStop(0.55, '#5a1f3a66'); f.addColorStop(1, '#0c0714e6'); g.fillStyle = f; g.fillRect(0, 0, VW, VH); return c; })(); o.drawImage(sky, 0, 0); embers(time); };

export const PICK = {}; // the best moment for each fight, filled in by make.mjs
const Q = (name, quest, team, more) => ({ name, quest, team, mode: 'story', skip: 2.6, ...more }), A = (name, mode, map, team, more) => ({ name, mode, map, team, skip: 14, ...more });
const at = (bar, beat = 0) => DROP + bar * BAR + beat * BEAT;
const F = [ // fights, in order
  [at(0), 2 * BAR, Q('cross', ['1-1', 2], [1, 6, 5], { ult: [[0, 0.9]] })], [at(2), BAR, Q('barn', ['1-2', 1], [14, 0, 3], {})], [at(3), BAR, Q('camp', ['1-3', 1], [10, 17, 5], { ult: [[0, 0.3]] })],
  [at(4), BAR, Q('glade', ['1-4', 1], [9, 4, 16], { ult: [[0, 0.1]] })], [at(5), BAR, Q('pit', ['1-3', 2], [3, 6, 8], { ult: [[0, 0.15]] })], [at(6), 2 * BAR, Q('king', ['1-5', 1], [6, 1, 9], { skip: 5, ult: [[0, 1.2], [1, 0.4]], boss: 0.45, tough: true })],
  [at(12), BAR, A('ffa', 'ffa', 'volcano', [1, 7, 3, 16, 14], {})], [at(13), BAR, A('hill', 'hill', 'desert', [6, 17, 11, 9, 12], {})], [at(14), BAR, A('souls', 'souls', 'grave', [2, 15, 13, 0, 10], {})], [at(15), BAR, A('giant', 'giant', 'ice', [4, 1, 5, 14, 8], {})],
  [at(16), 2 * BAR, A('crystal', 'crystal', 'grove', [8, 4, 6, 3, 9], { wave: 6, skip: 6, boss: 0.35, tough: true, ult: [[1, 0.5], [3, 1.3], [0, 0.1]] })],
  [at(18), 2 * BAR, A('dragon', 'boss', 'volcano', [16, 1, 5, 14, 9], { skip: 5, boss: 0.6, tough: true, noult: true, want: { flame: 14, quake: 5, pound: 6, rock: 3, boom: 0, land: 0, gale: 5 } })],
  [at(20), 2 * BAR, A('inferno', 'boss', 'volcano', [1, 16, 5, 14, 9], { phase: 0.3, noult: true, skip: 4, boss: 0.5, tough: true, want: { inferno: 60, phase: 8, flame: 8, ring: 6, pound: 6 } })],
  ...[['m0', 'meadow', 3], ['m1', 'grave', 13], ['m2', 'ice', 17], ['m3', 'grove', 6], ['m4', 'desert', 11], ['m5', 'volcano', 9], ['m6', 'meadow', 16], ['m7', 'grave', 2]].map(([name, map, cls], i) => [at(22, i), BEAT, A(name, 'ffa', map, [cls, ...[1, 14, 5, 0].filter((c) => c !== cls)], { early: { 3: 0.75, 17: 0.25, 16: 0.95, 6: 0.55, 13: 0.2, 11: 0.35, 9: 0.5, 2: 0.15 }[cls] })]),
];
for (const f of F) { f[2].secs = f[1]; f[2].at = f[0]; if (f[2].early !== undefined) { f[2].secs = f[1] + f[2].early; f[2].ult = [[0, 0.02]]; f[2].skip = 12; } }
export const FIGHTS = F.map((f) => f[2]);
const MODE = { ffa: 'FREE FOR ALL', hill: 'KING OF THE HILL', souls: 'SOUL HARVEST', giant: 'ONE AGAINST ALL' };
export const SHOTS = [
  { at: 0, len: 5.2, name: 'town', paint(t) { const time = 4 + t; town(t, mix(560, 830, soft(t / 5.4)), time); print(1.04 + t * 0.012, 0.5, 0.35); flash(1 - soft(t / 1.1), '#000'); bars(BAR14); caption('This was a quiet little town.', t - 1.0, 3.2); flash(clamp((t - 5.05) / 0.15) * 0.9, '#000'); } },
  { at: 5.2, len: 2.7, name: 'statue', paint: ((p) => function (t) { p.paint(t, 2.7, 20 + t); o.save(); o.translate(0, 128 - t * 6); print(1.03 + t * 0.02, 0.5, 0); o.restore(); o.fillStyle = '#1a103a55'; o.fillRect(0, 0, VW, VH); flash(1 - soft(t / 0.35), '#000'); vignette(); bars(BAR14); caption('Then the crown was broken.', t - 0.3, 2.2); })(pan('hedge', 800, 930)) },
  { at: 7.9, len: 2.6, name: 'gate', paint: ((p) => function (t) { p.paint(t, 2.6, 30 + t); print(1.05 + t * 0.04, 0.5, 0.4); flash(1 - soft(t / 0.3), '#000'); vignette(); bars(BAR14); caption('And the goblins took the road.', t - 0.2, 2.2); })(pan('yard', 720, 900, crowd([['ogre', 930, 520], ['goblin', 760, 560], ['goblin', 1090, 555], ['archer', 830, 620], ['wolf', 660, 660], ['goblin', 980, 660], ['shaman', 1190, 610], ['archer', 1130, 700], ['sapper', 730, 730], ['goblin', 870, 750], ['wolf', 1040, 760], ['goblin', 1240, 720]]))) },
  { at: 10.5, len: 2.35, name: 'throne', paint: ((p) => function (t) { p.paint(t, 2.35, 40 + t); const shake = t > 0.35 && t < 1.8 ? 5 : 0; o.save(); o.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake); print(1.25 + soft(t / 2.3) * 0.5, 0.5, 0.42); o.restore(); flash(1 - soft(t / 0.3), '#000'); vignette(); bars(BAR14); caption('“Now it is MY turn!”', t - 0.15, 2.1); })(pan('keep', 900, 900, crowd([['king', 900, 560], ['goblin', 640, 520, 0], ['goblin', 1160, 520], ['archer', 560, 620, 0], ['archer', 1240, 620]]))) },
  { at: 12.85, len: DROP - 12.85, name: 'black', paint(t) { o.fillStyle = '#000'; o.fillRect(0, 0, VW, VH); slam('LET THE BATTLE BEGIN', VW / 2, VH / 2, 104, t - 0.05, 1.2); } },
  ...F.map(([start, len, c], i) => { let live; return { at: start, len, name: c.name, fight: c, start() { live = film({ ...c, ...PICK[c.name], at: start - (c.early ?? 0) }); live.start(); quiet = c.early !== undefined; const pre = Math.round((c.early ?? 0) * FPS); for (let k = 0; k < pre; k++) live.paint(k / FPS, len); log = log.filter((e) => e.t >= start - 0.35); }, paint(t) {
    live.paint(t + (c.early ?? 0), len); const punch = 0.1 * (1 - ease(t / 0.2)), base = c.quest ? 1.1 : c.mode === 'boss' ? 1.32 : 1.26; print(base + punch + t * 0.012, 0.5, c.quest ? 0.7 : 0.5); vignette(); if (start === DROP) { bars(BAR14 * (1 - ease(t / 0.35))); flash(1 - ease(t / 0.4)); } else flash(0.5 * (1 - clamp(t / 0.1)));
    if (c.name === 'cross') slam('FIGHT FOR THE CROWN', VW / 2, 190, 118, t - 0.25, 2.7); if (c.name === 'king') slam('FACE THE GOBLIN KING', VW / 2, 150, 104, t - 0.2, 2.9);
    if (c.name === 'ffa') slam('6 WAYS TO RUMBLE', VW / 2, 150, 120, t, 1.62); if (MODE[c.name]) slam(MODE[c.name], VW / 2, 968, 72, t - 0.08, 1.55, { sub: true });
    if (c.name === 'crystal') slam('DEFEND THE CRYSTAL', VW / 2, 950, 118, t - 0.1, 2.9); if (c.name === 'dragon') slam('SLAY THE DRAGON', VW / 2, 950, 128, t - 0.1, 2.9);
  } }; }),
  ...[0, 1, 2, 3, 4, 5].map((n) => ({ at: at(8, n * 2), len: BEAT * 2, name: 'three' + n, paint(t) { o.fillStyle = '#0d0a14'; o.fillRect(0, 0, VW, VH); three(t, BEAT * 2, n, 5 + n + t); flash(0.55 * (1 - clamp(t / 0.12))); } })),
  { at: at(11), len: BAR, name: 'eighteen', paint(t) { stagebg(9 + t); lineup(t, 9 + t, 965, 2.7); vignette(); slam('18 FIGHTERS', VW / 2, 205, 165, t - 0.12, 1.5); flash(0.8 * (1 - ease(t / 0.3))); } },
  { at: END, len: TOTAL - END, name: 'end', paint(t) { stagebg(14 + t); lineup(9, 14 + t, 1010, 2.45, 0); vignette(); const z = 1 + 0.7 * (1 - ease(t / 0.22)), glow = o.createRadialGradient(960, 280, 20, 960, 280, 820); glow.addColorStop(0, `rgba(255,190,80,${0.5 * clamp(t / 0.2)})`); glow.addColorStop(1, 'rgba(255,190,80,0)'); o.fillStyle = glow; o.fillRect(0, 0, VW, VH);
    words('RUMBLE RABBLE', VW / 2, 245, 168, { a: clamp(t / 0.08), scale: z + t * 0.006 }); const u = ease((t - 1.5) / 0.4); if (u > 0) words('Grab your friends. Play in your browser.', VW / 2, 420 + (1 - u) * 24, 60, { a: u, sub: true }); flash(1 - ease(t / 0.55)); flash(soft((t - (TOTAL - END) + 0.9) / 0.85), '#000'); } },
].sort((a, b) => a.at - b.at);
export const grab = (q = 0.94) => new Promise((ok) => out.toBlob((b) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(23)); r.readAsDataURL(b); }, 'image/jpeg', q));
export const takeLog = () => { const l = log; log = []; return l; };
export const seedLook = (n) => { Math.random = prng(n); };
export { log as _log, S, D };
