// Screens and state: menu → map → isle → question → … → lighthouse.
(function () {
  const V = Voyage, W = World, { rich } = Inputs, rng = MC.rng, byId = Object.fromEntries(BANK.map((t) => [t.id, t]));
  const NAME = { zh: ['國語', '字詞島', '文句島'], math: ['數學', '數字島', '圖形島'], en: ['英文', '單字島', '句子島'], sci: ['自然', '生命島', '科學島'], soc: ['社會', '家鄉島', '時光島'] }, GC = ['', 'var(--t1)', 'var(--t2)', 'var(--t3)'], HARD = ['', '好蓋', '普通', '有挑戰'];
  const panel = document.getElementById('panel'), hud = document.getElementById('hud'), labels = document.getElementById('labels'), live = document.getElementById('live'), $ = (s) => panel.querySelector(s) || hud.querySelector(s);
  const KEY = 'study-isles-v1'; let save = { v: {}, mute: false, runs: 0, level: 'normal' }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage may be blocked; play on without it */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
  const param = new URLSearchParams(location.search).get('seed'), seed = param ? +param : save.runs === 0 ? 2026 : Math.floor(Math.random() * 2 ** 31); let r = rng(seed);
  let v = null, at = -1, cards = [], ask = null, quiz = null, lastId = null, seen = [], tags = [];

  let ac; const tone = (n) => { if (save.mute) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); n.forEach(([f, t, l, w = 'triangle', g = 0.12]) => { const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t; o.type = w; o.frequency.setValueAtTime(f, s); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + 0.01); a.gain.exponentialRampToValueAtTime(0.001, s + l); o.connect(a).connect(ac.destination); o.start(s); o.stop(s + l); }); } catch { /* no audio device */ } };
  const SFX = { tap: () => tone([[520, 0, 0.05, 'sine', 0.05]]), good: (n) => tone(Array.from({ length: n + 1 }, (_, i) => [392 * 1.19 ** i, i * 0.1, 0.22])), bad: () => tone([[196, 0, 0.22, 'sine', 0.13], [165, 0.16, 0.3, 'sine', 0.13]]), win: () => tone([523, 659, 784, 1047].map((f, i) => [f, i * 0.14, 0.45])) };
  const hush = () => window.speechSynthesis?.cancel();
  function speak(text) { // Chinese and English parts each get their own voice
    if (!window.speechSynthesis) return; hush(); const s = Inputs.speak(text).replace(/\n/g, '。'); for (const m of s.match(/[A-Za-z][A-Za-z0-9 ,.'’?!:$-]*|[^A-Za-z]+/g) || []) { if (!/[\p{L}\p{N}]/u.test(m)) continue; const u = new SpeechSynthesisUtterance(m), en = /[A-Za-z]/.test(m); u.lang = en ? 'en-US' : 'zh-TW'; u.rate = en ? 0.8 : 0.88; speechSynthesis.speak(u); }
  }
  const say = (t) => { live.textContent = ''; setTimeout(() => (live.textContent = t), 30); };
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n), on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
  const chip = (s) => `<span class="chip" style="--c:var(--${s})">${NAME[s][0]}</span>`, title = (i) => { const f = V.info(v.grade, i); return NAME[f.sub][f.isle === 'a' ? 1 : 2]; };
  const muteBtn = () => `<button class="icon" id="mute">${save.mute ? '音效：關' : '音效：開'}</button>`, wireMute = () => on('#mute', () => { save.mute = !save.mute; store(); $('#mute').textContent = save.mute ? '音效：關' : '音效：開'; SFX.tap(); });

  const LV = { normal: ['標準', '這個年級的基本題到進階題'], gifted: ['資優', '從普通題開始，加入下個年級的題目'], hard: ['挑戰', '這個年級最難的題目，加上下個年級的難題，沒有提示'] };
  if (!LV[save.level]) save.level = 'normal';
  const about = (g) => (g === 6 && save.level === 'gifted' ? '從普通題開始，加入較多進階題' : g === 6 && save.level === 'hard' ? '六年級最難的題目，沒有提示' : LV[save.level][1]);
  const levels = (g) => `<div class="levels" role="group" aria-label="題目難度"><b>題目難度</b><span class="seg">${Object.keys(LV).map((k) => `<button id="lv-${k}" aria-pressed="${k === save.level}">${LV[k][0]}</button>`).join('')}</span><small id="lvnote">${about(g)}</small></div>`;
  const wireLevels = (g, change) => Object.keys(LV).forEach((k) => on('#lv-' + k, () => { if (k === save.level) return; save.level = k; store(); SFX.tap(); say(`難度：${LV[k][0]}，${about(g)}`); if (change) return change(k); Object.keys(LV).forEach((x) => $('#lv-' + x).setAttribute('aria-pressed', x === k)); $('#lvnote').textContent = about(g); publish(); }));
  function rect() { // the part of the window the panel leaves free
    const w = innerWidth, h = innerHeight, s = document.body.dataset.screen; if (s === 'menu') { const a = panel.querySelector('.logo')?.getBoundingClientRect(), b = panel.querySelector('.bottom')?.getBoundingClientRect(); return w < h * 0.95 && a ? { x: 6, y: a.bottom, w: w - 12, h: b.top - a.bottom - 10 } : { x: w * 0.03, y: h * 0.13, w: w * 0.94, h: h * 0.72 }; }
    if (panel.hidden) return { x: 14, y: 74, w: w - 28, h: h - 90 }; const p = panel.getBoundingClientRect(); return p.left > 40 ? { x: 44, y: 50, w: p.left - 88, h: h - 110 } : { x: 10, y: 6, w: w - 20, h: Math.max(60, p.top - 14) };
  }
  function show(screen, html, look = 'map') { document.body.dataset.screen = screen; hush(); if (screen !== 'map') hud.innerHTML = ''; panel.hidden = !html; panel.innerHTML = html || ''; panel.scrollTop = 0; labels.hidden = screen !== 'map'; labels.style.display = screen === 'map' ? '' : 'none'; W.resize(rect()); W.focus(look); publish(); }
  function publish() { window.gameState = { screen: document.body.dataset.screen, level: save.level, ...(v ? { grade: v.grade, at: v.at, built: V.built(v), stars: V.total(v), isle: at > 0 && at < V.END ? { ...V.info(v.grade, at), pieces: v.isles[at].p, days: v.isles[at].d, stars: v.isles[at].stars } : null, cards: cards.map((c) => c.id), payoff: { stars: V.total(v), built: V.built(v) }, outcome: v.end ? 'won' : 'playing' } : { outcome: 'menu' }) }; }

  const LOGO = `<svg class="logo" viewBox="0 0 620 218" role="img" aria-label="答題蓋島，學習群島"><defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf5e"/><stop offset="1" stop-color="#f79a12"/></linearGradient></defs><g transform="rotate(-4 300 120)" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-weight="900" stroke-linejoin="round" paint-order="stroke"><rect x="22" y="26" width="330" height="60" rx="18" fill="#fff" stroke="#14264a" stroke-width="5"/><text x="44" y="69" font-size="37" fill="#14264a">一題一題，蓋出</text><path d="M46 78q140-7 270-2" stroke="#e4521b" stroke-width="5" fill="none" stroke-linecap="round"/><g font-size="112"><text x="20" y="182" stroke="#14264a" stroke-width="36" fill="#14264a">學習<tspan dx="6">群島</tspan></text><text x="20" y="182" stroke="#fff" stroke-width="1" fill="#fff">學習</text><text x="250" y="182" stroke="url(#gd)" stroke-width="1" fill="url(#gd)">群島</text></g><path d="M150 206q170-14 330-4" stroke="#e4521b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M500 60l16-24M526 74l30-14M534 100l32 0" stroke="#ffd23c" stroke-width="9" stroke-linecap="round"/></g></svg>`;
  const played = () => [1, 2, 3, 4, 5, 6].filter((g) => save.v[g]);
  function wipe() { // choose what to clear, then confirm; closing the dialog at any point keeps everything
    const d = document.createElement('dialog'), q = (s) => d.querySelector(s); d.id = 'wipebox'; d.setAttribute('aria-labelledby', 'wipetitle'); d.onclose = () => d.remove(); d.onclick = (e) => { if (e.target === d) d.close(); };
    const pick = () => {
      d.innerHTML = `<div><h2 id="wipetitle">要清除哪個年級的紀錄？</h2><div class="wipes">${played().map((g) => `<button class="quiet" data-g="${g}"><b>${g} 年級</b><small>蓋好 ${V.built(save.v[g])}/10 島・★ ${V.total(save.v[g])}</small></button>`).join('')}</div>${played().length > 1 ? '<button class="quiet danger" data-g="0">全部清除</button>' : ''}<button class="quiet" id="wipeno">取消</button></div>`;
      q('#wipeno').onclick = () => d.close(); d.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => sure(+b.dataset.g))); q('#wipeno').focus();
    };
    const sure = (g) => {
      const who = g ? ` ${g} 年級` : '全部年級';
      d.innerHTML = `<div><h2 id="wipetitle">要清除${who}的紀錄嗎？</h2><p>蓋好的島、星星、燈塔和答題紀錄都會清掉，清除後無法復原。</p><div class="row"><button class="quiet" id="wipeno">取消</button><button class="main" id="wipeyes">確定清除</button></div></div>`;
      q('#wipeno').onclick = () => d.close(); q('#wipeyes').onclick = () => { if (g) delete save.v[g]; else save.v = {}; store(); d.close(); menu(); say(`已清除${who}的紀錄`); }; q('#wipeno').focus();
    };
    document.body.append(d); d.showModal(); pick();
  }
  function menu() {
    v = null; at = -1; ask = quiz = null; cards = []; W.load({ show: 1, grade: 1, at: 0, isles: [], end: 0 });
    show('menu', `${LOGO}<div class="bottom"><div class="intro"><p class="pitch">從起點港口出發，在每座島答題蓋房子、搭橋，走到終點點亮燈塔。</p>${played().length ? '<button class="wipe" id="wipe">清除紀錄</button>' : ''}</div>${levels()}<div class="grades">${[1, 2, 3, 4, 5, 6].map((g) => { const x = save.v[g], n = x ? V.built(x) : 0; return `<button class="grade" id="grade${g}"><b>${g}<i>年級</i></b><small>${x?.end ? '燈塔亮了・' : ''}${n ? `蓋好 ${n}/10 島` : x ? '航行中' : '出發'}</small><span class="meter"><i style="width:${n * 10}%"></i></span></button>`; }).join('')}</div></div>`);
    on('#wipe', () => { SFX.tap(); wipe(); });
    wireLevels(); for (let g = 1; g <= 6; g++) on('#grade' + g, () => { SFX.tap(); voyage(g); });
  }
  function voyage(g) { v = save.v[g] ??= V.fresh(g); save.runs++; store(); W.load(v); W.place?.(v.at); map(); }

  function map(msg) {
    at = -1; ask = quiz = null; cards = []; const n = V.built(v), ready = V.open(v, V.END);
    show('map', '');
    hud.innerHTML = `<button class="icon" id="home">選年級</button><span class="tip" id="tip">${msg || (n === 0 ? '選一座亮起來的島，出發！' : ready && !v.end ? '終點燈塔的橋通了！也可以先蓋別的島' : v.end ? (n < 10 ? `燈塔亮了，還有 ${10 - n} 座島可以蓋` : '十座島全部蓋好了！') : '橋搭好了，下一座去哪裡？')}</span><span class="sp"></span><span class="tip" aria-label="${v.grade} 年級，${V.total(v)} 顆星">${v.grade} 年級　★ ${V.total(v)}/33</span>${muteBtn()}`;
    labels.innerHTML = W.POS.map((_, i) => { const o = V.open(v, i), d = V.done(v, i); if (i === V.START) return `<button class="tag2 end" id="isle0" disabled style="background:#fff;color:var(--ink)"><span class="chip">起點</span><span class="long">港口</span></button>`; if (i === V.END) return `<button class="tag2 end ${o && !d ? 'go' : ''}" id="isle11" ${o ? '' : 'disabled'}><span class="chip">終點</span><span class="long">${o ? '燈塔' : '橋還沒通'}</span>${v.end ? `<span class="st">${stars(v.end)}</span>` : ''}</button>`; const f = V.info(v.grade, i), s = v.isles[i]; return `<button class="tag2 ${o && !d ? 'go' : ''}" id="isle${i}" ${o ? '' : 'disabled'} aria-label="${NAME[f.sub][0]}${title(i)}${d ? `，${s.stars} 顆星` : o ? '，可以去' : '，橋還沒通'}">${chip(f.sub)}<span class="long">${title(i)}</span>${s.stars ? `<span class="st">${stars(s.stars)}</span>` : s.p ? `<span class="st">${s.p}/8</span>` : ''}</button>`; }).join('');
    tags = [...labels.children]; tags.forEach((b, i) => (b.onclick = () => go(i))); on('#home', menu); wireMute(); if (msg) say(msg); publish();
  }
  W.onframe(() => { if (document.body.dataset.screen !== 'map') return; tags.forEach((b, i) => { const p = W.screen(i, -0.4), z = innerWidth < innerHeight ? 26 : 40, w = b.offsetWidth; b.style.transform = `translate(${Math.round(Math.max(4, Math.min(innerWidth - w - 4, p.x - w / 2)))}px,${Math.round(Math.min(innerHeight - b.offsetHeight - 4, p.y + z))}px)`; }); });
  if (!W.ok) setInterval(() => tags.forEach((b, i) => { const p = W.screen(i); b.style.transform = `translate(${p.x - b.offsetWidth / 2}px,${p.y}px)`; }), 300);
  document.getElementById('sea').addEventListener('click', (e) => { if (document.body.dataset.screen !== 'map' || !W.hit) return; const i = W.hit(e.clientX, e.clientY); if (i > 0) go(i); });
  let moving = false;
  function go(i) {
    if (moving || i === V.START) return; if (!V.open(v, i)) { $('#tip').textContent = '橋還沒通。先蓋好旁邊的島。'; say('橋還沒通'); return; }
    SFX.tap(); const p = V.path(v, i); if (p.length < 2) return arrive(i); moving = true; $('#tip').textContent = '過橋中……'; W.walk(p, () => { moving = false; v.at = i; store(); arrive(i); });
  }
  const arrive = (i) => { if (i === V.END) return v.end ? finish(true) : tower(); at = i; lastId = null; v.isles[i].stars && !v.isles[i].p && !v.isles[i].d ? revisit() : isle(); };

  const head = (i) => { const f = V.info(v.grade, i); return `<div class="bar">${chip(f.sub)}<h2>${title(i)}</h2><span class="sp"></span><button class="icon" id="back">回地圖</button></div>`; };
  const blocks = (s, i) => `<div class="blocks" style="--c:var(--${V.info(v.grade, i).sub})" role="img" aria-label="蓋好 ${s.p} 件，共 8 件">${Array.from({ length: 8 }, (_, k) => `<i class="${k < s.p ? 'on' : ''}"></i>`).join('')}</div>`;
  function isle(msg) {
    ask = null; const s = v.isles[at]; cards = V.deal(v, at, r, BANK, lastId, save.level); const left = V.SLOTS - s.p;
    show('isle', `${head(at)}${blocks(s, at)}<p class="goal">還差 <b>${left} 件</b>就蓋好。已經用了 <b>${s.d} 天</b>，${s.d < 5 ? '5 天內完工有 <b>三顆星</b>' : s.d < 8 ? '8 天內完工有 <b>兩顆星</b>' : '慢慢蓋，完工就有 <b>一顆星</b>'}。</p><h2>${msg || '今天要接哪個工作？'}</h2>
    <div class="jobs">${cards.map((c, i) => { const t = byId[c.id]; return `<button class="job" id="job${i + 1}" style="--g:${GC[c.gain]}"><span class="gain">＋${c.gain}<small>件</small></span><b>${t.name}</b><small>${HARD[t.tier]}${t.grade !== v.grade ? `・${t.grade} 年級` : ''}${c.review ? '・<em>上次沒答對，再挑戰</em>' : ''}</small></button>`; }).join('')}</div>${levels(v.grade)}`, at);
    cards.forEach((c, i) => on('#job' + (i + 1), () => { SFX.tap(); question(byId[c.id], { card: c }); })); on('#back', () => map()); wireLevels(v.grade, (k) => { isle(msg); $('#lv-' + k).focus({ preventScroll: true }); }); if (msg) say(msg);
  }
  function revisit() {
    const f = V.info(v.grade, at), L = BANK.filter((t) => t.grade === v.grade && t.sub === f.sub && t.isle === f.isle); cards = [];
    show('isle', `${head(at)}<div class="stars" role="img" aria-label="${v.isles[at].stars} 顆星">${stars(v.isles[at].stars)}</div><p class="lead">這座島蓋好了。點一種題型就能一直練，也可以再蓋一次，挑戰更多星星。</p><div class="types">${L.map((t) => `<button class="type ${v.known.includes(t.id) ? 'done' : ''}" data-t="${t.id}"><i>${v.known.includes(t.id) ? '✓' : ''}</i>${t.name}</button>`).join('')}</div><button class="quiet" id="again">再蓋一次，挑戰三顆星</button>`, at);
    on('#back', () => map()); on('#again', () => isle('重新開工！')); panel.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { quiz = null; question(byId[b.dataset.t], { drill: { n: 0, ok: 0 } }); }));
  }

  function draw(t) { let q; for (let i = 0; i < 25; i++) { q = t.gen(r); if (!seen.includes(t.id + q.q + (q.s || '').slice(0, 90))) break; } seen.push(t.id + q.q + (q.s || '').slice(0, 90)); if (seen.length > 120) seen.shift(); return q; }
  const suit = (q) => { if (save.level !== 'normal' && q.in.k === 'pick') q.q = q.q.replace(/（有 \d 個）$/, '（有幾個要自己判斷）'); return q; };
  function question(t, o) { // o.card = building, o.drill = free practice, o.lamp = lighthouse
    const q = suit(draw(t)), cost = o.card && o.card.gain > 1, noHint = save.level === 'hard' && !o.drill; let done = false, hinted = false; const where = o.lamp ? V.END : at;
    show('ask', `<div class="bar">${chip(t.sub)}<span class="tag">${t.name}${o.drill ? `・答對 ${o.drill.ok}/${o.drill.n}` : o.card ? `・答對蓋 ${o.card.gain} 件` : '・點亮一盞燈'}</span>${window.speechSynthesis ? '<button class="icon" id="read">唸題目</button>' : ''}${o.drill ? '<button class="icon" id="back">回島上</button>' : ''}</div><p class="q">${rich(q.q)}</p>${q.s ? `<div class="pic">${q.s}</div>` : ''}<div id="answer" style="display:grid;gap:12px"></div><p class="nudge" id="nudge" role="status"></p><div id="after" style="display:grid;gap:12px"><div class="row"><button class="quiet" id="hint" ${noHint ? 'hidden' : ''}>${cost ? '看提示（少蓋 1 件）' : '看提示'}</button><button class="main" id="submit" disabled>先作答</button></div></div>`, where);
    let w = null; w = Inputs.mount($('#answer'), q.in, () => { const b = $('#submit'); if (b && w) { b.disabled = !w.ready(); b.textContent = b.disabled ? '先作答' : '確定'; } if ($('#nudge')) $('#nudge').textContent = ''; }); ask = { w, submit, next: null, q, t };
    const opts = $('.opts'); if (opts) { const len = Math.max(...q.in.opts.map((x) => (x.startsWith('<svg') ? 0 : [...x].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 2 : 1), 0)))); if (len > 17 || (q.in.k !== 'choice' && len > 9 && q.in.opts.length <= 6)) { opts.classList.remove('four'); opts.classList.add(len > 17 ? 'long' : 'three'); } }
    on('#hint', () => { if (hinted) return; hinted = true; $('#hint').disabled = true; $('#hint').textContent = '已看提示'; $('#nudge').insertAdjacentHTML('beforebegin', `<p class="note" id="hinttext">提示：${rich(q.h)}</p>`); });
    on('#submit', submit); on('#back', revisit); on('#read', () => speak(q.q));
    function submit() {
      if (done) return; if (!w.ready()) return w.next?.(); const c = w.check(); if (c.nudge) { $('#nudge').textContent = c.nudge; return; }
      done = true; hush(); w.lock(); $('#nudge').remove(); $('#hinttext')?.remove(); let h, tail = '', next, label; lastId = t.id;
      if (o.drill) { o.drill.n++; if (c.ok) o.drill.ok++; V.mark(v, t.id, c.ok); h = c.ok ? '答對了！' : '再想想看'; c.ok ? SFX.good(1) : SFX.bad(); next = () => question(t, o); label = '下一題'; }
      else if (o.lamp) { quiz.tries++; V.mark(v, t.id, c.ok); if (c.ok) { quiz.lit++; W.lamps(quiz.lit); SFX.good(2); } else SFX.bad(); const all = quiz.lit === 5; h = c.ok ? `${NAME[t.sub][0]}燈亮了！` : '燈還沒亮，換一題再試'; next = all ? () => finish() : lampAsk; label = all ? '點亮燈塔！' : '下一題'; }
      else {
        const s = v.isles[at], from = s.p, again = s.stars > 0, R = V.answer(v, at, o.card, c.ok, hinted && cost), full = R.stars > 0; h = c.ok ? (full ? `${title(at)}完工！` : `答對！蓋好 ${R.gain} 件`) : '沒答對，今天先收工'; if (!c.ok) tail = '<p>這個題型會再出現，下次把它蓋起來。</p>';
        if (c.ok) { SFX.good(R.gain); if (!again) W.grow(at, from, from + R.gain); } else SFX.bad(); next = full ? () => complete(R.stars) : () => isle(); label = full ? '看成果' : '繼續蓋';
      }
      store(); $('#after').innerHTML = `<div class="result ${c.ok ? 'ok' : 'no'}"><h2>${h}</h2><p class="big">${rich(q.e)}</p>${tail}</div><div class="row">${t.sub === 'en' && window.speechSynthesis ? '<button class="quiet" id="hear">聽一次</button>' : ''}<button class="main" id="next">${label}</button></div>`;
      ask.next = next; on('#next', next); on('#hear', () => speak(q.e)); $('#next').focus({ preventScroll: true }); $('#after').scrollIntoView({ block: 'end' }); W.resize(rect()); say(h); publish();
    }
  }
  function complete(n) {
    ask = null; SFX.win(); const s = v.isles[at], here = at;
    show('end', `<div class="stars" role="img" aria-label="${n} 顆星">${stars(n)}</div><h2>${title(at)}蓋好了！</h2><p>花了 ${s.last} 天。${n < 3 ? '5 天內完工就有三顆星。' : '又快又好！'}${V.built(v) === 10 ? '十座島全部蓋好了！' : '往旁邊的橋也搭好了。'}</p><div class="row"><button class="main" id="next">過橋去下一座島</button></div>`, here); on('#next', () => map()); ask = { next: 1 }; $('#next').focus({ preventScroll: true }); say(`${title(at)}蓋好了，${n} 顆星`);
  }

  // The lighthouse asks one question from each subject; a miss swaps in another from the same subject.
  function tower() {
    at = V.END; quiz = { lit: 0, tries: 0 }; W.lamps(0);
    show('isle', `<div class="bar"><span class="chip" style="--c:var(--ink)">終點</span><h2>燈塔</h2><span class="sp"></span><button class="icon" id="back">回地圖</button></div><p>燈塔有五盞燈，五個科目各點亮一盞，就能照亮整片海。答錯沒關係，換一題再試。</p><div class="lampsrow">${V.SUBS.map((s) => `<span class="chip">${NAME[s][0]}</span>`).join('')}</div><p class="goal">你蓋好了 <b>${V.built(v)}/10</b> 座島。5 題全對有 <b>三顆星</b>。</p><button class="main" id="start">開始點燈</button>`, V.END); on('#start', lampAsk); on('#back', () => map());
  }
  function lampAsk() { const s = V.SUBS[quiz.lit], L = BANK.filter((t) => t.grade === v.grade && t.sub === s && V.lampTier(save.level, t.tier) && t.id !== lastId), miss = L.filter((t) => v.missed.includes(t.id)); question(r.pick(miss.length ? miss : L), { lamp: 1 }); }
  function finish(back) {
    ask = null; if (!back) { v.end = Math.max(v.end, V.lampStars(quiz.tries)); store(); SFX.win(); } at = V.END; const n = V.built(v), g = v.grade; W.party();
    show('end', `<div class="stars" role="img" aria-label="${v.end} 顆星">${stars(v.end)}</div><h2>抵達終點，燈塔亮了！</h2><p>${g} 年級群島：蓋好 ${n}/10 座島，共 ${V.total(v)}/33 顆星。${n < 10 ? `還有 ${10 - n} 座島在等你。` : '整片群島都蓋好了！'}</p>${v.missed.length ? `<p class="note">可以再練：${v.missed.slice(-3).map((x) => byId[x].name).join('、')}</p>` : ''}<div class="row">${g < 6 ? `<button class="main" id="nextg">航向 ${g + 1} 年級</button>` : ''}<button class="${g < 6 ? 'quiet' : 'main'}" id="stay">${n < 10 ? '回去蓋其他島' : '看看我的群島'}</button></div><div class="row"><button class="quiet" id="retry">再點一次燈</button><button class="quiet" id="home">選年級</button></div>`, V.END);
    on('#nextg', () => voyage(g + 1)); on('#stay', () => { W.load(v); map(); }); on('#home', menu); on('#retry', () => { W.load(v); tower(); }); say('抵達終點，燈塔亮了');
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const s = document.body.dataset.screen; if (s === 'ask' && ask) { if (ask.next) return; if (e.key === 'Enter' && !document.activeElement?.closest('#hint,#read,#back,.opt,.board,.coins,.clock,.row .quiet')) { e.preventDefault(); ask.submit(); } else if (ask.w.key(e)) e.preventDefault(); } else if (s === 'isle' && /^[1-3]$/.test(e.key)) $('#job' + e.key)?.click();
  });
  addEventListener('resize', () => W.resize(rect())); menu(); window.__GA_READY__ = true; window.__ask = () => ask && { id: ask.t?.id, q: ask.q };
})();
