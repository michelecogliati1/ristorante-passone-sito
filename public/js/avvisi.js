// ═══════════════════════════════════════════════════════════════════════
// Banner in testata e popup degli eventi, dal foglio Google
// (scheda «Sito · Banner e popup» del foglio delle cene a tema).
//
// Rispetto al sito del TRE, da cui prende l'idea:
// - le date «Dal» e «Al» le controlla il browser al momento della visita, non la
//   pubblicazione: un avviso programmato si accende e si spegne da solo, giusto;
// - il foglio si legge da /api/sito/ (cache di 30 secondi sulla CDN): niente da pubblicare;
// - l'ultimo stato resta nel browser, così il banner compare subito anche nelle pagine dopo;
// - con più eventi insieme (17/12/2026) il banner li fa girare con un contatore e il popup li
//   mette in fila in un solo riquadro, dal più vicino; massimo tre;
// - ogni avviso del banner ha il suo colore (amaranto, oro, inchiostro): il cambio si nota (17/12);
// - il banner chiuso e il popup visto restano tali finché non cambia l'insieme degli avvisi: se ne
//   arriva uno nuovo, tornano tutti, così si vedono sempre tutte le date (17/12/2026);
// - il popup non si apre sulla pagina dove porta il suo unico avviso, né sopra un altro popup;
// - in inglese (/en-gb/) usa i testi inglesi del foglio, se ci sono (campo «en»).
// I testi entrano sempre come testo (textContent), mai come HTML.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var posto = document.querySelector('[data-avvisi-banner]');
  if (!posto) return;
  var CACHE = 'passone-avvisi', ls = window.localStorage;
  function leggi(k) { try { return ls.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { ls.setItem(k, v); } catch (e) {} }

  // Oggi a Montevecchia, come «aaaa-mm-gg»
  var oggi = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  function attivo(a) { return (!a.dal || a.dal <= oggi) && (!a.al || a.al >= oggi); }
  function percorso(link) { try { return new URL(link, location.href).pathname; } catch (e) { return ''; } }
  function el(tag, classe, testo) { var n = document.createElement(tag); if (classe) n.className = classe; if (testo) n.textContent = testo; return n; }
  var EN = /^\/en-gb\//.test(location.pathname);
  var T = EN
    ? { scopri: 'Find out more', dopo: 'Next notice', chiudiTutti: 'Close the notices', chiudi: 'Close the notice', chiudiPopup: 'Close', prossime: 'Coming up', aspettiamo: 'We look forward to seeing you at the Passone' }
    : { scopri: 'Scopri di più', dopo: 'Avviso successivo', chiudiTutti: 'Chiudi gli avvisi', chiudi: 'Chiudi l’avviso', chiudiPopup: 'Chiudi', prossime: 'Le prossime date', aspettiamo: 'Ti aspettiamo al Passone' };
  // In inglese i testi della colonna EN del foglio; quelli vuoti restano in italiano
  function lingua(a) {
    if (!EN || !a.en) return a;
    var b = {}; for (var k in a) b[k] = a[k];
    ['occhiello', 'titolo', 'testo', 'bottone', 'link'].forEach(function (k) { if (a.en[k]) b[k] = a.en[k]; });
    return b;
  }
  function firmaDi(lista) { return lista.map(function (x) { return x.id; }).sort().join(','); }
  function traccia(evento, a) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: evento, avviso: a.titolo, link: a.link }); }

  // Più eventi insieme (17/12/2026): prima quello che finisce prima, poi l'ordine del foglio
  function inFila(avvisi, tipoEscluso) {
    return avvisi.map(function (x, n) { return { a: x, n: n }; })
      .filter(function (o) { return o.a.tipo !== tipoEscluso && attivo(o.a); })
      .sort(function (p, q) { return ((p.a.al || '9999') < (q.a.al || '9999') ? -1 : (p.a.al || '9999') > (q.a.al || '9999') ? 1 : p.n - q.n); })
      .map(function (o) { return o.a; });
  }
  var fermo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── Banner: uno alla volta; con più avvisi gira ogni 7 secondi e il contatore passa al successivo ───
  var bannerFirma = null, giro = null;
  function altezza() {
    var b = posto.firstElementChild;
    document.documentElement.style.setProperty('--altezza-avviso', b ? b.offsetHeight + 'px' : '0px');
  }
  function svuota() { clearInterval(giro); posto.replaceChildren(); bannerFirma = null; altezza(); }
  function banner(avvisi) {
    var lista = inFila(avvisi, 'popup');
    var firma = firmaDi(lista);
    if (leggi('passone-banner-chiuso') === firma) lista = [];
    if (firma === bannerFirma) return;
    svuota();
    if (!lista.length) return;
    bannerFirma = firma;
    var indice = 0;
    var b = el('div', 'avviso-banner');
    var testo = el('p', 'avviso-banner__testo');
    var l = el('a', 'avviso-banner__link');
    var conta = null;
    function mostra(k) {
      indice = (k + lista.length) % lista.length;
      var a = lista[indice];
      b.dataset.tono = String(indice % 3);
      testo.replaceChildren(el('strong', '', a.titolo));
      if (a.testo) testo.appendChild(el('span', 'avviso-banner__extra', ' · ' + a.testo));
      l.hidden = !a.link;
      if (a.link) { l.href = a.link; l.textContent = a.bottone || T.scopri; }
      if (conta) conta.textContent = (indice + 1) + '/' + lista.length + ' ›';
      altezza();
    }
    l.addEventListener('click', function () { traccia('avviso_banner_clic', lista[indice]); });
    b.appendChild(testo);
    b.appendChild(l);
    if (lista.length > 1) {
      conta = el('button', 'avviso-banner__conta');
      conta.type = 'button';
      conta.setAttribute('aria-label', T.dopo);
      conta.addEventListener('click', function () { mostra(indice + 1); clearInterval(giro); });
      b.appendChild(conta);
      if (!fermo) {
        var parti = function () { clearInterval(giro); giro = setInterval(function () { mostra(indice + 1); }, 7000); };
        b.addEventListener('mouseenter', function () { clearInterval(giro); });
        b.addEventListener('mouseleave', parti);
        b.addEventListener('focusin', function () { clearInterval(giro); });
        parti();
      }
    }
    var x = el('button', 'avviso-banner__chiudi');
    x.type = 'button';
    x.setAttribute('aria-label', lista.length > 1 ? T.chiudiTutti : T.chiudi);
    x.textContent = '×';
    // Chiude tutti quelli in fila: un avviso nuovo nel foglio fa ricomparire il banner con tutti
    x.addEventListener('click', function () { scrivi('passone-banner-chiuso', firma); svuota(); });
    b.appendChild(x);
    posto.appendChild(b);
    mostra(0);
  }
  window.addEventListener('resize', altezza);

  // ─── Popup: una volta sola; con più eventi un solo popup con le schede in fila (massimo tre) ───
  var popupFatto = false;
  function scheda(a, classe, bottone) {
    var corpo = el('div', classe);
    if (a.occhiello) corpo.appendChild(el('p', 'occhiello', a.occhiello));
    corpo.appendChild(el(bottone ? 'h2' : 'h3', bottone ? 't-h3' : 't-h4', a.titolo));
    if (a.testo) corpo.appendChild(el('p', '', a.testo));
    if (a.link) {
      var l = el('a', bottone ? 'btn' : 'popup--avvisi__link', a.bottone || T.scopri);
      l.href = a.link;
      l.addEventListener('click', function () { traccia('avviso_popup_clic', a); });
      corpo.appendChild(l);
    }
    return corpo;
  }
  function foto(a, classe) {
    var img = el('img', classe);
    img.src = a.immagine; img.alt = ''; img.width = 640; img.height = 400; img.decoding = 'async';
    return img;
  }
  function popup(avvisi) {
    if (popupFatto) return;
    var qui = location.pathname;
    var lista = inFila(avvisi, 'banner').slice(0, 3);
    var firma = firmaDi(lista);
    if (!lista.length || leggi('passone-popup-visto') === firma) return;
    // Un avviso solo che porta proprio a questa pagina: niente popup (con più avvisi resta)
    if (lista.length === 1 && lista[0].link && percorso(lista[0].link) === qui) return;
    popupFatto = true;
    setTimeout(function () {
      if (document.querySelector('dialog[open]') || document.documentElement.classList.contains('menu-aperto')) { popupFatto = false; return; }
      var piu = lista.length > 1;
      var d = el('dialog', 'popup popup--avviso' + (piu ? ' popup--avvisi' : ''));
      d.setAttribute('aria-label', piu ? T.prossime : lista[0].titolo);
      var chiudi = el('button', 'popup__chiudi popup__chiudi--sopra');
      chiudi.type = 'button';
      chiudi.innerHTML = '<img src="/img/icone/chiudi.svg" width="24" height="24" alt=""><span class="solo-lettori"></span>';
      chiudi.lastChild.textContent = T.chiudiPopup;
      chiudi.addEventListener('click', function () { d.close(); });
      d.appendChild(chiudi);
      if (!piu) {
        if (lista[0].immagine) d.appendChild(foto(lista[0], 'popup--avviso__foto'));
        d.appendChild(scheda(lista[0], 'popup--avviso__corpo', true));
      } else {
        var testa = el('div', 'popup--avvisi__testa');
        testa.appendChild(el('p', 'occhiello', T.prossime));
        testa.appendChild(el('h2', 't-h3', T.aspettiamo));
        d.appendChild(testa);
        var ul = el('ul', 'popup--avvisi__lista');
        lista.forEach(function (a) {
          var li = el('li', 'popup--avvisi__voce');
          if (a.immagine) li.appendChild(foto(a, 'popup--avvisi__foto'));
          li.appendChild(scheda(a, 'popup--avvisi__corpo', false));
          ul.appendChild(li);
        });
        d.appendChild(ul);
      }
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      d.addEventListener('close', function () { document.documentElement.classList.remove('popup-aperto'); d.remove(); });
      document.body.appendChild(d);
      d.showModal();
      document.documentElement.classList.add('popup-aperto');
      scrivi('passone-popup-visto', firma);
      lista.forEach(function (a) { traccia('avviso_popup_visto', a); });
    }, 4000);
  }

  function usa(avvisi) { if (Array.isArray(avvisi)) { avvisi = avvisi.map(lingua); banner(avvisi); popup(avvisi); } }

  // Prima l'ultimo stato salvato (banner subito), poi quello fresco
  try { usa((JSON.parse(leggi(CACHE) || 'null') || {}).avvisi); } catch (e) {}
  fetch('/api/sito/', { headers: { accept: 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return;
      scrivi(CACHE, JSON.stringify({ avvisi: d.avvisi || [] }));
      usa(d.avvisi || []);
      if (!(d.avvisi || []).length && bannerFirma) svuota();
    })
    .catch(function () {});
})();
