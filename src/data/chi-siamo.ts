// Sezione Chi siamo (Figma v2, sezione 05): sette capitoli e otto sale.
// Foto da /img/chi-siamo/ (riprese dal Figma, 16/12/2026). Le hero del Figma erano strisce
// panoramiche 2000×490 dal sito vecchio, troppo ingrandite nel riquadro: dove c'era una foto
// migliore dello stesso soggetto è stata usata quella.
// Le foto delle sale vengono dalla cartella FOTO\Le Sale, una sottocartella per sala.
// Testi delle sale ripresi e accorciati dal sito attuale (ristorantepassone.it/sala-*.htm).

const C = '/img/chi-siamo/';
const N = '-ristorante-passone-montevecchia.webp';
export const fotoChiSiamo = (nome: string) => `${C}${nome}${N}`;
export const AVVISO_FOTO = 'Placeholder da cambiare';

export interface Foto { file: string; alt: string; avviso?: string }

export interface Capitolo { slug: string; href: string; titolo: string; card: Foto }

export const CAPITOLI: Capitolo[] = [
  { slug: 'il-ristorante', titolo: 'Il ristorante', card: { file: 'il-ristorante-card', alt: 'L’ingresso del ristorante con lo scalone e il bancone' } },
  { slug: 'la-storia', titolo: 'La storia', card: { file: 'la-storia-card', alt: 'La famiglia e la brigata del Passone in una foto in bianco e nero' } },
  { slug: 'le-sale', titolo: 'Le sale', card: { file: 'le-sale-card', alt: 'Tavolo apparecchiato con le sedie rosse' } },
  { slug: 'la-cucina', titolo: 'La cucina', card: { file: 'la-cucina-card', alt: 'Baccalà in crosta con verdure e salsa' } },
  { slug: 'la-cantina', titolo: 'La cantina', card: { file: 'la-cantina-card', alt: 'La cantina con gli scaffali di bottiglie e il tavolo di degustazione' } },
  { slug: 'il-parco-e-i-giardini', titolo: 'Il parco e i giardini', card: { file: 'il-parco-e-i-giardini-card', alt: 'Il prato del parco con la scalinata in pietra' } },
  { slug: 'i-dintorni', titolo: 'I dintorni', card: { file: 'i-dintorni-card', alt: 'Il santuario di Montevecchia sulla collina, visto dall’alto' } },
].map((c) => ({ ...c, href: `/chi-siamo/${c.slug}/` }));

export interface Sala {
  slug: string; href: string; nome: string;
  titolo: string;            // H1
  sottotitolo: string;
  introTitolo: string; introTesto: string;
  numeri: [string, string][];
  card: Foto;
}

export const SALE: Sala[] = [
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
    introTitolo: 'Due terrazzini affacciati sul verde del giardino.',
    introTesto: 'D’estate sono il posto per cenare all’aperto, sotto le stelle e a lume di candela.',
    numeri: [['Due', 'terrazzini'], ['Estate', 'cene all’aperto'], ['Giardino', 'tutto attorno']],
    card: { file: 'i-terrazzini-card', alt: 'Tavoli apparecchiati sotto gli ombrelloni sul terrazzino' },
  },
  {
    slug: 'il-portico', nome: 'Il portico', titolo: 'Il portico', sottotitolo: 'Aperitivi e cene sotto le arcate',
    introTitolo: 'Al piano terra, collegato alla sala dello Zodiaco.',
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

/** Foto delle sale dalla cartella FOTO\Le Sale (una cartella per sala, foto di Eugenio Luti,
 *  sistemate dall'utente il 16/12/2026). Hero: la foto più ampia della sala; galleria: le foto
 *  della sala, <slug>-01…NN (450×600), senza le foto troppo simili (17/12/2026); Conferenze e Fumatori tutte. */
const FOTO_SALA: Record<string, number> = {
  'sala-zodiaco': 6, 'sala-quattro-stagioni': 8, 'sala-torce': 9, 'sala-ovale': 5,
  'i-terrazzini': 7, 'il-portico': 7, 'sala-conferenze': 4, 'sala-fumatori': 6,
};
export const heroSala = (sala: Sala): Foto => ({ file: `${sala.slug}-hero`, alt: `${sala.titolo} del Ristorante Passone, apparecchiata` });
export const galleriaSala = (sala: Sala): Foto[] =>
  Array.from({ length: FOTO_SALA[sala.slug] ?? 0 }, (_, i) => ({
    file: `${sala.slug}-${String(i + 1).padStart(2, '0')}`,
    alt: `${sala.titolo}, foto ${i + 1} di ${FOTO_SALA[sala.slug]}`,
  }));
