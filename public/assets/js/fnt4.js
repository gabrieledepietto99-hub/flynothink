/*
 * FlyNoThink 4.0 · navigazione, comparsa delle sezioni, modulo di interesse.
 * Nessuna libreria. Senza JavaScript la pagina resta completa e leggibile; solo l'invio del modulo richiede JS.
 */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;

  /* ---- barra di navigazione: fondo pieno appena si lascia l'hero ---- */
  var nav = d.querySelector('[data-nav]');
  var themed = Array.prototype.slice.call(d.querySelectorAll('[data-theme]'));
  var links = Array.prototype.slice.call(d.querySelectorAll('.nav-links a[data-sec]'));
  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle('is-solid', w.scrollY > 40);
    // la barra prende il tema della sezione che le passa sotto (chiara su fondo chiaro, scura su fondo scuro)
    var y = nav.offsetHeight / 2, cur = null;
    for (var i = 0; i < themed.length; i++) { var r = themed[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { cur = themed[i]; break; } }
    nav.classList.toggle('is-light', !!cur && cur.getAttribute('data-theme') === 'light' && w.scrollY > 40);
    var id = cur && cur.id;
    links.forEach(function (a) { if (id && a.getAttribute('data-sec').split(' ').indexOf(id) > -1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- comparsa: si nascondono solo gli elementi ancora sotto la piega, e solo se l'osservatore esiste ---- */
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in w && !reduce) {
    root.classList.add('js-motion');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(d.querySelectorAll('.rv'), function (el) {
      if (el.getBoundingClientRect().top > w.innerHeight) {
        // elementi fratelli (liste, pilastri, schede, FAQ) entrano in sequenza, non tutti insieme
        var sib = Array.prototype.filter.call(el.parentNode.children, function (s) { return s.classList && s.classList.contains('rv'); });
        var i = sib.indexOf(el); if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
        el.classList.add('pre'); io.observe(el);
      }
    });

    /* parallasse leggero sulla fascia fotografica: la foto scorre più lenta della pagina */
    var bands = Array.prototype.slice.call(d.querySelectorAll('[data-parallax] img'));
    var ticking = false;
    var para = function () {
      ticking = false;
      bands.forEach(function (img) {
        var r = img.parentNode.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > w.innerHeight) return;
        var p = (r.top + r.height / 2 - w.innerHeight / 2) / (w.innerHeight + r.height);   // da -0,5 a 0,5
        img.style.transform = 'translate3d(0,' + (p * -14).toFixed(2) + '%,0)';
      });
    };
    if (bands.length) { w.addEventListener('scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(para); } }, { passive: true }); para(); }
  }

  /* ---- modulo: due schede (portiere 18+ / genitore), solo nome ed email ---- */
  var C = w.FNT_CONFIG || {}, ml = C.mailerlite || {};
  var form = d.getElementById('lead-form');
  if (!form) return;
  var $ = function (s) { return form.querySelector(s); };
  var tabs = Array.prototype.slice.call(form.querySelectorAll('[role=tab]'));
  var panels = { portiere: $('#panel-portiere'), genitore: $('#panel-genitore') };
  var parentsOn = C.parentsEnabled === true;
  var closedBox = $('[data-parents-closed]'), openBox = $('[data-parents-open]'), common = $('[data-form-common]');
  var nome = $('#f-nome'), email = $('#f-email'), adulto = $('#f-adulto');
  var gFiglio = $('#g-figlio'), gNome = $('#g-nome'), gEmail = $('#g-email'), gEta = $('#g-eta'), gResp = $('#g-resp');
  var promo = $('#f-promo'), trap = $('#f-sito');
  var btn = $('[data-submit]'), btnLabel = $('[data-submit-label]'), spin = $('[data-spinner]'), msg = $('[data-form-msg]');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var touched = false, busy = false, LABEL = btnLabel.textContent, mode = 'portiere';

  closedBox.hidden = parentsOn; openBox.hidden = !parentsOn;
  function select(name, focus) {
    mode = name; touched = false; msg.hidden = true;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.portiere.hidden = name !== 'portiere'; panels.genitore.hidden = name !== 'genitore';
    // senza percorso genitori attivo non c'è nulla da inviare: si nasconde la parte comune
    common.hidden = name === 'genitore' && !parentsOn;
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].getAttribute('data-tab'), true);
    });
  });
  // collegamenti «Sono un genitore» / «Ricevi info» dalle schede «Per chi è» e dal suggerimento nel modulo
  Array.prototype.forEach.call(d.querySelectorAll('[data-tab-go]'), function (a) {
    a.addEventListener('click', function () { select(a.getAttribute('data-tab-go')); });
  });

  function setErr(id, text, input) {
    var p = d.getElementById(id); p.textContent = text; p.hidden = !text;
    if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
  function checkName(v) { v = v.trim(); return !v ? 'Inserisci il nome.' : (v.length < 2 ? 'Il nome sembra troppo corto.' : ''); }
  function checkMail(v) { v = v.trim(); return !v ? 'Inserisci l\'email.' : (!EMAIL_RE.test(v) ? 'Controlla l\'email: deve essere nel formato nome@email.it' : ''); }
  function validate() {
    var errs = [], e;
    if (mode === 'portiere') {
      e = checkName(nome.value); setErr('e-nome', e, nome); if (e) errs.push(nome);
      e = checkMail(email.value); setErr('e-email', e, email); if (e) errs.push(email);
      e = !adulto.value ? 'Scegli la tua fascia d\'età.' : (adulto.value === 'meno-18' ? 'Sotto i 18 anni la richiesta la fa un genitore: apri la scheda «Sono minorenne o genitore».' : ''); setErr('e-adulto', e, adulto); if (e) errs.push(adulto);
    } else {
      e = gFiglio.value.trim() ? (gFiglio.value.trim().length < 2 ? 'Il nome sembra troppo corto.' : '') : 'Inserisci il nome di tuo figlio o tua figlia.'; setErr('e-gfiglio', e, gFiglio); if (e) errs.push(gFiglio);
      e = gEta.value ? '' : 'Seleziona l\'età.'; setErr('e-geta', e, gEta); if (e) errs.push(gEta);
      e = checkName(gNome.value); setErr('e-gnome', e, gNome); if (e) errs.push(gNome);
      e = checkMail(gEmail.value); setErr('e-gemail', e, gEmail); if (e) errs.push(gEmail);
      e = gResp.checked ? '' : 'Serve la conferma del genitore e il consenso.'; setErr('e-gresp', e, gResp); if (e) errs.push(gResp);
    }
    return errs;
  }
  function show(text, isError) { msg.textContent = text; msg.hidden = false; msg.classList.toggle('is-error', !!isError); msg.focus(); }
  function setBusy(b) { busy = b; btn.disabled = b; btn.setAttribute('aria-busy', b ? 'true' : 'false'); spin.hidden = !b; btnLabel.textContent = b ? 'Invio in corso…' : LABEL; }

  function send() {
    if (!/^\d+$/.test(String(ml.accountId)) || !/^\d+$/.test(String(ml.formId))) return Promise.reject(new Error('MailerLite non configurato'));
    var f = ml.fields || {}, parent = mode === 'genitore';
    var body = new URLSearchParams();
    body.append('fields[email]', (parent ? gEmail : email).value.trim());
    body.append('fields[name]', (parent ? gNome : nome).value.trim());
    if (f.fasciaEta) body.append('fields[' + f.fasciaEta + ']', parent ? gEta.value : adulto.value);
    if (f.compilatoDa) body.append('fields[' + f.compilatoDa + ']', parent ? 'genitore' : 'portiere');
    if (parent && f.nomeFiglio) body.append('fields[' + f.nomeFiglio + ']', gFiglio.value.trim());
    if (f.promo) body.append('fields[' + f.promo + ']', promo.checked ? 'si' : 'no');
    body.append('ml-submit', '1'); body.append('anticsrf', 'true'); body.append('ajax', '1');
    var ctl = 'AbortController' in w ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, C.requestTimeoutMs || 12000) : null;
    var url = 'https://assets.mailerlite.com/jsonp/' + ml.accountId + '/forms/' + ml.formId + '/subscribe';
    return fetch(url, { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (data) {
        if (t) clearTimeout(t);
        if (!r.ok || !data || data.success !== true) throw new Error('Iscrizione non confermata');
      }); });
  }

  [nome, email, gFiglio, gNome, gEmail].forEach(function (i) { i.addEventListener('input', function () { if (touched) validate(); }); });
  [adulto, gEta, gResp].forEach(function (i) { i.addEventListener('change', function () { if (touched) validate(); }); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    if (mode === 'genitore' && !parentsOn) return;
    touched = true; msg.hidden = true;
    var errs = validate();
    if (errs.length) { errs[0].focus(); return; }
    if (trap && trap.value) { w.location.assign(C.successUrl || 'grazie.html'); return; }   // bot: nessun invio
    if (C.submitEnabled !== true) {
      show('Anteprima: il modulo è compilato correttamente, ma l\'invio è disattivato. Nessun dato è stato inviato.');
      return;
    }
    setBusy(true);
    send().then(function () {
        /* solo per precompilare la richiesta della community nella pagina di ringraziamento; resta nella scheda e si cancella alla chiusura */
        try { var par = mode === 'genitore'; sessionStorage.setItem('fnt_lead', JSON.stringify({ nome: (par ? gNome : nome).value.trim(), email: (par ? gEmail : email).value.trim() })); } catch (e) {}
        w.location.assign(C.successUrl || 'grazie.html');
      })
      .catch(function () { setBusy(false); show('Non siamo riusciti a completare l\'iscrizione. Riprova tra poco oppure scrivici a flynothink@gmail.com.', true); });
  });

  select('portiere');
  btn.disabled = false;   // nasce disabilitato: attivo solo con JavaScript
})();
