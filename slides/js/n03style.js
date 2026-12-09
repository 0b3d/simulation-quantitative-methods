// n03style — footer number, quiz feedback and activity timer. Initializes reveal.js.
(function () {
  function footer(e) {
    var n = document.querySelector('.fn');
    var f = document.querySelector('.foot');
    if (n) n.textContent = e.indexh + 1;
    var dark = e.currentSlide && (e.currentSlide.classList.contains('cover') || e.currentSlide.classList.contains('part'));
    if (f) f.style.display = dark ? 'none' : 'flex';
  }

  document.querySelectorAll('.quiz').forEach(function (q) {
    q.querySelectorAll('button[data-opt]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ok = b.dataset.opt === q.dataset.correct;
        b.classList.add(ok ? 'right' : 'wrong');
        if (ok) q.classList.add('done');
      });
    });
  });

  document.querySelectorAll('.timerbox').forEach(function (box) {
    var t = box.querySelector('.timer');
    var btn = box.querySelector('.tbtn');
    var left = parseInt(t.dataset.minutes, 10) * 60;
    var id = null;
    function show() {
      var m = Math.floor(Math.abs(left) / 60), s = Math.abs(left) % 60;
      t.textContent = (left < 0 ? '-' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      t.classList.toggle('over', left <= 0);
    }
    btn.addEventListener('click', function () {
      if (id) { clearInterval(id); id = null; btn.textContent = 'Resume'; return; }
      btn.textContent = 'Pause';
      id = setInterval(function () { left -= 1; show(); }, 1000);
    });
    show();
  });

  // SVG step animations synced with the slide's fragments
  function syncSteps() {
    var s = Reveal.getCurrentSlide();
    if (!s) return;
    var shown = s.querySelectorAll('.fragment.visible').length;
    s.querySelectorAll('.anim-step').forEach(function (el) {
      var on = Number(el.dataset.step) <= shown;
      var off = el.dataset.stepOff !== undefined && Number(el.dataset.stepOff) <= shown;
      el.classList.toggle('on', on && !off);
    });
  }
  ['fragmentshown', 'fragmenthidden', 'slidechanged', 'ready'].forEach(function (ev) {
    Reveal.on(ev, function () { setTimeout(syncSteps, 0); });
  });

  Reveal.on('ready', footer);
  Reveal.on('slidechanged', footer);
  Reveal.initialize({ plugins: (typeof RevealHighlight !== 'undefined') ? [RevealHighlight] : [], width: 1280, height: 720, margin: 0.04, hash: true, controls: true, progress: true, transition: 'fade' });
})();
