/* Banner: hard rods (k-mers) depositing on and evaporating from a square lattice, at three activities z.
   To show other phases, change z in PANELS below: a larger z gives a higher density.
   Each move clears the horizontal rods of one row, or the vertical rods of one column, and refills it
   with its exact equilibrium weight at activity z. The refilling is rejection-free, so the dense phase
   also moves. Periodic boundaries. */
const KMERS = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  return class {
    constructor(L, k, z) {
      this.L = L; this.k = k;
      this.site = new Uint8Array(L * L);   // 0 empty, 1 horizontal, 2 vertical; + 2 on the first site of a rod
      this.count = [0, 0, 0];              // rods of each direction
      this.setZ(z);
    }
    setZ(z) {   // put[n] = chance that the first site of an open stretch of n sites starts a rod
      const { L, k } = this, r = new Float64Array(L + 1).fill(1); this.put = new Float64Array(L + 1);
      for (let n = k; n <= L; n++) {   // Omega(n) = Omega(n-1) + z Omega(n-k), kept as ratios so nothing overflows
        let q = z; for (let j = n - k + 1; j < n; j++) q /= r[j];
        r[n] = 1 + q; this.put[n] = q / r[n];
      }
      let q = k * z; for (let j = L - k + 1; j < L; j++) q /= r[j];
      this.ring = q / (1 + q);   // chance that a given site of an empty ring is covered
    }
    line(dir, at) {   // dir 1: row, dir 2: column
      const { L, k, site, put } = this, step = dir === 1 ? 1 : L, base = dir === 1 ? at * L : at, own = dir, first = dir + 2;
      let wall = -1;
      for (let j = 0; j < L; j++) {
        const p = base + j * step, v = site[p];
        if (v === own || v === first) { if (v === first) this.count[dir]--; site[p] = 0; } else if (v) wall = j;
      }
      const rod = j => { for (let a = 0; a < k; a++) site[base + (j + a) % L * step] = a ? own : first; this.count[dir]++; };
      const fill = (j, n) => { while (n >= k) if (Math.random() < put[n]) { rod(j % L); j += k; n -= k; } else { j++; n--; } };
      if (wall < 0) {
        const o = rnd(L);
        if (Math.random() < this.ring) { rod(o); fill(o + k, L - k); } else fill(o + 1, L - 1);
        return;
      }
      for (let j = 1, n = 0; j <= L; j++) if (site[base + (wall + j) % L * step]) { if (n >= k) fill(wall + j - n, n); n = 0; } else n++;
    }
    remove(x, y) {   // the rod that covers a site, if any
      const { L, k, site } = this, v = site[y * L + x]; if (!v) return;
      const dir = v > 2 ? v - 2 : v, at = n => dir === 1 ? y * L + (x + n + L) % L : (y + n + L) % L * L + x;
      let b = 0; while (site[at(b)] !== dir + 2) b--;
      for (let a = 0; a < k; a++) site[at(b + a)] = 0;
      this.count[dir]--;
    }
    run(lines) { for (; lines > 0; lines--) this.line(1 + rnd(2), rnd(this.L)); }
    density() { return this.k * (this.count[1] + this.count[2]) / this.L ** 2; }
    order() { const [, a, b] = this.count; return a + b ? Math.abs(a - b) / (a + b) : 0; }
  };
})();
if (typeof document !== "undefined" && document.getElementById("phases")) {
  const PANELS = [{ z: .7, name: "Isotropic" }, { z: 7, name: "Nematic", orders: true }, { z: 800, name: "Dense disordered" }];
  const K = 7, SIZE = 70, GAP = 16;   // rod length; sites per side (a multiple of K); space between panels
  const cv = document.getElementById("phases"), g = cv.getContext("2d"), btn = document.getElementById("pause"), again = document.getElementById("empty"), info = document.getElementById("phase-info");
  info.innerHTML = PANELS.map(p => `<div><b>${p.name}</b><span></span></div>`).join("");
  const text = info.querySelectorAll("span");
  let side = 0, on = !matchMedia("(prefers-reduced-motion: reduce)").matches, pen = null, frame = 0;

  const start = () => PANELS.forEach(p => { p.s = new KMERS(SIZE, K, p.z); p.fast = !!p.orders; });
  const draw = () => {
    const w = cv.clientWidth, d = devicePixelRatio; if (!w) return;
    side = (w - 2 * GAP) / 3; cv.style.height = side + "px";
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(side * d)) { cv.width = Math.round(w * d); cv.height = Math.round(side * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, side);
    const a = side / SIZE, m = a * .14;   // site width, and the gap that separates rods
    PANELS.forEach(({ s }, q) => {
      const X = q * (side + GAP);
      g.save(); g.beginPath(); g.rect(X, 0, side, side); g.clip(); g.fillStyle = "#fffdf7"; g.fillRect(X, 0, side, side);
      for (const dir of [1, 2]) {
        g.fillStyle = dir === 1 ? "#d1495b" : "#00798c"; g.beginPath();
        for (let p = 0; p < s.site.length; p++) if (s.site[p] === dir + 2) {
          const i = p % SIZE, j = (p - i) / SIZE, long = K * a - 2 * m, thin = a - 2 * m;
          for (const c of (dir === 1 ? i : j) > SIZE - K ? [0, SIZE] : [0])   // a rod across the edge is drawn on both sides
            dir === 1 ? g.rect(X + (i - c) * a + m, j * a + m, long, thin) : g.rect(X + i * a + m, (j - c) * a + m, thin, long);
        }
        g.fill();
      }
      g.restore();
    });
    if (frame % 6 === 0) PANELS.forEach(({ s }, q) => text[q].textContent = `ρ = ${s.density().toFixed(2)}   Q = ${s.order().toFixed(2)}`);
  };
  const wipe = () => {   // evaporate the rods under the pointer
    const q = Math.floor(pen[0] / (side + GAP)), s = PANELS[q] && PANELS[q].s; if (!s) return;
    const a = side / SIZE, x = Math.floor((pen[0] - q * (side + GAP)) / a), y = Math.floor(pen[1] / a), R = 7;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R && x + i >= 0 && x + i < SIZE && y + j >= 0 && y + j < SIZE) s.remove(x + i, y + j);
  };
  const label = () => { btn.textContent = on ? "Pause" : "Play"; again.textContent = "Start from empty"; };
  const at = e => { const r = cv.getBoundingClientRect(); pen = [e.clientX - r.left, e.clientY - r.top]; wipe(); draw(); };
  btn.onclick = () => { on = !on; label(); };
  again.onclick = () => { start(); on = true; frame = 0; label(); draw(); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); at(e); };
  cv.onpointermove = e => { if (pen) at(e); };
  cv.onpointerup = cv.onpointercancel = () => pen = null;
  const step = () => {
    frame++;
    for (const p of PANELS) {
      if (p.orders) p.fast = p.s.order() < (p.fast ? .8 : .5);   // aligning is slow, so run fast until most rods agree
      if (!p.fast || frame < 40) { p.s.run(frame < 40 ? 6 : 4); continue; }
      const t = performance.now(); let n = 0; while (n++ < 60 && performance.now() - t < 9 && p.s.order() < .8) p.s.run(2 * SIZE);
    }
  };
  label(); start();
  if (!on) for (const p of PANELS) for (let n = 0; n < (p.orders ? 3000 : 60) && !(p.orders && p.s.order() > .8); n++) p.s.run(2 * SIZE);   // reduced motion: show a settled picture
  draw();
  const size = new ResizeObserver(draw); size.observe(cv); cv.watch = size;
  setInterval(() => { if (on && !pen && cv.clientWidth && !document.hidden) { step(); draw(); } }, 40);
}
if (typeof module !== "undefined") module.exports = KMERS;
