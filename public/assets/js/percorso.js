/* FNT · «Dopo la Start Call»: la linea del percorso si riempie con lo scorrimento,
   ogni tappa si accende quando la linea la raggiunge, i quattro tempi si illuminano a turno. */
(function (w, d) {
  var path = d.querySelector('[data-flow]'); if (!path) return;
  var steps = [].slice.call(path.querySelectorAll('[data-fl-step]'));
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('requestAnimationFrame' in w)) { path.classList.add('is-static'); steps.forEach(function (s) { s.classList.add('is-on'); }); return; }
  path.classList.add('is-live');

  var ticking = false;
  function update() {
    ticking = false;
    var r = path.getBoundingClientRect(), vh = w.innerHeight;
    // la linea arriva al 60% dell'altezza dello schermo
    var p = (vh * 0.6 - r.top) / r.height; p = Math.max(0, Math.min(1, p));
    path.style.setProperty('--p', p.toFixed(4));
    steps.forEach(function (s) {
      var node = s.querySelector('.fl-node').getBoundingClientRect();
      if (node.top + node.height / 2 < vh * 0.6) s.classList.add('is-on');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; w.requestAnimationFrame(update); } }
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onScroll);
  update();

  /* i quattro tempi: uno alla volta, solo quando la sezione è visibile */
  var tempi = path.querySelector('[data-fl-tempi]'); if (!tempi) return;
  var items = [].slice.call(tempi.children), i = -1, timer = null;
  function next() { items.forEach(function (t) { t.classList.remove('is-hot'); }); i = (i + 1) % items.length; items[i].classList.add('is-hot'); }
  function start() { if (!timer) { next(); timer = setInterval(next, 2200); } }
  function stop() { clearInterval(timer); timer = null; }
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }, { threshold: 0.6 }).observe(tempi);
  } else start();
})(window, document);
