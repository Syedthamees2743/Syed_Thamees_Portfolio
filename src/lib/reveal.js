import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   REVEAL — bulletproof scroll-entrance system.

   Why this exists: classic fromTo + toggleActions entrances can
   leave elements stuck at opacity:0 on mobile when trigger
   positions go stale (URL-bar resizes, late images, fonts).
   This helper:

   1. Applies the hidden state with gsap.set() (never CSS, so a
      JS failure can never permanently hide content).
   2. Uses onEnter / onLeaveBack callbacks (evaluated correctly
      on every ScrollTrigger.refresh()).
   3. Tags every animated element with [data-rv] so the global
      watchdog can force-show anything that is inside the
      viewport yet still invisible for over a second — the
      "invisible certificates" bug class becomes impossible.
============================================================ */

/* Create one reveal entrance inside a component scope.
   entries: array of
   { sel, from, to, trigger?, start? }
   - sel     : selector (scoped to `scope`)
   - from    : hidden state (object)
   - to      : gsap vars (duration, stagger, ease…)
   - trigger : selector for the scroll trigger (defaults to first
               match of sel)
   - start   : default "top 86%"                                   */
export function reveal(scope, entries, opts = {}) {
  if (!scope) return;
  const doc = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  entries.forEach((e) => {
    const targets = gsap.utils.toArray(e.sel, scope);
    if (!targets.length) return;
    const trigEl = (e.trigger && scope.querySelector(e.trigger)) || targets[0];

    if (doc) return; // reduced motion → leave content fully visible

    gsap.set(targets, { ...e.from, willChange: "transform, opacity" });
    targets.forEach((t) => t.setAttribute("data-rv", "1"));

    const tl = gsap.timeline({ paused: true });
    tl.to(targets, {
      ...e.to,
      onComplete: () => gsap.set(targets, { clearProps: "willChange" }),
    });

    ScrollTrigger.create({
      trigger: trigEl,
      start: e.start || "top 86%",
      onEnter: () => tl.play(0),
      onEnterBack: () => tl.play(0),
      onLeaveBack: () => tl.pause(0),
    });
  });
}

/* ============================================================
   REVEAL EACH — per-element variant.

   Why: `reveal()` ties ONE trigger to a whole group (trigger =
   container). In a tall single-column mobile layout every card
   below the fold then animates while still off-screen — the user
   scrolls down and finds them already static ("no animation on
   mobile" bug). This variant gives EVERY element its own
   ScrollTrigger + timeline, so each item performs its entrance
   the moment it personally enters the viewport.

   entries: array of
   { sel, from, to, start?, cls? }
   - cls : class added to the element on enter / removed on
           leaveBack (drives one-shot CSS effects like shine)
============================================================ */
export function revealEach(scope, entries) {
  if (!scope) return;
  const doc = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  entries.forEach((e) => {
    const targets = gsap.utils.toArray(e.sel, scope);
    if (!targets.length) return;
    if (doc) {
      if (e.cls) targets.forEach((t) => t.classList.add(e.cls));
      return; // reduced motion → content visible, CSS fx still ok
    }

    targets.forEach((t) => {
      gsap.set(t, { ...e.from, willChange: "transform, opacity" });
      t.setAttribute("data-rv", "1");

      const tl = gsap.timeline({ paused: true });
      tl.to(t, {
        ...e.to,
        onComplete: () => gsap.set(t, { clearProps: "willChange" }),
      });

      ScrollTrigger.create({
        trigger: t,
        start: e.start || "top 88%",
        onEnter: () => {
          if (e.cls) t.classList.add(e.cls);
          tl.play(0);
        },
        onEnterBack: () => {
          if (e.cls) t.classList.add(e.cls);
          tl.play(0);
        },
        onLeaveBack: () => {
          if (e.cls) t.classList.remove(e.cls);
          tl.pause(0);
        },
      });
    });
  });
}

/* Counter helper — animates a number inside [data-count]. */
export function revealCounters(scope, sel, triggerSel) {
  if (!scope) return;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const els = gsap.utils.toArray(sel, scope);
  if (!els.length) return;
  if (REDUCED) {
    els.forEach((el) => (el.textContent = el.dataset.count));
    return;
  }
  els.forEach((el) => el.setAttribute("data-rv", "1"));
  const trigEl = (triggerSel && scope.querySelector(triggerSel)) || els[0].closest("[data-counters]") || els[0];
  const tl = gsap.timeline({ paused: true });
  els.forEach((el, i) => {
    const target = +el.dataset.count || 0;
    const dec = el.dataset.decimal === "1";
    const obj = { val: 0 };
    tl.to(
      obj,
      {
        val: target,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = dec ? obj.val.toFixed(1) : String(Math.round(obj.val));
        },
      },
      i * 0.12,
    );
  });
  ScrollTrigger.create({
    trigger: trigEl,
    start: "top 88%",
    onEnter: () => tl.play(0),
    onEnterBack: () => tl.play(0),
    onLeaveBack: () => tl.pause(0),
  });
}

/* ============================================================
   WATCHDOG — guarantees no element stays invisible.
   Armed once from main.jsx after the app mounts.

   Scans on scroll (rAF-throttled) AND on a perpetual slow timer
   (1.2s) so that even a parked viewport — or a phone where the
   URL bar resize shifted every trigger position — can never
   hide content: anything inside the viewport that is still at
   opacity ~0 for over a second gets force-shown.
============================================================ */
export function armWatchdog() {
  const seenHiddenAt = new WeakMap();

  const isStuck = (el) => {
    const cs = window.getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return false;
    if (parseFloat(cs.opacity) > 0.03) return false;
    if (gsap.isTweening(el)) return false;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return false; // off-screen
    return true;
  };

  const forceShow = (el) => {
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "all" });
    el.removeAttribute("data-rv");
  };

  const scan = () => {
    document.querySelectorAll("[data-rv]").forEach((el) => {
      if (!isStuck(el)) {
        seenHiddenAt.delete(el);
        return;
      }
      const t = seenHiddenAt.get(el);
      if (!t) {
        seenHiddenAt.set(el, performance.now());
      } else if (performance.now() - t > 1000) {
        forceShow(el);
      }
    });
  };

  /* perpetual slow sweep — catches stale triggers at parked
     positions (the classic "invisible section" mobile bug) */
  const timer = setInterval(scan, 1200);
  window.addEventListener("pagehide", () => clearInterval(timer));

  /* scroll sweep — rAF throttled, scans ~50 tagged nodes */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      scan();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* Refresh every ScrollTrigger once the page is truly settled —
   fonts, images and the load event. Cheap insurance against
   stale trigger positions on phones. */
export function armRefresh() {
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  if (document.readyState === "complete") {
    setTimeout(fire, 120);
  } else {
    window.addEventListener("load", () => setTimeout(fire, 350), { once: true });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
  }
  /* every image decoded → one debounced refresh */
  let t = null;
  const schedule = () => {
    clearTimeout(t);
    t = setTimeout(() => ScrollTrigger.refresh(), 220);
  };
  if (document.images) {
    [...document.images].forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", schedule, { once: true });
        img.addEventListener("error", schedule, { once: true });
      }
    });
  }
  setTimeout(() => ScrollTrigger.refresh(), 1600); // final safety

  /* phones freeze the tab and resize when returning — one refresh
     keeps every trigger honest after the layout may have shifted */
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  });
}
