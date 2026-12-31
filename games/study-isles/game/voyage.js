// Rules only: which isles are open, what a day of building gives, and the stars. No drawing here.
(function (G) {
  const SLOTS = 8, COLS = 4, ROWS = 3, START = 0, END = 11; // node = row * 4 + column; row 0 is nearest the harbour
  const SUBS = ['zh', 'math', 'en', 'sci', 'soc'];
  // Ten isles between harbour and lighthouse; neighbours never share a subject.
  const PLAN = [null, ['zh', 'a'], ['sci', 'a'], ['math', 'b'], ['math', 'a'], ['en', 'a'], ['soc', 'a'], ['zh', 'b'], ['sci', 'b'], ['soc', 'b'], ['en', 'b'], null];
  const near = (i) => { const c = i % COLS, r = Math.floor(i / COLS); return [c > 0 && i - 1, c < COLS - 1 && i + 1, r > 0 && i - COLS, r < ROWS - 1 && i + COLS].filter((x) => x !== false); };
  const fresh = (grade) => ({ grade, at: START, isles: PLAN.map((p) => (p ? { p: 0, d: 0, stars: 0 } : null)), end: 0, missed: [], known: [] });
  // Each grade turns the subject order, so the first choice differs from year to year.
  const info = (grade, i) => { const p = PLAN[i]; return p && { sub: SUBS[(SUBS.indexOf(p[0]) + grade - 1) % 5], isle: p[1] }; };
  const done = (v, i) => i === START || (i === END ? v.end > 0 : v.isles[i].stars > 0);
  const open = (v, i) => done(v, i) || near(i).some((n) => n !== END && done(v, n));
  const path = (v, to) => { // shortest walk over finished isles
    const from = { [v.at]: null }, q = [v.at]; while (q.length) { const x = q.shift(); if (x === to) { const o = []; for (let y = x; y !== null; y = from[y]) o.unshift(y); return o; } for (const n of near(x)) if (!(n in from) && (n === to || done(v, n))) { from[n] = x; q.push(n); } } return [to]; };
  // Difficulty changes which questions the three jobs draw from: [grade offset, tier] in order of preference, per job.
  const LEVELS = {
    normal: [[[0, 1]], [[0, 2]], [[0, 3]]],
    gifted: [[[0, 2]], [[0, 3]], [[1, 1], [0, 3]]],
    hard: [[[0, 3]], [[1, 2], [0, 3]], [[1, 3], [0, 3]]],
  };
  function deal(v, i, r, bank, last, level = 'normal') {
    const { sub, isle } = info(v.grade, i), mine = bank.filter((t) => t.sub === sub), pool = mine.filter((t) => t.isle === isle), out = [];
    LEVELS[level].forEach((want, k) => {
      const used = out.map((c) => c.id), free = (P) => P.filter((t) => !used.includes(t.id)); let L = [];
      for (const [dg, tier] of want) { L = free(pool.filter((t) => t.grade === v.grade + dg && t.tier === tier)); if (L.length) break; }
      // Grade 6 has no year above it, so its top job borrows the hardest questions from the subject's other isle.
      if (!L.length) L = free(mine.filter((t) => t.grade === v.grade && want.some((w) => w[0] === 0 && w[1] === t.tier))); for (const tier of [2, 1]) if (!L.length) L = free(pool.filter((t) => t.grade === v.grade && t.tier === tier));
      const again = L.filter((t) => v.missed.includes(t.id) && t.id !== last), next = L.filter((t) => t.id !== last && !v.known.includes(t.id)), rest = L.filter((t) => t.id !== last);
      const t = r.pick(again.length ? again : next.length ? next : rest.length ? rest : L); out.push({ id: t.id, gain: k + 1, review: v.missed.includes(t.id) });
    });
    return out;
  }
  const lampTier = (level, tier) => (level === 'hard' ? tier === 3 : level === 'gifted' ? tier === 2 : tier < 3);
  const starsFor = (days) => (days <= 5 ? 3 : days <= 8 ? 2 : 1);
  function answer(v, i, card, ok, hinted) {
    const s = v.isles[i], gain = ok ? Math.min(SLOTS - s.p, Math.max(1, card.gain - (hinted ? 1 : 0))) : 0; s.p += gain; s.d++; mark(v, card.id, ok);
    let stars = 0; if (s.p >= SLOTS) { stars = starsFor(s.d); s.stars = Math.max(s.stars, stars); s.last = s.d; s.p = 0; s.d = 0; }
    return { gain, stars };
  }
  const mark = (v, id, ok) => { v.missed = v.missed.filter((x) => x !== id); if (!ok) v.missed.push(id); else if (!v.known.includes(id)) v.known.push(id); };
  const lampStars = (tries) => (tries <= 5 ? 3 : tries <= 7 ? 2 : 1);
  const total = (v) => v.isles.reduce((a, s) => a + (s ? s.stars : 0), v.end), built = (v) => v.isles.filter((s) => s && s.stars).length;
  G.Voyage = { SLOTS, COLS, ROWS, START, END, SUBS, near, fresh, LEVELS, lampTier, info, done, open, path, deal, answer, mark, starsFor, lampStars, total, built };
})(globalThis);
