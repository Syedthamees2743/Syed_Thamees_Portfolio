/* Tiny scroll facade — lets components trigger smooth scrolls
   through Lenis when it is active, falling back to native
   smooth scrolling otherwise. */
let lenis = null;

export function setLenis(instance) {
  lenis = instance;
  if (typeof window !== "undefined") window.__lenisRef = instance;
}

export function getLenis() {
  return lenis;
}

export function scrollToEl(el, opts = {}) {
  if (!el) return;
  if (lenis) {
    /* clear the floating navbar (sections use 88px scroll-margin
       for native jumps — Lenis needs the offset explicitly) */
    lenis.scrollTo(el, { duration: 1.25, offset: -84, ...opts });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function scrollToTop(opts = {}) {
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.25, ...opts });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
