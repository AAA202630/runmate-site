// 新しい形の記事：業種をえらぶと例と台本が変わる。書きかえた言葉は、その場で台本に入る
(() => {
  const M = document.querySelector('.k'), D = JSON.parse(M.querySelector('.k-d').textContent), all = s => [...M.querySelectorAll(s)], F = M.querySelector('.k-form'), say = M.querySelector('.k-say');
  const val = k => F.elements[k].value.trim().replace(/[。\s]+$/, '');
  const draw = () => all('[data-o]').forEach(o => { o.textContent = val(o.dataset.o) || '〇〇'; });
  let now = 0;
  const pick = n => {
    const x = D.ex[now = n];
    all('[data-k]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === n));
    all('[data-kn]').forEach(o => { o.textContent = x.n; });
    all('[data-e]').forEach(o => { o.textContent = x.les[o.dataset.e]; });
    all('[data-s]').forEach(o => { o.textContent = x.shots[o.dataset.s]; });
    F.querySelectorAll('input').forEach(i => { i.value = x[i.name]; });
    M.querySelector('.k-sb').classList.toggle('k-noimg', n > 0);   // 写真は1つ目の業種の物なので、ほかの業種では出さない
    draw();
  };
  all('[data-k]').forEach(b => b.addEventListener('click', () => pick(+b.dataset.k)));
  F.addEventListener('input', draw);
  F.addEventListener('submit', ev => ev.preventDefault());
  M.querySelector('.k-empty').addEventListener('click', () => {
    F.querySelectorAll('input').forEach(i => { i.value = ''; });
    F.querySelector('details').open = true;
    draw();
    F.querySelector('input').focus();
  });
  // ラン先生の動画：押した時だけ、その場で再生する。サイトの外（手元のファイル、確認用リンク）では YouTube が開く
  M.querySelector('.k-play')?.addEventListener('click', ev => {
    if (!/^https?:$/.test(location.protocol)) return;
    ev.preventDefault();
    const a = ev.currentTarget, f = document.createElement('iframe'), box = document.createElement('div');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1&rel=0`;
    f.title = 'ラン先生の動画'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.className = 'k-play'; box.append(f); a.replaceWith(box); f.focus();
  });
  M.querySelector('.k-copy').addEventListener('click', async () => {
    const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => val(k) || '〇〇');
    const text = '【動画のタイトル】\n' + fill(D.title) + '\n\n【台本】\n' + D.rows.map((t, i) => `${i + 1}. 撮る物：${D.ex[now].shots[i]}\n　話すこと：${fill(t)}`).join('\n');
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove();
    }
    say.textContent = ok ? 'コピーしました。メモやLINEに貼りつけて使えます。' : 'コピーできませんでした。台本を指で長押しして、選んでください。';
  });
})();
