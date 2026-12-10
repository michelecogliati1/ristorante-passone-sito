// Navigazione del sito, dal Figma v2 (Testata e Piede) e dall'alberatura.
// Le pagine si costruiscono una sezione alla volta: finché una pagina non
// esiste il link porta a un 404 dello staging, è previsto.

export interface Voce { etichetta: string; href: string; sottomenu?: boolean }

/** Testata: cinque voci. Chi siamo e Strutture stanno solo nel piede. */
export const NAV_PRINCIPALE: Voce[] = [
  { etichetta: 'Menù', href: '/menu/' },
  { etichetta: 'Cene a tema', href: '/cene-a-tema/' },
  { etichetta: 'Matrimoni', href: '/matrimoni/', sottomenu: true },
  { etichetta: 'Eventi', href: '/eventi/', sottomenu: true },
  { etichetta: 'Contatti', href: '/contatti/' },
];

/** «Prenota» porta alla pagina Contatti (annotazione della testata nel Figma). */
export const PRENOTA_HREF = '/contatti/';

export const PIEDE: { titolo: string; voci: Voce[] }[] = [
  {
    titolo: 'Il Ristorante',
    voci: [
      { etichetta: 'Chi siamo', href: '/chi-siamo/' },
      { etichetta: 'La storia', href: '/chi-siamo/la-storia/' },
      { etichetta: 'Le sale', href: '/chi-siamo/le-sale/' },
      { etichetta: 'La cucina', href: '/chi-siamo/la-cucina/' },
      { etichetta: 'La cantina', href: '/chi-siamo/la-cantina/' },
      { etichetta: 'Il parco e i giardini', href: '/chi-siamo/il-parco-e-i-giardini/' },
      { etichetta: 'I dintorni', href: '/chi-siamo/i-dintorni/' },
    ],
  },
  {
    titolo: 'Menù e strutture',
    voci: [
      { etichetta: 'Menù alla carta', href: '/menu/' },
      { etichetta: 'Cene a tema', href: '/cene-a-tema/' },
      { etichetta: 'Pizzeria TRE', href: '/strutture/pizzeria-tre/' },
      { etichetta: 'Residence La Corte del Passone', href: '/strutture/residence-la-corte-del-passone/' },
      { etichetta: 'Agriturismo Passonino', href: '/strutture/agriturismo-passonino/' },
    ],
  },
  {
    titolo: 'Matrimoni ed eventi',
    voci: [
      { etichetta: 'Matrimoni', href: '/matrimoni/' },
      { etichetta: 'Cresime', href: '/eventi/cresime/' },
      { etichetta: 'Comunioni', href: '/eventi/comunioni/' },
      { etichetta: 'Battesimi', href: '/eventi/battesimi/' },
      { etichetta: 'Anniversari', href: '/eventi/anniversari/' },
      { etichetta: 'Lauree', href: '/eventi/lauree/' },
      { etichetta: 'Compleanni', href: '/eventi/compleanni/' },
      { etichetta: 'Meeting e cene aziendali', href: '/eventi/meeting-e-cene-aziendali/' },
    ],
  },
];
