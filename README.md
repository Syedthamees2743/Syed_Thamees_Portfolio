# Syed Thameesudeen — Portfolio (React + Vite + GSAP + Lenis)

Cinematic single-page portfolio: **Python Django Full Stack Developer — Kochi**.
Built with **React 18 + Vite + GSAP (ScrollTrigger) + Lenis** smooth scrolling.

## 3 Signature Palettes (with dark + light modes)

Switch palettes from the **dots button** in the navbar — the choice is remembered
in `localStorage`, and every palette has a matching dark and light theme.

| Palette | Mood | Dark base | Primary accent | Secondary accent |
| --- | --- | --- | --- | --- |
| **Sapphire** (default) | midnight tech-luxury | `#070a14` | `#5b8cff` electric blue | `#43d9c7` aqua mist |
| **Amethyst** | plum noir elegance | `#0e0913` | `#b78ce8` amethyst violet | `#f2a0be` orchid rose |
| **Emerald** | emerald noir + brass | `#071110` | `#3fd69b` living emerald | `#d8b56a` warm brass |

The background constellation, cursor comet, aurora fields and every surface
color follow the active palette automatically.

## What's inside

- **About** — editorial dossier template: portrait plate with crop ticks,
  drop-cap lead, animated stat counters, bento board with **radial language
  rings**, and a focus index.
- **Experience** — career logbook: sticky role dossier + numbered achievement
  log with a scroll-scrubbed spine, and an impact report card.
- **Tech — The Flip Stack** — every technology is a card that **deals in with
  a 3D flip**; tap any card to rotate it and read the story on the back.
  Filter by Languages / Backend / Frontend / Database / Tools.
- **Bulletproof reveals** — all entrance animations run through a hardened
  reveal system (`src/lib/reveal.js`): scoped triggers, refresh-on-everything
  (fonts/images/load/tab-return) and a **watchdog that force-shows any
  element that could ever get stuck invisible** — the "invisible section"
  mobile bug class is structurally impossible now.
- **Buttery scrolling** — Lenis on desktop, native momentum on touch,
  transform/opacity-only animations, frozen grain + softer blurs on mobile.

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
    ├── styles.css              design system (3 palettes × dark/light + all sections)
    ├── data.js                 ← edit all content here (profile, tech, certs)
    ├── lib/
    │   ├── scroll.js           Lenis facade (smooth scrollTo helpers)
    │   └── reveal.js           hardened scroll-reveal system + watchdog
    ├── assets/images/          portrait + project media
    └── components/
        ├── BackgroundFX.jsx    aurora + constellation canvas (palette-aware)
        ├── CursorFX.jsx        comet cursor + ribbon trail (palette-aware)
        ├── Intro.jsx           boot / ID-card sequence
        ├── Navbar.jsx          glass nav + menu + theme + PALETTE switcher
        ├── Hero.jsx            ID badge landing
        ├── About.jsx           editorial dossier (portrait + stats + rings)
        ├── Experience.jsx      career logbook (dossier + achievement log)
        ├── Tech.jsx            The Flip Stack (3D flip cards)
        ├── WorkDeck.jsx        scroll-dealt ACE card deck (10 panels)
        ├── Certs.jsx           certificate template wall
        └── Contact.jsx         contact + finale
```

## Notes

- **Smooth scrolling**: Lenis drives the wheel on desktop; touch devices keep
  native momentum. All anchor jumps route through Lenis too.
- **Theme + palette toggles**: buttery circular reveal (View Transitions API)
  with a color cross-fade fallback; both choices persist in `localStorage`.
- **Performance**: no per-frame loops in the tech section, lighter
  constellation field + capped DPR on mobile, frozen grain animation on
  phones, `ignoreMobileResize` for ScrollTrigger — smooth scrolling everywhere.
- Every section animation **replays each time it scrolls into view**.
- Honours `prefers-reduced-motion`.
- Custom cursor runs on pointer-fine devices only.
