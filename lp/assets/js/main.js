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

  /* plan picker: Q1 撮影の時間 → Q2 通常動画（横型）も出したいか */
  var picker = document.querySelector('[data-picker]');
  if (picker) {
    var plans = {
      hanasu: { name: '話すだけプラン', price: '月6万円（税別）', why: '撮影の時間をとらずに、まず小さく始めたい会社に向いています。声メモを送るだけ（写真はあれば）で、図解の入ったショート動画と記事の下書きが届きます。投稿は、投稿文のセットを使って社内で行います。' },
      alpha: { name: '話すだけαプラン', price: '月10万円（税別）', why: '撮影なしで、YouTubeの通常動画（横型）も出したい会社に向いています。声と図解の通常動画が月1本、投稿カレンダーも付きます。投稿は社内で行います。' },
      toru: { name: '撮るだけプラン', price: '月15万円（税別）', why: 'スマホで撮る時間がとれて、YouTubeを本格的に育てたい会社に向いています。企画・台本から編集・YouTubeへの投稿と分析まで、RunMateが受け持ちます。' },
      marugoto: { name: 'まるごとプラン', price: '月38万円（税別）', why: '撮影も任せて、本数を多く出したい会社に向いています。月1回の訪問撮影と、撮るだけプランの内容すべてが入ります。' }
    };
    var steps = picker.querySelectorAll('.q');
    var history = [];
    function show(id) {
      steps.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-q') === id); });
      var active = picker.querySelector('.q.is-active');
      var focusEl = active && active.querySelector('h3, .result-plan');
      if (focusEl && history.length) { focusEl.setAttribute('tabindex', '-1'); focusEl.focus({ preventScroll: true }); }
    }
    picker.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var cur = picker.querySelector('.q.is-active').getAttribute('data-q');
      if (b.hasAttribute('data-next')) { history.push(cur); show(b.getAttribute('data-next')); }
      else if (b.hasAttribute('data-plan')) {
        history.push(cur);
        var key = b.getAttribute('data-plan'), p = plans[key];
        var r = picker.querySelector('.q[data-q="result"]');
        r.querySelector('.result-plan').textContent = p.name;
        r.querySelector('.result-price').textContent = p.price;
        r.querySelector('.result-why').textContent = p.why;
        var more = r.querySelector('[data-plan-link]');
        if (more) more.setAttribute('href', more.getAttribute('data-base') + '#plan-' + key);
        document.querySelectorAll('.plan').forEach(function (el) { el.classList.toggle('is-picked', el.id === 'plan-' + key); });
        show('result');
      } else if (b.hasAttribute('data-back')) { show(history.pop() || 'q1'); }
      else if (b.hasAttribute('data-restart')) { history = []; document.querySelectorAll('.plan').forEach(function (el) { el.classList.remove('is-picked'); }); show('q1'); }
    });
  }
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
