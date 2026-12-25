// A bot plays every stage with the real physics, to prove the course can be finished.
// Usage: npm i playwright-core && node tests/playthrough.js [screenshot folder or -] [stages, e.g. 1,2,3]
const { chromium } = require('playwright-core'), path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '../index.html').replace(/\\/g, '/').replace(/^(?!\/)/, '/'));
  await page.waitForTimeout(800);
  const shots = process.argv[2] !== '-' && process.argv[2], stages = (process.argv[3] || '1,2,3,4,5,6,7,8,9,10').split(',').map(n => n - 1);
  const snap = async n => shots && page.screenshot({ path: path.join(shots, n + '.png') });
  await snap('menu');
  await page.click('#play');
  await page.evaluate(() => { qafza.manual = true; });
  let ok = true;
  for (const i of stages) {
    if (shots) { await page.evaluate(n => { qafza.save.stage = n; qafza.spawn(); for (let k = 0; k < 30; k++) qafza.step(1 / 120); for (let k = 0; k < 60; k++) qafza.draw(.1); }, i); await snap('stage' + (i + 1)); }
    const r = await page.evaluate(runStage, i);
    console.log(`stage ${i + 1}: ${r.done ? 'cleared' : 'FAILED'} after ${r.tries} tries, ${r.time.toFixed(1)}s ${r.done ? '' : JSON.stringify(r.log)}`);
    ok = ok && r.done;
  }
  const won = await page.evaluate(() => qafza.won);
  await snap('win');
  console.log('won:', won, 'errors:', errors);
  await browser.close();
  process.exit(ok && (won || !stages.includes(9)) && !errors.length ? 0 : 1);

  function runStage(n) {
    const g = window.qafza, { p, input, level, save } = g, cps = level.checkpoints, log = {};
    const inside = (s, x, z, q = 0) => s.r ? Math.hypot(x - s.x, z - s.z) < s.r + q : Math.abs(x - s.x) < s.hx + q && Math.abs(z - s.z) < s.hz + q;
    const top = s => s.y + s.hy;
    save.stage = n;
    const route = cps[n].route.filter(s => !s.off), crumb = s => s.crumble !== undefined;
    const last = n < 9 ? cps[n + 1].pad : null, fx = -Math.sin(cps[n].yaw), fz = -Math.cos(cps[n].yaw);
    for (let tries = 1; tries <= 40; tries++) {
      g.spawn(); const falls = save.falls, range = 4 + Math.random() * 1.8, patience = Math.random() * 1.5, lead = .5 + Math.random() * .7;
      const side = Math.random() < .5 ? 1 : -1, t0 = g.clock; let cur = route[0], next = route[1], rest = 0;
      const pick = () => {
        const i = route.indexOf(cur); if (cur === last) return null;
        if (crumb(cur) || (route[i + 1] && crumb(route[i + 1]))) {
          const c = route.concat(last || []).filter(s => (s.x - cur.x) * fx + (s.z - cur.z) * fz > 1.5 && s !== cur);
          return c.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.max(a.hx, a.hz) - Math.hypot(b.x - p.x, b.z - p.z) + Math.max(b.hx, b.hz))[0];
        }
        return route[i + 1] || last;
      };
      while (g.clock - t0 < 45) {
        if (p.ground && p.ground !== cur && (route.includes(p.ground) || p.ground === last)) { cur = p.ground; next = pick(); rest = 0; }
        const sprung = route.find(s => s.squash > .97); if (sprung && sprung !== cur) { cur = sprung; next = pick(); }
        let goal = next || level.goal; rest += 1 / 120;
        const hub = level.hazards.find(h => h.kind === 'blade' && h.stage === n && Math.hypot(h.x - p.x, h.z - p.z) < 6.5);
        if (hub && (hub.x - p.x) * fx + (hub.z - p.z) * fz > -1) goal = { x: hub.x - fz * side * 4 + fx * 1.5, z: hub.z + fx * side * 4 + fz * 1.5 }; // walk round the hub
        let dx = goal.x - p.x, dz = goal.z - p.z, d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
        let speed = Math.min(1, d * .6), jump = false;
        if (!p.ground && p.vy < 0) { // brake in the air to land between two beds of coals
          const beds = level.hazards.filter(h => h.kind === 'coal' && h.stage === n), over = (h, a) => Math.abs(p.x + dx * a - h.x) < h.hx + .3 && Math.abs(p.z + dz * a - h.z) < h.hz + .3;
          if (!beds.some(h => over(h, 0)) && beds.some(h => over(h, 2))) speed = 0;
        }
        if (p.ground) {
          const ahead = [p.x + dx * lead, p.z + dz * lead];
          const floor = level.solids.some(s => s.on && inside(s, ...ahead, .1) && Math.abs(top(s) - p.y) < .3);
          if (!floor && next) {
            const gap = next.r ? d - next.r : Math.hypot(Math.max(0, Math.abs(p.x - next.x) - next.hx), Math.max(0, Math.abs(p.z - next.z) - next.hz));
            const hot = level.hazards.find(h => h.kind === 'steam' && Math.hypot(h.x - next.x, h.z - next.z) < 1);
            if (gap > (next.moving || cur.moving ? range : 7.5) || (hot && (hot.c < 1.1 || hot.c > 2.1))) speed = 0; else jump = true;
          }
          for (const h of level.hazards) {
            if (h.stage !== n) continue;
            if (h.kind === 'coal' && h.hit({ x: p.x + dx * lead, y: p.y, z: p.z + dz * lead })) jump = true;
            if (h.kind === 'blade') { const a = h.angle; for (const q of [.06, .12, .17]) { h.angle = a + h.speed * q; if (h.hit({ x: p.x + p.vx * q, y: p.y, z: p.z + p.vz * q })) jump = true; } h.angle = a; }
            if (h.kind === 'ball') { const a = (h.x - p.x) * dx + (h.z - p.z) * dz; if (a > 0 && a < 2.4 && Math.abs(h.off) < 2.5 + patience) speed = 0; }
          }
        }
        input.x = dx * speed; input.z = dz * speed; input.jump = jump;
        g.step(1 / 120);
        if (save.falls > falls) { const k = route.indexOf(cur); log[k] = (log[k] || 0) + 1; break; }
        if (n < 9 ? save.stage > n : g.won) { input.x = input.z = 0; input.jump = false; return { done: true, tries, time: g.clock - t0 }; }
      }
      if (save.falls === falls) log['stuck at ' + route.indexOf(cur)] = (log['stuck at ' + route.indexOf(cur)] || 0) + 1;
    }
    return { done: false, tries: 40, time: 0, log };
  }
})();
