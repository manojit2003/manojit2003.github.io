/* Interactive two-dimensional Ising model (J = 1, k_B = 1, periodic boundaries).
   It appears wherever content.js has a line saying {{ising}}. */

const ISING = (() => {
  const TC = 2 / Math.log(1 + Math.SQRT2);
  // Exact spontaneous magnetisation of the infinite lattice (Onsager, Yang).
  const exact = T => T < TC ? (1 - Math.sinh(2 / T) ** -4) ** .125 : 0;

  class Lattice {
    constructor(L) { this.L = L; this.s = new Int8Array(L * L).fill(1); }
    fill(up) { this.s.forEach((_, i) => this.s[i] = Math.random() < up ? 1 : -1); }
    // One Metropolis sweep, first one checkerboard sublattice and then the other.
    sweep(T) {
      const { L, s } = this, p4 = Math.exp(-4 / T), p8 = Math.exp(-8 / T);
      for (let c = 0; c < 2; c++) for (let y = 0; y < L; y++) {
        const r = y * L, up = (y ? y - 1 : L - 1) * L, dn = (y < L - 1 ? y + 1 : 0) * L;
        for (let x = (y + c) & 1; x < L; x += 2) {
          const h = s[r + x] * (s[up + x] + s[dn + x] + s[r + (x ? x - 1 : L - 1)] + s[r + (x < L - 1 ? x + 1 : 0)]);
          if (h <= 0 || Math.random() < (h === 2 ? p4 : p8)) s[r + x] = -s[r + x];
        }
      }
    }
    // Grow and flip one Wolff cluster; returns its size.
    wolff(T) {
      const { L, s } = this, p = 1 - Math.exp(-2 / T), i = Math.floor(Math.random() * L * L), v = s[i], todo = [i];
      s[i] = -v;
      let size = 0;
      while (todo.length) {
        const j = todo.pop(), x = j % L, r = j - x; size++;
        for (const n of [r + (x + 1) % L, r + (x + L - 1) % L, (j + L) % (L * L), (j - L + L * L) % (L * L)])
          if (s[n] === v && Math.random() < p) { s[n] = -v; todo.push(n); }
      }
      return size;
    }
    m() { let t = 0; for (const v of this.s) t += v; return t / this.s.length; }
    e() {
      const { L, s } = this; let t = 0;
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) t -= s[y * L + x] * (s[y * L + (x + 1) % L] + s[(y + 1) % L * L + x]);
      return t / s.length;
    }
  }
  return { TC, exact, Lattice };
})();

if (typeof document !== "undefined") document.querySelectorAll('[data-widget="ising"]').forEach(box => {
  const { TC, exact, Lattice } = ISING, L = 256, T0 = 1, T1 = 4;
  box.className = "sim";
  box.innerHTML = `
    <canvas class="field" width="${L}" height="${L}" role="img" aria-label="Live Ising model: up and down spins in two colours"></canvas>
    <div class="panel">
      <label for="is-t">Temperature <output id="is-t-out"></output></label>
      <input id="is-t" type="range" min="${T0}" max="${T1}" step="0.01">
      <div class="buttons"><button type="button" id="is-cold">Cold</button><button type="button" id="is-crit">Critical</button><button type="button" id="is-hot">Hot</button></div>
      <canvas class="plot" role="img" aria-label="Magnetisation against temperature, with the exact curve and the current state"></canvas>
      <label for="is-speed">Speed <output id="is-speed-out"></output></label>
      <input id="is-speed" type="range" min="1" max="12" step="1" value="2">
      <div class="buttons two"><button type="button" id="is-play"></button><button type="button" id="is-quench">Quench</button><button type="button" id="is-wolff">Flip a cluster</button><button type="button" id="is-clear">Align all</button></div>
    </div>
    <p class="status" id="is-status"></p>`;
  const $ = id => box.querySelector("#is-" + id), cv = box.querySelector(".field"), g = cv.getContext("2d"), pl = box.querySelector(".plot"), q = pl.getContext("2d");
  const lat = new Lattice(L), img = g.createImageData(L, L), px = new Uint32Array(img.data.buffer);
  let T = TC, on = !matchMedia("(prefers-reduced-motion: reduce)").matches, trail = [], cols;

  const css = (el, v) => { el.style.color = `var(${v})`; return getComputedStyle(el).color; };
  const pack = c => { const [r, a, b] = c.match(/[\d.]+/g).map(Number); return (255 << 24 | b << 16 | a << 8 | r) >>> 0; };
  const paint = () => {
    const a = pack(cols.up), b = pack(cols.across);
    lat.s.forEach((v, i) => px[i] = v > 0 ? a : b);
    g.putImageData(img, 0, 0);
  };
  const plot = () => {
    if (!pl.clientWidth) return;
    const r = devicePixelRatio, w = pl.clientWidth, h = pl.clientHeight;
    if (pl.width !== Math.round(w * r)) { pl.width = Math.round(w * r); pl.height = Math.round(h * r); }
    q.setTransform(r, 0, 0, r, 0, 0); q.clearRect(0, 0, w, h);
    const l = 26, b = h - 22, X = t => l + (t - T0) / (T1 - T0) * (w - l - 8), Y = m => b - m * (b - 22);
    q.font = '13px "Source Sans 3",system-ui,sans-serif'; q.fillStyle = cols.soft; q.strokeStyle = cols.line; q.lineWidth = 1;
    q.beginPath(); q.moveTo(l, 22); q.lineTo(l, b); q.lineTo(w - 8, b); q.stroke();
    q.setLineDash([4, 4]); q.beginPath(); q.moveTo(X(TC), 22); q.lineTo(X(TC), b); q.stroke(); q.setLineDash([]);
    q.textAlign = "center"; for (const t of [1, 2, 3, 4]) q.fillText(t, X(t) - (t === 4 ? 3 : 0), h - 6);
    q.fillText("Tc", X(TC), 15);
    q.textAlign = "right"; q.fillText("1", l - 6, Y(1) + 5); q.fillText("0", l - 6, Y(0) + 4);
    q.textAlign = "left"; q.fillText("|m|", 2, 13);
    q.strokeStyle = cols.across; q.lineWidth = 2; q.beginPath();
    for (let i = 0; i <= 300; i++) { const t = T0 + (T1 - T0) * i / 300; i ? q.lineTo(X(t), Y(exact(t))) : q.moveTo(X(t), Y(exact(t))); }
    q.stroke();
    q.fillStyle = cols.up;
    trail.forEach(([t, m], i) => { q.globalAlpha = .35 * (i + 1) / trail.length; q.beginPath(); q.arc(X(t), Y(m), 2.5, 0, 7); q.fill(); });
    q.globalAlpha = 1; const m = Math.abs(lat.m()); q.beginPath(); q.arc(X(T), Y(m), 5.5, 0, 7); q.fill();
    const phase = T < TC - .02 ? "Below Tc like spins gather into large ordered domains" : T > TC + .02 ? "Above Tc thermal noise destroys the order" : "At Tc there are clusters of every size";
    $("status").textContent = `${phase}. Magnetisation |m| = ${m.toFixed(2)}.`;
  };
  const show = () => { if (cv.clientWidth) { paint(); plot(); } };
  const theme = () => { cols = { up: css(pl, "--up"), across: css(pl, "--across"), soft: css(pl, "--soft"), line: css(pl, "--line") }; show(); };
  const labels = () => {
    $("t").value = T;
    $("t-out").textContent = `T = ${T.toFixed(2)} (${(T / TC).toFixed(2)} Tc)`;
    $("speed-out").textContent = $("speed").value + ($("speed").value === "1" ? " sweep" : " sweeps") + " per frame";
    $("play").textContent = on ? "Pause" : "Play";
  };
  const heat = t => { T = t; labels(); show(); };
  $("t").oninput = () => heat(+$("t").value);
  $("cold").onclick = () => heat(1.6);
  $("crit").onclick = () => heat(TC);
  $("hot").onclick = () => heat(3.5);
  $("speed").oninput = labels;
  $("play").onclick = () => { on = !on; labels(); };
  // random spins dropped suddenly to low temperature
  $("quench").onclick = () => { lat.fill(.5); trail = []; on = true; heat(1.2); };
  $("wolff").onclick = () => { lat.wolff(T); show(); };
  $("clear").onclick = () => { lat.fill(1); show(); };

  // draw with the mouse or a finger
  let pen = 0;
  const brush = e => {
    const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * L), y = Math.floor((e.clientY - r.top) / r.height * L), R = 14;
    if (!pen) pen = -lat.s[Math.min(L - 1, Math.max(0, y)) * L + Math.min(L - 1, Math.max(0, x))];
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++)
      if (i * i + j * j <= R * R) lat.s[(y + j + 2 * L) % L * L + (x + i + 2 * L) % L] = pen;
    show();
  };
  cv.onpointerdown = e => { pen = 0; cv.setPointerCapture(e.pointerId); brush(e); };
  cv.onpointermove = e => { if (pen) brush(e); };
  cv.onpointerup = cv.onpointercancel = () => pen = 0;

  // start from an equilibrated critical state
  lat.fill(.5); for (let i = 0, n = 0; n < 40 * L * L && i < 5000; i++) n += lat.wolff(TC);
  labels(); theme();
  let tick = 0;
  setInterval(() => {
    if (!on || !cv.clientWidth || document.hidden) return;
    for (let i = 0; i < +$("speed").value; i++) lat.sweep(T);
    if (++tick % 4 === 0) { trail.push([T, Math.abs(lat.m())]); if (trail.length > 120) trail.shift(); plot(); }
    paint();
  }, 40);
  const size = new ResizeObserver(show); size.observe(cv);
  const mode = new MutationObserver(theme); mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);
});
if (typeof module !== "undefined") module.exports = ISING;
