// Serate passate scritte nel codice, che si aggiungono a quelle del foglio (15/12/2026): servono a
// riempire il carosello «Le serate passate» finché l'archivio del foglio è corto. Se il foglio ha una
// serata con lo stesso slug, vale quella del foglio.
// - La Selvaggina e i Vini di Dante Rivetti: serata vera, menù da «20. Campagne\2024\07. Selvaggina 21-11».
// - Il Mare di Settembre: card del Figma (201:24024), il menù non c'è da nessuna parte. Resta con
//   l'etichetta rossa finché non arriva il menù vero; senza menù non ha la sua pagina.
import type { SerataPassata } from '../lib/cene';

export const SERATE_PASSATE_SITO: (SerataPassata & { avviso?: string })[] = [
  {
    codice: 'sito-selvaggina-2024', data: '2024-11-21',
    nome: 'La Selvaggina e i Vini di Dante Rivetti', slug: 'la-selvaggina-e-i-vini-di-dante-rivetti',
    descrizione: 'Cinque portate di selvaggina, ognuna con il suo vino di Dante Rivetti, dalle Langhe.',
    prezzo: '60 € a persona, vini in abbinamento e caffè inclusi', cantina: 'Dante Rivetti', foto: '',
    menu: [
      { portata: 'Per iniziare', piatto: 'Carpaccio di daino affumicato con mele e bitto (7)', vino: 'Metodo Classico Brut «Ivan» 2014, pinot nero' },
      { portata: 'Antipasto', piatto: 'Petto di fagiano avvolto nello speck con funghi e castagne (8)', vino: 'Chardonnay «La Valletta» 2020' },
      { portata: 'Primo', piatto: 'Pappardelle di farina di mais con ragù di cinghiale (1, 3, 9, 12)', vino: 'Barbaresco DOCG «Rivetti» 2020, nebbiolo' },
      { portata: 'Secondo', piatto: 'Ossobuco di cervo al vino rosso con polenta rustica (1, 9, 12)', vino: 'Barbera d’Alba Superiore DOC «Alabarda» 2016' },
      { portata: 'Dessert', piatto: 'Crostata alle mandorle, pere e cioccolato con gelato all’alloro (1, 3, 7, 8)', vino: 'Moscato d’Asti DOCG vendemmia tardiva «Piasì»' },
    ],
  },
  {
    codice: 'sito-mare-2026', data: '2026-09-01',
    nome: 'Il Mare di Settembre', slug: 'il-mare-di-settembre',
    descrizione: 'Cinque portate di pesce, ognuna con il suo vino.',
    prezzo: '', cantina: '', foto: '', menu: [],
    avviso: 'Placeholder · menù da recuperare',
  },
];
