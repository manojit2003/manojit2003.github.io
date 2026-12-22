/* Banner on the first page: fully packed lozenges on a triangular lattice, seen as stacked cubes.
   Every site carries a height h. Along the three lattice directions e1, e2, e3 the height changes
   by +1, or by -2 across the short diagonal of a lozenge. A Monte Carlo move picks a site and a
   sign at random and changes h by 3 (adds or removes one cube) if these rules still hold, so all
   tilings are equally likely and only entropy acts. */

const CUBES = (() => {
  const rnd = n => Math.floor(Math.random() * n), mod = (a, b) => ((a % b) + b) % b;
  return class {
    constructor(Q, R) {
      this.Q = Q; this.R = R;
      this.h = Int32Array.from({ length: Q * R }, (_, i) => { const q = i % Q, r = Math.floor(i / Q); return mod(Math.floor(q / 2) - r + q, 3); });
      // six neighbours of every site: +e1, +e2, +e3, -e1, -e2, -e3 (-1 where there is none)
      this.nb = Array.from({ length: Q * R }, (_, i) => {
        const q = i % Q, r = Math.floor(i / Q), o = q & 1;
        return [[q, r - 1], [q + 1, r + o], [q - 1, r + o], [q, r + 1], [q - 1, r - 1 + o], [q + 1, r - 1 + o]]
          .map(([a, b]) => a < 0 || b < 0 || a >= Q || b >= R ? -1 : b * Q + a);
      });
    }
    can(i, up) {
      const { h, nb } = this, n = nb[i];
      for (let k = 0; k < 3; k++) {
        const a = n[k], b = n[k + 3];
        if (a >= 0 && h[a] - h[i] !== (up ? 1 : -2)) return false;
        if (b >= 0 && h[i] - h[b] !== (up ? -2 : 1)) return false;
      }
      return true;
    }
    step() { const i = rnd(this.h.length), up = Math.random() < .5; if (this.can(i, up)) this.h[i] += up ? 3 : -3; }
    // Pile up (or dig out) cubes at the given sites only.
    push(sites, up) { for (const i of sites) if (this.can(i, up)) this.h[i] += up ? 3 : -3; }
  };
})();

if (typeof document !== "undefined" && document.getElementById("cubes")) {
  const cv = document.getElementById("cubes"), g = cv.getContext("2d"), btn = document.getElementById("pause"), dig = document.getElementById("cube-dir");
  const A = 15, DX = A * Math.sqrt(3) / 2;   // lattice spacing in pixels
  let s, Q = 0, R = 0, col, up = true, pen = null, on = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colour = v => { cv.style.color = `var(${v})`; return getComputedStyle(cv).color; };
  const X = i => (i % Q - 1) * DX, Y = i => (Math.floor(i / Q) - 2 + (i % Q & 1) / 2) * A;

  const pile = (x, y, r, rounds) => {
    const sites = []; for (let i = 0; i < s.h.length; i++) if ((X(i) - x) ** 2 + (Y(i) - y) ** 2 < r * r) sites.push(i);
    while (rounds--) s.push(sites, up);
  };
  const draw = () => {
    const cw = cv.clientWidth, ch = cv.clientHeight, r = devicePixelRatio;
    if (!cw) return;
    if (cv.width !== Math.round(cw * r) || cv.height !== Math.round(ch * r)) { cv.width = Math.round(cw * r); cv.height = Math.round(ch * r); }
    const q = Math.ceil(cw / DX) + 4, n = Math.ceil(ch / A) + 5;
    if (q !== Q || n !== R) {
      Q = q; R = n; s = new CUBES(Q, R);
      for (let i = 0; i < 400 * Q * R; i++) s.step();
      // open with a few piles of cubes, which then melt away
      for (const f of cw > 600 ? [.2, .52, .84] : [.5]) pile(cw * f, ch * .55, ch * .36, 14);
    }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, cw, ch);
    let mean = 0; for (const h of s.h) mean += h; mean /= s.h.length;
    g.lineWidth = .9; g.lineJoin = "round";
    for (let i = 0; i < s.h.length; i++) for (let k = 0; k < 3; k++) {
      const n = s.nb[i], b = n[k];
      if (b < 0 || s.h[b] - s.h[i] !== -2) continue;
      const c = n[3 + (k + 1) % 3], d = n[3 + (k + 2) % 3];
      if (c < 0 || d < 0) continue;
      g.beginPath(); g.moveTo(X(i), Y(i)); g.lineTo(X(c), Y(c)); g.lineTo(X(b), Y(b)); g.lineTo(X(d), Y(d)); g.closePath();
      g.globalAlpha = 1; g.fillStyle = col[k]; g.fill();
      // high ground lighter, low ground darker
      const z = Math.max(-1, Math.min(1, (s.h[i] - 1 - mean) / 26));
      g.globalAlpha = Math.abs(z) * .5; g.fillStyle = z > 0 ? "#fff" : "#000"; g.fill();
      g.globalAlpha = .55; g.strokeStyle = col[3]; g.stroke();
    }
    g.globalAlpha = 1;
  };
  const theme = () => { col = ["--third", "--up", "--across", "--bg"].map(colour); draw(); };
  const label = () => { btn.textContent = on ? "Pause" : "Play"; dig.textContent = up ? "Pile up" : "Dig"; };
  btn.onclick = () => { on = !on; label(); };
  dig.onclick = () => { up = !up; label(); };
  const at = e => { const r = cv.getBoundingClientRect(); pen = [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); at(e); pile(...pen, 75, 5); draw(); };
  cv.onpointermove = e => { if (pen) at(e); };
  cv.onpointerup = cv.onpointercancel = () => pen = null;
  label(); theme();
  const size = new ResizeObserver(draw); size.observe(cv);
  const mode = new MutationObserver(theme); mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);
  setInterval(() => {
    if (!s || !cv.clientWidth || document.hidden || (!on && !pen)) return;
    if (on) for (let i = 0; i < s.h.length; i++) s.step();
    if (pen) pile(...pen, 75, 4);
    draw();
  }, 50);
}
if (typeof module !== "undefined") module.exports = CUBES;
