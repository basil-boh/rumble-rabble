// Bakes the small land pictures behind the far-land quest cards from the real paintings, so they always match.
// Run: PLAYWRIGHT_FROM=/path/to/a/project/x.js node tools/quest-pictures.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM)('playwright'), R = fileURLToPath(new URL('../public/', import.meta.url));
const VIEWS = { sands: ['dunes', 640, 70, 1000], frost: ['floes', 480, 70, 1000], crypt: ['graves', 760, 40, 1000], spore: ['caps', 380, 60, 1040], skies: ['isles', 380, 40, 1050], ember: ['forge', 420, 60, 1050] }; // the land, then left, top and width of the piece to use
const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<canvas id=c width=1800 height=1080></canvas>'); } try { const b = fs.readFileSync(R + path.basename(q.url)); r.setHeader('content-type', 'text/javascript'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://localhost:${sv.address().port}/`);
for (const [n, v] of Object.entries(VIEWS)) {
  const u = await p.evaluate(async ([id, x, y, w]) => {
    const m = await import('/world.js'), g = document.getElementById('c').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1800, 1080);
    const glow = (x, y, r, col, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, col); d.addColorStop(1, col + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
    m.backdrop(g, id, 900, 900, 2.2, glow, false); const c = document.createElement('canvas'); c.width = 800; c.height = 333; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(document.getElementById('c'), x, y, w, w * 150 / 360, 0, 0, 800, 333.4); return c.toDataURL('image/jpeg', 0.84);
  }, v); const d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(`${R}quest-${n}.jpg`, d); console.log(n, Math.round(d.length / 1024), 'KB');
}
process.exit(0);
