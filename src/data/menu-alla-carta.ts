// Menù alla carta — piatti e allergeni dal menù del sito attuale (menu.htm), 14/12/2026.
// Solo italiano: l'inglese avrà le sue pagine. La fonte è il foglio «Menù · Sito Ristorante Passone»,
// scheda «Alla carta» (src/lib/menu.ts): questo file è la copia di riserva, usata solo se il foglio
// non risponde o in locale senza MENU_SCRIPT_URL. Ogni tanto va riallineata al foglio.
// Allergeni: da far confermare alla cucina prima del cambio di DNS.

export type Piatto = { nome: string; allergeni?: string; nota?: string; prezzo: string };
export type Portata = { id: string; titolo: string; piatti: Piatto[] };

export const PORTATE: Portata[] = [
  {
    id: 'antipasti', titolo: 'Antipasti', piatti: [
      { nome: 'Baccalà mantecato su patata schiacciata con crema al carciofo, datterino confit e olive taggiasche', allergeni: '4,7,12', prezzo: '22,00 €' },
      { nome: 'Carpaccio di gamberi rossi e scampi con gel al mandarino, granella di pistacchio di Bronte e olio all’aneto', allergeni: '1,2', prezzo: '23,00 €' },
      { nome: 'Tartare di fassona con crema di zucca al forno, nocciole, Comté e polvere di caffè', allergeni: '7,8', prezzo: '20,00 €' },
      { nome: 'Culatello Oro Spigaroli con burrata Caseificio Controne', allergeni: '7,12', prezzo: '20,00 €' },
      { nome: 'Antipasto rustico di salumi, formaggini di Montevecchia e giardiniera fatta in casa', allergeni: '7,9', prezzo: '17,00 €' },
      { nome: 'Sfogliatina con verze stufate, luganega e fonduta di taleggio', allergeni: '1,7', prezzo: '17,00 €' },
      { nome: 'Millefoglie vegana di pasta fillo con hummus di ceci e verdure invernali', allergeni: '1,8', prezzo: '16,00 €' },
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
      { nome: 'Filetto di branzino con carciofi al forno e olio al mandarino', allergeni: '1,4,9', prezzo: '28,00 €' },
      { nome: 'Tagliata di filetto di patanegra con zucca, scaglie di Bagoss e riduzione al melograno', allergeni: '6,7,9,10,12', prezzo: '28,00 €' },
      { nome: 'Tagliata di manzo alla rucola selvatica', prezzo: '26,00 €' },
      { nome: 'Tagliata di filetto di struzzo con porri fritti', allergeni: '1', prezzo: '26,00 €' },
      { nome: 'Petto di faraona francese in crosta di pasta sfoglia con salsa alle mele golden e calvados con purè di patate', allergeni: '1,6,7,8,9,10,12', prezzo: '26,00 €' },
      { nome: 'Ossobuco di vitello alla milanese con polenta rustica', allergeni: '6,7,9,10,12', prezzo: '30,00 €' },
      { nome: 'Coniglio al caffè con polenta rustica', allergeni: '6,7,12', prezzo: '25,00 €' },
      { nome: 'La fiorentina di manzo sulla piastra', prezzo: '8,00 € all’etto' },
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
