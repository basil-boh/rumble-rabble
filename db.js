// Where accounts and results live. DATABASE_URL uses a real Postgres; without one, a small Postgres runs inside this
// process and keeps its files in ./data (handy on your own computer). DB=memory forgets everything; DB=off has no accounts.
import { TABLES as STORY } from './progress.js';
import { TABLES as LINKS } from './friends.js';
const TABLES = [
  `create table if not exists players (
    id serial primary key, name text not null, tag int not null, name_key text not null, pass text not null, recovery text not null,
    country text, country_at timestamptz, created timestamptz not null default now(), unique (name_key, tag))`,
  `create table if not exists sessions (token text primary key, player_id int not null references players on delete cascade, created timestamptz not null default now())`,
  `create table if not exists results (match_id text not null, player_id int not null references players on delete cascade, mode text not null, won boolean not null,
    at timestamptz not null default now(), primary key (match_id, player_id))`,
  `create index if not exists results_board on results (mode, at)`,
  `create index if not exists results_player on results (player_id)`,
  `create index if not exists sessions_player on sessions (player_id)`,
  ...STORY, ...LINKS,
];
export async function openDb() {
  let db; const url = process.env.DATABASE_URL, how = process.env.DB;
  if (how === 'off' || (!url && process.env.RAILWAY_ENVIRONMENT)) return null; // online, never fall back to files that vanish on restart
  if (url && how !== 'memory') {
    const { default: pg } = await import('pg'); const pool = new pg.Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 8000 });
    pool.on('error', (e) => console.error('database connection lost:', e.message)); db = pool;
  } else {
    let Lite; try { ({ PGlite: Lite } = await import('@electric-sql/pglite')); } catch { return null; }
    db = how === 'memory' ? new Lite() : new Lite(new URL('./data', import.meta.url).pathname);
  }
  for (const t of TABLES) await db.query(t);
  await db.query(`delete from sessions where created < now() - interval '180 days'`);
  return async (sql, values = []) => (await db.query(sql, values)).rows;
}
