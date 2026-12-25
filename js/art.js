// Textures, materials and models. Everything is drawn in code, there are no image files.
const Art = (() => {
  const T = THREE;

  function canvasTex(w, h, draw, repeat = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }

  function star(g, x, y, r) { // eight-pointed star made of two squares
    for (const a of [0, Math.PI / 4]) {
      g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-r, -r, r * 2, r * 2); g.restore();
    }
  }

  const zellige = (base, dark, accent) => canvasTex(256, 256, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    g.fillStyle = dark;
    star(g, 128, 128, 62);
    for (const x of [0, w]) for (const y of [0, w]) star(g, x, y, 38);
    g.fillStyle = base; star(g, 128, 128, 48);
    g.fillStyle = accent; star(g, 128, 128, 30);
    for (const x of [0, w]) for (const y of [0, w]) star(g, x, y, 22);
    g.fillStyle = base; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, w);
  });

  const bricks = (base, line) => canvasTex(256, 256, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let row = 0; row < 4; row++) for (let i = -1; i < 3; i++) {
      const x = i * 128 + (row % 2) * 64, y = row * 64;
      g.fillStyle = `rgba(${(row * 7 + i * 5) % 3 ? '255,235,200' : '90,45,15'},.1)`;
      g.fillRect(x, y, 128, 64);
      g.strokeStyle = line; g.lineWidth = 4; g.strokeRect(x, y, 128, 64);
    }
  });

  const stripes = (a, b) => canvasTex(128, 128, (g, w) => {
    g.fillStyle = a; g.fillRect(0, 0, w, w);
    g.fillStyle = b; g.fillRect(0, 0, 32, w); g.fillRect(64, 0, 32, w);
  }, false);

  const carpet = canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#7d1430'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2b33d'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#1b6f78'; g.lineWidth = 12; g.strokeRect(32, 32, w - 64, h - 64);
    for (let y = 66; y < h - 50; y += 47) for (let x = 64; x < w - 50; x += 64) {
      g.fillStyle = '#f2b33d'; star(g, x, y, 11); g.fillStyle = '#7d1430'; star(g, x, y, 5);
    }
    g.fillStyle = '#fff1d0'; star(g, w / 2, h / 2, 40);
    g.fillStyle = '#1b6f78'; star(g, w / 2, h / 2, 28);
    g.fillStyle = '#f2b33d'; star(g, w / 2, h / 2, 13);
  }, false);

  const wood = canvasTex(128, 128, (g, w) => {
    g.fillStyle = '#8a5a30'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#5f3a1b'; g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
    g.strokeStyle = '#a97443'; g.lineWidth = 2;
    for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 16 + 9); g.lineTo(w, i * 16 + 6); g.stroke(); }
  });

  const coalTex = canvasTex(128, 128, (g, w) => {
    g.fillStyle = '#ff5a14'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 46; i++) {
      const x = (i * 53) % 128, y = (i * 89) % 128;
      g.fillStyle = i % 3 ? '#2a1410' : '#ffc23a';
      g.beginPath(); g.arc(x, y, 5 + (i * 7) % 8, 0, 7); g.fill();
    }
  });

  const checks = canvasTex(64, 64, (g, w) => { // shemagh weave
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#c4202f';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 16, y * 16, 16, 16);
  });

  const lam = (o) => new T.MeshLambertMaterial(o);
  const col = (c, e = 0) => lam({ color: c, ...(e ? { emissive: c, emissiveIntensity: e } : {}) });

  const side = lam({ map: bricks('#dba765', '#b98246') });
  const M = {
    sand: side,
    teal: lam({ map: zellige('#f6ead0', '#0d6e6e', '#f2b33d') }),
    blue: lam({ map: zellige('#e8eef0', '#1d4f91', '#d9572b') }),
    rose: lam({ map: zellige('#fbe3d0', '#a8323e', '#1b6f78') }),
    gold: lam({ map: zellige('#ffdf94', '#8a4b12', '#0d6e6e') }),
    carpet: lam({ map: carpet, side: T.DoubleSide }),
    awning: lam({ map: stripes('#fff1d6', '#d4452c') }),
    awning2: lam({ map: stripes('#fff1d6', '#1b6f78') }),
    wood: lam({ map: wood }),
    coal: new T.MeshBasicMaterial({ map: coalTex }),
    brass: new T.MeshStandardMaterial({ color: '#d99a2b', metalness: .55, roughness: .35, emissive: '#5a3200', emissiveIntensity: .5 }),
    steel: new T.MeshStandardMaterial({ color: '#dfe8ee', metalness: .4, roughness: .25, emissive: '#7d8a92', emissiveIntensity: .4 }),
    glow: new T.MeshBasicMaterial({ color: '#ffd37a' }),
    trunk: col('#8b6039'), leaf: lam({ color: '#4c8b3b', side: T.DoubleSide }),
    mud: col('#d59f63'), mudDark: col('#a56f3d'), dome: col('#168080'), white: col('#fff4df'),
    camel: col('#c08a4e'), red: col('#c23a2b'), black: col('#1d1a1c'), dark: col('#3b2415')
  };

  function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shadow;
    return m;
  }
  const box = (w, h, d, mat, x, y, z) => mesh(new T.BoxGeometry(w, h, d), mat, x, y, z);
  const cyl = (a, b, h, mat, x, y, z, s = 16) => mesh(new T.CylinderGeometry(a, b, h, s), mat, x, y, z);

  function tiledBox(w, h, d, top, sideMat = M.sand, tile = 3) {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile);
    }
    return mesh(g, [sideMat, sideMat, top, sideMat, sideMat, sideMat]);
  }
  function tiledCyl(r, h, top, sideMat = M.sand, tile = 3) {
    const g = new T.CylinderGeometry(r, r * .92, h, 32), uv = g.attributes.uv;
    const sideCount = 33 * 2;
    for (let k = 0; k < uv.count; k++) {
      if (k < sideCount) uv.setXY(k, uv.getX(k) * Math.max(2, Math.round(6.28 * r / tile)), uv.getY(k) * h / tile);
      else uv.setXY(k, uv.getX(k) * 2 * r / tile, uv.getY(k) * 2 * r / tile);
    }
    return mesh(g, [sideMat, top, sideMat]);
  }

  function onionDome(r, mat = M.dome) {
    const p = [[1, 0], [1.12, .3], [1.08, .65], [.85, 1.05], [.5, 1.4], [.2, 1.7], [.06, 2], [0, 2.1]];
    const g = new T.Group();
    g.add(mesh(new T.LatheGeometry(p.map(q => new T.Vector2(q[0] * r, q[1] * r)), 24), mat));
    g.add(mesh(new T.SphereGeometry(r * .14, 10, 8), M.brass, 0, r * 2.1, 0));
    return g;
  }

  function lantern(s = 1) {
    const g = new T.Group();
    g.add(cyl(.32, .32, .7, M.glow, 0, 0, 0, 6), cyl(.4, .4, .1, M.brass, 0, -.38, 0, 6),
      cyl(.06, .44, .42, M.brass, 0, .54, 0, 6));
    for (let i = 0; i < 6; i++) g.add(box(.05, .7, .05, M.brass, Math.cos(i * 1.047) * .34, 0, Math.sin(i * 1.047) * .34));
    g.scale.setScalar(s);
    g.traverse(o => { o.castShadow = false; });
    return g;
  }

  const leafGeo = (() => {
    const g = new T.PlaneGeometry(1.1, 4.4, 2, 6); g.translate(0, 2.2, 0); g.rotateX(-Math.PI / 2 + .45);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const d = -p.getZ(i); p.setX(i, p.getX(i) * (1 - d / 5)); p.setY(i, p.getY(i) - d * d * .17 - Math.abs(p.getX(i)) * .5);
    }
    g.computeVertexNormals(); return g;
  })();
  function palm(h = 7) {
    const g = new T.Group();
    for (let i = 0; i < 5; i++) g.add(cyl(.34 - i * .03, .42 - i * .03, h / 5 + .1, M.trunk, Math.pow(i / 4, 2) * .8, h / 5 * (i + .5), 0, 8));
    for (let i = 0; i < 9; i++) { const l = mesh(leafGeo, M.leaf, .85, h, 0); l.rotation.y = i * .698; g.add(l); }
    for (let i = 0; i < 4; i++) g.add(mesh(new T.SphereGeometry(.26, 8, 6), M.mudDark, .85 + Math.cos(i * 1.6) * .4, h - .35, Math.sin(i * 1.6) * .4));
    return g;
  }

  function camel() {
    const g = new T.Group(), c = M.camel;
    g.add(box(1.3, 1.3, 3, c, 0, 2.6, 0), mesh(new T.SphereGeometry(.85, 12, 9), c, 0, 3.4, .1), box(.55, 1.9, .6, c, 0, 3.6, -1.75), box(.65, .65, 1.2, c, 0, 4.6, -2.1));
    for (const x of [-.42, .42]) for (const z of [-1.2, 1.2]) g.add(box(.32, 2.1, .32, c, x, 1, z));
    g.add(box(1.45, .9, 1.5, M.red, 0, 2.95, .1), box(1.5, .14, 1.55, M.brass, 0, 2.5, .1));
    return g;
  }

  function tent(mat = M.awning) {
    const g = new T.Group(), t = mesh(new T.ConeGeometry(4.5, 3.6, 8), mat, 0, 4.4, 0);
    g.add(t, cyl(4.2, 4.2, 2.7, M.white, 0, 1.35, 0, 8), box(1.8, 2.2, .3, M.dark, 0, 1.1, -3.95));
    return g;
  }

  function house(w, h, d) { // mud-brick house with a barjeel wind tower
    const g = new T.Group();
    g.add(box(w, h, d, M.mud, 0, h / 2, 0));
    const n = Math.floor(w / 1.6);
    for (let i = 0; i < n; i++) for (const z of [-d / 2 + .3, d / 2 - .3]) g.add(box(.8, .7, .6, M.mud, -w / 2 + .6 + i * (w - 1.2) / (n - 1), h + .35, z));
    for (let i = -1; i <= 1; i++) for (const z of [-1, 1]) g.add(box(.9, 1.4, .2, M.dark, i * w / 3.4, h * .62, z * d / 2));
    g.add(box(2.4, 6, 2.4, M.mudDark, w / 4, h + 2, 0));
    for (const x of [-.55, .55]) g.add(box(.6, 2.4, 2.5, M.dark, w / 4 + x, h + 3.3, 0));
    return g;
  }

  function dallah(s = 1) { // Arabic coffee pot
    const g = new T.Group();
    const p = [[0, 0], [1.1, 0], [1.25, .4], [1.05, 1.1], [.55, 1.7], [.5, 2], [.85, 2.6], [.8, 2.7], [.3, 3.2], [.1, 3.6], [0, 4]];
    g.add(mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 20), M.brass));
    const spout = mesh(new T.ConeGeometry(.42, 1.9, 8), M.brass, 1.3, 2.35, 0); spout.rotation.z = -1.1; g.add(spout);
    const h = mesh(new T.TorusGeometry(.85, .13, 8, 16, 3.4), M.brass, -.8, 1.6, 0); h.rotation.z = 1.5; g.add(h);
    g.scale.setScalar(s); return g;
  }

  function sign(en, ar, n) {
    const t = canvasTex(1024, 256, (g, w, h) => {
      g.fillStyle = '#0d4f55'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f2b33d'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = '#f2b33d'; star(g, 105, h / 2, 48);
      g.fillStyle = '#0d4f55'; g.font = 'bold 62px Trebuchet MS, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n, 105, h / 2 + 4);
      g.fillStyle = '#fff6e2'; g.font = 'bold 74px Trebuchet MS, sans-serif'; g.fillText(en, 585, 86, 780);
      g.fillStyle = '#ffd37a'; g.font = 'bold 82px Sakkal Majalla, Geeza Pro, Noto Naskh Arabic, Tahoma'; g.direction = 'rtl'; g.fillText(ar, 585, 178, 780);
    }, false);
    const face = new T.MeshBasicMaterial({ map: t });
    return mesh(new T.BoxGeometry(6.8, 1.7, .3), [M.brass, M.brass, M.brass, M.brass, face, M.wood]);
  }

  // ---------- the player ----------
  const OUTFITS = [
    { id: 'thobe', name: 'Thobe & shemagh', robe: '#ffffff', trim: '#e6dcc8', head: 'shemagh', skin: '#c98f60' },
    { id: 'abaya', name: 'Abaya & hijab', robe: '#3a2358', trim: '#f2b33d', head: 'hijab', skin: '#d9a274' },
    { id: 'bisht', name: 'Bisht & ghutra', robe: '#5a3820', trim: '#f2b33d', head: 'ghutra', skin: '#a56c42' },
    { id: 'sultan', name: 'Sultan & turban', robe: '#0d6e6e', trim: '#f2b33d', head: 'turban', skin: '#b87b4e' }
  ];
  function avatar(id) {
    const o = OUTFITS.find(q => q.id === id) || OUTFITS[0];
    const robe = col(o.robe, .12), trim = col(o.trim, .15), skin = col(o.skin, .1);
    const g = new T.Group(), limb = (w, h, d, mat, x, y, tip) => {
      const p = new T.Group(); p.position.set(x, y, 0); p.add(box(w, h, d, mat, 0, -h / 2, 0));
      p.add(box(w * .98, .16, d * .98, tip, 0, -h - .02, 0)); g.add(p); return p;
    };
    const legL = limb(.42, .72, .44, robe, -.23, .86, M.dark), legR = limb(.42, .72, .44, robe, .23, .86, M.dark);
    const armL = limb(.3, .72, .36, robe, -.62, 1.55, skin), armR = limb(.3, .72, .36, robe, .62, 1.55, skin);
    g.add(box(.9, .82, .5, robe, 0, 1.18, 0), box(.13, .82, .02, trim, 0, 1.18, -.26));
    const head = new T.Group(); head.position.y = 1.92; g.add(head);
    const face = canvasTex(128, 128, (c, w) => {
      c.fillStyle = '#' + skin.color.getHexString(T.SRGBColorSpace); c.fillRect(0, 0, w, w);
      c.fillStyle = '#20140f'; c.beginPath(); c.ellipse(42, 58, 7, 11, 0, 0, 7); c.ellipse(86, 58, 7, 11, 0, 0, 7); c.fill();
      c.lineWidth = 6; c.strokeStyle = '#20140f'; c.beginPath(); c.moveTo(30, 38); c.lineTo(52, 36); c.moveTo(76, 36); c.lineTo(98, 38); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.arc(64, 78, 17, .35, 2.8); c.stroke();
      if (o.head === 'ghutra' || o.head === 'turban') { c.lineWidth = 9; c.beginPath(); c.moveTo(44, 80); c.lineTo(84, 80); c.stroke(); c.fillRect(54, 104, 20, 18); }
    }, false);
    head.add(mesh(new T.BoxGeometry(.62, .62, .6), [skin, skin, skin, skin, skin, lam({ map: face, emissive: '#fff', emissiveIntensity: .08, emissiveMap: face })]));
    const wrap = (mat, len) => head.add(box(.76, .14, .74, mat, 0, .36, .02), box(.76, len, .12, mat, 0, .4 - len / 2, .35), box(.1, len, .62, mat, -.35, .4 - len / 2, .06), box(.1, len, .62, mat, .35, .4 - len / 2, .06));
    if (o.head === 'shemagh' || o.head === 'ghutra') {
      wrap(o.head === 'shemagh' ? lam({ map: checks }) : M.white, .98);
      for (const y of [.33, .42]) { const r = mesh(new T.TorusGeometry(.43, .05, 6, 20), M.black, 0, y, .02); r.rotation.x = Math.PI / 2; head.add(r); }
    } else if (o.head === 'hijab') {
      const h = col('#c9577a', .12); wrap(h, .8); head.add(box(.72, .2, .74, h, 0, -.36, 0), box(.7, .1, .05, h, 0, .28, -.33));
    } else {
      const w = col('#fff1d0', .15);
      for (let i = 0; i < 3; i++) { const r = mesh(new T.TorusGeometry(.33 - i * .06, .13, 8, 20), w, 0, .3 + i * .13, 0); r.rotation.x = Math.PI / 2 + (i - 1) * .12; head.add(r); }
      head.add(mesh(new T.SphereGeometry(.24, 12, 8), w, 0, .56, 0), mesh(new T.OctahedronGeometry(.12), M.red, 0, .42, -.42));
    }
    g.userData = { legL, legR, armL, armR, head };
    return g;
  }

  return { M, mesh, box, cyl, tiledBox, tiledCyl, onionDome, lantern, palm, camel, tent, house, dallah, sign, avatar, OUTFITS, canvasTex };
})();
