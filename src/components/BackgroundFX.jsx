import { useEffect, useRef } from "react";

/* ============================================================
   BACKGROUND FX — brand new ambient system:
   1. CSS aurora — four slow drifting light fields (violet/mint)
   2. Canvas constellation — a living node network: nodes drift,
      link into a mesh, lean toward the cursor, and occasionally
      a comet streaks across the field.
   Works on mobile too (no pointer needed). Pauses when the tab
   is hidden; honours prefers-reduced-motion (static render).
============================================================ */
export default function BackgroundFX() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0,
      H = 0,
      DPR = 1;
    let nodes = [];
    let comet = null;
    let nextCometAt = 3000;
    let raf = null,
      running = false,
      last = 0;

    const mouse = { x: -9999, y: -9999 };

    /* Palette-aware colors — read from the CSS custom properties
       so every palette + theme combination stays in sync. Re-read
       whenever data-theme / data-palette change on <html>. */
    const readFx = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (name, fallback) => (cs.getPropertyValue(name) || "").trim() || fallback;
      return {
        node: [
          v("--fx-n1", "91, 140, 255"),
          v("--fx-n2", "67, 217, 199"),
          v("--fx-n3", "150, 170, 230"),
        ],
        link: v("--fx-link", "91, 140, 255"),
        linkB: v("--fx-link2", "67, 217, 199"),
        comet: v("--fx-comet", "190, 215, 255"),
        light: document.documentElement.dataset.theme === "light",
      };
    };
    let FX = readFx();
    const fxObs = new MutationObserver(() => {
      FX = readFx();
    });
    fxObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-palette"],
    });

    /* mobile / touch gets a lighter field — buttery frame budget */
    const SMALL = window.matchMedia("(max-width: 768px)").matches;
    const TOUCH = window.matchMedia("(pointer: coarse)").matches;
    const LOWPOWER = SMALL || TOUCH;

    function seed() {
      const target = LOWPOWER
        ? Math.round(Math.min(34, Math.max(18, (W * H) / 60000)))
        : Math.round(Math.min(72, Math.max(34, (W * H) / 32000)));
      nodes = Array.from({ length: target }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        z: 0.06 + Math.random() * 0.16, // parallax depth
        r: 0.9 + Math.random() * 1.5,
        c: (Math.random() * 3) | 0,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.14,
        ph: Math.random() * Math.PI * 2,
        tw: 0.5 + Math.random() * 1.1,
      }));
    }

    function resize() {
      DPR = Math.min(LOWPOWER ? 1 : 1.75, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seed();
      if (REDUCED) draw(performance.now());
    }

    function spawnComet(t) {
      const fromTop = Math.random() > 0.4;
      comet = {
        x: fromTop ? Math.random() * W * 0.7 : -40,
        y: fromTop ? -40 : Math.random() * H * 0.4,
        vx: 3.4 + Math.random() * 2.2,
        vy: 1.7 + Math.random() * 1.2,
        life: 1,
        trail: [],
      };
      nextCometAt = t + 6000 + Math.random() * 7000;
    }

    function draw(t) {
      const sy = window.scrollY || 0;
      const tt = t / 1000;
      const pal = FX;
      ctx.clearRect(0, 0, W, H);

      // update nodes
      for (const p of nodes) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x += W + 40;
        else if (p.x > W + 20) p.x -= W + 40;
        if (p.y < -20) p.y += H + 40;
        else if (p.y > H + 20) p.y -= H + 40;
      }

      // constellation links (smaller radius on small screens = fewer strokes)
      const R = LOWPOWER
        ? Math.min(105, Math.max(80, W * 0.2))
        : Math.min(150, Math.max(110, W * 0.11));
      const lightA = FX.light;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = (((a.y - sy * a.z) % H) + H) % H;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = (((b.y - sy * b.z) % H) + H) % H;
          const dx = a.x - b.x;
          const dy = ay - by;
          const d = dx * dx + dy * dy;
          if (d > R * R) continue;
          const alpha = (1 - Math.sqrt(d) / R) * (lightA ? 0.16 : 0.2);
          ctx.strokeStyle = `rgba(${pal.link},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, ay);
          ctx.lineTo(b.x, by);
          ctx.stroke();
        }
      }

      // cursor acts as a living node — nearby nodes link to it in the secondary accent
      if (mouse.x > -999) {
        for (const p of nodes) {
          const py = (((p.y - sy * p.z) % H) + H) % H;
          const dx = p.x - mouse.x;
          const dy = py - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d > 170) continue;
          const alpha = (1 - d / 170) * (FX.light ? 0.22 : 0.3);
          ctx.strokeStyle = `rgba(${pal.linkB},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, py);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      // nodes
      for (const p of nodes) {
        const py = (((p.y - sy * p.z) % H) + H) % H;
        const a = 0.34 + 0.3 * Math.sin(tt * p.tw + p.ph);
        ctx.fillStyle = `rgba(${pal.node[p.c]},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // comet
      if (comet) {
        comet.trail.push({ x: comet.x, y: comet.y });
        if (comet.trail.length > 26) comet.trail.shift();
        for (let i = 1; i < comet.trail.length; i++) {
          const k = i / comet.trail.length;
          ctx.strokeStyle = `rgba(${pal.comet},${(k * 0.5).toFixed(3)})`;
          ctx.lineWidth = k * 2.2;
          ctx.beginPath();
          ctx.moveTo(comet.trail[i - 1].x, comet.trail[i - 1].y);
          ctx.lineTo(comet.trail[i].x, comet.trail[i].y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${pal.comet},0.95)`;
        ctx.beginPath();
        ctx.arc(comet.x, comet.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        comet.x += comet.vx;
        comet.y += comet.vy;
        if (comet.x > W + 80 || comet.y > H + 80) comet = null;
      } else if (t > nextCometAt && !REDUCED) {
        spawnComet(t);
      }
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(2.5, (t - last) / 16.7) || 1;
      last = t;
      draw(t);
      // gentle node drift scaled by dt is inside draw via vx; ok
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    resize();
    start();

    let rT = null;
    const onResize = () => {
      clearTimeout(rT);
      rT = setTimeout(resize, 180);
    };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onVis = () => (document.hidden ? stop() : start());

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      fxObs.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <i className="a-blob a-1"></i>
        <i className="a-blob a-2"></i>
        <i className="a-blob a-3"></i>
        <i className="a-blob a-4"></i>
      </div>
      <canvas id="bgFx" ref={canvasRef} aria-hidden="true"></canvas>
    </>
  );
}
