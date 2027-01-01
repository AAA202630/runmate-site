// くわしい版の記事：書きこむと、台本と題名がその場で変わる
(() => {
  const M = document.querySelector('.make'), D = JSON.parse(M.querySelector('.make-d').textContent), F = M.querySelector('form'), btns = [...M.querySelectorAll('[data-ex]')], say = M.querySelector('.make-n');
  const box = k => F.querySelector(`[name=${k}]`), val = k => box(k).value.trim().replace(/[。\s]+$/, '');
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  const draw = () => M.querySelectorAll('.make-out [data-f]').forEach(i => { i.textContent = val(i.dataset.f) || '〇〇'; });
  const all = () => { F.querySelectorAll('textarea').forEach(grow); draw(); };
  btns.forEach(b => b.addEventListener('click', () => {
    const x = D.ex[b.dataset.ex];
    F.querySelectorAll('textarea').forEach(t => { t.value = x ? x[t.name] : ''; });
    btns.forEach(o => o.setAttribute('aria-pressed', o === b));
    all();
    if (!x) M.querySelector('input,textarea').focus();
  }));
  F.addEventListener('input', ev => { grow(ev.target); draw(); });
  F.addEventListener('submit', ev => ev.preventDefault());
  M.querySelector('.make-copy').addEventListener('click', async () => {
    const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => val(k) || '〇〇');
    const text = '【台本】\n' + D.rows.map(([a, t], i) => `${i + 1}. 撮る物：${a}\n　話すこと：${fill(t)}`).join('\n') + '\n\n【題名の例】\n' + D.titles.map(t => '・' + fill(t)).join('\n');
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove();
    }
    say.textContent = ok ? 'コピーしました。メモやLINEに貼りつけて使えます。' : 'コピーできませんでした。台本を指で長押しして、選んでください。';
  });
  all(); document.fonts.ready.then(all);
})();
