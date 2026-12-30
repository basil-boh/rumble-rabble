// Friends: requests, blocking, who is online, and inviting them to a lobby.
export const TABLES = [
  `create table if not exists links (a int not null references players on delete cascade, b int not null references players on delete cascade, kind text not null, at timestamptz not null default now(), primary key (a, b))`, // a's side: 'ask', 'friend' or 'block'. Friends have a row each way.
  `create index if not exists links_b on links (b, kind)`,
];
const MOST = 200;
export function makeFriends(sql, Oops, { limit, shape, handleOf, where }) {
  const seen = new Map(), invites = new Map(); // player id -> last time their browser checked in, and invitations waiting for them
  setInterval(() => { const now = Date.now(); for (const [k, t] of seen) if (now - t > 60000) seen.delete(k); for (const [k, l] of invites) { const left = l.filter((i) => now - i.at < 60000); if (left.length) invites.set(k, left); else invites.delete(k); } }, 30000).unref();
  const need = (me) => { if (!me) throw new Oops('Sign in first.', 401); return me.id; };
  const kind = async (a, b) => (await sql('select kind from links where a = $1 and b = $2', [a, b]))[0]?.kind;
  async function find(text, me) {
    const [name, tag] = handleOf(text), p = (await sql('select id, name, tag, country from players where name_key = $1 and tag = $2', [name, tag]))[0];
    if (!p) throw new Oops('No player with that name and number.', 404); if (p.id === me) throw new Oops('That is you.'); return p;
  }
  async function list(me) {
    const id = need(me); seen.set(id, Date.now()); const now = Date.now(), out = { me, friends: [], asks: [], sent: [], blocked: [] };
    const rows = await sql(`select l.kind, l.a = $1 as mine, p.id, p.name, p.tag, p.country from links l join players p on p.id = case when l.a = $1 then l.b else l.a end where l.a = $1 or (l.b = $1 and l.kind = 'ask' and not exists (select 1 from links x where x.a = $1 and x.b = l.a and x.kind = 'block')) order by p.name_key, p.tag`, [id]);
    for (const r of rows) {
      const p = { ...shape(r), id: undefined };
      if (r.kind === 'friend') { const at = where(r.id); out.friends.push({ ...p, online: !!at || now - (seen.get(r.id) ?? 0) < 25000, doing: at?.doing, code: at?.code }); }
      else if (r.kind === 'block') out.blocked.push(p); else (r.mine ? out.sent : out.asks).push(p);
    }
    out.friends.sort((a, b) => b.online - a.online); out.invites = (invites.get(id) ?? []).filter((i) => now - i.at < 60000).map(({ from, code, n }) => ({ from, code, n })); return out;
  }
  const befriend = (a, b) => sql(`insert into links (a, b, kind) values ($1, $2, 'friend'), ($2, $1, 'friend') on conflict (a, b) do update set kind = 'friend', at = now()`, [a, b]);
  const POST = {
    async friend(b, { me }) { // ask someone, or say yes to someone who asked
      const id = need(me); limit('ask ' + id, 40, 60); const p = await find(b.who, id), mine = await kind(id, p.id), theirs = await kind(p.id, id);
      if (mine === 'friend') throw new Oops('You are already friends.'); if (mine === 'block') throw new Oops('Unblock them first.');
      if ((await sql(`select count(*)::int as n from links where a = $1 and kind <> 'block'`, [id]))[0].n >= MOST) throw new Oops('Your friends list is full.');
      if (theirs === 'ask') await befriend(id, p.id);
      else await sql(`insert into links (a, b, kind) values ($1, $2, 'ask') on conflict do nothing`, [id, p.id]); // if they blocked you it simply never shows up for them
      return { ...(await list(me)), said: theirs === 'ask' ? `You and ${p.name} are now friends.` : `Request sent to ${p.name}.` };
    },
    async unfriend(b, { me }) { // also declines or takes back a request
      const id = need(me), p = await find(b.who, id); await sql(`delete from links where kind <> 'block' and ((a = $1 and b = $2) or (a = $2 and b = $1))`, [id, p.id]); return list(me);
    },
    async block(b, { me }) {
      const id = need(me), p = await find(b.who, id); await sql(`delete from links where kind <> 'block' and a = $2 and b = $1`, [id, p.id]);
      await sql(`insert into links (a, b, kind) values ($1, $2, 'block') on conflict (a, b) do update set kind = 'block'`, [id, p.id]); invites.set(id, (invites.get(id) ?? []).filter((i) => i.pid !== p.id)); return list(me);
    },
    async unblock(b, { me }) { const id = need(me), p = await find(b.who, id); await sql(`delete from links where a = $1 and b = $2 and kind = 'block'`, [id, p.id]); return list(me); },
    async invite(b, { me }) {
      const id = need(me); limit('inv ' + id, 30, 5); const p = await find(b.who, id), at = where(id); if (!at?.code) throw new Oops('Make a lobby first, then invite them.'); if ((await kind(id, p.id)) !== 'friend') throw new Oops('You can only invite friends.');
      invites.set(p.id, [...(invites.get(p.id) ?? []).filter((i) => i.pid !== id), { pid: id, from: me.name, code: at.code, at: Date.now(), n: Date.now() }]); return { said: `Invited ${p.name}.` };
    },
    async noinvite(b, { me }) { const id = need(me); invites.set(id, (invites.get(id) ?? []).filter((i) => i.n !== b.n)); return {}; },
  };
  return { list, POST };
}
