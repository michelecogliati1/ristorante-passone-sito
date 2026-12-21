// Sezione Chi siamo (Figma v2, sezione 05): sette capitoli e otto sale.
// Foto da /img/chi-siamo/ (riprese dal Figma, 16/12/2026). Le hero del Figma erano strisce
// panoramiche 2000×490 dal sito vecchio, troppo ingrandite nel riquadro: dove c'era una foto
// migliore dello stesso soggetto è stata usata quella.
// Le foto delle sale vengono dalla cartella FOTO\Le Sale, una sottocartella per sala.
// Testi delle sale ripresi e accorciati dal sito attuale (ristorantepassone.it/sala-*.htm).

import { percorsoEn, type Lingua } from '../i18n/rotte';

const C = '/img/chi-siamo/';
const N = '-ristorante-passone-montevecchia.webp';
export const fotoChiSiamo = (nome: string) => `${C}${nome}${N}`;
export const AVVISO_FOTO = 'Placeholder da cambiare';

export interface Foto { file: string; alt: string; avviso?: string; altEn?: string }

export interface Capitolo { slug: string; href: string; titolo: string; card: Foto }

const CAPITOLI_TUTTI = [
  { slug: 'il-ristorante', titolo: 'Il ristorante', card: { file: 'il-ristorante-card', alt: 'L’ingresso del ristorante con lo scalone e il bancone' }, en: { titolo: 'The restaurant', alt: 'The restaurant entrance with the staircase and the counter' } },
  { slug: 'la-storia', titolo: 'La storia', card: { file: 'la-storia-card', alt: 'La famiglia e la brigata del Passone in una foto in bianco e nero' }, en: { titolo: 'Our story', alt: 'The Passone family and kitchen team in a black-and-white photo' } },
  { slug: 'le-sale', titolo: 'Le sale', card: { file: 'le-sale-camino-card', alt: 'Il salotto con il camino e le travi dipinte' }, en: { titolo: 'Our rooms', alt: 'The lounge with the fireplace and painted beams' } },
  { slug: 'la-cucina', titolo: 'La cucina', card: { file: 'la-cucina-card', alt: 'Baccalà in crosta con verdure e salsa' }, en: { titolo: 'The kitchen', alt: 'Salt cod in a crust with vegetables and sauce' } },
  { slug: 'la-cantina', titolo: 'La cantina', card: { file: 'la-cantina-volta-card', alt: 'La cantina con gli scaffali di bottiglie e la porta ad arco in mattoni' }, en: { titolo: 'The wine cellar', alt: 'The cellar with its shelves of bottles and the brick archway' } },
  { slug: 'il-parco-e-i-giardini', titolo: 'Il parco e i giardini', card: { file: 'il-parco-e-i-giardini-card', alt: 'Il prato del parco con la scalinata in pietra' }, en: { titolo: 'The park and gardens', alt: 'The park lawn with the stone steps' } },
  { slug: 'i-dintorni', titolo: 'I dintorni', card: { file: 'i-dintorni-card', alt: 'Il santuario di Montevecchia sulla collina, visto dall’alto' }, en: { titolo: 'The surroundings', alt: 'The Montevecchia sanctuary on the hill, seen from above' } },
];
/** I sette capitoli nella lingua della pagina */
export const capitoli = (lingua: Lingua = 'it'): Capitolo[] => CAPITOLI_TUTTI.map(({ en, ...c }) => {
  const href = `/chi-siamo/${c.slug}/`;
  return lingua === 'en'
    ? { ...c, titolo: en.titolo, card: { ...c.card, alt: en.alt }, href: percorsoEn(href) }
    : { ...c, href };
});
export const CAPITOLI = capitoli('it');

export interface Sala {
  slug: string; href: string; nome: string;
  titolo: string;            // H1
  sottotitolo: string;
  introTitolo: string; introTesto: string;
  /** Meta description propria, quando quella composta resterebbe sotto i 110 caratteri */
  descrizione?: string;
  numeri: [string, string][];
  card: Foto;
}

/** Testi inglesi delle sale (17/12/2026) */
const SALE_EN: Record<string, Omit<Sala, 'slug' | 'href' | 'card'> & { alt: string }> = {
  "sala-zodiaco": {
    "nome": "Zodiac Room",
    "titolo": "The Zodiac Room",
    "sottotitolo": "Dinner beneath the signs of the Zodiac",
    "introTitolo": "The first room you come to as you enter, with the zodiac painted on the ceiling.",
    "introTesto": "Exposed brick, wooden beams and wrought iron around the zodiac signs by the artist Toppi. The windows open onto the portico.",
    "numeri": [
      [
        "Ground floor",
        "by the entrance"
      ],
      [
        "Portico",
        "direct access"
      ],
      [
        "Ceiling",
        "hand-painted"
      ]
    ],
    "alt": "The Zodiac Room laid for dinner"
  },
  "sala-quattro-stagioni": {
    "nome": "Four Seasons Room",
    "titolo": "The Four Seasons Room",
    "sottotitolo": "The bright heart of the restaurant",
    "introTitolo": "The central hall, with the seasons painted on the ceiling.",
    "introTesto": "The paintings tell the year of wheat and vine. The windows by the artist Grassi open onto the garden and fill the room with light.",
    "numeri": [
      [
        "Central",
        "the heart of the restaurant"
      ],
      [
        "Windows",
        "by the artist Grassi"
      ],
      [
        "Garden",
        "beneath the windows"
      ]
    ],
    "alt": "The Four Seasons Room with laid tables"
  },
  "sala-torce": {
    "nome": "Torch Room",
    "titolo": "The Torch Room",
    "sottotitolo": "The largest hall, beneath the roof",
    "introTitolo": "On the top floor, beneath the roof beams, the largest hall in the Passone.",
    "introTesto": "Wrought-iron torches, coats of arms painted on the central beam and two verandas overlooking the park: you can book the whole room or just part of it. It is the room for weddings and conferences.",
    "numeri": [
      [
        "Top",
        "floor"
      ],
      [
        "Two",
        "verandas over the park"
      ],
      [
        "Banquets",
        "weddings and conferences"
      ]
    ],
    "alt": "The Torch Room with its long laid tables"
  },
  "sala-ovale": {
    "nome": "Oval Room",
    "titolo": "The Oval Room",
    "sottotitolo": "The most intimate and private",
    "introTitolo": "A single oval table for around ten guests, beneath a painted ceiling.",
    "introTesto": "As in 19th-century villas, the painting on the ceiling echoes the shape of the table. Away from the main rooms, it suits private dinners and business meetings.",
    "numeri": [
      [
        "10",
        "guests or so"
      ],
      [
        "Oval",
        "a single table"
      ],
      [
        "Private",
        "away from the main rooms"
      ]
    ],
    "alt": "The laid table in the Oval Room with red chairs"
  },
  "i-terrazzini": {
    "nome": "The terraces",
    "titolo": "The terraces",
    "sottotitolo": "Summer dinners in the open air",
    "introTitolo": "Two terraces overlooking the greenery of the Passone park.",
    "descrizione": "The terraces at Ristorante Passone in Montevecchia: two open-air spaces overlooking the park, for aperitifs, receptions and summer dinners.",
    "introTesto": "In summer they are the place to dine outdoors, under the stars and by candlelight.",
    "numeri": [
      [
        "Two",
        "terraces"
      ],
      [
        "Summer",
        "dinners outdoors"
      ],
      [
        "Garden",
        "all around"
      ]
    ],
    "alt": "Tables laid under parasols on the terrace"
  },
  "il-portico": {
    "nome": "The portico",
    "titolo": "The portico",
    "sottotitolo": "Aperitifs and dinners beneath the arches",
    "introTitolo": "On the ground floor, connected to the Zodiac Room.",
    "descrizione": "The portico at Ristorante Passone in Montevecchia: on the ground floor, connected to the Zodiac Room, for lunches, dinners and receptions outdoors.",
    "introTesto": "Sheltered by the portico, aperitifs go ahead even when it rains, and in summer we serve lunch and dinner outdoors, among the wrought-iron lamps and the original well.",
    "numeri": [
      [
        "Ground floor",
        "beside the Zodiac"
      ],
      [
        "Covered",
        "even in the rain"
      ],
      [
        "Well",
        "the original one"
      ]
    ],
    "alt": "The portico with laid tables"
  },
  "sala-conferenze": {
    "nome": "Conference room",
    "titolo": "The Conference Room",
    "sottotitolo": "Meetings and business gatherings",
    "introTitolo": "A meeting room beneath a 19th-century vault.",
    "introTesto": "The original vault gives it excellent acoustics. Projector, flip chart and Wi-Fi. It is slightly apart from the restaurant, but connected: lunches and coffee breaks can be arranged even on the busiest days.",
    "numeri": [
      [
        "Vault",
        "from the 1800s"
      ],
      [
        "Projector",
        "flip chart and Wi-Fi"
      ],
      [
        "Lunch",
        "and coffee breaks"
      ]
    ],
    "alt": "The conference room with its brick vault set up for a meeting"
  },
  "sala-fumatori": {
    "nome": "Smoking room",
    "titolo": "The Smoking Room",
    "sottotitolo": "Cigars and spirits, at your leisure",
    "introTitolo": "A warm, cosy little room for those who enjoy tobacco.",
    "descrizione": "The Smoking Room at Ristorante Passone in Montevecchia: a warm, cosy little room for those who enjoy a cigar or a pipe after lunch or dinner.",
    "introTesto": "Thanks to the ventilation system you can smoke comfortably indoors, on chairs with hand-carved zodiac signs. Cuban and Dominican cigars from our collection, with rum and spirits from the grappa room.",
    "numeri": [
      [
        "Ventilation",
        "smoking indoors"
      ],
      [
        "Cigars",
        "Cuban and Dominican"
      ],
      [
        "Grappa room",
        "rum and spirits"
      ]
    ],
    "alt": "The smoking room with the fireplace"
  }
};

const SALE_TUTTE: Sala[] = [
  {
    slug: 'sala-zodiaco', nome: 'Sala Zodiaco', titolo: 'La sala dello Zodiaco', sottotitolo: 'Cena sotto i segni dello Zodiaco',
    introTitolo: 'La prima sala che si incontra entrando, con lo zodiaco dipinto sul soffitto.',
    introTesto: 'Mattoni a vista, travi in legno e ferro battuto attorno ai segni zodiacali del maestro Toppi. Le vetrate si aprono sul portico.',
    numeri: [['Piano terra', 'all’ingresso'], ['Portico', 'accesso diretto'], ['Soffitto', 'dipinto a mano']],
    card: { file: 'sala-zodiaco-card', alt: 'La sala dello Zodiaco apparecchiata' },
  },
  {
    slug: 'sala-quattro-stagioni', nome: 'Sala Quattro Stagioni', titolo: 'La sala delle Quattro Stagioni', sottotitolo: 'Il cuore luminoso del ristorante',
    introTitolo: 'Il salone centrale, con le stagioni dipinte sul soffitto.',
    introTesto: 'Le pitture raccontano l’anno del grano e della vite. Le vetrate del maestro Grassi si aprono sul giardino e riempiono la sala di luce.',
    numeri: [['Centrale', 'il cuore del ristorante'], ['Vetrate', 'del maestro Grassi'], ['Giardino', 'sotto le finestre']],
    card: { file: 'sala-quattro-stagioni-card', alt: 'La sala delle Quattro Stagioni con i tavoli apparecchiati' },
  },
  {
    slug: 'sala-torce', nome: 'Sala Torce', titolo: 'La sala delle Torce', sottotitolo: 'Il salone più ampio, sotto il tetto',
    introTitolo: 'All’ultimo piano, sotto le travi del tetto, il salone più grande del Passone.',
    introTesto: 'Torce in ferro battuto, stemmi dipinti sulla trave centrale e due verande sul parco: si può riservare tutta la sala o solo una parte. È la sala dei matrimoni e dei convegni.',
    numeri: [['Ultimo', 'piano'], ['Due', 'verande sul parco'], ['Banchetti', 'nuziali e convegni']],
    card: { file: 'sala-torce-card', alt: 'La sala delle Torce con le tavolate apparecchiate' },
  },
  {
    slug: 'sala-ovale', nome: 'Sala Ovale', titolo: 'La sala Ovale', sottotitolo: 'La più raccolta e riservata',
    introTitolo: 'Una sola tavolata ovale per una decina di ospiti, sotto un soffitto dipinto.',
    introTesto: 'Come nelle ville dell’Ottocento, il dipinto sul soffitto richiama la forma del tavolo. Lontana dalle sale principali, è adatta a cene riservate e incontri di lavoro.',
    numeri: [['10', 'ospiti circa'], ['Ovale', 'una sola tavolata'], ['Riservata', 'lontana dalle sale']],
    card: { file: 'sala-ovale-card', alt: 'La tavola apparecchiata della sala Ovale con le sedie rosse' },
  },
  {
    slug: 'i-terrazzini', nome: 'I terrazzini', titolo: 'I terrazzini', sottotitolo: 'Cene d’estate all’aria aperta',
    introTitolo: 'Due terrazzini affacciati sul verde del parco del Passone.',
    descrizione: 'I terrazzini del Ristorante Passone di Montevecchia: due spazi all’aperto affacciati sul verde del parco, per aperitivi, rinfreschi e cene d’estate.',
    introTesto: 'D’estate sono il posto per cenare all’aperto, sotto le stelle e a lume di candela.',
    numeri: [['Due', 'terrazzini'], ['Estate', 'cene all’aperto'], ['Giardino', 'tutto attorno']],
    card: { file: 'i-terrazzini-card', alt: 'Tavoli apparecchiati sotto gli ombrelloni sul terrazzino' },
  },
  {
    slug: 'il-portico', nome: 'Il portico', titolo: 'Il portico', sottotitolo: 'Aperitivi e cene sotto le arcate',
    introTitolo: 'Al piano terra, collegato alla sala dello Zodiaco.',
    descrizione: 'Il portico del Ristorante Passone di Montevecchia: al piano terra, collegato alla sala dello Zodiaco, per pranzi, cene e rinfreschi riparati all’aperto.',
    introTesto: 'Al riparo del porticato si fanno gli aperitivi anche quando piove, e d’estate si pranza e si cena all’aperto, tra i lampioni in ferro battuto e il pozzo originale.',
    numeri: [['Piano terra', 'accanto allo Zodiaco'], ['Coperto', 'anche con la pioggia'], ['Pozzo', 'originale']],
    card: { file: 'il-portico-card', alt: 'Il portico con i tavoli apparecchiati' },
  },
  {
    slug: 'sala-conferenze', nome: 'Sala conferenze', titolo: 'La sala Conferenze', sottotitolo: 'Meeting e incontri di lavoro',
    introTitolo: 'Una sala per riunioni sotto una volta dell’Ottocento.',
    introTesto: 'La volta originale le dà un’ottima acustica. Videoproiettore, lavagna a fogli mobili e Wi-Fi. È un poco separata dal ristorante, ma collegata: pranzi e pause caffè si organizzano anche nei giorni più pieni.',
    numeri: [['Volta', 'dell’Ottocento'], ['Proiettore', 'lavagna e Wi-Fi'], ['Pranzo', 'e pause caffè']],
    card: { file: 'sala-conferenze-card', alt: 'La sala conferenze con la volta in mattoni allestita per una riunione' },
  },
  {
    slug: 'sala-fumatori', nome: 'Sala fumatori', titolo: 'La sala Fumatori', sottotitolo: 'Sigari e distillati, con calma',
    introTitolo: 'Una saletta calda e raccolta per chi non rinuncia al tabacco.',
    introTesto: 'Con l’impianto di aerazione si fuma comodamente al chiuso, sulle sedie coi segni zodiacali intagliati a mano. Sigari cubani e dominicani dalla nostra collezione, con rum e distillati della grapperia.',
    numeri: [['Aerazione', 'si fuma al chiuso'], ['Sigari', 'cubani e dominicani'], ['Grapperia', 'rum e distillati']],
    card: { file: 'sala-fumatori-card', alt: 'La sala fumatori con il camino' },
  },
].map((s) => ({ ...s, href: `/chi-siamo/le-sale/${s.slug}/` }));

/** Le sale nella lingua della pagina */
export const sale = (lingua: Lingua = 'it'): Sala[] => lingua === 'it' ? SALE_TUTTE : SALE_TUTTE.map((s) => {
  const { alt, ...en } = SALE_EN[s.slug];
  return { ...s, ...en, href: percorsoEn(s.href), card: { ...s.card, alt } };
});
export const SALE = sale('it');

/** Foto delle sale dalla cartella FOTO\Le Sale (una cartella per sala, foto di Eugenio Luti,
 *  sistemate dall'utente il 16/12/2026). Hero: la foto più ampia della sala; galleria: le foto
 *  della sala, <slug>-01…NN (450×600), senza le foto troppo simili (17/12/2026); Conferenze e Fumatori tutte. */
const FOTO_SALA: Record<string, number> = {
  'sala-zodiaco': 6, 'sala-quattro-stagioni': 8, 'sala-torce': 9, 'sala-ovale': 5,
  'i-terrazzini': 7, 'il-portico': 7, 'sala-conferenze': 4, 'sala-fumatori': 6,
};
/** Hero con un nome proprio: scelta dall'utente nella libreria foto del Figma (21/12/2026) */
const HERO_SALA: Record<string, string> = { 'sala-torce': 'sala-torce-tavolate-hero' };
export const heroSala = (sala: Sala, lingua: Lingua = 'it'): Foto => ({ file: HERO_SALA[sala.slug] ?? `${sala.slug}-hero`, alt: lingua === 'en' ? `${sala.titolo} at Ristorante Passone, laid for a meal` : `${sala.titolo} del Ristorante Passone, apparecchiata` });
/** Titolo del carosello, legato alla sala (21/12/2026) */
const SGUARDO: Record<string, [string, string]> = {
  'sala-zodiaco': ['alla sala dello Zodiaco', 'the Zodiac Room'],
  'sala-quattro-stagioni': ['alla sala delle Quattro Stagioni', 'the Four Seasons Room'],
  'sala-torce': ['alla sala delle Torce', 'the Torch Room'],
  'sala-ovale': ['alla sala Ovale', 'the Oval Room'],
  'i-terrazzini': ['ai terrazzini', 'the terraces'],
  'il-portico': ['al portico', 'the portico'],
  'sala-conferenze': ['alla sala Conferenze', 'the Conference Room'],
  'sala-fumatori': ['alla sala Fumatori', 'the Smoking Room'],
};
export const titoloGalleriaSala = (sala: Sala, lingua: Lingua = 'it') =>
  lingua === 'en' ? `A glimpse of ${SGUARDO[sala.slug][1]}` : `Uno sguardo ${SGUARDO[sala.slug][0]}`;
export const galleriaSala = (sala: Sala, lingua: Lingua = 'it'): Foto[] =>
  Array.from({ length: FOTO_SALA[sala.slug] ?? 0 }, (_, i) => ({
    file: `${sala.slug}-${String(i + 1).padStart(2, '0')}`,
    alt: lingua === 'en' ? `${sala.titolo}, photo ${i + 1} of ${FOTO_SALA[sala.slug]}` : `${sala.titolo}, foto ${i + 1} di ${FOTO_SALA[sala.slug]}`,
  }));
