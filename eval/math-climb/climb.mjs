// Plays whole climbs through the page: a winning one, a losing one with falls, retry, and a phone pass.
import { chromium } from 'playwright'; import { fileURLToPath } from 'node:url';
const shots = fileURLToPath(new URL('../../games/math-climb/qa/shots/', import.meta.url)), url = new URL('../../games/math-climb/game/index.html', import.meta.url).href, b = await chromium.launch(); const errs = [];
async function climb(name, vp, grade, good) {
  const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(name + e.message)); await p.goto(url + '?seed=9'); await p.waitForTimeout(300); await p.screenshot({ path: `${shots}climb-${name}-menu.png` });
  // Know the answers by wrapping the generators; the page logic itself is untouched.
  await p.evaluate(() => MC.TYPES.forEach((t) => { const g = t.gen; t.gen = (r) => (window.__q = g(r)); }));
  await p.click('#grade' + grade); const log = []; let k = 0;
  while ((await p.evaluate(() => document.body.dataset.screen)) === 'choose' && k < 20) {
    const st = await p.evaluate(() => gameState); log.push(`${st.height}/${st.anchor}`);
    if (k === 3) { await p.waitForTimeout(700); await p.screenshot({ path: `${shots}climb-${name}-choose.png` }); }
    if (!good && k === 5 && st.height > st.anchor) { await p.click('#rest'); k++; continue; }
    await p.click(good ? '#hold3' : k % 3 === 2 ? '#hold3' : '#hold2'); const right = good || k % 3 !== 2;
    await p.evaluate((right) => { const I = __q.in, c = (s) => document.querySelector(s).click(), ty = (s) => [...String(s)].forEach((x) => c(x === '.' ? '#kdot' : '#k' + x)), d = right ? 0 : 1;
      if (I.k === 'num') ty(+I.ans + d); else if (I.k === 'fields') I.ans.forEach((a, i) => { c(`[data-b="${i}"]`); ty(+a + d); }); else if (I.k === 'frac') { let [n, q] = I.ans; n += d; const g = MC.gcd(n, q); n /= g; q /= g; const w = Math.floor(n / q), v = I.mixed ? [w || '', n % q || '', n % q ? q : ''] : [n, q]; v.forEach((x, i) => { if (x !== '') { c(`[data-b="${i}"]`); ty(x); } }); }
      else if (I.k === 'choice') c('#opt' + (((I.ans + d) % I.opts.length) + 1)); else if (I.k === 'pick' || I.k === 'order') (d ? I.ans.slice().reverse().slice(I.k === 'pick' ? 1 : 0) : I.ans).forEach((i) => c('#opt' + (i + 1)));
      else if (I.k === 'clock') { for (let i = 0; i < (I.ans[0] % 12) + d; i++) c('#hourUp'); for (let i = 0; i < I.ans[1] / 5; i++) c('#minUp'); } else if (I.k === 'coins') { let v = I.ans + d; for (const x of I.coins) while (v >= x) { c('#coin' + x); v -= x; } } else if (I.k === 'shade') for (let i = 0; i < I.ans - d; i++) c(`[data-c="${i}"]`); else if (I.k === 'mirror') I.given.slice(d).forEach((g) => { const C = I.half * 2; c(`[data-c="${Math.floor(g / I.half) * C + C - 1 - (g % I.half)}"]`); }); }, right);
    await p.click('#submit'); await p.waitForSelector('#next'); if (k === 2) { await p.waitForTimeout(900); await p.screenshot({ path: `${shots}climb-${name}-result.png` }); } await p.click('#next'); k++;
  }
  await p.waitForTimeout(800); await p.screenshot({ path: `${shots}climb-${name}-end.png` }); const g = await p.evaluate(() => gameState), h = await p.textContent('h2'); await p.click('#again'); const a = await p.evaluate(() => gameState.height + '/' + gameState.turnsLeft);
  console.log(name, 'path', log.join(' '), '->', g.outcome, g.height, h, '| retry', a); await p.close();
}
await Promise.all([climb('win', { width: 1280, height: 720 }, 6, true), climb('lose', { width: 1280, height: 720 }, 3, false), climb('phone', { width: 390, height: 844 }, 7, true)]);
await b.close(); console.log(errs.length ? errs : 'no page errors');
