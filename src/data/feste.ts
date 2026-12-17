// ═══════════════════════════════════════════════════════════════════════
// Pagine delle feste dell'anno: /natale/, /capodanno/, … (indirizzi fissi, senza anno: FESTE in
// navigazione.ts). Richiesta del 17/12/2026: pagine semplici come il menù alla carta, con il modulo
// per prenotare, il telefono e WhatsApp. Non stanno nei menù: ci si arriva da banner e popup.
//
// OGNI ANNO si aggiorna la voce della festa qui sotto (data, menù, prezzi, foto); l'indirizzo resta.
// Una festa senza `menu` mostra «menù in arrivo» con i contatti e resta in noindex.
//
// Fonti 2026: Natale dal sito attuale (ristorantepassone.it/menu-natale.htm), Ultimo dell'anno da
// 20. Campagne/2026/12. Ultimo dell'anno 31-12/cena.json. Allergeni come nelle campagne: a ogni
// nuovo menù si fanno confermare dalla cucina prima di pubblicare.
// ═══════════════════════════════════════════════════════════════════════

export interface PiattoFesta { nome: string; allergeni: number[] }
export interface PortataFesta { titolo: string; piatti: PiattoFesta[] }
export interface Festa {
  slug: string;
  nome: string;                 // «Natale»
  titolo: string;               // H1
  occhiello: string;
  lead: string;
  /** aaaa-mm-gg, per il modulo e per il popup */
  data?: string;
  quando?: string;              // «Venerdì 25 dicembre 2026 · pranzo»
  foto?: { file: string; alt: string };
  menu?: PortataFesta[];
  inclusi?: string[];
  prezzi?: [string, string][];  // [prezzo, cosa]
  bambini?: { piatti: PiattoFesta[]; prezzo: string; nota?: string };
  /** scelta da fare nel modulo, es. sala con o senza musica */
  scelta?: { etichetta: string; opzioni: string[] };
}

/** «Tortino … (1,3,7)» → { nome, allergeni } */
const p = (testo: string): PiattoFesta => {
  const m = testo.match(/^(.*?)\s*\(([\d,\s]+)\)+\s*$/);
  return m ? { nome: m[1].trim(), allergeni: m[2].split(',').map((n) => Number(n.trim())).filter(Boolean) } : { nome: testo.trim(), allergeni: [] };
};
const portata = (titolo: string, ...piatti: string[]): PortataFesta => ({ titolo, piatti: piatti.map(p) });

const IN_ARRIVO = (nome: string): Pick<Festa, 'lead'> => ({
  lead: `Il menù di ${nome} lo pubblichiamo qualche settimana prima. Intanto puoi chiederci un tavolo: ti richiamiamo noi.`,
});

export const FESTE_DATI: Festa[] = [
  {
    slug: 'natale', nome: 'Natale', titolo: 'Il pranzo di Natale', occhiello: 'Natale 2026 · Pranzo',
    lead: 'Il pranzo di Natale al Passone, con il camino acceso e il menù delle feste della nostra cucina.',
    data: '2026-12-25', quando: 'Venerdì 25 dicembre 2026 · pranzo',
    foto: { file: 'natale', alt: 'Il camino acceso nella sala del Passone' },
    menu: [
      portata('Per iniziare', 'Insalata russa con tataki di tonno (3,4,6,10)', 'Pan brioche con il nostro paté delle feste (1,3,7,12)', 'Hummus di zucca e cavolo nero'),
      portata('Antipasto', 'Tortino di funghi con pulled pork di maiale mantovano, crauti all’agro e salsa di peperoni piquillo (1,3,6,7,9,10,12)'),
      portata('Primi piatti', 'Risottino mantecato con filetto di salmone affumicato e burro all’aneto (4,7,9,12)', 'Ravioli di farina di castagne ripieni di ricotta con crema al Piave Dop, crumble allo speck e noci (1,3,7,8,9,12)'),
      portata('Secondi piatti', 'Filetto di branzino su crema di yuca e olio al rosmarino (1,4)', 'Sorbetto agli agrumi', 'Rotolo di cappone ripieno con salsa al melograno e patate duchessa (1,3,6,7,8,12)'),
      portata('Dessert', 'Dolce fantasia di Natale (1,3,7,8)'),
    ],
    inclusi: ['Caffè', 'Acqua e vini di nostra selezione'],
    prezzi: [['€ 100', 'a persona']],
    bambini: { piatti: ['Antipasto di salumi', 'Gnocchetti fatti in casa al ragù (1,3,7)', 'Cotoletta di vitello con patatine (1,3,9)', 'Gelato (7)'].map(p), prezzo: '€ 50 a bambino' },
  },
  {
    slug: 'capodanno', nome: 'Ultimo dell’anno', titolo: 'Il cenone dell’Ultimo dell’anno', occhiello: 'San Silvestro 2026 · Cena',
    lead: 'Salutiamo il 2026 insieme: cena di San Silvestro, brindisi di mezzanotte e cotechino con le lenticchie.',
    data: '2026-12-31', quando: 'Giovedì 31 dicembre 2026 · dalle 20.30',
    foto: { file: 'capodanno', alt: 'Due calici di bollicine con le luci dorate della festa' },
    menu: [
      portata('Per iniziare', 'Crostone con luganega e crema allo zafferano (1,7,9,12)', 'Cheesecake di fassona piemontese, furmagèt e crumble al rosmarino (1,7)'),
      portata('Antipasto', 'Tortino di baccalà con tartare di mazzancolla siciliana, crema di zucca e olio all’astice (1,2,3,4,7,9)'),
      portata('Primi piatti', 'Risottino mantecato alla crema di foie gras e mele golden (7,9,12)', 'Tortelloni fatti in casa al burro di nocciola e crumble di culatello (1,3,7,8,9)'),
      portata('Secondo piatto', 'Filetto di patanegra con salsa al lagrein e purè di patate al tartufo nero (6,7,9,10,12)'),
      portata('Dessert', 'Ultimo dessert dell’anno (1,3,7,8)'),
      portata('Dopo la mezzanotte', 'Cotechino con lenticchie di Castelluccio di Norcia (12)'),
    ],
    inclusi: ['Caffè', 'Acqua e vini di nostra selezione'],
    prezzi: [['€ 100', 'a persona, sala senza musica'], ['€ 120', 'a persona, sala con musica dal vivo']],
    bambini: { piatti: ['Antipasto di salumi', 'Gnocchetti fatti in casa al ragù (1,3,7,9,12)', 'Cotoletta di vitello con patatine (1,3,7)', 'Gelato misto (7)'].map(p), prezzo: '€ 50 a bambino', nota: 'Solo nelle sale senza musica.' },
    scelta: { etichetta: 'Sala', opzioni: ['Senza musica', 'Con musica dal vivo'] },
  },
  { slug: 'san-valentino', nome: 'San Valentino', titolo: 'San Valentino al Passone', occhiello: 'San Valentino · 14 febbraio', ...IN_ARRIVO('San Valentino') },
  { slug: 'festa-della-donna', nome: 'Festa della donna', titolo: 'La festa della donna al Passone', occhiello: 'Festa della donna · 8 marzo', ...IN_ARRIVO('Festa della donna') },
  { slug: 'pasqua', nome: 'Pasqua', titolo: 'Il pranzo di Pasqua', occhiello: 'Pasqua · Pranzo', ...IN_ARRIVO('Pasqua') },
  { slug: 'festa-della-mamma', nome: 'Festa della mamma', titolo: 'La festa della mamma al Passone', occhiello: 'Festa della mamma · Pranzo', ...IN_ARRIVO('Festa della mamma') },
  { slug: 'ferragosto', nome: 'Ferragosto', titolo: 'Ferragosto al Passone', occhiello: 'Ferragosto · 15 agosto', ...IN_ARRIVO('Ferragosto') },
  { slug: 'santo-stefano', nome: 'Santo Stefano', titolo: 'Il pranzo di Santo Stefano', occhiello: 'Santo Stefano · 26 dicembre', ...IN_ARRIVO('Santo Stefano') },
];

export const festaDi = (slug: string) => FESTE_DATI.find((f) => f.slug === slug);

// ─── Inglese (17/12/2026): stessi allergeni, testi tradotti. Da rivedere a ogni nuovo menù. ───
const IN_ARRIVO_EN = (nome: string) => `We publish the ${nome} menu a few weeks beforehand. In the meantime you can ask us for a table: we will call you back.`;
const FESTE_EN: Record<string, Partial<Festa>> = {
  natale: {
    nome: 'Christmas', titolo: 'Christmas lunch', occhiello: 'Christmas 2026 · Lunch',
    lead: 'Christmas lunch at the Passone, with the fire lit and our kitchen’s festive menu.',
    quando: 'Friday 25 December 2026 · lunch',
    foto: { file: 'natale', alt: 'The fire lit in the Passone dining room' },
    menu: [
      portata('To begin', 'Russian salad with tuna tataki (3,4,6,10)', 'Brioche bread with our festive pâté (1,3,7,12)', 'Pumpkin and cavolo nero hummus'),
      portata('Starter', 'Mushroom flan with Mantuan pulled pork, sour sauerkraut and piquillo pepper sauce (1,3,6,7,9,10,12)'),
      portata('First courses', 'Creamy risotto with smoked salmon fillet and dill butter (4,7,9,12)', 'Chestnut-flour ravioli filled with ricotta, with Piave PDO cheese cream, speck crumble and walnuts (1,3,7,8,9,12)'),
      portata('Main courses', 'Sea bass fillet on yuca cream with rosemary oil (1,4)', 'Citrus sorbet', 'Stuffed capon roll with pomegranate sauce and duchess potatoes (1,3,6,7,8,12)'),
      portata('Dessert', 'Christmas dessert fantasy (1,3,7,8)'),
    ],
    inclusi: ['Coffee', 'Water and wines of our selection'],
    prezzi: [['€100', 'per person']],
    bambini: { piatti: ['Cured meat platter', 'Homemade gnocchetti with ragù (1,3,7)', 'Veal cutlet with chips (1,3,9)', 'Ice cream (7)'].map(p), prezzo: '€50 per child' },
  },
  capodanno: {
    nome: 'New Year’s Eve', titolo: 'New Year’s Eve dinner', occhiello: 'New Year’s Eve 2026 · Dinner',
    lead: 'Let’s say goodbye to 2026 together: New Year’s Eve dinner, a midnight toast and cotechino with lentils.',
    quando: 'Thursday 31 December 2026 · from 8.30 pm',
    foto: { file: 'capodanno', alt: 'Two glasses of bubbly with the golden lights of the party' },
    menu: [
      portata('To begin', 'Crostone with luganega sausage and saffron cream (1,7,9,12)', 'Piedmontese Fassona beef cheesecake, furmagèt cheese and rosemary crumble (1,7)'),
      portata('Starter', 'Salt cod flan with Sicilian prawn tartare, pumpkin cream and lobster oil (1,2,3,4,7,9)'),
      portata('First courses', 'Creamy risotto with foie gras cream and golden apples (7,9,12)', 'Homemade tortelloni with brown hazelnut butter and culatello crumble (1,3,7,8,9)'),
      portata('Main course', 'Pata negra pork fillet with Lagrein sauce and black truffle mashed potatoes (6,7,9,10,12)'),
      portata('Dessert', 'The last dessert of the year (1,3,7,8)'),
      portata('After midnight', 'Cotechino with Castelluccio di Norcia lentils (12)'),
    ],
    inclusi: ['Coffee', 'Water and wines of our selection'],
    prezzi: [['€100', 'per person, room without music'], ['€120', 'per person, room with live music']],
    bambini: { piatti: ['Cured meat platter', 'Homemade gnocchetti with ragù (1,3,7,9,12)', 'Veal cutlet with chips (1,3,7)', 'Mixed ice cream (7)'].map(p), prezzo: '€50 per child', nota: 'Only in the rooms without music.' },
    scelta: { etichetta: 'Room', opzioni: ['Without music', 'With live music'] },
  },
  'san-valentino': { nome: 'Valentine’s Day', titolo: 'Valentine’s Day at the Passone', occhiello: 'Valentine’s Day · 14 February', lead: IN_ARRIVO_EN('Valentine’s Day') },
  'festa-della-donna': { nome: 'Women’s Day', titolo: 'Women’s Day at the Passone', occhiello: 'Women’s Day · 8 March', lead: IN_ARRIVO_EN('Women’s Day') },
  pasqua: { nome: 'Easter', titolo: 'Easter lunch', occhiello: 'Easter · Lunch', lead: IN_ARRIVO_EN('Easter') },
  'festa-della-mamma': { nome: 'Mother’s Day', titolo: 'Mother’s Day at the Passone', occhiello: 'Mother’s Day · Lunch', lead: IN_ARRIVO_EN('Mother’s Day') },
  ferragosto: { nome: 'Ferragosto', titolo: 'Ferragosto at the Passone', occhiello: 'Ferragosto · 15 August', lead: IN_ARRIVO_EN('Ferragosto') },
  'santo-stefano': { nome: 'St Stephen’s Day', titolo: 'St Stephen’s Day lunch', occhiello: 'St Stephen’s Day · 26 December', lead: IN_ARRIVO_EN('St Stephen’s Day') },
};
/** La festa nella lingua della pagina */
export const festaIn = (festa: Festa, lingua: 'it' | 'en'): Festa => lingua === 'en' ? { ...festa, ...FESTE_EN[festa.slug] } : festa;
