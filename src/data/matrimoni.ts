// Servizi per il matrimonio: foto, testi alternativi e righe delle card (Figma, sezione 03).
// Titoli e link arrivano da src/data/navigazione.ts (MATRIMONI), qui solo quello che serve in più.
// Le foto sono quelle trattate tutte allo stesso modo il 14/12/2026 (piano, «Matrimoni (hub)»).
import { MATRIMONI, navigazione } from './navigazione';
import type { Lingua } from '../i18n/rotte';

const M = '/img/matrimoni/';
const N = '-ristorante-passone-montevecchia';

export const slugMatrimoni = (href: string) => href.replace(/^\/matrimoni\/|\/$/g, '');

/** Foto da sostituire: un'etichetta ben visibile lo ricorda (richiesta del 15/12/2026). */
const PLACEHOLDER = 'Placeholder da cambiare';

export const SERVIZI: Record<string, { file: string; alt: string; testo?: string; avviso?: string; altEn: string; testoEn?: string }> = {
  'menu-personalizzati': { file: 'menu-personalizzati-piatto', alt: 'Un secondo di carne con la polenta, servito nel piatto del Passone', testo: 'Menù per stagione, vegetariani, vegani e per i bambini, con prova menù.', altEn: 'A meat main course with polenta, served on a Passone plate', testoEn: 'Seasonal, vegetarian, vegan and children’s menus, with a tasting session.' },
  'gran-buffet-di-aperitivi': { file: 'gran-buffet-di-aperitivi', alt: 'Il buffet degli aperitivi servito in giardino', testo: 'Isole a tema in giardino, in sala o sui terrazzini.', altEn: 'The aperitif buffet served in the garden', testoEn: 'Themed stations in the garden, in the dining room or on the terraces.' },
  'torte-nuziali': { file: 'torte-nuziali', alt: 'Torta nuziale a tre piani con girasoli', testo: 'Chantilly, millefoglie, Saint Honoré: decorate sul vostro stile.', altEn: 'Three-tier wedding cake with sunflowers', testoEn: 'Chantilly, millefeuille, Saint Honoré: decorated in your style.' },
  'buffet-di-dolci': { file: 'buffet-di-dolci', alt: 'Alzata di cupcake per il buffet di dolci', testo: 'Pasticceria, dolci al cucchiaio, frutta e candy bar.', altEn: 'A stand of cupcakes for the dessert buffet', testoEn: 'Pastries, spoon desserts, fruit and a candy bar.' },
  'vini-e-bevande': { file: 'vini-e-bevande', alt: 'La cantina del Passone', testo: 'Selezioni studiate insieme al menù, per tutti i gusti.', altEn: 'The Passone wine cellar', testoEn: 'Selections designed around your menu, for every taste.' },
  'angolo-liquori': { file: 'angolo-liquori', alt: 'Bottiglie di distillati sugli scaffali dell’angolo liquori', testo: 'Distillati e liquori pregiati per chiudere la festa.', altEn: 'Bottles of spirits on the shelves of the liqueur corner', testoEn: 'Fine spirits and liqueurs to round off the celebration.' },
  'allestimento-sala': { file: 'allestimento-sala', alt: 'Sala apparecchiata per un ricevimento di nozze', testo: 'Tavoli, tovagliato e mise en place nello stile che scegliete.', altEn: 'Dining room laid for a wedding reception', testoEn: 'Tables, linen and place settings in the style you choose.' },
  'allestimento-giardino': { file: 'allestimento-giardino-parco', alt: 'Tavoli apparecchiati sotto gli ombrelloni nel giardino del Passone', testo: 'Cerimonia e aperitivo all’aperto, nel verde del Parco.', altEn: 'Tables laid under parasols in the Passone garden', testoEn: 'Ceremony and aperitif outdoors, in the green of the Park.' },
  'tavolo-degli-sposi': { file: 'tavolo-degli-sposi-affresco', alt: 'Il tavolo degli sposi con le sedie rosse sotto l’affresco', testo: 'Il tavolo d’onore, con fiori e dettagli coordinati.', altEn: 'The top table with red chairs beneath the fresco', testoEn: 'The table of honour, with coordinated flowers and details.' },
  'centri-tavola-e-fiori': { file: 'centri-tavola-e-fiori', alt: 'Centrotavola di rose rosse', testo: 'Composizioni floreali abbinate al bouquet e ai colori.', altEn: 'Centrepiece of red roses', testoEn: 'Floral arrangements matched to the bouquet and your colours.' },
  'tabellone-segnaposti': { file: 'tabellone-segnaposti', alt: 'Tabellone dei segnaposti con i nomi dei tavoli', testo: 'Tableau e segnaposto coordinati con la grafica delle nozze.', avviso: PLACEHOLDER, altEn: 'Seating plan board with the table names', testoEn: 'Seating plan and place cards matched to your wedding stationery.' },
  'confettata': { file: 'confettata-calle', alt: 'La confettata con i vasi di confetti e le calle', testo: 'Il buffet di confetti, allestito e servito per gli ospiti.', altEn: 'The sugared almond table with jars of confetti and calla lilies', testoEn: 'The sugared almond buffet, set up and served for your guests.' },
  'bomboniere': { file: 'bomboniere', alt: 'Bomboniere confezionate con fiori e tulle', testo: 'Idee e allestimento del tavolo delle bomboniere.', avviso: PLACEHOLDER, altEn: 'Wedding favours wrapped with flowers and tulle', testoEn: 'Ideas and styling for the wedding favours table.' },
  'wedding-planner': { file: 'wedding-planner', alt: 'Le amiche della sposa con i palloncini nel parco', testo: 'Professionisti di fiducia per seguire ogni dettaglio.', avviso: PLACEHOLDER, altEn: 'The bride’s friends with balloons in the park', testoEn: 'Trusted professionals to take care of every detail.' },
  'musica-e-ballo': { file: 'musica-e-ballo', alt: 'Gli sposi ballano in sala', testo: 'Musicisti e dj di fiducia, e lo spazio giusto per il ballo.', avviso: PLACEHOLDER, altEn: 'The bride and groom dancing in the dining room', testoEn: 'Trusted musicians and DJs, and the right space for dancing.' },
  'servizio-fotografico': { file: 'servizio-fotografico', alt: 'Lo sposo apre la portiera dell’auto d’epoca alla sposa', testo: 'Fotografi di fiducia e gli angoli più belli del Passone.', avviso: PLACEHOLDER, altEn: 'The groom opens the vintage car door for the bride', testoEn: 'Trusted photographers and the loveliest corners of the Passone.' },
  'animatore-per-bambini': { file: 'animatore-per-bambini', alt: 'Bambini col viso truccato alla festa', testo: 'Giochi e attività in uno spazio dedicato ai più piccoli.', altEn: 'Children with painted faces at the party', testoEn: 'Games and activities in a space just for the little ones.' },
  'suite-nuziale': { file: 'suite-nuziale', alt: 'La suite nuziale con la vasca idromassaggio', testo: 'La suite per la prima notte, al Residence La Corte del Passone.', altEn: 'The bridal suite with its whirlpool bath', testoEn: 'The suite for your wedding night, at the Residence La Corte del Passone.' },
  'alloggio-ospiti': { file: 'alloggio-ospiti', alt: 'Il soggiorno di un appartamento del Residence La Corte del Passone', testo: 'Appartamenti per gli ospiti che arrivano da lontano.', altEn: 'The living room of an apartment at the Residence La Corte del Passone', testoEn: 'Apartments for guests travelling from afar.' },
  // Solo per la card della categoria Pernottamento: il cortile del residence
  'residence-la-corte': { file: 'alloggio-ospiti-residence-la-corte', alt: 'Il cortile del Residence La Corte del Passone', altEn: 'The courtyard of the Residence La Corte del Passone' },
};

/** La foto che rappresenta ogni categoria nel blocco «Altri servizi per il matrimonio». */
const FOTO_CATEGORIA: Record<string, string> = {
  'cibi-e-bevande': 'menu-personalizzati',
  allestimento: 'allestimento-sala',
  intrattenimento: 'musica-e-ballo',
  pernottamento: 'residence-la-corte',
};

export const fotoCard = (slug: string) => `${M}${SERVIZI[slug].file}-card${N}.webp`;

/** Categorie con le loro card, pronte per le pagine, nella lingua della pagina (17/12/2026). */
export function categorie(lingua: Lingua = 'it') {
  const en = lingua === 'en';
  return navigazione(lingua).MATRIMONI.map((g, i) => {
    const id = slugMatrimoni(MATRIMONI[i].href!);
    const f = SERVIZI[FOTO_CATEGORIA[id]];
    return {
      id,
      titolo: g.titolo,
      href: g.href!,
      foto: fotoCard(FOTO_CATEGORIA[id]),
      alt: en ? f.altEn : f.alt,
      avviso: f.avviso,
      voci: g.voci.map((v, j) => {
        const s = slugMatrimoni(MATRIMONI[i].voci[j].href);
        const x = SERVIZI[s];
        return { ...v, slug: s, foto: fotoCard(s), alt: en ? x.altEn : x.alt, testo: en ? x.testoEn : x.testo, avviso: x.avviso, alto: s === 'torte-nuziali' };
      }),
    };
  });
}
export const CATEGORIE = categorie('it');
