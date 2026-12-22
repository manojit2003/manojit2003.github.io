/* =====================================================================
   EDIT THIS FILE TO CHANGE YOUR WEBSITE. You never need to open the others.

   SETTINGS are the short values just below: change the words between "quotes".
   PAGES are the plain text further down. Each "# Title" line starts a new
   page with its own tab in the menu. Inside a page:

     ## Heading            a section heading
     ### Heading           a smaller heading
     - text                a bullet point
     **bold**  *italic*    [link text](https://address)
     ![caption](name.jpg)  a photo; photos on lines together form a gallery
     blank line            starts a new paragraph
     {{ising}}             the interactive Ising model (delete the line to remove it)
     <!-- text -->         hidden note, not shown on the site

   Do not use the backtick character ` in the pages: it marks where they end.
   ===================================================================== */

const SETTINGS = {
  name:     "Manojit Kapat",
  subtitle: "Integrated PhD student, The Institute of Mathematical Sciences, Chennai",
  photo:    "photo.jpg",            // put photo.jpg in this folder and write "photo.jpg"
  palette:  "sand",        // colours: "sand", "sky", "lavender", "mint" or "teal"
  mode:     "light",       // first view: "light", "dark" or "auto" (follow the visitor's device)
  header:   "auto",        // animation behind your name: "auto" (all in turn), "growth", "mft", "thermo", "hexagons", "walks" or "none"
  banner:   "phases",      // "phases" (hard rods at three densities), "disks" (event-chain Monte Carlo), "cubes" (live lozenge tiling), "rods" (live hard rods and k-NN particles), "none", or a picture such as "banner.jpg"
  footer:   "Last updated December 2026",
};

const PAGES = String.raw`

# About Me

I am an Integrated PhD student in theoretical physics at [The Institute of Mathematical Sciences](https://www.imsc.res.in), Chennai. I work in statistical and computational physics. My current research is on phase transitions and critical behaviour in constrained lattice models, such as hard rods and k-mers, which I study with Monte Carlo methods.

I completed my M.Sc. in Theoretical Physics at IMSc in 2026 and my B.Sc. in Physics at Ramakrishna Mission Vivekananda Centenary College, Rahara, in 2024.

**Research interests:** statistical physics, computational physics, hard-rod systems, percolation, critical phenomena, phase transitions, large deviations, disordered systems, spin glasses, condensed matter physics, complex systems and nonequilibrium statistical mechanics.

**Email:** [manojitk@imsc.res.in](mailto:manojitk@imsc.res.in), [manojitacademic@gmail.com](mailto:manojitacademic@gmail.com)

<!-- To show profile links, put your addresses in the next line and move it below this note.
**Links:** [arXiv](https://arxiv.org/a/...), [Google Scholar](https://scholar.google.com/...), [GitHub](https://github.com/...)
-->


# Research

<!-- To add papers, fill in these lines and move them below this note.
## Papers and preprints

- M. Kapat and R. Rajesh, *Title of the paper*, preprint (2027). [[arXiv](https://arxiv.org/abs/...)]
-->

## Interactive: watch a phase transition

This is a live Ising model of 65,536 spins, each pointing up or down, shown in two colours. Drag the temperature through the critical point Tc and watch order appear or melt away. You can also draw on the lattice with your mouse or finger.

{{ising}}

The dot on the graph is the simulation, and the curve is the exact solution for an infinite lattice. Quench drops random spins to a low temperature, so that domains form and grow. Flip a cluster makes one Wolff cluster move. The dynamics is Metropolis Monte Carlo with periodic boundaries.

## Current project

### Critical behaviour and phase transitions in constrained lattice models

The Institute of Mathematical Sciences, Chennai.

- Numerical investigation of phase transitions and critical behaviour in lattice hard-rod and k-mer systems.
- Implementation and analysis of Monte Carlo algorithms, including cluster-based and event-chain Monte Carlo methods.
- Investigation of ordering phenomena, phase behaviour and finite-size effects in constrained lattice systems.
- Numerical study of nearest-neighbour exclusion models on two-dimensional lattices.
- Exploration of universality and critical phenomena in systems with geometrical constraints.

## Master’s research project

### Monte Carlo sampling and critical phenomena in hard-rod and Ising systems

The Institute of Mathematical Sciences, Chennai. Supervisor: Prof. R. Rajesh.

- Investigated energy-driven and entropy-driven phase transitions in lattice statistical mechanics models using analytical and numerical approaches.
- Implemented Metropolis, entropic sampling and Wang–Landau Monte Carlo algorithms for studying equilibrium statistical systems.
- Studied critical phenomena, finite-size effects and critical slowing down in one- and two-dimensional Ising models.
- Explored hard-core dimer, trimer and hard-rod systems exhibiting entropy-driven criticality.
- Developed a Monte Carlo retiling algorithm for a fully packed mixed trimer–triangle model on a triangular lattice, maintaining ergodicity and detailed balance.
- Investigated the relationship between particle geometry, excluded-volume constraints, configurational entropy and emergent ordering.


# CV

<!-- To update the PDF, replace the file Manojit-Kapat-CV.pdf in this folder, keeping the same name. -->
A PDF copy of my CV is [here](Manojit-Kapat-CV.pdf).

## Education

- **Integrated PhD in Theoretical Physics**, The Institute of Mathematical Sciences, Chennai, August 2026 to present. Supervisor: Prof. R. Rajesh.
- **M.Sc. in Theoretical Physics**, The Institute of Mathematical Sciences, Chennai, 2024–2026.
- **B.Sc. in Physics**, Ramakrishna Mission Vivekananda Centenary College, Rahara, West Bengal, 2021–2024.

## Research training

- **National Initiative on Undergraduate Science (NIUS)**, Homi Bhabha Centre for Science Education (HBCSE), TIFR, 2021–2022. Theoretical and experimental research training in physics.

## Academic achievements

- **All India Rank 83**, Joint Entrance Screening Test (JEST), 2024.
- **All India Rank 186**, IIT JAM Physics, 2024.
- **Qualified**, TIFR Graduate School Written Examination, 2024.
- **Top 1% national rank**, National Graduate Physics Examination (NGPE), 2024.
- **Qualified**, Stage III Experimental Skills Test, IAPT, IUAC New Delhi, 2024.
- **State topper**, National Graduate Physics Examination (NGPE), 2021.

## Conferences and schools attended

- BSSP XVII, Raman Research Institute (RRI), Bengaluru, 2026.
- 100 Years of Quantum Mechanics, IMSc Chennai, 2025.
- Spring Conference on Solid State Physics, Astrophysics, Nuclear Physics and Particle Physics, 2025.
- IMSc Spring School on High Energy Physics, IMSc Chennai, 2025.
- Trends in Astroparticle and Particle Physics (TAPP), IMSc Chennai, 2024.

## Technical skills

- **Programming languages:** Python, C, C++.
- **Scientific computing:** NumPy, SciPy, Matplotlib.
- **Numerical and simulation methods:** Monte Carlo methods, Metropolis algorithm, Wang–Landau sampling, entropic sampling, finite-size scaling, molecular dynamics, cluster algorithms.
- **Simulation software:** LAMMPS.
- **Scientific documentation:** LaTeX.

## Relevant coursework

Classical mechanics, quantum mechanics, statistical mechanics, electrodynamics, relativistic electrodynamics, quantum field theory, condensed matter physics, computational physics, nonlinear dynamics, stochastic processes and mathematical physics.


# Personal

## Travelling and photography

<!-- To add photos, copy the picture files into this folder and write one line for each, as below.
A new "### Title" line starts another set, such as another trip. -->

### Coorg trip (March 2026)

![Mist in the valley beyond golden grass](coorg-2.jpg)
![Low sun above the hills](coorg-3.jpg)
![Bluebottle butterflies on wet rock](coorg-1.jpg)
![Green footbridge in the forest](coorg-6.jpg)
![Soft leaves against a glowing sky](coorg-4.jpg)
![Red earth road above the mist](coorg-5.jpg)

### Munnar trip (March 2025)

![Glowing horizon above a sea of clouds](munnar-1.jpg)
![Orange sky over misty ridges](munnar-8.jpg)
![A dark peak against the bright horizon](munnar-7.jpg)
![Tree silhouette above the mist](munnar-6.jpg)
![Cloud shadows over the green hills](munnar-2.jpg)
![Lake beside the tea gardens](munnar-3.jpg)
![Trees and mist in a round frame](munnar-4.jpg)
![The group at the top](munnar-9.jpg)
![Up in the hills](munnar-5.jpg)

### Pondicherry trip (January 2025)

![Yellow villa with a long wooden balcony](pondicherry-1.jpg)
![Orange house and a kolam on the street](pondicherry-2.jpg)
![Street lamps along a blue-grey wall](pondicherry-3.jpg)
![Lamp at dusk](pondicherry-4.jpg)
![On a boat ride](pondicherry-5.jpg)

### Hometown (July 2024)

![Boat on the river under a glowing sky](hometown-1.jpg)
![Ripples across the river](hometown-2.jpg)
![Crescent moon above the clouds](hometown-3.jpg)

`;
