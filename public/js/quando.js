// «Quando?» dei moduli (src/components/CampoQuando.astro). Mette a disposizione degli script dei moduli:
//   form.scelteQuando.valido()  form.scelteQuando.fuoco()  form.scelteQuando.valori() → { data, periodo, 'data-da-definire' }
(function () {
  var EN = document.documentElement.lang === 'en-GB';
  var oggi = new Date();
  function mese(i, l) { return new Intl.DateTimeFormat(l, { month: 'long', year: 'numeric' }).format(new Date(oggi.getFullYear(), oggi.getMonth() + i, 1)); }
  document.querySelectorAll('[data-quando]').forEach(function (box) {
    var form = box.closest('form'), f = form.elements, avviso = box.querySelector('[data-quando-festa]'), errore = document.getElementById('r-data-errore');
    f.data.min = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(oggi);
    // Il valore è sempre in italiano: lo legge lo staff
    for (var i = 0; i < 24; i++) f.periodo.append(new Option(mese(i, EN ? 'en-GB' : 'it-IT').replace(/^./, function (c) { return c.toUpperCase(); }), mese(i, 'it-IT')));
    function scelta() { return f.quando.value; }
    function valido() { return scelta() === 'definire' || !!(scelta() === 'giorno' ? f.data : f.periodo).value; }
    function segna() { var ok = valido(); errore.classList.toggle('campo__errore--visibile', !ok); return ok; }
    function festa() {
      avviso.hidden = true; var d = scelta() === 'giorno' && f.data.value; if (!d) return;
      fetch('/api/festa/?data=' + d).then(function (r) { return r.json(); }).then(function (r) {
        var s = (r.servizi || []).filter(function (x) { return x.fisso; })[0];
        if (!s || d !== f.data.value || scelta() !== 'giorno') return;
        var testo = EN ? 'That day we serve a set menu for everyone: ' + (s.titolo || '') + '. Please check it suits you before sending the request.' : 'Quel giorno in sala c’è il menù fisso: ' + (s.titolo || '') + '. Controlla che vada bene prima di inviare la richiesta.';
        avviso.textContent = testo + ' ';
        var via = EN ? s.percorsoEn : s.percorso;
        if (via) { var a = document.createElement('a'); a.href = via; a.target = '_blank'; a.textContent = EN ? 'Read the menu' : 'Leggi il menù'; avviso.append(a); }
        avviso.hidden = false;
      }).catch(function () {});
    }
    form.addEventListener('change', function (e) {
      if (['quando', 'data', 'periodo'].indexOf(e.target.name) < 0) return;
      box.querySelectorAll('[data-quando-parte]').forEach(function (p) { p.hidden = p.dataset.quandoParte !== scelta(); });
      if (e.target.name !== 'quando') segna(); else errore.classList.remove('campo__errore--visibile');
      festa();
    });
    form.scelteQuando = {
      valido: segna,
      fuoco: function () { (scelta() === 'periodo' ? f.periodo : box.querySelector('.data-it-bottone') || f.data).focus(); },
      valori: function () { return { data: scelta() === 'giorno' ? f.data.value : '', periodo: scelta() === 'periodo' ? f.periodo.value : '', 'data-da-definire': scelta() !== 'giorno' }; }
    };
  });
})();
