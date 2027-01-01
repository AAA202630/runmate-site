(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const data = JSON.parse($('#data').textContent);
  // 全角・半角、ひらがな・カタカナ、大文字・小文字のちがいをならす
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
  // 県の名前は、会社の場所だけで調べる（「京都」で東京都が出たり、文に出てくる県の名前に当たったりしないように、@つきの札にする）
  const prefs = Object.fromEntries(JSON.parse($('#prefs').textContent).flatMap(([l, s]) => [[norm(l), '@' + norm(s)], [norm(s), '@' + norm(s)]]));
  data.forEach(d => { const at = d.p.map(p => ` @${norm(p)} `).join(''); ['t', 'h', 'k', 'c'].forEach(f => d[f] = norm(d[f]) + at); });
  // 言いかえ：読みがな・別の呼び方でも見つかるようにする（content/words.json）
  const syn = JSON.parse($('#words').textContent).map(g => ({ w: g.w.map(norm), r: g.r.map(norm), a: (g.also || []).map(norm), name: g.w[0], near: g.near, say: g.say }));
  // 別の言葉の一部に当たらないようにする（保険→社会保険、酒屋→居酒屋 など）
  const NOT = { バス: /バス(?!ケ|\d)/, 庭: /(^|[^家])庭/, 保険: /(^|[^会])保険/, 酒屋: /(^|[^居])酒屋/, 塗装: /(^|[^金])塗装/, 倉庫: /(^|[^ル])倉庫/ };
  const has = (t, w) => NOT[w] ? NOT[w].test(t) : /^[a-z]{1,2}$/.test(w) ? new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(t) : t.includes(w);
  const alts = (g, w) => g.r.includes(w) || !w ? g.w : [...new Set([...g.w, w])];
  const same = w => syn.filter(g => g.w.includes(w) || g.a.includes(w) || g.r.some(r => r === w || (w.length > 2 && r.startsWith(w))));
  const inside = w => syn.filter(g => [...g.w, ...g.a, ...g.r.filter(r => r.length > 2)].some(x => x.length > 1 && w.includes(x)));
  // 1つの言葉を「どれかに当たればよい言葉の組」にする。文で打たれた時は、知っている言葉をひろう
  const terms = w => {
    const g = same(w);
    if (g.length) return [g.flatMap(x => alts(x, x.r.some(r => r.startsWith(w)) ? '' : w))];
    if (data.some(d => has(d.t, w))) return [[w]];
    const k = inside(w);
    return k.length ? k.map(x => x.w) : [[w]];
  };
  const nearOf = ws => ws.flatMap(w => { const g = same(w); return g.length ? g : inside(w); }).find(g => g.near);
  const el = {}, tr = {};
  $$('#cards .card').forEach(x => el[x.dataset.slug] = x);
  $$('#table tbody tr').forEach(x => tr[x.dataset.slug] = x);
  const keys = ['purpose', 'industry', 'subs', 'ev', 'st'], q = $('#q'), sort = $('#sort'), filters = $('#filters');
  let view = 'card';
  const picked = k => $$(`input[name="${k}"]:checked`).map(i => i.value);
  const words = () => norm(q.value).split(/[\s、,]+/).filter(Boolean);
  const vals = (d, k) => k === 'purpose' ? d.purpose : k === 'st' ? (d.st ? ['1'] : []) : [d[k]];
  const hit = (d, sel, ws, skip) => ws.every(as => as.some(w => has(d.t, w))) && keys.every(k => k === skip || !sel[k] || !sel[k].length || vals(d, k).some(v => sel[k].includes(v)));

  function read() {
    const p = new URLSearchParams(location.search);
    q.value = p.get('q') || '';
    keys.forEach(k => { const v = (p.get(k) || '').split(','); $$(`input[name="${k}"]`).forEach(i => i.checked = v.includes(i.value)); });
    sort.value = ['few', 'new'].includes(p.get('sort')) ? p.get('sort') : 'no';
    view = p.get('view') === 'table' ? 'table' : 'card';
  }
  function save(sel) {
    const p = new URLSearchParams();
    if (q.value.trim()) p.set('q', q.value.trim());
    keys.forEach(k => sel[k].length && p.set(k, sel[k].join(',')));
    if (sort.value !== 'no') p.set('sort', sort.value);
    if (view !== 'card') p.set('view', view);
    const s = p.toString().replace(/%2C/g, ',');
    try { history.replaceState(null, '', s ? '?' + s : location.pathname); } catch (_) {}
  }
  function draw() {
    const sel = Object.fromEntries(keys.map(k => [k, picked(k)])), raw = words().map(w => prefs[w] || w);
    let ws = raw.flatMap(terms), pool = data, note = '';
    const none = f => !data.some(d => ws.every(as => as.some(w => has(d[f], w)))), said = q.value.trim();
    // まだ事例が無い言葉でも、空の画面にしない。1) その業種での使い方が書いてある事例 2) 近い仕事の事例 3) どの業種でも使いやすい事例、の順に6件
    const near = nearOf(raw), nears = raw.flatMap(w => { const g = same(w); return (g.length ? g : inside(w)).flatMap(x => [...x.w, ...x.a]); });
    const exact = d => d.o.find(([k]) => raw.some(w => w.length > 1 && (norm(k).includes(w) || w.includes(norm(k)))));
    const tip = d => exact(d) || d.o.find(([k]) => nears.some(w => w.length > 1 && norm(k).includes(w)));
    const lost = raw.length && none('t'), real = near && data.some(d => raw.some(w => has(d.k, w))), use = raw.length && (near ? !real : lost && !data.some(d => ws.flat().some(w => has(d.t, w))));
    const rank = d => !use ? 0 : exact(d) ? 4 : tip(d) ? 3 : near && near.near.words.some(w => has(d.h, norm(w))) ? 2.5 : near && near.near.industry.includes(d.industry) ? 2 : near && near.near.purpose.includes(d.purpose[0]) ? 1 : 0;
    if (real) ws = raw.map(w => [w]);  // 言葉そのものの事例がある時は、仲間の言葉まで広げない
    if (use) {
      ws = [];
      const some = data.filter(rank);
      pool = (some.length ? some : data.filter(d => d.any)).sort((x, y) => rank(y) - rank(x) || x.no - y.no).slice(0, 6);
      note = pool.some(exact) ? `「${said}」の事例は、まだありません。代わりに、「${said}」ならこう使えるという事例を先に出しています。`
        : some.length ? `「${said}」の事例は、まだありません。${near ? near.say : '近い仕事'}の事例を出しています。`
        : `「${said}」に合う事例は、まだありません。どの業種でも使いやすい事例を出しています。`;
    } else if (ws.length > 1 && lost) {
      ws = [ws.flat()];
      if (!none('t')) note = `「${said}」の全部に合う事例は、まだありません。一部が合う事例を出しています。`;
    }
    const score = d => use ? rank(d) : ws.filter(as => as.some(w => has(d.h, w))).length + 2 * raw.filter(w => has(d.c, w)).length;
    const list = pool.filter(d => hit(d, sel, ws)).sort((a, b) => sort.value === 'new' ? b.no - a.no : sort.value === 'few' ? (a.n ?? 1e12) - (b.n ?? 1e12) || a.no - b.no : score(b) - score(a) || a.no - b.no);
    $$('.card-tip').forEach(x => x.remove());
    if (use) list.forEach(d => { const t = tip(d); if (!t) return; const p = document.createElement('p'); p.className = 'card-tip'; p.append(Object.assign(document.createElement('small'), { textContent: `${t[0]}なら` }), t[1]); $('.lb', el[d.slug]).before(p); });
    const on = new Set(list.map(d => d.slug));
    data.forEach(d => { el[d.slug].hidden = tr[d.slug].hidden = !on.has(d.slug); });
    list.forEach(d => { $('#cards').append(el[d.slug]); $('#table tbody').append(tr[d.slug]); });
    $$('[data-n]').forEach(b => {
      const [k, v] = b.dataset.n.split(':'), n = pool.filter(d => hit(d, sel, ws, k) && vals(d, k).includes(v)).length;
      b.textContent = n; b.closest('label').classList.toggle('zero', !n);
    });
    $('#count').textContent = note ? `近い事例 ${list.length}件` : `${list.length}件の事例`;
    $('#nearbox').hidden = !note || !list.length; $('#near').textContent = note;
    sort.options[0].textContent = raw.length ? '近い順' : '番号順';  // 言葉でさがした時だけ、合う会社が先に来る
    const box = $('#active'); box.textContent = '';
    const chip = (t, off) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', t + ' を外す'); b.onclick = () => { off(); draw(); }; box.append(b); };
    if (q.value.trim()) chip(`「${q.value.trim()}」`, () => q.value = '');
    $$('.filters input:checked').forEach(i => chip(i.nextElementSibling.textContent, () => i.checked = false));
    const n = $$('.filters input:checked').length; $('#fcount').textContent = n ? n : '';
    $('#empty').hidden = !!list.length;
    $('#cards').hidden = view !== 'card' || !list.length; $('#table').hidden = view !== 'table' || !list.length;
    $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    save(sel);
  }
  const clear = () => { q.value = ''; $$('.filters input').forEach(i => i.checked = false); draw(); };
  $('#sf').addEventListener('submit', ev => { ev.preventDefault(); q.blur(); draw(); });
  q.addEventListener('input', draw);
  filters.addEventListener('change', draw);
  sort.addEventListener('change', draw);
  $$('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; draw(); }));
  $('#clear').onclick = $('#clear2').onclick = clear;
  const wide = matchMedia('(min-width: 961px)'), fit = () => filters.open = wide.matches;
  wide.addEventListener('change', fit); fit();
  addEventListener('popstate', () => { read(); draw(); });
  read(); draw();
})();
