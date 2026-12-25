// Builds the course. Each stage is laid out in local coordinates measured from the
// centre of its checkpoint pad: f = forward, r = right, u = up (top surface height).
function buildLevel(scene) {
  const { M } = Art, T = THREE;
  const solids = [], hazards = [], coins = [], checkpoints = [], anim = [];
  const FWD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  let cx = 0, cy = 0, cz = 0, h = 0, stage = 0, route = [];

  const at = (f, r, u) => { const [a, b] = FWD[h]; return [cx + a * f - b * r, cy + u, cz + b * f + a * r]; };
  const yaw = () => -h * Math.PI / 2;
  const put = (o, f, r, u, turn = 0) => { o.position.set(...at(f, r, u)); o.rotation.y = yaw() + turn; scene.add(o); return o; };

  function solid(mesh, f, r, u, w, d, hh, o = {}) {
    const [x, y, z] = at(f, r, u), even = h % 2 === 0;
    const s = { mesh, x, y: y - hh / 2, z, hx: (even ? w : d) / 2, hy: hh / 2, hz: (even ? d : w) / 2, r: 0, on: true, stage, dx: 0, dy: 0, dz: 0, ...o };
    mesh.position.set(s.x, s.y, s.z);
    scene.add(mesh); solids.push(s);
    if (!o.off) route.push(s);
    return s;
  }
  function block(f, r, u, w, d, top = M.teal, o = {}) {
    const hh = o.h || 1.2, even = h % 2 === 0;
    return solid(Art.tiledBox(even ? w : d, hh, even ? d : w, top, o.side), f, r, u, w, d, hh, o);
  }
  function disc(f, r, u, rad, top = M.teal, o = {}) {
    const hh = o.h || 1;
    return solid(Art.tiledCyl(rad, hh, top, o.side), f, r, u, rad * 2, rad * 2, hh, { ...o, r: rad });
  }
  function carpet(f, r, u, move, o = {}) { // move(t) -> [forward, right] offset
    const g = new T.Group(), m = Art.box(4, .16, 5, M.carpet); m.rotation.y = yaw(); g.add(m);
    for (let i = 0; i < 9; i++) for (const z of [-2.65, 2.65]) m.add(Art.box(.12, .08, .35, M.brass, -1.8 + i * .45, 0, z));
    const s = solid(g, f, r, u, 4, 5, .3, o), base = [s.x, s.z], fw = FWD[h];
    s.move = t => { const [a, b] = move(t); s.x = base[0] + fw[0] * a - fw[1] * b; s.z = base[1] + fw[1] * a + fw[0] * b; m.rotation.z = Math.sin(t * 3) * .025; };
    s.moving = true;
    return s;
  }
  function awning(f, r, u, power, mat = M.awning) {
    const m = Art.box(4.4, .35, 4.4, mat), g = new T.Group(); m.rotation.y = yaw(); g.add(m);
    for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) g.add(Art.cyl(.1, .1, 4, M.wood, x, -2, z, 6));
    const s = solid(g, f, r, u, 4.4, 4.4, .35, { bounce: power });
    s.squash = 0; anim.push((t, dt) => { s.squash = Math.max(0, s.squash - dt * 3); m.position.y = -Math.sin(s.squash * 9) * s.squash * .5; });
    return s;
  }
  function coals(f, r, u, w, d) {
    const even = h % 2 === 0, m = Art.box(even ? w : d, .16, even ? d : w, M.coal);
    const [x, y, z] = at(f, r, u); m.position.set(x, y + .05, z); m.castShadow = false; scene.add(m);
    const hx = (even ? w : d) / 2, hz = (even ? d : w) / 2;
    hazards.push({ kind: 'coal', x, z, hx, hz, stage, hit: p => p.y < y + .2 && p.y > y - 1 && Math.abs(p.x - x) < hx + .12 && Math.abs(p.z - z) < hz + .12 });
  }
  function scimitar(f, r, u, len, speed, arms = 2) {
    const [x, y, z] = at(f, r, u), g = new T.Group(); g.position.set(x, y + .65, z); scene.add(g);
    for (let i = 0; i < arms; i++) {
      const a = new T.Group(); a.rotation.y = i * Math.PI * 2 / arms; g.add(a);
      const s = new T.Shape(); s.moveTo(1.4, -.16); s.quadraticCurveTo(len * .6, -.55, len, .5); s.quadraticCurveTo(len * .65, .12, 1.4, .16);
      const blade = Art.mesh(new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }), M.steel); blade.rotation.x = Math.PI / 2; a.add(blade);
      a.add(Art.box(.9, .22, .24, M.dark, .8, 0, 0), Art.box(.16, .3, .9, M.brass, 1.35, 0, 0));
    }
    disc(f, r, u + 1.5, .55, M.brass, { off: true, h: 1.5, side: M.brass });
    const hz = { kind: 'blade', x, z, stage, speed, angle: 0 };
    hz.hit = p => {
      if (p.y > y + .95 || p.y + 2 < y + .4) return false;
      const dx = p.x - x, dz = p.z - z;
      for (let i = 0; i < arms; i++) {
        const a = hz.angle + i * Math.PI * 2 / arms, c = Math.cos(a), s = -Math.sin(a), along = dx * c + dz * s;
        if (along > .6 && along < len + .1 && Math.abs(-dx * s + dz * c) < .5) return true;
      }
      return false;
    };
    anim.push(t => { g.rotation.y = hz.angle = t * speed; });
    hazards.push(hz);
  }
  function censer(f, r, u, phase, speed = 1.9) { // swinging incense burner
    const L = 8.4, g = new T.Group(), [x, y, z] = at(f, r, u + 9.6), rt = [-FWD[h][1], FWD[h][0]];
    const arm = new T.Group(); g.add(arm); g.position.set(x, y, z); g.rotation.y = yaw(); scene.add(g);
    arm.add(Art.cyl(.06, .06, L - 1, M.brass, 0, -(L - 1) / 2, 0, 6), Art.mesh(new T.SphereGeometry(1, 18, 12), M.brass, 0, -L, 0), Art.cyl(.3, .75, .7, M.brass, 0, -L + 1, 0, 8));
    const band = Art.mesh(new T.TorusGeometry(1, .13, 8, 20), M.coal, 0, -L, 0); band.rotation.x = Math.PI / 2; arm.add(band);
    g.add(Art.box(9.4, .3, .3, M.wood, 0, 0, 0), Art.cyl(.2, .25, 13, M.wood, -4.6, -6.4, 0, 8), Art.cyl(.2, .25, 13, M.wood, 4.6, -6.4, 0, 8));
    const hz = { kind: 'ball', stage, x, z, off: 0 };
    let bx = x, by = y, bz = z;
    anim.push(t => {
      const a = Math.sin(t * speed + phase) * .75; arm.rotation.z = a; hz.off = Math.sin(a) * L;
      bx = x + rt[0] * hz.off; bz = z + rt[1] * hz.off; by = y - Math.cos(a) * L;
    });
    hz.hit = p => { const dy = Math.max(p.y + .3, Math.min(by, p.y + 1.8)) - by; return (p.x - bx) ** 2 + (p.z - bz) ** 2 + dy * dy < 1.2 ** 2; };
    hazards.push(hz);
  }
  const puffMat = new T.MeshBasicMaterial({ color: '#fff7ea', transparent: true, opacity: .55, depthWrite: false });
  function steam(f, r, u, rad, phase) {
    const [x, y, z] = at(f, r, u), puffs = [];
    for (let i = 0; i < 12; i++) { const p = Art.mesh(new T.SphereGeometry(1, 8, 6), puffMat, x, y, z, false); scene.add(p); puffs.push(p); }
    const vent = Art.cyl(rad * .5, rad * .5, .06, M.dark, x, y + .03, z); scene.add(vent);
    const hz = { kind: 'steam', x, z, stage, level: 0, c: 0 };
    anim.push(t => {
      const c = hz.c = (t + phase) % 3.2; // 0-1.1 blowing, 2.5-3.2 warning wisps
      hz.level = c < 1.1 ? 1 : c > 2.5 ? .22 : 0;
      puffs.forEach((p, i) => {
        p.visible = hz.level > 0; const k = (t * 1.6 + i / 12) % 1, a = i * 2.4;
        p.position.set(x + Math.cos(a) * rad * .5 * hz.level, y + .3 + k * 5 * hz.level, z + Math.sin(a) * rad * .5 * hz.level);
        p.scale.setScalar((.35 + k * .9) * (hz.level === 1 ? 1 : .4));
      });
    });
    hz.hit = p => hz.level === 1 && p.y < y + 4.6 && p.y > y - .5 && Math.hypot(p.x - x, p.z - z) < rad * .85;
    hazards.push(hz);
  }
  function crumble(f, r, u, size, mat = M.rose, o = {}) {
    const s = block(f, r, u, size, size, mat, { h: .5, ...o }); s.crumble = 0; s.home = s.y;
    anim.push((t, dt) => {
      if (!s.crumble) return;
      s.crumble += dt;
      const c = s.crumble;
      if (c < .55) s.mesh.position.set(s.x + Math.sin(c * 70) * .06, s.y, s.z);
      else if (c < 2.8) { s.on = false; s.mesh.position.y = s.home - (c - .55) ** 2 * 22; s.mesh.visible = c < 1.8; }
      else { s.on = true; s.crumble = 0; s.mesh.visible = true; s.mesh.position.set(s.x, s.home, s.z); }
    });
    return s;
  }
  const coinGeo = new T.CylinderGeometry(.48, .48, .12, 20); coinGeo.rotateX(Math.PI / 2);
  function coin(f, r, u) {
    const [x, y, z] = at(f, r, u + 1.2), m = Art.mesh(coinGeo, M.brass, x, y, z); scene.add(m);
    m.add(Art.box(.3, .3, .16, M.glow)); m.children[0].rotation.z = Math.PI / 4;
    coins.push({ x, y, z, mesh: m, stage, got: false, id: coins.length });
  }
  const lamp = (f, r, u, s = 1.3) => { const l = put(Art.lantern(s), f, r, u); return l; };
  const post = (f, r, u, hh = 3) => { put(Art.cyl(.12, .16, hh, M.wood, 0, 0, 0, 8), f, r, u + hh / 2); lamp(f, r, u + hh + .4, 1.1); };

  // ---------- the ten stages: each returns [end f, end u] ----------
  const STAGES = [
    ['The Oasis', 'الواحة', 0, () => {
      const u = [0, .8, 1.6, 1.6, 2.4, 3.2], r = [0, 1.5, -1, -2.5, 0, 0];
      u.forEach((v, i) => disc(9 + i * 7, r[i], v, 2.1, i % 2 ? M.blue : M.teal));
      disc(27, 6, 3, 1.5, M.gold, { off: true }); coin(27, 6, 3);
      coin(16, 1.5, .8); coin(37, 0, 2.4);
      for (const [f, q] of [[10, -9], [20, 11], [33, -10], [42, 9]]) { disc(f, q, -1, 2.6, M.leaf, { off: true, h: 2 }); put(Art.palm(6 + f % 3), f, q, -1); }
      return [46, 3.2];
    }],
    ['The Souq', 'السوق', 0, () => {
      block(10, 0, 0, 6, 5, M.rose, { h: 3 }); awning(17, 0, 0, 28);
      block(25, 0, 6, 6, 6, M.teal, { h: 9 });
      block(32, 0, 6.5, 2.2, 2.2, M.wood, { h: 2.2, side: M.wood }); block(37, 2, 7.5, 2.2, 2.2, M.wood, { h: 2.2, side: M.wood });
      awning(43, 1, 6.5, 28, M.awning2); block(51, 0, 12.5, 6, 6, M.blue, { h: 15 });
      coin(17, 0, 4.5); coin(37, 2, 7.5); coin(43, 1, 11);
      for (const [f, q, m] of [[12, -8, M.awning], [12, 8, M.awning2], [27, -9, M.awning2], [40, 10, M.awning]]) {
        put(Art.box(5, .3, 4, m), f, q, 3); put(Art.box(4.4, 1.4, 3, M.wood), f, q, 0);
        for (let i = 0; i < 4; i++) put(Art.mesh(new T.ConeGeometry(.5, .8, 10), [M.red, M.brass, M.dome, M.mudDark][i]), f, q - 1.5 + i, 1.1); // spice heaps
      }
      lamp(25, -2.6, 6.7); lamp(51, 2.6, 13.2);
      return [54, 12.5];
    }],
    ['Carpet Ride', 'بساط الريح', 1, () => {
      carpet(11, 0, 0, t => [0, 4 * Math.sin(t * 1.1)]); carpet(19, 0, .4, t => [0, -4 * Math.sin(t * 1.1)]);
      block(26, 0, .4, 4, 4, M.gold);
      carpet(42, 0, .4, t => [-9.5 * Math.cos(t * .75), 0]);
      block(59, 0, .4, 4, 4, M.gold);
      coin(11, 4, 0); coin(19, -4, .4); coin(42, 0, .8);
      return [61, .4];
    }],
    ['Hot Coals', 'الجمر', 1, () => {
      block(27, 0, 0, 5, 40, M.rose, { h: 1.6 });
      [[13, 2], [19, 2], [26, 3], [33, 3.6], [40, 4.2]].forEach(([f, d]) => coals(f, 0, 0, 5, d));
      coin(19, 0, 1.6); coin(33, 0, 1.8); coin(40, 0, 1.8);
      for (let f = 10; f < 47; f += 12) for (const r of [-3.4, 3.4]) { put(Art.cyl(.9, .4, .7, M.brass), f, r, .2); put(Art.mesh(new T.ConeGeometry(.5, 1.2, 8), M.glow), f, r, 1.1); }
      return [47, 0];
    }],
    ['Lantern Tower', 'برج الفوانيس', 0, () => {
      disc(17, 0, 27, 5, M.gold, { off: true, h: 48 });
      put(Art.onionDome(4.2), 17, 0, 27);
      for (let i = 0; i <= 15; i++) {
        const a = i * Math.PI / 5, f = 17 - 9 * Math.cos(a), r = 9 * Math.sin(a), u = i * 1.7;
        disc(f, r, u, 1.6, i % 2 ? M.blue : M.gold, { h: .6, side: M.brass }); lamp(f, r, u - 1.5, 1.5);
        if (i === 4 || i === 9 || i === 13) coin(f, r, u + .4);
      }
      return [27.6, 25.5];
    }],
    ['Spinning Scimitars', 'السيوف الدوّارة', 0, () => {
      disc(13, 0, 0, 6, M.blue, { h: 1.4 }); scimitar(13, 0, 0, 5.7, 1.1);
      disc(28, 0, .5, 6, M.rose, { h: 1.4 }); scimitar(28, 0, .5, 5.7, -1.4);
      disc(43, 0, 1, 6, M.teal, { h: 1.4 }); scimitar(43, 0, 1, 5.7, 1.1, 3);
      coin(13, 4, 0); coin(28, -4, .5); coin(43, 4, 1);
      return [49, 1];
    }],
    ['Crumbling Mosaic', 'الفسيفساء', 3, () => {
      ['XXX', 'X.X', 'XX.', '.XX', 'X..', 'X..', '..X', '.X.', '...', 'X.X', '..X', '.X.'].forEach((row, i) => {
        [...row].forEach((c, k) => { if (c === 'X') crumble(8.5 + i * 3, (k - 1) * 3, 0, 2.9, (i + k) % 2 ? M.rose : M.blue); });
      });
      coin(11.5, -3, 0); coin(23.5, -3, 0); coin(35.5, -3, 0);
      return [43, 0];
    }],
    ['Censer Swing', 'المباخر', 3, () => {
      const beam = (f, r, len) => block(f, r, 0, 1.1, len, M.wood, { h: .8, side: M.wood });
      beam(12, 0, 11); block(21, 0, 0, 3, 3, M.gold);
      beam(32, 1, 14); censer(29, 1, 0, 0); censer(35, 1, 0, 1.6); block(43, 0, 0, 3, 3, M.gold);
      beam(54, -1, 14); censer(50, -1, 0, .8, 2.2); censer(54.5, -1, 0, 2.4, 2.2); censer(59, -1, 0, 4, 2.2);
      coin(12, 0, 0); coin(32, 1, 0); coin(57, -1, 0);
      return [61, 0];
    }],
    ['Coffee Steam', 'بخار القهوة', 0, () => {
      for (let i = 0; i < 7; i++) {
        const f = 10 + i * 7, r = i % 2 ? (i % 4 === 1 ? 2 : -2) : 0, hot = i % 2;
        disc(f, r, i * .5, 2.3, hot ? M.brass : M.teal, { side: M.brass, h: .7 });
        if (hot) { steam(f, r, i * .5, 2.3, i * .9); put(Art.dallah(1.5), f, r > 0 ? 9 : -9, i * .5 - 1, r > 0 ? Math.PI : 0); coin(f, r, i * .5); }
      }
      return [54.3, 3];
    }],
    ['The Palace', 'القصر', 0, () => {
      block(9.5, 0, 0, 4, 4, M.blue); carpet(17, 0, 0, t => [0, 4.5 * Math.sin(t * 1.4)]);
      disc(27, 0, 0, 5, M.gold, { h: 1.4 }); scimitar(27, 0, 0, 4.8, 1.9);
      awning(37, 0, 0, 30); block(47, 0, 7, 12, 12, M.teal, { h: 20 }); coals(47, 0, 7, 12, 4);
      crumble(54.6, 0, 7, 2.9); crumble(57.6, -1.5, 7, 2.9); crumble(60.6, 0, 7, 2.9);
      block(76, 0, 7, 24, 24, M.gold, { h: 22 });
      coin(17, 0, 0); coin(37, 0, 6); coin(57.6, -1.5, 7);
      palace(82, 7);
      return [0, 0];
    }]
  ];

  const chest = new T.Group();
  function palace(f, u) {
    const g = new T.Group();
    g.add(Art.box(20, 9, 7, M.white, 0, 4.5, 0), Art.box(7, 12, 8, M.mud, 0, 6, -.2));
    for (const x of [-10, 10]) { g.add(Art.cyl(1.8, 2, 17, M.white, x, 8.5, 0)); const d = Art.onionDome(2, M.brass); d.position.set(x, 17, 0); g.add(d); }
    const d = Art.onionDome(3.8); d.position.y = 12; g.add(d);
    for (const x of [-6, 6]) { const s = Art.onionDome(1.8); s.position.set(x, 9, 0); g.add(s); }
    const arch = (x, w, hh, z, m) => {
      const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, hh * .6); s.quadraticCurveTo(-w / 2, hh * .85, 0, hh); s.quadraticCurveTo(w / 2, hh * .85, w / 2, hh * .6); s.lineTo(w / 2, 0);
      g.add(Art.mesh(new T.ExtrudeGeometry(s, { depth: .15, bevelEnabled: false }), m, x, .05, z));
    };
    arch(0, 4.6, 8, 3.85, M.teal); arch(0, 3.2, 6.4, 4, M.glow);
    for (const x of [-7.6, -5, 5, 7.6]) arch(x, 1.6, 4.4, 3.5, M.glow);
    put(g, f, 0, u);
    solid(new T.Group(), f, 0, u + 12, 21, 7.6, 12, { off: true });
    chest.add(Art.box(2.2, 1.1, 1.4, M.wood, 0, .55, 0), Art.box(2.3, .16, 1.5, M.brass, 0, 1.1, 0), Art.box(.3, 1.2, 1.5, M.brass, -.7, .55, 0), Art.box(.3, 1.2, 1.5, M.brass, .7, .55, 0));
    for (let i = 0; i < 16; i++) { const c = Art.mesh(coinGeo, M.brass, Math.sin(i * 2.4) * .75, 1.3 + (i % 3) * .16, Math.cos(i * 1.7) * .4); c.rotation.set(i, i * 2, 0); c.scale.setScalar(.6); chest.add(c); }
    put(chest, f - 9, 0, u);
    for (const r of [-9, 9]) { post(f - 15, r, u); put(Art.palm(6), f - 8, r, u); }
  }

  const goal = {};
  STAGES.forEach(([en, ar, heading, build], i) => {
    h = heading; stage = i; route = [];
    const pad = block(0, 0, 0, 8, 8, M.teal, { h: 1.6 });
    checkpoints.push({ x: cx, y: cy, z: cz, yaw: yaw(), en, ar, route, pad });
    for (const r of [-3.6, 3.6]) block(3.4, r, 6.7, .7, .7, M.sand, { off: true, h: 6.7 });
    put(Art.sign(en, ar, i + 1), 3.4, 0, 7.5);
    for (const r of [-3.6, 3.6]) lamp(3.4, r, 9, 1.2);
    post(-3.4, -3.4, 0); post(-3.4, 3.4, 0);
    const [ef, eu] = build();
    if (i === 9) { [goal.x, goal.y, goal.z] = at(73, 0, 7); }
    else [cx, cy, cz] = at(ef + 7, 0, eu);
  });

  // ---------- desert below ----------
  const mx = (checkpoints[0].x + goal.x) / 2, mz = goal.z / 2;
  const dune = (x, z) => -22 + Math.sin(x * .021 + z * .012) * 4.5 + Math.sin(z * .034 - x * .015) * 3 + Math.sin(x * .07 + 2 * Math.sin(z * .03)) * .9;
  const dg = new T.PlaneGeometry(1500, 1500, 180, 180); dg.rotateX(-Math.PI / 2); dg.translate(mx, 0, mz);
  const dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) dp.setY(i, dune(dp.getX(i), dp.getZ(i)));
  dg.computeVertexNormals();
  const sand = Art.mesh(dg, new T.MeshLambertMaterial({ color: '#e8b46c' })); sand.castShadow = false; scene.add(sand);

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const far = (x, z, gap) => solids.every(s => Math.hypot(s.x - x, s.z - z) > gap + Math.max(s.hx, s.hz));
  const scatter = (n, make, gap, sink = 0) => {
    for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
      const c = checkpoints[Math.floor(rnd() * 10)], x = c.x + (rnd() - .5) * 240, z = c.z + (rnd() - .5) * 240;
      if (!far(x, z, gap)) continue;
      const o = make(i); o.position.set(x, dune(x, z) - sink, z); o.rotation.y = rnd() * 6.28;
      o.traverse(q => { q.castShadow = false; }); scene.add(o); i++;
    }
  };
  scatter(34, () => Art.palm(7 + rnd() * 5), 9);
  scatter(16, () => Art.house(8 + rnd() * 6, 7 + rnd() * 8, 8 + rnd() * 4), 18, 1.5);
  scatter(9, i => Art.tent(i % 2 ? M.awning : M.awning2), 14, .8);
  // a camel caravan walking beside the first stages
  const herd = [...Array(6)].map((_, i) => { const c = Art.camel(); c.scale.setScalar(1.5); c.traverse(q => { q.castShadow = false; }); scene.add(c); return c; });
  anim.push(t => herd.forEach((c, i) => { const z = 30 - ((t * 2.2 + i * 9) % 190), x = -27; c.position.set(x, dune(x, z) + Math.abs(Math.sin(t * 3 + i)) * .2, z); }));
  const [ox, oz] = [22, -30], pool = Art.mesh(new T.CircleGeometry(13, 32), new T.MeshLambertMaterial({ color: '#2ba3b4', emissive: '#0c5b6b' }), ox, dune(ox, oz) + 2.2, oz, false);
  pool.rotation.x = -Math.PI / 2; scene.add(pool);
  for (let i = 0; i < 7; i++) { const p = Art.palm(8 + i % 3), a = i * .9; p.position.set(ox + Math.cos(a) * 15, dune(ox + Math.cos(a) * 15, oz + Math.sin(a) * 15), oz + Math.sin(a) * 15); scene.add(p); }

  return {
    solids, hazards, coins, checkpoints, goal, chest, dune,
    update(t, dt) {
      for (const s of solids) if (s.moving) {
        const x = s.x, z = s.z; s.move(t); s.dx = s.x - x; s.dz = s.z - z; s.mesh.position.x = s.x; s.mesh.position.z = s.z;
      }
      for (const a of anim) a(t, dt);
      for (const c of coins) c.mesh.rotation.y = t * 2.5;
    }
  };
}
