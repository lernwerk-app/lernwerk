/* Startseite, Lehrkräfte- und Projektseite: Sprache, Einblenden beim Scrollen, hochzählende Zahlen,
   Lernies Augen, Überraschung, Lern-Typ-Quiz, Sparrechner und Vergleich.
   Alles läuft nur im Browser. Es wird nichts verschickt und nichts geladen.
   Gespeichert wird nur die gewählte Sprache der Startseite (localStorage „lernwerk-start-lang“). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Sprache (nur auf der Startseite) ---------- */
  var L = window.LWT || null;
  var SUP = ['de', 'en', 'fr', 'uk', 'ru', 'tr', 'ar'];
  var KEY = 'lernwerk-start-lang';
  var cur = 'de';
  var hatDaten = false;
  try { hatDaten = !!localStorage.getItem('lernapp'); } catch (e) {}

  function waehle() {
    try { var s = localStorage.getItem(KEY); if (SUP.indexOf(s) >= 0) return s; } catch (e) {}
    try { var a = JSON.parse(localStorage.getItem('lernapp') || 'null'); if (a && SUP.indexOf(a.lang) >= 0) return a.lang; } catch (e) {} // Sprache aus der App
    var n = navigator.languages || [navigator.language || 'de'];
    for (var i = 0; i < n.length; i++) { var c = String(n[i]).slice(0, 2).toLowerCase(); if (SUP.indexOf(c) >= 0) return c; }
    return 'de';
  }
  function t(k, v) {
    var s = (L && L[cur] && L[cur][k]) || (L && L.de[k]) || '';
    if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  }
  function locale() { return cur === 'ar' ? 'ar-u-nu-latn' : cur; }
  function euro(n) {
    try { return new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n); }
    catch (e) { return n + ' €'; }
  }
  function setze(lang) {
    if (!L) return;
    cur = lang;
    doc.lang = lang;
    doc.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('title');
    // Texte stammen nur aus start/text.js (feste Texte, keine Eingaben) – darum innerHTML für <br>/<span>.
    $$('[data-t]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-t')); });
    $$('[data-ta]').forEach(function (el) {
      el.getAttribute('data-ta').split(';').forEach(function (p) { var q = p.split(':'); el.setAttribute(q[0], t(q[1])); });
    });
    var code = $('#lngCode'); if (code) code.textContent = lang.toUpperCase();
    var sum = $('.lng summary'); if (sum) sum.setAttribute('aria-label', t('lang') + ': ' + ($('.lng-m [data-lang="' + lang + '"]') || {}).textContent);
    $$('.lng-m button').forEach(function (b) { if (b.getAttribute('data-lang') === lang) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    quizZeichnen(); rechnen(); werten();
  }
  if (L && doc.hasAttribute('data-i18n')) {
    // Wer schon Lerndaten hat, sieht „Weiter lernen“ (es wird nur geprüft, OB Daten da sind)
    if (hatDaten) { var cta = $('.nav-cta'); if (cta) { cta.setAttribute('data-ta', 'aria-label:nav.cont'); $('span', cta).setAttribute('data-t', 'nav.cont'); } }
    var menu = $('.lng');
    $$('.lng-m button').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-lang');
        try { localStorage.setItem(KEY, l); } catch (e) {}
        setze(l); menu.open = false; $('summary', menu).focus();
      });
    });
    document.addEventListener('click', function (e) { if (menu && menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  }

  /* ---------- Einblenden beim Scrollen + Zahlen hochzählen ---------- */
  function zaehle(el) {
    var ziel = +el.getAttribute('data-n'), echt = el.textContent;
    if (reduce || !ziel) return;
    var t0 = null;
    function f(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? Math.round(ziel * e).toLocaleString('de-DE') : echt;
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        $$('[data-n]', e.target).forEach(zaehle);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Lernies Augen folgen dem Zeiger ---------- */
  var augen = $$('.lw-l'), px = null, py = null, wartet = false;
  function schauen() {
    wartet = false;
    augen.forEach(function (svg) {
      var r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
      $$('.pu', svg).forEach(function (pu, i) {
        if (px === null) { pu.removeAttribute('transform'); return; }
        var cx = r.left + (i ? 76 : 44) / 120 * r.width, cy = r.top + 64 / 120 * r.height;
        var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(3.2, d / 40);
        pu.setAttribute('transform', 'translate(' + (dx / d * m - 1).toFixed(2) + ' ' + (dy / d * m - 1).toFixed(2) + ')');
      });
    });
  }
  function bewegt(x, y) { px = x; py = y; if (!wartet) { wartet = true; requestAnimationFrame(schauen); } }
  addEventListener('pointermove', function (e) { bewegt(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerdown', function (e) { bewegt(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('mouseleave', function () { px = null; requestAnimationFrame(schauen); });

  /* ---------- Überraschung: fünfmal schnell auf Lernie tippen ---------- */
  var mascot = $('#mascot'), klicks = [];
  function toast(s) {
    var el = $('#toast'); if (!el) return;
    el.textContent = s; el.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }
  function konfetti(x, y) {
    if (reduce) return;
    var c = document.createElement('canvas'), g = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c); g.scale(dpr, dpr);
    var farben = ['#FF2E44', '#FFEC00', '#FFFFFF', '#FF8FA0', '#3DDC84', '#FFC400'], teile = [];
    for (var i = 0; i < 170; i++) {
      var w = Math.random() * Math.PI - Math.PI, v = 6 + Math.random() * 9;
      teile.push({ x: x, y: y, vx: Math.cos(w) * v * 0.9, vy: Math.sin(w) * v - 4, r: Math.random() * 6, dr: (Math.random() - .5) * .4, s: 5 + Math.random() * 6, f: farben[i % farben.length] });
    }
    var t0 = performance.now();
    (function zug(ts) {
      var p = (ts - t0) / 3200;
      g.clearRect(0, 0, innerWidth, innerHeight);
      teile.forEach(function (q) {
        q.vy += 0.28; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.r += q.dr;
        g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.globalAlpha = Math.max(0, 1 - p * p);
        g.fillStyle = q.f; g.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); g.restore();
      });
      if (p < 1) requestAnimationFrame(zug); else c.remove();
    })(t0);
  }
  if (mascot) mascot.addEventListener('click', function () {
    var jetzt = Date.now();
    klicks = klicks.filter(function (k) { return jetzt - k < 2000; }); klicks.push(jetzt);
    mascot.classList.remove('hop'); void mascot.offsetWidth; mascot.classList.add('hop');
    if (klicks.length >= 5) {
      klicks = [];
      var an = !mascot.classList.contains('crowned');
      mascot.classList.toggle('crowned', an);
      if (an) { var r = mascot.getBoundingClientRect(); konfetti(r.left + r.width / 2, r.top + r.height / 3); toast(t('egg') || 'Du hast Lernie gekrönt! 👑'); }
    }
  });

  /* ---------- Lern-Typ-Quiz ---------- */
  var qz = $('#qz'), antworten = [];
  var TYP = [['a', 'cards'], ['b', 'target'], ['c', 'flask'], ['d', 'cal']];
  var ICON = {
    cards: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    flask: '<path d="M9 3h6M10 3v6L4 20a1 1 0 0 0 1 1.5h14A1 1 0 0 0 20 20L14 9V3"/><path d="M7 15h10"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
  };
  var svg = function (n, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; };
  function quizZeichnen(fokus) {
    if (!qz || !L) return;
    var n = antworten.length, h = '';
    if (n < 4) {
      h = '<div class="qz-in"><div class="qz-top"><span>' + t('q.of', { n: n + 1 }) + '</span><span>' + Math.round(n / 4 * 100) + ' %</span></div>' +
        '<div class="qz-bar"><i style="width:' + (n / 4 * 100) + '%"></i></div><h3 tabindex="-1">' + t('q.' + (n + 1)) + '</h3><div class="qz-a">' +
        TYP.map(function (x, i) { return '<button type="button" data-i="' + i + '"><b>' + 'ABCD'[i] + '</b><span>' + t('q.' + (n + 1) + x[0]) + '</span></button>'; }).join('') + '</div></div>';
    } else {
      var z = [0, 0, 0, 0]; antworten.forEach(function (a) { z[a]++; });
      var best = Math.max.apply(null, z), sieger = antworten[antworten.length - 1];
      if (z[sieger] !== best) sieger = z.indexOf(best); // Gleichstand: die letzte Antwort entscheidet
      var k = TYP[sieger][0];
      h = '<div class="qz-in qz-r"><div class="qz-bar"><i style="width:100%"></i></div><span class="bx">' + svg(TYP[sieger][1], 34) + '</span><small>' + t('q.res') + '</small>' +
        '<h3 tabindex="-1">' + t('r.' + k + 't') + '</h3><p>' + t('r.' + k + 'd') + '</p><div class="chips">' +
        t('r.' + k + 'f').split(' · ').map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
        '<div class="qz-b"><a class="btn btn-r" href="app.html">' + t('q.go') + '</a><button type="button" class="btn btn-g" data-neu="1">' + t('q.again') + '</button></div></div>';
    }
    qz.innerHTML = h;
    if (fokus) { var hh = $('h3', qz); if (hh) hh.focus({ preventScroll: true }); }
  }
  if (qz) qz.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-neu')) antworten = []; else antworten.push(+b.getAttribute('data-i'));
    quizZeichnen(true);
  });

  /* ---------- Sparrechner ---------- */
  var cA = $('#cApps'), cP = $('#cPrice'), cY = $('#cYears');
  function rechnen(puls) {
    if (!cA || !L) return;
    var a = +cA.value, p = +cP.value, y = +cY.value, jahr = a * p * 12, alle = jahr * y;
    $('#oApps').textContent = a; $('#oPrice').textContent = euro(p); $('#oYears').textContent = y;
    $('#rTotal').textContent = euro(alle); $('#rYear').textContent = euro(jahr);
    $('#rTotalL').textContent = t('c.yn', { n: y });
    $('#rFun').textContent = t('c.fun', { n: Math.floor(alle / 10) });
    $('#rFun').style.visibility = alle >= 10 ? '' : 'hidden';
    if (puls) { var b = $('#rTotal'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  }
  [cA, cP, cY].forEach(function (i) { if (i) i.addEventListener('input', function () { rechnen(true); }); });

  /* ---------- Vergleich: Wertung nach dem, was wichtig ist ---------- */
  var vg = $('#vg');
  function werten() {
    if (!vg || !L) return;
    var summe = [0, 0, 0], an = 0;
    $$('tbody tr', vg).forEach(function (tr) {
      var ja = $('.tg', tr).getAttribute('aria-pressed') === 'true';
      tr.classList.toggle('off', !ja);
      if (!ja) return;
      an++;
      $$('td', tr).forEach(function (td, i) { summe[i] += +td.getAttribute('data-v'); });
    });
    summe.forEach(function (s, i) {
      var p = an ? Math.round(s / an * 100) : 0;
      $('#sc' + i).textContent = an ? p + ' %' : '–';
      $('#sb' + i).style.width = p + '%';
    });
  }
  if (vg) vg.addEventListener('click', function (e) {
    var b = e.target.closest('.tg'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    werten();
  });

  if (L && doc.hasAttribute('data-i18n')) setze(waehle()); else { quizZeichnen(); rechnen(); werten(); }

  /* Offline-Speicher: derselbe Service Worker wie in der App */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
