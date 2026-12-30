// Saved story progress: EXP, perks and gear per fighter; coins, items and cleared quests per player.
import { CLASSES } from './public/sim.js';
import { ITEMS, SLOTS, MAX_EXP, blank, heroOf, levelAt, perksOk } from './public/story.js';

export const TABLES = [
  `create table if not exists story (player_id int primary key references players on delete cascade, coins int not null default 0 check (coins >= 0), cleared jsonb not null default '[]', items jsonb not null default '[]')`,
  `create table if not exists heroes (player_id int not null references players on delete cascade, cls int not null, exp int not null default 0, perks jsonb not null default '[0,0,0,0,0,0]', gear jsonb not null default '[-1,-1,-1,-1]', primary key (player_id, cls))`,
];
export function makeProgress(sql, Oops) {
  const need = (me) => { if (!me) throw new Oops('Sign in to save your progress and use the shop.', 401); return me.id; };
  const cls = (v) => { if (!Number.isInteger(v) || !CLASSES[v]) throw new Oops('No such fighter.'); return v; };
  async function load(id) {
    const s = (await sql('select coins, cleared, items from story where player_id = $1', [id]))[0], out = { ...blank(), ...s };
    for (const h of await sql('select cls, exp, perks, gear from heroes where player_id = $1', [id])) out.heroes[h.cls] = { exp: h.exp, perks: h.perks, gear: h.gear };
    return out;
  }
  return {
    load,
    // Adds up inside the database, so two tabs can never overwrite each other. Returns whether this was the first clear, which pays double.
    async reward(id, c, key, sumOf) {
      let first = false;
      if (key) { await sql('insert into story (player_id) values ($1) on conflict do nothing', [id]); first = !!(await sql(`update story set cleared = cleared || to_jsonb($2::text) where player_id = $1 and not cleared ? $2::text returning player_id`, [id, key])).length; }
      const { exp, coins } = sumOf(first);
      await sql('insert into heroes (player_id, cls, exp) values ($1, $2, least($3::int, $4::int)) on conflict (player_id, cls) do update set exp = least(heroes.exp + $3::int, $4::int)', [id, c, exp, MAX_EXP]);
      await sql('insert into story (player_id, coins) values ($1, $2) on conflict (player_id) do update set coins = story.coins + $2', [id, coins]); return first;
    },
    get: async (me) => ({ me, story: me ? await load(me.id) : null }),
    POST: {
      async buy(b, { me }) {
        const id = need(me), it = ITEMS[b.item]; if (!Number.isInteger(b.item) || !it) throw new Oops('No such item.');
        const ok = await sql('update story set coins = coins - $2::int, items = items || to_jsonb($3::int) where player_id = $1 and coins >= $2::int and not items @> to_jsonb($3::int) returning player_id', [id, it.price, it.id]);
        const story = await load(id); if (!ok.length) throw new Oops(story.items.includes(it.id) ? 'You already own that.' : `You need ${(it.price - story.coins).toLocaleString('en')} more coins.`); return { story };
      },
      async equip(b, { me }) { // an item, or -1 to take it off
        const id = need(me), c = cls(b.cls), prof = await load(id), h = heroOf(prof, c); if (!Number.isInteger(b.slot) || !SLOTS[b.slot]) throw new Oops('No such slot.');
        if (b.item !== -1) { const it = ITEMS[b.item]; if (it && it.cls !== c) throw new Oops(`That was made for the ${CLASSES[it.cls].name}.`); if (!it || it.slot !== b.slot || !prof.items.includes(it.id)) throw new Oops('You do not own that.'); if (levelAt(h.exp) < it.lv) throw new Oops(`${CLASSES[c].name} needs level ${it.lv} for that.`); }
        const gear = h.gear.map((g, k) => (k === b.slot ? b.item : g));
        await sql('insert into heroes (player_id, cls, gear) values ($1, $2, $3::jsonb) on conflict (player_id, cls) do update set gear = $3::jsonb', [id, c, JSON.stringify(gear)]); return { story: await load(id) };
      },
      async perks(b, { me }) { // points can be moved around for free
        const id = need(me), c = cls(b.cls), h = heroOf(await load(id), c); if (!perksOk(b.perks, levelAt(h.exp))) throw new Oops('Not enough perk points.');
        await sql('update heroes set perks = $3::jsonb where player_id = $1 and cls = $2', [id, c, JSON.stringify(b.perks)]); return { story: await load(id) };
      },
    },
  };
}
