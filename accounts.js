// Accounts (a name, a number and a password) and the leaderboard, as a small JSON API under /api/.
import { randomBytes, randomInt, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { cleanName } from './names.js';
import { COUNTRIES } from './public/countries.js';
import { MODES } from './public/modes.js';
import { makeProgress } from './progress.js';
import { makeFriends } from './friends.js';

const DAYS = 180, hashOf = promisify(scrypt), sha = (t) => createHash('sha256').update(t).digest('hex');
export const SOLO = Object.keys(MODES).filter((k) => !MODES[k].coop);
class Oops extends Error { constructor(text, status = 400) { super(text); this.status = status; } }

async function seal(password) { const salt = randomBytes(16); return salt.toString('hex') + ':' + (await hashOf(password, salt, 32)).toString('hex'); }
async function opens(password, sealed) { const [salt, want] = sealed.split(':'); return timingSafeEqual(await hashOf(password, Buffer.from(salt, 'hex'), 32), Buffer.from(want, 'hex')); }
const DUMMY = await seal('nobody'); // checked when an account does not exist, so both answers take equally long
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-');
const tidyCode = (c) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const keyOf = (name) => name.normalize('NFKC').toLowerCase();

const word = (v) => { if (typeof v !== 'string' || v.length < 8) throw new Oops('Use a password with at least 8 characters.'); if (v.length > 128) throw new Oops('That password is too long.'); return v; };
const land = (v) => { if (v === null || v === '') return null; if (!COUNTRIES.includes(v)) throw new Oops('Pick a country from the list.'); return v; };
function handle(text) { // "phoenix#4821"
  const m = /^\s*(.{1,24}?)\s*#\s*(\d{1,4})\s*$/u.exec(String(text ?? '')); if (!m) throw new Oops('Type your name with its number, like phoenix#4821.'); return [keyOf(m[1]), +m[2]];
}

export function makeAccounts(sql, where = () => null) { // where: what a signed-in player is doing right now
  // Counts tries per key, so passwords cannot be guessed by brute force.
  const tries = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of tries) if (v.until < now) tries.delete(k); }, 60000).unref();
  const limit = (key, max, minutes) => { let t = tries.get(key); if (!t || t.until < Date.now()) tries.set(key, (t = { n: 0, until: Date.now() + minutes * 60000 })); if (++t.n > max) throw new Oops('Too many tries. Wait a few minutes and try again.', 429); };
  const shape = (p) => p && { id: p.id, name: p.name, tag: String(p.tag).padStart(4, '0'), country: p.country };

  const progress = makeProgress(sql, Oops), friends = makeFriends(sql, Oops, { limit, shape, handleOf: handle, where });
  async function who(req) { // the signed-in player behind a request, or null
    const token = /(?:^|;\s*)rr=([\w-]{20,})/.exec(req.headers.cookie || '')?.[1]; if (!token || !sql) return null;
    return shape((await sql(`select p.* from sessions s join players p on p.id = s.player_id where s.token = $1 and s.created > now() - interval '${DAYS} days'`, [sha(token)]))[0]);
  }
  async function signIn(id, res, secure) {
    const token = randomBytes(32).toString('base64url'); await sql('insert into sessions (token, player_id) values ($1, $2)', [sha(token), id]);
    res.setHeader('set-cookie', `rr=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}${secure ? '; Secure' : ''}`);
  }
  const guess = async (b, ip, field, test) => { // shared by signing in and recovering
    const [name, tag] = handle(b.name); limit('ip ' + ip, 40, 15); limit(`who ${name}#${tag} ${ip}`, 8, 15); limit(`who ${name}#${tag}`, 60, 15);
    const p = (await sql('select * from players where name_key = $1 and tag = $2', [name, tag]))[0]; if (!(await test(p))) throw new Oops(field, 401);
    tries.delete(`who ${name}#${tag} ${ip}`); return p;
  };

  const POST = {
    async signup(b, { ip, res, secure }) {
      const name = String(b.name ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim();
      if (!/^[\p{L}\p{M}\p{N} _.-]{2,12}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name)) throw new Oops('Names are 2 to 12 letters or numbers.');
      if (cleanName(name) !== name) throw new Oops('Please pick a different name.');
      const pass = word(b.password), country = land(b.country ?? null), code = newCode(); limit('new ' + ip, 12, 60); const sealed = await seal(pass);
      for (let n = 0; n < 25; n++) {
        const p = (await sql(`insert into players (name, tag, name_key, pass, recovery, country, country_at) values ($1, $2, $3, $4, $5, $6, case when $6::text is null then null else now() end) on conflict do nothing returning *`,
          [name, randomInt(1, 10000), keyOf(name), sealed, sha(tidyCode(code)), country]))[0];
        if (p) { await signIn(p.id, res, secure); return { me: shape(p), code }; }
      }
      throw new Oops('That name is very popular and has run out of numbers. Try another.');
    },
    async signin(b, { ip, res, secure }) {
      const p = await guess(b, ip, 'That name and password do not match.', async (q) => (await opens(String(b.password ?? '').slice(0, 128), q?.pass ?? DUMMY)) && !!q); await signIn(p.id, res, secure); return { me: shape(p) };
    },
    async recover(b, { ip, res, secure }) { // a recovery code works once, then a new one replaces it
      const pass = word(b.password), p = await guess(b, ip, 'That name and recovery code do not match.', async (q) => !!q && timingSafeEqual(Buffer.from(sha(tidyCode(b.code))), Buffer.from(q.recovery))), code = newCode();
      const done = await sql('update players set pass = $1, recovery = $2 where id = $3 and recovery = $4 returning id', [await seal(pass), sha(tidyCode(code)), p.id, p.recovery]); if (!done.length) throw new Oops('That code was already used.', 401);
      await sql('delete from sessions where player_id = $1', [p.id]); await signIn(p.id, res, secure); return { me: shape(p), code };
    },
    async signout(b, { req, res }) {
      const token = /(?:^|;\s*)rr=([\w-]{20,})/.exec(req.headers.cookie || '')?.[1]; if (token) await sql('delete from sessions where token = $1', [sha(token)]);
      res.setHeader('set-cookie', 'rr=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'); return { me: null };
    },
    async country(b, { me }) { // hiding it is always allowed; moving is limited, so nobody hops between boards
      if (!me) throw new Oops('Sign in first.', 401); const to = land(b.country ?? null); if (to === me.country) return { me };
      if (!to) await sql('update players set country = null where id = $1', [me.id]);
      else if (!(await sql(`update players set country = $1, country_at = now() where id = $2 and (country_at is null or country_at < now() - interval '7 days') returning id`, [to, me.id])).length) throw new Oops('You can change country once a week.');
      return { me: { ...me, country: to } };
    },
    async remove(b, { me, res, ip }) {
      if (!me) throw new Oops('Sign in first.', 401); limit('del ' + ip, 10, 15); const p = (await sql('select pass from players where id = $1', [me.id]))[0];
      if (!p || !(await opens(String(b.password ?? '').slice(0, 128), p.pass))) throw new Oops('That password is not right.', 401);
      await sql('delete from players where id = $1', [me.id]); res.setHeader('set-cookie', 'rr=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'); return { me: null };
    },
    ...progress.POST, ...friends.POST,
  };

  async function board(q, me) {
    const mode = q.get('mode') || 'overall', modes = mode === 'overall' ? SOLO : Object.keys(MODES).includes(mode) ? [mode] : null, country = land(q.get('country') || null); if (!modes) throw new Oops('No such mode.');
    const month = q.get('when') === 'month' ? `and r.at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc'` : '';
    const rows = await sql(`with b as (select p.id, p.name, p.tag, p.country, count(*) filter (where r.won)::int as wins, count(*)::int as games from results r join players p on p.id = r.player_id
        where r.mode = any($1) ${month} and ($2::text is null or p.country = $2) group by p.id having count(*) filter (where r.won) > 0),
      ranked as (select *, rank() over (order by wins desc, games asc)::int as rank from b) select * from ranked where rank <= 100 or id = $3 order by rank, id limit 150`, [modes, country, me?.id ?? 0]);
    const seen = await sql('select distinct p.country from players p join results r on r.player_id = p.id where p.country is not null and r.won');
    return { rows: rows.map((r) => ({ rank: r.rank, ...shape(r), id: undefined, wins: r.wins, games: r.games, you: r.id === me?.id })), countries: seen.map((r) => r.country), me };
  }

  return {
    who, progress: sql ? progress : null,
    record: (match, mode, list) => sql(`insert into results (match_id, player_id, mode, won) select $1, u.id, $2, u.won from unnest($3::int[], $4::boolean[]) as u(id, won) join players p on p.id = u.id on conflict do nothing`, [match, mode, list.map((r) => r.pid), list.map((r) => r.won)]),
    async handle(req, res) {
      const url = new URL(req.url, 'http://x'), what = url.pathname.slice(5), online = !!process.env.RAILWAY_ENVIRONMENT, out = (status, o) => res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(o));
      const ip = (online && req.headers['x-real-ip']) || req.socket.remoteAddress, secure = online || req.headers['x-forwarded-proto'] === 'https';
      try {
        if (!sql) { out(what === 'me' ? 200 : 503, what === 'me' ? { off: true, me: null } : { error: 'Accounts are not available right now.' }); return; }
        if (req.method === 'GET' && what === 'me') { out(200, { me: await who(req) }); return; }
        if (req.method === 'GET' && what === 'board') { limit('board ' + ip, 240, 1); out(200, await board(url.searchParams, await who(req))); return; }
        if (req.method === 'GET' && what === 'story') { out(200, await progress.get(await who(req))); return; }
        if (req.method === 'GET' && what === 'friends') { out(200, await friends.list(await who(req))); return; }
        if (req.method !== 'POST' || !Object.hasOwn(POST, what)) { out(404, { error: 'Not found' }); return; }
        if (!sameSite(req) || !/^application\/json/.test(req.headers['content-type'] || '')) { out(403, { error: 'Not allowed' }); return; }
        let text = ''; for await (const c of req) { text += c; if (text.length > 4000) throw new Oops('Too long.', 413); }
        let body; try { body = JSON.parse(text); } catch { throw new Oops('Bad request.'); } if (!body || typeof body !== 'object') throw new Oops('Bad request.');
        out(200, await POST[what](body, { ip, req, res, secure, me: await who(req) }));
      } catch (e) { if (!(e instanceof Oops)) console.error('api', what, e.message); if (!res.headersSent) out(e.status || 500, { error: e instanceof Oops ? e.message : 'Something went wrong. Try again.' }); }
    },
  };
}
// Browsers say which site a request comes from; other sites may not act as our players.
export const sameSite = (req) => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch { return false; } };

// Decides who gets a result from one online match: signed-in players who were there for at least half of it, if there are two or more.
export class Ledger {
  constructor() { this.all = new Map(); }
  enter(pid, tick) { const e = this.all.get(pid) ?? { ticks: 0, from: null }; if (e.from === null) e.from = tick; this.all.set(pid, e); }
  exit(pid, tick) { const e = this.all.get(pid); if (e && e.from !== null) { e.ticks += tick - e.from; e.from = null; } }
  finish(tick, winners) {
    const list = [...this.all].map(([pid, e]) => ({ pid, stayed: e.from !== null, ticks: e.ticks + (e.from !== null ? tick - e.from : 0) })).filter((e) => e.ticks >= tick / 2);
    return list.length < 2 ? null : list.map((e) => ({ pid: e.pid, won: e.stayed && winners.includes(e.pid) })); // walking out is a loss
  }
}
