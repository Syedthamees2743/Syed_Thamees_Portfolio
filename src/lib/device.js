/* ============================================================
   DEVICE — one source of truth for device-specific motion.

   The portfolio ships TWO choreographies of every hero / tech
   effect — a pointer-driven one for laptops, a scroll- and
   timer-driven one for touch screens — both fully 3D + light
   FX. Nothing is ever "turned off" on mobile, it is REPLACED
   with an effect that actually suits the hardware.
============================================================ */
export const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export const isMobile = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches;

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Glyph pool for the decode / scramble effects */
export const GLYPHS = "#%&/\\<>*+=~^:;@$?";

/* Scramble a word into an element, converging left → right.
   Pure textContent swaps — works on every device, zero layout
   math, nothing to mis-align. Returns the tween. */
import gsap from "gsap";

export function scrambleTo(el, word, opts = {}) {
  if (!el) return null;
  const dur = opts.dur ?? 0.7;
  const from = el.dataset.word || "";
  const len = Math.max(from.length, word.length);
  const state = { p: 0 };
  return gsap.to(state, {
    p: 1,
    duration: dur,
    ease: "power2.inOut",
    onUpdate: () => {
      const lock = Math.floor(state.p * word.length);
      let out = "";
      for (let i = 0; i < len; i++) {
        if (i < lock) out += word[i] || "";
        else if (i < word.length) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = word;
      el.dataset.word = word;
    },
  });
}

/* Cycle a list of phrases through an element with the scramble
   transition. reduced motion → static first phrase. */
export function scrambleCycle(el, phrases, opts = {}) {
  if (!el || !phrases.length) return null;
  const hold = opts.hold ?? 2.8;
  if (prefersReduced()) {
    el.textContent = phrases[0];
    el.dataset.word = phrases[0];
    return null;
  }
  let i = 0;
  el.textContent = phrases[0];
  el.dataset.word = phrases[0];
  const timer = setInterval(() => {
    i = (i + 1) % phrases.length;
    scrambleTo(el, phrases[i], { dur: opts.dur ?? 0.7 });
  }, (hold + (opts.dur ?? 0.7)) * 1000);
  return () => clearInterval(timer);
}
