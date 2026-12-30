// Friends: the list, requests, and the little card that pops up when someone invites you.
import { api, user, onUser, signIn } from './account.js';
import { flag } from './countries.js';
const $ = (id) => document.getElementById(id), full = (p) => `${p.name}#${p.tag}`;
let x, data = null, later = new Set(), turn = 0;
const el = (...a) => x.el(...a), btn = (text, cls, click) => { const b = el('button', cls, ...(text ? [text] : [])); b.type = 'button'; b.onclick = click; return b; };
async function post(what, body, quiet) { // everything but an invite answers with the fresh list
  try { const o = await api(what, body); if (o.friends) { turn++; data = o; } if (!quiet) $('p-say').textContent = o.said ?? ''; paint(); return o; } catch (e) { $('p-say').textContent = e.message; return { error: e.message }; }
}
export async function poll() {
  if (!user) { data = null; paint(); return; } if (document.hidden) return; const mine = ++turn;
  try { const o = await api('friends'); if (mine === turn) { data = o; paint(); } } catch { /* try again in a moment */ }
}
const isFriend = (who) => !!data && [...data.friends, ...data.sent].some((p) => full(p) === who);
export function addButton(who) { // beside a player in the match report
  if (!user || !who || who === full(user) || isFriend(who)) return null; const b = btn('Add friend', 'add', async () => { b.disabled = true; const o = await post('friend', { who }, true); b.textContent = o.error ? 'Not sent' : 'Sent'; if (o.error) b.title = o.error; }); return b;
}
function row(p, note, ...buttons) { return el('li', p.online ? 'online' : '', el('div', '', el('b', '', `${flag(p.country)} ${p.name}`.trim(), el('small', '', '#' + p.tag)), el('small', '', note)), ...buttons); }
const join = (code) => { $('knock').hidden = true; x.join(code); };
function more(p) { const d = el('details', 'more', el('summary', '', 'More'), btn('Remove', '', () => post('unfriend', { who: full(p) })), btn('Block', 'red', () => post('block', { who: full(p) }))); return d; }
function paint() {
  const n = data?.asks.length ?? 0; $('topals').hidden = !user; $('topals').textContent = n ? `Friends (${n})` : 'Friends'; $('topals').classList.toggle('new', n > 0); $('lobpals').hidden = !user || !x.lobby() || x.lobby().open; knock(); if ($('pals').hidden || !data) return;
  if (document.activeElement?.closest?.('#p-lists details[open]')) return; // do not close a menu someone is using
  const lob = x.lobby(), room = lob && !lob.open, here = (p) => room && p.code === lob.code, part = (title, list, make) => (list.length ? [el('h3', '', title), el('ul', '', ...list.map(make))] : []);
  $('p-lists').replaceChildren(
    ...part('Wants to be friends', data.asks, (p) => row(p, 'Sent you a request', btn('Accept', 'gold', () => post('friend', { who: full(p) })), btn('Decline', '', () => post('unfriend', { who: full(p) })))),
    ...part('Friends', data.friends, (p) => row(p, here(p) ? 'Here with you' : p.online ? p.doing ?? 'Online' : 'Offline', ...(here(p) ? [] : [...(room && p.online ? [btn('Invite', 'gold', async (e) => { const b = e.target; b.disabled = true; const o = await post('invite', { who: full(p) }); if (!o.error) b.textContent = 'Invited'; })] : []), ...(p.code && !room ? [btn('Join', 'gold', () => join(p.code))] : [])]), more(p))),
    ...part('Waiting for an answer', data.sent, (p) => row(p, 'Request sent', btn('Take back', '', () => post('unfriend', { who: full(p) })))),
    ...part('Blocked', data.blocked, (p) => row(p, 'Cannot reach you', btn('Unblock', '', () => post('unblock', { who: full(p) })))));
  if (!data.friends.length && !data.asks.length && !data.sent.length) $('p-lists').prepend(el('p', 'none', 'No friends here yet. Ask for their name and number, or press Add friend after a match.'));
  $('p-mine').textContent = full(user);
}
let now = '';
function knock() { // one at a time, never in the middle of a fight
  const box = $('knock'), inv = data?.invites.find((i) => !later.has(i.n) && i.code !== x.lobby()?.code), ask = !inv && data?.asks.find((p) => !later.has(full(p))), key = inv ? 'i' + inv.n : ask ? 'a' + full(ask) : ''; if (!user || x.fighting() || !key || (!$('pals').hidden && ask)) { box.hidden = true; now = ''; return; }
  box.hidden = false; if (key === now) return; now = key; x.chime(660, 880);
  if (inv) box.replaceChildren(el('p', '', el('b', '', inv.from), ' invited you to their lobby'), btn('Join', 'gold', () => { later.add(inv.n); api('noinvite', { n: inv.n }).catch(() => {}); join(inv.code); }), btn('Not now', '', () => { later.add(inv.n); api('noinvite', { n: inv.n }).catch(() => {}); knock(); }));
  else box.replaceChildren(el('p', '', el('b', '', full(ask)), ' wants to be friends'), btn('Accept', 'gold', () => post('friend', { who: full(ask) }, true)), btn('Later', '', () => { later.add(full(ask)); knock(); }));
}
export const refreshPals = () => paint();
export function setupPals(tools) {
  x = tools; const open = () => { $('p-say').textContent = ''; x.show('pals'); paint(); poll(); }, close = () => { if (!x.lobby() && x.inTown()) x.town(); else x.show(x.lobby() ? 'lobby' : 'home'); }; $('topals').onclick = $('lobpals').onclick = open; $('p-close').onclick = close;
  $('p-add').onsubmit = async (e) => { e.preventDefault(); const f = e.target.who; if (!f.value.trim()) return; const o = await post('friend', { who: f.value }); if (!o.error) f.value = ''; };
  $('p-mine').onclick = async () => { try { await navigator.clipboard.writeText(full(user)); $('p-say').textContent = 'Copied. Send it to a friend.'; } catch { $('p-say').textContent = full(user); } };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('pals').hidden) close(); }); onUser(poll); setInterval(poll, 8000); addEventListener('visibilitychange', poll);
}
