// Serate passate scritte nel codice, che si aggiungono a quelle del foglio (15/12/2026): servono a
// riempire il carosello «Le serate passate» finché l'archivio del foglio è corto. Se il foglio ha una
// serata con lo stesso slug, vale quella del foglio.
// - Le serate 2026 (Mare di Settembre, Grill, Asparagi, Patanegra): menù dai Word della cartella
//   «Cene a tema 2026» del Drive, foto dalle grafiche della campagna ritagliate senza scritte.
//   Allergeni come nei Word; dove il Word non li ha, non sono indicati.
import type { SerataPassata } from '../lib/cene';

export const SERATE_PASSATE_SITO: (SerataPassata & { avviso?: string })[] = [
  {
    codice: 'sito-mare-2026', data: '2026-09-18',
    nome: 'Il Mare di Settembre', slug: 'il-mare-di-settembre',
    descrizione: 'Un aperitivo e quattro portate di mare, ognuna con il suo vino. Con il bel tempo, in giardino.',
    prezzo: '80 € a persona, vini in abbinamento e caffè inclusi', cantina: '', foto: '/img/cene-a-tema/serata-mare-settembre-2026-ristorante-passone-montevecchia-card.webp',
    menu: [
      { portata: 'Aperitivo', piatto: 'Crostino con burro di Montevecchia montato e acciuga del Cantabrico «Fredo» (1, 4, 7); Zuppetta di zucca e paprika con polpo arrostito (4, 9, 12)', vino: 'Metodo Classico «Ivan», Dante Rivetti' },
      { portata: 'Antipasto', piatto: '«Pizza» di gambero: carpaccio di gambero viola «Don Gambero» con salsa al datterino, bufala e crumble al basilico (1, 2, 7, 8)', vino: 'Arneis delle Langhe, Traversa' },
      { portata: 'Primo', piatto: 'Cannolo ripieno di baccalà con salsa alle vongole di Rimini (1, 3, 4, 7, 9, 12)', vino: 'Soave «San Vincenzo», Anselmi' },
      { portata: 'Secondo', piatto: 'Carpaccio di salmone scottato con crema di patate ed emulsione all’aneto (4)', vino: 'Lugana «Brolettino», Cà dei Frati' },
      { portata: 'Dessert', piatto: 'Meringata scomposta al limone: crumble di mandorla, crema al limone e meringa all’italiana (1, 3, 7, 8)', vino: 'Moscato d’Asti, Gatti Piero' },
    ],
  },
  {
    codice: 'sito-grill-2026', data: '2026-06-19',
    nome: 'Il Grill e i Vini del Mondo', slug: 'il-grill-e-i-vini-del-mondo',
    descrizione: 'Cinque portate passate per la brace, ognuna con un vino da un paese diverso. Con il bel tempo, in giardino.',
    prezzo: '80 € a persona, vini in abbinamento e caffè inclusi', cantina: '', foto: '/img/cene-a-tema/serata-grill-2026-ristorante-passone-montevecchia-card.webp',
    menu: [
      { portata: 'Per iniziare', piatto: 'Tartare affumicata con zabaione alla senape e cipolle di Tropea grigliate (1, 3, 10, 12)', vino: 'Riesling, Louis Guntrum (Germania)' },
      { portata: 'Antipasto', piatto: 'Pollo marinato al curry su insalatina di agrumi e salsa allo yogurt (6, 7)', vino: 'Sauvignon Blanc «Marlborough», Greywacke (Nuova Zelanda)' },
      { portata: 'Primo', piatto: 'Pacchero ripieno di ricotta, pane e melanzane scottato al barbecue su salsa di pomodoro e basilico (1, 7, 8)', vino: 'Gaia Malbec 2023, Domaine Bousquet (Argentina)' },
      { portata: 'Secondo', piatto: 'Tender strip di cervo alle erbe su purè di patate americane e salsa di ciliegie (6, 7, 12)', vino: 'Cabernet Sauvignon 2021, Los Vascos (Cile)' },
      { portata: 'Dessert', piatto: 'Ananas glassato al rhum con sorbetto all’ananas', vino: 'Cocktail «Dark and Stormy»' },
    ],
  },
  {
    codice: 'sito-asparagi-2026', data: '2026-05-15',
    nome: 'Gli Asparagi e i Vini di Villa Russiz', slug: 'gli-asparagi-e-i-vini-di-villa-russiz',
    descrizione: 'Gli asparagi di Mezzago, di Albenga e di stagione in cinque portate, con i vini del Collio di Fondazione Villa Russiz.',
    prezzo: '70 € a persona, vini in abbinamento e caffè inclusi', cantina: 'Villa Russiz', foto: '/img/cene-a-tema/serata-asparagi-2026-ristorante-passone-montevecchia-card.webp',
    menu: [
      { portata: 'Per iniziare', piatto: 'Polentina ricca con asparagi misti e speck tirolese', vino: 'Spumante Brut «Libeamour», ribolla gialla' },
      { portata: 'Tris di antipasti', piatto: 'Ovetto bio con asparago di Mezzago e pecorino romano; Tartare di fassona, asparagi verdi e crema al tuorlo; Sfogliatina di asparago viola e pancetta', vino: 'Rosé IGT Venezia Giulia, merlot' },
      { portata: 'Primo', piatto: 'Riso Acquerello mantecato agli asparagi rosa di Mezzago, Parmigiano e culatello croccante', vino: 'Pinot Grigio DOC Collio' },
      { portata: 'Secondo', piatto: 'Involtino di branzino e asparagi viola di Albenga su purè di patate e olio all’aneto', vino: 'Sauvignon DOC Collio' },
      { portata: 'Dessert', piatto: 'Panna cotta agli asparagi verdi e mango', vino: 'Sauvignon «De la Tour» DOC Collio' },
    ],
  },
  {
    codice: 'sito-patanegra-2026', data: '2026-02-27',
    nome: 'Il Patanegra e i Vini Spagnoli', slug: 'il-patanegra-e-i-vini-spagnoli',
    descrizione: 'Una notte ibérica: il patanegra tagliato al coltello, le tapas e quattro portate, con i vini di Marqués de Cáceres e Marqués de Riscal.',
    prezzo: '80 € a persona, vini in abbinamento e caffè inclusi', cantina: '', foto: '/img/cene-a-tema/serata-patanegra-2026-ristorante-passone-montevecchia-card.webp',
    menu: [
      { portata: 'Per iniziare', piatto: 'Patanegra bellota 100% ibérico tagliato al coltello dal cortador', vino: '' },
      { portata: 'Tapas', piatto: '«Matrimonio» di acciuga marinata e sottolio; Chorizo e peperone piquillo; Polpo e maionese alla paprika affumicata', vino: 'Rueda (verdejo), Marqués de Cáceres' },
      { portata: 'Antipasto di salumi iberici', piatto: 'Paleta ibérica cotta alla brace; Lardo 100% ibérico', vino: 'Finca Montico (verdejo), Marqués de Riscal' },
      { portata: 'Primo', piatto: 'Tagliolini al ragù di pluma ibérica con queso reserva', vino: 'Ecológico (tempranillo e graciano), Marqués de Cáceres' },
      { portata: 'Secondo', piatto: 'Guancetta brasata con salsa al peperone piquillo e tortilla de patatas', vino: 'Marqués de Riscal Reserva (tempranillo e graciano)' },
      { portata: 'Dolce', piatto: 'Cubo di crema catalana; Torta di Santiago alle mandorle', vino: 'Pedro Ximénez «Don Zoilo» 15 anni, Williams & Humbert' },
    ],
  },
];
