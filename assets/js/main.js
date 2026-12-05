(function () {
  var root = document.documentElement;

  // ---------- theme ----------
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    document.dispatchEvent(new Event('themechange'));
  });

  // ---------- mobile menu ----------
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menu-toggle');
  if (menuBtn) menuBtn.addEventListener('click', function () { nav.classList.toggle('open'); });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });

  // ---------- BibTeX toggles ----------
  document.querySelectorAll('[data-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.dataset.toggle);
      el.hidden = !el.hidden;
    });
  });

  // ---------- highlight nav for section in view (home page) ----------
  if (document.body.classList.contains('home') && 'IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          var h = l.getAttribute('href');
          l.classList.toggle('active', h.slice(h.indexOf('#')) === '#' + en.target.id && h.indexOf('#') > -1);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obs.observe(s); });
  }

  // ---------- thesis diagram ----------
  var diagram = document.getElementById('diagram');
  if (diagram) {
    var buttons = diagram.querySelectorAll('.steps button');
    var texts = diagram.querySelectorAll('.step-text');
    var parts = diagram.querySelectorAll('.part');
    var current = 1, timer = null;

    function show(step) {
      current = step;
      diagram.classList.add('active');
      buttons.forEach(function (b) { b.classList.toggle('on', +b.dataset.step === step); });
      texts.forEach(function (t) { t.hidden = +t.dataset.step !== step; });
      parts.forEach(function (p) { p.classList.toggle('on', +p.dataset.step === step || (step === 4 && p.id === 'd-battery')); });
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    buttons.forEach(function (b) { b.addEventListener('click', function () { stopAuto(); show(+b.dataset.step); }); });
    parts.forEach(function (p) { p.addEventListener('click', function () { stopAuto(); show(+p.dataset.step); }); });

    // autoplay through the steps while the diagram is on screen, until the visitor clicks
    show(1);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && timer === null && !diagram.dataset.touched) {
          timer = setInterval(function () { show(current % 4 + 1); }, 4500);
        } else if (!en[0].isIntersecting) { stopAuto(); }
      }, { threshold: .4 }).observe(diagram);
      diagram.addEventListener('click', function () { diagram.dataset.touched = '1'; });
    }
  }

  // ---------- lightbox for photos ----------
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption');
    var items = [], idx = 0;
    function open(list, i) { items = list; idx = i; render(); lb.hidden = false; document.body.style.overflow = 'hidden'; }
    function close() { lb.hidden = true; document.body.style.overflow = ''; }
    function render() { var a = items[idx]; lbImg.src = a.getAttribute('href'); lbCap.textContent = a.dataset.caption || ''; }
    function step(d) { idx = (idx + d + items.length) % items.length; render(); }
    document.querySelectorAll('[data-gallery]').forEach(function (g) {
      var list = Array.prototype.slice.call(g.querySelectorAll('a'));
      list.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(list, i); }); });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }
})();
