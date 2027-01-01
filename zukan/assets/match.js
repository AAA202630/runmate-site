// かんたん診断：3つの答えから、近い事例を3つ選ぶ
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const data = JSON.parse($('#data').textContent), form = $('#mf'), out = $('#out'), list = $('#mcards');
  const cards = {}; $$('.card', list).forEach(x => cards[x.dataset.slug] = x);
  const val = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const judge = (d, a) => {
    const why = []; let s = 0;
    const ind = d.industry === a.industry, pur = d.purpose.includes(a.purpose);
    if (ind) { s += 4; why.push('業種が近い'); }
    if (pur) { s += d.purpose[0] === a.purpose ? 4 : 3; why.push('悩みが同じ'); }
    if (a.stage !== 'stuck' && d.subs === 's') { s += a.stage === 'few' ? 2 : 1; why.push('登録者1,000人未満の話'); }
    if (a.stage === 'stuck' && d.st) { s += 2; why.push('つまずいた話がある'); }
    return { d, s, why, both: ind && pur };
  };
  function draw(jump) {
    const a = { industry: val('industry'), purpose: val('purpose'), stage: val('stage') }, done = Object.values(a).filter(Boolean).length;
    $('#left').textContent = done < 3 ? `あと${3 - done}つ選ぶと、結果が出ます。` : '';
    out.hidden = done < 3;
    if (done < 3) return;
    const top = data.map(d => judge(d, a)).sort((x, y) => y.s - x.s || x.d.no - y.d.no).slice(0, 3);
    $$('.pickup', list).forEach(x => x.hidden = true);
    top.forEach(t => {
      const li = cards[t.d.slug].closest('.pickup');
      $('.why', li).textContent = t.why.join('・');
      li.hidden = false; list.append(li);
    });
    $('#note').textContent = top[0].both ? '' : a.industry === 'other' ? '業種がちがっても、同じ悩みに取り組んだ会社を選びました。' : '業種と悩みの両方が合う会社は、まだありません。どちらかが合う会社を選びました。';
    $('#all').href = 'cases.html?purpose=' + a.purpose;
    try { history.replaceState(null, '', '?' + new URLSearchParams(a)); } catch (_) {}
    if (jump) { $('#out h2').focus({ preventScroll: true }); out.scrollIntoView({ block: 'start' }); }
  }
  const p = new URLSearchParams(location.search);
  ['industry', 'purpose', 'stage'].forEach(n => $$(`input[name="${n}"]`).forEach(i => i.checked = i.value === p.get(n)));
  $('#go').hidden = true;
  form.addEventListener('submit', ev => ev.preventDefault());
  form.addEventListener('change', () => draw(out.hidden));
  $('#again').onclick = () => { form.reset(); $$('input', form).forEach(i => i.checked = false); try { history.replaceState(null, '', location.pathname); } catch (_) {} draw(); form.scrollIntoView({ block: 'start' }); };
  draw();
})();
