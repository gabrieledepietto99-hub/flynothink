/* FNT · il metodo in quattro tempi: schede in orizzontale, frecce, barra di avanzamento */
(function () {
  var box = document.querySelector('[data-method]'); if (!box) return;
  box.classList.add('is-ready');
  var track = box.querySelector('[data-mt-track]'), cards = [].slice.call(track.children);
  var bars = [].slice.call(box.querySelectorAll('.mt-bar span')), now = box.querySelector('[data-mt-now]');
  var prev = box.querySelector('[data-mt-prev]'), next = box.querySelector('[data-mt-next]'), cur = 0, seen = false;
  function set(i) {
    cur = i;
    cards.forEach(function (c, k) { c.classList.toggle('is-active', k === i); });
    bars.forEach(function (b, k) { b.classList.toggle('is-on', k <= i); });
    now.textContent = '0' + (i + 1);
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || 0), behavior: reduce ? 'auto' : 'smooth' });
    set(i);
  }
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  var t;
  track.addEventListener('scroll', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      var x = track.scrollLeft, best = 0, d = Infinity;
      cards.forEach(function (c, k) { var dd = Math.abs(c.offsetLeft - track.offsetLeft - x - parseFloat(getComputedStyle(track).paddingLeft || 0)); if (dd < d) { d = dd; best = k; } });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
      set(best);
    }, 80);
  }, { passive: true });
  /* i disegni partono quando la sezione entra nello schermo */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting && !seen) { seen = true; box.classList.add('is-seen'); io.disconnect(); } }); }, { threshold: .3 });
    io.observe(box);
  } else box.classList.add('is-seen');
  set(0);
})();
