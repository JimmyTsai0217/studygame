// One widget per answer kind. Each returns {ready(), check(), lock(), key(e)}; check() gives {ok} or {nudge} for a fixable form.
(function (G) {
  const { gcd, clockFace, INK } = MC;
  const rich = (s) => String(s).replace(/\{(?:(\d+) )?([^{}/]+)\/([^{}]+)\}/g, (_, w, n, q) => `${w || ''}<span class="fr" role="img" aria-label="${w ? w + '又' : ''}${q}分之${n}"><i>${n}</i><i>${q}</i></span>`);
  const speak = (s) => String(s).replace(/\{(?:(\d+) )?([^{}/]+)\/([^{}]+)\}/g, (_, w, n, q) => `${w ? w + '又' : ''}${q}分之${n}`).replace(/□/g, '空格').replace(/＋/g, '加').replace(/－/g, '減').replace(/×/g, '乘以').replace(/÷/g, '除以').replace(/＝/g, '等於');

  function typed(root, I, change) {
    let html, n = 0; const blank = (c = '', l = '答案') => `<button type="button" class="blank ${c}" data-b="${n++}" aria-label="${l}"></button>`;
    if (I.k === 'num') html = blank() + (I.unit ? `<span>${I.unit}</span>` : '');
    else if (I.k === 'frac') { const w = I.mixed ? blank('sm', '整數') : ''; html = `${w}<span class="stack">${blank('sm', '分子')}<hr>${blank('sm', '分母')}</span>`; }
    else html = I.parts.map((p) => (p === null ? blank('sm') : `<span>${p}</span>`)).join('');
    root.innerHTML = `<div class="blanks">${html}</div>${I.k === 'frac' && I.mixed ? '<p class="lead" style="text-align:center;font-size:16px">沒有整數部分，左邊就空著；剛好是整數，只填左邊。</p>' : ''}<div class="keys">${['1', '2', '3', '4', '5', '⌫', '6', '7', '8', '9', '0', '.'].map((k) => `<button type="button" data-k="${k}" id="k${k === '⌫' ? 'del' : k === '.' ? 'dot' : k}" ${k === '⌫' ? 'aria-label="刪除"' : ''} ${k === '.' && I.k !== 'num' ? 'disabled' : ''}>${k}</button>`).join('')}</div>`;
    const b = [...root.querySelectorAll('.blank')], v = b.map(() => ''); let at = 0, locked = false;
    const show = () => { b.forEach((x, i) => { x.textContent = v[i]; x.classList.toggle('on', i === at && !locked); }); change(); };
    const press = (k) => { if (locked) return; if (k === '⌫') { if (!v[at] && at) at--; v[at] = v[at].slice(0, -1); } else if (k === '.') { if (I.k !== 'num' || v[at].includes('.')) return; v[at] = (v[at] || '0') + '.'; } else if (v[at].length < 9) v[at] = v[at] === '0' ? k : v[at] + k; show(); };
    b.forEach((x, i) => (x.onclick = () => { at = i; show(); }));
    root.querySelectorAll('[data-k]').forEach((x) => (x.onclick = () => press(x.dataset.k)));
    show();
    const parts = () => { const o = I.mixed ? 0 : -1; return { w: I.mixed ? v[0] : '', n: v[o + 1], q: v[o + 2] }; };
    return {
      ready: () => (I.k !== 'frac' ? v.every(Boolean) : (() => { const { w, n, q } = parts(); return (n && q) || (w && !n && !q); })()),
      check() {
        if (I.k === 'num') return { ok: Math.abs(+v[0] - +I.ans) < 1e-9 };
        if (I.k === 'fields') return { ok: v.every((x, i) => +x === +I.ans[i]) };
        const { w, n, q } = parts(), Q = q ? +q : 1, N0 = n ? +n : 0; if (!Q) return { nudge: '分母不可以是 0。' };
        const ok = (+w * Q + N0) * I.ans[1] === I.ans[0] * Q;
        if (ok && I.simplest && N0 && gcd(N0, Q) > 1) return { nudge: '大小對了！還可以再約分。' };
        if (ok && I.mustMix && (!+w || N0 >= Q)) return { nudge: '大小對了！請寫成帶分數。' };
        return { ok };
      },
      lock() { locked = true; show(); root.querySelector('.keys').remove(); },
      key(e) { if (/^\d$/.test(e.key) || e.key === '.') press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'ArrowRight' && at < b.length - 1) { at++; show(); } else if (e.key === 'ArrowLeft' && at) { at--; show(); } else return false; return true; },
      // Move on to the next empty blank before submitting.
      next() { const i = v.findIndex((x, j) => !x && j !== at); if (i < 0) return; at = i; show(); },
    };
  }

  function options(root, I, change) {
    const four = I.k === 'pick' || (I.k === 'order' && I.opts.length === 4); let sel = [], locked = false;
    root.innerHTML = `<div class="opts ${four ? 'four' : ''}">${I.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}" id="opt${i + 1}" ${o.startsWith('<svg') ? `aria-label="圖 ${i + 1}"` : ''}>${rich(o)}</button>`).join('')}</div>`;
    const b = [...root.querySelectorAll('.opt')];
    const show = () => { b.forEach((x, i) => { const p = sel.indexOf(i); x.classList.toggle('on', p >= 0); x.setAttribute('aria-pressed', p >= 0); x.querySelector('sup')?.remove(); if (I.k === 'order' && p >= 0) x.insertAdjacentHTML('beforeend', `<sup>${p + 1}</sup>`); }); change(); };
    const tap = (i) => { if (locked || !b[i]) return; if (I.k === 'choice') sel = [i]; else sel = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]; show(); };
    b.forEach((x, i) => (x.onclick = () => tap(i)));
    return {
      ready: () => (I.k === 'order' ? sel.length === I.opts.length : sel.length > 0),
      check: () => ({ ok: I.k === 'choice' ? sel[0] === I.ans : I.k === 'order' ? sel.every((x, i) => x === I.ans[i]) : sel.length === I.ans.length && sel.every((x) => I.ans.includes(x)) }),
      lock() { locked = true; const A = [].concat(I.ans); b.forEach((x, i) => { x.disabled = true; x.style.opacity = 1; if (I.k !== 'order') { x.classList.remove('on'); if (A.includes(i)) x.classList.add('right'); else if (sel.includes(i)) x.classList.add('wrong'); } }); },
      key(e) { if (/^[1-8]$/.test(e.key)) { tap(+e.key - 1); return true; } return false; },
    };
  }

  function clock(root, I, change) {
    let h = 12, m = 0, touched = false, locked = false;
    root.innerHTML = '<div class="clock"><div class="face"></div><div><button type="button" class="quiet" id="hourUp">短針 ＋1 時</button><button type="button" class="quiet" id="hourDown">短針 －1 時</button><button type="button" class="quiet" id="minUp">長針 ＋5 分</button><button type="button" class="quiet" id="minDown">長針 －5 分</button></div></div>';
    const show = () => { root.querySelector('.face').innerHTML = clockFace(h, m, 190); change(); };
    const add = (dh, dm) => { if (locked) return; touched = true; h = ((h + dh + 11) % 12) + 1; m = (m + dm + 60) % 60; show(); };
    [['#hourUp', 1, 0], ['#hourDown', -1, 0], ['#minUp', 0, 5], ['#minDown', 0, -5]].forEach(([s, a, b]) => (root.querySelector(s).onclick = () => add(a, b)));
    show();
    return { ready: () => touched, check: () => ({ ok: h === I.ans[0] && m === I.ans[1] }), lock() { locked = true; root.querySelectorAll('button').forEach((b) => (b.disabled = true)); [h, m] = I.ans; show(); }, key: () => false };
  }

  function coins(root, I, change) {
    let put = [], locked = false;
    root.innerHTML = `<div class="coins">${I.coins.map((c) => `<button type="button" class="coin c${c}" id="coin${c}" data-c="${c}">${c}元</button>`).join('')}</div><p class="note" id="tray"></p><button type="button" class="quiet" id="undoCoin">拿回一個</button>`;
    const show = () => { const g = I.coins.map((c) => [c, put.filter((x) => x === c).length]).filter((x) => x[1]); root.querySelector('#tray').textContent = put.length ? '已放：' + g.map(([c, n]) => `${c}元 ${n} 個`).join('、') : '還沒放錢幣'; root.querySelector('#undoCoin').disabled = !put.length || locked; change(); };
    root.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { if (!locked && put.length < 40) { put.push(+b.dataset.c); show(); } }));
    root.querySelector('#undoCoin').onclick = () => { put.pop(); show(); }; show();
    return { ready: () => put.length > 0, check: () => ({ ok: put.reduce((a, b) => a + b, 0) === I.ans }), lock() { locked = true; root.querySelectorAll('button').forEach((b) => (b.disabled = true)); }, key: () => false };
  }

  function line(root, I, change) {
    let v = null, locked = false; const n = (I.max - I.min) / I.step, X = (k) => 24 + (k * 512) / n;
    const draw = () => { let b = `<line x1="14" x2="546" y1="50" y2="50" stroke="${INK}" stroke-width="3"/>`;
      for (let k = 0; k <= n; k++) { const l = I.labels[k]; b += `<line x1="${X(k)}" x2="${X(k)}" y1="${l ? 32 : 40}" y2="${l ? 68 : 60}" stroke="${INK}" stroke-width="2"/>${l ? `<text x="${X(k)}" y="92" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">${l}</text>` : ''}`; }
      if (v !== null) b += `<circle cx="${X(v)}" cy="50" r="11" fill="#c94a1e" stroke="#fff" stroke-width="2"/>`; if (locked) b += `<circle cx="${X(I.ans)}" cy="50" r="15" fill="none" stroke="#1f7a4a" stroke-width="4"/>`;
      for (let k = 0; k <= n; k++) b += `<rect data-v="${k}" x="${X(k) - 256 / n}" y="0" width="${512 / n}" height="100" fill="transparent"/>`;
      root.innerHTML = `<div class="line pic"><svg viewBox="0 0 560 100" style="--w:560" role="slider" tabindex="0" aria-label="數線" aria-valuenow="${v ?? 0}">${b}</svg></div><p class="lead" style="text-align:center;font-size:16px">點一下刻度，也可以用按鈕微調。</p><div class="row" style="justify-content:center"><button type="button" class="quiet" id="lineDown">往左一格</button><button type="button" class="quiet" id="lineUp">往右一格</button></div>`;
      root.querySelectorAll('[data-v]').forEach((r) => (r.onclick = () => set(+r.dataset.v))); root.querySelector('#lineDown').onclick = () => set((v ?? 0) - 1); root.querySelector('#lineUp').onclick = () => set((v ?? 0) + 1);
      if (locked) root.querySelectorAll('button').forEach((x) => (x.disabled = true)); change(); };
    const set = (k) => { if (locked) return; v = Math.max(0, Math.min(n, k)); draw(); }; draw();
    return { ready: () => v !== null, check: () => ({ ok: v === I.ans }), lock() { locked = true; draw(); }, key(e) { if (e.key === 'ArrowRight') set((v ?? 0) + 1); else if (e.key === 'ArrowLeft') set((v ?? 0) - 1); else return false; return true; } };
  }

  function cells(root, I, change) {
    const mir = I.k === 'mirror', cols = mir ? I.half * 2 : I.cols, on = new Set(); let locked = false;
    const want = mir ? new Set(I.given.map((g) => { const y = Math.floor(g / I.half), x = g % I.half; return y * cols + (cols - 1 - x); })) : null;
    root.innerHTML = `<div class="board" style="grid-template-columns:repeat(${cols},auto)">${Array.from({ length: I.rows * cols }, (_, i) => { const y = Math.floor(i / cols), x = i % cols, left = mir && x < I.half; return `<button type="button" data-c="${i}" aria-label="第 ${y + 1} 列第 ${x + 1} 格" class="${left && I.given.includes(y * I.half + x) ? 'given' : ''} ${mir && x === I.half ? 'axis' : ''}" ${left ? 'disabled style="opacity:1"' : ''}></button>`; }).join('')}</div>`;
    const b = [...root.querySelectorAll('[data-c]')];
    b.forEach((x, i) => (x.onclick = () => { if (locked) return; on.has(i) ? on.delete(i) : on.add(i); x.classList.toggle('on', on.has(i)); x.setAttribute('aria-pressed', on.has(i)); change(); }));
    return { ready: () => on.size > 0, check: () => ({ ok: mir ? on.size === want.size && [...on].every((x) => want.has(x)) : on.size === I.ans }), lock() { locked = true; b.forEach((x, i) => { x.disabled = true; x.style.opacity = 1; if (mir && want.has(i)) x.style.boxShadow = 'inset 0 0 0 5px #1f7a4a'; }); }, key: () => false };
  }
  const KIND = { num: typed, frac: typed, fields: typed, choice: options, pick: options, order: options, clock, coins, line, shade: cells, mirror: cells };
  G.Inputs = { mount: (root, I, change) => KIND[I.k](root, I, change), rich, speak };
})(globalThis);
