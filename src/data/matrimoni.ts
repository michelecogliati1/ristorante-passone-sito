// Servizi per il matrimonio: foto, testi alternativi e righe delle card (Figma, sezione 03).
// Titoli e link arrivano da src/data/navigazione.ts (MATRIMONI), qui solo quello che serve in più.
// Le foto sono quelle trattate tutte allo stesso modo il 14/12/2026 (piano, «Matrimoni (hub)»).
import { MATRIMONI } from './navigazione';

const M = '/img/matrimoni/';
const N = '-ristorante-passone-montevecchia';

export const slugMatrimoni = (href: string) => href.replace(/^\/matrimoni\/|\/$/g, '');

/** Foto da sostituire: un'etichetta ben visibile lo ricorda (richiesta del 15/12/2026). */
const PLACEHOLDER = 'Placeholder da cambiare';

export const SERVIZI: Record<string, { file: string; alt: string; testo?: string; avviso?: string }> = {
  'menu-personalizzati': { file: 'menu-personalizzati-piatto', alt: 'Un secondo di carne con la polenta, servito nel piatto del Passone', testo: 'Menù per stagione, vegetariani, vegani e per i bambini, con prova menù.' },
  'gran-buffet-di-aperitivi': { file: 'gran-buffet-di-aperitivi', alt: 'Il buffet degli aperitivi servito in giardino', testo: 'Isole a tema in giardino, in sala o sui terrazzini.' },
  'torte-nuziali': { file: 'torte-nuziali', alt: 'Torta nuziale a tre piani con girasoli', testo: 'Chantilly, millefoglie, Saint Honoré: decorate sul vostro stile.' },
  'buffet-di-dolci': { file: 'buffet-di-dolci', alt: 'Alzata di cupcake per il buffet di dolci', testo: 'Pasticceria, dolci al cucchiaio, frutta e candy bar.', avviso: PLACEHOLDER },
  'vini-e-bevande': { file: 'vini-e-bevande', alt: 'La cantina del Passone', testo: 'Selezione tradizionale o premium, dalle bollicine ai rossi.' },
  'angolo-liquori': { file: 'angolo-liquori', alt: 'Bottiglie di distillati sugli scaffali dell’angolo liquori', testo: 'Distillati e liquori pregiati per chiudere la festa.' },
  'allestimento-sala': { file: 'allestimento-sala', alt: 'Sala apparecchiata per un ricevimento di nozze', testo: 'Tavoli, tovagliato e mise en place nello stile che scegliete.' },
  'allestimento-giardino': { file: 'allestimento-giardino', alt: 'Tavoli apparecchiati in giardino la sera', testo: 'Cerimonia e aperitivo all’aperto, nel verde del Parco.' },
  'tavolo-degli-sposi': { file: 'tavolo-degli-sposi', alt: 'Il tavolo degli sposi con le sedie rosse sotto l’affresco', testo: 'Il tavolo d’onore, con fiori e dettagli coordinati.' },
  'centri-tavola-e-fiori': { file: 'centri-tavola-e-fiori', alt: 'Centrotavola di rose rosse', testo: 'Composizioni floreali abbinate al bouquet e ai colori.', avviso: PLACEHOLDER },
  'tabellone-segnaposti': { file: 'tabellone-segnaposti', alt: 'Tabellone dei segnaposti con i nomi dei tavoli', testo: 'Tableau e segnaposto coordinati con la grafica delle nozze.', avviso: PLACEHOLDER },
  'confettata': { file: 'confettata', alt: 'La confettata con confetti bianchi e petali di rosa', testo: 'Il buffet di confetti, allestito e servito per gli ospiti.' },
  'bomboniere': { file: 'bomboniere', alt: 'Bomboniere confezionate con fiori e tulle', testo: 'Idee e allestimento del tavolo delle bomboniere.' },
  'wedding-planner': { file: 'wedding-planner', alt: 'Le amiche della sposa con i palloncini nel parco', testo: 'Professionisti di fiducia per seguire ogni dettaglio.', avviso: PLACEHOLDER },
  'musica-e-ballo': { file: 'musica-e-ballo', alt: 'Gli sposi ballano in sala', testo: 'Musicisti e dj di fiducia, e lo spazio giusto per il ballo.', avviso: PLACEHOLDER },
  'servizio-fotografico': { file: 'servizio-fotografico', alt: 'Lo sposo apre la portiera dell’auto d’epoca alla sposa', testo: 'Fotografi di fiducia e gli angoli più belli del Passone.', avviso: 'Placeholder · richiedere foto a Eugenio' },
  'animatore-per-bambini': { file: 'animatore-per-bambini', alt: 'Bambini col viso truccato alla festa', testo: 'Giochi e attività in uno spazio dedicato ai più piccoli.' },
  'suite-nuziale': { file: 'suite-nuziale', alt: 'La suite nuziale con la vasca idromassaggio', testo: 'La suite per la prima notte, al Residence La Corte del Passone.' },
  'alloggio-ospiti': { file: 'alloggio-ospiti', alt: 'Il soggiorno di un appartamento del Residence La Corte del Passone', testo: 'Appartamenti per gli ospiti che arrivano da lontano.' },
  // Solo per la card della categoria Pernottamento: il cortile del residence
  'residence-la-corte': { file: 'alloggio-ospiti-residence-la-corte', alt: 'Il cortile del Residence La Corte del Passone' },
};

/** La foto che rappresenta ogni categoria nel blocco «Altri servizi per il matrimonio». */
const FOTO_CATEGORIA: Record<string, string> = {
  'cibi-e-bevande': 'menu-personalizzati',
  allestimento: 'allestimento-sala',
  intrattenimento: 'musica-e-ballo',
  pernottamento: 'residence-la-corte',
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
    avviso: SERVIZI[FOTO_CATEGORIA[id]].avviso,
    voci: g.voci.map((v) => {
      const s = slugMatrimoni(v.href);
      return { ...v, slug: s, foto: fotoCard(s), alt: SERVIZI[s].alt, testo: SERVIZI[s].testo, avviso: SERVIZI[s].avviso, alto: s === 'torte-nuziali' };
    }),
  };
});
