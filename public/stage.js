// The start screen on a phone: a full-screen scene of the mode you are about to play, with its fighters leaping in.
// Everything is painted once. After that only CSS moves it, which the phone does without redrawing, so it stays cool.
import { layers } from './scenes.js';
import { buzz } from './touch.js';
const $ = (id) => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = (cls, ...kids) => { const o = document.createElement('div'); o.className = cls; o.append(...kids); return o; };
export const pocket = () => root.classList.contains('pocket'); // set at the top of index.html
let mode = '', shown = '', timer = 0;

function paint() {
  const stage = $('stage'), w = innerWidth, h = innerHeight; if (!pocket() || !w || !h) return;
  const key = mode + w + 'x' + h; if (key === shown) return; const same = shown.startsWith(mode + w); shown = key;
  const wide = w > h, side = wide ? 36 : 0, full = 360 + side * 2, s = wide ? w / full : w / 215, dpr = Math.min(2, devicePixelRatio || 1), floor = $('ways').offsetHeight - 12, sky = Math.max(0, (h - floor) / s - 150) + 4;
  const back = document.createElement('canvas'); back.width = Math.round(full * s * dpr); back.height = Math.round((150 + sky) * s * dpr);
  const { cast, mote } = layers(back, mode, 1.2, sky, side), set = box('set', back);
  set.style.cssText = `width:${full * s}px;height:${(150 + sky) * s}px;bottom:${floor}px;margin-left:${-full / 2 * s}px`;
  if (mote && !calm) for (let i = 0; i < 9; i++) { const m = box('mote'); m.style.cssText = `left:${(i * 41 + 9) % 100}%;background:${mote};--t:${6 + i % 4 * 1.7}s;--d:${-i * 1.3}s;--w:${i % 2 ? 26 : -22}px`; set.append(m); }
  cast.forEach(({ x, y, k: size, draw }, i) => {
    const fit = wide ? 1 : 0.92, k = size * fit, c = document.createElement('canvas'), W = 250 * k, H = 150 * k, q = c.getContext('2d'); c.width = W * s * dpr; c.height = H * s * dpr; q.scale(s * dpr, s * dpr); q.translate(W / 2, H - 30 * k); q.scale(fit, fit); draw(q);
    const from = x < 150 ? -1 : x > 215 ? 1 : 0, jump = box('jump' + (from ? '' : ' fall'), c), who = box('who', box('shade'), box('dust'), jump);
    who.style.cssText = `left:${(x + side) * s}px;bottom:${(150 - y) * s}px;--k:${k * s}px;--dx:${from * (wide ? 52 : 90)}vw;--wait:${0.12 + i * 0.1}s;--t:${2.3 + i * 0.27}s`;
    c.style.cssText = `width:${W * s}px;height:${H * s}px;left:${-W * s / 2}px;bottom:${-30 * k * s}px`;
    who.onclick = () => { if (calm) return; buzz('light'); jump.animate([{ transform: 'none' }, { transform: 'scale(1.1, .86)', offset: 0.16 }, { transform: 'translateY(-52px) scale(.96, 1.05)', offset: 0.5, easing: 'ease-in' }, { transform: 'scale(1.12, .85)', offset: 0.82 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); };
    set.append(who);
  });
  const old = [...stage.children]; if (same) set.classList.add('still'); stage.append(set); setTimeout(() => old.forEach((o) => o.remove()), same || calm ? 0 : 480);
}
function wake() { $('stage').classList.remove('rest'); clearTimeout(timer); timer = setTimeout(() => $('stage').classList.add('rest'), 30000); } // left alone, the scene stands still

export function setStage(k) { mode = k; if (root.classList.contains('go')) { paint(); wake(); } }
export function openStage() { // once, when the page is ready
  const sheet = (on) => { $('home').classList.toggle('pals', on); $('tofriends').setAttribute('aria-expanded', on); };
  $('tofriends').onclick = () => sheet(!$('home').classList.contains('pals')); if ($('code').value) sheet(true); // came through a friend's link
  document.addEventListener('pointerdown', (e) => { if (!$('home').hidden) wake(); if (!e.target.closest('#friends, #tofriends, #typed') && !root.classList.contains('strip')) sheet(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); });
  let later; addEventListener('resize', () => { clearTimeout(later); later = setTimeout(() => { if (!root.classList.contains('typing')) paint(); }, 180); });
  root.classList.add('go'); paint(); wake();
  new MutationObserver(() => { if ($('home').hidden) root.classList.add('been'); else { paint(); wake(); } }).observe($('home'), { attributeFilter: ['hidden'] }); // the title only crashes together the first time
}
