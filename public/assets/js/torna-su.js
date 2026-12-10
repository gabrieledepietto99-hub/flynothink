/* FNT · pulsante «torna su»: compare dopo la prima schermata */
(function () {
  var b = document.querySelector('[data-to-top]'); if (!b) return;
  b.hidden = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, on = false, raf = 0, overForm = false;
  /* non copre il modulo: sparisce mentre è sullo schermo */
  var form = document.getElementById('partecipa');
  if (form && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { overForm = en[0].isIntersecting; check(); }).observe(form);
  function check() { raf = 0; var show = window.scrollY > window.innerHeight * 0.9 && !overForm; if (show !== on) { on = show; b.classList.toggle('is-on', on); } }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  b.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var brand = document.querySelector('.brand'); if (brand) brand.focus({ preventScroll: true });
  });
  check();
})();
