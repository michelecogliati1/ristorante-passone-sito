// ═══════════════════════════════════════════════════════════════════════
// Dopo la build (18/12/2026): con l'ISR attivo, l'adapter Vercel scrive le rotte delle API escluse
// dall'ISR come «^/api/sito$», senza lo slash finale. Il sito ha trailingSlash 'always' e chiama
// /api/sito/, /api/prenota/…: senza questa correzione rispondono 404. Qui ogni «^/api/<nome>$»
// diventa «^/api/<nome>/?$», con e senza slash. Si ferma se non trova le rotte (adapter cambiato).
// ═══════════════════════════════════════════════════════════════════════
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const file = new URL('../.vercel/output/config.json', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
const api = readdirSync(new URL('../src/pages/api/', import.meta.url)).filter((f) => /\.(ts|js)$/.test(f)).map((f) => f.replace(/\.(ts|js)$/, ''));

let corrette = 0;
for (const r of config.routes) {
  const m = typeof r.src === 'string' && r.src.match(/^\^\/api\/([a-z0-9-]+)\$$/);
  if (m && r.dest) { r.src = `^/api/${m[1]}/?$`; corrette++; }
}
const trovate = new Set(config.routes.map((r) => r.src).filter((s) => /^\^\/api\//.test(s ?? '')));
const mancanti = api.filter((n) => !trovate.has(`^/api/${n}/?$`));
if (mancanti.length) {
  console.error(`rotte-api: mancano le rotte di ${mancanti.join(', ')}: controllare l'adapter Vercel`);
  process.exit(1);
}
writeFileSync(file, JSON.stringify(config, null, '\t'));
console.log(`rotte-api: ok, ${corrette} rotte API con e senza slash finale`);
