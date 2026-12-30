import { useEffect } from "react";

/* ============================================================
   TAB FX — the browser tab becomes part of the show.
   · live favicon: a monogram tile with an orbiting spark,
     drawn on a canvas and swapped into <link rel="icon"> at a
     gentle ~4fps (paused while the tab is hidden)
   · when the visitor leaves the tab, the title starts cycling
     attention lines and the icon gets a badge dot; returning
     restores everything instantly
   · reduced motion → a single static icon, no title loop
============================================================ */
const HIDDEN_TITLES = [
  "COME BACK — SYED T.",
  "STILL OPEN TO WORK →",
  "PORTFOLIO · KOCHI · IN",
];

export default function TabFX() {
  useEffect(() => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const BASE_TITLE = document.title;

    /* favicon link (index.html ships a static SVG fallback) */
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    const cv = document.createElement("canvas");
    cv.width = 64;
    cv.height = 64;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let timer = null;
    let titleTimer = null;
    let t = 0.6;
    let ti = 0;

    const cssVar = (name, fallback) => {
      const v = (getComputedStyle(document.documentElement).getPropertyValue(name) || "").trim();
      return v || fallback;
    };

    function draw(badge) {
      const bg = cssVar("--bg", "#0b0908");
      const accent = cssVar("--accent", "#ff6a3c");
      const gold = cssVar("--accent-b", "#ffc45e");
      const line = cssVar("--line-2", "rgba(255,255,255,0.22)");

      ctx.clearRect(0, 0, 64, 64);

      /* rounded tile */
      const r = 14;
      ctx.beginPath();
      ctx.moveTo(8 + r, 8);
      ctx.arcTo(56, 8, 56, 56, r);
      ctx.arcTo(56, 56, 8, 56, r);
      ctx.arcTo(8, 56, 8, 8, r);
      ctx.arcTo(8, 8, 56, 8, r);
      ctx.closePath();
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = accent;
      ctx.stroke();

      /* monogram */
      ctx.fillStyle = accent;
      ctx.font = "700 27px 'JetBrains Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ST", 32, 34);

      /* orbiting spark */
      if (!REDUCED) {
        const ox = 32 + Math.cos(t) * 21;
        const oy = 32 + Math.sin(t) * 21;
        ctx.beginPath();
        ctx.arc(ox, oy, 4.4, 0, Math.PI * 2);
        ctx.fillStyle = gold;
        ctx.fill();
        /* faint orbit path hint */
        ctx.beginPath();
        ctx.arc(32, 32, 21, t - 0.5, t + 0.5);
        ctx.lineWidth = 2;
        ctx.strokeStyle = line;
        ctx.stroke();
      }

      /* badge dot when the visitor is away */
      if (badge) {
        ctx.beginPath();
        ctx.arc(52, 14, 8, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(52, 14, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();
      }

      try {
        link.href = cv.toDataURL("image/png");
      } catch {
        /* canvas taint / unsupported → keep the static icon */
      }
    }

    function loop() {
      t += 0.22;
      draw(true);
      timer = setTimeout(loop, 240);
    }

    function onVis() {
      if (document.hidden) {
        if (REDUCED) {
          draw(true);
          return;
        }
        clearTimeout(timer);
        timer = setTimeout(loop, 240);
        titleTimer = setInterval(() => {
          document.title = HIDDEN_TITLES[ti % HIDDEN_TITLES.length];
          ti += 1;
        }, 2300);
      } else {
        clearTimeout(timer);
        clearInterval(titleTimer);
        document.title = BASE_TITLE;
        draw(false);
        if (!REDUCED) timer = setTimeout(loop, 900);
      }
    }

    /* start: static (or live) icon while visible */
    draw(false);
    if (!REDUCED) timer = setTimeout(loop, 1400);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      clearTimeout(timer);
      clearInterval(titleTimer);
      document.removeEventListener("visibilitychange", onVis);
      document.title = BASE_TITLE;
    };
  }, []);

  return null;
}
