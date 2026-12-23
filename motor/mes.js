// Uso: node motor/mes.js lotes/AAAA-MM  → lee lote.json y guarda AAAA-MM-DD.jpg (1080x1350) de cada frase. Revisa reglas básicas antes de pintar.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const dir = process.argv[2], L = JSON.parse(fs.readFileSync(path.join(dir, 'lote.json'))), U = JSON.parse(fs.readFileSync(path.join(__dirname, '../usadas.json')));
  const pl = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim(), usadas = new Set(U.map(pl)), vistas = new Set(); let mal = 0;
  const av = (it, m) => { mal++; console.log('✗', it.fecha, m, '→', it.t.replace(/\n/g, ' ')); };
  for (const it of L) {
    const t = pl(it.t); if (!process.argv.includes('--de-nuevo') && usadas.has(t)) av(it, 'ya usada'); if (vistas.has(t)) av(it, 'repetida'); vistas.add(t);
    if (it.f !== 'lista' && t.split(' ').length > 18) av(it, 'muy larga (' + t.split(' ').length + ')'); if (it.c.split(/\s+/).length > 10) av(it, 'pie largo');
    if (/\bmami\b|\bcaf[eé]\b|matcha|comenta|etiqueta|comparte|gu[aá]rda|dale like|am[eé]n|chancla|saz[oó]n|\bjef[ea]/i.test(it.t + ' ' + it.c + ' ' + (it.items || []).join(' '))) av(it, 'palabra prohibida');
  }
  if (mal) process.exit(1);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } }); await p.goto('file://' + path.join(__dirname, 'mes.html'));
  for (const [i, it] of L.entries()) { const s = await p.evaluate(([it, i]) => pintar(it, i), [it, i]); await p.screenshot({ path: path.join(dir, it.fecha + '.jpg'), type: 'jpeg', quality: 92 }); if (s < 56) console.log('letra pequeña', it.fecha, s); }
  await b.close(); console.log(L.length + ' imágenes');
})().catch(e => { console.error(e.message); process.exit(1); });
