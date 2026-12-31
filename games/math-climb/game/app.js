(function () {
  const { TYPES, rng } = MC, { TOP, TURNS, CAMPS } = Climb, { rich, speak } = Inputs;
  const PEAKS = [['象山', 183], ['七星山', 1120], ['合歡山', 3417], ['南湖大山', 3742], ['雪山', 3886], ['玉山', 3952]];
  const byId = Object.fromEntries(TYPES.map((t) => [t.id, t])), DOM = { 數: '數與計算', 量: '量與測量', 形: '圖形與空間', 關係: '關係與規律', 資料: '資料與可能性' }, HARD = ['', '好爬', '普通', '陡峭'];
  const panel = document.getElementById('panel'), live = document.getElementById('live');
  const KEY = 'math-climb-v1'; let save = { known: [], best: {}, mute: false, runs: 0 };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage may be blocked; play on without it */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
  const param = new URLSearchParams(location.search).get('seed');
  // The very first climb on a device is the same for everyone; later climbs are random.
  const seed = () => (param ? +param : save.runs === 0 ? 2026 : Math.floor(Math.random() * 2 ** 31));

  let ac; const tone = (notes) => { if (save.mute) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); notes.forEach(([f, t, l, w = 'triangle', g = 0.12]) => { const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + t; o.type = w; o.frequency.setValueAtTime(Math.abs(f), s); if (f < 0) o.frequency.exponentialRampToValueAtTime(70, s + l); v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + 0.01); v.gain.exponentialRampToValueAtTime(0.001, s + l); o.connect(v).connect(ac.destination); o.start(s); o.stop(s + l); }); } catch { /* no audio device */ } };
  const SFX = { tap: () => tone([[520, 0, 0.05, 'sine', 0.05]]), up: (n) => tone(Array.from({ length: n + 1 }, (_, i) => [392 * 1.19 ** i, i * 0.09, 0.2])), fall: () => tone([[-330, 0, 0.55, 'sine', 0.14]]), pin: () => tone([[1100, 0, 0.08, 'square', 0.04], [1100, 0.14, 0.12, 'square', 0.04]]), top: () => tone([523, 659, 784, 1047].map((f, i) => [f, i * 0.14, 0.45])) };

  let S = null, ask = null, practice = null, atlasGrade = 1;
  const $ = (s) => panel.querySelector(s);
  const say = (t) => { live.textContent = ''; setTimeout(() => (live.textContent = t), 30); };
  const show = (screen, html) => { document.body.dataset.screen = screen; panel.innerHTML = html; panel.scrollTop = 0; publish(); };
  const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
  function publish() { window.gameState = S ? { screen: document.body.dataset.screen, phase: S.phase, level: S.grade, height: S.h, anchor: S.anchor, turnsLeft: TURNS - S.turn, hints: S.hints, holds: S.holds.map((h) => h.id), payoff: { height: S.h, secured: S.anchor }, outcome: S.phase === 'summit' ? 'won' : S.phase === 'sunset' ? 'ended' : 'playing', ...(S.phase === 'summit' || S.phase === 'sunset' ? { settlement: { stars: Climb.stars(S), height: S.h } } : {}) } : { screen: document.body.dataset.screen, outcome: 'menu' }; }
  const muteBtn = () => `<button class="icon" id="mute">${save.mute ? '音效：關' : '音效：開'}</button>`;
  const wireMute = () => on('#mute', () => { save.mute = !save.mute; store(); $('#mute').textContent = save.mute ? '音效：關' : '音效：開'; SFX.tap(); });
  const peakName = (g) => (g === 7 ? '百岳縱走' : PEAKS[g - 1][0]);

  function menu() {
    S = null; practice = null; window.speechSynthesis?.cancel();
    Scene.draw({ h: 0, anchor: 0, turn: 0 });
    const cnt = (g) => TYPES.filter((t) => t.grade === g && save.known.includes(t.id)).length, all = (g) => TYPES.filter((t) => t.grade === g).length, st = (g) => '★'.repeat(save.best[g] || 0);
    show('menu', `<div class="bar"><span class="tag">國小數學 1～6 年級・${TYPES.length} 種題型</span><span class="sp"></span>${muteBtn()}</div><h1>百岳算術</h1><p class="lead">日落前爬上山頂。答對就往上，答錯會滑回上一個固定點。</p>
    <div class="peaks">${PEAKS.map(([n, m], i) => `<button class="peak" id="grade${i + 1}"><span class="n">${i + 1}</span><b>${n} ${st(i + 1)}</b><small>${i + 1} 年級・學會 ${cnt(i + 1)}/${all(i + 1)}</small></button>`).join('')}<button class="peak all" id="grade7"><span class="n">全</span><b>百岳縱走 ${st(7)}</b><small>越爬越高，從 1 年級一路到 6 年級</small></button></div>
    <button class="quiet" id="atlas">題型圖鑑：自己選題型練習</button>`);
    for (let g = 1; g <= 7; g++) on('#grade' + g, () => begin(g)); on('#atlas', () => atlas(atlasGrade)); wireMute();
  }
  function begin(g) { SFX.tap(); practice = null; S = Climb.start(g, TYPES, rng(seed()), save.known); save.runs++; store(); choose('選一個岩點，開始爬！'); }

  const status = () => `<div class="bar"><span class="stat">高度 ${S.h}/${TOP}</span><span class="stat">離日落 ${TURNS - S.turn} 步</span><span class="stat">提示 ${S.hints}</span><span class="sp"></span>${muteBtn()}<button class="icon" id="quit">下山</button></div>`;
  function choose(msg) {
    ask = null; Scene.draw(S, { marks: true }); const risk = S.h - S.anchor, camp = CAMPS.find((c) => c > S.h);
    show('choose', `${status()}<h2>${msg || '下一步踩哪裡？'}</h2><p class="rope">${risk ? `答錯會滑回 <b>${S.anchor} 格</b>，掉 <b>${risk} 格</b>。` : '現在很穩，答錯也不會往下掉。'}再 <b>${camp - S.h} 格</b>到${camp === TOP ? '山頂' : '營地，到了會自動固定'}。</p>
    <div class="holds">${S.holds.map((h, i) => { const t = byId[h.id]; return `<button class="hold t${h.gain}" id="hold${i + 1}"><span class="gain">＋${h.gain}</span><b>${t.name}</b><small>${S.grade === 7 ? t.grade + ' 年級・' : ''}${HARD[t.tier]}・${DOM[t.dom]}${h.gain === 1 ? '・答對順便固定' : ''}${h.review ? ' <em>剛才滑倒的，再挑戰</em>' : ''}</small></button>`; }).join('')}</div>
    <button class="quiet rest" id="rest" ${Climb.canRest(S) ? '' : 'disabled'}><b>紮營休息</b><small>固定在這裡・提示＋1・換岩點・用掉 1 步</small></button>`);
    S.holds.forEach((h, i) => on('#hold' + (i + 1), () => { SFX.tap(); question(byId[h.id], i); }));
    on('#rest', () => { const r = Climb.rest(S); SFX.pin(); if (S.phase !== 'choose') return finish(); choose(r.secured ? `已固定在 ${S.anchor} 格` : '休息好了，換一批岩點'); });
    on('#quit', () => { const q = $('#quit'); if (q.dataset.sure) return menu(); q.dataset.sure = 1; q.textContent = '確定下山？'; }); wireMute();
    if (msg) say(msg);
  }

  function question(t, i) {
    const R = practice ? practice.r : S.rng, q = t.gen(R); let done = false, hinted = false;
    if (!practice) Scene.draw(S);
    show('ask', `<div class="bar"><span class="tag">${t.grade} 年級・${t.name}${practice ? `・答對 ${practice.ok}/${practice.n}` : `・答對往上 ${S.holds[i].gain} 格`}</span>${window.speechSynthesis ? '<button class="icon" id="read">唸題目</button>' : ''}${practice ? '<button class="icon" id="back">回圖鑑</button>' : ''}</div>
    <p class="q">${rich(q.q)}</p>${q.s ? `<div class="pic">${q.s}</div>` : ''}<div id="answer" style="display:grid;gap:12px"></div><p class="nudge" id="nudge" role="status"></p><div id="after" style="display:grid;gap:12px"><div class="row"><button class="quiet" id="hint">${practice ? '看提示' : `用提示（剩 ${S.hints}）`}</button><button class="main" id="submit" disabled>先作答</button></div></div>`);
    const w = Inputs.mount($('#answer'), q.in, () => { const b = $('#submit'); if (b && ask) { b.disabled = !w2().ready(); b.textContent = b.disabled ? '先作答' : '確定'; } if ($('#nudge') && !hinted) $('#nudge').textContent = ''; }); const w2 = () => w; ask = { w, submit, next: null };
    if (!practice && !S.hints) $('#hint').disabled = true;
    on('#hint', () => { if (hinted) return; if (!practice) { if (!S.hints) return; S.hints--; } hinted = true; $('#hint').disabled = true; $('#hint').textContent = '已用提示'; $('#nudge').insertAdjacentHTML('beforebegin', `<p class="note" id="hinttext">提示：${rich(q.h)}</p>`); publish(); });
    on('#submit', submit); on('#back', () => atlas(t.grade));
    on('#read', () => { const u = new SpeechSynthesisUtterance(speak(q.q)); u.lang = 'zh-TW'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); });
    function submit() {
      if (done) return; if (!w.ready()) return w.next?.();
      const c = w.check(); if (c.nudge) { $('#nudge').textContent = c.nudge; return; }
      done = true; window.speechSynthesis?.cancel(); w.lock(); $('#nudge').remove(); $('#hinttext')?.remove(); let head, tail = '';
      if (practice) { practice.n++; if (c.ok) { practice.ok++; if (!save.known.includes(t.id)) save.known.push(t.id); } head = c.ok ? '答對了！' : '再想想看'; c.ok ? SFX.up(1) : SFX.fall(); }
      else {
        const r = Climb.resolve(S, i, c.ok); if (c.ok) { if (!save.known.includes(t.id)) save.known.push(t.id); SFX.up(r.to - r.from); } else SFX.fall();
        Scene.draw(S, { fall: !c.ok });
        head = c.ok ? (r.camp ? (r.camp === TOP ? '登頂！' : `到達 ${r.camp} 格營地！`) : `答對！爬到 ${r.to} 格`) : r.lost ? `滑倒了，退回 ${r.to} 格` : '沒答對，還好繩子抓得穩';
        if (!c.ok && S.phase === 'choose') tail = '<p>這個題型等一下還會出現，可以再挑戰。</p>';
      }
      store(); const over = !practice && S.phase !== 'choose';
      $('#after').innerHTML = `<div class="result ${c.ok ? 'ok' : 'no'}"><h2>${head}</h2><p class="big">${rich(q.e)}</p>${tail}</div><div class="row"><button class="main" id="next">${practice ? '下一題' : over ? '看結果' : '繼續爬'}</button></div>`;
      ask.next = () => (practice ? question(t) : over ? finish() : choose()); on('#next', ask.next); $('#next').focus({ preventScroll: true }); $('#after').scrollIntoView({ block: 'end' }); say(head); publish();
    }
  }

  function finish() {
    ask = null; Scene.draw(S); const n = Climb.stars(S), up = S.phase === 'summit'; save.best[S.grade] = Math.max(save.best[S.grade] || 0, n); store(); if (n) SFX.top();
    const next = CAMPS.find((c) => c > S.h);
    show('end', `<div class="stars" role="img" aria-label="${n} 顆星">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</div><h2>${up ? `登上${peakName(S.grade)}山頂！` : `太陽下山了，今天爬到 ${S.h} 格`}</h2><p>${up ? `還剩 ${TURNS - S.turn} 步的日光。` : `再 ${next - S.h} 格就能拿到下一顆星。`}答對 ${S.right} 題，滑倒 ${S.falls} 次。</p>
    ${S.learned.length ? `<p class="tag">這趟答對的題型</p><ul class="list">${S.learned.map((x) => `<li>${byId[x].name}</li>`).join('')}</ul>` : ''}${S.review ? `<p class="note">「${byId[S.review].name}」可以再練練看。</p><button class="quiet" id="drill">練習這個題型</button>` : ''}
    <div class="row"><button class="main" id="again">再爬一次</button><button class="quiet" id="home">選別座山</button></div>`);
    const g = S.grade, rv = S.review; on('#again', () => begin(g)); on('#home', menu); on('#drill', () => drill(rv)); say(up ? '登頂' : '日落了');
  }
  function drill(id) { S = null; practice = { r: rng(param ? +param : Math.floor(Math.random() * 2 ** 31)), n: 0, ok: 0 }; Scene.draw({ h: 0, anchor: 0, turn: 0 }); question(byId[id]); }
  function atlas(g) {
    S = null; practice = null; ask = null; atlasGrade = g; window.speechSynthesis?.cancel(); Scene.draw({ h: 0, anchor: 0, turn: 0 }); const L = TYPES.filter((t) => t.grade === g);
    show('atlas', `<div class="bar"><h2>題型圖鑑</h2><span class="sp"></span><button class="icon" id="home">回主畫面</button></div><div class="tabs">${[1, 2, 3, 4, 5, 6].map((x) => `<button id="tab${x}" aria-pressed="${x === g}" aria-label="${x} 年級">${x}</button>`).join('')}</div><p class="lead">${g} 年級有 ${L.length} 種題型，答對過 ${L.filter((t) => save.known.includes(t.id)).length} 種。點一下就能一直練。</p>
    ${Object.entries(DOM).map(([k, n]) => { const x = L.filter((t) => t.dom === k); return x.length ? `<p class="tag">${n}</p><div class="types">${x.map((t) => `<button class="type ${save.known.includes(t.id) ? 'done' : ''}" data-t="${t.id}"><i>${save.known.includes(t.id) ? '✓' : ''}</i>${t.name}</button>`).join('')}</div>` : ''; }).join('')}`);
    on('#home', menu); for (let x = 1; x <= 6; x++) on('#tab' + x, () => atlas(x)); panel.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => drill(b.dataset.t)));
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const s = document.body.dataset.screen;
    if (s === 'ask' && ask) { if (ask.next) return; if (e.key === 'Enter' && !document.activeElement?.closest('#hint,#read,#back,.opt,.board,.coins,.clock,.row .quiet')) { e.preventDefault(); ask.submit(); } else if (ask.w.key(e)) e.preventDefault(); } else if (s === 'choose' && /^[1-3]$/.test(e.key)) $('#hold' + e.key).click();
  });
  menu(); window.__GA_READY__ = true;
})();
