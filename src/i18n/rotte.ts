// ═══════════════════════════════════════════════════════════════════════
// Italiano e inglese (17/12/2026, versione speculare). Stesso impianto della Corte
// (corte-site-astro/src/i18n/config.ts): un registro unico che leggono Layout (hreflang, lang,
// og:locale), testata (selettore IT · EN e mega menù), piede, pagine e sitemap.
//
// - Ogni pagina italiana ha la sua gemella inglese sotto /en-gb/, con gli indirizzi tradotti
//   segmento per segmento (SEGMENTI qui sotto). Un segmento che non è in elenco resta uguale
//   (gli indirizzi delle serate passate, per esempio).
// - Le pagine stanno in src/pages/ (italiano); quelle inglesi in src/pages/en-gb/ sono file corti
//   che mostrano la stessa pagina: i testi inglesi stanno accanto agli italiani, nello stesso file.
// - hreflang it-IT, en-GB e x-default. x-default è l'inglese, come alla Corte (deciso il 17/12/2026):
//   chi cerca da un paese che non è l'Italia vede la pagina inglese.
// - Foto e dati sono gli stessi nelle due lingue (public/img/, src/data/).
// ═══════════════════════════════════════════════════════════════════════

export type Lingua = 'it' | 'en';

/** Segmenti degli indirizzi: italiano → inglese */
export const SEGMENTI: Record<string, string> = {
  'menu-alla-carta': 'menu',
  'cene-a-tema': 'themed-dinners',
  contatti: 'contacts',
  'chi-siamo': 'about-us',
  'il-ristorante': 'the-restaurant',
  'la-storia': 'our-story',
  'le-sale': 'our-rooms',
  'sala-zodiaco': 'zodiac-room',
  'sala-quattro-stagioni': 'four-seasons-room',
  'sala-torce': 'torch-room',
  'sala-ovale': 'oval-room',
  'i-terrazzini': 'the-terraces',
  'il-portico': 'the-portico',
  'sala-conferenze': 'conference-room',
  'sala-fumatori': 'smoking-room',
  'la-cucina': 'the-kitchen',
  'la-cantina': 'the-wine-cellar',
  'il-parco-e-i-giardini': 'the-park-and-gardens',
  'i-dintorni': 'the-surroundings',
  matrimoni: 'weddings',
  'cibi-e-bevande': 'food-and-drinks',
  'menu-personalizzati': 'tailored-menus',
  'gran-buffet-di-aperitivi': 'aperitif-buffet',
  'torte-nuziali': 'wedding-cakes',
  'buffet-di-dolci': 'dessert-buffet',
  'vini-e-bevande': 'wines-and-drinks',
  'angolo-liquori': 'liqueur-corner',
  allestimento: 'styling',
  'allestimento-sala': 'room-styling',
  'allestimento-giardino': 'garden-styling',
  'tavolo-degli-sposi': 'top-table',
  'centri-tavola-e-fiori': 'centrepieces-and-flowers',
  'tabellone-segnaposti': 'seating-plan',
  confettata: 'sugared-almond-table',
  bomboniere: 'wedding-favours',
  intrattenimento: 'entertainment',
  'musica-e-ballo': 'music-and-dancing',
  'servizio-fotografico': 'photography',
  'animatore-per-bambini': 'childrens-entertainer',
  pernottamento: 'accommodation',
  'suite-nuziale': 'bridal-suite',
  'alloggio-ospiti': 'guest-accommodation',
  eventi: 'events',
  battesimi: 'christenings',
  comunioni: 'first-communions',
  cresime: 'confirmations',
  anniversari: 'anniversaries',
  lauree: 'graduations',
  compleanni: 'birthdays',
  'meeting-e-cene-aziendali': 'meetings-and-corporate-dinners',
  'san-valentino': 'valentines-day',
  'festa-della-donna': 'womens-day',
  pasqua: 'easter',
  'festa-della-mamma': 'mothers-day',
  natale: 'christmas',
  'santo-stefano': 'st-stephens-day',
  capodanno: 'new-years-eve',
  'termini-condizioni': 'terms-and-conditions',
  grazie: 'thank-you',
  contatto: 'message',
  'preventivo-matrimonio': 'wedding-enquiry',
  'preventivo-comunione': 'enquiry-first-communion',
  'preventivo-cresima': 'enquiry-confirmation',
  'preventivo-battesimo': 'enquiry-christening',
  'preventivo-anniversario': 'enquiry-anniversary',
  'preventivo-laurea': 'enquiry-graduation',
  'preventivo-compleanno': 'enquiry-birthday',
  'preventivo-aziendale': 'enquiry-corporate',
  'preventivo-evento': 'enquiry-event',
  'iscrizione-cene-a-tema': 'previews-signup',
  'iscrizione-confermata': 'previews-confirmed',
  'prenotazione-cena-a-tema': 'themed-dinner-booking',
  'cesti-natalizi': 'christmas-hampers',
};
const INVERSI: Record<string, string> = Object.fromEntries(Object.entries(SEGMENTI).map(([a, b]) => [b, a]));

const segmentoEn = (s: string) => SEGMENTI[s] ?? s;
const segmentoIt = (s: string) => INVERSI[s] ?? s;

export const HTML_LANG: Record<Lingua, string> = { it: 'it-IT', en: 'en-GB' };
export const OG_LOCALE: Record<Lingua, string> = { it: 'it_IT', en: 'en_GB' };

export const linguaDi = (path: string): Lingua => (path === '/en-gb' || path.startsWith('/en-gb/') ? 'en' : 'it');

const senzaCoda = (path: string) => path.split(/[?#]/)[0];
const parti = (path: string) => senzaCoda(path).split('/').filter(Boolean);
const coda = (path: string) => path.slice(senzaCoda(path).length);

/** Indirizzo italiano → inglese (link esterni, ancore e telefoni restano come sono) */
export function percorsoEn(path: string): string {
  if (!path.startsWith('/') || linguaDi(path) === 'en') return path;
  const p = parti(path).map(segmentoEn);
  return '/en-gb/' + p.map((s) => s + '/').join('') + coda(path);
}

/** Indirizzo inglese → italiano */
export function percorsoIt(path: string): string {
  if (linguaDi(path) !== 'en') return path;
  const p = parti(path).slice(1).map(segmentoIt);
  return '/' + p.map((s) => s + '/').join('') + coda(path);
}

/** Un link interno nella lingua della pagina */
export const nellaLingua = (lingua: Lingua) => (href: string) => (lingua === 'en' ? percorsoEn(href) : href);

/** La stessa pagina nell'altra lingua */
export const controparte = (path: string) => (linguaDi(path) === 'en' ? percorsoIt(path) : percorsoEn(path));

/** Tutto quello che serve a una pagina o a un componente per parlare la sua lingua */
/** Contesto della pagina: Astro (o un URL). Le pagine /en-gb/ fanno il rewrite sulla pagina italiana
 *  (src/pages/en-gb/): l'indirizzo vero, quello inglese, è Astro.originPathname. */
type Contesto = URL | { url: URL; originPathname?: string };
/** Il percorso visitato, prima del rewrite */
export const percorsoDi = (a: Contesto): string => (a instanceof URL ? a.pathname : (a.originPathname || a.url.pathname));

export function lingua(a: Contesto) {
  const l = linguaDi(percorsoDi(a));
  return {
    lingua: l,
    en: l === 'en',
    /** testo nella lingua della pagina: t('Prenota', 'Book') */
    t: <T,>(it: T, en: T): T => (l === 'en' ? en : it),
    /** link interno nella lingua della pagina */
    l: nellaLingua(l),
  };
}

/** Alternate hreflang per il <head> e per la sitemap XML */
export function alternates(path: string, base: URL | string) {
  const it = percorsoIt(path);
  const en = percorsoEn(it);
  return [
    { hreflang: HTML_LANG.it, href: new URL(it, base).href },
    { hreflang: HTML_LANG.en, href: new URL(en, base).href },
    { hreflang: 'x-default', href: new URL(en, base).href },
  ];
}
