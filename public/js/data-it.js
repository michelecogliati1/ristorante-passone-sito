// Campo data chiaro per tutti: «venerdì 22 gennaio 2027» invece di 01/22/2027, che cambia con la lingua del browser.
// Il campo vero resta nella pagina con il valore aaaa-mm-gg: gli altri script lo leggono e ricevono gli eventi di sempre.
// Senza JavaScript resta il campo del browser. Lo stesso file sta nel sito principale: se cambia, va copiato.
(function () {
  var en = document.documentElement.lang.slice(0, 2) === 'en', L = en ? 'en-GB' : 'it-IT';
  var T = en ? { scegli: 'Choose a day', prima: 'Previous month', dopo: 'Next month', mese: 'Month', anno: 'Year', togli: 'Clear', chiudi: 'Close' }
    : { scegli: 'Scegli il giorno', prima: 'Mese precedente', dopo: 'Mese successivo', mese: 'Mese', anno: 'Anno', togli: 'Togli il giorno', chiudi: 'Chiudi' };
  function utc(a, m, g) { return new Date(Date.UTC(a, m, g, 12)); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function da(s) { return new Date(s + 'T12:00:00Z'); }
  function f(o) { o.timeZone = 'UTC'; return new Intl.DateTimeFormat(L, o); }
  var estesa = f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), nomeMese = f({ month: 'long' }), breve = f({ weekday: 'short' }), corta = f({ weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  function el(t, classe, testo) { var x = document.createElement(t); if (classe) x.className = classe; if (testo !== undefined) x.textContent = testo; return x; }
  function oggi() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  var aperto = null, n = 0;

  function veste(campo) {
    if (campo.dataset.vestita) return; campo.dataset.vestita = '1';
    var box = el('span', 'data-it'), b = el('button', 'data-it-bottone'), testo = el('span'), id = 'data-it-' + (++n), pannello, vista, nonValido = false;
    campo.parentNode.insertBefore(box, campo); b.type = 'button'; b.append(testo); box.append(b, campo);
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    campo.tabIndex = -1; campo.setAttribute('aria-hidden', 'true');
    function nome() { var l = campo.id && document.querySelector('label[for="' + campo.id + '"]'); return l ? l.textContent.replace('*', '').trim() : campo.getAttribute('aria-label') || ''; }
    function mostra() {
      var v = campo.value; testo.textContent = v ? corta.format(da(v)) : T.scegli; b.classList.toggle('vuota', !v);
      b.setAttribute('aria-label', (nome() + ': ' + (v ? estesa.format(da(v)) : T.scegli)).replace(/^: /, ''));
    }
    // data-senza = giorni della settimana che non si scelgono (0 domenica, 3 mercoledì)
    function libero(s) { return !(campo.min && s < campo.min) && !(campo.max && s > campo.max) && (campo.dataset.senza || '').split(',').indexOf(String(da(s).getUTCDay())) < 0; }
    function chiudi(torna) { if (!pannello) return; pannello.remove(); pannello = null; aperto = null; b.setAttribute('aria-expanded', 'false'); if (torna) b.focus(); }
    function scegli(s) { campo.value = s; chiudi(true); mostra(); ['input', 'change'].forEach(function (e) { campo.dispatchEvent(new Event(e, { bubbles: true })); }); }
    function disegna(fuoco) {
      var a = vista.getUTCFullYear(), m = vista.getUTCMonth(), griglia = pannello.querySelector('.data-it-giorni'), scelto = campo.value, ora = oggi();
      pannello.querySelector('.data-it-mese').value = m; var anni = pannello.querySelector('.data-it-anno');
      if (![].some.call(anni.options, function (o) { return +o.value === a; })) anni.append(new Option(a, a));
      anni.value = a;
      pannello.querySelector('[data-vai="-1"]').disabled = !!campo.min && iso(utc(a, m, 0)) < campo.min; pannello.querySelector('[data-vai="1"]').disabled = !!campo.max && iso(utc(a, m + 1, 1)) > campo.max;
      var caselle = [], vuote = (utc(a, m, 1).getUTCDay() + 6) % 7, quanti = utc(a, m + 1, 0).getUTCDate();
      for (var i = 0; i < 7; i++) { var c = el('span', 'data-it-capo', breve.format(utc(2024, 0, 1 + i))); c.setAttribute('aria-hidden', 'true'); caselle.push(c); }
      for (i = 0; i < vuote; i++) caselle.push(el('span'));
      for (i = 1; i <= quanti; i++) {
        var s = iso(utc(a, m, i)), g = el('button', s === ora ? 'oggi' : '', i); g.type = 'button'; g.dataset.g = s; g.disabled = !libero(s); g.tabIndex = -1;
        g.setAttribute('aria-label', estesa.format(da(s))); if (s === scelto) g.setAttribute('aria-pressed', 'true'); caselle.push(g);
      }
      griglia.replaceChildren.apply(griglia, caselle);
      var primo = griglia.querySelector('[data-g="' + (fuoco || scelto) + '"]:not(:disabled)') || griglia.querySelector('.oggi:not(:disabled)') || griglia.querySelector('button:not(:disabled)');
      if (primo) { primo.tabIndex = 0; if (fuoco) primo.focus(); }
    }
    function apri() {
      if (aperto) aperto(false);
      if (campo.disabled || campo.readOnly) return;
      var parti = da(campo.value || (campo.min && campo.min > oggi() ? campo.min : oggi())); vista = utc(parti.getUTCFullYear(), parti.getUTCMonth(), 1);
      pannello = el('div', 'data-it-pannello'); pannello.setAttribute('role', 'dialog'); pannello.setAttribute('aria-label', nome() || T.scegli); pannello.id = id;
      var testa = el('div', 'data-it-testa'), prima = el('button', '', '‹'), dopo = el('button', '', '›'), mese = el('select', 'data-it-mese'), anno = el('select', 'data-it-anno');
      prima.type = dopo.type = 'button'; prima.dataset.vai = '-1'; dopo.dataset.vai = '1'; prima.setAttribute('aria-label', T.prima); dopo.setAttribute('aria-label', T.dopo); mese.setAttribute('aria-label', T.mese); anno.setAttribute('aria-label', T.anno);
      for (var i = 0; i < 12; i++) mese.append(new Option(nomeMese.format(utc(2024, i, 1)), i));
      var questo = +oggi().slice(0, 4), a1 = campo.min ? +campo.min.slice(0, 4) : questo - 1, a2 = campo.max ? +campo.max.slice(0, 4) : questo + 3;
      for (i = a1; i <= a2; i++) anno.append(new Option(i, i));
      testa.append(prima, mese, anno, dopo);
      var piede = el('div', 'data-it-piede'), chiude = el('button', '', T.chiudi); chiude.type = 'button'; chiude.onclick = function () { chiudi(true); };
      if (!campo.required && campo.value) { var togli = el('button', '', T.togli); togli.type = 'button'; togli.onclick = function () { scegli(''); }; piede.append(togli); }
      piede.append(chiude);
      pannello.append(testa, el('div', 'data-it-giorni'), piede); box.append(pannello);
      function vai(k) { vista = utc(vista.getUTCFullYear(), vista.getUTCMonth() + k, 1); disegna(); }
      prima.onclick = function () { vai(-1); }; dopo.onclick = function () { vai(1); };
      mese.onchange = anno.onchange = function (e) { e.stopPropagation(); vista = utc(+anno.value, +mese.value, 1); disegna(); };
      pannello.addEventListener('input', function (e) { e.stopPropagation(); });
      pannello.addEventListener('click', function (e) { var g = e.target.closest('[data-g]'); if (g) scegli(g.dataset.g); });
      pannello.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); return chiudi(true); }
        var g = e.target.closest && e.target.closest('[data-g]'), passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!g || !passo) return;
        e.preventDefault(); var d = da(g.dataset.g); d.setUTCDate(d.getUTCDate() + passo); if (!libero(iso(d))) return;
        vista = utc(d.getUTCFullYear(), d.getUTCMonth(), 1); disegna(iso(d));
      });
      aperto = chiudi; b.setAttribute('aria-expanded', 'true'); disegna();
      var g = pannello.querySelector('[data-g][tabindex="0"]'); if (g) g.focus({ preventScroll: true });
      // Se esce dal bordo destro dello schermo si allinea a destra
      if (pannello.getBoundingClientRect().right > document.documentElement.clientWidth) pannello.classList.add('a-destra');
      pannello.scrollIntoView({ block: 'nearest' });
    }
    b.addEventListener('click', function () { if (pannello) chiudi(true); else apri(); });
    campo.addEventListener('invalid', function () { nonValido = true; setTimeout(function () { nonValido = false; }, 0); });
    campo.addEventListener('focus', function () { if (!nonValido) b.focus(); });
    campo.addEventListener('change', mostra); campo.addEventListener('data-it', mostra);
    // «Al» parte da «Dal»: data-dopo = id del primo giorno. I giorni prima non si scelgono; data-dopo-almeno = quanti giorni dopo (di base 0: può essere lo stesso giorno)
    var primo = campo.dataset.dopo && document.getElementById(campo.dataset.dopo);
    if (primo) {
      var lega = function () {
        if (!primo.value) return; var d = da(primo.value); d.setUTCDate(d.getUTCDate() + (+campo.dataset.dopoAlmeno || 0)); campo.min = iso(d);
        if (campo.value && campo.value < campo.min) { campo.value = ''; campo.dispatchEvent(new Event('change', { bubbles: true })); }
      };
      primo.addEventListener('change', lega); primo.addEventListener('data-it', lega); lega();
    }
    if (campo.form) campo.form.addEventListener('reset', function () { setTimeout(mostra, 0); });
    document.addEventListener('pointerdown', function (e) { if (pannello && !box.contains(e.target)) chiudi(false); });
    mostra();
  }
  function tutte(dove) { (dove || document).querySelectorAll('input[type="date"]').forEach(veste); }
  window.dataItaliana = tutte; tutte();
})();
