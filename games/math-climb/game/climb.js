// Pure climbing rules: no DOM, so the same code runs in the page and in test/balance.mjs.
(function (G) {
  const TOP = 30, TURNS = 16, CAMPS = [10, 20, 30];
  const gradeAt = (s) => (s.grade === 7 ? Math.min(6, 1 + Math.floor(s.h / 5)) : s.grade);

  function deal(s) {
    const g = gradeAt(s), r = s.rng;
    s.holds = [1, 2, 3].map((tier) => {
      const pool = s.types.filter((t) => t.grade === g && t.tier === tier);
      const review = s.review && pool.find((t) => t.id === s.review);
      if (review) return { id: review.id, gain: tier, review: true };
      const fresh = pool.filter((t) => !s.used.includes(t.id));
      const unseen = fresh.filter((t) => !s.known.includes(t.id));
      return { id: r.pick(unseen.length ? unseen : fresh.length ? fresh : pool).id, gain: tier, review: false };
    });
  }
  function start(grade, types, rng, known = []) {
    const s = { grade, types, rng, known: known.slice(), used: [], review: null, h: 0, anchor: 0, turn: 0, hints: 2, right: 0, falls: 0, learned: [], phase: 'choose', holds: [] };
    deal(s); return s;
  }
  function advance(s) {
    s.turn++;
    if (s.h >= TOP) s.phase = 'summit'; else if (s.turn >= TURNS) s.phase = 'sunset'; else { s.phase = 'choose'; deal(s); }
  }
  // Resolve one hold. Returns what happened so the page can show it.
  function resolve(s, i, ok) {
    const hold = s.holds[i], from = s.h; let camp = 0;
    s.used.push(hold.id);
    if (ok) {
      s.h = Math.min(TOP, s.h + hold.gain); s.right++;
      if (!s.learned.includes(hold.id)) s.learned.push(hold.id);
      if (!s.known.includes(hold.id)) s.known.push(hold.id);
      if (hold.id === s.review) s.review = null;
      if (hold.gain === 1) s.anchor = s.h;                       // an easy hold is also a safe one
      for (const c of CAMPS) if (from < c && s.h >= c) { camp = c; s.anchor = Math.max(s.anchor, c); }
    } else { s.h = s.anchor; s.falls++; s.review = hold.id; }
    advance(s);
    return { ok, from, to: s.h, lost: ok ? 0 : from - s.h, camp };
  }
  const canRest = (s) => s.phase === 'choose' && (s.h > s.anchor || s.hints < 3);
  function rest(s) { const secured = s.h - s.anchor; s.anchor = s.h; s.hints = Math.min(3, s.hints + 1); advance(s); return { secured }; }
  const stars = (s) => CAMPS.filter((c) => s.h >= c).length;
  G.Climb = { TOP, TURNS, CAMPS, start, resolve, rest, canRest, stars, gradeAt };
})(globalThis);
