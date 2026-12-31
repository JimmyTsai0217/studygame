// Answers every question type in the page, right and wrong, at one screen size, and checks that the layout holds.  node answers.mjs [seed] [desktop|phone|small] [normal|gifted|hard]
import { chromium } from 'playwright'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const seed = process.argv[2] || 7, name = process.argv[3] || 'desktop', view = { desktop: { width: 1280, height: 720 }, phone: { width: 390, height: 844 }, small: { width: 375, height: 667 } }[name], shots = fileURLToPath(new URL('../../games/study-isles/qa/shots/', import.meta.url)); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = new URL('../../games/study-isles/game/study-isles.html', import.meta.url).href, problems = []; let done = 0, want = 0;
async function run(grades) {
  const c = await b.newContext({ viewport: view, reducedMotion: 'reduce', hasTouch: name !== 'desktop' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => problems.push(`${name} pageerror ${e.message}`)); p.on('console', (m) => m.type() === 'error' && problems.push(`${name} console ${m.text().slice(0, 200)}`));
  await p.goto(url + '?seed=' + seed); await p.evaluate((level) => { const v = {}; for (let g = 1; g <= 6; g++) { v[g] = Voyage.fresh(g); v[g].isles.forEach((s) => s && (s.stars = 1)); } localStorage.setItem('study-isles-v1', JSON.stringify({ v, mute: true, runs: 3, level })); }, process.argv[4] || 'normal'); await p.reload();
  for (const g of grades) for (let i = 1; i <= 10; i++) {
    const r = await p.evaluate(async ({ g, i, name }) => {
      const out = [], $ = (s) => document.querySelector(s), wait = () => new Promise((f) => setTimeout(f, 0)); let n = 0, want = 0; if (i === 1) { $('#home')?.click(); await wait(); $('#grade' + g).click(); } await wait(); $('#isle' + i).click(); await wait();
      for (const id of [...document.querySelectorAll('[data-t]')].map((x) => x.dataset.t)) for (const wrong of [false, true]) {
        want++; $(`[data-t="${id}"]`).click(); await wait(); const I = __ask().q.in, tap = (s) => $(s).click(), type = (s) => { for (const ch of String(s)) tap(ch === '.' ? '#kdot' : '#k' + ch); }, P = $('#panel');
        if (P.scrollWidth - P.clientWidth > 1) out.push(`${id} overflows sideways`); for (const e of document.querySelectorAll('.opt')) if (e.scrollWidth - e.clientWidth > 2) out.push(`${id} option text is cut: ${e.textContent}`);
        const s = $('#submit').getBoundingClientRect(); if (s.bottom > innerHeight + 1) { P.scrollTop = 1e5; const z = $('#submit').getBoundingClientRect(); if (z.bottom > innerHeight + 1) out.push(`${id} submit unreachable`); else out.push(`note ${id} needs ${Math.round(s.bottom - innerHeight)}px of scrolling`); } const u = $('#submit').getBoundingClientRect(); if (document.elementFromPoint(u.x + u.width / 2, u.y + u.height / 2)?.id !== 'submit') out.push(`${id} submit is covered`);
        if (I.k === 'num') type(wrong ? +I.ans + 1 : I.ans);
        else if (I.k === 'fields') I.ans.forEach((a, k) => { tap(`[data-b="${k}"]`); type(wrong ? +a + 1 : a); });
        else if (I.k === 'frac') { let [a, q] = I.ans; if (wrong) a++; const d = MC.gcd(a, q); if (I.simplest) { a /= d; q /= d; } let v = [a, q]; if (I.mixed) v = [Math.floor(a / q) || '', a % q || '', a % q ? q : '']; v.forEach((x, k) => { if (x !== '') { tap(`[data-b="${k}"]`); type(x); } }); }
        else if (I.k === 'choice') tap(`#opt${(wrong ? (I.ans + 1) % I.opts.length : I.ans) + 1}`);
        else if (I.k === 'pick') for (const a of wrong ? I.opts.map((_, k) => k) : I.ans) tap(`#opt${a + 1}`);
        else if (I.k === 'order') for (const a of wrong ? I.ans.slice().reverse() : I.ans) tap(`#opt${a + 1}`);
        else if (I.k === 'clock') { const h = I.ans[0] % 12, m = I.ans[1] / 5; for (let k = 0; k < h + (wrong ? 1 : 0); k++) tap('#hourUp'); for (let k = 0; k < m; k++) tap('#minUp'); if (!h && !m && !wrong) { tap('#minUp'); tap('#minDown'); } }
        else if (I.k === 'coins') { let v = I.ans + (wrong ? 1 : 0); for (const k of I.coins) while (v >= k) { tap('#coin' + k); v -= k; } }
        else if (I.k === 'line') $(`[data-v="${wrong ? I.ans - 1 : I.ans}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        else if (I.k === 'shade') for (let k = 0; k < I.ans - (wrong ? 1 : 0); k++) tap(`[data-c="${k}"]`);
        else if (I.k === 'mirror') { const c = I.half * 2; for (const x of wrong ? I.given.slice(1) : I.given) tap(`[data-c="${Math.floor(x / I.half) * c + c - 1 - (x % I.half)}"]`); }
        tap('#submit'); const h = $('.result h2')?.textContent; if (!h || (h === '答對了！') === wrong) out.push(`${id} ${wrong ? 'wrong' : 'right'} answer gave "${h}" ${__ask().q.q}`); else n++; tap('#back'); await wait();
      }
      $('#back').click(); return { out, n, want };
    }, { g, i, name }).catch((e) => ({ out: ['crash ' + e.message.split('\n')[0]], n: 0, want: 1 })); done += r.n; want += r.want; problems.push(...r.out.map((x) => `${name} g${g} isle${i} ${x}`));
  }
  await c.close();
}
await Promise.all([[1, 2], [3, 4], [5, 6]].map(run)); await b.close();
const notes = problems.filter((x) => x.includes(' note ')), bad = problems.filter((x) => !x.includes(' note ')); console.log(name, 'answered', done, 'of', want, '| types that scroll:', new Set(notes.map((x) => x.split(' note ')[1].split(' ')[0])).size, notes.slice(0, 6).join('; ')); if (done !== want || want < 600) bad.push('not every type was answered'); console.log(bad.length ? [...new Set(bad)].slice(0, 30).join('\n') : name + ' ALL OK'); process.exitCode = bad.length ? 1 : 0;
