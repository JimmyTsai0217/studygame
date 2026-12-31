// The mountain: 31 footholds from trailhead to summit. The sky is the turn clock.
(function (G) {
  const { TOP, TURNS, CAMPS } = Climb, W = 600, H = 700;
  const P = Array.from({ length: TOP + 1 }, (_, i) => { const y = 640 - i * 18.2, w = (y - 60) * 0.42; return [305 + w * 0.72 * Math.sin(i * 0.72 + 3.6), y]; });
  const SKY = [['#8ecbe8', '#e6f4f3'], ['#79bfe6', '#d9eff6'], ['#7db4dc', '#f6e3b8'], ['#5c78ad', '#f4a765'], ['#2c3567', '#c4567a']];
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const el = document.getElementById('scene'); let cam = 0;
  const flag = (x, y, on, c) => `<g transform="translate(${x} ${y})"><path d="M0 0V-34" stroke="#17332f" stroke-width="3"/><path d="M0 -34L24 -26L0 -18Z" fill="${on ? '#f0b429' : '#fff'}" stroke="#17332f" stroke-width="2"/><text x="${c === TOP ? 30 : -8}" y="-20" text-anchor="${c === TOP ? 'start' : 'end'}" font-size="15" font-weight="800" fill="#17332f" stroke="#fff" stroke-width="4" paint-order="stroke">${c === TOP ? '山頂' : c + ' 格營地'}</text></g>`;
  const CLIMBER = '<g class="climber" id="climber"><ellipse cx="0" cy="2" rx="13" ry="4" fill="#17332f" opacity=".3"/><path d="M-5 0L-3 -14M6 0L4 -14" stroke="#17332f" stroke-width="5" stroke-linecap="round"/><rect x="-14" y="-33" width="9" height="19" rx="4" fill="#2f7fb5" stroke="#17332f" stroke-width="2"/><rect x="-7" y="-34" width="15" height="22" rx="6" fill="#ee5a24" stroke="#17332f" stroke-width="2"/><path d="M6 -28L15 -40" stroke="#ee5a24" stroke-width="6" stroke-linecap="round"/><circle cx="1" cy="-41" r="8" fill="#f4c9a0" stroke="#17332f" stroke-width="2"/><path d="M-8 -42A9 9 0 0 1 10 -42Z" fill="#f0b429" stroke="#17332f" stroke-width="2"/></g>';
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x2="0" y2="1"><stop id="s0"/><stop id="s1" offset="1"/></linearGradient></defs>
  <rect id="sky" x="-1000" y="-300" width="2600" height="1300" fill="url(#g)"/><circle id="sun" r="30" fill="#ffd45e"/>
  <path d="M-1000 700V430L-700 330L-420 450L-160 300L40 430L170 330L330 460L480 310L640 420L860 290L1100 430L1600 330V700Z" fill="#7fb0b5" opacity=".75"/>
  <path d="M-1000 720V560L-600 470L-250 570L0 480L200 590L420 500L600 560L900 460L1200 560L1600 480V720Z" fill="#4c8a86" opacity=".85"/>
  <path d="M-70 720L60 560L110 500L160 400L205 330L235 230L275 150L305 62L342 140L372 235L415 320L450 410L500 510L550 570L690 720Z" fill="#2c7a63" stroke="#17332f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M305 62L342 140L372 235L415 320L450 410L500 510L550 570L690 720H380L345 560L375 430L325 320L335 210Z" fill="#1f5f4e"/>
  <path d="M305 62L342 140L322 132L308 152L292 134L275 150Z" fill="#f6faf8" stroke="#17332f" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-1000 1000V690Q-500 640 0 672T600 668T1600 690V1000Z" fill="#17463b"/>
  <polyline points="${P.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#bfe0d2" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" opacity=".8"/>
  <g id="steps">${P.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="#d9efe6" stroke="#17332f" stroke-width="1.5"/>`).join('')}</g><g id="flags"></g><polyline id="rope" fill="none" stroke="#ffd45e" stroke-width="4" stroke-linejoin="round"/><g id="marks"></g><g id="pin"></g>${CLIMBER}</svg>`;
  const $ = (s) => el.querySelector(s), svg = $('svg');
  let last = { h: 0, anchor: 0, turn: 0, holds: [] };
  function draw(s, o = {}) {
    last = s; const t = Math.min(1, s.turn / TURNS) * (SKY.length - 1), i = Math.min(SKY.length - 2, Math.floor(t)), f = t - i;
    $('#s0').setAttribute('stop-color', mix(SKY[i][0], SKY[i + 1][0], f)); $('#s1').setAttribute('stop-color', mix(SKY[i][1], SKY[i + 1][1], f));
    const u = s.turn / TURNS; $('#sun').setAttribute('cx', 70 + 450 * u); $('#sun').setAttribute('cy', 250 - 170 * Math.sin(Math.PI * (0.25 + 0.75 * u)) + 160 * u * u);
    $('#flags').innerHTML = CAMPS.map((c) => flag(P[c][0], P[c][1], s.h >= c || s.anchor >= c, c)).join('');
    $('#rope').setAttribute('points', P.slice(s.anchor, s.h + 1).map((p) => `${p[0].toFixed(1)},${(p[1] - 8).toFixed(1)}`).join(' '));
    $('#pin').innerHTML = s.anchor ? `<g transform="translate(${P[s.anchor][0]} ${P[s.anchor][1]})"><circle r="9" fill="#ffd45e" stroke="#17332f" stroke-width="3"/><circle r="3" fill="#17332f"/></g>` : '';
    $('#marks').innerHTML = o.marks ? [1, 2, 3].filter((g) => s.h + g <= TOP).map((g) => { const p = P[s.h + g]; return `<g transform="translate(${p[0]} ${p[1]})"><circle r="13" fill="${['#2f7a4f', '#96640a', '#b23a2a'][g - 1]}" stroke="#fff" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">＋${g}</text></g>`; }).join('') : '';
    const c = $('#climber'); c.classList.toggle('fall', !!o.fall); c.style.transform = `translate(${P[s.h][0]}px,${P[s.h][1]}px)`;
    frame();
  }
  // Wide, short windows (phones) follow the climber; tall ones show the whole mountain.
  function frame() {
    const a = el.clientWidth / Math.max(1, el.clientHeight);
    if (a < 1.05) return svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const h = Math.max(170, Math.min(H, 620 / a)); cam = Math.max(0, Math.min(H - h, P[last.h][1] - h * 0.68)); svg.setAttribute('viewBox', `0 ${cam} ${W} ${h}`);
  }
  new ResizeObserver(frame).observe(el);
  G.Scene = { draw };
})(globalThis);
