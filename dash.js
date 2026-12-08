/* Asteroid Dash: swipe to dodge asteroids and spot the coins falling among them.
   dash(box, { secs, hits, beep, end(coins, safe) }) runs one flight inside box and returns a stop function. */
window.dash = (box, o) => {
  const INK = '#14213d', TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  box.innerHTML = '<canvas aria-label="Asteroid game. Swipe or use the left and right arrow keys."></canvas><div class="hud"><span id="left"></span><span id="lives"></span><span id="got"></span></div>';
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), hud = id => box.querySelector('#' + id);
  let W, H, t = 0, last = 0, next = .6, nextCoin = 1.5, got = 0, hits = o.hits, safeT = 0, over = 0, won = false, raf, drag = null, key = 0, tilt = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  size();
  const ship = { x: W / 2, r: 17 }, shipY = () => H - 120, rocks = [], coins = [], bits = [], stars = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.2, 1) }));
  const move = dx => { const x = ship.x; ship.x = Math.max(24, Math.min(W - 24, x + dx)); tilt += (ship.x - x) * .02; };

  /* controls: the ship follows the swipe from anywhere on the screen */
  const down = e => { drag = e.clientX; e.preventDefault(); };
  const slide = e => { if (drag === null) return; move((e.clientX - drag) * 1.35); drag = e.clientX; };
  const up = () => { drag = null; };
  const keys = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { key = e.type === 'keydown' ? k : key === k ? 0 : key; e.preventDefault(); } };
  const noScroll = e => e.preventDefault();
  cv.addEventListener('pointerdown', down); addEventListener('pointermove', slide); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  cv.addEventListener('touchmove', noScroll, { passive: false }); addEventListener('keydown', keys); addEventListener('keyup', keys); addEventListener('resize', size);
  const stop = () => { cancelAnimationFrame(raf); removeEventListener('pointermove', slide); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', keys); removeEventListener('keyup', keys); removeEventListener('resize', size); };

  const burst = (x, y, c, n) => { for (let i = 0; i < n; i++) bits.push({ x, y, c, vx: rnd(-160, 160), vy: rnd(-160, 160), life: rnd(.3, .8) }); };
  const rock = () => {
    const r = rnd(17, 33), aimed = Math.random() < .35, n = 9; // some are aimed at the ship, so hiding in a corner does not work
    rocks.push({ x: aimed ? ship.x + rnd(-20, 20) : rnd(r, W - r), y: -50, r, v: H * rnd(.32, .48 + .12 * t / o.secs), a: rnd(0, TAU), s: rnd(-2, 2), c: ['#a08f86', '#8d8794', '#b09a7c'][Math.random() * 3 | 0], p: Array.from({ length: n }, () => rnd(.8, 1.08)) });
  };
  const step = dt => {
    t += dt; safeT -= dt; if (key) move(key * 380 * dt); tilt *= .86;
    stars.forEach(s => { s.y = (s.y + dt * s.z * .25) % 1; });
    if (!over) {
      if (t > next && t < o.secs - 1) { rock(); next = t + rnd(.8, 1.2) * (.56 - .2 * t / o.secs) * Math.min(1.2, 375 / W + .05); }
      if (t > nextCoin && t < o.secs - 1.5) { const gem = Math.random() < .14; coins.push({ x: rnd(24, W - 24), y: -30, r: 14, gem, v: H * rnd(.34, .48) }); nextCoin = t + rnd(1.1, 2.1); }
    }
    const y = shipY(), near = (o, r) => Math.hypot(o.x - ship.x, o.y - y) < r || Math.hypot(o.x - ship.x, o.y - y - 18) < r;
    for (const k of rocks) {
      k.y += k.v * dt; k.a += k.s * dt;
      if (!over && safeT <= 0 && near(k, k.r * .86 + ship.r * .8)) { hits--; safeT = 1.5; k.y = H + 99; burst(ship.x, y, '#ff9d2e', 22); o.beep([180, 120], 'sawtooth'); if (hits <= 0) over = t; }
    }
    for (const c of coins) {
      c.y += c.v * dt;
      if (!over && near(c, c.r + ship.r + 5)) { got += c.gem ? 15 : 4; c.y = H + 99; burst(c.x, y, c.gem ? '#8be9ff' : '#ffc329', 12); o.beep(c.gem ? [988, 1319, 1568] : [988, 1319]); }
    }
    for (const l of [rocks, coins]) for (let i = l.length; i--;) if (l[i].y > H + 60) l.splice(i, 1);
    for (let i = bits.length; i--;) { const b = bits[i]; b.x += b.vx * dt; b.y += b.vy * dt; if ((b.life -= dt) < 0) bits.splice(i, 1); }
    if (!over && t >= o.secs) { over = t; won = true; o.beep([523, 659, 784, 1047]); }
    if (over && t > over + 1.3) { stop(); o.end(got, won); return false; }
    return true;
  };

  const disc = (x, y, r, f, s, w) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
  const shape = (pts, f) => { g.beginPath(); pts.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(...p) : i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = f; g.fill(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); };
  const draw = () => {
    g.fillStyle = '#1b2a5c'; g.fillRect(0, 0, W, H);
    stars.forEach(s => { g.globalAlpha = s.z; g.fillStyle = '#fff'; g.fillRect(s.x * W, s.y * H, 1 + s.z * 2, 1 + s.z * 2); }); g.globalAlpha = 1;
    for (const c of coins) if (c.gem) { g.save(); g.translate(c.x, c.y); shape([[0, -16], [14, -3], [0, 17], [-14, -3]], '#8be9ff'); g.restore(); } else { disc(c.x, c.y, c.r, '#ffc329', '#d48a00', 3); disc(c.x, c.y, c.r * .55, '#ffe394'); }
    for (const k of rocks) {
      g.save(); g.translate(k.x, k.y); g.rotate(k.a); shape(k.p.map((m, i) => [Math.cos(i / k.p.length * TAU) * k.r * m, Math.sin(i / k.p.length * TAU) * k.r * m]), k.c);
      g.globalAlpha = .3; disc(-k.r * .3, -k.r * .2, k.r * .24, INK); disc(k.r * .35, k.r * .25, k.r * .16, INK); g.restore();
    }
    if (!(over && !won) && !(safeT > 0 && Math.floor(t * 12) % 2)) {
      g.save(); g.translate(ship.x, shipY() - (won ? (t - over) ** 2 * H : 0)); g.rotate(Math.max(-.4, Math.min(.4, tilt)));
      shape([[-8, 32], [0, 46 + Math.sin(t * 40) * 7 + (won ? 16 : 0)], [8, 32]], '#ff9d2e');
      shape([[-13, 8], [-30, 32], [-12, 28]], '#f0483e'); shape([[13, 8], [30, 32], [12, 28]], '#f0483e');
      shape([[0, -36], [20, -14, 15, 32], [-15, 32], [-20, -14, 0, -36]], '#f2fffc');
      disc(0, 0, 11, '#ffc329', INK, 3); disc(-4, -2, 1.7, INK); disc(4, -2, 1.7, INK); g.beginPath(); g.arc(0, 1, 5, .3, Math.PI - .3); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.restore();
    }
    bits.forEach(b => { g.globalAlpha = Math.min(1, b.life * 2); g.fillStyle = b.c; g.fillRect(b.x - 3, b.y - 3, 6, 6); }); g.globalAlpha = 1;
    if (over || t < 1.6) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 30px ui-rounded, system-ui, sans-serif'; g.fillText(over ? won ? 'You made it!' : 'Ship down!' : '← Swipe →', W / 2, H * .4); }
    hud('left').textContent = Math.max(0, Math.ceil(o.secs - t)) + 's'; hud('lives').textContent = '🛡️'.repeat(Math.max(0, hits)); hud('got').textContent = got + ' coins';
  };
  const frame = now => { const dt = last ? Math.min(.04, (now - last) / 1000) : 0; last = now; if (!step(dt)) return; draw(); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return stop;
};
