// Files the 140 maths types from math-climb onto the two maths isles: a = 數字島 (number, patterns), b = 圖形島 (shape, measure, data).
(function () {
  const isle = { '1-pattern': 'b' }, tier = { '5-percent': 3, '5-unknown': 3 }; // so every isle offers all three sizes of job
  for (const t of MC.TYPES) BANK.push({ ...t, sub: 'math', id: 'm' + t.id, isle: isle[t.id] || (t.dom === '數' || t.dom === '關係' ? 'a' : 'b'), tier: tier[t.id] || t.tier, size: 50 });
})();
