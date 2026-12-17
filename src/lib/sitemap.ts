// ═══════════════════════════════════════════════════════════════════════
// Elenco unico delle pagine da indicizzare (17/12/2026). Lo leggono la sitemap XML
// (src/pages/sitemap.xml.ts) e il controllo dopo la build (scripts/check-sitemap.mjs, tramite
// src/pages/sitemap-pagine.json.ts). Si aggiorna da solo:
// - pagine italiane costruite: COSTRUITE in src/data/navigazione.ts (la stessa lista che toglie
//   la pagina «in costruzione»: una pagina nuova va lì comunque);
// - feste dell'anno con il menù pubblicato: src/data/feste.ts;
// - pagine inglesi: registro src/i18n/rotte.ts, con le coppie hreflang;
// - serate passate delle cene a tema: dal foglio (solo nella sitemap XML, a ogni richiesta).
// Se una pagina indicizzabile resta fuori, il controllo dopo la build lo dice e la build si ferma.
// ═══════════════════════════════════════════════════════════════════════
import { COSTRUITE } from '../data/navigazione';
import { FESTE_DATI } from '../data/feste';
import { PAGINE_EN, alternates } from '../i18n/rotte';

export interface VoceSitemap { href: string; lastmod?: string; alternates: { hreflang: string; href: string }[] }

export function pagineFisse(): string[] {
  const feste = FESTE_DATI.filter((f) => f.menu?.length).map((f) => `/${f.slug}/`);
  return [...new Set(['/', ...COSTRUITE, ...feste, '/sitemap/', ...PAGINE_EN])];
}

export function vociSitemap(base: URL, extra: { href: string; lastmod?: string }[] = []): VoceSitemap[] {
  return [...pagineFisse().map((href) => ({ href })), ...extra].map((v) => ({ ...v, alternates: alternates(v.href, base) }));
}
