// Turns tools/score.js into public/music/*.mp3. Needs ffmpeg, and playwright-core with a Chromium (path in CHROME).
import { chromium } from 'playwright-core'; import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'; import { execFileSync } from 'node:child_process'; import { createServer } from 'node:http';
const here = new URL('.', import.meta.url), out = new URL('../public/music/', here); await mkdir(out, { recursive: true });
const web = createServer(async (q, r) => { if (q.url === '/score.js') { r.writeHead(200, { 'content-type': 'text/javascript' }).end(await readFile(new URL('score.js', here))); } else r.writeHead(200, { 'content-type': 'text/html' }).end('<p>'); }); await new Promise((r) => web.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME }), p = await b.newPage(); await p.goto(`http://127.0.0.1:${web.address().port}`);
for (const [name, laps, ch, loud] of [['lobby', 2, 1, -19], ['battle', 1, 2, -16]]) {
  const raw = await p.evaluate(async ([name, laps]) => { const { render } = await import('/score.js'), [l, r] = await render(name, laps), f = new Float32Array(l.length * 2); for (let i = 0; i < l.length; i++) { f[i * 2] = l[i]; f[i * 2 + 1] = r[i]; } const u = new Uint8Array(f.buffer); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768)); return btoa(s); }, [name, laps]);
  const tmp = new URL(name + '.f32', out).pathname, inp = ['-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', tmp]; await writeFile(tmp, Buffer.from(raw, 'base64'));
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner ${inp.map((x) => `'${x}'`).join(' ')} -af ebur128 -f null - 2>&1`]).toString(), now = +/I:\s+(-[\d.]+) LUFS\s+Threshold/.exec(log)[1]; // one steady gain, so the loop stays level
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inp, '-af', `volume=${loud - now}dB,alimiter=limit=0.9:level=false`, '-ac', String(ch), '-b:a', ch > 1 ? '112k' : '72k', new URL(name + '.mp3', out).pathname]); await rm(tmp); console.log(name, now, 'LUFS ->', loud);
}
await b.close(); web.close();
