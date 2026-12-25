// Checks every generated question in all five subjects: well-formed, one right answer, no repeats among options, enough of every tier per isle.
import vm from 'node:vm'; import fs from 'node:fs';
const root = new URL('../../games/study-isles/game/', import.meta.url), ctx = vm.createContext({ console });
for (const f of ['math/core', 'math/g1', 'math/g2', 'math/g3', 'math/g4', 'math/g5', 'math/g6', 'bank/lib', 'bank/zh', 'bank/en', 'bank/sci', 'bank/soc', 'bank/math']) vm.runInContext(fs.readFileSync(new URL(f + '.js', root), 'utf8'), ctx, { filename: f });
const [MC, BANK] = [vm.runInContext('MC', ctx), vm.runInContext('BANK', ctx)], bad = new Set(), cover = {}; let total = 0, items = 0;
for (const t of BANK) {
  const fail = (m) => bad.add(`${t.id} ${t.name}: ${m}`), k = `${t.grade}-${t.sub}-${t.isle}`; ((cover[k] ??= [0, 0, 0])[t.tier - 1]++); if (t.sub !== 'math') items += t.size;
  for (const x of t.raw || []) { if (x.wrong.length !== 3) fail('needs 3 wrong options: ' + x.q); if (new Set([x.right, ...x.wrong]).size !== 4) fail('repeated option: ' + x.q); if (!x.q || !x.right) fail('empty ' + x.q); }
  if (t.raw && new Set(t.raw.map((x) => x.q + x.right)).size !== t.raw.length) fail('repeated question');
  if (t.groups) { const all = Object.values(t.groups).flat(); if (new Set(all).size !== all.length) fail('item in two groups'); }
  if (t.pairs && new Set(t.pairs.map((x) => x[0])).size !== t.pairs.length) fail('repeated pair');
  for (const s of t.seqs || []) if (new Set(s.p).size !== s.p.length) fail('repeated chunk ' + s.p);
  for (let i = 0; i < 200; i++) {
    total++; let q; try { q = t.gen(MC.rng(i * 7919 + 13)); } catch (e) { fail('throws ' + e.message); break; }
    const I = q.in; if (/undefined|NaN|\[object/.test(JSON.stringify(q))) fail('garbage ' + q.q); if (!q.q || !q.e || !q.h) fail('missing text');
    if (I.opts && new Set(I.opts).size !== I.opts.length) fail('duplicate options ' + q.q + I.opts); if (I.k === 'choice' && !(I.ans in I.opts)) fail('no answer'); if (I.k === 'choice' && I.opts.length < 2) fail('too few options');
    if (I.k === 'order' && !I.ans.every((a, j) => typeof I.opts[a] === 'string')) fail('order');
  }
}
for (let g = 1; g <= 6; g++) for (const s of ['zh', 'math', 'en', 'sci', 'soc']) for (const a of 'ab') { const c = cover[`${g}-${s}-${a}`]; if (!c || c.some((n) => !n)) bad.add(`grade ${g} ${s} ${a}: tiers ${c}`); }
if (new Set(BANK.map((t) => t.id)).size !== BANK.length) bad.add('duplicate ids');
const by = {}; for (const t of BANK) by[t.sub] = (by[t.sub] || 0) + 1; console.log('types', BANK.length, by, 'written items (non-maths)', items, 'generated', total); console.log(bad.size ? [...bad].join('\n') : 'ALL OK'); process.exitCode = bad.size ? 1 : 0;
