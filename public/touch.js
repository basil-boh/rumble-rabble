// Thumb controls: a pad under the left thumb to walk any way you like, and under the right a big attack button with the
// four abilities around it. Tap to aim by itself, drag to aim by hand, let go over the X to change your mind.
import { BITS, E_AIMED, PREVIEW, CLASSES, visible, assist } from './sim.js';
import { clear } from './map.js';
import { icon } from './icons.js';
const root = typeof document === 'undefined' ? null : document.documentElement; // the on-screen keyboard: menus and chat move up to stay above it, and above the small bar iPhones add on top
const BAR = root && CSS.supports('-webkit-touch-callout', 'none') && !window.webkit?.messageHandlers?.buzz; // our own app has no such bar
let now = null; // the form or box lifted into a strip, see below
const typing = () => { const v = window.visualViewport, gap = Math.max(0, innerHeight - v.height * v.scale); root.style.setProperty('--kb', (gap > 90 ? gap + (BAR ? 52 : 0) : 0) + 'px'); root.classList.toggle('typing', gap > 90); if (gap > 90 && !now) setTimeout(() => { scrollTo(0, 0); document.activeElement?.scrollIntoView?.({ block: 'nearest' }); }, 60); };
if (root && matchMedia('(pointer: coarse)').matches) window.visualViewport?.addEventListener('resize', typing);
// A phone held sideways has almost no room above its keyboard. So whatever you type in becomes one slim strip along the top, its boxes side by side, and the rest of the page waits out of sight.
if (root && matchMedia('(pointer: coarse)').matches) {
  const done = document.createElement('button'); done.id = 'typed'; done.type = 'button'; done.textContent = 'Done'; done.hidden = true; document.body.append(done);
  const boxes = () => [...now.querySelectorAll('input, select')], stop = () => document.activeElement?.blur?.();
  const lift = (host) => { if (host === now) return; now?.classList.remove('now'); now = host; now?.classList.add('now'); root.classList.toggle('strip', !!now); done.hidden = !now; if (now) scrollTo(0, 0); };
  document.addEventListener('focusin', ({ target: t }) => {
    if (!t.matches('input:not([type=range], [type=checkbox])') || t.closest('#side, #chat') || !matchMedia('(max-height: 480px)').matches) { if (now && !now.contains(t)) lift(null); return; }
    lift(t.closest('form') ?? t.closest('label')); t.enterKeyHint = now.matches('label') ? 'done' : boxes().slice(boxes().indexOf(t) + 1).some((q) => q.matches('input')) ? 'next' : 'go';
  });
  document.addEventListener('focusout', () => setTimeout(() => { if (now && !now.contains(document.activeElement)) lift(null); }, 200));
  document.addEventListener('keydown', (e) => { // Return goes to the next empty box, and sends the form from the last one
    if (e.key !== 'Enter' || !now?.contains(e.target)) return; if (now.matches('label')) { e.preventDefault(); stop(); return; }
    const next = boxes().find((q) => q.matches('input') && q !== e.target && !q.value); if (next && e.target.value) { e.preventDefault(); next.focus(); }
  });
  document.addEventListener('submit', () => { if (now) stop(); }, true); // so you can see what came of it
  document.addEventListener('pointerdown', (e) => { if (now && !now.contains(e.target)) { e.preventDefault(); e.stopPropagation(); stop(); } }, true);
  for (const k of ['resize', 'scroll']) window.visualViewport?.addEventListener(k, () => root.style.setProperty('--vt', visualViewport.offsetTop + 'px'));
}
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, REACH = 50, PULL = 74; // how far the knob moves, and a full drag on a button
export const pad = { a: 0, on: false }; // which way the left thumb points
const grip = { n: -1, id: null, x: 0, y: 0, drag: null, off: false }, fire = { id: null, x: 0, y: 0, drag: null }; // the ability and the attack button under the right thumb
let keys = [], tools = null, shown = '', kept = null;

// A tap you can feel: the iPhone app listens for this, Android browsers have it built in.
export const buzz = (kind = 'light') => { const app = window.webkit?.messageHandlers?.buzz; if (app) app.postMessage(kind); else if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.({ light: 8, medium: 16, heavy: 32 }[kind]); };

// ---------- the left thumb ----------
export function thumbPad(zone, started = () => {}) { // the pad comes to wherever the thumb lands in its zone
  const base = zone.querySelector('.stick'), knob = base.firstElementChild; let id = null, x0 = 0, y0 = 0;
  const move = (e) => { const x = e.clientX - x0, y = e.clientY - y0, d = Math.hypot(x, y), k = d > REACH ? REACH / d : 1; knob.style.transform = `translate(${x * k}px, ${y * k}px)`; pad.on = d > 9; if (pad.on) pad.a = Math.atan2(y, x); };
  const end = (e) => { if (e && e.pointerId !== id) return; id = null; pad.on = false; base.style.transform = knob.style.transform = ''; base.classList.remove('on'); };
  zone.addEventListener('pointerdown', (e) => {
    if (id !== null) return; e.preventDefault(); id = e.pointerId; zone.setPointerCapture(id); base.style.transform = ''; const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    x0 = e.clientX; y0 = e.clientY; if (Math.hypot(x0 - cx, y0 - cy) < r.width * 0.45) { x0 = cx; y0 = cy; } else base.style.transform = `translate(${x0 - cx}px, ${y0 - cy}px)`; base.classList.add('on'); started(); move(e);
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, end);
  return () => end();
}
let letGo = () => {};
export function reset() { letGo(); drop(); fire.id = null; fire.drag = null; keys[0]?.classList.remove('on'); }
function drop() { if (grip.n >= 0) keys[grip.n].classList.remove('on', 'pull'); grip.n = -1; grip.id = null; grip.drag = null; grip.off = false; $('drop').hidden = true; $('drop').classList.remove('on'); }

// ---------- the right thumb ----------
// tools: cast(n) lets an ability go, fighter() is your fighter or nothing.
export function setupTouch(t) {
  tools = t; letGo = thumbPad($('zone'));
  const pull = (e, o) => { const x = e.clientX - o.x, y = e.clientY - o.y, d = Math.hypot(x, y); return d > 13 || o.drag ? { a: d > 3 ? Math.atan2(y, x) : o.drag?.a ?? 0, k: Math.min(1, d / PULL) } : null; };
  const over = (e) => { const r = $('drop').getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.75; };
  keys = BITS.map((_, n) => {
    const b = document.createElement('div'), c = document.createElement('canvas'); c.width = c.height = 168; b.className = 'k' + n; b.append(c, ...['i', 'b', 'u', 'em', 'span'].map((q) => document.createElement(q))); b.children[4].append(document.createElement('s'), document.createElement('s'));
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const p = tools.fighter(); if (!p || p.dead > 0) return; b.setPointerCapture(e.pointerId);
      if (!n) { fire.id = e.pointerId; fire.x = e.clientX; fire.y = e.clientY; fire.drag = null; b.classList.add('on'); return; }
      if (p.cd[n] > 0.35) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } // still cooling down
      if (n !== 3 && !PREVIEW[p.cls][n]) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); buzz('medium'); tools.cast(n); return; } // nothing to aim
      drop(); Object.assign(grip, { n, id: e.pointerId, x: e.clientX, y: e.clientY }); b.classList.add('on'); buzz();
    });
    b.addEventListener('pointermove', (e) => {
      if (!n) { if (e.pointerId === fire.id) { fire.drag = pull(e, fire); knob(b, fire.drag); } return; }
      if (e.pointerId !== grip.id || grip.n !== n) return; grip.drag = pull(e, grip); knob(b, grip.drag); b.classList.toggle('pull', !!grip.drag); $('drop').hidden = !grip.drag; const off = !!grip.drag && over(e); if (off !== grip.off) { grip.off = off; buzz(); } $('drop').classList.toggle('on', off);
    });
    const up = (e) => {
      if (!n) { if (e.pointerId === fire.id) { fire.id = null; fire.drag = null; knob(b, null); b.classList.remove('on'); } return; }
      if (e.pointerId !== grip.id || grip.n !== n) return; if (e.type === 'pointerup' && !grip.off) { buzz('medium'); tools.cast(n); } knob(b, null); drop();
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); $('keys').append(b); return b;
  });
  for (const id of ['hud', 'town']) $(id).addEventListener('touchstart', (e) => { if (e.target.closest('.zone, #keys')) e.preventDefault(); }, { passive: false }); // no magnifying glass, no double-tap zoom
}
const knob = (b, d) => { b.children[3].style.transform = d ? `translate(${Math.cos(d.a) * d.k * 30}px, ${Math.sin(d.a) * d.k * 30}px)` : ''; b.children[3].style.opacity = d ? 1 : 0; };
export const firing = () => fire.id !== null;
export const aiming = () => (grip.n > 0 && !grip.off ? grip.n : 0);

// ---------- aiming ----------
const NEAR = { 8: { 1: 0.45, 4: 0.45 }, 9: { 1: 0 } }; // turrets go up on the way to the enemy, the healing totem at your own feet
const far = (p, n) => { const v = PREVIEW[p.cls][n]; return !n ? 640 : n === 3 ? 400 : !v ? 500 : v.k === 'spot' ? v.far : Math.min(v.len ?? v.far, 760); };
// Who an ability would go for: the closest enemy it can reach. It stays on the same one unless another is clearly closer.
export function lock(s, me, n) {
  const p = s.f[me], v = PREVIEW[p.cls][n], max = far(p, n) + (v?.k === 'spot' ? v.r * 0.7 : 0), over = v?.k === 'spot' || v?.ghost; let best = null, bd = Infinity;
  for (const o of visible(s, me)) {
    const d = Math.hypot(o.x - p.x, o.y - p.y) - (o.r ?? 0); if (d > max || !(over || clear(p, o))) continue;
    const q = d - (o.p ? 60 : 0) - (o.key === kept ? 45 : 0) - (!o.p && o.e.foe?.includes(me) ? 160 : 0) + (o.e.inv > 0 ? 300 : 0); if (q < bd) { bd = q; best = o; }
  }
  if (!n) kept = best?.key ?? null; return best;
}
// Where ability n goes right now: by hand if the thumb is dragging, at the closest enemy if auto aim is on, otherwise the way you walk.
export function aimFor(s, me, n, auto, last) {
  const p = s.f[me], v = PREVIEW[p.cls][n], part = NEAR[p.cls]?.[n], hand = n ? (grip.n === n ? grip.drag : null) : fire.drag, walk = pad.on ? pad.a : last.a;
  if (hand) return { a: hand.a, d: Math.max(30, hand.k * far(p, n)) };
  if (n === 3 && !E_AIMED.includes(p.cls)) return { a: walk, d: 400 }; // dodges follow your feet
  const o = auto && lock(s, me, n);
  if (o) {
    const t = v?.k === 'spot' ? 0.3 : 0, x = o.x + (o.e.vx || 0) * t - p.x, y = o.y + (o.e.vy || 0) * t - p.y, a = Math.atan2(y, x);
    if (!(n === 3 && pad.on && Math.cos(pad.a - a) < -0.2)) return { a: n ? a : assist(s, me, a), d: Math.hypot(x, y) * (part ?? 1), o: { x: o.x, y: o.y, r: o.r ?? 20 } }; // running away: the dash helps you run
  }
  return { a: walk, d: v?.k === 'spot' ? v.far * 0.7 * (part ?? 1) : 300 };
}

// ---------- how the buttons look ----------
export function paintKeys(p, names) {
  if (shown !== String(p.cls)) { shown = String(p.cls); keys.forEach((b, n) => { icon(b.children[0], p.cls, n); b.children[5].textContent = CLASSES[p.cls].skills[n][0]; b.children[4].hidden = !(n === 3 && CLASSES[p.cls].skills[3][3]); }); }
  $('keys').classList.toggle('names', names); $('keys').classList.toggle('down', p.dead > 0); if (p.dead > 0 && grip.n >= 0) drop();
  keys.forEach((b, n) => {
    const all = CLASSES[p.cls].skills[n][2], left = n ? p.cd[n] : 0, cool = left > 0; b.children[1].style.setProperty('--n', `${Math.min(1, left / all) * 360}deg`); b.children[2].textContent = !cool ? '' : left < 1 ? left.toFixed(1) : Math.ceil(left);
    if (n && b.classList.contains('cool') && !cool) { b.classList.remove('back'); void b.offsetWidth; b.classList.add('back'); if (n === 4) buzz('medium'); } b.classList.toggle('cool', cool);
    if (n === 3 && !b.children[4].hidden) [p.cd[3], p.cd2].forEach((v, k) => b.children[4].children[k].classList.toggle('full', v <= 0));
  });
}
