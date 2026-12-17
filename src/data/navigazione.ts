// Alberatura del sito, dalla «Mappa del sito» del Figma v2 (251:36703).
// È la fonte unica: testata, mega menù, menù mobile, piede, mappa del sito e
// pagine «in costruzione» leggono tutti da qui, così gli URL restano allineati.

import { percorsoEn, type Lingua } from '../i18n/rotte';

export interface Voce { etichetta: string; href: string; esterno?: boolean }
export interface Gruppo { titolo: string; href?: string; voci: Voce[] }

// Modulo di prenotazione delle cene a tema: si raggiunge SOLO dalla pagina Cene a tema, con «Prenota online»
export const PRENOTAZIONI_URL = 'https://prenotazioni.ristorantepassone.it/';

/** «Prenota» porta alla pagina Contatti (annotazione della testata nel Figma). */
export const PRENOTA_HREF = '/contatti/';

// ─── Matrimoni (mega menù a quattro colonne) ───
export const MATRIMONI: Gruppo[] = [
  {
    titolo: 'Cibi e bevande', href: '/matrimoni/cibi-e-bevande/',
    voci: [
      { etichetta: 'Menù personalizzati', href: '/matrimoni/menu-personalizzati/' },
      { etichetta: 'Gran buffet di aperitivi', href: '/matrimoni/gran-buffet-di-aperitivi/' },
      { etichetta: 'Torte nuziali', href: '/matrimoni/torte-nuziali/' },
      { etichetta: 'Buffet di dolci', href: '/matrimoni/buffet-di-dolci/' },
      { etichetta: 'Vini e bevande', href: '/matrimoni/vini-e-bevande/' },
      { etichetta: 'Angolo liquori', href: '/matrimoni/angolo-liquori/' },
    ],
  },
  {
    titolo: 'Allestimento', href: '/matrimoni/allestimento/',
    voci: [
      { etichetta: 'Allestimento sala', href: '/matrimoni/allestimento-sala/' },
      { etichetta: 'Allestimento giardino', href: '/matrimoni/allestimento-giardino/' },
      { etichetta: 'Tavolo degli sposi', href: '/matrimoni/tavolo-degli-sposi/' },
      { etichetta: 'Centri tavola e fiori', href: '/matrimoni/centri-tavola-e-fiori/' },
      { etichetta: 'Tabellone segnaposti', href: '/matrimoni/tabellone-segnaposti/' },
      { etichetta: 'Confettata', href: '/matrimoni/confettata/' },
      { etichetta: 'Bomboniere', href: '/matrimoni/bomboniere/' },
      { etichetta: 'Wedding planner', href: '/matrimoni/wedding-planner/' },
    ],
  },
  {
    titolo: 'Intrattenimento', href: '/matrimoni/intrattenimento/',
    voci: [
      { etichetta: 'Musica e ballo', href: '/matrimoni/musica-e-ballo/' },
      { etichetta: 'Servizio fotografico', href: '/matrimoni/servizio-fotografico/' },
      { etichetta: 'Animatore per bambini', href: '/matrimoni/animatore-per-bambini/' },
    ],
  },
  {
    titolo: 'Pernottamento', href: '/matrimoni/pernottamento/',
    voci: [
      { etichetta: 'Suite nuziale', href: '/matrimoni/suite-nuziale/' },
      { etichetta: 'Alloggio ospiti', href: '/matrimoni/alloggio-ospiti/' },
    ],
  },
];

// ─── Eventi (mega menù a tre colonne; le categorie non hanno pagina) ───
export const EVENTI: Gruppo[] = [
  {
    titolo: 'Cerimonie',
    voci: [
      { etichetta: 'Battesimi', href: '/eventi/battesimi/' },
      { etichetta: 'Comunioni', href: '/eventi/comunioni/' },
      { etichetta: 'Cresime', href: '/eventi/cresime/' },
    ],
  },
  {
    titolo: 'Ricorrenze',
    voci: [
      { etichetta: 'Anniversari', href: '/eventi/anniversari/' },
      { etichetta: 'Lauree', href: '/eventi/lauree/' },
      { etichetta: 'Compleanni', href: '/eventi/compleanni/' },
    ],
  },
  {
    titolo: 'Aziende',
    voci: [{ etichetta: 'Meeting e cene aziendali', href: '/eventi/meeting-e-cene-aziendali/' }],
  },
];

// ─── Chi siamo (solo piede e mappa del sito) ───
export const CHI_SIAMO: Gruppo = {
  titolo: 'Chi siamo', href: '/chi-siamo/',
  voci: [
    { etichetta: 'Il ristorante', href: '/chi-siamo/il-ristorante/' },
    { etichetta: 'La storia', href: '/chi-siamo/la-storia/' },
    { etichetta: 'Le sale', href: '/chi-siamo/le-sale/' },
    { etichetta: 'La cucina', href: '/chi-siamo/la-cucina/' },
    { etichetta: 'La cantina', href: '/chi-siamo/la-cantina/' },
    { etichetta: 'Il parco e i giardini', href: '/chi-siamo/il-parco-e-i-giardini/' },
    { etichetta: 'I dintorni', href: '/chi-siamo/i-dintorni/' },
  ],
};

export const SALE: Voce[] = [
  { etichetta: 'Sala Zodiaco', href: '/chi-siamo/le-sale/sala-zodiaco/' },
  { etichetta: 'Sala Quattro Stagioni', href: '/chi-siamo/le-sale/sala-quattro-stagioni/' },
  { etichetta: 'Sala Torce', href: '/chi-siamo/le-sale/sala-torce/' },
  { etichetta: 'Sala Ovale', href: '/chi-siamo/le-sale/sala-ovale/' },
  { etichetta: 'I terrazzini', href: '/chi-siamo/le-sale/i-terrazzini/' },
  { etichetta: 'Il portico', href: '/chi-siamo/le-sale/il-portico/' },
  { etichetta: 'Sala conferenze', href: '/chi-siamo/le-sale/sala-conferenze/' },
  { etichetta: 'Sala fumatori', href: '/chi-siamo/le-sale/sala-fumatori/' },
];

// TRE e Corte hanno il loro sito: i link vanno lì, senza pagina d'appoggio (deciso il 14/12/2026).
// Il Passonino un sito non ce l'ha ancora: resta una pagina di questo sito.
export const STRUTTURE: Voce[] = [
  { etichetta: 'Pizzeria TRE', href: 'https://www.ristorantepizzeriatre.it/', esterno: true },
  { etichetta: 'Residence La Corte del Passone', href: 'https://www.residencepassone.it/', esterno: true },
  { etichetta: 'Agriturismo Passonino', href: '/passonino/' },
];

// ─── Testata: cinque voci ───
export interface VoceNav extends Voce { mega?: 'matrimoni' | 'eventi' }
export const NAV_PRINCIPALE: VoceNav[] = [
  { etichetta: 'Menù', href: '/menu-alla-carta/' },
  { etichetta: 'Cene a tema', href: '/cene-a-tema/' },
  { etichetta: 'Matrimoni', href: '/matrimoni/', mega: 'matrimoni' },
  { etichetta: 'Eventi', href: '/eventi/', mega: 'eventi' },
  { etichetta: 'Contatti', href: '/contatti/' },
];

// ─── Piede ───
export const PIEDE: Gruppo[] = [
  {
    titolo: 'Il Ristorante',
    voci: [{ etichetta: 'Chi siamo', href: '/chi-siamo/' }, ...CHI_SIAMO.voci.filter((v) => v.href !== '/chi-siamo/il-ristorante/')],
  },
  {
    titolo: 'Menù e strutture',
    voci: [
      { etichetta: 'Menù alla carta', href: '/menu-alla-carta/' },
      { etichetta: 'Cene a tema', href: '/cene-a-tema/' },
      ...STRUTTURE,
    ],
  },
  {
    titolo: 'Matrimoni ed eventi',
    voci: [
      { etichetta: 'Matrimoni', href: '/matrimoni/' },
      { etichetta: 'Cresime', href: '/eventi/cresime/' },
      { etichetta: 'Comunioni', href: '/eventi/comunioni/' },
      { etichetta: 'Battesimi', href: '/eventi/battesimi/' },
      { etichetta: 'Anniversari', href: '/eventi/anniversari/' },
      { etichetta: 'Lauree', href: '/eventi/lauree/' },
      { etichetta: 'Compleanni', href: '/eventi/compleanni/' },
      { etichetta: 'Meeting e cene aziendali', href: '/eventi/meeting-e-cene-aziendali/' },
    ],
  },
];

// ─── Feste dell'anno: indirizzi fissi, senza l'anno, così banner e popup del foglio
// (scheda «Sito · Banner e popup») e la skill /cena-tema li conoscono già. Ogni anno si
// aggiorna la pagina, l'indirizzo resta. Non sono nei menù: ci si arriva da banner e popup.
export const FESTE: Voce[] = [
  { etichetta: 'San Valentino', href: '/san-valentino/' },
  { etichetta: 'Festa della donna', href: '/festa-della-donna/' },
  { etichetta: 'Pasqua', href: '/pasqua/' },
  { etichetta: 'Festa della mamma', href: '/festa-della-mamma/' },
  { etichetta: 'Ferragosto', href: '/ferragosto/' },
  { etichetta: 'Natale', href: '/natale/' },
  { etichetta: 'Santo Stefano', href: '/santo-stefano/' },
  { etichetta: 'Capodanno · Ultimo dell’anno', href: '/capodanno/' },
];

// ─── Tutte le pagine interne, con il loro «genitore» per le briciole ───
export interface Pagina { titolo: string; href: string; genitore?: string }

const dai = (voci: Voce[], genitore?: string): Pagina[] =>
  voci.filter((v) => !v.esterno).map((v) => ({ titolo: v.etichetta, href: v.href, genitore }));

export const PAGINE: Pagina[] = [
  { titolo: 'Menù alla carta', href: '/menu-alla-carta/' },
  { titolo: 'Cene a tema', href: '/cene-a-tema/' },
  { titolo: 'Contatti', href: '/contatti/' },
  { titolo: 'Chi siamo', href: '/chi-siamo/' },
  ...dai(CHI_SIAMO.voci, '/chi-siamo/'),
  ...dai(SALE, '/chi-siamo/le-sale/'),
  { titolo: 'Matrimoni', href: '/matrimoni/' },
  ...MATRIMONI.flatMap((g) => [{ titolo: g.titolo, href: g.href!, genitore: '/matrimoni/' }, ...dai(g.voci, g.href)]),
  { titolo: 'Eventi', href: '/eventi/' },
  ...EVENTI.flatMap((g) => dai(g.voci, '/eventi/')),
  ...dai(STRUTTURE),
  ...dai(FESTE),
];

// Pagine costruite davvero (le altre rispondono «in costruzione» da [...pagina].astro, in noindex).
// Quando si costruisce una pagina si aggiunge qui: entra anche nella sitemap XML.
export const COSTRUITE: string[] = ['/cene-a-tema/', '/cesti-natalizi/', '/passonino/', '/menu-alla-carta/', '/matrimoni/', '/matrimoni/cibi-e-bevande/', '/matrimoni/allestimento/', '/matrimoni/intrattenimento/', '/matrimoni/pernottamento/', '/matrimoni/menu-personalizzati/', '/matrimoni/gran-buffet-di-aperitivi/', '/matrimoni/torte-nuziali/', '/matrimoni/buffet-di-dolci/', '/matrimoni/vini-e-bevande/', '/matrimoni/angolo-liquori/', '/matrimoni/allestimento-sala/', '/matrimoni/allestimento-giardino/', '/matrimoni/tavolo-degli-sposi/', '/matrimoni/centri-tavola-e-fiori/', '/matrimoni/tabellone-segnaposti/', '/matrimoni/confettata/', '/matrimoni/bomboniere/', '/matrimoni/wedding-planner/', '/matrimoni/musica-e-ballo/', '/matrimoni/servizio-fotografico/', '/matrimoni/animatore-per-bambini/', '/matrimoni/suite-nuziale/', '/matrimoni/alloggio-ospiti/', '/eventi/', '/eventi/comunioni/', '/eventi/cresime/', '/eventi/battesimi/', '/eventi/anniversari/', '/eventi/lauree/', '/eventi/compleanni/', '/eventi/meeting-e-cene-aziendali/', '/contatti/', '/chi-siamo/', ...CHI_SIAMO.voci.map((v) => v.href), ...SALE.map((v) => v.href)];

export const titoloDi = (href: string) => PAGINE.find((p) => p.href === href)?.titolo ?? '';

// ─── Inglese (17/12/2026): stessa alberatura, etichette tradotte e indirizzi /en-gb/ ───
// Gli indirizzi si traducono da soli (src/i18n/rotte.ts); qui solo le etichette, per indirizzo
// italiano (voci) o per titolo italiano (gruppi senza pagina).
const ETICHETTE_EN: Record<string, string> = {
  '/': 'Home page',
  '/menu-alla-carta/': 'À la carte menu',
  '/cene-a-tema/': 'Themed dinners',
  '/contatti/': 'Contacts',
  '/chi-siamo/': 'About us',
  '/chi-siamo/il-ristorante/': 'The restaurant',
  '/chi-siamo/la-storia/': 'Our story',
  '/chi-siamo/le-sale/': 'Our rooms',
  '/chi-siamo/la-cucina/': 'The kitchen',
  '/chi-siamo/la-cantina/': 'The wine cellar',
  '/chi-siamo/il-parco-e-i-giardini/': 'The park and gardens',
  '/chi-siamo/i-dintorni/': 'The surroundings',
  '/chi-siamo/le-sale/sala-zodiaco/': 'Zodiac Room',
  '/chi-siamo/le-sale/sala-quattro-stagioni/': 'Four Seasons Room',
  '/chi-siamo/le-sale/sala-torce/': 'Torch Room',
  '/chi-siamo/le-sale/sala-ovale/': 'Oval Room',
  '/chi-siamo/le-sale/i-terrazzini/': 'The terraces',
  '/chi-siamo/le-sale/il-portico/': 'The portico',
  '/chi-siamo/le-sale/sala-conferenze/': 'Conference room',
  '/chi-siamo/le-sale/sala-fumatori/': 'Smoking room',
  '/matrimoni/': 'Weddings',
  '/matrimoni/cibi-e-bevande/': 'Food and drinks',
  '/matrimoni/menu-personalizzati/': 'Tailored menus',
  '/matrimoni/gran-buffet-di-aperitivi/': 'Aperitif buffet',
  '/matrimoni/torte-nuziali/': 'Wedding cakes',
  '/matrimoni/buffet-di-dolci/': 'Dessert buffet',
  '/matrimoni/vini-e-bevande/': 'Wines and drinks',
  '/matrimoni/angolo-liquori/': 'Liqueur corner',
  '/matrimoni/allestimento/': 'Styling',
  '/matrimoni/allestimento-sala/': 'Room styling',
  '/matrimoni/allestimento-giardino/': 'Garden styling',
  '/matrimoni/tavolo-degli-sposi/': 'Top table',
  '/matrimoni/centri-tavola-e-fiori/': 'Centrepieces and flowers',
  '/matrimoni/tabellone-segnaposti/': 'Seating plan',
  '/matrimoni/confettata/': 'Sugared almond table',
  '/matrimoni/bomboniere/': 'Wedding favours',
  '/matrimoni/wedding-planner/': 'Wedding planner',
  '/matrimoni/intrattenimento/': 'Entertainment',
  '/matrimoni/musica-e-ballo/': 'Music and dancing',
  '/matrimoni/servizio-fotografico/': 'Photography',
  '/matrimoni/animatore-per-bambini/': 'Children’s entertainer',
  '/matrimoni/pernottamento/': 'Accommodation',
  '/matrimoni/suite-nuziale/': 'Bridal suite',
  '/matrimoni/alloggio-ospiti/': 'Guest accommodation',
  '/eventi/': 'Events',
  '/eventi/battesimi/': 'Christenings',
  '/eventi/comunioni/': 'First Communions',
  '/eventi/cresime/': 'Confirmations',
  '/eventi/anniversari/': 'Anniversaries',
  '/eventi/lauree/': 'Graduations',
  '/eventi/compleanni/': 'Birthdays',
  '/eventi/meeting-e-cene-aziendali/': 'Meetings and corporate dinners',
  '/passonino/': 'Agriturismo Passonino',
  '/san-valentino/': 'Valentine’s Day',
  '/festa-della-donna/': 'International Women’s Day',
  '/pasqua/': 'Easter',
  '/festa-della-mamma/': 'Mother’s Day',
  '/ferragosto/': 'Ferragosto',
  '/natale/': 'Christmas',
  '/santo-stefano/': 'St Stephen’s Day',
  '/capodanno/': 'New Year’s Eve',
  // gruppi senza pagina
  Cerimonie: 'Ceremonies', Ricorrenze: 'Celebrations', Aziende: 'Corporate',
  'Il Ristorante': 'The restaurant', 'Menù e strutture': 'Menus and venues', 'Matrimoni ed eventi': 'Weddings and events',
  'Menù': 'Menu',
};
/** Il sito della Corte ha la sua versione inglese */
const ESTERNI_EN: Record<string, string> = { 'https://www.residencepassone.it/': 'https://www.residencepassone.it/en-gb/' };

export const etichettaIn = (lingua: Lingua, v: Voce) => (lingua === 'en' ? ETICHETTE_EN[v.href] ?? ETICHETTE_EN[v.etichetta] ?? v.etichetta : v.etichetta);
const voceIn = (lingua: Lingua) => <V extends Voce>(v: V): V => lingua === 'it' ? v
  : { ...v, etichetta: etichettaIn(lingua, v), href: v.esterno ? ESTERNI_EN[v.href] ?? v.href : percorsoEn(v.href) };
const gruppoIn = (lingua: Lingua) => (g: Gruppo): Gruppo => lingua === 'it' ? g : {
  titolo: (g.href ? ETICHETTE_EN[g.href] : ETICHETTE_EN[g.titolo]) ?? g.titolo,
  href: g.href ? percorsoEn(g.href) : undefined,
  voci: g.voci.map(voceIn(lingua)),
};

/** L'alberatura nella lingua della pagina: testata, mega menù, piede e mappa del sito */
export function navigazione(lingua: Lingua) {
  const v = voceIn(lingua);
  const g = gruppoIn(lingua);
  return {
    NAV: NAV_PRINCIPALE.map((x) => ({ ...v(x), etichetta: lingua === 'en' && x.etichetta === 'Menù' ? 'Menu' : etichettaIn(lingua, x) })),
    MATRIMONI: MATRIMONI.map(g),
    EVENTI: EVENTI.map(g),
    CHI_SIAMO: g(CHI_SIAMO),
    SALE: SALE.map(v),
    STRUTTURE: STRUTTURE.map(v),
    PIEDE: PIEDE.map(g),
    FESTE: FESTE.map(v),
    PRENOTA: lingua === 'en' ? percorsoEn(PRENOTA_HREF) : PRENOTA_HREF,
  };
}

/** Titolo di una pagina nella lingua data, dall'indirizzo italiano */
export const titoloIn = (lingua: Lingua, hrefIt: string) => (lingua === 'en' ? ETICHETTE_EN[hrefIt] ?? titoloDi(hrefIt) : titoloDi(hrefIt));
