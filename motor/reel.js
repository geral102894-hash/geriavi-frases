// Uso: node motor/reel.js <nombre> salida.mp4 [--ver t1,t2,…]  → reel dibujado a mano (1080x1920, 30 fps) con música propia (musica.py).
const { chromium } = require('playwright'), { execFileSync, spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
(async () => { const [n, out] = process.argv.slice(2), v = process.argv.indexOf('--ver'), b = await chromium.launch(), N = 4;
  const ps = await Promise.all(Array.from({ length: N }, async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto('file://' + path.join(__dirname, 'reel.html')); await p.evaluate(() => listo.then(() => 1)); return p; }));
  const s = await ps[0].evaluate(n => REELS[n].s, n);
  if (v > 0) { for (const t of process.argv[v + 1].split(',')) { await ps[0].evaluate(([n, t]) => REELS[n].f(t), [n, +t]); await ps[0].screenshot({ path: `${out}-${t}.jpg`, type: 'jpeg', quality: 85 }); } await b.close(); return; }
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), tot = Math.round(s * 30);
  await Promise.all(ps.map(async (p, k) => { for (let i = k; i < tot; i += N) { await p.evaluate(([n, t]) => REELS[n].f(t), [n, i / 30]); await p.screenshot({ path: `${d}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); } })); await b.close();
  execFileSync('python3', [path.join(__dirname, 'musica.py'), n, String(tot / 30), d + '/m.wav']);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', d + '/%05d.jpg', '-i', d + '/m.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.rmSync(d, { recursive: true }); console.log(out, tot / 30 + ' s'); })().catch(e => { console.error(e.message); process.exit(1); });
