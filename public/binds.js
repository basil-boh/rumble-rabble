// Which key does what. Players can change every one of them, separately for each of the two layouts, and this browser remembers.
import { UP, DOWN, LEFT, RIGHT, BITS } from './sim.js';
import { icon } from './icons.js';
const $ = (id) => document.getElementById(id), read = (k) => { try { return JSON.parse(localStorage.getItem('bb_' + k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem('bb_' + k, JSON.stringify(v)); } catch {} };
export const ACTS = ['attack', 'one', 'two', 'three', 'ultimate', 'up', 'down', 'left', 'right'];
const BIT = [...BITS, UP, DOWN, LEFT, RIGHT], NAMES = ['Basic attack', 'Ability 1', 'Ability 2', 'Ability 3', 'Ultimate', 'Up', 'Down', 'Left', 'Right'];
const FIRST = { wasd: ['Mouse0', 'Mouse2', 'KeyQ', 'Space', 'KeyR', 'KeyW', 'KeyS', 'KeyA', 'KeyD'], lol: ['Mouse0', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', '', '', '', ''] }; // in the League layout you walk with the right mouse button
const SPARE = { ArrowUp: UP, ArrowDown: DOWN, ArrowLeft: LEFT, ArrowRight: RIGHT }, TAKEN = { Escape: 'the menu', KeyM: 'music on and off', ControlLeft: 'the browser', ControlRight: 'the browser', MetaLeft: 'the browser', MetaRight: 'the browser' };
const taken = (layout, code) => (layout === 'lol' && code === 'Mouse2' ? 'walking' : TAKEN[code]);
const mine = {}; for (const l of ['wasd', 'lol']) { const kept = read('keys_' + l); mine[l] = Array.isArray(kept) && kept.length === ACTS.length && kept.every((c) => typeof c === 'string' && !taken(l, c)) && new Set(kept.filter(Boolean)).size === kept.filter(Boolean).length ? kept : [...FIRST[l]]; }
const maps = {};
// Code to action. The arrow keys always walk, and E is a second key for ability 3, unless they are used for something else.
export function keyMap(l) { return (maps[l] ??= { ...SPARE, ...(l === 'wasd' ? { KeyE: BITS[3] } : {}), ...Object.fromEntries(mine[l].map((c, i) => [c, BIT[i]]).filter(([c]) => c)) }); }
const WORDS = { Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Right shift', AltLeft: 'Alt', AltRight: 'Right alt', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' };
export const wordFor = (code) => WORDS[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
export const abilityKeys = (l) => mine[l].slice(0, 5).map((c) => (c ? wordFor(c) : 'None'));
export const moveKeys = (l) => mine[l].slice(5).filter(Boolean).map(wordFor).join(' ');

let host, waiting = -1, quiet = false; // waiting: the row that wants a key. quiet: the click that ends a chosen mouse press does nothing more
const say = (t) => { $('k-say').textContent = t; };
function bind(l, i, code) { // a key can only do one thing, so the two actions swap
  const no = taken(l, code); if (no) { say(`${wordFor(code)} is already used for ${no}. Try another one.`); return; }
  const other = mine[l].indexOf(code), old = mine[l][i]; if (other >= 0 && other !== i) { mine[l][other] = old; say(old ? `Swapped with ${label(other)}, now on ${wordFor(old)}.` : `${label(other)} has no key now.`); } else say(`${label(i)} is now on ${wordFor(code)}.`);
  mine[l][i] = code; delete maps[l]; write('keys_' + l, mine[l]); waiting = -1; paint(); host.changed();
}
const label = (i) => host.abilities()?.names[i] ?? NAMES[i];
function paint() {
  const l = host.layout(), ab = host.abilities(); for (const b of $('k-layout').children) b.setAttribute('aria-pressed', b.value === l);
  $('k-rows').replaceChildren(...mine[l].map((code, i) => {
    const b = document.createElement('button'), t = document.createElement('span'), k = document.createElement('kbd'); b.type = 'button'; b.dataset.n = i; b.className = i < 5 ? 'act' : 'way'; if (waiting === i) b.classList.add('wait');
    if (i < 5 && ab) { const c = document.createElement('canvas'); c.width = c.height = 96; icon(c, ab.cls, i); b.append(c); } t.append(i < 5 && ab ? ab.names[i] : NAMES[i]); if (i < 5 && ab) { const s = document.createElement('small'); s.textContent = NAMES[i]; t.append(s); }
    k.textContent = waiting === i ? 'Press a key' : code ? wordFor(code) : i > 4 ? wordFor(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][i - 5]) : 'None'; b.append(t, k); b.onclick = () => { if (quiet) { quiet = false; return; } waiting = i; say('Press the key or mouse button you want. Esc to cancel.'); paint(); }; return b;
  })); $('k-note').textContent = l === 'lol' ? 'Right click always walks in this layout.' : 'The arrow keys also walk.'; if (waiting >= 0) $('k-rows').children[waiting].focus();
}
export function openBinds() { waiting = -1; say(''); paint(); $('binds').hidden = false; $('k-done').focus(); }
export const closeBinds = () => { waiting = -1; $('binds').hidden = true; };
export function setupBinds(tools) {
  host = tools; for (const b of document.querySelectorAll('.k-open')) b.onclick = openBinds; $('k-done').onclick = closeBinds;
  $('k-reset').onclick = () => { const l = host.layout(); mine[l] = [...FIRST[l]]; delete maps[l]; write('keys_' + l, mine[l]); waiting = -1; say('Back to the usual keys.'); paint(); host.changed(); };
  for (const b of $('k-layout').children) b.onclick = () => { waiting = -1; host.setLayout(b.value); say(''); paint(); };
  addEventListener('keydown', (e) => { // first in line, so nothing reaches the game while this is open
    if ($('binds').hidden) return; e.stopImmediatePropagation();
    if (waiting < 0) { if (e.code === 'Escape') closeBinds(); return; } e.preventDefault(); if (e.repeat) return;
    if (e.code === 'Escape') { waiting = -1; say(''); paint(); } else if (e.code) bind(host.layout(), waiting, e.code);
  }, true);
  addEventListener('mousedown', (e) => {
    quiet = false; if ($('binds').hidden || waiting < 0) return; const on = e.target.closest?.('#binds button'); if (e.button === 0 && on && +on.dataset.n !== waiting) return; // pressing another button is not a choice of key
    e.preventDefault(); e.stopImmediatePropagation(); quiet = e.button === 0; bind(host.layout(), waiting, 'Mouse' + e.button);
  }, true);
  for (const n of ['contextmenu', 'mouseup', 'auxclick']) addEventListener(n, (e) => { if (!$('binds').hidden && (n === 'contextmenu' || e.button > 0)) e.preventDefault(); }, true); // side buttons would leave the page
}
