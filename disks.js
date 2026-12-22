/* Banner on the first page: event-chain Monte Carlo for hard disks in a periodic box.
   One disk moves in a straight line until it touches another, which then carries on in the
   same direction, until the chain has covered a fixed total length. Every move is accepted.
   Each disk is drawn as its Voronoi cell. Colour is its local orientation psi6 projected on the
   global orientation Psi: blue is aligned with Psi, red is opposite, white is in between. */

const DISKS = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  return class {
    constructor(W, H, N, r) {
      Object.assign(this, { W, H, N, r }); this.x = new Float64Array(N); this.y = new Float64Array(N);
      // start on a stretched triangular lattice
      const ny = 2 * Math.max(1, Math.round(Math.sqrt(N * H / W * 2 / Math.sqrt(3)) / 2)), nx = Math.ceil(N / ny);
      for (let i = 0; i < N; i++) { const b = Math.floor(i / nx); this.x[i] = (i % nx + (b & 1) / 2 + .25) * W / nx; this.y[i] = (b + .5) * H / ny; }
      this.grid();
    }
    grid() {   // cells at least one diameter wide
      this.nx = Math.max(5, Math.floor(this.W / (2 * this.r))); this.ny = Math.max(5, Math.floor(this.H / (2 * this.r)));
      this.cx = this.W / this.nx; this.cy = this.H / this.ny;
      this.cells = Array.from({ length: this.nx * this.ny }, () => []); this.home = new Int32Array(this.N);
      for (let i = 0; i < this.N; i++) { this.home[i] = this.cell(i); this.cells[this.home[i]].push(i); }
    }
    cell(i) { return Math.min(this.ny - 1, Math.floor(this.y[i] / this.cy)) * this.nx + Math.min(this.nx - 1, Math.floor(this.x[i] / this.cx)); }
    near(i, R, f) {   // call f(j, dx, dy) for the disks in the cells up to R away
      const { nx, ny, W, H } = this, a = this.home[i] % nx, b = Math.floor(this.home[i] / nx);
      for (let q = -R; q <= R; q++) for (let p = -R; p <= R; p++)
        for (const j of this.cells[(b + q + ny) % ny * nx + (a + p + nx) % nx]) if (j !== i) {
          let dx = this.x[j] - this.x[i], dy = this.y[j] - this.y[i];
          if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
          if (dy > H / 2) dy -= H; else if (dy < -H / 2) dy += H;
          f(j, dx, dy);
        }
    }
    put(i, x, y, later) {   // place disk i, wrapped into the box, and update its cell
      this.x[i] = (x + this.W) % this.W; this.y[i] = (y + this.H) % this.H;
      const c = this.cell(i), h = this.home[i];
      if (c !== h && !later) { const l = this.cells[h]; l[l.indexOf(i)] = l[l.length - 1]; l.pop(); this.cells[c].push(i); this.home[i] = c; }
    }
    // Move disk i along the unit vector (u, v) by at most `max`, or until it touches another.
    advance(i, u, v, max) {
      const D = 4 * this.r * this.r; let d = Math.min(max, this.cx, this.cy), hit = -1, gap = 0;
      this.near(i, 2, (j, dx, dy) => {
        const s = dx * u + dy * v; if (s <= 0) return;
        const t = dx * v - dy * u, k = D - t * t; if (k <= 0) return;
        const c = Math.max(0, s - Math.sqrt(k)); if (c < d) { d = c; hit = j; gap = s - c; }
      });
      this.put(i, this.x[i] + u * d, this.y[i] + v * d);
      return { d, hit, gap };
    }
    chain(len) {   // returns the summed distance between disks at contact, used for the pressure
      let i = rnd(this.N), left = len, sum = 0; const u = rnd(2), v = 1 - u;
      while (left > 1e-9) { const e = this.advance(i, u, v, left); left -= e.d; if (e.hit >= 0) { i = e.hit; sum += e.gap; } }
      return sum;
    }
    // Swell the disks to radius r in small steps: push overlapping pairs apart, then run chains.
    swell(r, runs = 1) {
      while (this.r < r) {
        this.r = Math.min(r, this.r * 1.03); this.grid();
        for (let n = 0, clash = true; clash; n++) {
          if (n > 3000) return false;
          clash = false;
          for (let i = 0; i < this.N; i++) this.near(i, 1, (j, dx, dy) => {
            dx = this.x[j] - this.x[i]; dy = this.y[j] - this.y[i];
            dx -= Math.round(dx / this.W) * this.W; dy -= Math.round(dy / this.H) * this.H;
            const d = Math.hypot(dx, dy) || 1e-9, o = 2 * this.r - d; if (o <= 0) return;
            clash = true; const m = (o / 2 * 1.02 + 1e-7) / d;
            this.put(i, this.x[i] - dx * m, this.y[i] - dy * m, true); this.put(j, this.x[j] + dx * m, this.y[j] + dy * m, true);
          });
          this.grid();
        }
        for (let k = 0; k < this.N * runs / 6; k++) this.chain(12 * r);
      }
      return true;
    }
    /* Voronoi cell of disk i, found by clipping a square with the bisector to each nearby disk.
       Leaves the corners (relative to the disk) in this.px, this.py and returns their number.
       this.a, this.b hold the local order psi6, averaged over the Voronoi neighbours. */
    voronoi(i) {
      const w = 2.4 * this.r, R = 16.5 * this.r * this.r;
      let X = [-w, w, w, -w], Y = [-w, -w, w, w], O = [-1, -1, -1, -1], far = 2 * w * w; const seen = [];
      this.near(i, 2, (j, dx, dy) => {
        const s = dx * dx + dy * dy; if (s > R || s / 4 >= far) return;
        const k = seen.push(dx, dy) / 2 - 1, n = X.length, h = s / 2, X2 = [], Y2 = [], O2 = [];
        for (let p = 0; p < n; p++) {   // O[p] is the neighbour across the edge from corner p to p + 1
          const q = (p + 1) % n, f = X[p] * dx + Y[p] * dy - h, e = X[q] * dx + Y[q] * dy - h;
          if (f <= 0) { X2.push(X[p]); Y2.push(Y[p]); O2.push(O[p]); }
          if (f <= 0 !== e <= 0) { const t = f / (f - e); X2.push(X[p] + t * (X[q] - X[p])); Y2.push(Y[p] + t * (Y[q] - Y[p])); O2.push(f <= 0 ? k : O[p]); }
        }
        X = X2; Y = Y2; O = O2; far = 0; for (let p = 0; p < X.length; p++) far = Math.max(far, X[p] * X[p] + Y[p] * Y[p]);
      });
      let a = 0, b = 0, m = 0;
      for (const k of O) if (k >= 0) {
        const x = seen[2 * k], y = seen[2 * k + 1], s = x * x + y * y, c = (x * x - y * y) / s, d = 2 * x * y / s;   // angle doubled, then tripled
        a += c * (c * c - 3 * d * d); b += d * (3 * c * c - d * d); m++;
      }
      this.a = m ? a / m : 0; this.b = m ? b / m : 0; this.px = X; this.py = Y;
      return X.length;
    }
  };
})();

if (typeof document !== "undefined" && document.getElementById("disks")) {
  const cv = document.getElementById("disks"), g = cv.getContext("2d"), btn = document.getElementById("pause"), dBtn = document.getElementById("density"), info = document.getElementById("disk-info");
  const RHO = [.68, .7, .72, .73], R0 = 4.5;
  // red-white-blue scale for the projection, from -1 to 1
  const STOPS = ["67001f", "b2182b", "d6604d", "f4a582", "fddbc7", "f7f7f7", "d1e5f0", "92c5de", "4393c3", "2166ac", "053061"].map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
  const LEVELS = 48, SCALE = Array.from({ length: LEVELS }, (_, i) => { const t = i / (LEVELS - 1) * 10, k = Math.min(9, Math.floor(t)); return `rgb(${[0, 1, 2].map(c => Math.round(STOPS[k][c] + (STOPS[k + 1][c] - STOPS[k][c]) * (t - k))).join()})`; });
  let s, W = 0, H = 0, at = 1, trail = null, drag = null, on = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  const radius = () => Math.sqrt(RHO[at] * W * H / (Math.PI * s.N));
  const make = () => {   // partly melt a crystal at packing fraction 0.64, then compress it
    const N = Math.round(.73 * W * H / (Math.PI * R0 * R0));
    s = new DISKS(W, H, N, Math.sqrt(.64 * W * H / (Math.PI * N)));
    for (let k = 0; k < N / 4; k++) s.chain(12 * s.r);
    s.swell(radius(), .1);
  };
  const draw = () => {
    const cw = cv.clientWidth, ch = cv.clientHeight, p = devicePixelRatio; if (!cw) return;
    if (cv.width !== Math.round(cw * p) || cv.height !== Math.round(ch * p)) { cv.width = Math.round(cw * p); cv.height = Math.round(ch * p); }
    if (cw !== W || ch !== H) { W = cw; H = ch; trail = drag = null; make(); }
    const N = s.N, A = new Float64Array(N), B = new Float64Array(N), X = [], Y = []; let a = 0, b = 0;
    for (let i = 0; i < N; i++) { s.voronoi(i); a += A[i] = s.a; b += B[i] = s.b; X.push(s.px); Y.push(s.py); }
    const m = Math.hypot(a, b) || 1, fills = Array.from({ length: LEVELS }, () => new Path2D()), M = 2.5 * s.r, z = 1 - .3 / s.r;   // cells drawn slightly small on a dark ground, which leaves the outlines
    for (let i = 0; i < N; i++) {
      const t = (A[i] * a + B[i] * b) / m, f = fills[Math.round((Math.max(-1, Math.min(1, t)) + 1) / 2 * (LEVELS - 1))], x = s.x[i], y = s.y[i], P = X[i], Q = Y[i];
      for (const u of x < M ? [0, W] : x > W - M ? [0, -W] : [0]) for (const v of y < M ? [0, H] : y > H - M ? [0, -H] : [0])
        { for (let k = 0; k < P.length; k++) k ? f.lineTo(x + u + z * P[k], y + v + z * Q[k]) : f.moveTo(x + u + z * P[0], y + v + z * Q[0]); f.closePath(); }
    }
    g.setTransform(p, 0, 0, p, 0, 0); g.globalAlpha = 1; g.fillStyle = "#10141c"; g.fillRect(0, 0, W, H);
    fills.forEach((f, k) => { g.fillStyle = SCALE[k]; g.fill(f); });
    if (trail) {
      g.lineJoin = "round"; g.globalAlpha = Math.min(1, trail.life / 20);
      for (const [c, w] of [["#10141c", 5], ["#ffd84a", 2.6]]) {
        g.strokeStyle = c; g.lineWidth = w; g.beginPath();
        trail.path.forEach(([x, y], k) => { const q = trail.path[k - 1]; q && Math.abs(q[0] - x) < W / 2 && Math.abs(q[1] - y) < H / 2 ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (drag) { g.lineCap = "round"; for (const [c, w] of [["#10141c", 6], ["#ffd84a", 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s.x[drag.i], s.y[drag.i]); g.lineTo(drag.x, drag.y); g.stroke(); } g.lineCap = "butt"; }
    info.textContent = `η = ${(Math.PI * s.r * s.r * N / (W * H)).toFixed(3)}   |Ψ| = ${(m / N).toFixed(2)}   ${N.toLocaleString("en")} disks`;
  };
  const label = () => { btn.textContent = on ? "Pause" : "Play"; dBtn.textContent = `Density ${RHO[at].toFixed(2)}`; };
  btn.onclick = () => { on = !on; label(); };
  dBtn.onclick = () => {   // change the density of the running system
    at = (at + 1) % RHO.length; label(); if (!s) return;
    const r = radius(); if (r > s.r) s.swell(r, .2); else { s.r = r; s.grid(); } draw();
  };
  const where = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => {
    if (!s) return;
    const [x, y] = where(e); let i = 0, m = Infinity;
    for (let j = 0; j < s.N; j++) { const d = (s.x[j] - x) ** 2 + (s.y[j] - y) ** 2; if (d < m) { m = d; i = j; } }
    cv.setPointerCapture(e.pointerId); trail = null; drag = { i, x, y }; draw();
  };
  cv.onpointermove = e => { if (drag) { [drag.x, drag.y] = where(e); draw(); } };
  cv.onpointerup = () => {   // run the launched chain, a little per frame
    if (!drag) return;
    const dx = drag.x - s.x[drag.i], dy = drag.y - s.y[drag.i], d = Math.hypot(dx, dy), pull = d > 8;
    trail = { i: drag.i, u: pull ? dx / d : 1, v: pull ? dy / d : 0, left: pull ? 40 + d : 80, life: 45, path: [[s.x[drag.i], s.y[drag.i]]] };
    drag = null; on = true; label();
  };
  cv.onpointercancel = () => drag = null;
  const follow = () => {
    for (let n = 0; n < 14 && trail.left > 1e-9; n++) {
      const e = s.advance(trail.i, trail.u, trail.v, trail.left); trail.left -= e.d;
      trail.path.push([s.x[trail.i], s.y[trail.i]]);
      if (e.hit >= 0) { trail.i = e.hit; trail.path.push([s.x[e.hit], s.y[e.hit]]); }
    }
    if (trail.left <= 1e-9 && --trail.life <= 0) trail = null;
  };
  label();
  let tick = 40;
  const loop = () => {
    const t = performance.now();
    if (on && !drag && s && cv.clientWidth && !document.hidden) {
      if (trail && trail.left > 1e-9) follow();   // the background waits while a launched chain runs
      else { if (trail) follow(); for (let k = 0; k < s.N / 60; k++) s.chain(12 * s.r); }
      draw();
    }
    setTimeout(loop, Math.max(12, tick - (performance.now() - t)));
  };
  setTimeout(() => { draw(); const size = new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) draw(); }); size.observe(cv); cv.watch = size; loop(); }, 60);
}
if (typeof module !== "undefined") module.exports = DISKS;
