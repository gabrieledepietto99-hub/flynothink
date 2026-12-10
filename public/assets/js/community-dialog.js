/* FNT · finestra «Entra nella community»: si apre dai pulsanti [data-open-comm], usa il modulo di community.js */
(function (d) {
  var dlg = d.getElementById('comm-dialog'); if (!dlg || typeof dlg.showModal !== 'function') {
    /* browser molto vecchi: i pulsanti portano alla pagina di ringraziamento, dove c'è lo stesso modulo */
    Array.prototype.forEach.call(d.querySelectorAll('[data-open-comm]'), function (b) { b.addEventListener('click', function () { location.href = 'grazie.html#comm-title'; }); });
    return;
  }
  var last = null;
  Array.prototype.forEach.call(d.querySelectorAll('[data-open-comm]'), function (b) {
    b.addEventListener('click', function () {
      last = b;
      var r = b.getAttribute('data-ruolo'); if (r) { var i = dlg.querySelector('input[name=ruolo][value="' + r + '"]'); if (i) i.checked = true; }
      dlg.showModal(); d.documentElement.classList.add('has-dialog');
      var f = dlg.querySelector('#c-nome'); if (f && !f.value) f.focus();
    });
  });
  function close() { dlg.close(); }
  /* link diretto (es. dall'email): flynothink.it/#community apre la finestra */
  function fromHash() { if (location.hash === '#community' && !dlg.open) { dlg.showModal(); d.documentElement.classList.add('has-dialog'); } }
  fromHash(); window.addEventListener('hashchange', fromHash);
  dlg.addEventListener('close', function () { d.documentElement.classList.remove('has-dialog'); if (last) last.focus(); });
  dlg.querySelector('[data-close-comm]').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });   /* clic fuori dal riquadro */
})(document);
