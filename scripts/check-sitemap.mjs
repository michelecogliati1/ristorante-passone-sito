// Controllo dopo la build (17/12/2026): ogni pagina statica indicizzabile (data-indice="si"
// sull'<html>, vedi Layout.astro) deve stare nell'elenco della sitemap (src/lib/sitemap.ts), e ogni
// pagina dell'elenco costruita come file statico deve essere indicizzabile. Le pagine server
// (menù, cene a tema, mappa del sito, menù inglese) non hanno file: per loro il controllo è il
// registro stesso. Se qualcosa non torna la build si ferma con l'elenco delle differenze.
import fs from 'node:fs';
import path from 'node:path';

const STATICO = fs.existsSync('.vercel/output/static') ? '.vercel/output/static' : 'dist/client';
const elencoFile = path.join(STATICO, 'sitemap-pagine.json');
if (!fs.existsSync(elencoFile)) { console.error('check-sitemap: manca sitemap-pagine.json nella build'); process.exit(1); }
const elenco = new Set(JSON.parse(fs.readFileSync(elencoFile, 'utf8')));
fs.rmSync(elencoFile); // serve solo al controllo, non va online

const pagine = new Map();
(function giro(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) giro(p);
    else if (e.name === 'index.html') {
      const href = '/' + path.relative(STATICO, path.dirname(p)).split(path.sep).filter(Boolean).join('/') + '/';
      const html = fs.readFileSync(p, 'utf8').slice(0, 600);
      pagine.set(href.replace(/^\/\/$/, '/'), /data-indice="si"/.test(html));
    }
  }
})(STATICO);

const mancanti = [...pagine].filter(([h, si]) => si && !elenco.has(h)).map(([h]) => h);
const chiuse = [...pagine].filter(([h, si]) => !si && elenco.has(h)).map(([h]) => h);
if (mancanti.length || chiuse.length) {
  if (mancanti.length) console.error('check-sitemap: pagine indicizzabili fuori dalla sitemap:\n  ' + mancanti.join('\n  '));
  if (chiuse.length) console.error('check-sitemap: pagine in sitemap ma in noindex:\n  ' + chiuse.join('\n  '));
  process.exit(1);
}
console.log(`check-sitemap: ok, ${elenco.size} pagine in sitemap, ${pagine.size} pagine statiche controllate`);
