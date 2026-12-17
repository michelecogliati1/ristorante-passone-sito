// ═══════════════════════════════════════════════════════════════════════
// Elenco unico delle pagine da indicizzare (17/12/2026). Lo leggono la sitemap XML
// (src/pages/sitemap.xml.ts) e il controllo dopo la build (scripts/check-sitemap.mjs, tramite
// src/pages/sitemap-pagine.json.ts). Si aggiorna da solo:
// - pagine italiane costruite: COSTRUITE in src/data/navigazione.ts (la stessa lista che toglie
//   la pagina «in costruzione»: una pagina nuova va lì comunque);
// - feste dell'anno con il menù pubblicato: src/data/feste.ts;
// - pagine inglesi: una per ogni pagina italiana, indirizzo da src/i18n/rotte.ts (percorsoEn), con
//   le coppie hreflang e x-default sull'inglese;
// - serate passate delle cene a tema: dal foglio (solo nella sitemap XML, a ogni richiesta).
// Se una pagina indicizzabile resta fuori, il controllo dopo la build lo dice e la build si ferma.
// ═══════════════════════════════════════════════════════════════════════
import { COSTRUITE } from '../data/navigazione';
import { FESTE_DATI } from '../data/feste';
import { alternates, percorsoEn } from '../i18n/rotte';
import { urlIubenda } from '../data/iubenda';

export interface VoceSitemap { href: string; lastmod?: string; alternates: { hreflang: string; href: string }[] }

export function pagineFisse(): string[] {
  const feste = FESTE_DATI.filter((f) => f.menu?.length).map((f) => `/${f.slug}/`);
  // pagine legali: indicizzabili solo quando c'è il documento iubenda (src/data/iubenda.ts)
  const legali = ([['privacy', '/privacy-policy/'], ['cookie', '/cookie-policy/'], ['termini', '/termini-condizioni/']] as const)
    .filter(([tipo]) => urlIubenda(tipo)).map(([, href]) => href);
  const it = ['/', ...COSTRUITE, ...feste, ...legali, '/sitemap/'];
  return [...new Set([...it, ...it.map(percorsoEn)])];
}

export function vociSitemap(base: URL, extra: { href: string; hrefEn?: string; lastmod?: string }[] = []): VoceSitemap[] {
  const fisse = pagineFisse().map((href) => ({ href, alternates: alternates(href, base) }));
  const tutte = extra.flatMap(({ hrefEn, ...v }) => {
    const coppia = { it: v.href, en: hrefEn ?? percorsoEn(v.href) };
    return [{ ...v, alternates: alternates(coppia.it, base, coppia) }, { ...v, href: coppia.en, alternates: alternates(coppia.it, base, coppia) }];
  });
  return [...fisse, ...tutte];
}
