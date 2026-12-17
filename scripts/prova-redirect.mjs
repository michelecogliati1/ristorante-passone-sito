// Prova dei redirect del sito attuale (§13.1): ogni vecchia URL deve rispondere 301 verso la nuova,
// e la nuova (se è di questo sito) deve rispondere 200. Uso: node scripts/prova-redirect.mjs [host]
import { readFileSync } from 'node:fs';
const host = process.argv[2] || 'https://ristorante-passone-sito.vercel.app';
const { redirects } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
let errori = 0;
for (const r of redirects) {
  const a = await fetch(host + r.source, { redirect: 'manual' });
  const dove = a.headers.get('location') || '';
  const atteso = r.destination.startsWith('http') ? r.destination : r.destination;
  const okRedirect = (a.status === 301 || a.status === 308) && dove.replace(host, '') === atteso;
  let finale = '';
  if (okRedirect && !r.destination.startsWith('http')) finale = (await fetch(host + r.destination)).status;
  const ok = okRedirect && (finale === '' || finale === 200);
  if (!ok) errori++;
  console.log(`${ok ? 'ok ' : 'NO '} ${r.source} → ${a.status} ${dove} ${finale}`);
}
console.log(errori ? `${errori} redirect da sistemare` : `Tutti i ${redirects.length} redirect funzionano`);
process.exit(errori ? 1 : 0);
