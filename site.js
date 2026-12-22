/* Turns content.js into the page. You do not need to edit this file. */
{
const S = SETTINGS, root = document.documentElement, $ = id => document.getElementById(id);
root.dataset.palette = S.palette || "sand";
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Small Markdown reader: headings, bullets, paragraphs, bold, italic, links, photos, {{interactive}}. */
const inline = t => esc(t)
  .replace(/\[((?:\[[^\]]*\]|[^\[\]])+)\]\(((?:https?:|mailto:)[^)\s]+|[\w.\/-]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/\*(.+?)\*/g, "<em>$1</em>");
const markdown = src => {
  const out = []; let kind = "", buf = [];
  const flush = () => {
    if (kind === "ul") out.push(`<ul>${buf.map(b => `<li>${inline(b)}</li>`).join("")}</ul>`);
    if (kind === "p") out.push(`<p>${inline(buf.join(" "))}</p>`);
    if (kind === "photos") out.push(`<div class="gallery">${buf.join("")}</div>`);
    kind = ""; buf = [];
  };
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim(), h = line.match(/^(##+)\s+(.*)/), li = line.match(/^[-*]\s+(.*)/);
    const box = line.match(/^\{\{([\w-]+)\}\}$/);
    const pic = line.match(/^!\[(.*?)\]\((.+)\)$/);
    if (pic) { if (kind !== "photos") flush(); kind = "photos"; buf.push(`<button type="button" data-caption="${esc(pic[1])}"><img src="${esc(pic[2])}" alt="${esc(pic[1]) || "Photograph"}" loading="lazy"></button>`); }
    else if (box) { flush(); out.push(`<div data-widget="${box[1]}"></div>`); }
    else if (h) { flush(); const n = Math.min(h[1].length, 3); out.push(`<h${n}>${inline(h[2])}</h${n}>`); }
    else if (li) { if (kind !== "ul") flush(); kind = "ul"; buf.push(li[1]); }
    else if (!line) { if (kind === "p") flush(); }
    else if (kind === "photos") { flush(); kind = "p"; buf.push(line); }
    else if (kind === "ul") buf[buf.length - 1] += " " + line;
    else { kind = "p"; buf.push(line); }
  }
  flush();
  return out.join("");
};

const pages = PAGES.replace(/<!--[\s\S]*?-->/g, "").split(/^#[ \t]+/m).slice(1).map(p => {
  const [title, ...rest] = p.split(/\r?\n/);
  return { title: title.trim(), id: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"), html: markdown(rest.join("\n")) };
});

const figure = (id, alt, text, extra) => `<figure class="banner"><canvas id="${id}" role="img" aria-label="${alt}"></canvas>
  <figcaption><span>${text}</span><span class="pair"><button id="${extra}" type="button"></button><button id="pause" type="button">Pause</button></span></figcaption></figure>`;
const banner = S.banner === "phases" ? figure("phases", "Simulation of hard rods on a square lattice at three densities: isotropic, nematic and dense disordered",
    "Rods 7 sites long deposit on and evaporate from a lattice, with only hard-core exclusion. Red rods are horizontal, blue are vertical. ρ is the covered fraction and Q the alignment. Drag to clear a patch.", "empty")
    .replace("<canvas", '<div id="phase-info"></div><canvas')
  : S.banner === "disks" ? figure("disks", "Event-chain Monte Carlo simulation of hard disks",
    "Event-chain Monte Carlo for hard disks. Colour is the local orientation projected on the global order Ψ. Drag to launch a chain.", "density")
    .replace("<canvas", '<div class="scale"><span id="disk-info"></span><span class="bar-scale">−1 <i></i> 1</span></div><canvas')
  : S.banner === "cubes" ? figure("cubes", "Simulation of a fully packed lozenge tiling that looks like stacked cubes",
    "Fully packed lozenges on a triangular lattice, seen as stacked cubes. Press and drag to pile cubes up, then watch entropy flatten them.", "cube-dir")
  : S.banner === "rods" ? figure("rods", "Simulation of hard rods and k-NN particles sharing a square lattice",
    "Hard rods and k-NN particles sharing a lattice. Click or drag to clear a patch and watch it refill.", "k-next")
  : S.banner && S.banner !== "none" ? `<div class="banner"><img src="${esc(S.banner)}" alt=""></div>` : "";

$("page").innerHTML = `
<header>${S.header === "none" ? "" : '<canvas id="sky" aria-hidden="true"></canvas>'}
<div class="wrap"><h1><a href="#${pages[0].id}">${esc(S.name)}</a></h1><p class="sub">${inline(S.subtitle)}</p></div>
<div class="bar"><div class="wrap"><nav aria-label="Pages">${pages.map(p => `<a href="#${p.id}">${esc(p.title)}</a>`).join("")}</nav>
${S.header === "none" ? "" : '<div class="sky"><button id="sky-name" type="button" title="Show the next animation"></button><button id="sky-pause" type="button"></button></div>'}</div></div></header>
<main class="wrap">${pages.map((p, i) => `<div class="tab" id="tab-${p.id}">${i ? "" : banner}
  <div class="${i ? "" : "about"}"><div class="text">${p.html}</div>${!i && S.photo ? `<img class="photo" src="${esc(S.photo)}" alt="${esc(S.name)}">` : ""}</div></div>`).join("")}</main>
<footer class="wrap"><span>${esc(S.footer)}</span><button id="mode" type="button"></button></footer>`;

/* Tabs */
const show = () => {
  const cur = pages.find(p => "#" + p.id === location.hash) || pages[0];
  pages.forEach(p => $("tab-" + p.id).hidden = p !== cur);
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + cur.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = cur === pages[0] ? S.name : `${cur.title} – ${S.name}`;
  scrollTo(0, 0);
};
addEventListener("hashchange", show);

/* Photos: click one to see it large; arrow keys or the buttons move through the gallery. */
const shots = [...document.querySelectorAll(".gallery button")];
if (shots.length) {
  const view = document.createElement("dialog"); let at = 0;
  view.className = "view"; view.setAttribute("aria-label", "Photo viewer");
  view.innerHTML = '<img alt=""><div><span></span><button type="button">Previous</button><button type="button">Next</button><button type="button">Close</button></div>';
  document.body.append(view);
  const [back, next, close] = view.querySelectorAll("button"), big = view.querySelector("img");
  const go = n => { at = (n + shots.length) % shots.length; const i = shots[at].querySelector("img"); big.src = i.src; big.alt = i.alt; view.querySelector("span").textContent = shots[at].dataset.caption; };
  back.hidden = next.hidden = shots.length < 2;
  shots.forEach((b, n) => b.onclick = () => { go(n); view.showModal(); });
  back.onclick = () => go(at - 1); next.onclick = () => go(at + 1); close.onclick = () => view.close();
  view.onclick = e => { if (e.target === view) view.close(); };
  view.onkeydown = e => { if (shots.length > 1 && e.key === "ArrowLeft") go(at - 1); if (shots.length > 1 && e.key === "ArrowRight") go(at + 1); };
}

/* Gallery rows: choose the breaks so that every row fills the width at a similar height, uncropped. */
document.querySelectorAll(".gallery").forEach(box => {
  const items = [...box.children], GAP = 10, HIGH = 260;
  const arrange = () => {
    const w = box.clientWidth, n = items.length; if (!w) return;
    if (innerWidth <= 640) return items.forEach(b => b.style.cssText = "");
    const r = items.map(b => { const i = b.firstChild; return i.naturalWidth ? i.naturalWidth / i.naturalHeight : 4 / 3; });
    const best = [0], from = [0], high = [0];   // best[j]: lowest cost of laying out the first j photos
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (let i = j - 1, sum = 0; i >= 0; i--) {
        sum += r[i]; const h = (w - GAP * (j - i - 1)) / sum, cost = best[i] + Math.log(h / HIGH) ** 2;
        if (cost < best[j]) { best[j] = cost; from[j] = i; high[j] = h; }
      }
    }
    for (let j = n; j > 0; j = from[j]) { const h = Math.min(high[j], 1.6 * HIGH); for (let i = from[j]; i < j; i++) items[i].style.cssText = `flex:none;height:${h}px;width:${Math.floor(r[i] * h * 100) / 100 - .02}px`; }
  };
  items.forEach(b => b.firstChild.addEventListener("load", arrange));
  const size = new ResizeObserver(arrange); size.observe(box); box.watch = size;
});

/* Light and dark. data-mode holds this site's own choice and wins over
   data-theme, which a page that embeds the site may set. */
const system = matchMedia("(prefers-color-scheme: dark)");
const dark = () => (root.dataset.mode || root.dataset.theme || (system.matches ? "dark" : "light")) === "dark";
const label = () => { $("mode").textContent = dark() ? "Light mode" : "Dark mode"; };
if (S.mode === "light" || S.mode === "dark") root.dataset.mode = S.mode;
try { const t = localStorage.getItem("mode"); if (t) root.dataset.mode = t; } catch {}
$("mode").onclick = () => {
  root.dataset.mode = dark() ? "light" : "dark";
  try { localStorage.setItem("mode", root.dataset.mode); } catch {}
};
const themes = new MutationObserver(label); themes.observe(root, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
system.addEventListener("change", label);

show();
label();
}
