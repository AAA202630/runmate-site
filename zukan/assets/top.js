// トップ：本の表紙をひらく・とじる／見開きの引き出し線と、標本の切りかえ／日本地図
(() => {
  const P = document.querySelector('.bookp'), c = P.querySelector('.bk-c'), h = P.querySelector('.bk-h');
  const flip = () => {
    const o = P.classList.toggle('open');
    c.setAttribute('aria-expanded', o);
    c.setAttribute('aria-label', o ? '図鑑をとじる' : '図鑑をひらく');
    h.textContent = o ? 'もう一度おすと、とじます' : '表紙をおすと、ひらきます';
    P.querySelectorAll('.bk-in,.bk-r').forEach(x => x.inert = !o);  // とじている間は、下のもくじを選べなくする
  };
  c.addEventListener('click', flip); h.addEventListener('click', flip);
})();
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], S = document.querySelector('.spread'), plates = $$('.plate'), btns = $$('.strip button');
  function lines() {
    const p = plates.find(x => !x.hidden), im = p.querySelector('img');
    if (!im.naturalWidth) { im.onload = lines; return; }
    const q = p.getBoundingClientRect(), w = im.offsetWidth, h = im.offsetHeight, k = Math.min(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    const x0 = im.offsetLeft - w / 2 + (w - iw) / 2, y0 = im.offsetTop - h / 2 + (h - ih) / 2, small = matchMedia('(max-width:760px)').matches;
    const ends = ['.p-who', '.p-show', '.p-res'].map((c, i) => {
      const r = p.querySelector(c).getBoundingClientRect(), l = r.left - q.left, t = r.top - q.top;
      if (small) return i === 2 ? [l + r.width / 2, t - 4] : [l + r.width / 2, t + r.height + 3];
      return i === 0 ? [l + r.width * .6, t + r.height + 6] : i === 1 ? [l + r.width * .6, t - 6] : [l + r.width * .45, t + r.height + 6];
    });
    p.querySelector('svg').innerHTML = JSON.parse(p.dataset.pts).map(([x, y], i) => {
      const a = x0 + iw * x / 100, b = y0 + ih * y / 100, [u, v] = ends[i];
      return `<path d="M${u} ${v}V${(v + b) / 2}L${a} ${b}"/><circle cx="${a}" cy="${b}" r="7"/>`;
    }).join('');
  }
  function show(i) {
    plates.forEach((p, j) => p.hidden = j !== i);
    btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    S.style.setProperty('--c', plates[i].style.getPropertyValue('--c'));
    lines();
  }
  btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
  addEventListener('resize', lines); document.fonts.ready.then(lines); lines();
})();
// 日本地図：県をおすと、その県の会社を出す
(() => {
  const $$ = s => [...document.querySelectorAll('.jmap ' + s)], tiles = $$('.jp a'), panels = $$('.jp-p'), box = $$('.jp-ps')[0], sel = $$('#pref')[0];
  const pick = i => {
    tiles.forEach(a => a.dataset.p === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    panels.forEach(p => p.hidden = p.dataset.p !== i);
    sel.value = i;
    box.scrollIntoView({ block: 'nearest' });
  };
  tiles.forEach(a => a.addEventListener('click', ev => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); pick(a.dataset.p); }));
  sel.addEventListener('change', () => pick(sel.value));
  new IntersectionObserver(([x], ob) => { if (x.isIntersecting) { x.target.classList.add('go'); ob.disconnect(); } }).observe($$('.jp')[0]);  // 見えたら、県が順に光る
  sel.value = tiles.find(a => a.hasAttribute('aria-current')).dataset.p;  // 戻るボタンで来た時、選ぶ箱と地図をそろえる
})();
