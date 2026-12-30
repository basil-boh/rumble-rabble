// Finds the most exciting moment for every fight and saves them in picks.json.
import { studio, DIR } from './lib.mjs'; import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const only = process.argv.slice(2), file = DIR + '/picks.json', all = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
const s0 = await studio(); const names = (await s0.p.evaluate(async () => (await import('/film.js')).FIGHTS.map((f) => f.name))).filter((n) => !only.length || only.includes(n)); await s0.b.close();
await Promise.all([0, 1, 2, 3].map(async (w) => { const { b, p } = await studio(); while (names.length) { const n = names.shift(), t = Date.now(); const r = await p.evaluate(async (n) => { const F = await import('/film.js'), c = F.FIGHTS.find((f) => f.name === n); return F.scout(c, c.mode === 'boss' ? 14 : 40, c.name === 'king' ? [0, 6] : c.quest ? [0, 0.8, 1.6] : c.mode === 'boss' ? [0, 4, 8, 12] : [0, 5]); }, n); all[n] = r[0] && { seed: r[0].seed, skip: r[0].skip }; console.log(n, ((Date.now() - t) / 1000).toFixed(1) + 's', r.map((q) => `${q.seed}/${q.skip}:${q.v.toFixed(0)}`).join(' ')); } await b.close(); }));
writeFileSync(file, JSON.stringify(all, null, 1));
