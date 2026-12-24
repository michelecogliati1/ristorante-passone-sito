// ═══════════════════════════════════════════════════════════════════════
// Regali di Natale · testi inglesi per /en-gb/christmas-hampers/ (17/12/2026)
//
// Solo i testi: prezzi, immagini, id e regole stanno in regali.ts e valgono
// per entrambe le lingue. Un prodotto nuovo senza voce qui esce in italiano.
// L'API e l'email al ristorante usano sempre i nomi italiani (regali.ts).
// ═══════════════════════════════════════════════════════════════════════
import type { Categoria, CategoriaId, InfoBuono, Prodotto } from "./regali";

export const INFO_PRANZO_CENA_EN: InfoBuono = {
  titolo: "How the voucher works",
  righe: [
    { chiave: "From the à la carte menu", testo: "choose any dishes you like, at lunch or dinner." },
    { chiave: "Deducted from the bill", testo: "if you spend over €10 less, you get a voucher for the difference; over €10 more, you pay the extra." },
    { chiave: "When", testo: "every day, except public holidays, special occasions and set menus (Christmas, Easter, Valentine's Day, themed dinners)." },
    { chiave: "Expiry", testo: "December 2027 for vouchers issued in 2026." },
    { chiave: "How you get it", testo: "collect it from us, or by email after a bank transfer." },
  ],
  nota: "We recommend the €150 one: it usually covers the whole meal. Another amount? Write it in the notes.",
};

export const CATEGORIE_EN: Record<CategoriaId, Pick<Categoria, "titolo" | "breve" | "testo">> = {
  buoni: {
    titolo: "Gift vouchers",
    breve: "A lunch, a dinner, a stay",
    testo: "Experiences to enjoy at Passone and at Corte del Passone: a lunch or a dinner, a night at the residence, a weekend. You receive them by email or printed.",
  },
  delizie: {
    titolo: "Fine foods",
    breve: "Specialities chosen by us",
    testo: "Artisan products we use and love in our kitchen: give them on their own or put them in your hamper.",
  },
  terra: {
    titolo: "From our land",
    breve: "Oil, wine and preserves from Agriturismo Passonino",
    testo: "Zero-mile flavours from our farm: oil, wine, compotes and homemade preserves, for a gift that tells the story of the area.",
  },
  cesti: {
    titolo: "Christmas hampers",
    breve: "Ready-made, or put together by you",
    testo: "The Rustic Hamper, already designed by us, or your own: choose the products you like and we prepare it, wrapped and ready to give.",
  },
};

export const CATEGORIE_ANNO_EN: Partial<Record<CategoriaId, Pick<Categoria, "titolo" | "breve" | "testo">>> = {
  cesti: { titolo: "Gift hampers", breve: "Put together by you, wrapped by us", testo: "Choose the products you like: we prepare the hamper, wrapped and ready to give." },
};

type TestiProdotto = Partial<Pick<Prodotto, "nome" | "produttore" | "descrizione" | "contenuto" | "info">>;

export const PRODOTTI_EN: Record<string, TestiProdotto> = {
  "cesto-rustico": {
    nome: "Rustic Hamper",
    descrizione: "Our ready-made hamper, with products from the area.",
    contenuto: [
      "Passonino red wine 750 ml",
      "Franco olive oil 250 ml",
      "Montevecchia cheeses in oil, Az. Maggioni Amabile",
      "Artisan salami 500 g",
      "Honey, Az. Agr. Cazzaniga Angelo 500 g",
      "Homemade compote 250 g, kiwi and bay leaf",
      "Homemade giardiniera 300 g",
    ],
  },
  "cesto-su-misura": {
    nome: "Made-to-order hamper",
    descrizione: "You put it together: choose the products and quantities below, we wrap it and get it ready for collection.",
  },
  "cesto-regalo": {
    nome: "Gift hamper",
    descrizione: "You put it together: choose the products and quantities below, we wrap it and get it ready for collection.",
  },
  "buono-100": { nome: "Lunch or dinner voucher · €100", descrizione: "A dining experience for two in our restaurant.", info: INFO_PRANZO_CENA_EN },
  "buono-150": { nome: "Lunch or dinner voucher · €150", descrizione: "An even richer experience, for an evening to remember.", info: INFO_PRANZO_CENA_EN },
  "soggiorno-corte": { nome: "Stay at Corte del Passone", descrizione: "One night for two at our residence, a short walk from the restaurant." },
  "soggiorno-melissa": { nome: "Stay in the suite with Jacuzzi", descrizione: "One night for two in the «Melissa» suite, for a truly relaxing experience." },
  "weekend-gastronomico": { nome: "Food lover's weekend", descrizione: "Dinner and an overnight stay at Corte del Passone for two." },
  "weekend-romantico": { nome: "Romantic weekend", descrizione: "Dinner and an overnight stay in the «Melissa» suite for two." },
  "panettone-vezzoli": { nome: "Vezzoli panettone", descrizione: "Artisan, naturally leavened for a long time, with fresh butter and free-range eggs." },
  "acquerello-250": { nome: "Acquerello rice in a tin 250 g", descrizione: "Carnaroli aged for at least a year: creamy, well-finished risottos." },
  "acquerello-500": { nome: "Acquerello rice in a tin 500 g", descrizione: "Aged Carnaroli, for refined dishes." },
  "pasta-cavalieri": { nome: "Benedetto Cavalieri pasta 500 g", descrizione: "Artisan durum wheat pasta, since 1918. Three shapes: fusilloni, spaghettoni or penne rigate. Write in the notes which ones you prefer." },
  "miele-cazzaniga": { nome: "Honey", descrizione: "Artisan Lombard honey: acacia, wildflower, chestnut and linden." },
  "crema-nocciole-cacao": { nome: "Hazelnut and cocoa spread 200 g", descrizione: "Spread made with PGI Langhe hazelnuts and cocoa." },
  "crema-inverno": { nome: "Crema Inverno 200 g", descrizione: "Spread made with PGI hazelnuts and extracts of winter flowers from the Langhe." },
  "composta-more": { nome: "Wild blackberry compote 250 g", produttore: "Homemade", descrizione: "Wild blackberries from our land, prepared and packed by us." },
  "composta-kiwi": { nome: "Kiwi and bay leaf compote 250 g", produttore: "Homemade", descrizione: "Kiwis and bay leaves from our land, prepared and packed by us." },
  "olio-franco-250": { nome: "Franco olive oil 250 ml", descrizione: "Extra virgin, made by us, fruity and delicate: raw on salads and vegetables." },
  "olio-franco-500": { nome: "Franco olive oil 500 ml", descrizione: "Extra virgin, made by us, with a lasting flavour." },
  "passonino-rosso": { nome: "Passonino red wine 750 ml", descrizione: "Our red, with notes of red fruit: with red meat and aged cheeses." },
  "giardiniera": { nome: "Giardiniera 300 g", produttore: "Homemade", descrizione: "Sweet and sour vegetables, prepared and packed by us." },
};

export const FASCE_EN: Record<string, string> = { giorno: "From 10:00 to 15:00", sera: "From 17:30 to 21:00" };
export const CONFEZIONI_EN: Record<string, string> = {
  sciolti: "Loose products, no hamper",
  "piu-cesti": "In gift wrapping: one or more, you choose what goes in each",
};
