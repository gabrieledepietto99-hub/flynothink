/* FNT · il metodo in quattro tempi, ad anello
   Le schede girano in cerchio: quella attiva al centro, le vicine ruotate ai lati, dopo la quarta torna la prima.
   Si sfoglia con il dito (trascinando in orizzontale), con le frecce, con i tasti ← → o toccando una scheda laterale.
   Avanza da sola ogni 6 s quando la sezione è sullo schermo; dopo un gesto si ferma e riparte dopo 10 s.
   Con «riduci movimento» non avanza da sola e non anima. */
(function (w, d) {
  var box = d.querySelector('[data-method]'); if (!box) return;
  var track = box.querySelector('[data-mt-track]'), cards = [].slice.call(track.children), n = cards.length;
  var bars = [].slice.call(box.querySelectorAll('.mt-bar span')), now = box.querySelector('[data-mt-now]');
  var prev = box.querySelector('[data-mt-prev]'), next = box.querySelector('[data-mt-next]');
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DELAY = 6000, RESUME = 10000, cur = 0, auto = null, resume = null, visible = false, userAt = 0, drag = null;

  box.classList.add('is-ready', 'is-ring');
  prev.disabled = false; next.disabled = false;

  function fit() {                                   /* l'anello è alto quanto la scheda più alta */
    var h = 0; cards.forEach(function (c) { h = Math.max(h, c.offsetHeight); });
    track.style.height = h + 'px';
  }
  function layout(dx) {
    var cw = cards[0].offsetWidth, step = Math.min(cw * 0.62, 300);
    cards.forEach(function (c, k) {
      var o = ((k - cur) % n + n) % n; if (o > n / 2) o -= n;        /* -2 … 1 : posizione sull'anello */
      var x = o * step + (dx || 0), a = Math.abs(o);
      c.style.transform = 'translate(-50%,0) translateX(' + x + 'px) translateZ(' + (-a * 160) + 'px) rotateY(' + (-o * 32) + 'deg)';
      c.style.zIndex = String(10 - a);
      c.style.opacity = a === 0 ? '1' : (a === 1 ? '.55' : '0');
      c.style.pointerEvents = a > 1 ? 'none' : 'auto';
      c.classList.toggle('is-active', o === 0);
      c.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
    });
  }
  function set(i, restartBar) {
    cur = ((i % n) + n) % n;
    layout();
    bars.forEach(function (b, k) { b.classList.toggle('is-on', k < cur); b.classList.toggle('is-cur', k === cur); b.classList.remove('is-run'); });
    if (auto && restartBar !== false) { void bars[cur].offsetWidth; bars[cur].classList.add('is-run'); }
    now.textContent = '0' + (cur + 1);
  }

  function startAuto() {
    if (reduce || auto || !visible || Date.now() - userAt < RESUME) return;
    box.classList.add('is-playing');
    auto = setInterval(function () { set(cur + 1); }, DELAY);
    set(cur);
  }
  function stopAuto() { clearInterval(auto); auto = null; box.classList.remove('is-playing'); bars.forEach(function (b) { b.classList.remove('is-run'); }); }
  function user() { userAt = Date.now(); stopAuto(); clearTimeout(resume); resume = setTimeout(startAuto, RESUME); }

  prev.addEventListener('click', function () { user(); set(cur - 1); });
  next.addEventListener('click', function () { user(); set(cur + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); user(); set(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); user(); set(cur - 1); }
  });
  cards.forEach(function (c, k) {                    /* tocco su una scheda laterale: diventa quella attiva */
    c.addEventListener('click', function () { if (k !== cur && !box.classList.contains('was-drag')) { user(); set(k); } });
  });

  /* trascinamento orizzontale (lo scorrimento verticale della pagina resta libero) */
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
  });
  track.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.on = true; user(); box.classList.add('is-dragging');
      try { track.setPointerCapture(e.pointerId); } catch (er) {}
    }
    drag.dx = dx; layout(dx * 0.6);
  });
  function end() {
    if (!drag) return;
    var dx = drag.dx, was = drag.on; drag = null; box.classList.remove('is-dragging');
    if (was) {
      box.classList.add('was-drag'); setTimeout(function () { box.classList.remove('was-drag'); }, 50);
      if (dx < -40) set(cur + 1); else if (dx > 40) set(cur - 1); else layout();
    }
  }
  track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);

  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) { box.classList.add('is-seen'); startAuto(); } else stopAuto();
    }, { rootMargin: '-25% 0px -25% 0px' }).observe(box);
  } else box.classList.add('is-seen');

  w.addEventListener('resize', function () { fit(); layout(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { fit(); layout(); });
  fit(); set(0, false);
})(window, document);
