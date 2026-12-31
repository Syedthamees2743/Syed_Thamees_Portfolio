import React from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import App from "./App.jsx";
import { setLenis } from "./lib/scroll.js";
import { armWatchdog, armRefresh } from "./lib/reveal.js";
import "./styles.css";
import "./styles-a.css";
import "./styles-b.css";
import "./styles-c.css";
import "./styles-d.css";

gsap.registerPlugin(ScrollTrigger);

/* Avoid ScrollTrigger refresh storms when the mobile URL bar
   hides/shows (fires resize without changing layout width). */
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- Lenis — buttery smooth scrolling ----------
   Synced with GSAP's ticker so ScrollTrigger stays perfect.
   Touch devices keep their native momentum scrolling.       */
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!REDUCED) {
  const lenis = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.6,
  });
  setLenis(lenis);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

createRoot(document.getElementById("root")).render(<App />);

/* settle-time refresh + the invisible-content watchdog */
armRefresh();
armWatchdog();
