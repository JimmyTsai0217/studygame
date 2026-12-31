// Shared helpers for the question generators. Classic script so the game also opens from file://.
(function (G) {
  const TYPES = [];
  const T = (id, grade, tier, dom, name, gen) => TYPES.push({ id, grade, tier, dom, name, gen });

  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const r = {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (a) => a[Math.floor(next() * a.length)],
      chance: (p) => next() < p,
      shuffle: (src) => {
        const b = src.slice();
        for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
        return b;
      },
      some: (src, n) => r.shuffle(src).slice(0, n),
      name: () => r.pick(['小安', '小宇', '阿美', '小晴', '大明', '樂樂']),
    };
    return r;
  }

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const d = (n, p) => String(n / 10 ** p);            // integer n scaled down by 10^p
  const fr = (n, q) => `{${n}/${q}}`;                 // as written
  const mx = (n, q) => (n % q === 0 ? String(n / q) : n > q ? `{${Math.floor(n / q)} ${n % q}/${q}}` : fr(n, q));
  const rd = (n, q) => { const g = gcd(n, q); return mx(n / g, q / g); }; // reduced, mixed if > 1
  const big = (n) => String(n).replace(/\B(?=(\d{4})+(?!\d))/g, ' ');

  // Answer inputs
  const N = (ans, unit = '') => ({ k: 'num', ans: String(ans), unit });
  const FR = (n, q, o = {}) => ({ k: 'frac', ans: [n, q], ...o });   // o.mixed, o.simplest
  const FS = (parts, ans) => ({ k: 'fields', parts, ans: ans.map(String) }); // null in parts = a blank
  const C = (r, right, wrong, o = {}) => {
    const all = r.shuffle([right, ...wrong]);
    return { k: 'choice', opts: all, ans: all.indexOf(right), ...o };
  };
  const CF = (opts, ans, o = {}) => ({ k: 'choice', opts, ans, ...o }); // fixed order
  const P = (opts, ans) => ({ k: 'pick', opts: opts.map(String), ans });
  const O = (opts, ans) => ({ k: 'order', opts, ans });
  const CLOCK = (h, m) => ({ k: 'clock', ans: [h, m] });
  const COINS = (coins, ans) => ({ k: 'coins', coins, ans });
  const LINE = (min, max, step, labels, ans, dp = 0) => ({ k: 'line', min, max, step, labels, ans, dp });
  const SHADE = (rows, cols, ans, note) => ({ k: 'shade', rows, cols, ans, note });
  const MIRROR = (rows, half, given) => ({ k: 'mirror', rows, half, given });

  // Pictures
  const INK = '#17332f', SOFT = '#cfe3dc', RED = '#d8482e', GOLD = '#e9a320', BLUE = '#2f7fb5', GREEN = '#3f8f5f';
  const svg = (w, h, body, label = '題目圖') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" style="--w:${w}">${body}</svg>`;
  const tx = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" fill="${INK}" ${o}>${s}</text>`;
  const ln = (a, b, c, e, o = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" ${o}/>`;
  const pg = (pts, o = '') => `<polygon points="${pts.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' ')}" fill="${SOFT}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" ${o}/>`;
  const rc = (x, y, w, h, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${SOFT}" stroke="${INK}" stroke-width="2" ${o}/>`;
  const cc = (x, y, r, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SOFT}" stroke="${INK}" stroke-width="2.5" ${o}/>`;
  const polar = (x, y, r, deg) => [x + r * Math.cos((deg * Math.PI) / 180), y - r * Math.sin((deg * Math.PI) / 180)];
  const sector = (x, y, r, a, b, o = '') => {
    const [p, q] = [polar(x, y, r, a), polar(x, y, r, b)];
    return `<path d="M${x} ${y}L${p[0].toFixed(1)} ${p[1].toFixed(1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}Z" fill="${SOFT}" stroke="${INK}" stroke-width="2" ${o}/>`;
  };
  function clockFace(h, m, size = 150) {
    let b = cc(75, 75, 68, 'style="fill:#fff"');
    for (let i = 1; i <= 12; i++) { const [x, y] = polar(75, 75, 54, 90 - i * 30); b += tx(x.toFixed(1), (y + 5).toFixed(1), i); }
    for (let i = 0; i < 60; i++) { const p = polar(75, 75, 66, i * 6), q = polar(75, 75, i % 5 ? 63 : 60, i * 6); b += ln(p[0], p[1], q[0], q[1], 'style="stroke-width:1.2"'); }
    const H = polar(75, 75, 30, 90 - (h % 12) * 30 - m * 0.5), M = polar(75, 75, 46, 90 - m * 6);
    b += ln(75, 75, H[0], H[1], `style="stroke-width:6;stroke:${RED}"`) + ln(75, 75, M[0], M[1], 'style="stroke-width:3.5"') + cc(75, 75, 4);
    return `<svg viewBox="0 0 150 150" role="img" aria-label="時鐘" style="--w:${size}">${b}</svg>`;
  }
  function angle(deg, tool) {
    const cx = 130, cy = 125, p = polar(cx, cy, 112, deg);
    let b = '';
    if (tool) {
      b += `<path d="M${cx - 95} ${cy}A95 95 0 0 1 ${cx + 95} ${cy}Z" fill="#e8f3fa" stroke="${BLUE}" stroke-width="1.5"/>`;
      for (let a = 0; a <= 180; a += 5) { const u = polar(cx, cy, 95, a), v = polar(cx, cy, a % 10 ? 90 : 85, a); b += ln(u[0], u[1], v[0], v[1], `style="stroke:${BLUE};stroke-width:1"`); }
    }
    b += ln(cx, cy, cx + 112, cy) + ln(cx, cy, p[0], p[1]);
    const q = polar(cx, cy, 26, deg);
    b += `<path d="M${cx + 26} ${cy}A26 26 0 0 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
    if (tool) for (let a = 0; a <= 180; a += 30) { const u = polar(cx, cy, 70, a); b += tx(u[0].toFixed(1), (u[1] + (a % 180 ? 4 : -4)).toFixed(1), a, `style="font-size:12px;font-weight:700;fill:#1d5c87;stroke:#e8f3fa;stroke-width:4;paint-order:stroke"`); }
    return svg(260, 140, b, '角的圖');
  }
  function bars(labels, vals, step, max, unit) {
    const h = 130, y0 = 155, k = h / max; let b = tx(26, 14, unit, 'style="font-size:12px"');
    for (let v = 0; v <= max; v += step) { const y = y0 - v * k; b += ln(42, y, 300, y, 'style="stroke-width:.7;opacity:.5"') + tx(26, y + 4, v, 'style="font-size:12px"'); }
    vals.forEach((v, i) => { const x = 60 + i * (240 / vals.length); b += rc(x, y0 - v * k, 30, v * k, `style="fill:${[GREEN, GOLD, BLUE, RED][i % 4]}"`) + tx(x + 15, 174, labels[i], 'style="font-size:13px"'); });
    return svg(310, 182, b, '長條圖');
  }
  function lines(labels, vals, step, max, unit) {
    const h = 130, y0 = 155, k = h / max; let b = tx(26, 14, unit, 'style="font-size:12px"');
    for (let v = 0; v <= max; v += step) { const y = y0 - v * k; b += ln(42, y, 300, y, 'style="stroke-width:.7;opacity:.5"') + tx(26, y + 4, v, 'style="font-size:12px"'); }
    const pt = vals.map((v, i) => [62 + i * (225 / (vals.length - 1)), y0 - v * k]);
    b += `<polyline points="${pt.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3"/>`;
    pt.forEach((p, i) => { b += cc(p[0], p[1], 4, `style="fill:${RED}"`) + tx(p[0], 174, labels[i], 'style="font-size:12px"'); });
    return svg(310, 182, b, '折線圖');
  }
  function cubes(H) { // H[row][col] = height, back row first
    const s = 22, ox = 110, oy = 60, max = Math.max(...H.flat()); let b = '';
    const pt = (x, y, z) => [ox + (x - y) * s * 0.87, oy + (x + y) * s * 0.5 - z * s + (max - 1) * s];
    H.forEach((row, y) => row.forEach((n, x) => { for (let z = 0; z < n; z++) {
      b += pg([pt(x, y, z + 1), pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)], 'style="fill:#e4f1ec;stroke-width:1.5"')
        + pg([pt(x, y + 1, z), pt(x + 1, y + 1, z), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)], 'style="fill:#9cc7b6;stroke-width:1.5"')
        + pg([pt(x + 1, y, z), pt(x + 1, y + 1, z), pt(x + 1, y + 1, z + 1), pt(x + 1, y, z + 1)], 'style="fill:#6ea893;stroke-width:1.5"');
    } }));
    return svg(230, 60 + (max - 1) * s + (H.length + H[0].length) * 11 + 10, b, '積木堆');
  }
  function table(head, rows) {
    return `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((w) => `<tr>${w.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</table>`;
  }
  const column = (a, op, b) => `<div class="col" role="img" aria-label="直式 ${a} ${op} ${b}"><span>${a}</span><span><i>${op}</i>${b}</span></div>`;

  G.MC = { TYPES, T, rng, gcd, lcm, d, fr, mx, rd, big, N, FR, FS, C, CF, P, O, CLOCK, COINS, LINE, SHADE, MIRROR,
    INK, SOFT, RED, GOLD, BLUE, GREEN, svg, tx, ln, pg, rc, cc, polar, sector, clockFace, angle, bars, lines, cubes, table, column };
})(globalThis);
