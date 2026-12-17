// ═══════════════════════════════════════════════════════════════════════
// Misure di title e description (audit SEO e crawl del 17/12/2026): Google mostra circa
// 60 caratteri di title e 155–160 di description. Servono alle pagine con testi che
// arrivano dal foglio (serate, cene a tema), dove la lunghezza cambia ogni volta.
// ═══════════════════════════════════════════════════════════════════════

/** Il primo title che sta nei 60 caratteri; se nessuno ci sta, l'ultimo (il più corto) */
export const titoloEntro = (...candidati: string[]) => candidati.find((c) => c.length <= 60) ?? candidati[candidati.length - 1];

/** Description entro i 160 caratteri: si taglia all'ultima frase intera, se no all'ultima parola, con «…» */
export function descrizioneEntro(testo: string, max = 160): string {
  const t = testo.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const frase = t.slice(0, max).match(/^(.*[.!?])\s/)?.[1];
  if (frase && frase.length >= 110) return frase;
  return t.slice(0, max - 1).replace(/[\s,;:·–-]+\S*$/, '') + '…';
}
