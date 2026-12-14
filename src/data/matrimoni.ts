// Servizi per il matrimonio: foto, testi alternativi e righe delle card (Figma, sezione 03).
// Titoli e link arrivano da src/data/navigazione.ts (MATRIMONI), qui solo quello che serve in più.
// Le foto sono quelle trattate tutte allo stesso modo il 14/12/2026 (piano, «Matrimoni (hub)»).
import { MATRIMONI } from './navigazione';

const M = '/img/matrimoni/';
const N = '-ristorante-passone-montevecchia';

export const slugMatrimoni = (href: string) => href.replace(/^\/matrimoni\/|\/$/g, '');

export const SERVIZI: Record<string, { file: string; alt: string; testo?: string }> = {
  'menu-personalizzati': { file: 'menu-personalizzati', alt: 'Menù personalizzato con il nome degli sposi sul tovagliolo', testo: 'Menù per stagione, vegetariani, vegani e per i bambini, con prova menù.' },
  'gran-buffet-di-aperitivi': { file: 'gran-buffet-di-aperitivi', alt: 'Il buffet degli aperitivi servito in giardino', testo: 'Isole a tema in giardino, in sala o sui terrazzini.' },
  'torte-nuziali': { file: 'torte-nuziali', alt: 'Torta nuziale a tre piani con girasoli', testo: 'Chantilly, millefoglie, Saint Honoré: decorate sul vostro stile.' },
  'buffet-di-dolci': { file: 'buffet-di-dolci', alt: 'Alzata di cupcake per il buffet di dolci', testo: 'Pasticceria, dolci al cucchiaio, frutta e candy bar.' },
  'vini-e-bevande': { file: 'vini-e-bevande', alt: 'La cantina del Passone', testo: 'Selezione tradizionale o premium, dalle bollicine ai rossi.' },
  'angolo-liquori': { file: 'angolo-liquori', alt: 'Bottiglie di distillati sugli scaffali dell’angolo liquori', testo: 'Distillati e liquori pregiati per chiudere la festa.' },
  'allestimento-sala': { file: 'allestimento-sala', alt: 'Sala apparecchiata per un ricevimento di nozze' },
  'allestimento-giardino': { file: 'allestimento-giardino', alt: 'Tavoli apparecchiati in giardino la sera' },
  'tavolo-degli-sposi': { file: 'tavolo-degli-sposi', alt: 'Il tavolo degli sposi con le sedie rosse sotto l’affresco' },
  'centri-tavola-e-fiori': { file: 'centri-tavola-e-fiori', alt: 'Centrotavola di rose rosse' },
  'tabellone-segnaposti': { file: 'tabellone-segnaposti', alt: 'Tabellone dei segnaposti con i nomi dei tavoli' },
  'confettata': { file: 'confettata', alt: 'La confettata con confetti bianchi e petali di rosa' },
  'bomboniere': { file: 'bomboniere', alt: 'Bomboniere confezionate con fiori e tulle' },
  'wedding-planner': { file: 'wedding-planner', alt: 'Le amiche della sposa con i palloncini nel parco' },
  'musica-e-ballo': { file: 'musica-e-ballo', alt: 'Gli sposi ballano in sala' },
  'servizio-fotografico': { file: 'servizio-fotografico', alt: 'Lo sposo apre la portiera dell’auto d’epoca alla sposa' },
  'animatore-per-bambini': { file: 'animatore-per-bambini', alt: 'Bambini col viso truccato alla festa' },
  'suite-nuziale': { file: 'suite-nuziale', alt: 'La suite nuziale con la vasca idromassaggio' },
  'alloggio-ospiti': { file: 'alloggio-ospiti-residence-la-corte', alt: 'Il cortile del Residence La Corte del Passone' },
};

/** La foto che rappresenta ogni categoria nel blocco «Altri servizi per il matrimonio». */
const FOTO_CATEGORIA: Record<string, string> = {
  'cibi-e-bevande': 'menu-personalizzati',
  allestimento: 'allestimento-sala',
  intrattenimento: 'musica-e-ballo',
  pernottamento: 'alloggio-ospiti',
};

export const fotoCard = (slug: string) => `${M}${SERVIZI[slug].file}-card${N}.webp`;

/** Categorie con le loro card, pronte per le pagine. */
export const CATEGORIE = MATRIMONI.map((g) => {
  const id = slugMatrimoni(g.href!);
  return {
    id,
    titolo: g.titolo,
    href: g.href!,
    foto: fotoCard(FOTO_CATEGORIA[id]),
    alt: SERVIZI[FOTO_CATEGORIA[id]].alt,
    voci: g.voci.map((v) => {
      const s = slugMatrimoni(v.href);
      return { ...v, slug: s, foto: fotoCard(s), alt: SERVIZI[s].alt, testo: SERVIZI[s].testo, alto: s === 'torte-nuziali' };
    }),
  };
});
