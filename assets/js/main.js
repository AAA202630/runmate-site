/* RunMate — small progressive enhancements (no libraries) */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  /* header shadow */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { btn.click(); btn.focus(); }
    });
    document.querySelectorAll('.drawer a').forEach(function (a) {
      a.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) btn.click(); });
    });
  }

  /* reveal on scroll (content stays visible without JS / with reduced motion) */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.rv');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* hide sticky phone CTA while a full CTA block is on screen */
  var sticky = document.querySelector('.sticky-cta');
  var blocks = document.querySelectorAll('[data-cta-block]');
  if (sticky && blocks.length && 'IntersectionObserver' in window) {
    var visible = new Set();
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      sticky.classList.toggle('is-hidden', visible.size > 0);
    }, { threshold: 0.15 });
    blocks.forEach(function (b) { io2.observe(b); });
  }

  /* ラン先生の動画：ページの上に重ねて再生する。動画は押した時に初めて読み込む */
  var yd = document.getElementById('yt-dialog');
  if (yd && yd.showModal) {
    var yf = yd.querySelector('.yt-f');
    document.querySelectorAll('a[data-yt]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        document.querySelectorAll('video').forEach(function (v) { v.pause(); });
        var t = a.querySelector('b').textContent, f = document.createElement('iframe');
        yd.querySelector('#yt-dt').textContent = t;
        f.title = t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1&hl=ja';
        yf.replaceChildren(f);
        yd.showModal();
      });
    });
    yd.addEventListener('close', function () { yf.replaceChildren(); });
    yd.querySelector('.yt-x').addEventListener('click', function () { yd.close(); });
    yd.addEventListener('click', function (e) { if (e.target === yd) yd.close(); });
  }

  /* 問い合わせフォーム：入れた内容をメールの画面に移す（ページには保存しない） */
  var form = document.querySelector('[data-mailform]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return form.elements[n].value.trim(); };
    var body = 'お名前：' + v('name') + '\n会社名：' + (v('company') || 'なし') + '\nメール：' + v('email') + '\n\nご相談の内容：\n' + v('message') + '\n';
    location.href = 'mailto:runmate.biz@gmail.com?subject=' + encodeURIComponent('ホームページからのご相談') + '&body=' + encodeURIComponent(body);
  });
})();

/* 見本の動画：画面に入ったら音なしで流し、ボタンで音を出して最初から見る */
(function () {
  var vids = document.querySelectorAll('.sample-video');
  if (!vids.length) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  vids.forEach(function (v) {
    var btn = v.parentNode.querySelector('.sample-sound');
    if ('IntersectionObserver' in window && !still) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRatio > .5) { if (v.muted) v.play().catch(function () {}); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: [0, .5, 1] }).observe(v);
    }
    if (btn) btn.addEventListener('click', function () {
      v.muted = false; v.loop = false; v.currentTime = 0; v.controls = true; btn.hidden = true;
      v.play().catch(function () {});
    });
  });
})();
