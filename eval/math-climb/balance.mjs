// How do different plans pay for different players? p = chance of solving an easy / medium / hard hold.
import vm from 'node:vm'; import fs from 'node:fs';
const ctx = vm.createContext({}); for (const f of ['q/core', 'q/g4', 'climb']) vm.runInContext(fs.readFileSync(new URL(`../../games/math-climb/game/${f}.js`, import.meta.url), 'utf8'), ctx);
const { MC, Climb } = vm.runInContext('({MC,Climb})', ctx);
const players = { strong: [.98, .93, .85], middle: [.95, .82, .62], shaky: [.88, .65, .4] };
const plans = { alwaysEasy: () => 0, alwaysMid: () => 1, alwaysHard: () => 2,
  hardThenEasy: (s) => (s.h - s.anchor >= 3 ? 0 : 2), midThenEasy: (s) => (s.h - s.anchor >= 4 ? 0 : 1), hardThenRest: (s) => (s.h - s.anchor >= 6 ? 'rest' : 2),
  readsCamp: (s) => { const gap = Climb.CAMPS.find((c) => c > s.h) - s.h; return gap <= 3 ? gap - 1 : s.h - s.anchor >= 5 ? 0 : 2; } };
for (const [n, p] of Object.entries(players)) { console.log(n); for (const [k, f] of Object.entries(plans)) { let h = 0, top = 0, M = 4000; for (let i = 0; i < M; i++) { const r = MC.rng(i + 1), s = Climb.start(4, MC.TYPES, r); while (s.phase === 'choose') { const a = f(s); if (a === 'rest') Climb.rest(s); else Climb.resolve(s, a, r.next() < p[a]); } h += s.h; top += s.phase === 'summit'; } console.log('  ' + k.padEnd(14), 'height', (h / M).toFixed(1), 'summit', ((100 * top) / M).toFixed(0) + '%'); } }
