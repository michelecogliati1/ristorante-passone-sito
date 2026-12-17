// Copia di riserva dei menù degli eventi (Figma v2, frame Comunioni 249:35673, Cresime 198:13839,
// Meeting e cene aziendali 198:16120). Quelli veri stanno nel foglio «Menù eventi · Sito Ristorante
// Passone», una scheda per evento (apps-script/menu-eventi/): questa copia si usa solo se il foglio
// non risponde, e lo script del foglio la usa per riempire le schede la prima volta.
// «Begamotto» nel Figma era un refuso: «Bergamotto», confermato il 16/12/2026.

export interface MenuEvento {
  nome: string;
  /** «Autunno-inverno», «Primavera-estate» o '' se il menù vale tutto l'anno */
  stagione: string;
  /** iniziale nel medaglione (solo comunioni e cresime) */
  lettera: string;
  /** dal foglio, colonne inglesi */
  nomeEn?: string;
  portate: { titolo: string; piatti: string[]; titoloEn?: string; piattiEn?: string[] }[];
}

const CHIUSURA = [
  { titolo: 'Dessert', piatti: ['Torta di nostra produzione'] },
  { titolo: 'Caffè', piatti: [] },
  { titolo: 'Vini', piatti: ['Bianco e Rosso della nostra cantina', 'Acqua naturale e frizzante'] },
];
const AI = 'Autunno-inverno';
const PE = 'Primavera-estate';

/** Comunioni e cresime hanno gli stessi sei menù di stagione. */
const FESTA: MenuEvento[] = [
  { nome: 'Liquirizia', stagione: AI, lettera: 'L', portate: [
    { titolo: 'Antipasto', piatti: ['Tortino alle cime di rapa piccanti e salsiccia con fonduta di zola e noci', 'Prosciutto crudo, Salame brianzolo'] },
    { titolo: 'Primi', piatti: ['Gnocchetti di zucca con crema di patate e speck'] },
    { titolo: 'Secondo', piatti: ['Vitello cotto a bassa temperatura alle erbe con purè'] },
    ...CHIUSURA,
  ] },
  { nome: 'Aloe', stagione: AI, lettera: 'A', portate: [
    { titolo: 'Antipasto', piatti: ['«Purple polpo» su crema di barbabietola e patate viola al rosmarino'] },
    { titolo: 'Primi', piatti: ['Risottino acquerello con funghi e zafferano', 'Tortelloni di ricotta con radicchio e Asiago'] },
    { titolo: 'Secondo', piatti: ['Filetto di orata al forno con crosta di patate e olio di taggiasche'] },
    ...CHIUSURA,
  ] },
  { nome: 'Vaniglia', stagione: AI, lettera: 'V', portate: [
    { titolo: 'Antipasto', piatti: ['Baccalà mantecato su crema di carote, cipolle marinate e crumble all’aneto', 'Piccola tartare con scaglie di Asiago e pesto di rucola'] },
    { titolo: 'Primi', piatti: ['Risottino acquerello con code di gamberi e pistacchi', 'Gnocchetti di patate con ragù di coniglio, olive e pomodori secchi'] },
    { titolo: 'Secondi', piatti: ['Filetto di branzino con carciofi e olio alla vaniglia', 'Trancetto di patanegra su radicchio al forno e noci con riduzione al melograno'] },
    ...CHIUSURA,
  ] },
  { nome: 'Limone', stagione: PE, lettera: 'L', portate: [
    { titolo: 'Antipasto', piatti: ['Tartare di manzo con straccetti di zucchine e stracciatella di burrata'] },
    { titolo: 'Primi', piatti: ['Risottino acquerello al rosmarino e scorza di limone', 'Gnocchetti di carote con crema al parmigiano e speck'] },
    { titolo: 'Secondo', piatti: ['Rotolo di coniglio con patate al forno'] },
    ...CHIUSURA,
  ] },
  { nome: 'Bergamotto', stagione: PE, lettera: 'B', portate: [
    { titolo: 'Antipasto', piatti: ['Cannolo di baccalà e patate croccanti su gazpacho di pomodoro'] },
    { titolo: 'Primi', piatti: ['Risottino acquerello con mirepoix di verdure', 'Gnocchetti di patate con code di gamberi rosa e burrata'] },
    { titolo: 'Secondo', piatti: ['Filetto di orata con zucchine e olio al basilico'] },
    ...CHIUSURA,
  ] },
  { nome: 'Cedro', stagione: PE, lettera: 'C', portate: [
    { titolo: 'Antipasto', piatti: ['Salmone selvaggio marinato su guacamole', 'Tartare di gambero rosso esotica', 'Crostone di acciuga del Cantabrico e burro montato'] },
    { titolo: 'Primi', piatti: ['Risottino acquerello ai sapori del mare', 'Tortelloni di ricotta con pesto di basilico, fagiolini e pomodori'] },
    { titolo: 'Secondi', piatti: ['Branzino al forno con caponata di verdure', 'Filetto di maialino con salsa ai frutti rossi e purè di patate'] },
    ...CHIUSURA,
  ] },
];

const CHIUSURA_AZIENDE = [
  { titolo: 'Dessert', piatti: ['Fantasia del maestro pasticcere'] },
  { titolo: 'Caffè', piatti: [] },
  { titolo: 'Vini', piatti: ['Acqua naturale e frizzante', 'Vini della nostra cantina'] },
];

export const MENU_EVENTI: Record<string, MenuEvento[]> = {
  comunioni: FESTA,
  cresime: FESTA,
  'meeting-e-cene-aziendali': [
    { nome: 'Proposta menù carne', stagione: '', lettera: '', portate: [
      { titolo: 'Antipasto', piatti: ['Strudel di funghi e patate con lenticchie di Castelluccio ai porri e salame cotto'] },
      { titolo: 'Primi piatti', piatti: ['Risottino acquerello mantecato al rosmarino e robiola piemontese', 'Gnocchetti di patate con crema di taleggio, pere e noci'] },
      { titolo: 'Secondo piatto', piatti: ['Reale di manzo brasato alle verdure con polenta rustica'] },
      ...CHIUSURA_AZIENDE,
    ] },
    { nome: 'Proposta menù pesce', stagione: '', lettera: '', portate: [
      { titolo: 'Antipasto', piatti: ['Baccalà mantecato su tortino di spinaci e gamberone al curry'] },
      { titolo: 'Primi piatti', piatti: ['Risottino acquerello mantecato con salmone e polvere di spinaci', 'Tortelloni fatti in casa con burro alle nocciole e speck'] },
      { titolo: 'Secondo piatto', piatti: ['Filetto di orata su crema di zucca e patate sabbiate'] },
      ...CHIUSURA_AZIENDE,
    ] },
  ],
};
