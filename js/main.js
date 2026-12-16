(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Animasi masuk dan keluar saat scroll */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          e.target.classList.remove('up');
        } else {
          e.target.classList.remove('in');
          // keluar lewat atas layar -> geser ke atas, lewat bawah -> kembali ke posisi awal
          e.target.classList.toggle('up', e.boundingClientRect.top < 0);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* 2. Transisi antar halaman (fade keluar sebelum pindah) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && url.hash) return;   // hash di halaman yang sama
    e.preventDefault();
    if (reduce) { location.href = a.href; return; }
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 330);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) document.body.classList.remove('leaving');
  });

  /* 3. Menu aktif sesuai bagian yang sedang dilihat (halaman beranda) */
  var links = document.querySelectorAll('.nav li a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.removeAttribute('aria-current'); });
        var l = map[e.target.id];
        if (l) l.setAttribute('aria-current', 'page');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
    var hero = document.getElementById('beranda');
    if (hero) new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) links.forEach(function (l) { l.removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

  /* 4. Ornamen bergeser pelan mengikuti scroll (parallax) */
  var layer = document.querySelector('.bg .layer');
  if (layer && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        layer.style.transform = 'translateY(' + (-window.scrollY * 0.12) + 'px)';
        ticking = false;
      });
    }, { passive: true });
  }
})();
