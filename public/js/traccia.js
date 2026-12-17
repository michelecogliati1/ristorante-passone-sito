// ═══════════════════════════════════════════════════════════════════════
// Clic da misurare → dataLayer (GTM), 17/12/2026. Stesso schema del sito prenotazioni
// (public/js/traccia.js là). Mai dati personali: solo il nome dell'evento, dove era il link
// e la pagina.
//
// - Link e bottoni con data-traccia="<evento>": l'evento è quel valore (contatto_whatsapp,
//   cta_preventivo…); «indicazioni» diventa contatto_indicazioni.
// - Link senza data-traccia: tel: → contatto_telefono, wa.me → contatto_whatsapp,
//   mailto: → contatto_email, Google Maps → contatto_indicazioni.
// - posizione: data-posizione del link, se no testata, piede o pagina.
// Attenzione: data-traccia su <ul> o <div> indica la riga di un carosello (caroselli.js), non un clic.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  function evento(a) {
    var v = a.getAttribute('data-traccia');
    if (v) return v === 'indicazioni' ? 'contatto_indicazioni' : v;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) return 'contatto_telefono';
    if (/wa\.me|whatsapp\.com/i.test(h)) return 'contatto_whatsapp';
    if (/^mailto:/i.test(h)) return 'contatto_email';
    if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/i.test(h)) return 'contatto_indicazioni';
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, button');
    if (!a) return;
    var nome = evento(a);
    if (!nome) return;
    var posizione = a.getAttribute('data-posizione') || (a.closest('header') ? 'testata' : a.closest('footer') ? 'piede' : 'pagina');
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: nome, posizione: posizione, pagina: location.pathname });
  }, true);
})();
