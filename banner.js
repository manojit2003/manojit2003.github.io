/* Banner on the first page: hard rods and k-NN particles sharing one square lattice.
   Rods cover K sites in a line. A k-NN particle forbids rods and other particles on its first
   k shells of neighbours, drawn as its pale halo. Grand-canonical Monte Carlo with hard walls:
   random insertions and deletions of both species with Metropolis acceptance. Each species may
   fill at most about half of the lattice, so that neither takes it over. */

const MIX = (() => {
  const R2 = { 1: 1, 2: 2, 3: 4, 4: 5, 5: 8 }, NEXT = { 1: 2, 2: 4, 3: 5, 4: 8, 5: 9 };   // squared distances
  const FULL = { 1: 2, 2: 4, 3: 5, 4: 8, 5: 9 };   // sites per particle at full packing
  const rnd = n => Math.floor(Math.random() * n);
  class Mixture {
    constructor(W, H, k, K = 6) {
      Object.assign(this, { W, H, k, K, Zr: 6, Zp: 30, rods: [], discs: [], born: () => {}, died: () => {} });
      this.rod = new Uint8Array(W * H); this.zone = new Uint8Array(W * H); this.shell = [];
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= R2[k]) this.shell.push([x, y]);
      this.radius = Math.sqrt(NEXT[k]) / 2;
      this.maxDiscs = Math.round((k < 4 ? .33 : .46) * W * H / FULL[k]); this.maxRods = Math.round(.5 * W * H / K);
      this.across = (W - K + 1) * H; this.Mr = this.across + W * (H - K + 1); this.Mp = (W - 2) * (H - 2);
    }
    sites(o) {
      const { W, H, K } = this;
      return o.disc ? this.shell.map(([p, q]) => [o.x + p, o.y + q]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H).map(([x, y]) => y * W + x)
        : Array.from({ length: K }, (_, i) => o.up ? (o.y + i) * W + o.x : o.y * W + o.x + i);
    }
    remove(list, i) {
      const o = list[i], a = o.disc ? this.zone : this.rod;
      this.sites(o).forEach(s => a[s]--); list[i] = list[list.length - 1]; list.pop(); this.died(o);
    }
    step() {
      const { W, H, K } = this, disc = Math.random() < .5, list = disc ? this.discs : this.rods, ZM = disc ? this.Zp * this.Mp : this.Zr * this.Mr;
      if (Math.random() < .5) {
        if (list.length >= (disc ? this.maxDiscs : this.maxRods)) return;
        const o = disc ? { disc, x: 1 + rnd(W - 2), y: 1 + rnd(H - 2) }
          : rnd(this.Mr) < this.across ? { x: rnd(W - K + 1), y: rnd(H), up: 0 } : { x: rnd(W), y: rnd(H - K + 1), up: 1 };
        const s = this.sites(o);
        if (s.some(i => this.rod[i]) || (disc ? this.zone[o.y * W + o.x] : s.some(i => this.zone[i]))) return;
        if (Math.random() >= ZM / (list.length + 1)) return;
        const a = disc ? this.zone : this.rod;
        s.forEach(i => a[i]++); list.push(o); this.born(o);
      } else if (list.length && Math.random() < list.length / ZM) this.remove(list, rnd(list.length));
    }
    // Empty a round patch.
    clear(x, y, r) {
      for (const list of [this.rods, this.discs]) for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i], h = o.disc ? 0 : (this.K - 1) / 2;
        if ((o.x + (o.up ? 0 : h) - x) ** 2 + (o.y + (o.up ? h : 0) - y) ** 2 < r * r) this.remove(list, i);
      }
    }
  }
  return Mixture;
})();

if (typeof document !== "undefined" && document.getElementById("rods")) {
  const cv = document.getElementById("rods"), g = cv.getContext("2d"), btn = document.getElementById("pause"), kBtn = document.getElementById("k-next");
  let k = 5, mix, W = 0, H = 0, going = [], col, on = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cell = 10, LIFE = 450;
  const colour = v => { cv.style.color = `var(${v})`; return getComputedStyle(cv).color; };

  const make = () => {
    mix = new MIX(W, H, k); going = [];
    for (let i = 0; i < 4e5; i++) mix.step();
    mix.born = o => o.t = performance.now();
    mix.died = o => { o.end = performance.now(); going.push(o); };
  };
  const draw = () => {
    if (!cv.clientWidth) return;
    const r = devicePixelRatio, cw = cv.clientWidth, ch = cv.clientHeight, w = Math.max(12, Math.round(cw / cell)), h = Math.max(12, Math.round(ch / cell));
    if (cv.width !== Math.round(cw * r) || cv.height !== Math.round(ch * r)) { cv.width = Math.round(cw * r); cv.height = Math.round(ch * r); }
    if (w !== W || h !== H) { W = w; H = h; make(); }
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H);
    const now = performance.now(), ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
    going = going.filter(o => now - o.end < LIFE);
    // scale: objects grow in and shrink away
    const size = o => o.end ? 1 - ease((now - o.end) / LIFE) : o.t ? ease((now - o.t) / LIFE) : 1;
    const all = [...going, ...mix.rods, ...mix.discs];
    // halos first, then rods, then particles
    for (const o of all) if (o.disc) {
      const s = size(o); g.globalAlpha = .28 * s; g.fillStyle = col.gold;
      g.beginPath();
      for (const [p, q] of mix.shell) g.rect(o.x + .5 + (p - .5) * s, o.y + .5 + (q - .5) * s, s, s);
      g.fill();
    }
    for (const o of all) if (!o.disc) {
      const s = size(o), L = mix.K * s, a = o.x + (o.up ? .13 : (mix.K - L) / 2 + .13), b = o.y + (o.up ? (mix.K - L) / 2 + .13 : .13), lw = o.up ? .74 : L - .26, lh = o.up ? L - .26 : .74;
      if (L < .8) continue;
      g.globalAlpha = s; g.fillStyle = o.up ? col.up : col.across; g.beginPath(); g.roundRect(a, b, lw, lh, .37); g.fill();
      g.globalAlpha = .3 * s; g.fillStyle = "#fff"; g.beginPath(); o.up ? g.roundRect(a + .14, b + .3, .16, lh - .6, .08) : g.roundRect(a + .3, b + .14, lw - .6, .16, .08); g.fill();
    }
    for (const o of all) if (o.disc) {
      const s = size(o), x = o.x + .5, y = o.y + .5, R = mix.radius * .92 * s;
      g.globalAlpha = s; g.fillStyle = col.gold; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      g.globalAlpha = .55 * s; g.strokeStyle = "#fff"; g.lineWidth = .14; g.beginPath(); g.arc(x, y, R * .62, 0, 7); g.stroke();
      g.globalAlpha = .9 * s; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, R * .2, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  };
  const theme = () => { col = { up: colour("--up"), across: colour("--across"), gold: colour("--third") }; draw(); };
  const label = () => { btn.textContent = on ? "Pause" : "Play"; kBtn.textContent = `k = ${k}`; };
  btn.onclick = () => { on = !on; label(); };
  kBtn.onclick = () => { k = k % 5 + 1; label(); make(); draw(); };
  let down = false;
  const wipe = e => { const r = cv.getBoundingClientRect(); mix.clear((e.clientX - r.left) / r.width * W - .5, (e.clientY - r.top) / r.height * H - .5, 4.5); draw(); };
  cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); wipe(e); };
  cv.onpointermove = e => { if (down) wipe(e); };
  cv.onpointerup = cv.onpointercancel = () => down = false;
  label(); theme();
  const size = new ResizeObserver(draw); size.observe(cv);
  const mode = new MutationObserver(theme); mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);
  setInterval(() => {
    if (!mix || !cv.clientWidth || document.hidden || (!on && !going.length)) return;
    if (on) for (let i = 0; i < 1200; i++) mix.step();
    draw();
  }, 40);
}
if (typeof module !== "undefined") module.exports = MIX;
