(() => {
  const T = THREE, $ = id => document.getElementById(id);
  const RUN = 11, GRAVITY = 50, JUMP = 19, HALF = .38, TALL = 2, STEP = 1 / 120;

  // ---------- saved progress ----------
  const KEY = 'qafza-save';
  const fresh = () => ({ stage: 0, coins: [], falls: 0, time: 0 });
  let save = { ...fresh(), best: 0, outfit: 'thobe', music: true };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage blocked or damaged: start fresh */ }
  if (!(save.stage >= 0 && save.stage < 10) || !Array.isArray(save.coins)) Object.assign(save, fresh());
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* play on without saving */ } };

  // ---------- scene ----------
  let touch = matchMedia('(pointer: coarse)').matches; // phones and tablets get lighter graphics
  const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.fog = new T.Fog('#f3cf9a', 90, 420);
  const camera = new T.PerspectiveCamera(65, 1, .1, 1400);
  const hemi = new T.HemisphereLight('#fff', '#d8a062', 1.6), sun = new T.DirectionalLight('#fff', 2);
  sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 170 });
  scene.add(hemi, sun, sun.target);
  const sky = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, low: { value: new T.Color() } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top, low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(-.02,.55,h)),1.);\n#include <colorspace_fragment>\n}'
  }));
  const starGeo = new T.BufferGeometry(), sp = [];
  for (let i = 0; i < 700; i++) { const a = i * 2.39996, y = .05 + .95 * Math.abs(Math.sin(i * 127.1) * 43758.5 % 1), r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 850, y * 850, Math.sin(a) * r * 850); }
  starGeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const stars = new T.Points(starGeo, new T.PointsMaterial({ color: '#fff', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  const orb = new T.Mesh(new T.CircleGeometry(38, 32), new T.MeshBasicMaterial({ fog: false, depthWrite: false }));
  const heaven = new T.Group(); heaven.add(sky, stars, orb); scene.add(heaven);

  // The day passes as you climb: morning, noon, sunset, night.
  const DAY = [
    { p: 0, top: '#5cb7d6', low: '#ffe3b0', sun: '#ffe2b0', k: 2.3, amb: 1.7, stars: 0, orb: '#fff3c9' },
    { p: 3, top: '#2f94cf', low: '#f9dba6', sun: '#fff1d2', k: 2.6, amb: 1.8, stars: 0, orb: '#fffbe6' },
    { p: 5.5, top: '#55407f', low: '#ff9a55', sun: '#ffab62', k: 2.3, amb: 1.5, stars: .15, orb: '#ffd07a' },
    { p: 8, top: '#101c4a', low: '#7b4a7c', sun: '#a9b8ff', k: 1.5, amb: 1.5, stars: .9, orb: '#f4f1dc' },
    { p: 9, top: '#0a1338', low: '#3e3a78', sun: '#b4c4ff', k: 1.6, amb: 1.6, stars: 1, orb: '#f4f1dc' }];
  const cA = new T.Color(), mix = (a, b, k) => cA.set(a).lerp(new T.Color(b), k);
  let day = 0;
  function setDay(p) {
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1].p) i++;
    const a = DAY[i], b = DAY[i + 1], k = Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))), n = q => a[q] + (b[q] - a[q]) * k;
    sky.material.uniforms.top.value.copy(mix(a.top, b.top, k)); sky.material.uniforms.low.value.copy(mix(a.low, b.low, k)); scene.fog.color.copy(cA);
    sun.color.copy(mix(a.sun, b.sun, k)); sun.intensity = n('k'); hemi.intensity = n('amb'); stars.material.opacity = n('stars');
    orb.material.color.copy(mix(a.orb, b.orb, k));
  }

  const level = buildLevel(scene);
  let model;
  const wear = id => { if (model) scene.remove(model); model = Art.avatar(id); scene.add(model); };
  const shadowDir = new T.Vector3(35, 60, 28);

  // ---------- state ----------
  const p = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ground: null, coyote: 0, face: 0, walk: 0 };
  const input = { x: 0, z: 0, jump: false, buffer: 0 };
  let state = 'menu', clock = 0, yaw = 0, pitch = .28, zoom = 11, won = false, dragIdle = 9, shake = 0;

  function spawn() {
    const c = level.checkpoints[save.stage];
    Object.assign(p, { x: c.x, y: c.y + .05, z: c.z, vx: 0, vy: 0, vz: 0, ground: null, face: c.yaw });
    yaw = c.yaw; pitch = .28;
  }
  function die() {
    save.falls++; store(); Sound.play('die');
    $('flash').classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => $('flash').classList.remove('on')));
    spawn(); hud();
  }
  let toastTimer;
  function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1700); }

  // ---------- physics ----------
  const inside = (s, x, z, pad = HALF) => s.r ? Math.hypot(x - s.x, z - s.z) < s.r + pad * .8 : Math.abs(x - s.x) < s.hx + pad && Math.abs(z - s.z) < s.hz + pad;

  function step(dt) {
    clock += dt; save.time += dt;
    level.update(clock, dt);
    if (p.ground && p.ground.moving) { p.x += p.ground.dx; p.z += p.ground.dz; }

    const len = Math.hypot(input.x, input.z), k = len > 1 ? 1 / len : 1;
    const tx = input.x * k * RUN, tz = input.z * k * RUN, grip = Math.min(1, dt * (p.ground ? 16 : 9));
    p.vx += (tx - p.vx) * grip; p.vz += (tz - p.vz) * grip;
    p.x += p.vx * dt; p.z += p.vz * dt;

    for (const s of level.solids) {
      if (!s.on || p.y >= s.y + s.hy - .02 || p.y + TALL <= s.y - s.hy || !inside(s, p.x, p.z)) continue;
      const top = s.y + s.hy;
      if (top - p.y < .4 && p.vy <= 0) { p.y = top; continue; } // small ledges are stepped onto
      if (s.r) { const d = Math.hypot(p.x - s.x, p.z - s.z) || 1, m = (s.r + HALF * .8) / d; p.x = s.x + (p.x - s.x) * m; p.z = s.z + (p.z - s.z) * m; }
      else {
        const ox = s.hx + HALF - Math.abs(p.x - s.x), oz = s.hz + HALF - Math.abs(p.z - s.z);
        if (ox < oz) { p.x += Math.sign(p.x - s.x || 1) * ox; p.vx = 0; } else { p.z += Math.sign(p.z - s.z || 1) * oz; p.vz = 0; }
      }
    }

    input.buffer -= dt; p.coyote -= dt;
    if ((input.jump || input.buffer > 0) && p.coyote > 0) { p.vy = JUMP; p.coyote = 0; input.buffer = 0; p.ground = null; Sound.play('jump'); }
    p.vy = Math.max(-45, p.vy - GRAVITY * dt);
    const was = p.y; p.y += p.vy * dt; p.ground = null;
    for (const s of level.solids) {
      if (!s.on || !inside(s, p.x, p.z, HALF * .8)) continue;
      const top = s.y + s.hy, bottom = s.y - s.hy;
      if (p.vy <= 0 && was >= top - .12 && p.y <= top) {
        p.y = top;
        if (s.bounce) { p.vy = s.bounce; p.coyote = 0; s.squash = 1; Sound.play('bounce'); return after(); }
        p.vy = 0; p.ground = s; p.coyote = .1;
        if (s.crumble === 0) { s.crumble = .001; Sound.play('crumble'); }
      } else if (p.vy > 0 && was + TALL <= bottom + .05 && p.y + TALL > bottom) { p.y = bottom - TALL; p.vy = 0; }
    }
    after();
  }

  function after() {
    const cp = level.checkpoints;
    for (let i = save.stage + 1; i < cp.length; i++) if (p.ground === cp[i].pad) {
      save.stage = i; store(); hud(); toast(cp[i].en); Sound.play('check'); break;
    }
    for (const c of level.coins) if (!c.got && Math.abs(c.x - p.x) < 1.1 && Math.abs(c.z - p.z) < 1.1 && Math.abs(c.y - p.y - 1) < 1.6) {
      c.got = true; c.mesh.visible = false; save.coins.push(c.id); Sound.play('coin'); hud();
    }
    if (p.y < cp[save.stage].y - 15 || p.y < level.dune(p.x, p.z)) return die();
    for (const hz of level.hazards) if (hz.hit(p)) return die();
    if (Math.hypot(p.x - level.goal.x, p.z - level.goal.z) < 2.4 && Math.abs(p.y - level.goal.y) < 3) win();
  }

  // ---------- interface ----------
  const clockText = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  $('dots').innerHTML = '<i></i>'.repeat(10);
  function hud() {
    const c = level.checkpoints[save.stage];
    $('stageName').textContent = `${save.stage + 1}. ${c.en}`; $('stageAr').textContent = c.ar;
    [...$('dots').children].forEach((d, i) => { d.className = i < save.stage ? 'done' : i === save.stage ? 'now' : ''; });
    $('coins').textContent = `Coins ${save.coins.length}/${level.coins.length}`; $('falls').textContent = `Falls ${save.falls}`;
  }
  function menu(text) {
    state = 'menu'; $('menu').hidden = false; $('hud').hidden = true; $('touch').hidden = true;
    if (text) $('menuText').textContent = text;
    const started = save.time > 0;
    $('play').textContent = won ? 'Play again' : started ? `Continue stage ${save.stage + 1}` : 'Play';
    $('restart').hidden = won || !started;
    $('best').textContent = save.best ? `Best time ${clockText(save.best)}` : '';
    keys.clear(); input.jump = false; input.buffer = 0; stick.x = stick.y = 0;
  }
  function reset() { Object.assign(save, fresh()); won = false; level.coins.forEach(c => { c.got = false; c.mesh.visible = true; }); store(); spawn(); }
  function play() {
    if (won) reset();
    Sound.init(); state = 'play'; $('menu').hidden = true; $('hud').hidden = false; $('touch').hidden = !touch; hud(); document.activeElement?.blur();
  }
  function win() {
    const record = !save.best || save.time < save.best; if (record) save.best = save.time;
    won = true; Sound.play('win');
    const s = `You reached the palace! Time ${clockText(save.time)}, ${save.coins.length} of ${level.coins.length} coins, ${save.falls} falls.${record ? ' New best time!' : ''}`;
    menu(s); Object.assign(save, fresh()); store();
  }

  Art.OUTFITS.forEach(o => {
    const b = document.createElement('button'), i = document.createElement('i'); i.style.background = `linear-gradient(135deg, ${o.robe} 60%, ${o.trim} 60%)`;
    b.setAttribute('role', 'radio'); b.append(i, o.name);
    b.onclick = () => { save.outfit = o.id; store(); wear(o.id); mark(); };
    b.dataset.id = o.id; $('outfits').append(b);
  });
  const mark = () => [...$('outfits').children].forEach(b => b.setAttribute('aria-checked', b.dataset.id === save.outfit));
  const muteText = () => { $('mute').textContent = `Music: ${save.music ? 'on' : 'off'}`; Sound.setMusic(save.music); };
  $('play').onclick = play; $('restart').onclick = () => { reset(); play(); };
  $('mute').onclick = () => { save.music = !save.music; store(); muteText(); };
  $('pauseBtn').onclick = () => menu('Paused.');

  // ---------- controls ----------
  const keys = new Set(), stick = { x: 0, y: 0 };
  addEventListener('keydown', e => {
    if (state !== 'play') { if (e.code === 'Escape' && !won && save.time > 0) play(); return; }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') input.buffer = .12;
    if (e.code === 'KeyR') spawn();
    if (e.code === 'Escape' || e.code === 'KeyP') menu('Paused.');
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') { store(); menu('Paused.'); } });
  addEventListener('pagehide', store);
  addEventListener('contextmenu', e => e.preventDefault());

  const view = $('view'); let drag = null;
  view.addEventListener('pointerdown', e => { if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; view.setPointerCapture(e.pointerId); } });
  view.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    yaw -= (e.clientX - drag.x) * .006; pitch = Math.min(1.35, Math.max(-.15, pitch + (e.clientY - drag.y) * .005));
    drag.x = e.clientX; drag.y = e.clientY; dragIdle = 0;
  });
  const endDrag = e => { if (drag && drag.id === e.pointerId) drag = null; };
  view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag);
  view.addEventListener('wheel', e => { zoom = Math.min(20, Math.max(5, zoom + e.deltaY * .01)); }, { passive: true });

  const pad = $('stick'), knob = pad.firstElementChild;
  const moveStick = e => {
    const b = pad.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / 48, y = (e.clientY - b.top - b.height / 2) / 48;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knob.style.transform = `translate(${x * 42}px, ${y * 42}px)`;
  };
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); moveStick(e); });
  pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) moveStick(e); });
  const endStick = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerup', endStick); pad.addEventListener('pointercancel', endStick);
  let touchJump = false; const jb = $('jumpBtn');
  jb.addEventListener('pointerdown', e => { e.preventDefault(); touchJump = true; input.buffer = .12; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) jb.addEventListener(n, () => { touchJump = false; });
  addEventListener('touchstart', () => { if (!touch) { touch = true; helpText(); if (state === 'play') $('touch').hidden = false; } }, { passive: true });

  const helpText = () => { $('help').hidden = touch; $('helpTouch').hidden = !touch; };
  helpText();

  function readInput() {
    const has = (...c) => c.some(q => keys.has(q)) ? 1 : 0;
    const sx = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + stick.x, sy = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp') + stick.y;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    input.x = sx * c + sy * s; input.z = -sx * s + sy * c; input.jump = has('Space') === 1 || touchJump;
    return sx;
  }

  // ---------- drawing ----------
  const eye = new T.Vector3(), look = new T.Vector3();
  function clear(ax, ay, az, bx, by, bz) { // how far the camera can sit back before it enters something solid
    for (let i = 3; i <= 24; i++) {
      const k = i / 24, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
      for (const s of level.solids) if (s.on && Math.abs(y - s.y) < s.hy + .2 && inside(s, x, z, .3)) return Math.max(.15, (i - 1.5) / 24);
    }
    return 1;
  }
  let camK = 1, ySmooth = 0;
  function draw(dt) {
    const a = model.userData, speed = Math.hypot(p.vx, p.vz), moving = state === 'play' && speed > .6;
    if (moving) { const want = Math.atan2(-p.vx, -p.vz); let d = want - p.face; d = Math.atan2(Math.sin(d), Math.cos(d)); p.face += d * Math.min(1, dt * 14); }
    model.position.set(p.x, p.y, p.z); model.rotation.y = p.face;
    p.walk += dt * speed * 1.15;
    const air = !p.ground && state === 'play', sw = air ? .5 : moving ? Math.sin(p.walk) * .85 : 0, ease = Math.min(1, dt * 18);
    a.legL.rotation.x += (sw - a.legL.rotation.x) * ease; a.legR.rotation.x += (-sw - a.legR.rotation.x) * ease;
    a.armL.rotation.x += ((air ? 2.9 : -sw) - a.armL.rotation.x) * ease; a.armR.rotation.x += ((air ? 2.9 : sw) - a.armR.rotation.x) * ease;

    let cy = yaw, cp = pitch, cz = zoom, shift = 0;
    if (state === 'menu') { cy = p.face + Math.PI + .5 + Math.sin(performance.now() / 4000) * .25; cp = .14; cz = 6.5; shift = innerWidth > 800 ? -1.9 : 0; }
    if (Math.abs(ySmooth - p.y) > 8) ySmooth = p.y;
    ySmooth += (p.y - ySmooth) * Math.min(1, dt * 12);
    const rx = Math.cos(cy) * shift, rz = -Math.sin(cy) * shift;
    look.set(p.x + rx, ySmooth + 1.7, p.z + rz);
    eye.set(look.x + Math.sin(cy) * Math.cos(cp) * cz, look.y + Math.sin(cp) * cz, look.z + Math.cos(cy) * Math.cos(cp) * cz);
    const k = clear(look.x, look.y, look.z, eye.x, eye.y, eye.z); camK = k < camK ? k : camK + (k - camK) * Math.min(1, dt * 5);
    camera.position.lerpVectors(look, eye, camK); camera.lookAt(look);
    model.visible = camK * cz > 1.6;

    day += (save.stage - day) * Math.min(1, dt * .7); setDay(won ? 9 : day);
    sun.position.set(p.x + shadowDir.x, p.y + shadowDir.y, p.z + shadowDir.z); sun.target.position.set(p.x, p.y, p.z);
    heaven.position.copy(camera.position); orb.position.set(260, 230, -700); orb.lookAt(camera.position);
    renderer.render(scene, camera);
  }

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 80 : 65; // see more to the sides in portrait
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  let last = performance.now(), acc = 0, manual = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (manual) return;
    if (state === 'play') {
      yaw += ((keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0)) * dt * 2.4;
      dragIdle += dt;
      const sx = readInput(); if (dragIdle > 1.5 && !drag && p.ground) yaw -= sx * dt * .7; // camera eases round as you strafe
      acc += dt; while (acc >= STEP && state === 'play') { acc -= STEP; step(STEP); }
      $('time').textContent = clockText(won ? save.best : save.time);
    } else { clock += dt; level.update(clock, dt); }
    draw(dt);
  }

  level.coins.forEach(c => { if (save.coins.includes(c.id)) { c.got = true; c.mesh.visible = false; } });
  wear(save.outfit); mark(); muteText(); spawn(); ySmooth = p.y; day = save.stage; menu();
  requestAnimationFrame(frame);

  // Used by tests/playthrough.js to drive the game without a keyboard.
  window.qafza = {
    p, input, level, save, step, spawn, play, draw, get state() { return state; }, get won() { return won; }, get clock() { return clock; },
    set manual(v) { manual = v; }, look(y, x, z) { yaw = y; pitch = x; if (z) zoom = z; }
  };
})();
