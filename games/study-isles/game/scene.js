// The archipelago: sea, twelve isles, bridges, a small traveller and a camera that frames whatever the panel leaves free.
(function (G) {
  const V = Voyage, M = Models, H = THREE, still = matchMedia('(prefers-reduced-motion: reduce)').matches, R = 5.1, SX = 15.6, SZ = 13.4;
  const jx = [0, 0.6, -0.5, 0.7, -0.6, 0.4, 0.7, -0.5, 0.4, -0.6, 0.6, 0], jz = [0.6, -0.9, 0.8, -0.6, 0.5, 0.9, -0.8, 0.7, -0.5, 0.8, -0.8, 0.4];
  const POS = jx.map((x, i) => ({ x: ((i % 4) - 1.5) * SX + x * 1.6, z: (1 - Math.floor(i / 4)) * SZ + jz[i] * 1.4 }));
  const canvas = document.getElementById('sea'); let gl = null, W = 1, HH = 1, free = { x: 0, y: 0, w: 1, h: 1 }, tall = false;
  try { gl = new H.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('nogl'); }
  if (!gl) { G.World = { ok: false, POS, load() {}, focus() {}, resize() {}, walk: (p, cb) => cb(), grow: (i, a, b, cb) => cb && cb(), lamps() {}, party() {}, mode() {}, screen: (i) => ({ x: innerWidth * (0.14 + (i % 4) * 0.24), y: innerHeight * (0.8 - Math.floor(i / 4) * 0.27) }), onframe() {} }; return; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = H.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new H.Scene(), cam = new H.PerspectiveCamera(28, 1, 1, 400), hemi = new H.HemisphereLight('#e6f3ff', '#ecd6a6', 1.7), sun = new H.DirectionalLight('#fff0cf', 2.55);
  sun.position.set(-26, 44, 26); sun.castShadow = true; { const q = Math.min(gl.capabilities.maxTextureSize, Math.min(innerWidth, innerHeight) > 600 ? 4096 : 2048); sun.shadow.mapSize.set(q, q); } sun.shadow.radius = 2.2; Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 34, bottom: -34, near: 5, far: 110 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(hemi, sun);

  const ISLETS = { wide: [[38.5, -19.5], [-41, -16]], tall: [[36.5, -18.5], [36.5, 20]] };
  const seaMat = new H.ShaderMaterial({
    uniforms: { t: { value: 0 }, dusk: { value: 0 }, tall: { value: 0 }, sz: { value: -29 }, isl: { value: POS.map((p) => new H.Vector2(p.x, p.z)) }, ilt: { value: ISLETS.wide.map(([x, z]) => new H.Vector2(x, z)) } },
    vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `precision highp float;uniform float t,dusk,tall,sz;uniform vec2 isl[12],ilt[2];varying vec2 p;
      float h(vec2 a){a=fract(a*vec2(.1031,.1030));a+=dot(a,a.yx+33.33);return fract((a.x+a.y)*a.x*97.);}
      float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float shore(float x){return 1.6*sin(x*.065+.6)+.8*sin(x*.17)+7.*smoothstep(26.,62.,abs(x));}
      void main(){float d=1e3,s=1e3;for(int i=0;i<12;i++){d=min(d,length(p-isl[i])-5.55);s=min(s,length(p-isl[i]-vec2(.75,-.75))-5.55);}
      for(int i=0;i<2;i++)d=min(d,length(p-ilt[i])-2.75);
      vec2 l=mix(p,vec2(p.y,-p.x),tall);d=min(d,(l.y-sz-shore(l.x))*.95);
      float a=n(p*.5+t*.22),b=n(p*1.5-t*.3),w=a*.65+b*.35,e=d+(w-.5)*.75;
      vec3 c=mix(vec3(.66,.94,.90),vec3(.27,.80,.90),smoothstep(0.,1.5,e));c=mix(c,vec3(.09,.62,.88),smoothstep(1.1,3.8,e));c=mix(c,vec3(.05,.48,.80),smoothstep(3.5,11.,d));
      c+=(n(p*.09+t*.02)-.5)*vec3(.03,.09,.09);
      float r=1.-abs(2.*n(p*vec2(.75,1.5)+vec2(t*.18,b*.8))-1.);c+=pow(r,7.)*vec3(.09,.12,.11);
      float q=1.-abs(2.*n(p*vec2(1.9,3.4)-vec2(t*.25,a))-1.);c+=pow(q,9.)*vec3(.07,.09,.08);
      c*=1.-.22*(1.-smoothstep(-.1,.5,s));
      float f=1.-smoothstep(.1,.34,e),g=1.-smoothstep(.0,.13,abs(e-.85-.16*sin(t*.9+a*4.))),k=1.-smoothstep(.0,.1,abs(e-1.75-.22*sin(t*.7+a*5.)));
      c=mix(c,vec3(1.),clamp(max(f*.95,max(g*.62*smoothstep(.25,.55,b),k*.38*smoothstep(.4,.65,a))),0.,1.));
      float z=n(p*vec2(1.6,4.2)+vec2(t*.4,t*.15))*n(p*vec2(2.6,6.)-vec2(t*.3,0.));c+=smoothstep(.58,.76,z)*vec3(.34,.27,.24);
      c=mix(c,c*vec3(.42,.45,.7),dusk);gl_FragColor=vec4(c,1.);}`,
  });
  const sea = new H.Mesh(new H.PlaneGeometry(500, 400), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.05; scene.add(sea);
  const world = new H.Group(), extras = new H.Group(); scene.add(world, extras);
  const shoreA = M.coast(260); extras.add(shoreA); const boats = [0, 1, 0, 1, 0].map((k, i) => { const b = M.boat(k); b.scale.setScalar(1.25); b.userData = { a: i * 1.3, r: (i % 3) * 0.6, s: (i % 2 ? 1 : -1) * 0.025 }; extras.add(b); return b; }), gulls = Array.from({ length: 11 }, (_, i) => { const g = M.gull(); g.scale.setScalar(1.15); g.userData.i = i; extras.add(g); return g; });
  const islets = ISLETS.wide.map((_, i) => { const m = M.islet(i); scene.add(m); return m; });
  // Things that float in the open water between four isles
  const floats = [[-1, 1, 'buoy'], [0, 1, 'sail'], [1, 1, 'buoy'], [-1, 0, 'sail'], [0, 0, 'buoy'], [1, 0, 'boat']].map(([c, r, kind], i) => { const m = kind === 'buoy' ? M.buoy(['#dc3a2f', '#f0a51e', '#dc3a2f'][i % 3]) : M.boat(kind === 'sail' ? 1 : 0); m.scale.setScalar(kind === 'buoy' ? 0.85 : 0.8); m.userData = { x: c * SX + (i % 2 ? 0.5 : -0.4), z: (r - 0.5) * SZ + 0.2, a: 0.5 + i * 1.1 }; scene.add(m); return m; });
  const hero = M.hero(); hero.scale.setScalar(1.25); scene.add(hero);
  const ring = new H.Mesh(new H.TorusGeometry(0.62, 0.07, 6, 28), new H.MeshBasicMaterial({ color: '#fff' })); ring.rotation.x = Math.PI / 2; scene.add(ring);

  let isles = [], bridges = {}, anims = [], beam = null, sparks = [], lampOn = [], frame = () => {}, dusk = 0, duskTo = 0;
  const ease = (x) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }, smooth = (x) => x * x * (3 - 2 * x);
  const animate = (ms, step, end) => { if (still) { step(1); end && end(); return; } anims.push({ t0: performance.now(), ms, step, end }); };
  const dispose = (o) => o.traverse((x) => { if (x.geometry && !x.geometry.type.startsWith('Box')) x.geometry.dispose(); for (const m of [].concat(x.material || [])) if (m !== M.MAT && m.map) { m.map.dispose(); m.dispose(); } });
  const dirty = () => { gl.shadowMap.needsUpdate = true; };

  function load(v) {
    anims = []; dispose(world); world.clear(); isles = []; bridges = {}; sparks = []; lampOn = []; duskTo = 0; ring.visible = hero.visible = !v.show;
    POS.forEach((p, i) => {
      const g = new H.Group(); g.position.set(p.x, 0, p.z); g.add(M.ground(i, R)); const turn = new H.Group(); turn.rotation.y = tall ? -Math.PI / 2 : 0; g.add(turn); const it = { g, turn, list: [], ghost: null };
      if (i === V.START) turn.add(M.harbour()); else if (i === V.END) { turn.add(M.lighthouse()); it.lamps = V.SUBS.map((s, k) => { const m = new H.Mesh(new H.SphereGeometry(0.24, 12, 10), new H.MeshBasicMaterial({ color: '#7d879b' })); const a = Math.PI * (0.18 + k * 0.16); m.position.set(Math.cos(a) * 1.75, 0.65, Math.sin(a) * 1.75); turn.add(m); return m; }); }
      else { const f = V.info(v.grade, i), have = v.show || v.isles[i].stars ? V.SLOTS : v.isles[i].p; it.list = M.pieces(f.sub, f.isle, i); it.list.forEach((x, k) => { x.visible = k < have; turn.add(x); }); it.ghost = M.ghost(f.sub, f.isle); it.ghost.visible = have < V.SLOTS; turn.add(it.ghost); }
      isles.push(it); world.add(g);
    });
    for (let a = 0; a < 12; a++) for (const b of V.near(a)) if (b > a) bridges[a + '_' + b] = bridge(a, b, v.show || V.done(v, a) || V.done(v, b));
    beam = new H.Group(); for (const s of [0, Math.PI]) { const m = new H.Mesh(new H.ConeGeometry(2.6, 24, 18, 1, true), new H.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.2, blending: H.AdditiveBlending, depthWrite: false, side: H.DoubleSide })); m.rotation.z = Math.PI / 2; m.position.x = 12; const h = new H.Group(); h.rotation.y = s; h.add(m); beam.add(h); } beam.position.set(POS[11].x, 5.2, POS[11].z); beam.visible = !!v.show && false; world.add(beam); if (v.end) beam.visible = true;
    if (v.end) isles[11].lamps.forEach((m) => m.material.color.set('#ffd84a')); place(v.at); dirty();
  }
  function bridge(a, b, up) {
    const A = POS[a], B = POS[b], dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), g = new H.Group(), n = Math.round((L - 2 * R + 1.1) / 0.4), s0 = (L - (n - 1) * 0.4) / 2; g.position.set(A.x, 0, A.z); g.rotation.y = -Math.atan2(dz, dx); g.userData.parts = [];
    for (let i = 0; i < n; i++) { const m = M.plank(i).mesh(); m.position.set(s0 + i * 0.4, 0.06 + Math.sin((i / (n - 1)) * Math.PI) * 0.35, 0); m.visible = up; g.add(m); g.userData.parts.push(m); } const k = new M.Kit(); for (let i = 0; i < n; i += 3) { const y = Math.sin((i / (n - 1)) * Math.PI) * 0.35; k.box('#fff', s0 + i * 0.4, -0.85 + y, 0.66, 0.14, 1.3, 0.14).box('#fff', s0 + i * 0.4, -0.85 + y, -0.66, 0.14, 1.3, 0.14); } const gh = k.mesh(false); gh.material = new H.MeshLambertMaterial({ color: '#dfeef5', transparent: true, opacity: 0.6 }); gh.visible = !up; g.add(gh); g.userData.ghost = gh; g.userData.up = up; world.add(g); return g;
  }
  function raise(i, v) { // bridges leaving a finished isle
    for (const n of V.near(i)) { const g = bridges[Math.min(i, n) + '_' + Math.max(i, n)]; if (g.userData.up) continue; g.userData.up = true; g.userData.ghost.visible = false; const P = i < n ? g.userData.parts : g.userData.parts.slice().reverse(); animate(1100, (x) => P.forEach((m, k) => { const u = Math.max(0, Math.min(1, x * 1.8 - (k / P.length) * 0.8)); m.visible = u > 0; m.scale.setScalar(Math.max(0.01, still ? 1 : ease(u))); }), () => P.forEach((m) => { m.visible = true; m.scale.setScalar(1); })); }
  }
  function grow(i, from, to, cb) {
    const it = isles[i]; if (to >= V.SLOTS) it.ghost.visible = false;
    for (let k = from; k < to; k++) { const m = it.list[k], s = m.scale.x; m.visible = true; m.scale.setScalar(0.01); setTimeout(() => animate(620, (x) => { m.scale.set(s * Math.max(0.01, smooth(Math.min(1, x * 1.6))), s * Math.max(0.01, ease(x)), s * Math.max(0.01, smooth(Math.min(1, x * 1.6)))); dirty(); }, () => { m.scale.setScalar(s); dirty(); }), still ? 0 : (k - from) * 260); }
    setTimeout(() => { if (to >= V.SLOTS) { raise(i); burst(POS[i], 40, 5); } cb && cb(); }, still ? 0 : (to - from) * 260 + 380);
  }
  const spot = (i) => (tall ? { x: POS[i].x - 3.1, z: POS[i].z - 0.5 } : { x: POS[i].x - 0.5, z: POS[i].z + 3.1 });
  function place(i) { const s = spot(i); hero.position.set(s.x, 0.02, s.z); hero.rotation.y = tall ? -Math.PI / 2 : 0; }
  function walk(nodes, cb) {
    const P = nodes.map(spot), seg = []; for (let i = 0; i < nodes.length - 1; i++) { const a = POS[nodes[i]], b = POS[nodes[i + 1]], L = Math.hypot(b.x - a.x, b.z - a.z), u = (R - 0.6) / L; seg.push({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u }, { x: b.x - (b.x - a.x) * u, z: b.z - (b.z - a.z) * u, br: 1 }, i === nodes.length - 2 ? P[i + 1] : null); }
    const pts = [P[0], ...seg.filter(Boolean)]; let len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); const T = len.at(-1); if (pts.length < 2) return cb();
    animate(Math.min(2600, 500 + T * 55), (x) => { const d = smooth(x) * T; let i = 1; while (i < len.length - 1 && len[i] < d) i++; const u = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = pts[i - 1], b = pts[i]; hero.position.set(a.x + (b.x - a.x) * u, (b.br ? 0.18 + Math.sin(u * Math.PI) * 0.35 : 0.02) + Math.abs(Math.sin(d * 3.2)) * 0.16, a.z + (b.z - a.z) * u); hero.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); }, () => { place(nodes.at(-1)); cb(); });
  }
  function burst(p, n, y) {
    const g = new H.BufferGeometry(), a = new Float32Array(n * 3), c = new Float32Array(n * 3), v = [], K = ['#ffd84a', '#ff6a5c', '#5ec8ff', '#8fe07a', '#ff9fd0'].map((x) => new H.Color(x)); for (let i = 0; i < n; i++) { const t = Math.random() * 6.28, q = Math.random() * 2 - 0.6, s = 4 + Math.random() * 5; v.push([Math.cos(t) * s, q * s + 3, Math.sin(t) * s]); a.set([p.x, y, p.z], i * 3); const k = K[i % 5]; c.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('position', new H.BufferAttribute(a, 3)); g.setAttribute('color', new H.BufferAttribute(c, 3)); const m = new H.Points(g, new H.PointsMaterial({ size: 0.5, vertexColors: true, transparent: true })); m.frustumCulled = false; world.add(m);
    if (still) { world.remove(m); return; } animate(1700, (x) => { const t = x * 1.7; for (let i = 0; i < n; i++) a.set([p.x + v[i][0] * t, y + v[i][1] * t - 4.5 * t * t, p.z + v[i][2] * t], i * 3); g.attributes.position.needsUpdate = true; m.material.opacity = 1 - x * x; }, () => { world.remove(m); g.dispose(); m.material.dispose(); });
  }
  const lamps = (n) => isles[11].lamps.forEach((m, k) => m.material.color.set(k < n ? '#ffd84a' : '#7d879b'));
  function party() { duskTo = 1; beam.visible = true; lamps(5); if (!still) for (let i = 0; i < 9; i++) setTimeout(() => duskTo && burst({ x: POS[11].x + (Math.random() - 0.5) * 16, z: POS[11].z + (Math.random() - 0.5) * 10 }, 70, 9 + Math.random() * 3), i * 420); }

  // Camera: frame a set of world points inside the free rectangle.
  const cur = { x: 0, z: 0, d: 90, pitch: 0.8, ox: 0, oy: 0 }, goal = { ...cur }; let look = 'map', first = true;
  const pts = (l) => (l === 'map' ? POS.flatMap((p) => [[-R, 0], [R, 0], [0, -R], [0, R]].map(([a, b]) => new H.Vector3(p.x + a, 0, p.z + b))).concat([new H.Vector3(POS[11].x, 6, POS[11].z)]) : [[-R, 0, 0], [R, 0, 0], [0, 0, R], [0, 0, -R], [0, l === 11 ? 6.4 : 4.2, 0]].map(([a, b, c]) => new H.Vector3(POS[l].x + a, b, POS[l].z + c)));
  function set(c) { const az = tall ? -Math.PI / 2 : 0; cam.position.set(c.x + Math.sin(az) * Math.cos(c.pitch) * c.d, Math.sin(c.pitch) * c.d, c.z + Math.cos(az) * Math.cos(c.pitch) * c.d); cam.lookAt(c.x, 0.8, c.z); cam.setViewOffset(W, HH, c.ox, c.oy, W, HH); cam.updateMatrixWorld(); }
  function focus(l = look) {
    look = l; goal.pitch = l === 'map' ? (tall ? 1.06 : 0.64) : 0.57; goal.ox = W / 2 - (free.x + free.w / 2); goal.oy = HH / 2 - (free.y + free.h / 2); if (l !== 'map') { goal.x = POS[l].x; goal.z = POS[l].z; } else { goal.x = 0; goal.z = 0; }
    const P = pts(l), keep = { ...cur }; // solve distance and centre on a scratch camera
    for (let pass = 0; pass < 5; pass++) { let lo = 12, hi = 220; const v = new H.Vector3(); const box = (d) => { set({ ...goal, d }); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const p of P) { v.copy(p).project(cam); const X = (v.x * 0.5 + 0.5) * W, Y = (0.5 - v.y * 0.5) * HH; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); e = Math.max(e, Y); } return [a, b, c, e]; };
      for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2, [a, b, c, e] = box(d); if (b - a <= free.w && e - c <= free.h) hi = d; else lo = d; } goal.d = hi; const [a, b, c, e] = box(hi); goal.ox += (a + b) / 2 - (free.x + free.w / 2); goal.oy += (c + e) / 2 - (free.y + free.h / 2); }
    Object.assign(cur, keep); if (first || still) { Object.assign(cur, goal); first = false; } set(cur);
  }
  function resize(rect) {
    W = innerWidth; HH = innerHeight; const was = tall; tall = W < HH * 0.95; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, HH, false); cam.aspect = W / HH; cam.updateProjectionMatrix(); free = rect || { x: 0, y: 0, w: W, h: HH };
    extras.rotation.y = tall ? -Math.PI / 2 : 0; shoreA.position.z = tall ? -44 : -29; seaMat.uniforms.tall.value = tall ? 1 : 0; seaMat.uniforms.sz.value = shoreA.position.z; ISLETS[tall ? 'tall' : 'wide'].forEach(([x, z], i) => { islets[i].position.set(x, 0, z); seaMat.uniforms.ilt.value[i].set(x, z); }); if (was !== tall) { isles.forEach((it) => (it.turn.rotation.y = tall ? -Math.PI / 2 : 0)); first = true; dirty(); }
    focus(); return was !== tall;
  }
  const tmp = new H.Vector3(); const screen = (i, y = 0) => { tmp.set(POS[i].x, y, POS[i].z).project(cam); return { x: (tmp.x * 0.5 + 0.5) * W, y: (0.5 - tmp.y * 0.5) * HH }; };
  const bg = [new H.Color('#bfe6f7'), new H.Color('#2b3568')]; scene.background = bg[0].clone(); let last = performance.now();
  function route(a, r) { // a rounded rectangle [half width, front, back, corner] that clears the isles, the islets and the shore
    const [A, F, B, q] = tall ? [28, 32, 34.5, 2.6] : [36, 24, 23.5, 3.5], c = Math.cos(a), n = Math.sin(a), p = n > 0 ? 4 : q, k = (Math.abs(c / (A + r)) ** p + Math.abs(n / ((n > 0 ? F : B) + r)) ** p) ** (-1 / p); return [c * k, n * k];
  }
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = still ? 0 : now / 1000, k = 1 - Math.exp(-dt * 4.2); for (const q in goal) cur[q] += (goal[q] - cur[q]) * k; set(cur);
    if (anims.length) { const L = anims; anims = []; for (const a of L) { const x = Math.min(1, (now - a.t0) / a.ms); a.step(Math.max(0, x)); if (x < 1) anims.push(a); else a.end && a.end(); } }
    dusk += (duskTo - dusk) * k * 0.5; seaMat.uniforms.t.value = t; seaMat.uniforms.dusk.value = dusk; hemi.intensity = 1.75 - dusk * 0.6; sun.intensity = 2.5 - dusk * 1.6; scene.background.copy(bg[0]).lerp(bg[1], dusk);
    boats.forEach((b, i) => { const u = b.userData, a = u.a + t * u.s, p = route(a, u.r), q = route(a + Math.sign(u.s) * 0.02, u.r); b.position.set(p[0], -0.95 + Math.sin(t * 1.5 + i) * 0.08, p[1]); b.rotation.set(Math.sin(t + i) * 0.05, Math.atan2(p[1] - q[1], q[0] - p[0]), 0); });
    floats.forEach((m, i) => { const u = m.userData; m.position.set(u.x, -1.0 + Math.sin(t * 1.3 + i * 2) * 0.07, u.z); m.rotation.set(Math.sin(t * 1.1 + i) * 0.06, u.a + Math.sin(t * 0.3 + i) * 0.15, Math.cos(t * 0.9 + i) * 0.05); });
    gulls.forEach((g, i) => { const a = i * 0.9 + t * 0.12; g.position.set(Math.cos(a) * (14 + i * 3.2), 7 + (i % 3) * 1.1, Math.sin(a) * (9 + i * 2.2) - 3); g.rotation.y = -a; g.flap(t + i); });
    ring.position.set(hero.position.x, 0.08, hero.position.z); ring.scale.setScalar(1 + Math.sin(t * 3) * 0.12); if (beam) beam.rotation.y = t * 0.6; gl.render(scene, cam); frame();
  }
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); requestAnimationFrame(tick);
  function hit(x, y) { let best = -1, bd = 1e9; for (let i = 0; i < 12; i++) { const p = screen(i, 0.5), q = Math.hypot((p.x - x), (p.y - y) * 1.3); if (q < bd) { bd = q; best = i; } } const a = screen(best), b0 = tmp.set(POS[best].x + (tall ? 0 : R), 0, POS[best].z + (tall ? R : 0)).project(cam), rad = Math.abs((b0.x * 0.5 + 0.5) * W - a.x); return bd < rad * 1.05 ? best : -1; }
  G.World = { ok: true, POS, load, focus, resize, walk, grow, lamps, party, screen, hit, place, onframe: (f) => (frame = f), info: () => ({ tall, calls: gl.info.render.calls, tris: gl.info.render.triangles }) };
})(globalThis);
