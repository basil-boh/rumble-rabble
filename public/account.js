// Signing in, the profile card and the leaderboard page.
import { COUNTRIES, flag } from './countries.js';
import { MODES } from './modes.js';

const $ = (id) => document.getElementById(id);
const names = (() => { try { const d = new Intl.DisplayNames(['en'], { type: 'region' }); return (c) => d.of(c); } catch { return (c) => c; } })();
const LIST = COUNTRIES.map((c) => [c, names(c)]).sort((a, b) => a[1].localeCompare(b[1]));
export let user = null;
let show = () => {}, off = true;

export async function api(what, body) {
  let r; try { r = await fetch('/api/' + what, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('Could not reach the game. Check your connection.'); }
  const o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || 'Something went wrong. Try again.'); return o;
}
function guess() { // from this device's clock settings, only to preselect the list; nothing is looked up or sent
  try { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone; for (const c of COUNTRIES) { const l = new Intl.Locale('und-' + c), z = l.getTimeZones?.() ?? l.timeZones; if (z?.includes(zone)) return c; } } catch {}
  try { const c = new Intl.Locale(navigator.language).region; return COUNTRIES.includes(c) ? c : ''; } catch { return ''; }
}
const options = (sel, first, list) => sel.replaceChildren(...[first, ...list].map(([v, t]) => new Option(t, v)));
const full = (p) => `${p.name}#${p.tag}`;

let told = () => {}, before; export const onUser = (fn) => { told = fn; };
export const signIn = (back) => { after = back; open('up'); };
function paint() {
  if (before !== user?.id) { before = user?.id; queueMicrotask(told); }
  $('guest').hidden = !!user; $('mine').hidden = !user; $('signin').hidden = off; $('toboard').hidden = off;
  if (user) $('mine').textContent = `${flag(user.country)} ${full(user)}`.trim();
}
// ---------- the account card ----------
const PARTS = ['in', 'up', 'lost', 'code', 'me'];
function open(part) {
  for (const p of PARTS) $('a-' + p).hidden = p !== part; $('a-tabs').hidden = !['in', 'up'].includes(part); $('a-close').hidden = part === 'code'; $('a-say').textContent = '';
  for (const b of $('a-tabs').children) b.setAttribute('aria-pressed', b.dataset.part === part);
  $('a-title').textContent = { in: 'Welcome back', up: 'Create your fighter name', lost: 'Forgot your password', code: 'Save this code', me: user ? full(user) : '' }[part];
  if (part === 'me') { $('a-country').value = user.country || ''; $('a-gone').open = false; }
  show('account'); $('a-' + part).querySelector('input, button.big')?.focus();
}
let after = () => {};
function reveal(o) { user = o.me; paint(); $('a-full').textContent = full(user); $('a-secret').textContent = o.code; $('a-copy').textContent = 'Copy both'; open('code'); }
const form = (id, run) => { // one submit at a time; errors are read out
  $(id).onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, b = f.querySelector('button:not([type=button])'); if (b.disabled) return; b.disabled = true; $('a-say').textContent = '';
    try { await run(Object.fromEntries(new FormData(f))); f.reset(); if (id === 'a-up') f.country.value = guess(); } catch (x) { $('a-say').textContent = x.message; setTimeout(() => $('a-say').scrollIntoView({ block: 'nearest' }), 260); } b.disabled = false;
  };
};
export function setup(showCard) {
  show = showCard;
  options($('a-up').country, ['', 'Do not show a country'], LIST); $('a-up').country.value = guess(); options($('a-country'), ['', 'Do not show a country'], LIST);
  form('a-up', async (v) => reveal(await api('signup', v)));
  form('a-lost', async (v) => reveal(await api('recover', v)));
  form('a-in', async (v) => { user = (await api('signin', v)).me; paint(); after(); });
  form('a-gone-form', async (v) => { user = (await api('remove', v)).me; paint(); show('home'); });
  $('a-country').onchange = async () => { $('a-say').textContent = ''; try { user = (await api('country', { country: $('a-country').value || null })).me; paint(); $('a-say').textContent = 'Saved.'; } catch (x) { $('a-country').value = user.country || ''; $('a-say').textContent = x.message; } };
  $('a-out').onclick = async () => { try { await api('signout', {}); user = null; paint(); show('home'); } catch (x) { $('a-say').textContent = x.message; } };
  $('a-copy').onclick = async () => { try { await navigator.clipboard.writeText(`Rumble Rabble\nName: ${full(user)}\nRecovery code: ${$('a-secret').textContent}`); $('a-copy').textContent = 'Copied'; } catch { $('a-copy').textContent = 'Select the text above to copy it'; } };
  $('a-saved').onclick = () => { $('a-secret').textContent = ''; after(); };
  $('a-forgot').onclick = () => open('lost'); for (const b of $('a-tabs').children) b.onclick = () => open(b.dataset.part);
  $('a-close').onclick = () => after();
  const home = () => show('home'), board = () => { show('board'); load(); };
  $('signin').onclick = () => { after = home; open('in'); }; $('mine').onclick = () => { after = home; open('me'); }; $('b-signin').onclick = () => { after = board; open('up'); };
  $('toboard').onclick = board; $('b-close').onclick = home;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('board').hidden) home(); else if (!$('account').hidden && !$('a-close').hidden) after(); } });
  for (const [k, n] of [['overall', 'Overall'], ...Object.entries(MODES).map(([k, m]) => [k, m.name])]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.mode = k; b.textContent = n; b.onclick = () => { mode = k; load(); }; $('b-modes').append(b); }
  for (const b of $('b-when').children) b.onclick = () => { when = b.dataset.when; load(); }; $('b-country').onchange = () => { country = $('b-country').value; load(); };
  api('me').then((o) => { off = !!o.off; user = o.me; paint(); }, () => {}); paint();
}
// ---------- the leaderboard ----------
let mode = 'overall', when = 'all', country = '', turn = 0;
const cell = (tag, cls, ...kids) => { const c = document.createElement(tag); c.className = cls; c.append(...kids); return c; };
async function load() {
  const mineTurn = ++turn; for (const b of $('b-modes').children) b.setAttribute('aria-pressed', b.dataset.mode === mode); for (const b of $('b-when').children) b.setAttribute('aria-pressed', b.dataset.when === when);
  $('b-note').textContent = mode === 'overall' ? 'Wins from every solo mode added up. Team modes have their own tabs.' : MODES[mode].coop ? 'A team mode: everyone on the winning team gets the win.' : MODES[mode].text;
  let o; try { o = await api(`board?${new URLSearchParams({ mode, when, country })}`); } catch (x) { if (mineTurn === turn) { $('b-rows').replaceChildren(); $('b-empty').textContent = x.message; } return; }
  if (mineTurn !== turn) return; // a newer choice is on its way
  user = o.me; paint(); const there = new Set([...o.countries, user?.country, country].filter(Boolean)); options($('b-country'), ['', 'The whole world'], LIST.filter(([c]) => there.has(c)).map(([c, n]) => [c, `${flag(c)} ${n}`])); $('b-country').value = country;
  $('b-rows').replaceChildren(...o.rows.map((r) => {
    const f = cell('span', 'flag', flag(r.country)); if (r.country) { f.title = names(r.country); f.setAttribute('role', 'img'); f.setAttribute('aria-label', names(r.country)); }
    const tr = cell('tr', [r.you && 'you', r.rank < 4 && 'top'].filter(Boolean).join(' '), cell('td', 'rank', r.rank), cell('td', 'who', f, cell('b', '', r.name), cell('small', '', '#' + r.tag)), cell('td', 'num', r.wins), cell('td', 'num', Math.round((r.wins / r.games) * 100) + '%')); return tr;
  }));
  $('b-head').hidden = !o.rows.length; $('b-empty').textContent = o.rows.length ? '' : `Nobody has won here ${when === 'month' ? 'this month' : 'yet'}. The top spot is free.`;
  const at = o.rows.find((r) => r.you); $('b-signin').hidden = !!user; $('b-you').textContent = !user ? 'Sign in and your online wins count.' : at ? `You are number ${at.rank} with ${at.wins} win${at.wins > 1 ? 's' : ''}.` : country && country !== user.country ? 'You are not on this country’s board.' : 'You have no wins here yet.';
}
