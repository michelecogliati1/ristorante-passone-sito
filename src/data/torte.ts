// Le torte nuziali (Figma 195:845): usate dalla pagina /matrimoni/torte-nuziali/ e dalla sua prova -v2.
// Dove la foto non c'è ancora il file è un segnaposto «Foto da trovare» con lo stesso nome.
export const TORTE_TUTTE = [
  { titolo: 'Chantilly classica', testo: 'Pan di Spagna e crema chantilly, con fiori abbinati al bouquet della sposa.', foto: 'torte-chantilly', alt: 'Torta chantilly a tre piani con fragole, mirtilli e peonie', en: { titolo: 'Classic Chantilly', testo: 'Sponge cake and Chantilly cream, with flowers matched to the bride’s bouquet.', alt: 'Three-tier Chantilly cake with strawberries, blueberries and peonies' } },
  { titolo: 'Millefoglie alla crema pasticcera', testo: 'Sfoglia croccante e crema pasticcera, anche con foglia d’oro commestibile.', foto: 'torte-millefoglie-crema', alt: 'Foto da trovare: millefoglie alla crema pasticcera', en: { titolo: 'Millefeuille with custard', testo: 'Crisp puff pastry and custard, also with edible gold leaf.', alt: 'Photo to be found: millefeuille with custard' } },
  { titolo: 'Millefoglie al cioccolato', testo: 'Per chi ama il cioccolato, con decorazioni minimali.', foto: 'torte-millefoglie-cioccolato', alt: 'Foto da trovare: millefoglie al cioccolato', en: { titolo: 'Chocolate millefeuille', testo: 'For chocolate lovers, with minimal decorations.', alt: 'Photo to be found: chocolate millefeuille' } },
  { titolo: 'Saint Honoré', testo: 'Bignè e pasta sfoglia, da decorare con fiori o zucchero.', foto: 'torte-saint-honore', alt: 'Foto da trovare: Saint Honoré', en: { titolo: 'Saint Honoré', testo: 'Choux buns and puff pastry, decorated with flowers or sugar.', alt: 'Photo to be found: Saint Honoré' } },
  { titolo: 'Crostata di frutta fresca', testo: 'Frutta fresca su base croccante: perfetta per le nozze in primavera e d’estate.', foto: 'torte-crostata-di-frutta', alt: 'Foto da trovare: crostata di frutta fresca', en: { titolo: 'Fresh fruit tart', testo: 'Fresh fruit on a crisp base: perfect for spring and summer weddings.', alt: 'Photo to be found: fresh fruit tart' } },
  { titolo: 'Allestimento taglio della torta', testo: 'Allestiamo l’angolo del taglio della torta nello stile del vostro matrimonio.', foto: 'torte-allestimento-taglio', alt: 'Foto da trovare: allestimento per il taglio della torta', en: { titolo: 'Cake-cutting setting', testo: 'We style the cake-cutting corner to suit your wedding.', alt: 'Photo to be found: cake-cutting setting' } },
];

/** Le torte nella lingua della pagina */
export const torte = (lingua: 'it' | 'en' = 'it') => TORTE_TUTTE.map(({ en, ...t }) => (lingua === 'en' ? { ...t, ...en } : t));
export const TORTE = torte('it');
