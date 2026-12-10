/* FNT · richiesta di entrare nella community (finestra della landing, scheda genitori del modulo, pagina di ringraziamento).
   Ogni blocco [data-comm] ha i suoi campi: nome, email, eta, cerca, ruolo (scelta o fisso con data-ruolo), sito (trappola).
   Invia al modulo MailerLite indicato in config.js (communityFormId se presente, altrimenti il modulo principale),
   con «fascia_eta» e «interesse» = community · ruolo · cosa cerca. */
(function (w, d) {
  var C = w.FNT_CONFIG || {}, ml = C.mailerlite || {}, f = ml.fields || {};
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var pre = null;
  try { pre = JSON.parse(sessionStorage.getItem('fnt_lead') || 'null'); } catch (e) {}

  function init(root) {
    var q = function (s) { return root.querySelector(s); };
    var nome = q('[name=nome]'), email = q('[name=email]'), eta = q('[name=eta]'), cerca = q('[name=cerca]'), trap = q('[name=sito]');
    var btn = q('[data-comm-btn]'), label = q('[data-comm-label]'), spin = q('[data-comm-spin]'), msg = q('[data-comm-msg]');
    var ok = root.parentNode.querySelector('[data-comm-ok]');
    if (!nome || !email || !eta || !btn) return;
    var LABEL = label.textContent, busy = false, touched = false;

    if (pre) { if (pre.nome && !nome.value) nome.value = pre.nome; if (pre.email && !email.value) email.value = pre.email; }

    function setErr(input, text) {
      var p = d.getElementById(input.getAttribute('aria-describedby')); if (p) { p.textContent = text; p.hidden = !text; }
      input.setAttribute('aria-invalid', text ? 'true' : 'false');
    }
    function validate() {
      var errs = [], e, v;
      v = nome.value.trim(); e = !v ? 'Inserisci il nome.' : (v.length < 2 ? 'Il nome sembra troppo corto.' : ''); setErr(nome, e); if (e) errs.push(nome);
      v = email.value.trim(); e = !v ? 'Inserisci l\'email.' : (!EMAIL_RE.test(v) ? 'Controlla l\'email: deve essere nel formato nome@email.it' : ''); setErr(email, e); if (e) errs.push(email);
      v = eta.value; e = !v ? 'Scegli la tua fascia d\'età.' : (v === 'meno-18' ? 'Per lasciare i dati devi avere almeno 18 anni: chiedi a un genitore di compilarlo per te.' : ''); setErr(eta, e); if (e) errs.push(eta);
      return errs;
    }
    [nome, email].forEach(function (i) { i.addEventListener('input', function () { if (touched) validate(); }); });
    eta.addEventListener('change', function () { if (touched) validate(); });

    function busyOn(b) { busy = b; btn.disabled = b; btn.setAttribute('aria-busy', b ? 'true' : 'false'); if (spin) spin.hidden = !b; label.textContent = b ? 'Invio in corso…' : LABEL; }
    function show(t) { msg.textContent = t; msg.hidden = false; msg.classList.add('is-error'); msg.focus(); }
    function done() { root.hidden = true; if (ok) { ok.hidden = false; ok.focus(); } try { sessionStorage.removeItem('fnt_lead'); } catch (e) {} }

    function send() {
      var formId = ml.communityFormId || ml.formId;
      if (!/^\d+$/.test(String(ml.accountId)) || !/^\d+$/.test(String(formId))) return Promise.reject(new Error('MailerLite non configurato'));
      var body = new URLSearchParams();
      body.append('fields[email]', email.value.trim());
      body.append('fields[name]', nome.value.trim());
      var r = q('input[name=ruolo]:checked'), ruolo = r ? r.value : (root.getAttribute('data-ruolo') || 'portiere');
      if (f.fasciaEta) body.append('fields[' + f.fasciaEta + ']', eta.value);
      if (f.interesse) body.append('fields[' + f.interesse + ']', 'community · ' + ruolo + (cerca && cerca.value ? ' · ' + cerca.value : ''));
      body.append('ml-submit', '1'); body.append('anticsrf', 'true'); body.append('ajax', '1');
      var ctl = 'AbortController' in w ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, C.requestTimeoutMs || 12000) : null;
      return fetch('https://assets.mailerlite.com/jsonp/' + ml.accountId + '/forms/' + formId + '/subscribe',
        { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (data) {
          if (t) clearTimeout(t);
          if (!r.ok || !data || data.success !== true) throw new Error('non confermato');
        }); });
    }

    function submit(ev) {
      if (ev) ev.preventDefault(); if (busy) return;
      touched = true; msg.hidden = true;
      var errs = validate(); if (errs.length) { errs[0].focus(); return; }
      if (trap && trap.value) { done(); return; }
      if (C.submitEnabled !== true) { show('Anteprima: invio disattivato, nessun dato inviato.'); return; }
      busyOn(true);
      send().then(done).catch(function () { busyOn(false); show('Non siamo riusciti a registrare la richiesta. Riprova tra poco oppure scrivici a flynothink@gmail.com.'); });
    }
    if (root.tagName === 'FORM') root.addEventListener('submit', submit);
    else {
      /* blocco dentro un altro modulo: si invia con il suo pulsante o con Invio nei campi */
      btn.addEventListener('click', submit);
      root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') submit(e); });
    }
    btn.disabled = false;
  }
  Array.prototype.forEach.call(d.querySelectorAll('[data-comm]'), init);
})(window, document);
