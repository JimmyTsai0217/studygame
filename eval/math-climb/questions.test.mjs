// Independent checks: every "A＝B" chain in an explanation is re-evaluated, and the stated answer must follow from it.
import vm from 'node:vm'; import fs from 'node:fs';
const root = new URL('../../games/math-climb/game/', import.meta.url), ctx = vm.createContext({ console });
for (const f of ['core', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']) vm.runInContext(fs.readFileSync(new URL(`q/${f}.js`, root), 'utf8'), ctx, { filename: f });
const MC = vm.runInContext('MC', ctx), N = +(process.argv[2] || 400); const bad = new Map(); let total = 0, chains = 0; const proved = new Map();
const val = (s) => { s = s.replace(/\{(\d+) (\d+)\/(\d+)\}/g, '($1+$2/$3)').replace(/\{(\d+)\/(\d+)\}/g, '($1/$2)').replace(/＋/g, '+').replace(/－/g, '-').replace(/×/g, '*').replace(/÷/g, '/').trim(); return /^[\d.+\-*/() ]+$/.test(s) && /\d/.test(s) && !/\d \d/.test(s) ? Function(`return (${s})`)() : null; };
const eq = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a));
for (const t of MC.TYPES) for (let i = 0; i < N; i++) {
  total++; const fail = (m, q) => { if (!bad.has(t.id + m)) bad.set(t.id + m, `${t.id} ${t.name}: ${m} | ${q && q.q} | ${q && q.e} | ${q && JSON.stringify(q.in).slice(0, 160)}`); };
  let q; try { q = t.gen(MC.rng(i * 7919 + 13)); } catch (e) { fail('throw ' + e.message); continue; }
  const I = q.in, all = q.q + q.h + q.e + (q.s || '') + JSON.stringify(I);
  if (/undefined|NaN|null公|Infinity|\[object/.test(all)) fail('garbage', q);
  if (/\d\.\d{5,}/.test(q.q + q.e)) fail('float noise', q);
  if (/－-|＋-/.test(q.q + q.e)) fail('negative', q);
  let target = null;
  if (I.k === 'num') { if (!/^\d+(\.\d{1,4})?$/.test(I.ans)) fail('num form', q); target = +I.ans; if (!q.e.includes(I.ans)) fail('explain lacks answer', q); }
  if (I.k === 'frac') { const [n, m] = I.ans; if (!(n > 0 && m > 0 && Number.isInteger(n) && Number.isInteger(m))) fail('frac form', q); if (!I.mixed && n > m && !/假分數/.test(q.q)) fail('needs mixed', q); target = n / m; }
  if (I.k === 'fields') { if (I.parts.filter((x) => x === null).length !== I.ans.length || I.ans.some((x) => !/^\d+$/.test(x))) fail('fields', q); if (!I.ans.every((a) => q.e.includes(a))) fail('explain lacks answer', q); }
  if (I.k === 'choice') { if (new Set(I.opts).size !== I.opts.length) fail('dup options', q); if (!(I.ans in I.opts)) fail('bad index', q); }
  if (I.k === 'pick' && (!I.ans.length || I.opts.length !== 8 || new Set(I.opts).size !== 8)) fail('pick', q);
  if (I.k === 'order' && new Set(I.opts).size !== I.opts.length) fail('dup order', q);
  let got = false;
  for (const seg of q.e.split(/[，。；]|：(?=[\d({])/)) { const sides = seg.split('＝'); if (sides.length < 2) continue; const v = sides.map((s, k) => val(k ? s.replace(/[\u4e00-\u9fff].*$/, '') : s.replace(/^.*[\u4e00-\u9fff]\s*(?=[\d({])/, ''))); if (v.some((x) => x === null)) continue; chains++; if (!v.every((x) => eq(x, v[0]))) fail('FALSE equation', q); if (target !== null && v.some((x) => eq(x, target))) got = true; }
  if (target !== null && got) proved.set(t.id, (proved.get(t.id) || 0) + 1);
}
const by = {}; for (const t of MC.TYPES) (by[t.grade] ??= [0, 0, 0])[t.tier - 1]++;
console.log('types', MC.TYPES.length, 'unique', new Set(MC.TYPES.map((t) => t.id)).size, by, 'questions', total, 'equations checked', chains);
console.log('not proved by an equation (read by hand):', MC.TYPES.filter((t) => !proved.has(t.id)).map((t) => t.id).join(' '));
console.log(bad.size ? 'PROBLEMS\n' + [...bad.values()].join('\n') : 'ALL OK'); process.exitCode = bad.size ? 1 : 0;
