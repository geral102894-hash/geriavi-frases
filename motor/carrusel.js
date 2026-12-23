// Uso: node motor/carrusel.js carruseles.json carpeta/  → {"tema":[láminas]} con los mismos formatos de mes.html (+ "pedido"). Guarda car-<tema>-<n>.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const [a, d] = process.argv.slice(2), C = JSON.parse(fs.readFileSync(a)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } }); await p.goto('file://' + path.join(__dirname, 'mes.html'));
  for (const [n, L] of Object.entries(C)) for (const [i, it] of L.entries()) { await p.evaluate(([it, i]) => pintar(it, i), [{ ...it, pg: it.f === 'cielo' ? '' : `${i + 1}/${L.length}` }, i + 3]); await p.screenshot({ path: path.join(d, `car-${n}-${i + 1}.jpg`), type: 'jpeg', quality: 94 }); }
  await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
