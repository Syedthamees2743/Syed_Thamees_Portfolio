import { useEffect, useRef } from "react";

/* ============================================================
   CURSOR FX v2 — THE NEON SNAKE.
   A chain of spring-following segments drawn on canvas as a
   tapered two-colour filament: it stretches thin when you move
   fast, curls up when you stop (idle coil orbits the pointer),
   sheds sparks on fast moves and bursts on click. The DOM ring
   is a slow-spinning crosshair that morphs: solid on links, a
   pill with a label on VIEW / SCROLL targets, arrow on
   external links. Desktop only, palette-aware.
============================================================ */
export default function CursorFX() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const FINE = window.matchMedia("(pointer: fine)").matches;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!FINE) return;

    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");

    document.body.classList.add("has-cursor");

    const core = root.querySelector(".cur-core");
    const ring = root.querySelector(".cur-ring");

    let W = 0,
      H = 0,
      DPR = 1;
    let raf = null,
      running = false;

    let mx = window.innerWidth / 2,
      my = window.innerHeight / 2;

    /* snake segments — seg[0] chases the pointer, the rest chase each other */
    const SEGS = 15;
    const segs = Array.from({ length: SEGS }, () => ({ x: mx, y: my }));

    let lastMove = performance.now();
    let idleT = 0;

    const trail = []; // recent pointer points (spark shedding)
    const sparks = [];
    const waves = [];

    /* palette-aware colours, re-read when theme/palette changes */
    let PAL_CACHE = null;
    const readPal = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (name, fallback) => (cs.getPropertyValue(name) || "").trim() || fallback;
      PAL_CACHE = {
        a: v("--fx-link", "255, 106, 60"),
        b: v("--fx-link2", "255, 196, 94"),
      };
    };
    readPal();
    const palObs = new MutationObserver(readPal);
    palObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-palette"],
    });
    const PAL = () => PAL_CACHE || { a: "255, 106, 60", b: "255, 196, 94" };

    function resize() {
      DPR = Math.min(1.75, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function onMove(e) {
      const x = e.clientX,
        y = e.clientY;
      const d = Math.hypot(x - mx, y - my);
      mx = x;
      my = y;
      lastMove = performance.now();
      if (REDUCED || d < 3) return;
      trail.push({ x, y, t: performance.now() });
      if (trail.length > 22) trail.shift();
      /* shed sparks while moving fast */
      if (d > 30 && sparks.length < 60) {
        sparks.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -0.25 - Math.random() * 0.8,
          life: 1,
          fade: 0.02 + Math.random() * 0.02,
          r: 1 + Math.random() * 1.7,
          c: Math.random() > 0.45 ? "b" : "a",
        });
      }
    }

    function onDown(e) {
      waves.push({ x: e.clientX, y: e.clientY, r: 4, life: 1, c: "a" });
      waves.push({ x: e.clientX, y: e.clientY, r: 2, life: 1.3, c: "b" });
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 1.4 + Math.random() * 3;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 0.7,
          life: 1,
          fade: 0.02 + Math.random() * 0.014,
          r: 1.4 + Math.random() * 2.1,
          c: Math.random() > 0.5 ? "b" : "a",
        });
      }
    }

    function frame() {
      raf = requestAnimationFrame(frame);
      const pal = PAL();
      ctx.clearRect(0, 0, W, H);

      /* --- DOM parts: core chases fast, ring lags --- */
      const s0 = segs[0];
      s0.x += (mx - s0.x) * 0.5;
      s0.y += (my - s0.y) * 0.5;
      core.style.transform = `translate(${s0.x}px, ${s0.y}px)`;
      const sRing = segs[Math.min(5, SEGS - 1)];
      ring.style.transform = `translate(${sRing.x}px, ${sRing.y}px)`;

      if (REDUCED) {
        for (let i = 1; i < SEGS; i++) {
          segs[i].x = mx;
          segs[i].y = my;
        }
        return; // cursor parts only, no snake
      }

      /* --- snake physics --- */
      const now = performance.now();
      const idle = now - lastMove > 1300;
      if (idle) {
        idleT += 0.035;
        /* the head starts orbiting the last pointer position → coil */
        const orbit = {
          x: mx + Math.cos(idleT * 2.1) * 22,
          y: my + Math.sin(idleT * 2.1) * 22,
        };
        s0.x += (orbit.x - s0.x) * 0.25;
        s0.y += (orbit.y - s0.y) * 0.25;
      }
      for (let i = 1; i < SEGS; i++) {
        const p = segs[i - 1];
        const s = segs[i];
        const k = idle ? 0.3 : 0.34 - i * 0.008;
        s.x += (p.x - s.x) * k;
        s.y += (p.y - s.y) * k;
      }

      /* --- draw the snake: glow pass + tapered filament --- */
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < SEGS; i++) {
        const k = i / SEGS;
        const a = segs[i - 1];
        const b = segs[i];
        /* soft glow pass */
        ctx.strokeStyle = `rgba(${pal.a}, ${(0.1 * (1 - k)).toFixed(3)})`;
        ctx.lineWidth = (1 - k) * 13 + 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        /* bright filament, colour shifts a → b down the tail */
        ctx.strokeStyle = `rgba(${k > 0.5 ? pal.b : pal.a}, ${(0.9 - k * 0.55).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.4, (1 - k) * 4.6);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      /* head glint */
      ctx.fillStyle = `rgba(${pal.b}, 0.95)`;
      ctx.beginPath();
      ctx.arc(segs[0].x, segs[0].y, 2.6, 0, Math.PI * 2);
      ctx.fill();

      /* --- sparks --- */
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05;
        s.vx *= 0.97;
        s.life -= s.fade;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${pal[s.c]}, ${(s.life * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.5 + s.life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      /* --- click ripples --- */
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += 3.6;
        w.life -= 0.03;
        if (w.life <= 0) {
          waves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${pal[w.c]}, ${(w.life * 0.65).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* prune old trail points */
      while (trail.length && now - trail[0].t > 500) trail.shift();
    }

    function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    resize();
    start();

    /* hover state machine — same language as the site */
    const onOver = (e) => {
      const t = e.target.closest("[data-cursor],a,button");
      let state = "default";
      if (t) {
        state = t.dataset.cursor || "link";
        if (
          state === "link" &&
          t.tagName === "A" &&
          (t.hostname !== location.hostname || t.target === "_blank")
        )
          state = "ext";
      }
      root.classList.remove("is-link", "is-view", "is-ext", "is-scroll");
      const label = root.querySelector(".cur-label");
      if (label) label.textContent = state === "view" ? "VIEW" : state === "scroll" ? "SCROLL" : "";
      if (state !== "default") root.classList.add("is-" + state);
    };
    const onDownDom = () => root.classList.add("is-down");
    const onUpDom = () => root.classList.remove("is-down");
    const onVis = () => (document.hidden ? stop() : start());

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mousedown", onDownDom);
    window.addEventListener("mouseup", onUpDom);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      palObs.disconnect();
      stop();
      document.body.classList.remove("has-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousedown", onDownDom);
      window.removeEventListener("mouseup", onUpDom);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <>
      <canvas id="curFx" ref={canvasRef} aria-hidden="true"></canvas>
      <div className="cur" ref={rootRef} aria-hidden="true">
        <div className="cur-ring">
          <div className="cur-ring-in">
            <span className="cur-label">VIEW</span>
            <svg className="cur-arrow" viewBox="0 0 24 24">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </div>
        </div>
        <div className="cur-core"></div>
      </div>
    </>
  );
}
