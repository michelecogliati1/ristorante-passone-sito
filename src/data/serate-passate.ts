// Serate passate scritte nel codice, che si aggiungono a quelle del foglio (15/12/2026): servono a
// riempire il carosello «Le serate passate» finché l'archivio del foglio è corto. Se il foglio ha una
// serata con lo stesso slug, vale quella del foglio.
// - Le serate 2026 (Mare di Settembre, Grill, Asparagi, Patanegra): menù dai Word della cartella
//   «Cene a tema 2026» del Drive, foto dalle grafiche della campagna ritagliate senza scritte.
//   Allergeni come nei Word; dove il Word non li ha, non sono indicati.
// - Testi inglesi (en) scritti a mano il 17/12/2026: queste serate non passano dal foglio.
import type { SerataPassata } from '../lib/cene';

export const SERATE_PASSATE_SITO: (SerataPassata & { avviso?: string })[] = [
  {
    codice: 'sito-mare-2026', data: '2026-09-18',
    nome: 'Il Mare di Settembre', slug: 'il-mare-di-settembre',
    descrizione: 'Un aperitivo e quattro portate di mare, ognuna con il suo vino. Con il bel tempo, in giardino.',
    prezzo: '80 € a persona, vini in abbinamento e caffè inclusi', cantina: '', foto: '',
    menu: [
      { portata: 'Aperitivo', piatto: 'Crostino con burro di Montevecchia montato e acciuga del Cantabrico «Fredo» (1, 4, 7); Zuppetta di zucca e paprika con polpo arrostito (4, 9, 12)', vino: 'Metodo Classico «Ivan», Dante Rivetti' },
      { portata: 'Antipasto', piatto: '«Pizza» di gambero: carpaccio di gambero viola «Don Gambero» con salsa al datterino, bufala e crumble al basilico (1, 2, 7, 8)', vino: 'Arneis delle Langhe, Traversa' },
      { portata: 'Primo', piatto: 'Cannolo ripieno di baccalà con salsa alle vongole di Rimini (1, 3, 4, 7, 9, 12)', vino: 'Soave «San Vincenzo», Anselmi' },
      { portata: 'Secondo', piatto: 'Carpaccio di salmone scottato con crema di patate ed emulsione all’aneto (4)', vino: 'Lugana «Brolettino», Cà dei Frati' },
      { portata: 'Dessert', piatto: 'Meringata scomposta al limone: crumble di mandorla, crema al limone e meringa all’italiana (1, 3, 7, 8)', vino: 'Moscato d’Asti, Gatti Piero' },
    ],
    en: {
      nome: 'The Sea in September',
      descrizione: 'An aperitif and four seafood courses, each with its own wine. In the garden, weather permitting.',
      menu: [
        { portata: 'Aperitif', piatto: 'Crostino with whipped Montevecchia butter and «Fredo» Cantabrian anchovy (1, 4, 7); Pumpkin and paprika soup with roast octopus (4, 9, 12)', vino: 'Metodo Classico «Ivan», Dante Rivetti' },
        { portata: 'Starter', piatto: 'Prawn «pizza»: carpaccio of «Don Gambero» purple prawn with datterino tomato sauce, buffalo mozzarella and basil crumble (1, 2, 7, 8)', vino: 'Arneis delle Langhe, Traversa' },
        { portata: 'First course', piatto: 'Cannolo filled with salt cod and Rimini clam sauce (1, 3, 4, 7, 9, 12)', vino: 'Soave «San Vincenzo», Anselmi' },
        { portata: 'Main course', piatto: 'Seared salmon carpaccio with potato cream and dill emulsion (4)', vino: 'Lugana «Brolettino», Cà dei Frati' },
        { portata: 'Dessert', piatto: 'Deconstructed lemon meringue: almond crumble, lemon cream and Italian meringue (1, 3, 7, 8)', vino: 'Moscato d’Asti, Gatti Piero' },
      ],
    },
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
    en: {
      nome: 'The Grill and Wines of the World',
      descrizione: 'Five courses from the grill, each with a wine from a different country. In the garden, weather permitting.',
      menu: [
        { portata: 'To start', piatto: 'Smoked tartare with mustard zabaglione and grilled Tropea onions (1, 3, 10, 12)', vino: 'Riesling, Louis Guntrum (Germany)' },
        { portata: 'Starter', piatto: 'Curry-marinated chicken on a citrus salad with yoghurt sauce (6, 7)', vino: 'Sauvignon Blanc «Marlborough», Greywacke (New Zealand)' },
        { portata: 'First course', piatto: 'Paccheri filled with ricotta, bread and aubergine, seared on the barbecue, on tomato and basil sauce (1, 7, 8)', vino: 'Gaia Malbec 2023, Domaine Bousquet (Argentina)' },
        { portata: 'Main course', piatto: 'Herb-crusted venison tender strip on sweet potato purée with cherry sauce (6, 7, 12)', vino: 'Cabernet Sauvignon 2021, Los Vascos (Chile)' },
        { portata: 'Dessert', piatto: 'Rum-glazed pineapple with pineapple sorbet', vino: '«Dark and Stormy» cocktail' },
      ],
    },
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
    en: {
      nome: 'Asparagus and the Wines of Villa Russiz',
      descrizione: 'Asparagus from Mezzago, from Albenga and in season, in five courses, with the Collio wines of Fondazione Villa Russiz.',
      menu: [
        { portata: 'To start', piatto: 'Creamy polenta with mixed asparagus and Tyrolean speck', vino: 'Spumante Brut «Libeamour», ribolla gialla' },
        { portata: 'Trio of starters', piatto: 'Organic egg with Mezzago asparagus and pecorino romano; Fassona beef tartare, green asparagus and egg yolk cream; Purple asparagus and pancetta puff pastry', vino: 'Rosé IGT Venezia Giulia, merlot' },
        { portata: 'First course', piatto: 'Acquerello risotto with Mezzago pink asparagus, Parmigiano and crispy culatello', vino: 'Pinot Grigio DOC Collio' },
        { portata: 'Main course', piatto: 'Sea bass and Albenga purple asparagus roll on mashed potato with dill oil', vino: 'Sauvignon DOC Collio' },
        { portata: 'Dessert', piatto: 'Green asparagus and mango panna cotta', vino: 'Sauvignon «De la Tour» DOC Collio' },
      ],
    },
  },
  {
    codice: 'sito-patanegra-2026', data: '2026-02-27',
    nome: 'Il Patanegra e i Vini Spagnoli', slug: 'il-patanegra-e-i-vini-spagnoli',
    descrizione: 'Una notte ibérica: il patanegra tagliato al coltello, le tapas e quattro portate, con i vini di Marqués de Cáceres e Marqués de Riscal.',
    prezzo: '80 € a persona, vini in abbinamento e caffè inclusi', cantina: '', foto: '/img/cene-a-tema/serata-patanegra-taglio-ristorante-passone-montevecchia-card.webp',
    menu: [
      { portata: 'Per iniziare', piatto: 'Patanegra bellota 100% ibérico tagliato al coltello dal cortador', vino: '' },
      { portata: 'Tapas', piatto: '«Matrimonio» di acciuga marinata e sottolio; Chorizo e peperone piquillo; Polpo e maionese alla paprika affumicata', vino: 'Rueda (verdejo), Marqués de Cáceres' },
      { portata: 'Antipasto di salumi iberici', piatto: 'Paleta ibérica cotta alla brace; Lardo 100% ibérico', vino: 'Finca Montico (verdejo), Marqués de Riscal' },
      { portata: 'Primo', piatto: 'Tagliolini al ragù di pluma ibérica con queso reserva', vino: 'Ecológico (tempranillo e graciano), Marqués de Cáceres' },
      { portata: 'Secondo', piatto: 'Guancetta brasata con salsa al peperone piquillo e tortilla de patatas', vino: 'Marqués de Riscal Reserva (tempranillo e graciano)' },
      { portata: 'Dolce', piatto: 'Cubo di crema catalana; Torta di Santiago alle mandorle', vino: 'Pedro Ximénez «Don Zoilo» 15 anni, Williams & Humbert' },
    ],
    en: {
      nome: 'Pata Negra and Spanish Wines',
      descrizione: 'An Iberian night: pata negra carved by hand, tapas and four courses, with the wines of Marqués de Cáceres and Marqués de Riscal.',
      menu: [
        { portata: 'To start', piatto: '100% Iberian bellota pata negra, carved by hand by the cortador', vino: '' },
        { portata: 'Tapas', piatto: '«Matrimonio» of marinated and oil-cured anchovies; Chorizo and piquillo pepper; Octopus with smoked paprika mayonnaise', vino: 'Rueda (verdejo), Marqués de Cáceres' },
        { portata: 'Iberian charcuterie', piatto: 'Chargrilled paleta ibérica; 100% Iberian lardo', vino: 'Finca Montico (verdejo), Marqués de Riscal' },
        { portata: 'First course', piatto: 'Tagliolini with pluma ibérica ragù and queso reserva', vino: 'Ecológico (tempranillo and graciano), Marqués de Cáceres' },
        { portata: 'Main course', piatto: 'Braised pork cheek with piquillo pepper sauce and tortilla de patatas', vino: 'Marqués de Riscal Reserva (tempranillo and graciano)' },
        { portata: 'Dessert', piatto: 'Crema catalana cube; Tarta de Santiago with almonds', vino: 'Pedro Ximénez «Don Zoilo» 15 years, Williams & Humbert' },
      ],
    },
  },
];
