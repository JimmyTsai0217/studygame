// Plays a whole voyage with real clicks: harbour to lighthouse, with some wrong answers and a reload on the way.  node voyage.mjs [desktop|phone] [grade]
import { chromium } from 'playwright';
const name = process.argv[2] || 'desktop', grade = process.argv[3] || 2, b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: name === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 720 } }), p = await c.newPage(), bad = []; p.setDefaultTimeout(9000); p.on('pageerror', (e) => bad.push(e.message));
await p.goto(new URL('../../games/study-isles/game/study-isles.html', import.meta.url).href + '?seed=11'); await p.click('#grade' + grade);
let asked = 0; const state = () => p.evaluate(() => window.gameState);
async function answer(wrong) {
  await p.waitForSelector('#submit'); const I = await p.evaluate(() => window.__ask().q.in), t = async (s) => { for (const ch of String(s)) await p.click(ch === '.' ? '#kdot' : '#k' + ch); }; asked++;
  if (I.k === 'num') await t(wrong ? +I.ans + 1 : I.ans); else if (I.k === 'fields') for (let k = 0; k < I.ans.length; k++) { await p.click(`[data-b="${k}"]`); await t(wrong ? +I.ans[k] + 1 : I.ans[k]); }
  else if (I.k === 'choice') await p.click(`#opt${(wrong ? (I.ans + 1) % I.opts.length : I.ans) + 1}`); else if (I.k === 'pick') for (const a of wrong ? I.opts.keys() : I.ans) await p.click(`#opt${a + 1}`); else if (I.k === 'order') for (const a of wrong ? I.ans.slice().reverse() : I.ans) await p.click(`#opt${a + 1}`);
  else if (I.k === 'frac') { const v = I.mixed ? [Math.floor(I.ans[0] / I.ans[1]) || '', I.ans[0] % I.ans[1] || '', I.ans[0] % I.ans[1] ? I.ans[1] : ''] : I.ans; for (let k = 0; k < v.length; k++) if (v[k] !== '') { await p.click(`[data-b="${k}"]`); await t(v[k]); } wrong = false; }
  else if (I.k === 'clock') { for (let k = 0; k < I.ans[0] % 12 + (wrong ? 1 : 0); k++) await p.click('#hourUp'); for (let k = 0; k < I.ans[1] / 5; k++) await p.click('#minUp'); if (await p.isDisabled('#submit')) { await p.click('#minUp'); await p.click('#minDown'); } }
  else if (I.k === 'coins') { let v = I.ans + (wrong ? 1 : 0); for (const k of I.coins) while (v >= k) { await p.click('#coin' + k); v -= k; } } else if (I.k === 'line') { await p.click(`[data-v="${I.ans}"]`); wrong = false; } else if (I.k === 'shade') { for (let k = 0; k < I.ans; k++) await p.click(`[data-c="${k}"]`); wrong = false; } else { const w = I.half * 2; for (const x of I.given) await p.click(`[data-c="${Math.floor(x / I.half) * w + w - 1 - (x % I.half)}"]`); wrong = false; }
  await p.click('#submit'); const ok = await p.evaluate(() => !!document.querySelector('.result.ok')); if (ok === wrong) bad.push('marking is wrong'); await p.click('#next');
}
for (const isle of [4, 5, 6, 7]) {
  await p.click('#isle' + isle); await p.waitForSelector('#job1'); let n = 0;
  if (isle === 5) { await p.click('#job1'); await answer(false); await p.waitForSelector('#job1'); const a = await state(); await p.reload(); await p.click('#grade' + grade); await p.click('#isle5'); await p.waitForSelector('#job1'); const z = await state(); if (a.isle.pieces !== z.isle.pieces || a.isle.days !== z.isle.days) bad.push('progress lost on reload'); }
  while (await p.isVisible('#job1')) { await p.click('#job' + (n % 3 + 1)); await answer(n === 1); n++; await p.waitForSelector('#job1, .stars'); if (n > 20) throw Error('stuck'); }
  await p.click('#next'); await p.waitForTimeout(1200); const s = await state(); if (s.screen !== 'map') bad.push('not back on the map');
}
await p.click('#isle11'); await p.click('#start'); let k = 0; for (;;) { await answer(k === 2); k++; await p.waitForTimeout(80); if (await p.isVisible('#stay')) break; if (k > 12) throw Error('lamp loop'); }
const e = await state(); if (e.outcome !== 'won' || e.built !== 4) bad.push('ending ' + JSON.stringify(e)); if (!(await p.textContent('#panel')).includes('抵達終點')) bad.push('no ending'); await p.click('#stay'); await p.click('#isle1'); await p.waitForSelector('#job1');
console.log(name, 'questions', asked, 'lighthouse', k, 'stars', e.stars, bad.length ? bad.join('\n') : 'ALL OK'); await b.close(); process.exitCode = bad.length ? 1 : 0;
