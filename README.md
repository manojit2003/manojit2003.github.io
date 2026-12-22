# Personal website of Manojit Kapat

| File | What it is |
|---|---|
| `content.js` | **All the text. This is the only file you need to edit.** |
| `style.css` | Colours and layout. The colours are the first lines. |
| `phases.js` | The hard-rod phases banner on the first page. Densities are set by `z` in `PANELS`. |
| `disks.js`, `cubes.js`, `banner.js` | Three other banners: hard-disk event chains, stacked cubes, and hard rods with k-NN particles. |
| `header.js` | The animations behind your name. |
| `ising.js` | The interactive Ising model on the Research page. |
| `index.html`, `site.js` | The page itself. Leave these alone. |

## Preview
Double-click `index.html`. After an edit, save and reload.
If only a short fallback message appears, a quote, comma or backtick is missing in `content.js`; undo the last edit.

## Common edits (all in `content.js`)
The pages are plain text. A `# Title` line starts a page and gives it a tab in the menu.
- **Add a conference or achievement:** add a line starting with `- ` in the right list.
- **Add a page, such as Talks:** write `# Talks` on its own line and put its text below.
- **Add papers or profile links:** ready-made lines are waiting inside the `<!-- ... -->` notes.
- **Update your CV PDF:** replace `Manojit-Kapat-CV.pdf`, keeping the same file name.
- **Add photographs:** copy the pictures into this folder and add one line for each under `# Personal`, such as `![Tea garden](tea-garden.jpg)`. Pictures about 1600 pixels wide load quickly.
- **Change your photo:** replace `photo.jpg` with a square picture of the same name, or set `photo: ""` to hide it. It appears as a circle beside your introduction.
- **Change the colours:** set `palette:` to `"sand"`, `"sky"`, `"lavender"`, `"mint"` or `"teal"`.
- **Open in dark mode:** set `mode:` to `"dark"`, or `"auto"` to follow each visitor's device.
- **Change the header animation:** set `header:` to `"auto"`, `"growth"`, `"mft"` (macroscopic fluctuation theory), `"thermo"` (stochastic thermodynamics), `"hexagons"` (hard hexagons), `"walks"` or `"none"`.
- **Change the banner:** set `banner:` to `"phases"`, `"disks"`, `"cubes"`, `"rods"`, `"none"` or a picture file name.

## Put it online free with GitHub Pages
1. On GitHub, create a public repository named `YOUR-USERNAME.github.io`.
2. Choose **Add file > Upload files**, drop in every file from this folder, and commit.
3. In **Settings > Pages**, set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Your site appears at `https://YOUR-USERNAME.github.io` in a few minutes.

To update it later, open `content.js` on GitHub, click the pencil, edit and commit.
