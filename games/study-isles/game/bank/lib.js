// Turns compact tables into question types with the same shape as the maths generators: {id, sub, isle, grade, tier, name, gen}.
(function (G) {
  const { C, O } = MC, BANK = [], count = {}; let sub = '';
  const add = (grade, isle, tier, name, gen, size) => { const k = sub + grade + isle; count[k] = (count[k] || 0) + 1; BANK.push({ id: k + count[k], sub, isle, grade, tier, name, gen, size }); };
  const rows = (t) => t.trim().split('\n').map((x) => x.trim()).filter(Boolean);
  // 題目|正解|錯|錯|錯#解說
  function M(grade, isle, tier, name, h, text) {
    const L = rows(text).map((l) => { const [a, e] = l.split('#'), [q, right, ...wrong] = a.split('|'); return { q: q.replace(/\\n/g, '\n'), right, wrong, e }; });
    add(grade, isle, tier, name, (r) => { const x = r.pick(L); return { q: x.q, in: C(r, x.right, x.wrong), h, e: x.e || `答案是「${x.right}」。` }; }, L.length); BANK.at(-1).raw = L;
  }
  // a=b pairs; wrong options are other b's. qa asks a→b, qb (optional) asks b→a.
  function P(grade, isle, tier, name, h, text, o) {
    const L = text.trim().split(/[,\n]+/).map((x) => x.trim().split('=')).filter((x) => x[1]);
    add(grade, isle, tier, name, (r) => {
      const [a, b] = r.pick(L), back = o.qb && r.chance(0.5), k = back ? 0 : 1, right = back ? a : b;
      const pool = [...new Set(L.map((x) => x[k]))].filter((x) => x !== right && !L.some((y) => y[1 - k] === (back ? b : a) && y[k] === x));
      const q = { q: (back ? o.qb : o.qa).replace('@', back ? b : a), in: C(r, right, r.some(pool, 3)), h, e: o.e.replace('@', a).replace('$', b) };
      if (o.pic && !back) q.s = `<span class="emo" role="img" aria-label="圖片">${a}</span>`; return q;
    }, L.length * (o.qb ? 2 : 1)); BANK.at(-1).pairs = L;
  }
  // Groups: which group is x in / which one is in this group / select every member.
  function K(grade, isle, tier, name, h, groups, o) {
    const N = Object.keys(groups), g = Object.fromEntries(N.map((n) => [n, groups[n].split(',')])), E = (n, x) => o.e.replace('@', x).replace('$', n);
    add(grade, isle, tier, name, (r) => {
      const n = r.pick(N), rest = N.filter((x) => x !== n).flatMap((x) => g[x]), kind = r.int(0, 2);
      if (kind === 0 && N.length > 2) { const x = r.pick(g[n]); return { q: o.one.replace('@', x), in: C(r, n, r.some(N.filter((y) => y !== n), 3)), h, e: E(n, x) }; }
      if (kind < 2) { const x = r.pick(g[n]); return { q: o.which.replace('$', n), in: C(r, x, r.some(rest, 3)), h, e: E(n, x) }; }
      const k = r.int(2, Math.min(3, g[n].length)), yes = r.some(g[n], k), all = r.shuffle([...yes, ...r.some(rest, 6 - k)]);
      return { q: o.all.replace('$', n) + `（有 ${k} 個）`, in: { k: 'pick', opts: all, ans: all.map((x, i) => (yes.includes(x) ? i : -1)).filter((i) => i >= 0) }, h, e: E(n, yes.join('、')) };
    }, N.reduce((a, n) => a + g[n].length, 0)); BANK.at(-1).groups = g;
  }
  // Chunks split by "/" in the right order; join is '' for Chinese, ' ' for English.
  function S(grade, isle, tier, name, h, q, text, o = {}) {
    const L = rows(text).map((l) => { const [a, zh] = l.split('#'); return { p: a.split('/'), zh }; }), join = o.join ?? '';
    add(grade, isle, tier, name, (r) => {
      const x = r.pick(L), right = x.p; let all = r.shuffle(right); while (all.every((c, i) => c === right[i])) all = r.shuffle(right);
      return { q: q + (x.zh ? `\n${x.zh}` : ''), in: O(all, right.map((c) => all.indexOf(c))), h, e: o.steps ? right.join(' → ') : right.join(join) };
    }, L.length); BANK.at(-1).seqs = L;
  }
  G.BANK = BANK; G.Bank = { M, P, K, S, subject: (s) => { sub = s; } };
})(globalThis);
