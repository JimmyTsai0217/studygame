// Answers every question type through the real controls on desktop and phone, right and wrong, from file://.
import { chromium } from 'playwright'; import vm from 'node:vm'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = new URL('../../games/math-climb/game/', import.meta.url), ctx = vm.createContext({}); for (const f of ['core', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']) vm.runInContext(fs.readFileSync(new URL(`q/${f}.js`, root), 'utf8'), ctx);
const MC = vm.runInContext('MC', ctx), SEED = +(process.argv[2] || 5), shots = fileURLToPath(new URL('../../games/math-climb/qa/shots/', import.meta.url)), problems = [];
async function fill(p, I, wrong) {
  const type = async (s) => { for (const c of String(s)) await p.click(c === '.' ? '#kdot' : '#k' + c); };
  if (I.k === 'num') await type(wrong ? +I.ans + 1 : I.ans);
  else if (I.k === 'fields') for (let i = 0; i < I.ans.length; i++) { await p.click(`[data-b="${i}"]`); await type(wrong ? +I.ans[i] + 1 : I.ans[i]); }
  else if (I.k === 'frac') { let [n, q] = I.ans; if (wrong) n++; const g = MC.gcd(n, q); if (I.simplest) { n /= g; q /= g; } let v = [n, q]; if (I.mixed) { const w = Math.floor(n / q); v = [w || '', n % q || '', n % q ? q : '']; } for (let i = 0; i < v.length; i++) if (v[i] !== '') { await p.click(`[data-b="${i}"]`); await type(v[i]); } }
  else if (I.k === 'choice') await p.click(`#opt${(wrong ? (I.ans + 1) % I.opts.length : I.ans) + 1}`);
  else if (I.k === 'pick') for (const a of wrong ? [0, 1, 2, 3, 4, 5, 6, 7] : I.ans) await p.click(`#opt${a + 1}`);
  else if (I.k === 'order') for (const a of wrong ? I.ans.slice().reverse() : I.ans) await p.click(`#opt${a + 1}`);
  else if (I.k === 'clock') { const h = I.ans[0] % 12, m = I.ans[1] / 5; for (let i = 0; i < h + (wrong ? 1 : 0); i++) await p.click('#hourUp'); for (let i = 0; i < m; i++) await p.click('#minUp'); if (!h && !m && !wrong) { await p.click('#minUp'); await p.click('#minDown'); } }
  else if (I.k === 'coins') { let v = I.ans + (wrong ? 1 : 0); for (const c of I.coins) while (v >= c) { await p.click('#coin' + c); v -= c; } }
  else if (I.k === 'line') await p.click(`[data-v="${wrong ? I.ans - 1 : I.ans}"]`);
  else if (I.k === 'shade') for (let i = 0; i < I.ans - (wrong ? 1 : 0); i++) await p.click(`[data-c="${i}"]`);
  else if (I.k === 'mirror') { const c = I.half * 2; for (const g of wrong ? I.given.slice(1) : I.given) await p.click(`[data-c="${Math.floor(g / I.half) * c + c - 1 - (g % I.half)}"]`); }
}
const b = await chromium.launch(); const url = new URL('index.html', root).href;
async function run(name, viewport, grade) {
  const p = await b.newPage({ viewport, hasTouch: name !== 'desktop' }); p.setDefaultTimeout(5000); p.on('pageerror', (e) => problems.push(`${name} pageerror ${e.message}`)); p.on('console', (m) => m.type() === 'error' && problems.push(`${name} console ${m.text()}`));
  await p.goto(url + '?seed=' + SEED); let n = 0;
  for (const t of MC.TYPES.filter((x) => x.grade === grade)) for (const wrong of [false, true]) {
    try {
      await p.evaluate(([g, id]) => { (document.querySelector('#back') || document.querySelector('#atlas')).click(); document.querySelector('#tab' + g).click(); document.querySelector(`[data-t="${id}"]`).click(); }, [grade, t.id]);
      const q = t.gen(MC.rng(SEED));
      const over = await p.evaluate(() => { const P = document.getElementById('panel'), s = document.getElementById('submit').getBoundingClientRect(); return { x: P.scrollWidth - P.clientWidth, below: Math.round(s.bottom - innerHeight) }; });
      if (over.x > 1) problems.push(`${name} ${t.id} overflows sideways ${over.x}`); if (!wrong && over.below > 0) problems.push(`${name} ${t.id} submit is ${over.below}px below the fold`);
      if (!wrong) await p.screenshot({ path: `${shots}${name}-${t.id}.png` });
      await fill(p, q.in, wrong); await p.click('#submit'); const h = await p.textContent('.result h2', { timeout: 1500 }); if ((h === '答對了！') === wrong) problems.push(`${name} ${t.id} ${wrong ? 'wrong' : 'right'} answer gave "${h}"`); n++;
    } catch (e) { problems.push(`${name} ${t.id} ${wrong} ${e.message.split('\n')[0]}`); await p.goto(url + '?seed=' + SEED); }
  }
  await p.close(); return n;
}
const only = process.argv[3]; let jobs = []; for (const g of [1, 2, 3, 4, 5, 6]) jobs.push(['desktop', { width: 1280, height: 720 }, g], ['phone', { width: 390, height: 844 }, g], ['small', { width: 375, height: 667 }, g]);
if (only) jobs = jobs.filter((j) => j[0] === only); const want = jobs.reduce((a, j) => a + 2 * MC.TYPES.filter((t) => t.grade === j[2]).length, 0); let done = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const n = await run(...jobs.shift()); done += n; } }));
await b.close(); console.log('answered', done, 'of', want); if (done !== want) problems.push('not every type was answered'); console.log(problems.length ? problems.join('\n') : 'ALL OK'); process.exitCode = problems.length ? 1 : 0;
