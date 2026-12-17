// Pallini sotto ogni carosello del sito (16/12/2026): uno per ogni posizione raggiungibile,
// si accendono mentre si scorre e al clic portano lì. Le frecce restano gestite dalle pagine.
(function () {
  // Anche griglie di card e fasce, che su mobile diventano caroselli: sul desktop i pallini spariscono
  document.querySelectorAll('ul[data-traccia], ul[data-galleria-traccia], .griglia-card, .fasce, .rg-griglia').forEach(function (t) {
    var voci = t.children;
    if (voci.length < 2) return;
    var pallini = document.createElement('div');
    pallini.className = 'pallini';
    var dopo = t.closest('.galleria__corpo, .cene-cantine__corpo') || t;
    dopo.after(pallini);
    var passo = 0, totale = 0;
    function misura() {
      var a = voci[0].getBoundingClientRect(), b = voci[1].getBoundingClientRect();
      passo = b.left - a.left || a.width;
      var fine = Math.max(0, t.scrollWidth - t.clientWidth);
      var n = fine < 4 ? 1 : Math.round(fine / passo) + 1;
      if (n === totale) return accendi();
      totale = n;
      pallini.innerHTML = '';
      pallini.hidden = n < 2;
      if (n < 2) return;
      for (var i = 0; i < n; i++) {
        var p = document.createElement('button');
        p.type = 'button';
        p.className = 'pallini__voce';
        p.setAttribute('aria-label', 'Vai alla posizione ' + (i + 1) + ' di ' + n);
        p.dataset.i = i;
        p.addEventListener('click', function () {
          t.scrollTo({ left: Number(this.dataset.i) * passo, behavior: 'smooth' });
        });
        pallini.appendChild(p);
      }
      accendi();
    }
    function accendi() {
      var fine = t.scrollWidth - t.clientWidth;
      var i = t.scrollLeft >= fine - 4 ? totale - 1 : Math.round(t.scrollLeft / passo);
      pallini.querySelectorAll('.pallini__voce').forEach(function (p, j) {
        p.classList.toggle('pallini__voce--attiva', j === i);
        if (j === i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
    }
    t.addEventListener('scroll', function () { requestAnimationFrame(accendi); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(misura).observe(t);
    misura();
  });
})();
