// Opens the studio page: the game's files from a local server, plus the trailer's own.
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
export const DIR = dirname(fileURLToPath(import.meta.url)), URL0 = process.env.GAME ?? 'http://localhost:3073/';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright-core');
export async function studio() {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell' });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: +(process.env.SHARP ?? 1.5) }); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 600))); p.on('console', (m) => m.type() === 'error' && console.log('LOG', m.text().slice(0, 300)));
  await p.route('**/studio', (r) => r.fulfill({ contentType: 'text/html', body: readFileSync(join(DIR, 'studio.html')) })); const extra = `
export const idle = () => jobs.size === 0 && !busy; export const ready = async () => { while (!idle()) await new Promise((r) => setTimeout(r, 15)); };
export async function warmUp(cls, gear, px, names) { for (const n of names) { picture(cls, gear, n, px, 0); if (jobs.size > 40) await ready(); } await ready(); }`;
  await p.route('**/heromoves.js', async (r) => { const t = await (await r.fetch()).text(); r.fulfill({ contentType: 'text/javascript', body: t.replace('phone ? 16e6 : 40e6', '420e6').replace('phone ? 1 : 1.42', '4').replace("let pic = picture(cls, gear, name", "globalThis.WANT?.set(cls + '/' + gear + '/' + (p.who !== undefined) + '/' + Math.round(Math.log2(px) * 2), [cls, gear, px, p.who !== undefined]); let pic = picture(cls, gear, name") + extra }); });
  for (const f of ['kit.js', 'reels.js', 'morrakh.js', 'music2.js', 'mix.js', 'score.js']) await p.route('**/' + f, (r) => r.fulfill({ contentType: 'text/javascript', body: readFileSync(f === 'score.js' ? join(DIR, '../../tools/score.js') : join(DIR, f)) }));
  await p.goto(URL0 + 'studio'); return { b, p };
}
