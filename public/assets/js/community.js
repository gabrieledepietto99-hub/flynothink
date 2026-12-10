/* FNT · pagina di ringraziamento: richiesta di entrare nella community.
   Invia al modulo MailerLite già in uso, con il campo «interesse» = community (+ cosa cerca).
   Nome ed email arrivano già compilati se la persona ha appena usato il modulo della landing. */
(function (w, d) {
  var form = d.getElementById('comm-form'); if (!form) return;
  var C = w.FNT_CONFIG || {}, ml = C.mailerlite || {}, f = ml.fields || {};
  var nome = d.getElementById('c-nome'), email = d.getElementById('c-email'), cerca = d.getElementById('c-cerca');
  var eta = d.getElementById('c-eta'), trap = d.getElementById('c-sito');
  var btn = form.querySelector('[data-comm-btn]'), label = form.querySelector('[data-comm-label]'), spin = form.querySelector('[data-comm-spin]');
  var msg = form.querySelector('[data-comm-msg]'), ok = d.querySelector('[data-comm-ok]');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, LABEL = label.textContent, busy = false, touched = false;

  try {
    var pre = JSON.parse(sessionStorage.getItem('fnt_lead') || 'null');
    if (pre) { if (pre.nome) nome.value = pre.nome; if (pre.email) email.value = pre.email; }
  } catch (e) {}

  function setErr(id, text, input) { var p = d.getElementById(id); p.textContent = text; p.hidden = !text; if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false'); }
  function validate() {
    var errs = [], e, v;
    v = nome.value.trim(); e = !v ? 'Inserisci il nome.' : (v.length < 2 ? 'Il nome sembra troppo corto.' : ''); setErr('e-cnome', e, nome); if (e) errs.push(nome);
    v = email.value.trim(); e = !v ? 'Inserisci l\'email.' : (!EMAIL_RE.test(v) ? 'Controlla l\'email: deve essere nel formato nome@email.it' : ''); setErr('e-cemail', e, email); if (e) errs.push(email);
    v = eta.value; e = !v ? 'Scegli la tua fascia d\'età.' : (v === 'meno-18' ? 'Per iscriverti devi avere almeno 18 anni: chiedi a un genitore di compilarlo scegliendo «Genitore».' : ''); setErr('e-ceta', e, eta); if (e) errs.push(eta);
    return errs;
  }
  [nome, email].forEach(function (i) { i.addEventListener('input', function () { if (touched) validate(); }); });
  eta.addEventListener('change', function () { if (touched) validate(); });

  function busyOn(b) { busy = b; btn.disabled = b; btn.setAttribute('aria-busy', b ? 'true' : 'false'); spin.hidden = !b; label.textContent = b ? 'Invio in corso…' : LABEL; }
  function show(t) { msg.textContent = t; msg.hidden = false; msg.classList.add('is-error'); msg.focus(); }
  function done() { form.hidden = true; ok.hidden = false; ok.focus(); try { sessionStorage.removeItem('fnt_lead'); } catch (e) {} }

  function send() {
    if (!/^\d+$/.test(String(ml.accountId)) || !/^\d+$/.test(String(ml.formId))) return Promise.reject(new Error('MailerLite non configurato'));
    var body = new URLSearchParams();
    body.append('fields[email]', email.value.trim());
    body.append('fields[name]', nome.value.trim());
    var r = form.querySelector('input[name=ruolo]:checked'), ruolo = r ? r.value : 'portiere';
    if (f.fasciaEta) body.append('fields[' + f.fasciaEta + ']', eta.value);
    if (f.interesse) body.append('fields[' + f.interesse + ']', 'community · ' + ruolo + (cerca.value ? ' · ' + cerca.value : ''));
    body.append('ml-submit', '1'); body.append('anticsrf', 'true'); body.append('ajax', '1');
    var ctl = 'AbortController' in w ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, C.requestTimeoutMs || 12000) : null;
    return fetch('https://assets.mailerlite.com/jsonp/' + ml.accountId + '/forms/' + ml.formId + '/subscribe',
      { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (data) {
        if (t) clearTimeout(t);
        if (!r.ok || !data || data.success !== true) throw new Error('non confermato');
      }); });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (busy) return;
    touched = true; msg.hidden = true;
    var errs = validate(); if (errs.length) { errs[0].focus(); return; }
    if (trap && trap.value) { done(); return; }
    if (C.submitEnabled !== true) { show('Anteprima: invio disattivato, nessun dato inviato.'); return; }
    busyOn(true);
    send().then(done).catch(function () { busyOn(false); show('Non siamo riusciti a registrare la richiesta. Riprova tra poco oppure scrivici a flynothink@gmail.com.'); });
  });
  btn.disabled = false;
})(window, document);
