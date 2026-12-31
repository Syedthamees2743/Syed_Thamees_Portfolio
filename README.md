# Syed Thameesudeen — Portfolio v5 (React + Vite + GSAP + Lenis)

Cinematic single-page portfolio: **Python Django Full Stack Developer — Kochi**.
Built with **React 18 + Vite + GSAP (ScrollTrigger + MotionPath) + Lenis** smooth scrolling.

> **v5 — "EVERYTHING REIMAGINED" edition.** Every section was redesigned from
> scratch with new styles, new 3D animations, new text and light effects —
> desktop AND mobile. The ID-card intro and landing stay as loved.

## 4 Signature Palettes (with dark + light modes)

Switch palettes from the **dots button** in the navbar — the choice is remembered
in `localStorage`, and every palette has a matching dark and light theme.

| Palette | Mood | Dark base | Primary accent | Secondary accent |
| --- | --- | --- | --- | --- |
| **Ember** (default) | warm noir · ember orange | `#0b0908` | `#ff6a3c` ember | amber gold |
| **Sapphire** | midnight tech-luxury | `#070a14` | `#5b8cff` electric blue | `#43d9c7` aqua mist |
| **Amethyst** | plum noir elegance | `#0e0913` | `#b78ce8` amethyst violet | `#f2a0be` orchid rose |
| **Emerald** | emerald noir + brass | `#071110` | `#3fd69b` living emerald | `#d8b56a` warm brass |

## What's inside (v5)

- **Intro — ID Issuance** (unchanged, as loved) — the intro IS the ID card:
  it flies in from deep 3D space, a scanner beam develops the photo, the name
  punches in, the barcode stamps, the card spins a full 360°, a VERIFIED seal
  slams on — then it launches at the camera and the site opens.
- **Landing — The 3D ID Badge** (unchanged, as loved) — a physical developer
  badge floating in 3D: lanyard slot, live photo, holo seal, barcode, and a
  single primary call to action: the **resume download** (the only one on the
  site). Tracks your cursor on laptops; floats and sheens on phones. Tap to flip.
- **About — The Holo Dossier** — a declassified hologram file: the portrait
  floats in a 3D holo plate with targeting brackets, an endless scanning beam
  and shimmer; the kicker **decodes itself** with a scramble effect; stat
  plates **flip down** in 3D and count up; focus rows are wired like a circuit
  (a light line draws into each node); the milestone route has **parallax ghost
  years** drifting at their own depth; the education seal carries a rotating
  light sweep. A huge conic **lighthouse beam** rotates behind everything.
- **Experience — The Flight Recorder** — the internship read as a recovered
  black box: a mission-brief card that **tilts toward your cursor** with a
  live glare and runway strip, a glowing spine that draws itself as you scroll,
  log-entry cards swinging out of depth with **huge parallax ghost numbers**,
  the impact report sealed inside **THE BLACK BOX** (rotating conic light
  border), and the education flight plan on blueprint grid.
- **Tech — The Circuit Lab** — **laptops:** a real 3D printed circuit board,
  tilted into the screen: every technology is an IC package standing on the
  PCB with pin legs; copper traces (with solder pads) connect related chips
  and **light pulses travel the routes forever**; hover a chip — it lifts out
  of its socket, its traces run hot and the oscilloscope dossier prints on
  the right; the whole board tilts toward your cursor. **Phones:** THE 3D
  DEAL RACK — a full-3D coverflow of DIMM cards with generous spacing; swipe
  or let it auto-rotate, tap any card to glide it home and print its dossier.
- **Work — The Deck** (10 cards) — the scroll-dealt ACE stack with a fresh
  skin: every card carries a **ghost serial number**, a light edge along its
  top, and a **sheen sweep** every time it deals to the front; elements reveal
  with 3D flips. Same replay engine, zero hang.
- **Certs — The Graduate Book, Center Stage** — the book is the hero and it
  stays **perfectly centered, closed AND open**: the leather cover swings a
  true 180° around its spine while the book slides so the **spine lands dead
  center** — a full two-page spread (endpaper left, certificate right). The
  certificate prints line by line, a **wax seal pops on**, a warm lamp glows
  above, gold shimmer sweeps the embossed cover, dust motes drift in the
  lamplight and the contact shadow widens as it opens. Phones get the same
  swing at a reading angle with the page centered and full-width.
- **Contact — The Beacon Array** — five channel beacons standing in a real 3D
  arc (outer bays tilted inward and set deeper), each with a pulsing lamp and
  a **light cone that ignites on hover**; the S/T core breathes behind them.
  Phones: the same beacons as full-width signal rows with 3D swing-ins.
- **Arcade — DINO RUN** — the classic Chrome offline runner, T-Rex edition:
  pure black & white, a paper strip across the **full viewport width**, the
  pixel T-Rex (solid ink, correct body alignment), pixel cacti clusters and
  flap-framed pterodactyls at speed. SPACE / ↑ / click / tap to jump; best
  distance is remembered; the loop fully stops off-screen.
- **Resume** — exactly **one** download, on the landing.
- **Bulletproof reveals** — per-element 3D triggers everywhere (nothing is a
  flat box on any screen), refresh-on-everything and a **watchdog that
  force-shows anything that could ever get stuck invisible**.
- TypeScript, Git and Netlify are on the board (18 systems total).

## Run it locally

Requires **Node.js 18+** (https://nodejs.org).

```bash
# 1. install dependencies (first time only)
npm install

# 2. start the dev server
npm run dev
```

Open the printed URL (usually http://localhost:5173).

## Build for production

```bash
npm run build     # outputs dist/
npm run preview   # serves the production build locally
```

The build uses relative paths (`base: './'`), so `dist/` also works when
opened directly from disk or dropped onto any static host
(Netlify / Vercel / GitHub Pages).

## Project structure

```
├── index.html                  fonts + pre-paint theme/palette bootstrap
└── src/
    ├── main.jsx                entry — Lenis + ScrollTrigger sync + refresh safety
    ├── App.jsx                 composition
    ├── styles.css              design system (4 palettes × dark/light + deck + finale)
    ├── styles-a.css            intro + hero (3D ID badge) + navbar buttons
    ├── styles-b.css            about (holo dossier) + experience (flight recorder)
    ├── styles-c.css            tech (circuit lab / 3D deal rack)
    ├── styles-d.css            certs (graduate book) + contact (beacon array) + arcade
    ├── data.js                 ← edit all content here (profile, tech, certs)
    ├── lib/
    │   ├── device.js           device detection + scramble helpers
    │   ├── scroll.js           Lenis facade (smooth scrollTo + nav offset)
    │   └── reveal.js           hardened scroll-reveal system + watchdog
    ├── assets/images/          portrait + project media + resume PDF
    └── components/
        ├── BackgroundFX.jsx    aurora + constellation canvas (palette-aware)
        ├── CursorFX.jsx        comet cursor + ribbon trail (palette-aware)
        ├── Intro.jsx           badge-verify boot sequence
        ├── Navbar.jsx          glass nav + menu + theme + palette
        ├── Hero.jsx            THE 3D ID BADGE landing (single resume CTA)
        ├── About.jsx           the holo dossier
        ├── Experience.jsx      the flight recorder
        ├── Tech.jsx            circuit lab (PCB) / 3D deal rack (mobile)
        ├── WorkDeck.jsx        scroll-dealt deck (both screens)
        ├── Certs.jsx           the graduate book — center stage
        ├── DinoGame.jsx        DINO RUN — canvas T-Rex runner
        └── Contact.jsx         the beacon array + finale
```

## Notes

- **Smooth scrolling**: Lenis drives the wheel on desktop; touch devices keep
  native momentum. All anchor jumps route through Lenis with a navbar-clearing
  offset — every section lands exactly right.
- **Theme + palette toggles**: buttery circular reveal (View Transitions API)
  with a color cross-fade fallback; both choices persist in `localStorage`.
  The graduate book keeps its physical cream paper and leather in both themes.
- **Performance**: the game loop stops off-screen, the circuit pulses and idle
  scans pause off-section, no per-frame loops outside the canvas, capped DPR,
  `ignoreMobileResize` for ScrollTrigger, rAF-throttled trackers — smooth
  scrolling everywhere.
- Honours `prefers-reduced-motion`.
- Custom cursor runs on pointer-fine devices only.
