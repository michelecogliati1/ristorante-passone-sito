// Menù alla carta — testi dal Figma v2, «Menù alla carta — Desktop» 201:22817 (14/12/2026).
// Solo italiano: l'inglese avrà le sue pagine. La fonte è il foglio «Menù · Sito Ristorante Passone»,
// scheda «Alla carta» (src/lib/menu.ts): questo file è la copia di riserva, usata solo se il foglio
// non risponde o in locale senza MENU_SCRIPT_URL. Ogni tanto va riallineata al foglio.
// Allergeni: da far confermare alla cucina prima del cambio di DNS.

export type Piatto = { nome: string; allergeni?: string; nota?: string; prezzo: string };
export type Portata = { id: string; titolo: string; piatti: Piatto[] };

export const PORTATE: Portata[] = [
  {
    id: 'antipasti', titolo: 'Antipasti', piatti: [
      { nome: 'Merluzzo alla Mediterranea', allergeni: '2,4,9,12', nota: 'Bisque al pomodoro, taggiasche, origano e capperi, con petali di scalogno marinato', prezzo: '22,00 €' },
      { nome: 'Carpaccio di gamberi rossi e scampi con ricotta di bufala, veli di zucca marinata all’aceto balsamico e semi di papavero', allergeni: '2,6,7', prezzo: '23,00 €' },
      { nome: 'Tartare di fassona con cardoncelli, castagne e crema al Genussbunker', allergeni: '7', prezzo: '20,00 €' },
      { nome: 'Culatello Oro Spigaroli con burrata Caseificio Controne', allergeni: '7,12', prezzo: '20,00 €' },
      { nome: 'Antipasto rustico di salumi, formaggini di Montevecchia e giardiniera fatta in casa', allergeni: '7,9', prezzo: '17,00 €' },
      { nome: 'Sfogliatina di verdure con fonduta di robiola', allergeni: '1,7', prezzo: '17,00 €' },
      { nome: 'Bistecca vegana di cavolfiore alla barbabietola, la sua crema e crumble al carbone vegetale', allergeni: '1,6,8', prezzo: '16,00 €' },
    ],
  },
  {
    id: 'primi', titolo: 'Primi piatti', piatti: [
      { nome: 'Risottino Acquerello con luganega, crema al parmigiano e riduzione al pincianel', allergeni: '7,9,12', nota: 'Tempo di cottura 20 minuti', prezzo: '16,00 €' },
      { nome: 'Gnocchetti di patate con crema di zola dolce, pere abate e nocciole tostate', allergeni: '1,3,7,8,9', prezzo: '16,00 €' },
      { nome: 'Ravioloni di ricotta fatti in casa con crema di zucca e crumble di castagne', allergeni: '1,3,7,9,12', prezzo: '16,00 €' },
      { nome: 'Tagliatelle all’uovo fatte in casa con ragù di asino e fonduta al pecorino', allergeni: '1,3,7,9,12', prezzo: '16,00 €' },
      { nome: 'Taglierini fatti in casa con burro al limone, bottarga di muggine, tartare di gamberi rossi', allergeni: '1,2,3,4,7,9', prezzo: '17,00 €' },
    ],
  },
  {
    id: 'secondi', titolo: 'Secondi piatti', piatti: [
      { nome: 'Filetto di branzino con pistacchi su carpaccio di daikon marinato e olio alla vaniglia del Madagascar', allergeni: '1,4,6,8,12', prezzo: '28,00 €' },
      { nome: 'Tagliata di filetto di patanegra con zucca, scaglie di casera e riduzione al melograno', allergeni: '6,7,9,10,12', prezzo: '28,00 €' },
      { nome: 'Tagliata di manzo alla rucola selvatica', prezzo: '26,00 €' },
      { nome: 'Tagliata di filetto di struzzo al radicchio, noci e riduzione al balsamico', allergeni: '8,12', prezzo: '26,00 €' },
      { nome: 'Filetto di coscia di cervo cbt con salsa alle pere e purè di patate', allergeni: '6,7,9,10,11,12', prezzo: '28,00 €' },
      { nome: 'Costoletta alla milanese con patate al forno', allergeni: '1,3,7,9', prezzo: '35,00 €' },
      { nome: 'Coniglio al caffè con polenta rustica', allergeni: '6,7,12', prezzo: '24,00 €' },
      { nome: 'La fiorentina di manzo sulla piastra', prezzo: '7,00 € all’etto' },
      { nome: 'Selezione di sei formaggi con confetture fatte in casa', allergeni: '7', prezzo: '16,00 €' },
    ],
  },
  {
    id: 'contorni', titolo: 'Contorni', piatti: [
      { nome: 'Misticanza di insalata', prezzo: '5,00 €' },
      { nome: 'Patate fritte (1,5) o al forno (7)', prezzo: '5,00 €' },
      { nome: 'Verdure alla griglia', prezzo: '5,00 €' },
    ],
  },
  {
    id: 'dessert', titolo: 'Dessert', piatti: [
      { nome: 'Delizia al cioccolato, pere alla cannella e mousse di nocciola', allergeni: '3,7,8', prezzo: '9,00 €' },
      { nome: 'Il bosco', allergeni: '3,7', nota: 'Semifreddo al mirtillo, mousse di lamponi, gelatina di more, meringa e salsa allo yogurt', prezzo: '9,00 €' },
      { nome: 'Sfogliatina di mele caramellate con gelato alla crema', allergeni: '1,3,7', prezzo: '9,00 €' },
      { nome: 'Tortino di castagne, mandorle e rosmarino con mousse di castagne e salsa al caramello', allergeni: '1,3,7,8', prezzo: '9,00 €' },
      { nome: 'Sorbetto all’ananas con purea di cocco, menta e lime', prezzo: '9,00 €' },
      { nome: 'Le nostre tisane Tea Forte', prezzo: '3,00 €' },
    ],
  },
];

export const ALLERGENI = [
  'Glutine', 'Crostacei', 'Uova', 'Pesce', 'Arachidi', 'Soia', 'Latte', 'Frutta a guscio',
  'Sedano', 'Senape', 'Semi di sesamo', 'Anidride solforosa e solfiti', 'Lupini', 'Molluschi',
];
