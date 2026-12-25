(function () {
  const { T, N, C, CF, CLOCK, COINS, svg, tx, ln, rc, cc, pg, polar, INK, RED, GOLD, BLUE, GREEN, column } = MC;
  const dots = (n, color, y0 = 14) => Array.from({ length: n }, (_, i) => cc(16 + (i % 10) * 26, y0 + Math.floor(i / 10) * 26, 10, `style="fill:${color}"`)).join('');

  T('1-tens', 1, 1, '數', '幾個十和幾個一', (r) => {
    const t = r.int(2, 8), o = r.int(1, 9); let b = '';
    for (let i = 0; i < t; i++) b += rc(8 + i * 18, 8, 12, 90, `style="fill:${GOLD}"`) + Array.from({ length: 9 }, (_, j) => ln(8 + i * 18, 17 + j * 9, 20 + i * 18, 17 + j * 9, 'style="stroke-width:1"')).join('');
    for (let i = 0; i < o; i++) b += rc(170 + (i % 3) * 18, 80 - Math.floor(i / 3) * 18, 12, 12, `style="fill:${BLUE}"`);
    return { q: '一條橘色積木是 10，一個藍色積木是 1。合起來是多少？', s: svg(230, 106, b), in: N(t * 10 + o), h: '先數有幾條 10，再數有幾個 1。', e: `${t} 個十是 ${t * 10}，${o} 個一是 ${o}。${t * 10}＋${o}＝${t * 10 + o}` };
  });
  T('1-compare', 1, 1, '數', '100 以內比大小', (r) => {
    const a = r.int(11, 99); let b = r.chance(0.5) ? (a % 10) * 10 + Math.floor(a / 10) : r.int(11, 99); if (b < 10) b += 10;
    const s = a > b ? '＞' : a < b ? '＜' : '＝';
    return { q: `${a} □ ${b}，□ 裡要填什麼？`, in: CF(['＞', '＜', '＝'], '＞＜＝'.indexOf(s)), h: '先比十位，十位一樣再比個位。', e: `${a} ${s} ${b}` };
  });
  T('1-next', 1, 1, '數', '數的順序', (r) => {
    const st = r.pick([1, 2, 5, 10]), up = r.chance(0.6), a = up ? r.int(1, 45) : r.int(55, 95), k = r.int(1, 3), v = [0, 1, 2, 3, 4].map((i) => a + (up ? 1 : -1) * i * st);
    return { q: `照規律數數看：${v.map((x, i) => (i === k ? '□' : x)).join('、')}。□ 是多少？`, in: N(v[k]), h: '看看隔壁兩個數差多少。', e: `每次${up ? '多' : '少'} ${st}，所以 ${v[k - 1]}${up ? '＋' : '－'}${st}＝${v[k]}` };
  });
  T('1-addsub', 1, 1, '數', '20 以內加減', (r) => {
    if (r.chance(0.5)) { const a = r.int(3, 9), b = r.int(3, 9); return { q: `${a}＋${b}＝？`, s: svg(280, 56, dots(a, RED) + dots(b, BLUE, 42)), in: N(a + b), h: '先湊成 10，再加剩下的。', e: `${a}＋${b}＝${a + b}` }; }
    const b = r.int(3, 9), a = r.int(11, Math.min(18, b + 9)); return { q: `${a}－${b}＝？`, s: svg(280, 56, dots(a, GOLD)), in: N(a - b), h: '從 10 裡面減，再加上剩下的個位。', e: `${a}－${b}＝${a - b}` };
  });
  T('1-story', 1, 2, '數', '合起來、拿走應用題', (r) => {
    const n = r.name(); if (r.chance(0.5)) { const a = r.int(4, 9), b = r.int(3, 9); return { q: `${n}有 ${a} 張貼紙，姐姐又給他 ${b} 張。現在有幾張？`, in: N(a + b, '張'), h: '又給，會變多，用加的。', e: `${a}＋${b}＝${a + b}` }; }
    const a = r.int(11, 18), b = r.int(2, 9); return { q: `樹上有 ${a} 隻鳥，飛走了 ${b} 隻。還剩幾隻？`, in: N(a - b, '隻'), h: '飛走，會變少，用減的。', e: `${a}－${b}＝${a - b}` };
  });
  T('1-diff', 1, 3, '數', '比多比少', (r) => {
    const a = r.int(9, 18), b = r.int(3, 8), k = r.int(0, 2), n = r.name();
    if (k === 0) return { q: `${n}有 ${a} 顆彈珠，弟弟有 ${b} 顆。${n}比弟弟多幾顆？`, in: N(a - b, '顆'), h: '一個對一個，看多出來幾顆。', e: `${a}－${b}＝${a - b}` };
    if (k === 1) return { q: `紅花有 ${a} 朵，黃花比紅花少 ${b} 朵。黃花有幾朵？`, in: N(a - b, '朵'), h: '黃花比較少，從紅花減掉。', e: `${a}－${b}＝${a - b}` };
    return { q: `紅花有 ${b} 朵，紅花比黃花少 ${k + 3} 朵。黃花有幾朵？`, in: N(b + k + 3, '朵'), h: '紅花比較少，所以黃花比較多。', e: `${b}＋${k + 3}＝${b + k + 3}` };
  });
  T('1-two', 1, 2, '數', '兩位數加減', (r) => {
    const add = r.chance(0.5); if (add) { const a = r.int(2, 6) * 10 + r.int(1, 5), b = r.int(1, 3) * 10 + r.int(0, 4); return { q: '算算看：', s: column(a, '＋', b), in: N(a + b), h: '個位和個位加，十位和十位加。', e: `${a}＋${b}＝${a + b}` }; }
    const b = r.int(1, 4) * 10 + r.int(0, 4), a = b + r.int(1, 4) * 10 + r.int(1, 5); return { q: '算算看：', s: column(a, '－', b), in: N(a - b), h: '個位減個位，十位減十位。', e: `${a}－${b}＝${a - b}` };
  });
  T('1-order', 1, 2, '數', '第幾個', (r) => {
    const n = r.int(6, 9), p = r.int(2, n - 1), left = r.chance(0.5);
    const b = Array.from({ length: n }, (_, i) => cc(22 + i * 32, 24, 12, `style="fill:${i === p - 1 ? RED : '#fff'}"`)).join('');
    return { q: `從${left ? '左' : '右'}邊數過來，紅色球是第幾個？`, s: svg(n * 32 + 12, 48, b), in: N(left ? p : n - p + 1), h: `從最${left ? '左' : '右'}邊的球開始數 1。`, e: `從${left ? '左' : '右'}邊數，紅色球是第 ${left ? p : n - p + 1} 個。` };
  });
  T('1-coins', 1, 2, '數', '認識錢幣、付錢', (r) => {
    const v = r.int(1, 8) * 10 + r.int(1, 9);
    return { q: `買一個 ${v} 元的玩具，要剛好付 ${v} 元。點錢幣來付錢。`, in: COINS([50, 10, 5, 1], v), h: '先用大的錢幣，再用小的補滿。', e: `${v} 元是 ${Math.floor(v / 10)} 個十元和 ${v % 10} 個一元，也可以用 50 元、5 元來換。` };
  });
  T('1-clock', 1, 2, '量', '整點和半點', (r) => {
    const h = r.int(1, 12), m = r.pick([0, 30]);
    return { q: `把時鐘撥到 ${h} 點${m ? '半' : ''}。`, in: CLOCK(h, m), h: m ? '半點時，長針指 6，短針在兩個數字中間。' : '整點時，長針指 12。', e: `${h} 點${m ? '半：長針指 6，短針走過 ' + h + ' 一半。' : '：長針指 12，短針指 ' + h + '。'}` };
  });
  T('1-length', 1, 1, '量', '長度比較', (r) => {
    const v = r.some([4, 5, 6, 7, 8, 9], 3), long = r.chance(0.5), t = long ? Math.max(...v) : Math.min(...v), nm = ['紅色', '黃色', '藍色'];
    const b = v.map((x, i) => rc(10 + i * 12, 10 + i * 34, x * 24, 16, `style="fill:${[RED, GOLD, BLUE][i]}"`) + Array.from({ length: x - 1 }, (_, j) => ln(34 + i * 12 + j * 24, 10 + i * 34, 34 + i * 12 + j * 24, 26 + i * 34, 'style="stroke-width:1"')).join('')).join('');
    return { q: `哪一條最${long ? '長' : '短'}？（每一格一樣長）`, s: svg(270, 104, b), in: CF(nm, v.indexOf(t)), h: '起點沒有對齊，要數格子。', e: `${nm.map((x, i) => x + ' ' + v[i] + ' 格').join('、')}，最${long ? '長' : '短'}的是${nm[v.indexOf(t)]}。` };
  });
  T('1-shape', 1, 1, '形', '認識圖形', (r) => {
    const a = r.int(0, 80), w = (body, l) => svg(90, 80, body, l), rot = (o) => `transform="rotate(${o} 45 40)"`;
    const S = { 三角形: w(pg([[45, 10], [78, 66], [16, 58]], rot(a)), '圖形'), 正方形: w(pg([[22, 17], [68, 17], [68, 63], [22, 63]], rot(a / 2)), '圖形'), 長方形: w(pg([[10, 25], [80, 25], [80, 57], [10, 57]], rot(a / 5)), '圖形'), 圓形: w(cc(45, 40, 28), '圖形') };
    const k = r.pick(Object.keys(S));
    return { q: `哪一個是${k}？`, in: C(r, S[k], Object.keys(S).filter((x) => x !== k).map((x) => S[x])), h: '數數看有幾個邊，再看邊是不是一樣長。', e: { 三角形: '三角形有 3 個直直的邊。', 正方形: '正方形有 4 個一樣長的邊，轉個方向還是正方形。', 長方形: '長方形有 4 個邊，兩個長、兩個短。', 圓形: '圓形沒有直直的邊，也沒有角。' }[k] };
  });
  T('1-pattern', 1, 3, '關係', '圖形規律', (r) => {
    const U = r.pick([[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]]), nm = r.some(['▲', '●', '■', '★'], 3), L = 7 + r.int(0, 2), seq = Array.from({ length: L }, (_, i) => nm[U[i % U.length]]), a = nm[U[L % U.length]];
    return { q: `接下來是什麼？\n${seq.join(' ')} □`, in: CF(nm, nm.indexOf(a)), h: '找出一直重複的那一組。', e: `「${U.map((x) => nm[x]).join('')}」一直重複，下一個是 ${a}。` };
  });
  T('1-count', 1, 2, '資料', '分類和統計', (r) => {
    const n = r.some([2, 3, 4, 5, 6, 7], 3), cs = [RED, GOLD, BLUE], nm = ['紅球', '黃球', '藍球'];
    const all = r.shuffle(n.flatMap((c, i) => Array(c).fill(i))), b = all.map((c, i) => cc(18 + (i % 9) * 30, 18 + Math.floor(i / 9) * 30, 11, `style="fill:${cs[c]}"`)).join('');
    const o = r.shuffle([0, 1, 2]), [i, j] = n[o[0]] > n[o[1]] ? o : [o[1], o[0]];
    return { q: `${nm[i]}比${nm[j]}多幾個？`, s: svg(276, 98, b), in: N(n[i] - n[j], '個'), h: '一種一種數，數過的做記號。', e: `${nm[i]} ${n[i]} 個，${nm[j]} ${n[j]} 個。${n[i]}－${n[j]}＝${n[i] - n[j]}` };
  });
  T('1-blank', 1, 3, '關係', '加減填空', (r) => {
    const a = r.int(3, 9), b = r.int(3, 9), s = a + b;
    return r.pick([{ q: `${a}＋□＝${s}，□ 是多少？`, in: N(b), h: `從 ${a} 往上數到 ${s}。`, e: `${s}－${a}＝${b}` }, { q: `${s}－□＝${a}，□ 是多少？`, in: N(b), h: `${s} 拿走多少會剩 ${a}？`, e: `${s}－${a}＝${b}` }, { q: `□－${a}＝${b}，□ 是多少？`, in: N(s), h: '把拿走的加回來。', e: `${b}＋${a}＝${s}` }]);
  });
  T('1-queue', 1, 3, '數', '排隊問題', (r) => {
    const f = r.int(3, 8), b = r.int(3, 8), n = r.name();
    if (r.chance(0.5)) return { q: `${n}排隊買票，前面有 ${f} 人，後面有 ${b} 人。這一排一共有幾人？`, in: N(f + b + 1, '人'), h: `別忘了${n}自己！`, e: `前面、後面，再加自己：${f}＋${b}＋1＝${f + b + 1}` };
    return { q: `一共有 ${f + b} 人排隊，${n}從前面數來是第 ${f} 個。${n}後面有幾人？`, in: N(b, '人'), h: `第 ${f} 個，表示到${n}為止有 ${f} 人。`, e: `${f + b}－${f}＝${b}` };
  });
})();
