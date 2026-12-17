// Testi inglesi condivisi dalle pagine /en-gb/ (17/12/2026). Inglese britannico, tono del manuale:
// elegante ma familiare. Le foto sono le stesse dell'italiano.
export const ALLERGENI_EN = [
  'Gluten', 'Crustaceans', 'Eggs', 'Fish', 'Peanuts', 'Soy', 'Milk', 'Tree nuts',
  'Celery', 'Mustard', 'Sesame seeds', 'Sulphur dioxide and sulphites', 'Lupin', 'Molluscs',
];

/** Portate del foglio (in italiano) → titolo inglese; quelle nuove restano in italiano */
export const PORTATE_EN: Record<string, string> = {
  antipasti: 'Starters', primi: 'First courses', secondi: 'Main courses', contorni: 'Side dishes',
  dessert: 'Desserts', dolci: 'Desserts', formaggi: 'Cheeses', bambini: 'Children’s menu',
};
export const titoloPortataEn = (id: string, titolo: string) => PORTATE_EN[id] ?? PORTATE_EN[titolo.toLowerCase()] ?? titolo;
