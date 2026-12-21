// Pagine di campagna per Google Ads (Figma v2, sezione 07, approvate il 21/12/2026): una per tema di
// ricerca, stesso modello (src/components/PaginaCampagna.astro). Solo in italiano, sempre in noindex,
// fuori da menù e sitemap: ci si arriva dagli annunci. Parole e gruppi in docs/ads/mappa-parole-pagine.md.
import type { Foto } from './chi-siamo';

export interface Fascia { occhiello: string; titolo: string; testo: string; foto: string; larghezza: number; altezza: number; alt: string }
export interface Campagna {
  slug: string; title: string; descrizione: string;
  occhiello: string; h1: string; lead: string; hero: Foto;
  introTitolo: string; introTesto: string; numeri: [string, string][];
  fasce: [Fascia, Fascia];
  galleriaTitolo: string; galleria: Foto[];
}

const N = '-ristorante-passone-montevecchia.webp';
const chi = (nome: string) => `/img/chi-siamo/${nome}${N}`;

export const CAMPAGNE = {
  vista: {
    slug: 'ristorante-montevecchia-con-vista',
    title: 'Ristorante a Montevecchia con vista · Ristorante Passone',
    descrizione: 'Ristorante a Montevecchia con vista sul verde: due terrazzini sul giardino per le cene d’estate e sale con le vetrate sul parco. Prenota un tavolo.',
    occhiello: 'Ristorante a Montevecchia',
    h1: 'Un ristorante a Montevecchia con vista sul verde',
    lead: 'Due terrazzini sul giardino e le verande affacciate sul parco, in collina.',
    hero: { file: 'i-terrazzini-hero', alt: 'I terrazzini del Passone con i tavoli apparecchiati sotto gli ombrelloni' },
    introTitolo: 'A tavola, con il parco davanti.',
    introTesto: 'Siamo sul versante più soleggiato della collina di Montevecchia, nel Parco del Curone. D’estate si cena all’aperto, nelle altre stagioni dietro le vetrate.',
    numeri: [['Terrazzini', 'per le cene d’estate'], ['Verande', 'affacciate sul parco'], ['Mezz’ora', 'da Milano']],
    fasce: [
      { occhiello: 'All’aperto', titolo: 'Due terrazzini affacciati sul giardino', testo: 'D’estate sono il posto per cenare sotto le stelle, a lume di candela, con il verde tutto attorno.', foto: chi('i-terrazzini-03'), larghezza: 450, altezza: 600, alt: 'Tavoli apparecchiati sul terrazzino, tra le piante' },
      { occhiello: 'Tutto l’anno', titolo: 'Le verande della sala Quattro Stagioni', testo: 'Al primo piano, sotto le travi: le verande affacciate sul parco e la luce che entra dalle vetrate.', foto: chi('sala-quattro-stagioni-hero'), larghezza: 694, altezza: 600, alt: 'La sala Quattro Stagioni con le vetrate sul verde' },
    ],
    galleriaTitolo: 'Tavole, giardino e colline',
    galleria: [
      { file: 'i-terrazzini-01', alt: 'Il terrazzino visto dall’alto, con i tavoli sotto gli ombrelloni' },
      { file: 'galleria-vigneti-sentiero', alt: 'I vigneti di Montevecchia con il sentiero' },
      { file: 'sala-torce-05', alt: 'La sala delle Torce apparecchiata' },
      { file: 'i-terrazzini-06', alt: 'Una sedia in ferro battuto e la tavola con la candela' },
      { file: 'galleria-santuario-montevecchia', alt: 'Il santuario di Montevecchia fra i cipressi' },
      { file: 'sala-quattro-stagioni-04', alt: 'Tavolo davanti alle vetrate della sala Quattro Stagioni' },
      { file: 'galleria-tavoli-nel-bosco', alt: 'Tavoli all’ombra degli alberi' },
      { file: 'i-terrazzini-05', alt: 'Il sottopiatto con lo stemma del Passone' },
    ],
  },
  cucina: {
    slug: 'cucina-tipica-brianzola',
    title: 'Cucina tipica brianzola a Montevecchia · Ristorante Passone',
    descrizione: 'Cucina tipica brianzola dal 1953 a Montevecchia: pasta fatta in casa, polenta rustica, luganega e formaggini, con un menù che cambia con le stagioni.',
    occhiello: 'Cucina tipica in Brianza',
    h1: 'Cucina tipica brianzola, dal 1953 a Montevecchia',
    lead: 'Nati come trattoria di famiglia, oggi ristorante nel Parco del Curone.',
    hero: { file: 'la-cucina-hero', alt: 'Un secondo di carne con la polenta, servito al Passone' },
    introTitolo: 'Radici brianzole, curiosità per il nuovo.',
    introTesto: 'Ricette della tradizione locale, pasta fatta in casa e ingredienti scelti con cura, con un menù che cambia seguendo le stagioni.',
    numeri: [['1953', 'l’anno della trattoria'], ['In casa', 'pasta e giardiniera'], ['Stagioni', 'un menù che cambia']],
    fasce: [
      { occhiello: 'La storia', titolo: 'Una trattoria di famiglia, dal 1953', testo: 'La storia comincia con Nonna Elvira e Nonno Franco, e la famiglia Cogliati la continua ogni giorno in sala e in cucina.', foto: chi('la-storia-hero'), larghezza: 694, altezza: 600, alt: 'La trattoria in una foto d’epoca in bianco e nero' },
      { occhiello: 'Nel piatto', titolo: 'Polenta rustica, luganega, formaggini', testo: 'Il risottino con la luganega, l’ossobuco con la polenta rustica, i salumi con i formaggini di Montevecchia: i piatti cambiano con il menù.', foto: `/img/matrimoni/cibi-e-bevande-hero${N}`, larghezza: 694, altezza: 600, alt: 'Salumi e carni con due bottiglie di vino del Passonino' },
    ],
    galleriaTitolo: 'Dalla cucina alla tavola',
    galleria: [
      { file: 'galleria-agnello-polenta', alt: 'Un secondo di carne con la polenta' },
      { file: 'galleria-gnocchi-zucca', alt: 'Gnocchi di zucca' },
      { file: 'galleria-famiglia-brigata', alt: 'La famiglia e la brigata in una foto storica in bianco e nero' },
      { file: 'galleria-piatto-baccala', alt: 'Sfoglia croccante con verdure e salsa' },
      { file: 'galleria-bancone-storico', alt: 'Il bancone storico in bianco e nero' },
      { file: 'galleria-insalata-radicchio', alt: 'Insalata di radicchio' },
      { file: 'galleria-montevecchia-dall-alto', alt: 'Montevecchia dall’alto in una foto in bianco e nero' },
      { file: 'galleria-dolce-frutti-di-bosco', alt: 'Dolce con frutti di bosco e fragole' },
      { file: 'galleria-cantina-tavolo', alt: 'La cantina con il tavolo di degustazione' },
    ],
  },
  vicino: {
    slug: 'ristorante-vicino-a-merate-e-vimercate',
    title: 'Ristorante vicino a Merate e Vimercate · Ristorante Passone',
    descrizione: 'Un ristorante in collina vicino a Merate, Casatenovo e Vimercate: cucina brianzola di stagione, parcheggio nel verde e parco con area giochi.',
    occhiello: 'Merate · Casatenovo · Vimercate',
    h1: 'Il ristorante in collina, vicino a casa',
    lead: 'Da Merate, Casatenovo e Vimercate si sale a Montevecchia, nel verde del Parco del Curone.',
    hero: { file: 'il-ristorante-hero', alt: 'Il Ristorante Passone visto dalla strada, sulla collina di Montevecchia' },
    introTitolo: 'Vicino, ma già fuori porta.',
    introTesto: 'Pranzi e cene in collina, senza fare tanta strada. Un parco da passeggiare e una cucina che segue le stagioni.',
    numeri: [['Parcheggio', 'nel verde'], ['Sale', 'per due o per tanti'], ['Parco', 'con area giochi']],
    fasce: [
      { occhiello: 'Come arrivare', titolo: 'Parcheggi e sei al Passone', testo: 'Siamo in Via del Pertevano 10, a Montevecchia. Il parcheggio è nel verde, con accesso diretto al ristorante.', foto: chi('galleria-viale-parcheggio'), larghezza: 450, altezza: 600, alt: 'Il viale alberato verso il parcheggio' },
      { occhiello: 'Le sale', titolo: 'Una sala per ogni occasione', testo: 'Dalla cena per due al pranzo con tutta la famiglia: sale luminose, travi a vista e, d’estate, i terrazzini.', foto: chi('sala-quattro-stagioni-hero'), larghezza: 694, altezza: 600, alt: 'La sala Quattro Stagioni con le vetrate sul verde' },
    ],
    galleriaTitolo: 'Uno sguardo al ristorante e al parco',
    galleria: [
      { file: 'galleria-ingresso-cancello', alt: 'L’ingresso del ristorante con il cancello verde' },
      { file: 'galleria-ingresso-scalone', alt: 'L’ingresso con lo scalone e il bancone' },
      { file: 'galleria-sala-zodiaco', alt: 'Una tavola della sala dello Zodiaco' },
      { file: 'galleria-parco-scalinata', alt: 'Il prato del parco con la scalinata' },
      { file: 'galleria-colline-autunno', alt: 'Le colline di Montevecchia in autunno' },
      { file: 'galleria-piatto-gamberi', alt: 'Un piatto con i gamberi' },
      { file: 'galleria-area-giochi', alt: 'L’area giochi per i bambini' },
      { file: 'il-portico-01', alt: 'Il portico con i tavoli apparecchiati' },
    ],
  },
  giardino: {
    slug: 'ristorante-con-giardino-brianza',
    title: 'Ristorante con giardino in Brianza · Ristorante Passone',
    descrizione: 'Un ristorante con giardino in Brianza, a Montevecchia: parco con roseto e giochi d’acqua, spazio giochi per i bambini e tavoli all’aperto.',
    occhiello: 'Ristorante con giardino',
    h1: 'Un ristorante con giardino in Brianza',
    lead: 'Un parco da passeggiare, con roseto, giochi d’acqua e uno spazio per i bambini.',
    hero: { file: 'il-parco-e-i-giardini-hero', alt: 'Il giardino all’italiana del Passone' },
    introTitolo: 'Prima il pranzo, poi due passi nel parco.',
    introTesto: 'Il roseto, l’acqua della sorgente, i prati e gli alberi: al Passone il giardino fa parte della giornata.',
    numeri: [['Roseto', 'e giochi d’acqua'], ['Area giochi', 'per i bambini'], ['Parcheggio', 'nel verde']],
    fasce: [
      { occhiello: 'Per i bambini', titolo: 'Uno spazio giochi nel verde', testo: 'Mentre i grandi finiscono il caffè, i bambini hanno lo scivolo e un prato dove correre.', foto: chi('galleria-area-giochi'), larghezza: 450, altezza: 600, alt: 'L’area giochi con lo scivolo' },
      { occhiello: 'All’aperto', titolo: 'Tavoli sul terrazzino e sotto il portico', testo: 'Con la bella stagione si mangia fuori: sui terrazzini affacciati sul giardino o sotto le arcate del portico.', foto: `/img/matrimoni/aperitivi-terrazzini${N}`, larghezza: 900, altezza: 774, alt: 'I tavoli del terrazzino sotto gli ombrelloni, davanti al verde' },
    ],
    galleriaTitolo: 'Il parco e i giardini',
    galleria: [
      { file: 'galleria-giardino-all-italiana', alt: 'Il giardino all’italiana con le siepi basse' },
      { file: 'galleria-rose', alt: 'Le rose del roseto' },
      { file: 'galleria-giochi-d-acqua', alt: 'I giochi d’acqua della sorgente' },
      { file: 'galleria-prato-alberi', alt: 'Il prato del parco tra gli alberi' },
      { file: 'galleria-tavoli-nel-bosco', alt: 'Tavoli all’ombra degli alberi' },
      { file: 'galleria-statua', alt: 'Una statua tra il verde del giardino' },
      { file: 'galleria-cancello-giardino', alt: 'Il cancello del giardino tra le siepi' },
      { file: 'galleria-parco-scalinata', alt: 'Il prato del parco con la scalinata' },
    ],
  },
  romantica: {
    slug: 'cena-romantica-brianza',
    title: 'Cena romantica in Brianza · Ristorante Passone · Montevecchia',
    descrizione: 'Una cena romantica sulle colline della Brianza, a Montevecchia: sale curate, candele, terrazzini d’estate e una cucina che segue le stagioni.',
    occhiello: 'Cena per due',
    h1: 'Una cena romantica sulle colline della Brianza',
    lead: 'Sale curate, candele e una cucina di stagione, a Montevecchia.',
    hero: { file: 'sala-torce-02', alt: 'Una tavola con il candelabro davanti all’affresco' },
    introTitolo: 'Una sera per voi due.',
    introTesto: 'Un anniversario, una ricorrenza o una sera senza motivo: raccontateci l’occasione e pensiamo al tavolo.',
    numeri: [['Candele', 'e tavole curate'], ['Stagioni', 'un menù che cambia'], ['Cantina', 'per scegliere il vino']],
    fasce: [
      { occhiello: 'D’estate', titolo: 'Sui terrazzini, a lume di candela', testo: 'Due terrazzini affacciati sul verde del giardino, per cenare all’aperto sotto le stelle.', foto: chi('i-terrazzini-04'), larghezza: 450, altezza: 600, alt: 'La tavola del terrazzino con la candela' },
      { occhiello: 'Tutto l’anno', titolo: 'Sale calde, travi e soffitti dipinti', testo: 'La sala dello Zodiaco con il soffitto dipinto, la Quattro Stagioni con le finestre sul giardino: ogni sala ha il suo carattere.', foto: chi('sala-zodiaco-hero'), larghezza: 694, altezza: 600, alt: 'La sala dello Zodiaco apparecchiata' },
    ],
    galleriaTitolo: 'L’atmosfera del Passone',
    galleria: [
      { file: 'il-portico-06', alt: 'Una tavola a lume di candela sotto il portico' },
      { file: 'il-portico-04', alt: 'La candela sulla tavola apparecchiata' },
      { file: 'sala-zodiaco-04', alt: 'Un tavolo con i fiori nella sala dello Zodiaco' },
      { file: 'galleria-dolce-cioccolato', alt: 'Dolce al cioccolato con gelato e arancia' },
      { file: 'sala-ovale-02', alt: 'Le candele all’ingresso della sala Ovale' },
      { file: 'galleria-cantina-volta', alt: 'La cantina a volta' },
      { file: 'sala-quattro-stagioni-06', alt: 'La mise en place della sala Quattro Stagioni' },
    ],
  },
} satisfies Record<string, Campagna>;
