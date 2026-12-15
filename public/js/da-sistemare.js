// Segnalazioni di lavoro (richiesta del 15/12/2026): conta in ogni pagina le foto provvisorie
// (.etichetta-placeholder, segnaposto «Foto da trovare»), le voci da definire e le note di revisione, e mostra una
// linguetta rossa a sinistra. Ogni clic porta alla segnalazione successiva. Se non ce ne sono,
// non compare niente: quando il sito è sistemato lo script si può togliere da Layout.astro.
(function () {
  var voci = Array.prototype.slice.call(document.querySelectorAll(
    '.etichetta-placeholder, img[alt^="Foto da trovare"], .etichetta-segnalazione, .nota-revisione'
  ));
  if (!voci.length) return;
  var foto = voci.filter(function (v) { return !v.classList.contains('nota-revisione') && !v.classList.contains('etichetta-segnalazione'); }).length;
  var dati = voci.filter(function (v) { return v.classList.contains('etichetta-segnalazione'); }).length;
  var note = voci.length - foto - dati;
  var parti = [];
  if (foto) parti.push(foto + (foto === 1 ? ' foto provvisoria' : ' foto provvisorie'));
  if (dati) parti.push(dati + (dati === 1 ? ' voce da definire' : ' voci da definire'));
  if (note) parti.push(note + (note === 1 ? ' nota di revisione' : ' note di revisione'));
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'da-sistemare';
  b.setAttribute('aria-label', 'Da sistemare in questa pagina: ' + parti.join(', ') + '. Vai alla prossima');
  b.innerHTML = '<span class="da-sistemare__numero"></span><span class="da-sistemare__testo"></span>';
  b.firstChild.textContent = String(voci.length);
  b.lastChild.textContent = 'Da sistemare';
  b.title = parti.join(' · ');
  var i = 0;
  b.addEventListener('click', function () {
    var v = voci[i % voci.length]; i++;
    var t = v.classList.contains('nota-revisione') ? v : (v.closest('picture, a, li, div, section') || v);
    t.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.body.appendChild(b);
})();
