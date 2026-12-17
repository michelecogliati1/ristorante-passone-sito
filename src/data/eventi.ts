// Eventi e cerimonie (Figma v2, sezione 04): testi e foto delle card, delle sale e dei tipi di evento.
// Titoli e link arrivano da src/data/navigazione.ts (EVENTI, SALE), qui solo quello che serve in più.
// Le foto con «avviso» sono provvisorie: l'etichetta rossa lo ricorda e la conta la linguetta
// «Da sistemare» (richiesta del 16/12/2026: meglio una foto d'esempio segnalata che un buco).
import { EVENTI, SALE as VOCI_SALE, navigazione } from './navigazione';
import type { Lingua } from '../i18n/rotte';

const E = '/img/eventi/';
const N = '-ristorante-passone-montevecchia';
export const PLACEHOLDER = 'Placeholder da cambiare';

export const slugEvento = (href: string) => href.replace(/^\/eventi\/|\/$/g, '');

/** Tipo di evento per il modulo di preventivo (src/lib/preventivo.ts) e per le pagine di ringraziamento. */
export interface InfoEvento {
  /** foto della card nell'hub e in «Altri eventi» (file in /img/eventi/, senza suffisso) */
  card: string; alt: string; testo: string; avviso?: string;
  /** voce del modulo: «Preventivo · Comunioni» */
  etichetta: string;
  /** chiave del tipo nel modulo e nell'endpoint */
  tipo: string;
  /** link della card: «Scopri i menù» solo dove ci sono gli esempi di menù */
  link: string;
  en: { etichetta: string; alt: string; testo: string; link: string };
}

export const INFO: Record<string, InfoEvento> = {
  comunioni: { tipo: 'comunione', etichetta: 'Comunioni', card: 'comunioni', alt: 'Confetti bianchi nelle scatole di vetro, fra i petali di rosa', testo: 'La Prima Comunione, con menù su misura in versione autunno-inverno e primavera-estate.', link: 'Scopri i menù', en: { etichetta: 'First Communions', alt: 'White sugared almonds in glass boxes, among rose petals', testo: 'First Communion, with tailored menus in autumn–winter and spring–summer versions.', link: 'See the menus' } },
  cresime: { tipo: 'cresima', etichetta: 'Cresime', card: 'cresime', alt: 'Torta a piani con fiori e frutti rossi', testo: 'Il pranzo della Cresima, con i menù di stagione e la torta della nostra pasticceria.', link: 'Scopri i menù', avviso: PLACEHOLDER, en: { etichetta: 'Confirmations', alt: 'A tiered cake with flowers and red berries', testo: 'The Confirmation lunch, with seasonal menus and a cake from our pastry kitchen.', link: 'See the menus' } },
  battesimi: { tipo: 'battesimo', etichetta: 'Battesimi', card: 'battesimi', alt: 'Confetti rosa e verdi nel vaso di vetro, sul tavolo della confettata', testo: 'Menù di stagione, rinfresco in giardino, confettata e tavolo delle bomboniere.', link: 'Scopri', en: { etichetta: 'Christenings', alt: 'Pink and green sugared almonds in a glass jar, on the sugared almond table', testo: 'Seasonal menus, a buffet in the garden, a sugared almond table and a favours table.', link: 'Discover' } },
  anniversari: { tipo: 'anniversario', etichetta: 'Anniversari', card: 'anniversari', alt: 'Rose rosse per la festa di anniversario', testo: 'Nozze d’argento, d’oro o un anno in più insieme.', link: 'Scopri', avviso: PLACEHOLDER, en: { etichetta: 'Anniversaries', alt: 'Red roses for the anniversary party', testo: 'Silver or golden wedding, or simply another year together.', link: 'Discover' } },
  lauree: { tipo: 'laurea', etichetta: 'Lauree', card: 'lauree', alt: 'Bollicine nel secchiello e fiori sul tavolo del buffet in giardino', testo: 'Aperitivo e pranzo per festeggiare il traguardo.', link: 'Scopri', avviso: PLACEHOLDER, en: { etichetta: 'Graduations', alt: 'Bubbles in the ice bucket and flowers on the buffet table in the garden', testo: 'An aperitif and lunch to celebrate your achievement.', link: 'Discover' } },
  compleanni: { tipo: 'compleanno', etichetta: 'Compleanni', card: 'compleanni', alt: 'Torta decorata con fiori di ortensia', testo: 'Dal primo compleanno ai novanta, con la torta e le candeline.', link: 'Scopri', avviso: PLACEHOLDER, en: { etichetta: 'Birthdays', alt: 'A cake decorated with hydrangea flowers', testo: 'From first birthdays to ninetieths, with cake and candles.', link: 'Discover' } },
  'meeting-e-cene-aziendali': { tipo: 'aziendale', etichetta: 'Meeting e cene aziendali', card: 'meeting-e-cene-aziendali', alt: 'La sala conferenze con il tavolo a ferro di cavallo sotto la volta in mattoni', testo: 'Sale attrezzate, coffee break e menù per il tuo team.', link: 'Scopri i menù', en: { etichetta: 'Meetings and corporate dinners', alt: 'The conference room with its horseshoe table beneath the brick vault', testo: 'Equipped rooms, coffee breaks and menus for your team.', link: 'See the menus' } },
};

export const fotoEvento = (nome: string, formato: 'card' | 'hero' | 'hero-mobile' = 'card') => `${E}${nome}-${formato}${N}.webp`;

/** I sette eventi nell'ordine dell'hub (Figma 214:28385): cerimonie, ricorrenze, aziende. */
const ORDINE = ['comunioni', 'cresime', 'battesimi', 'anniversari', 'lauree', 'compleanni', 'meeting-e-cene-aziendali'];
export function tipiEvento(lingua: Lingua = 'it') {
  const voci = navigazione(lingua).EVENTI.flatMap((g) => g.voci);
  const it = EVENTI.flatMap((g) => g.voci);
  return ORDINE.map((slug) => {
    const i = it.findIndex((v) => slugEvento(v.href) === slug);
    const { en, ...info } = INFO[slug];
    return { slug, href: voci[i].href, titolo: voci[i].etichetta, ...info, ...(lingua === 'en' ? en : {}), foto: fotoEvento(INFO[slug].card) };
  });
}
export const TIPI_EVENTO = tipiEvento('it');

/** «Altri eventi al Passone»: tre card, scelte come nei frame del Figma. */
const ALTRI: Record<string, string[]> = {
  comunioni: ['battesimi', 'cresime', 'meeting-e-cene-aziendali'],
  cresime: ['comunioni', 'battesimi', 'compleanni'],
  battesimi: ['comunioni', 'compleanni', 'meeting-e-cene-aziendali'],
  anniversari: ['compleanni', 'lauree', 'comunioni'],
  lauree: ['compleanni', 'anniversari', 'meeting-e-cene-aziendali'],
  compleanni: ['anniversari', 'lauree', 'battesimi'],
  'meeting-e-cene-aziendali': ['comunioni', 'battesimi', 'compleanni'],
};
export const altriEventi = (slug: string, lingua: Lingua = 'it') => ALTRI[slug].map((s) => tipiEvento(lingua).find((t) => t.slug === s)!);

// ─── Sale (Figma «Le sale», 199:18545): tutte tranne la sala fumatori, che è un servizio in più ───
const S = '/img/sale/';
const FOTO_SALE_EN: Record<string, string> = {
  'sala-zodiaco': 'The Zodiac Room laid for dinner, with its beamed ceiling and terracotta floor',
  'sala-quattro-stagioni': 'The Four Seasons Room with round tables in front of the windows',
  'sala-torce': 'The Torch Room with red chairs and paintings on the walls',
  'sala-ovale': 'A laid table in the Oval Room, with red velvet chairs',
  'i-terrazzini': 'The open-air terraces with tables under parasols',
  'il-portico': 'The portico with laid tables and lit lanterns',
  'sala-conferenze': 'The conference room with its horseshoe table beneath the brick vault',
};
const FOTO_SALE: Record<string, string> = {
  'sala-zodiaco': 'Sala Zodiaco apparecchiata, con il soffitto a travi e il pavimento in cotto',
  'sala-quattro-stagioni': 'Sala Quattro Stagioni con i tavoli rotondi davanti alle vetrate',
  'sala-torce': 'Sala Torce con le sedie rosse e i quadri alle pareti',
  'sala-ovale': 'Tavolo apparecchiato nella Sala Ovale, con le sedie in velluto rosso',
  'i-terrazzini': 'I terrazzini all’aperto con i tavoli sotto gli ombrelloni',
  'il-portico': 'Il portico con i tavoli apparecchiati e le lanterne accese',
  'sala-conferenze': 'La sala conferenze con il tavolo a ferro di cavallo sotto la volta in mattoni',
};
export const saleEventi = (lingua: Lingua = 'it') => {
  const voci = navigazione(lingua).SALE;
  return VOCI_SALE.map((v, i) => ({ v, x: voci[i] })).filter(({ v }) => !v.href.includes('fumatori')).map(({ v, x }) => {
    const slug = v.href.replace(/^\/chi-siamo\/le-sale\/|\/$/g, '');
    return { slug, href: x.href, titolo: x.etichetta, foto: `${S}${slug}-card${N}.webp`, alt: (lingua === 'en' ? FOTO_SALE_EN : FOTO_SALE)[slug] };
  });
};
export const SALE_EVENTI = saleEventi('it');
