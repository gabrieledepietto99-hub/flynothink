/* FNT · il metodo in quattro tempi
   Schede in orizzontale che avanzano da sole ogni 6 s quando la sezione è sullo schermo.
   Se il visitatore sfoglia con il dito o usa le frecce, lo scorrimento si ferma e riparte
   da solo dopo 10 s senza gesti. Lo scorrimento verticale della pagina non lo ferma.
   Con «riduci movimento» non parte. */
(function () {
  var box = document.querySelector('[data-method]'); if (!box) return;
  box.classList.add('is-ready');
  var track = box.querySelector('[data-mt-track]'), cards = [].slice.call(track.children);
  var bars = [].slice.call(box.querySelectorAll('.mt-bar span')), now = box.querySelector('[data-mt-now]');
  var prev = box.querySelector('[data-mt-prev]'), next = box.querySelector('[data-mt-next]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DELAY = 6000, RESUME = 10000;
  var cur = -1, auto = null, resume = null, visible = false, userAt = 0, programmatic = false, progTimer = null;

  function leftOf(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }

  function set(i) {
    if (i === cur) return;
    cur = i;
    cards.forEach(function (c, k) { c.classList.toggle('is-active', k === i); });
    bars.forEach(function (b, k) { b.classList.toggle('is-on', k < i); b.classList.toggle('is-cur', k === i); b.classList.remove('is-run'); });
    if (auto && bars[i]) { void bars[i].offsetWidth; bars[i].classList.add('is-run'); }
    now.textContent = '0' + (i + 1);
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  }

  function go(i, smooth) {
    i = (i + cards.length) % cards.length;
    programmatic = true; clearTimeout(progTimer);
    progTimer = setTimeout(function () { programmatic = false; }, 900);
    track.scrollTo({ left: leftOf(i), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    set(i);
  }

  /* automatico */
  function startAuto() {
    if (reduce || auto || !visible || Date.now() - userAt < RESUME) return;
    box.classList.add('is-playing');
    var i = cur; cur = -1; set(i);              /* riparte la barra della scheda attuale */
    auto = setInterval(function () { go(cur + 1, true); }, DELAY);
  }
  function stopAuto() {
    clearInterval(auto); auto = null; box.classList.remove('is-playing');
    bars.forEach(function (b) { b.classList.remove('is-run'); });
  }
  function userAction() {
    userAt = Date.now(); stopAuto();
    clearTimeout(resume); resume = setTimeout(startAuto, RESUME);
  }

  /* gesti del visitatore */
  prev.addEventListener('click', function () { userAction(); go(cur - 1, true); });
  next.addEventListener('click', function () { userAction(); go(cur + 1, true); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); userAction(); go(cur + 1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); userAction(); go(cur - 1, true); }
  });
  /* solo uno scorrimento orizzontale fatto dal visitatore conta come gesto */
  var settle;
  track.addEventListener('scroll', function () {
    if (!programmatic) userAction();
    clearTimeout(settle);
    settle = setTimeout(function () {
      if (programmatic) return;
      var x = track.scrollLeft, best = 0, d = Infinity;
      cards.forEach(function (c, k) { var dd = Math.abs(leftOf(k) - x); if (dd < d) { d = dd; best = k; } });
      if (x + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
      set(best);
    }, 90);
  }, { passive: true });
  track.addEventListener('focusin', function () { stopAuto(); });
  track.addEventListener('focusout', function () { startAuto(); });

  /* visibilità: i disegni partono la prima volta, l'automatico solo mentre la sezione è sullo schermo */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) { box.classList.add('is-seen'); startAuto(); } else stopAuto();
    }, { rootMargin: '-25% 0px -25% 0px' }).observe(box);
  } else box.classList.add('is-seen');

  set(0);
})();
