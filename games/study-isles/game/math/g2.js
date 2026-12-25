(function () {
  const { T, N, FS, C, CF, O, CLOCK, svg, tx, ln, rc, cc, pg, polar, sector, INK, RED, GOLD, BLUE, SOFT, column } = MC;
  T('2-place', 2, 1, '數', '1000 以內的位值', (r) => {
    const a = r.int(1, 9), b = r.int(0, 9), c = r.int(0, 9), n = a * 100 + b * 10 + c;
    if (r.chance(0.5)) return { q: `${n} 是幾個百、幾個十、幾個一？`, in: FS([null, '個百', null, '個十', null, '個一'], [a, b, c]), h: '從左到右是百位、十位、個位。', e: `${n}＝${a * 100}＋${b * 10}＋${c}，是 ${a} 個百、${b} 個十、${c} 個一。` };
    return { q: `${a} 個百、${b} 個十和 ${c} 個一，合起來是多少？`, in: N(n), h: '沒有的位要寫 0。', e: `${a * 100}＋${b * 10}＋${c}＝${n}` };
  });
  T('2-order', 2, 1, '數', '三位數排大小', (r) => {
    const p = r.some([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), f = (a, b, c) => p[a] * 100 + p[b] * 10 + p[c], v = r.shuffle([f(0, 1, 2), f(0, 2, 1), f(1, 0, 2), f(2, 1, 0)]), s = v.slice().sort((x, y) => x - y);
    return { q: '從小到大，照順序點一點。', in: O(v.map(String), s.map((x) => v.indexOf(x))), h: '先比百位，再比十位，最後比個位。', e: `${s.join(' ＜ ')}` };
  });
  T('2-add', 2, 1, '數', '加法直式（進位）', (r) => { const a = r.int(15, 480), b = r.int(15, 480); return { q: '算算看：', s: column(a, '＋', b), in: N(a + b), h: '從個位開始加，滿 10 就進 1。', e: `${a}＋${b}＝${a + b}` }; });
  T('2-sub', 2, 2, '數', '減法直式（退位）', (r) => { const b = r.int(18, 480), a = b + r.int(17, 480); return { q: '算算看：', s: column(a, '－', b), in: N(a - b), h: '不夠減，就跟左邊借 1 當 10。', e: `${a}－${b}＝${a - b}` }; });
  T('2-times', 2, 1, '數', '九九乘法', (r) => { const a = r.int(2, 9), b = r.int(2, 9); return { q: `${a}×${b}＝？`, in: N(a * b), h: `${a} 的 ${b} 倍，就是 ${b} 個 ${a} 加起來。`, e: `${a}×${b}＝${a * b}` }; });
  T('2-timesq', 2, 2, '數', '乘法應用題', (r) => {
    const a = r.int(3, 9), b = r.int(3, 9), [x, y, u] = r.pick([['一盒雞蛋糕有', '盒', '個'], ['一條手鍊有', '條手鍊', '顆珠子'], ['一張桌子坐', '張桌子', '人']]);
    return { q: `${x} ${a} ${u}，${b} ${y}一共${u === '人' ? '坐' : '有'}幾${u}？`, in: N(a * b, u), h: `${b} 個 ${a} 是多少？`, e: `${a}×${b}＝${a * b}` };
  });
  T('2-share', 2, 2, '數', '平分和分裝', (r) => {
    const a = r.int(2, 9), b = r.int(2, 6);
    if (r.chance(0.5)) return { q: `${a * b} 顆糖平分給 ${b} 個人，每人分到幾顆？`, in: N(a, '顆'), h: `${b} 乘以多少是 ${a * b}？`, e: `${b}×${a}＝${a * b}，每人 ${a} 顆。` };
    return { q: `${a * b} 顆糖，每 ${b} 顆裝一袋，可以裝幾袋？`, in: N(a, '袋'), h: `一次拿走 ${b} 顆，可以拿幾次？`, e: `${b}×${a}＝${a * b}，可以裝 ${a} 袋。` };
  });
  T('2-two', 2, 3, '數', '兩步驟加減', (r) => { const a = r.int(40, 90), b = r.int(12, 35), c = r.int(11, 48); return { q: `公車上有 ${a} 人，到站後 ${b} 人下車、${c} 人上車。現在有幾人？`, in: N(a - b + c, '人'), h: '下車用減的，上車用加的。', e: `${a}－${b}＋${c}＝${a - b + c}` }; });
  T('2-timesadd', 2, 3, '數', '先乘再加減', (r) => {
    const a = r.int(3, 9), b = r.int(3, 8), c = r.int(3, 9); if (r.chance(0.5)) return { q: `一包餅乾有 ${a} 片，買了 ${b} 包，另外還有 ${c} 片。一共有幾片？`, in: N(a * b + c, '片'), h: `先算 ${b} 包有幾片。`, e: `${a}×${b}＝${a * b}，${a * b}＋${c}＝${a * b + c}` };
    const m = a * b + c > 50 ? 100 : 50; return { q: `一枝筆 ${a} 元，買 ${b} 枝，付 ${m} 元，要找回多少元？`, in: N(m - a * b, '元'), h: `先算 ${b} 枝筆多少元。`, e: `${a}×${b}＝${a * b}，${m}－${a * b}＝${m - a * b}` };
  });
  T('2-frac', 2, 2, '數', '認識幾分之一', (r) => {
    const n = r.pick([3, 4, 6, 8]), eq = (k, f) => Array.from({ length: k }, (_, i) => rc(8 + (i * 104) / k, 12, 104 / k, 46, `style="fill:${i < f ? RED : '#fff'}"`)).join(''), pie = Array.from({ length: n }, (_, i) => sector(60, 36, 32, (i * 360) / n, ((i + 1) * 360) / n, `style="fill:${i ? '#fff' : RED}"`)).join('');
    const uneven = rc(8, 12, 104 / n / 2, 46, `style="fill:${RED}"`) + Array.from({ length: n - 1 }, (_, i) => rc(8 + 52 / n + (i * (104 - 52 / n)) / (n - 1), 12, (104 - 52 / n) / (n - 1), 46, 'style="fill:#fff"')).join('');
    const w = (b) => svg(120, 70, b, '塗色圖形');
    return { q: `哪一個圖的紅色部分是全部的 {1/${n}}？`, in: C(r, w(r.chance(0.5) ? pie : eq(n, 1)), [w(eq(n, 2)), w(eq(n + 1, 1)), w(uneven)]), h: `要「平分」成 ${n} 份，紅色占 1 份。`, e: `平分成 ${n} 份，其中的 1 份就是 {1/${n}}。沒有平分就不算。` };
  });
  T('2-clock', 2, 2, '量', '幾時幾分', (r) => { const h = r.int(1, 12), m = r.int(1, 11) * 5; return { q: `把時鐘撥到 ${h} 時 ${m} 分。`, in: CLOCK(h, m), h: `長針走一大格是 5 分，指到 ${m / 5} 就是 ${m} 分。`, e: `長針指 ${m / 5}，短針走過 ${h}，就是 ${h} 時 ${m} 分。` }; });
  T('2-ruler', 2, 2, '量', '用尺量長度', (r) => {
    const a = r.int(1, 4), n = r.int(3, 9), s = 26; let b = rc(6, 40, 13 * s + 8, 34, 'style="fill:#fff3d0"');
    for (let i = 0; i <= 13; i++) b += ln(10 + i * s, 40, 10 + i * s, 52, 'style="stroke-width:1.5"') + tx(10 + i * s, 68, i, 'style="font-size:12px"');
    b += rc(10 + a * s, 16, n * s, 14, `style="fill:${RED}"`);
    return { q: '紅色緞帶長幾公分？（尺上一大格是 1 公分）', s: svg(360, 80, b), in: N(n, '公分'), h: '起點不是 0，要用終點減起點。', e: `從 ${a} 到 ${a + n}：${a + n}－${a}＝${n}` };
  });
  T('2-meter', 2, 2, '量', '公尺和公分', (r) => {
    const m = r.int(1, 8), c = r.int(5, 95); if (r.chance(0.5)) return { q: `${m} 公尺 ${c} 公分是幾公分？`, in: N(m * 100 + c, '公分'), h: '1 公尺＝100 公分。', e: `${m * 100}＋${c}＝${m * 100 + c}` };
    return { q: `${m * 100 + c} 公分是幾公尺幾公分？`, in: FS([null, '公尺', null, '公分'], [m, c]), h: '100 公分換成 1 公尺。', e: `${m * 100 + c}＝${m * 100}＋${c}，是 ${m} 公尺 ${c} 公分。` };
  });
  T('2-calendar', 2, 3, '量', '年、月、日、星期', (r) => {
    const k = r.int(0, 2), w = '日一二三四五六'; if (k === 0) { const a = r.int(2, 6), b = r.int(1, 6); return { q: `${a} 個星期又 ${b} 天，一共是幾天？`, in: N(a * 7 + b, '天'), h: '1 個星期有 7 天。', e: `7×${a}＝${a * 7}，${a * 7}＋${b}＝${a * 7 + b}` }; }
    if (k === 1) { const i = r.int(0, 6), n = r.int(8, 13); return { q: `今天是星期${w[i]}，再過 ${n} 天是星期幾？`, in: CF([...w].map((x) => '星期' + x), (i + n) % 7), h: '每過 7 天，又回到同一個星期幾。', e: `${n}－7＝${n - 7}，從星期${w[i]}再往後數 ${n - 7} 天，是星期${w[(i + n) % 7]}。` }; }
    const M = r.int(1, 12), dd = M === 2 ? '28 或 29 天' : [4, 6, 9, 11].includes(M) ? '30 天' : '31 天', o = ['28 或 29 天', '30 天', '31 天']; return { q: `${M} 月有幾天？`, in: CF(o, o.indexOf(dd)), h: '用拳頭數：凸起是大月，凹下是小月。', e: `${M} 月有 ${dd}。` };
  });
  T('2-money', 2, 2, '數', '買東西和找錢', (r) => { const a = r.int(12, 48), b = r.int(12, 48); return { q: `一個飯糰 ${a} 元，一瓶豆漿 ${b} 元，付 100 元，要找回多少元？`, in: N(100 - a - b, '元'), h: '先算一共要付多少。', e: `${a}＋${b}＝${a + b}，100－${a + b}＝${100 - a - b}` }; });
  T('2-inverse', 2, 3, '關係', '加減互逆', (r) => { const a = r.int(15, 60), b = r.int(15, 39), n = r.name(); return r.chance(0.5) ? { q: `${n}用掉 ${b} 元，還剩 ${a} 元。原來有多少元？`, in: N(a + b, '元'), h: '把用掉的加回去。', e: `${a}＋${b}＝${a + b}` } : { q: `□＋${b}＝${a + b}，□ 是多少？`, in: N(a), h: '用減法倒著算回去。', e: `${a + b}－${b}＝${a}` }; });
  T('2-sides', 2, 1, '形', '數邊和頂點', (r) => {
    const n = r.int(3, 8), pts = Array.from({ length: n }, (_, i) => polar(70, 62, 44 + (i % 2) * 10, 90 + (i * 360) / n)), side = r.chance(0.5);
    return { q: `這個圖形有幾個${side ? '邊' : '頂點'}？`, s: svg(140, 126, pg(pts)), in: N(n, '個'), h: '從一個地方開始數，做個記號，繞一圈。', e: `這是${'三四五六七八'[n - 3]}邊形，有 ${n} 個邊，也有 ${n} 個頂點。` };
  });
})();
