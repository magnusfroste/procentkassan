/* Procentkassan — procent och förändringsfaktor, matematik åk 7–9.
   En mekanik: välj förändringsfaktor, välj pris. Ingen tid, inga liv,
   fel svar kostar ingen stjärna och ger en förklaring. */
(function () {
  'use strict';
  var S = {
    ljud: true, niva: 1, index: 0, stjarnor: 0, totala: 0,
    faktor: null, pris: null, forsta: true, kollat: 0, last: false, rader: []
  };
  window.__pk = S;

  var $ = function (s) { return document.querySelector(s); };
  var BANK = window.__BANK;
  var el = {
    start: $('#startskarm'), spel: $('#spel'), fraga: $('#fraga'),
    varaNamn: $('#varaNamn'), prisStort: $('#prisStort'), andring: $('#andring'),
    fragTexte: $('#fragTexte'), formel: $('#formel'), faktorRad: $('#faktorRad'),
    prisRad: $('#prisRad'), stegText: $('#stegText'),
    aterkoppling: $('#aterkoppling'), visning: $('#visning'),
    nivaText: $('#nivaText'), stjarnText: $('#stjarnText'), prickar: $('#prickar'),
    klart: $('#klart'), klartTitel: $('#klartTitel'), klartText: $('#klartText'),
    klartStjarnor: $('#klartStjarnor'), klartKnapp: $('#klartKnapp'), klartIgen: $('#klartIgen'),
    ljud: $('#ljud'), framsteg: $('#framsteg'), kotten: $('#kotten'), vara: $('#vara')
  };
  var reducerad = false;
  try { reducerad = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- ljud ---------- */
  var ljudCtx = null;
  function blipp(freq, slag, tid, volym) {
    if (!S.ljud) return;
    try {
      if (!ljudCtx) ljudCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ljudCtx.createOscillator(), g = ljudCtx.createGain();
      o.type = slag || 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ljudCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(volym || 0.14, ljudCtx.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, ljudCtx.currentTime + (tid || 0.2));
      o.connect(g); g.connect(ljudCtx.destination);
      o.start(); o.stop(ljudCtx.currentTime + (tid || 0.2) + 0.03);
    } catch (e) {}
  }
  function tal(text) {
    if (!S.ljud) return;
    try { if (typeof window.__rost === 'function' && window.__rost(text)) return; } catch (e) {}
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'sv-SE'; u.rate = 0.98; u.pitch = 1.03;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  window.addEventListener('pointerdown', function enGang() {
    try { if (ljudCtx && ljudCtx.state === 'suspended') ljudCtx.resume(); } catch (e) {}
    window.removeEventListener('pointerdown', enGang);
  });

  /* ---------- Kotten ---------- */
  function kottenSvg(slag) {
    var kunskap = {
      glad: { ov: 0, mun: 'le' }, funderar: { ov: 1, mun: 'krok' },
      firar: { ov: -1, mun: 'gap' }, nyfiken: { ov: -1, mun: 'o' },
      imponerad: { ov: 0, mun: 'le' }
    };
    var t = kunskap[slag] || kunskap.glad;
    var spridd = t.ov === 1 ? 4 : 0, mun = t.mun;
    return '' +
      '<ellipse cx="60" cy="86" rx="38" ry="42" fill="#8C5A34"/>' +
      '<path d="M26 96 q34 -14 68 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 78 q30 -13 60 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M36 62 q24 -11 48 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 122 q16 -7 32 0" stroke="#6E4225" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      (slag === 'imponerad' ? '<path d="M60 34 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2z" fill="#E9B23C"/>' : '') +
      '<circle cx="46" cy="66" r="13" fill="#FFFDF7" stroke="#3A2718" stroke-width="3"/>' +
      '<circle cx="76" cy="66" r="13" fill="#FFFDF7" stroke="#3A2718" stroke-width="3"/>' +
      '<circle cx="' + (46 + (slag === 'nyfiken' ? 4 : 0)) + '" cy="' + (66 + (t.ov === 1 ? 3 : 0)) + '" r="6" fill="#222"/>' +
      '<circle cx="' + (76 + (slag === 'nyfiken' ? 4 : 0)) + '" cy="' + (66 + (t.ov === 1 ? 3 : 0)) + '" r="6" fill="#222"/>' +
      '<path d="M33 ' + (52 - spridd) + ' q13 -7 25 ' + (t.ov > 0 ? 5 : (t.ov < 0 ? -4 : 0)) + '" stroke="#3A2718" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M89 ' + (52 - spridd) + ' q-13 -7 -25 ' + (t.ov > 0 ? 5 : (t.ov < 0 ? -4 : 0)) + '" stroke="#3A2718" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      (mun === 'le' ? '<path d="M46 86 q14 14 28 0" stroke="#3A2718" stroke-width="4.5" fill="none" stroke-linecap="round"/>' : '') +
      (mun === 'o' ? '<ellipse cx="60" cy="88" rx="7" ry="9" fill="#3A2718"/>' : '') +
      (mun === 'krok' ? '<path d="M47 90 q8 -7 16 1 q5 5 11 -2" stroke="#3A2718" stroke-width="4.5" fill="none" stroke-linecap="round"/>' : '') +
      (mun === 'gap' ? '<path d="M44 82 q16 24 32 0 z" fill="#3A2718"/>' : '');
  }
  function sattKotten(slag) { el.kotten.innerHTML = kottenSvg(slag); }

  /* prisbricka i stället för varje vara — en tagg med hål */
  function taggSvg() {
    return '<path d="M14 18 h44 l28 28 -42 42 -30 -30 z" fill="#DDEDEF" stroke="#0F5F6B" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="36" r="6" fill="#FBF7EF" stroke="#0F5F6B" stroke-width="4"/>' +
      '<path d="M50 52 l16 16" stroke="#0F5F6B" stroke-width="5" stroke-linecap="round"/>';
  }

  /* ---------- blandning och text ---------- */
  function blanda(arr) {
    var b = arr.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }
  function dt() { return S.rader[S.index] || null; }
  function pengarKr(n) { return Number(n).toLocaleString('sv-SE') + ' kr'; }

  function visaPrickar() {
    var n = S.rader.length, i, d;
    el.prickar.innerHTML = '';
    for (i = 0; i < n; i++) {
      d = document.createElement('span');
      d.className = 'prick' + (i < S.index ? ' klar' : '') + (i === S.index ? ' nu' : '');
      el.prickar.appendChild(d);
    }
    el.framsteg.style.width = Math.round((S.index / n) * 100) + '%';
  }

  function intro(n) {
    if (n === 1) return 'Nivå 1. Välj förändringsfaktorn och sedan priset.';
    if (n === 2) return 'Nivå 2. Nu är procenten udda. Rabatt ger en faktor mindre än ett, höjning ger en faktor större än ett.';
    return 'Nivå 3. Nu vet du priset efter ändringen. Räkna baklänges till priset innan.';
  }
  function arBaklanges(p) { return p.typ.indexOf('baklanges') === 0; }

  function visaFraga() {
    var p = dt();
    S.faktor = null; S.pris = null; S.forsta = true; S.kollat = 0; S.last = false;
    el.fraga.classList.remove('svarad');
    el.aterkoppling.textContent = ''; el.aterkoppling.className = '';
    el.visning.textContent = ''; el.visning.className = '';
    el.vara.innerHTML = taggSvg();
    el.varaNamn.textContent = p.vara;
    el.prisStort.textContent = pengarKr(arBaklanges(p) ? p.efter : p.innan);
    el.andring.hidden = false;
    el.andring.className = (p.typ === 'rabatt' || p.typ === 'baklanges') ? 'rabatt' : 'hojning';
    el.andring.textContent = (p.typ === 'rabatt' || p.typ === 'baklanges' ? '−' : '+') + p.procent + ' %';
    el.fragTexte.textContent = p.fraga;
    el.nivaText.textContent = 'Nivå ' + S.niva;
    el.stjarnText.textContent = S.stjarnor;
    sattKotten('nyfiken');

    /* formeln: nivå 1–2 känner priset före, nivå 3 känner priset efter */
    if (arBaklanges(p)) {
      el.formel.innerHTML =
        '<button id="prisSlot" type="button" class="slot" aria-label="priset innan, inte valt">?</button>' +
        '<span class="ganger" aria-hidden="true">×</span>' +
        '<button id="faktorSlot" type="button" class="slot" aria-label="förändringsfaktor, inte vald">?</button>' +
        '<span class="ganger" aria-hidden="true">=</span>' +
        '<span class="tal">' + pengarKr(p.efter) + '</span>';
    } else {
      el.formel.innerHTML =
        '<span class="tal">' + pengarKr(p.innan) + '</span>' +
        '<span class="ganger" aria-hidden="true">×</span>' +
        '<button id="faktorSlot" type="button" class="slot" aria-label="förändringsfaktor, inte vald">?</button>' +
        '<span class="ganger" aria-hidden="true">=</span>' +
        '<button id="prisSlot" type="button" class="slot" aria-label="priset, inte valt">?</button>';
    }

    /* faktorbrickorna */
    el.faktorRad.innerHTML = '';
    blanda(p.faktorer).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'kort'; b.textContent = v;
      b.dataset.v = v;
      b.setAttribute('aria-label', 'förändringsfaktor ' + v);
      b.addEventListener('click', function () { valjFaktor(v, b); });
      el.faktorRad.appendChild(b);
    });
    el.prisRad.innerHTML = '';
    el.prisRad.hidden = true;
    el.stegText.textContent = '1. Välj faktor · 2. Välj pris';

    visaPrickar();
    tal(p.sager + ' ' + p.fraga);
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_start');
  }

  function slot(sel) { return document.getElementById(sel); }

  function valjFaktor(v, b) {
    if (S.last) return;
    S.faktor = v;
    Array.prototype.forEach.call(el.faktorRad.children, function (k) {
      k.classList.remove('vald'); k.setAttribute('aria-pressed', 'false');
    });
    b.classList.add('vald'); b.setAttribute('aria-pressed', 'true');
    var s = slot('faktorSlot');
    if (s) {
      s.textContent = v; s.className = 'slot vald';
      s.setAttribute('aria-label', 'förändringsfaktor ' + v);
    }
    blipp(520, 'sine', 0.09, 0.08);
    if (el.prisRad.hidden) byggPriser();
  }

  function byggPriser() {
    var p = dt();
    el.prisRad.innerHTML = '';
    var forsta = p.priser[0];
    blanda(p.priser).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'kort'; b.textContent = v;
      b.dataset.v = v; b.dataset.ratt = (v === forsta) ? '1' : '0';
      b.setAttribute('aria-label', 'pris ' + v);
      b.addEventListener('click', function () { valjPris(v, b); });
      el.prisRad.appendChild(b);
    });
    el.prisRad.hidden = false;
    el.stegText.textContent = '2. Välj pris som stämmer';
  }

  function valjPris(v, b) {
    if (S.last) return;
    S.pris = v;
    Array.prototype.forEach.call(el.prisRad.children, function (k) {
      k.classList.remove('vald'); k.setAttribute('aria-pressed', 'false');
    });
    b.classList.add('vald'); b.setAttribute('aria-pressed', 'true');
    var s = slot('prisSlot');
    if (s) {
      s.textContent = v; s.className = 'slot vald';
      s.setAttribute('aria-label', 'priset ' + v);
    }
    blipp(560, 'sine', 0.09, 0.08);
    setTimeout(kolla, 260);
  }

  function kolla() {
    if (S.last || S.faktor === null || S.pris === null) return;
    var p = dt();
    var rattFaktor = S.faktor === p.faktor;
    var rattPris = S.pris === p.svarPengar;
    if (rattFaktor && rattPris) { ratt(p); return; }

    S.kollat++; S.forsta = false;
    if (window.skolappar && window.skolappar.event) window.skolappar.event('hint');
    blipp(230, 'sine', 0.18, 0.1);
    if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) {} }
    var fs = slot('faktorSlot'), ps = slot('prisSlot');
    if (fs) fs.className = 'slot' + (rattFaktor ? ' ratt' : ' fel');
    if (ps) ps.className = 'slot' + (rattPris ? ' ratt' : ' fel');
    if (!rattFaktor) {
      el.aterkoppling.textContent = p.typ === 'hojning' || p.typ === 'baklänges_hojning' || p.typ === 'baklanges_hojning'
        ? 'Nästan. Vid en höjning blir faktorn större än 1.'
        : 'Nästan. Faktorn ska visa hur stor del av priset som är kvar.';
      sattKotten('funderar');
      tal(el.aterkoppling.textContent);
      Array.prototype.forEach.call(el.faktorRad.children, function (k) {
        if (k.dataset.v === S.faktor) k.classList.add('fel');
      });
    } else if (!rattPris) {
      el.aterkoppling.textContent = 'Rätt faktor! Räkna om priset en gång till.';
      sattKotten('funderar');
      tal('Rätt faktor! Räkna om priset en gång till.');
      Array.prototype.forEach.call(el.prisRad.children, function (k) {
        if (k.dataset.v === S.pris) k.classList.add('fel');
      });
    }
    el.aterkoppling.className = 'visa fel';
    if (S.kollat >= 2) visaRatt(p);
    setTimeout(function () {
      S.faktor = null; S.pris = null;
      var f = slot('faktorSlot'), pr = slot('prisSlot');
      if (f) { f.textContent = '?'; f.className = 'slot'; }
      if (pr) { pr.textContent = '?'; pr.className = 'slot'; }
      Array.prototype.forEach.call(el.faktorRad.children, function (k) {
        k.classList.remove('vald', 'fel'); k.disabled = false;
      });
      Array.prototype.forEach.call(el.prisRad.children, function (k) {
        k.classList.remove('vald', 'fel'); k.disabled = false;
      });
      el.prisRad.hidden = true;
      el.stegText.textContent = '1. Välj faktor · 2. Välj pris';
    }, S.kollat >= 2 ? 2400 : 1500);
  }

  function visaRatt(p) {
    Array.prototype.forEach.call(el.faktorRad.children, function (k) {
      if (k.dataset.v === p.faktor) k.classList.add('puls');
      else k.classList.add('slocknad');
    });
    /* priserna finns bara i DOM om prisraden byggts */
    if (el.prisRad.children.length === 0) byggPriser();
    el.prisRad.hidden = false;
    Array.prototype.forEach.call(el.prisRad.children, function (k) {
      if (k.dataset.v === p.svarPengar) k.classList.add('puls');
      else k.classList.add('slocknad');
    });
    el.aterkoppling.textContent = p.forklaring;
    el.aterkoppling.className = 'visa fel';
    tal('Titta på den bricka som lyser.');
  }

  function ratt(p) {
    S.last = true;
    var fs = slot('faktorSlot'), ps = slot('prisSlot');
    if (fs) fs.className = 'slot ratt';
    if (ps) ps.className = 'slot ratt';
    el.fraga.classList.add('svarad');
    Array.prototype.forEach.call(el.faktorRad.children, function (k) {
      k.disabled = true;
      if (k.dataset.v === p.faktor) k.classList.add('ratt'); else k.classList.add('slocknad');
    });
    Array.prototype.forEach.call(el.prisRad.children, function (k) {
      k.disabled = true;
      if (k.dataset.v === p.svarPengar) k.classList.add('ratt'); else k.classList.add('slocknad');
    });
    if (S.forsta) { S.stjarnor++; S.totala++; }
    el.stjarnText.textContent = S.stjarnor;
    el.aterkoppling.textContent = 'Rätt!';
    el.aterkoppling.className = 'visa ratt';
    el.visning.textContent = p.visa;
    el.visning.className = 'visa';
    sattKotten(S.stjarnor >= 5 ? 'imponerad' : 'glad');
    blipp(660, 'triangle', 0.16); setTimeout(function () { blipp(880, 'triangle', 0.22); }, 120);
    tal('Rätt!');
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_done', 100);
    setTimeout(nasta, 2400);
  }

  function nasta() {
    S.index++;
    if (S.index >= S.rader.length) { klart(); return; }
    visaFraga();
  }

  function klart() {
    var n = S.rader.length, antal = S.stjarnor;
    el.klartStjarnor.textContent = antal > 0 ? new Array(antal + 1).join('⭐') : '–';
    el.klartTitel.textContent = 'Nivå ' + S.niva + ' klar!';
    el.klartText.textContent = antal + ' av ' + n + ' stjärnor. ' +
      (S.niva < 3 ? 'Nästa nivå väntar.' : 'Du har klarat alla tre nivåerna – ' + S.totala + ' stjärnor.');
    el.klartKnapp.textContent = S.niva < 3 ? 'Nästa nivå' : 'Spela igen';
    el.klart.hidden = false;
    sattKotten(antal >= 5 ? 'imponerad' : 'firar');
    blipp(523, 'triangle', 0.18); setTimeout(function () { blipp(784, 'triangle', 0.3); }, 150);
    if (S.niva === 3) tal('Alla tre nivåerna är klara!');
    else tal('Nivå ' + S.niva + ' klar. Du fick ' + antal + (antal === 1 ? ' stjärna.' : ' stjärnor.'));
    if (window.skolappar && window.skolappar.event) window.skolappar.event('level', S.niva);
  }

  function startaNiva(n) {
    S.niva = n; S.index = 0; S.stjarnor = 0;
    S.rader = blanda(BANK['niva' + n]);
    el.klart.hidden = true;
    el.spel.hidden = false;
    el.start.hidden = true;
    if (window.skolappar && window.skolappar.event) window.skolappar.event('level', n);
    visaFraga();
  }

  /* ---------- speltest-hake ---------- */
  window.__pkStarta = startaNiva;
  window.__pkKolla = kolla;
  window.__pkFaktor = function (v) {
    var b = null;
    Array.prototype.forEach.call(el.faktorRad.children, function (k) { if (k.dataset.v === v) b = k; });
    if (b) { b.click(); return true; } return false;
  };
  window.__pkPris = function (v) {
    var b = null;
    Array.prototype.forEach.call(el.prisRad.children, function (k) { if (k.dataset.v === v) b = k; });
    if (b) { b.click(); return true; } return false;
  };

  /* ---------- start ---------- */
  $('#kottenStart').innerHTML = kottenSvg('nyfiken');
  $('#play').addEventListener('click', function () { startaNiva(1); });
  el.klartKnapp.addEventListener('click', function () {
    if (S.niva < 3) startaNiva(S.niva + 1); else startaNiva(1);
  });
  el.klartIgen.addEventListener('click', function () { startaNiva(S.niva); });
  el.ljud.addEventListener('click', function () {
    S.ljud = !S.ljud;
    el.ljud.textContent = S.ljud ? '🔊' : '🔇';
    el.ljud.setAttribute('aria-pressed', String(S.ljud));
    el.ljud.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Slå på ljudet');
    if (!S.ljud) {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      if (typeof window.__rostStopp === 'function') window.__rostStopp();
      if (window.skolappar && window.skolappar.event) window.skolappar.event('sound_off');
    }
    blipp(600, 'triangle', 0.12);
  });
  document.addEventListener('keydown', function (ev) {
    if (el.start.hidden === false) return;
    if (!el.klart.hidden) return;
    var i = ['1', '2', '3'].indexOf(ev.key);
    if (i >= 0) {
      var rad = el.prisRad.hidden ? el.faktorRad : el.prisRad;
      if (rad.children[i]) rad.children[i].click();
    }
  });
})();