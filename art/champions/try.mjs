// A quick look at champions being painted. node try.mjs <slug> [outFile.jpg]   (needs the game on port 3073)
import { studio } from '../trailer/lib.mjs'; import { readFileSync, writeFileSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), slug = process.argv[2], out = process.argv[3] ?? join(here, 'try', slug + '.jpg'), { b, p } = await studio();
const res = await p.evaluate(async (slug) => {
  const [K, N, C] = await Promise.all(['mobkit', 'mobs', 'hero-' + slug].map((f) => import('/' + f + '.js'))), { size: [W, H], air, draw } = C.hero, o = document.getElementById('o'), g = o.getContext('2d'); o.width = 2200; o.height = 1500;
  const d = g.createLinearGradient(0, 0, 0, 1500); d.addColorStop(0, '#8a96a0'); d.addColorStop(1, '#6d6a62'); g.fillStyle = d; g.fillRect(0, 0, 2200, 1500);
  const rest = () => Object.assign(K.pose, { near: 0, far: 0, nl: 0, fl: 0, hit: 0 }), put = (x, y, s, t = 1) => { const c = K.paint(W, H, s, air, () => draw(t)); g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x, y, 80 * s, 13 * s, 0, 0, 7); g.fill(); g.drawImage(c, x - c.width / 2, y - c.height + 30 * s); return c; };
  rest(); const s = Math.min(2.7, 940 / H), t0 = performance.now(); put(480, 980, s); const ms = performance.now() - t0;
  const z = 5, c = K.paint(W, H, z, air, () => draw(1)); g.save(); g.beginPath(); g.rect(1000, 20, 1180, 960); g.clip(); g.fillStyle = '#7d8890'; g.fillRect(1000, 20, 1180, 960); g.drawImage(c, 1550 - c.width / 2 - (slug === 'bear' ? 550 : 0), 980 - c.height + (30 + (slug === 'bear' ? 85 : 185)) * z); g.restore(); // the head and chest, close up
  N.mob(g, 'goblin', 130, 1450, 1.5, 1); put(400, 1450, 1.0); // beside a goblin, for size and style
  [['near', 2], ['near', 6]].forEach(([, v], i) => { const f = v / 8 * 6.283; Object.assign(K.pose, { near: -0.15 - 0.38 * Math.sin(f), far: 0.15 + 0.38 * Math.sin(f), nl: Math.max(0, Math.cos(f)) * 11, fl: Math.max(0, -Math.cos(f)) * 11 }); put(780 + i * 370, 1450, 1.0); }); rest();
  [-1, 1].forEach((h, i) => { K.pose.hit = h; put(1540 + i * 420, 1450, 1.0); }); rest();
  return { img: o.toDataURL('image/jpeg', 0.92).split(',')[1], ms }; }, slug);
writeFileSync(out, Buffer.from(res.img, 'base64')); console.log(out, 'paints in', res.ms.toFixed(0), 'ms'); await b.close();
