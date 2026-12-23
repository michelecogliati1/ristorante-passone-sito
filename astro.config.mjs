// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import { createHash } from 'node:crypto';

// Con questa chiave il portale fa rifare subito una pagina dopo un salvataggio (là: src/lib/tavoli/aggiorna-sito.ts)
const segreto = process.env.PORTALE_SEGRETO || '';
const bypassToken = segreto.length >= 32 ? createHash('sha256').update(`cache:${segreto}`).digest('hex') : undefined;

// Sito del Ristorante Passone, redesign v2 (Figma Rt9mSsqSXgmxnGxtgj8SKB).
//
// Stesso impianto della Corte (C:\dev\CORTE\corte-site-astro): output
// statico, le sole rotte server in src/pages/api/ (D-041 della Corte: con
// l'adapter Vercel la cartella /api alla root non diventa una function).
//
// Le pagine server fuori da /api/ usano l'ISR (sotto).
//
// `site` e' l'indirizzo di staging su Vercel. Il dominio ristorantepassone.it
// resta sul sito attuale finche' non si cambiano i DNS (piano di produzione §8).
export default defineConfig({
  site: 'https://ristorante-passone-sito.vercel.app',
  output: 'static',
  // ISR (18/12/2026): le pagine lette dal foglio Google (cene a tema e serate, menù, comunioni, cresime,
  // meeting, mappa del sito, sitemap.xml, IT ed EN) si generano una volta e Vercel le salva per tutte le
  // regioni. Prima la cache della CDN era per regione: il riscaldamento dagli Stati Uniti non serviva a
  // Francoforte e la prima visita dall'Italia aspettava Apps Script (2–9 s). Si rigenerano dopo un'ora,
  // come la vecchia s-maxage. Le API restano funzioni normali, mai in cache.
  adapter: vercel({
    // exclude: le API restano fuori dall'ISR. L'adapter le registra senza lo slash finale
    // (^/api/sito$) e con trailingSlash 'always' /api/sito/ andava in 404: le corregge
    // scripts/rotte-api.mjs dopo la build.
    isr: { expiration: 3600, bypassToken, exclude: [/^\/api\//] },
  }),
  trailingSlash: 'always',
});
