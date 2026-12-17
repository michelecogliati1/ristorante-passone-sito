// ═══════════════════════════════════════════════════════════════════════
// Pagine in inglese e loro corrispondenze con l'italiano (17/12/2026).
// Stesso impianto della Corte (corte-site-astro/src/i18n/config.ts): un registro unico delle rotte
// che leggono Layout (hreflang, lang, og:locale), testata (selettore IT · EN), piede e sitemap.
//
// - Le pagine inglesi stanno sotto /en-gb/, come alla Corte, e hanno hreflang «en-GB».
// - Ogni coppia dichiara it-IT, en-GB e x-default. Alla Corte x-default è l'inglese (ospiti
//   stranieri); qui è l'italiano, perché il pubblico del ristorante è soprattutto locale: chi cerca
//   da una lingua che non abbiamo vede la pagina italiana. Da confermare (piano §17).
// - Foto e dati sono gli stessi dell'italiano (public/img/, src/data/): una foto sostituita cambia
//   in entrambe le lingue.
// - Una pagina italiana senza corrispondente non dichiara hreflang; il selettore porta alla home inglese.
// ═══════════════════════════════════════════════════════════════════════

export type Lingua = 'it' | 'en';
export interface Rotta { id: string; it: string; en: string }

export const ROTTE: Rotta[] = [
  { id: 'home', it: '/', en: '/en-gb/' },
  { id: 'menu', it: '/menu-alla-carta/', en: '/en-gb/menu/' },
  { id: 'matrimoni', it: '/matrimoni/', en: '/en-gb/weddings/' },
  { id: 'eventi', it: '/eventi/', en: '/en-gb/events/' },
  { id: 'chi-siamo', it: '/chi-siamo/', en: '/en-gb/about-us/' },
  { id: 'contatti', it: '/contatti/', en: '/en-gb/contacts/' },
];

export const HTML_LANG: Record<Lingua, string> = { it: 'it-IT', en: 'en-GB' };
export const OG_LOCALE: Record<Lingua, string> = { it: 'it_IT', en: 'en_GB' };

export const linguaDi = (path: string): Lingua => (path === '/en-gb' || path.startsWith('/en-gb/') ? 'en' : 'it');

export const rottaDi = (path: string) => ROTTE.find((r) => r.it === path || r.en === path);

/** La stessa pagina nell'altra lingua; senza corrispondente, la home dell'altra lingua */
export function controparte(path: string): string {
  const r = rottaDi(path);
  const altra: Lingua = linguaDi(path) === 'it' ? 'en' : 'it';
  return r ? r[altra] : altra === 'en' ? '/en-gb/' : '/';
}

/** Alternate hreflang per il <head> e per la sitemap XML: vuoto se la pagina non ha la coppia */
export function alternates(path: string, base: URL | string) {
  const r = rottaDi(path);
  if (!r) return [];
  return [
    { hreflang: HTML_LANG.it, href: new URL(r.it, base).href },
    { hreflang: HTML_LANG.en, href: new URL(r.en, base).href },
    { hreflang: 'x-default', href: new URL(r.it, base).href },
  ];
}

/** Pagine inglesi pubblicate: entrano nella sitemap e nella mappa del sito */
export const PAGINE_EN = ROTTE.map((r) => r.en);
