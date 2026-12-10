// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Sito del Ristorante Passone, redesign v2 (Figma Rt9mSsqSXgmxnGxtgj8SKB).
//
// Stesso impianto della Corte (C:\dev\CORTE\corte-site-astro): output
// statico, le sole rotte server in src/pages/api/ (D-041 della Corte: con
// l'adapter Vercel la cartella /api alla root non diventa una function).
//
// `site` e' l'indirizzo di staging su Vercel. Il dominio ristorantepassone.it
// resta sul sito attuale finche' non si cambiano i DNS (piano di produzione §8).
export default defineConfig({
  site: 'https://ristorante-passone-sito.vercel.app',
  output: 'static',
  adapter: vercel({}),
  trailingSlash: 'always',
});
