/* FNT · hero «la porta» immersiva: con il mouse la luce segue il cursore, la porta si inclina leggermente
   e i pali si illuminano. Solo su schermi con mouse e se la persona non ha chiesto meno animazioni. */
(function (w, d) {
  var hero = d.querySelector('.hero-v5'); if (!hero) return;
  var goal = hero.querySelector('.hero-goal');
  var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm || !goal) return;
  hero.classList.add('fx-on');
  var tx = .5, ty = .4, x = .5, y = .4, gx = 0, gy = 0, tgx = 0, tgy = 0, near = 0, tnear = 0, raf = 0;
  function loop() {
    x += (tx - x) * .12; y += (ty - y) * .12; gx += (tgx - gx) * .1; gy += (tgy - gy) * .1; near += (tnear - near) * .1;
    hero.style.setProperty('--mx', (x * 100).toFixed(2) + '%');
    hero.style.setProperty('--my', (y * 100).toFixed(2) + '%');
    goal.style.setProperty('--rx', (gy * -5).toFixed(2) + 'deg');
    goal.style.setProperty('--ry', (gx * 7).toFixed(2) + 'deg');
    goal.style.setProperty('--gx', (gx * 50 + 50).toFixed(2) + '%');
    goal.style.setProperty('--gy', (gy * 50 + 50).toFixed(2) + '%');
    goal.style.setProperty('--near', near.toFixed(3));
    if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tgx - gx) + Math.abs(tgy - gy) + Math.abs(tnear - near) > .001) raf = w.requestAnimationFrame(loop); else raf = 0;
  }
  function kick() { if (!raf) raf = w.requestAnimationFrame(loop); }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect(), g = goal.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height;
    var cx = (e.clientX - (g.left + g.width / 2)) / (g.width / 2), cy = (e.clientY - (g.top + g.height / 2)) / (g.height / 2);
    tgx = Math.max(-1, Math.min(1, cx)); tgy = Math.max(-1, Math.min(1, cy));
    var dist = Math.hypot(cx, cy); tnear = Math.max(0, Math.min(1, 1.6 - dist));
    kick();
  });
  hero.addEventListener('pointerleave', function () { tx = .5; ty = .4; tgx = 0; tgy = 0; tnear = 0; kick(); });
})(window, document);
