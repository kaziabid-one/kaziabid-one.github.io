// The moving dots behind the opening. Some dots are cells, joined like neurons, with signals passing between them.
function startWave(canvas, copy, still) {
  const c = canvas.getContext('2d');
  let W, H, small, box, paused = still, visible = true, last = 0, time = 8;
  let flowX = 0, flowZ = 0, energy = 0, pts = [], cells = [], links = [], off = [];
  const m = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };

  // soft round glow, drawn once and reused
  const glow = document.createElement('canvas'); glow.width = glow.height = 64;
  const g = glow.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(190,208,255,.9)'); r.addColorStop(.25, 'rgba(120,152,255,.35)'); r.addColorStop(1, 'rgba(90,120,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);

  function size() {
    const b = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.75), t = copy.getBoundingClientRect(); const n0 = copy.previousElementSibling.firstElementChild.getBoundingClientRect();
    W = b.width; H = b.height; small = W < 760;
    canvas.width = W * k; canvas.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
    box = { l: t.left - b.left, t: n0.top - b.top, r: t.right - b.left, b: copy.querySelector('.keys').getBoundingClientRect().bottom - b.top };
    connect();
    draw(0);
  }
  const rand = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  // choose the cells and join each one to its nearest neighbours
  function connect() {
    const cols = small ? 56 : 104, rows = small ? 44 : 46; cells = []; links = [];
    off = Array.from({ length: cols * rows }, (_, k) => [rand(k) - .5, rand(k + 9e3) - .5]);
    for (let j = 1; j < rows; j += 4) for (let i = 1; i < cols; i += 4)
      cells.push([Math.min(cols - 1, i + Math.floor(rand(i * 31 + j) * 4)), Math.min(rows - 1, j + Math.floor(rand(i + j * 57) * 4))]);
    const done = new Set();
    cells.forEach((a, n) => {
      const close = cells.map((b, k) => [Math.hypot(a[0] - b[0], a[1] - b[1]), k]).filter(b => b[1] !== n).sort((p, q) => p[0] - q[0]);
      for (const [, k] of close.slice(0, 2 + Math.floor(rand(n) * 3))) {
        const id = Math.min(n, k) + '-' + Math.max(n, k); if (done.has(id)) continue; done.add(id);
        links.push({ a: a[1] * cols + a[0], b: cells[k][1] * cols + cells[k][0], bend: (rand(n * 3 + k) - .5) * .5, seed: rand(n + k * 17) });
      }
    });
    cells = new Set(cells.map(c => c[1] * cols + c[0]));
  }
  // dots get fainter behind the words so they stay easy to read
  function dim(x, y) {
    const dx = Math.max(box.l - x, 0, x - box.r), dy = Math.max(box.t - y, 0, y - box.b);
    return .16 + .84 * Math.min(1, Math.hypot(dx, dy) / (small ? 50 : 130));
  }
  const near = (x, y, R) => m.on * Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (R * R));

  function sheet() {
    const cols = small ? 56 : 104, rows = small ? 44 : 46, R = small ? 110 : 190, span = small ? 2.6 : 1.55;
    pts.length = cols * rows;
    for (let j = 0; j < rows; j++) {
      const z = j / (rows - 1), d = 3 - 2 * z;
      for (let i = 0; i < cols; i++) {
        const o = off[j * cols + i], X = ((i + o[0] * .7) / (cols - 1) * 2 - 1) * span, u = X * 3 + flowX, v = z * 5 + flowZ;
        const h = Math.sin(u + time * .5) * .5 + Math.sin(v * 1.3 - time * .7 + u * .6) * .35 + Math.sin(u * 2.1 - v + time * .4) * .18;
        let x = W / 2 + X * W * 1.02 / d * 1.05, y = H * (small ? -.42 + 1.44 / d : -.16 + 1.2 / d) + o[1] * 14 / d - h * H * .19 / d;
        const p = near(x, y, R);
        x += (m.x - x) * p * .3; y += (m.y - y) * p * .3;
        // a slow pulse travels through the dots, like a signal
        const pulse = Math.max(0, Math.sin(u * 1.4 + v * .9 - time * 1.1)) ** 8;
        const a = Math.min(1, (.2 + .5 * z + h * .28 + pulse * .4 + p * .8)) * dim(x, y) * Math.min(1, z * 5 + .15) * (small ? 1.5 : 1);
        pts[j * cols + i] = { x, y, p, a: Math.max(.03, a), s: (.75 + 1.25 * z) * (1 + p * .8), pulse };
      }
    }
    c.lineCap = 'round';
    for (const l of links) {
      const a = pts[l.a], b = pts[l.b];
      if ((a.x < 0 && b.x < 0) || (a.x > W && b.x > W) || (a.y > H && b.y > H)) continue;
      const q = Math.max(a.p, b.p), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, f = dim(mx, my), z = Math.min(1, (a.s + b.s) / 3);
      const cx = mx - (b.y - a.y) * l.bend, cy = my + (b.x - a.x) * l.bend;
      c.strokeStyle = `rgba(150,176,255,${(.05 + .2 * z + q * .6) * f})`; c.lineWidth = .5 + z * .4 + q * .7;
      c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y); c.stroke();
      // a signal runs along the link now and then, more often near the mouse
      const t = (time * .32 + l.seed * 7) % (q > .25 ? 1.4 : 5);
      if (t < 1) {
        const u = 1 - t, x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y, s = 9 + 11 * z;
        c.globalAlpha = Math.sin(t * Math.PI) * f; c.drawImage(glow, x - s / 2, y - s / 2, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, .7 + z * .7, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    }
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], cell = cells.has(k);
      if (p.x < -5 || p.x > W + 5 || p.y > H + 5) continue;
      const l = cell ? Math.max(.4, p.p) : p.p * .45;
      if (l > .2) { const s = 26 * l * p.s * .7; c.globalAlpha = l * dim(p.x, p.y) * .8; c.drawImage(glow, p.x - s / 2, p.y - s / 2, s, s); }
      c.globalAlpha = cell ? Math.min(1, p.a * 1.7) : p.a; c.fillStyle = '#e4eaff'; c.beginPath(); c.arc(p.x, p.y, cell ? p.s * 1.7 : p.s * .85, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }

  function draw(dt) {
    c.clearRect(0, 0, W, H);
    sheet();
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (paused || !visible || document.hidden) { last = now; return; }
    if (small && now - last < 30) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt * (1 + energy * .8);
    const k = Math.min(1, dt * 7), ox = m.x, oy = m.y;
    m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.on += (m.want - m.on) * Math.min(1, dt * 4);
    // moving the mouse pushes the whole wave along in the same direction
    if (m.on > .05) { flowX -= (m.x - ox) * .0016; flowZ -= (m.y - oy) * .0022; energy = Math.min(1.5, energy + Math.hypot(m.x - ox, m.y - oy) * .004); }
    energy *= Math.exp(-dt * 1.6);
    draw(dt);
  }
  const area = canvas.parentElement;
  area.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect(); m.tx = e.clientX - b.left; m.ty = e.clientY - b.top;
    if (m.on < .05) { m.x = m.tx; m.y = m.ty; } m.want = 1;
  });
  for (const n of ['pointerleave', 'pointercancel']) area.addEventListener(n, () => m.want = 0);
  const seen = new IntersectionObserver(e => visible = e[0].isIntersecting); seen.observe(canvas);
  const sized = new ResizeObserver(size); sized.observe(area);
  document.fonts?.ready.then(size);
  size(); requestAnimationFrame(tick);
  return { pause(p) { paused = p; } };
}
