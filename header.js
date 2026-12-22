/* Animated header: surface growth, macroscopic fluctuation theory,
   stochastic thermodynamics, hard hexagons and random walks.
   Choose what it shows with "header" in content.js. */
{
const cv = document.getElementById("sky"), name = document.getElementById("sky-name"), pause = document.getElementById("sky-pause");
if (cv) {
  const g = cv.getContext("2d"), rnd = n => Math.floor(Math.random() * n);
  let W, H, C, scene, at = 0, age = 0, on = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colour = v => { cv.style.color = `var(${v})`; return getComputedStyle(cv).color; };

  const SCENES = {
    // Ballistic deposition: a falling particle sticks to the first neighbour it touches.
    growth: () => {
      const s = 4, n = Math.ceil(W / s), rows = Math.ceil(H / s), h = new Int32Array(n);
      let t = 0, base = 0;
      const drop = () => {
        const i = rnd(n);
        h[i] = Math.max(h[i] + 1, h[(i + 1) % n], h[(i + n - 1) % n]);
        g.fillStyle = Math.floor(t++ / (n * 7)) % 5 === 4 ? C.warm : C.tints[Math.floor(t / (n * 7)) % 5 % 3];
        g.fillRect(i * s, H - (h[i] - base) * s, s - 1, s - 1);
      };
      const step = k => {
        for (let i = 0; i < n * k; i++) drop();
        // follow the surface once it is high enough
        const mean = h.reduce((a, b) => a + b, 0) / n - base, up = Math.floor(mean - rows * .4);
        if (up > 0) {
          const r = cv.width / W;
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "copy";
          g.drawImage(cv, 0, Math.round(up * s * r)); g.restore(); base += up;
        }
      };
      for (let i = 0; i < 60; i++) step(.5);
      return { step: () => step(.09) };
    },
    // Macroscopic fluctuation theory: density profiles of the symmetric exclusion process
    // held between two reservoirs. Particles hop at rate 1 in each direction if the next
    // site is empty; each line is the smoothed density along the system at a later time.
    mft: () => {
      const s = 6, n = Math.ceil(W / s) + 1, N = 2 * n, ra = .15, rb = .85, gap = 10, A = H * .42, rows = [];
      const site = Uint8Array.from({ length: N }, (_, i) => Math.random() < ra + (rb - ra) * (i + .5) / N);
      const evolve = time => {
        for (let k = time * (N + 1); k > 0; k--) {
          const i = rnd(N + 1);   // bond i joins sites i - 1 and i; the end bonds touch the reservoirs
          if (i === 0) site[0] = Math.random() < ra;
          else if (i === N) site[N - 1] = Math.random() < rb;
          else { const t = site[i]; site[i] = site[i - 1]; site[i - 1] = t; }
        }
      };
      const R = 18, ker = Array.from({ length: 2 * R + 1 }, (_, j) => Math.exp(-((j - R) ** 2) / 72)), sum = ker.reduce((a, b) => a + b);
      const profile = () => Array.from({ length: n }, (_, i) => ker.reduce((t, w, j) => { const k = 2 * i + j - R; return t + w * (k < 0 ? ra : k >= N ? rb : site[k]); }, 0) / sum);
      let shift = 0;
      const draw = () => {
        g.clearRect(0, 0, W, H); g.lineWidth = 1.4; g.lineJoin = "round";
        rows.forEach((p, i) => {
          const y0 = H + A * .5 - (rows.length - 1 - i) * gap - shift;
          g.beginPath(); p.forEach((v, j) => j ? g.lineTo(j * s, y0 - A * v) : g.moveTo(0, y0 - A * v));
          g.strokeStyle = (rows.length + total - i) % 6 ? C.tints[2] : C.warm; g.stroke();
          g.lineTo(W, H); g.lineTo(0, H); g.fillStyle = C.band; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1;
        });
      };
      let total = 0;
      const add = () => { evolve(48); rows.push(profile()); total++; if (rows.length > (H + A) / gap + 2) rows.shift(); };
      evolve(1500); while (total < (H + A) / gap) add();
      draw();
      return { step: () => { shift += .4; if (shift >= gap) { shift -= gap; add(); } draw(); } };
    },
    // Stochastic thermodynamics: a colloid in a harmonic trap (stiffness 1, kT = 1, friction 1)
    // that starts in equilibrium and is dragged at constant speed. Each falling line is the work
    // W done so far along one trajectory, and its end point joins the histogram. The curve is
    // the exact Gaussian with variance 2<W>, which obeys P(W) / P(-W) = exp(W).
    thermo: () => {
      const M = 160, T = 4, dt = T / M, mean = 2, v = Math.sqrt(mean / (T - 1 + Math.exp(-T)));
      const a = Math.exp(-dt), noise = Math.sqrt(1 - a * a), bin = .5, lo = -8, bins = new Float64Array(48);
      const base = H - document.querySelector(".bar").offsetHeight, unit = W / 15, zero = W * (W > 700 ? .45 : .36), X = w => zero + w * unit;
      const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
      const run = () => {
        let y = gauss(), w = 0; const p = [0];   // y: position measured from the trap centre
        for (let i = 0; i < M; i++) { const z = -v + (y + v) * a + noise * gauss(); w -= v * (y + z) / 2 * dt; y = z; p.push(w); }
        return p;
      };
      let total = 0, tick = 0, live = [];
      const land = w => { const b = Math.floor((w - lo) / bin); if (b >= 0 && b < bins.length) bins[b]++; total++; };
      const top = base * .5 / .2, P = w => Math.exp(-((w - mean) ** 2) / (4 * mean)) / Math.sqrt(4 * Math.PI * mean);
      const draw = () => {
        g.clearRect(0, 0, W, H);
        bins.forEach((c, b) => {
          const w = lo + b * bin, h = c / total / bin * top;
          g.fillStyle = w < 0 ? C.warm : C.tints[2]; g.globalAlpha = .75;
          g.fillRect(X(w) + 1, base - h, bin * unit - 2, h + H - base);
        });
        g.lineJoin = "round"; g.lineWidth = 1.5;
        for (const q of live) {
          const n = Math.min(M, q.age * 3), end = q.p[n];
          g.globalAlpha = Math.max(0, n < M ? .9 : .9 - (q.age * 3 - M) / 90);
          g.strokeStyle = g.fillStyle = end < 0 ? C.warm : C.light;
          g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(X(q.p[i]), base * i / M); g.stroke();
          g.beginPath(); g.arc(X(end), base * n / M, 3.4, 0, 7); g.fill();
        }
        g.globalAlpha = 1; g.strokeStyle = g.fillStyle = C.on; g.lineWidth = 1.6;
        g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, base - P((x - zero) / unit) * top); g.stroke();
        g.setLineDash([3, 5]); g.lineWidth = 1; g.beginPath(); g.moveTo(zero, 0); g.lineTo(zero, base); g.stroke(); g.setLineDash([]);
        if (W > 900) {
          g.font = '15px "Source Sans 3",system-ui,sans-serif'; g.textAlign = "left"; g.fillText("W = 0", zero + 8, base - 8);
          g.textAlign = "right"; g.fillText("P(W) / P(\u2212W) = exp(W / kT)", W - 24, 28);
        }
      };
      const step = () => {
        if (tick++ % 4 === 0) live.push({ p: run(), age: 0 });
        for (const q of live) if (++q.age === Math.ceil(M / 3)) land(q.p[M]);
        live = live.filter(q => q.age * 3 < M + 80);
      };
      for (let i = 0; i < 1500; i++) land(run()[M]);
      for (let i = 0; i < 90; i++) step();
      draw();
      return { step: () => { step(); draw(); }, run };
    },
    // Hard hexagons (Baxter's model): particles on a triangular lattice that may not sit on
    // neighbouring sites, so each one owns a hexagon. Grand-canonical Monte Carlo with periodic
    // boundaries. The activity z swings across the critical value (11 + 5 sqrt 5) / 2 = 11.09:
    // below it the hexagons are disordered, above it one of three sublattices (colours) wins locally.
    hexagons: () => {
      const a = 13, nx = 3 * Math.ceil(W / a / 3 + 1), ny = 6 * Math.ceil(H / (a * .866) / 6 + .3), n = nx * ny;
      const full = new Uint8Array(n), grown = new Float32Array(n), near = [], sub = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const x = i % nx, y = Math.floor(i / nx), o = y & 1, at = (p, q) => ((q + ny) % ny) * nx + (p + nx) % nx;
        near.push([at(x + 1, y), at(x - 1, y), at(x + o, y + 1), at(x + o - 1, y + 1), at(x + o, y - 1), at(x + o - 1, y - 1)]);
        sub[i] = (((x - (y - o) / 2 - y) % 3) + 3) % 3;
      }
      const sweep = (z, k = 1) => {
        for (let q = n * k; q > 0; q--) {
          const i = rnd(n), v = near[i];
          if (Math.random() < .5) {   // insert or remove
            if (full[i]) { if (Math.random() * z < 1) full[i] = 0; }
            else if (!v.some(j => full[j]) && Math.random() < z) full[i] = 1;
          } else if (full[i]) {   // hop to a neighbouring site
            const j = v[rnd(6)]; full[i] = 0;
            if (near[j].some(m => full[m])) full[i] = 1; else full[j] = 1;
          }
        }
      };
      let clock = 0;
      const z = () => clock % 330 < 250 ? 45 : 3;   // order, then melt
      const draw = () => {
        g.clearRect(0, 0, W, H);
        for (const [c, colour] of [C.tints[2], C.warm, C.light].entries()) {
          g.fillStyle = colour; g.beginPath();
          for (let i = 0; i < n; i++) if (sub[i] === c && grown[i] > .04) {
            const y = Math.floor(i / nx), X = (i % nx + (y & 1) / 2 - 1) * a, Y = (y - 1) * a * .866, R = a * .9 * grown[i];
            for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3; k ? g.lineTo(X + R * Math.cos(t), Y + R * Math.sin(t)) : g.moveTo(X + R, Y); }
            g.closePath();
          }
          g.fill();
        }
      };
      const ease = f => { for (let i = 0; i < n; i++) grown[i] += (full[i] - grown[i]) * f; };
      sweep(3, 20); sweep(45, 60); ease(1); draw(); clock = 60;
      return { step: () => { clock++; sweep(z(), .5); ease(.22); draw(); }, sweep, density: () => full.reduce((p, q) => p + q, 0) / n, full, near };
    },
    // Two-dimensional random walks with Gaussian-like steps.
    walks: () => {
      const N = Math.max(8, Math.round(W / 90)), M = 500, all = [];
      for (let i = 0; i < N; i++) all.push({ p: [[Math.random() * W, Math.random() * H]], c: [C.light, C.warm, C.tints[2], C.light][i % 4] });
      const move = w => {
        const [x, y] = w.p[w.p.length - 1], d = () => (Math.random() + Math.random() + Math.random() - 1.5) * 9;
        let v = y + d(); if (v < 0) v = -v; if (v > H) v = 2 * H - v;
        w.p.push([x + d(), v]); if (w.p.length > M) w.p.shift();
      };
      const draw = () => {
        g.clearRect(0, 0, W, H); g.lineWidth = 1.3; g.lineJoin = "round";
        for (const w of all) {
          g.strokeStyle = g.fillStyle = w.c;
          for (let a = 0; a < w.p.length - 1; a += 50) {
            g.globalAlpha = .15 + .75 * a / M; g.beginPath();
            w.p.slice(a, a + 51).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
          }
          g.globalAlpha = 1; const [x, y] = w.p[w.p.length - 1]; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
          if (x < -40 || x > W + 40) w.p = [[Math.random() * W, Math.random() * H]];
        }
      };
      for (let i = 0; i < 350; i++) all.forEach(move);
      draw();
      return { step: () => { all.forEach(move); draw(); } };
    },
  };
  const NAMES = { growth: "Surface growth", mft: "Macroscopic fluctuation theory", walks: "Random walks", thermo: "Stochastic thermodynamics", hexagons: "Hard hexagons on a lattice" };
  const list = SCENES[SETTINGS.header] ? [SETTINGS.header] : Object.keys(SCENES);

  const begin = () => {
    const r = devicePixelRatio; W = cv.clientWidth; H = cv.clientHeight;
    if (!W) return;
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    C = { tints: ["--tint1", "--tint2", "--tint3"].map(colour), light: colour("--glow"), warm: colour("--warm"), band: colour("--band"), on: colour("--onsoft") };
    scene = SCENES[list[at]](); age = 0;
    name.textContent = NAMES[list[at]];
  };
  const next = () => {
    age = 0; cv.style.opacity = 0;
    setTimeout(() => { at = (at + 1) % list.length; begin(); cv.style.opacity = 1; }, 500);
  };
  const label = () => pause.textContent = on ? "Pause" : "Play";
  name.onclick = next; name.disabled = list.length < 2;
  pause.onclick = () => { on = !on; label(); };
  label(); begin();
  setInterval(() => {
    if (!on || document.hidden || !scene || scrollY > cv.clientHeight + 40) return;
    scene.step();
    if (++age > 24 * 25 && list.length > 1) next();
  }, 40);
  const size = new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) begin(); }); size.observe(cv);
  const mode = new MutationObserver(begin); mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", begin);
}
}
