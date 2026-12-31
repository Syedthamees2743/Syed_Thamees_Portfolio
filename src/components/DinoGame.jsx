import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reveal } from "../lib/reveal.js";
import { isTouch, prefersReduced } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   DINO RUN — the Chrome offline runner, T-Rex edition.

   Pure black & white, exactly like the Chrome no-internet game:
   a paper-white strip across the FULL viewport width, the
   classic pixel T-Rex (clear body alignment by construction —
   head, tail, arm and legs all live on one 22×22 grid), pixel
   cacti and flap-framed pterodactyls.

   · Canvas 2D at device pixel ratio, one rAF loop that fully
     stops when the section leaves the screen or the tab hides.
   · Jump with SPACE / ↑ / click / tap. Cacti cluster, birds
     arrive at speed. Best distance is remembered.
============================================================ */

/* --- the monochrome palette (Chrome dino greys) --- */
const BG = "#f7f7f7"; // paper
const INK = "#535353"; // sprite
const FAR = "#7a7a7a"; // back leg / details
const CLOUD = "#dcdcdc"; // clouds
const FAINT = "#c9c9c9"; // ground texture

/* --- THE T-REX — 22×22 pixel grid, facing right ---
   rows 0-15: body (head w/ eye + mouth notch, neck, tail,
   arm) — rows 16-21: legs, swapped per frame below so the
   body is ALWAYS aligned to the legs.                       */
const DINO_BODY = [
  "...........XXXXXXXXX", // 0  head top
  "...........XX.XXXXXXX", // 1  eye (gap at col 13)
  "...........XXXXXXXXXX", // 2
  "...........XXXXXXXXXX", // 3
  "...........XXX.......", // 4  mouth notch (deep)
  "...........XXXXXXXXXX", // 5  jaw
  "...........XXXX......", // 6  neck
  "...........XXXX......", // 7
  "....XX....XXXXX......", // 8  tail tip
  "...XXX....XXXXX......", // 9
  "..XXXX...XXXXXX......", // 10
  ".XXXXX..XXXXXXX......", // 11
  ".XXXXXXXXXXXXXX......", // 12 back joins the body
  "XXXXXXXXXXXXXXXXX....", // 13 arm shoulder
  ".XXXXXXXXXXXXXXXXXX..", // 14 arm out
  "..XXXXXXXXXXXX..XX...", // 15 body base + finger
];

/* legs — rows 16..21, each row: [backRun, frontRun] (col spans).
   A = back leg lifted, B = front leg lifted, S = standing. */
const LEGS = {
  S: [
    [[2, 13], null],
    [[4, 6], [10, 12]],
    [[4, 5], [10, 11]],
    [[4, 5], [10, 11]],
    [[4, 6], [10, 13]],
    null,
  ],
  A: [
    [[2, 13], null],
    [[4, 6], [10, 12]],
    [[4, 7], [10, 11]],
    [null, [10, 11]],
    [null, [10, 13]],
    null,
  ],
  B: [
    [[2, 13], null],
    [[4, 6], [10, 12]],
    [[4, 5], [10, 13]],
    [[4, 5], null],
    [[4, 7], null],
    null,
  ],
};
const DINO_W = 22;
const DINO_H = 22;

/* --- pixel cacti (the Chrome obstacles) --- */
const CACTUS_S = [
  "...XX...",
  "...XX...",
  "X..XX..X",
  "X..XX..X",
  "X..XX..X",
  "X..XX..X",
  "XX.XX.XX",
  ".XXXXX.X",
  "...XXXXX",
  "...XX...",
  "...XX...",
  "...XX...",
  "...XX...",
];
const CACTUS_L = [
  ".....XXX....",
  ".....XXX....",
  ".....XXX....",
  "XX...XXX....",
  "XX...XXX....",
  "XX...XXX....",
  "XX...XXX....",
  "XXX..XXX..XX",
  ".XXXXXXX..XX",
  ".....XXXXXXX",
  ".....XXX....",
  ".....XXX....",
  ".....XXX....",
  ".....XXX....",
  ".....XXX....",
];

/* --- the pterodactyl (two flap frames, shared body rows) --- */
const BIRD_UP = [
  "......XX............",
  "......XXX...........",
  "......XXXX..........",
  ".....XXXXX..........",
  ".XX.XXXXXXXXXXXXXXXX", // 4 body top + eye gap
  "XXXXXXXXXXXXXXXXXXXX", // 5 beak tip (left)
  "...XXXXXXXXXXXXX....", // 6 lower body
];
const BIRD_DOWN = [
  "",
  "",
  "",
  "",
  ".XX.XXXXXXXXXXXXXXXX", // 4 body top + eye gap
  "XXXXXXXXXXXXXXXXXXXX", // 5 beak tip (left)
  "...XXXXXXXXXXXXX....", // 6 lower body
  ".....XXXXX..........", // wing sweeps down
  "....XXXXXX..........",
  "...XXXXXXX..........",
];

function drawGrid(ctx, rows, x0, y0, px, color) {
  ctx.fillStyle = color;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let k = 0; k < row.length; k++) {
      if (row.charCodeAt(k) === 88) ctx.fillRect(x0 + k * px, y0 + r * px, px, px);
    }
  }
}

export default function DinoGame() {
  const secRef = useRef(null);
  const wrapRef = useRef(null);
  const cvsRef = useRef(null);
  const scoreRef = useRef(null);
  const hiRef = useRef(null);
  const overRef = useRef(null);
  const startRef = useRef(null);
  const [best, setBest] = useState(() => {
    try {
      return +localStorage.getItem("dinoHi") || 0;
    } catch {
      return 0;
    }
  });

  /* ---------- entrance ---------- */
  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const ctx = gsap.context(() => {
      reveal(scope, [
        {
          sel: ".gg-head > *",
          from: { y: 24, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
        },
        {
          sel: ".gg-frame",
          from: { y: 40, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
          trigger: ".gg-frame",
          start: "top 90%",
        },
      ]);
    }, scope);
    return () => ctx.revert();
  }, []);

  /* ---------- the game engine ---------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    const cvs = cvsRef.current;
    if (!wrap || !cvs) return;
    const ctx = cvs.getContext("2d");

    /* ---------- sizing: full viewport width, Chrome-strip height ---------- */
    let W = 0;
    let H = 0;
    let groundY = 0;
    let PX = 4; // sprite pixel size
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = wrap.clientWidth || window.innerWidth;
      H = W < 700 ? 178 : Math.round(Math.min(216, Math.max(176, W * 0.14)));
      PX = W < 700 ? 3 : 4;
      cvs.width = Math.round(W * dpr);
      cvs.height = Math.round(H * dpr);
      cvs.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      groundY = H - 26;
    };
    fit();
    const onResize = () => fit();
    window.addEventListener("resize", onResize);

    /* ---------- clouds (flat Chrome-style, kept HIGH) ---------- */
    const clouds = Array.from({ length: 3 }, (_, i) => ({
      x: 180 + i * 460 + Math.random() * 160,
      y: 10 + Math.random() * (H * 0.16),
      s: 0.75 + Math.random() * 0.6,
      sp: 0.12 + i * 0.05,
    }));

    /* ---------- state ---------- */
    const S = {
      mode: "idle", // idle | run | over
      t: 0,
      dist: 0,
      speed: 280,
      dinoY: 0, // offset above ground (negative = up)
      vy: 0,
      obstacles: [],
      nextGap: 620,
      phase: 0, // leg cycle
      blink: 0, // idle blink timer
      deadT: 0,
      flash: 0,
      shake: 0,
    };
    let hi = best;
    let raf = null;
    let last = 0;
    let running = false;
    let inView = false;

    const G = 1800;
    const JUMP_V = -560;

    /* ---------- DOM refs ---------- */
    const scoreEl = scoreRef.current;
    const hiEl = hiRef.current;
    const overEl = overRef.current;
    const startEl = startRef.current;
    if (hiEl) hiEl.textContent = "HI " + String(Math.floor(hi)).padStart(5, "0");

    const setScore = (m) => {
      if (scoreEl) scoreEl.textContent = String(Math.floor(m)).padStart(5, "0");
    };

    /* ---------- control ---------- */
    const start = () => {
      S.mode = "run";
      S.dist = 0;
      S.speed = 280;
      S.dinoY = 0;
      S.vy = 0;
      S.obstacles = [];
      S.nextGap = 620;
      S.deadT = 0;
      S.flash = 0;
      S.shake = 0;
      setScore(0);
      if (overEl) overEl.classList.remove("show");
      if (startEl) startEl.classList.remove("show");
    };

    const die = () => {
      if (S.mode !== "run") return;
      S.mode = "over";
      S.deadT = 0;
      S.flash = 1;
      S.shake = 1;
      const m = Math.floor(S.dist / 26);
      if (m > hi) {
        hi = m;
        try {
          localStorage.setItem("dinoHi", String(hi));
        } catch {}
        setBest(hi);
      }
      if (hiEl) hiEl.textContent = "HI " + String(Math.floor(hi)).padStart(5, "0");
      const span = overEl && overEl.querySelector("b");
      if (span) span.textContent = m + "m";
      if (overEl) overEl.classList.add("show");
    };

    const jump = () => {
      if (S.mode === "idle") {
        start();
        S.vy = JUMP_V;
        return;
      }
      if (S.mode === "over") {
        if (S.deadT > 0.45) {
          start();
          S.vy = JUMP_V;
        }
        return;
      }
      if (S.dinoY >= -1) {
        S.vy = JUMP_V;
      }
    };

    /* input: pointer + keys */
    const onPointer = (e) => {
      e.preventDefault();
      jump();
    };
    wrap.addEventListener("pointerdown", onPointer);

    const onKey = (e) => {
      if (e.code !== "Space" && e.code !== "ArrowUp") return;
      if (!inView) return;
      e.preventDefault();
      jump();
    };
    window.addEventListener("keydown", onKey);

    /* ---------- drawing ---------- */
    const DINO_X = () => Math.max(24, W * 0.12);

    function drawDino(legFrame, dead, blink) {
      const px = PX;
      const x0 = DINO_X();
      const y0 = groundY + S.dinoY - DINO_H * px;

      ctx.save();
      if (dead) {
        /* tumble back around the sprite centre */
        const cx = x0 + (DINO_W * px) / 2;
        const cy = y0 + (DINO_H * px) / 2;
        ctx.translate(cx, cy);
        ctx.rotate(Math.min(1.0, S.deadT * 2.4));
        ctx.translate(-cx, -cy);
      }

      /* body — one grid, always aligned */
      drawGrid(ctx, DINO_BODY, x0, y0, px, INK);

      /* legs — solid ink, exactly like the Chrome sprite */
      const rows = LEGS[legFrame] || LEGS.S;
      rows.forEach((row, r) => {
        if (!row) return;
        const y = y0 + (16 + r) * px;
        const back = row[0];
        const front = row[1];
        ctx.fillStyle = INK;
        if (back) ctx.fillRect(x0 + back[0] * px, y, (back[1] - back[0] + 1) * px, px);
        if (front) ctx.fillRect(x0 + front[0] * px, y, (front[1] - front[0] + 1) * px, px);
      });

      /* the eye — a punched-out paper slot (wide + clear, blinks
         when idle, hollow-shocked when dead) */
      ctx.fillStyle = BG;
      if (dead) {
        ctx.fillRect(x0 + 12 * px, y0 + 0 * px, px * 3, px * 3);
        ctx.fillStyle = INK;
        ctx.fillRect(x0 + 13 * px, y0 + 1 * px, px, px);
      } else if (blink) {
        /* eye closed — a thin ink line */
        ctx.fillRect(x0 + 13 * px, y0 + 1 * px, px * 2, px);
        ctx.fillStyle = INK;
      } else {
        ctx.fillRect(x0 + 13 * px, y0 + 1 * px, px * 2, px);
      }

      ctx.restore();
    }

    function drawObstacle(o) {
      if (o.kind === "bird") {
        const px = o.px;
        const rows = Math.floor(S.t * 6) % 2 ? BIRD_DOWN : BIRD_UP;
        drawGrid(ctx, rows, Math.round(o.x), Math.round(groundY - o.h - o.gap), px, INK);
        return;
      }
      drawGrid(ctx, o.rows, Math.round(o.x), Math.round(groundY - o.h), o.px, INK);
      /* base shadow */
      ctx.fillStyle = "rgba(83,83,83,0.14)";
      ctx.fillRect(Math.round(o.x) - 3, groundY, o.w + 6, 3);
    }

    function drawScene() {
      /* paper */
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      /* clouds */
      ctx.fillStyle = CLOUD;
      clouds.forEach((c) => {
        const cx = ((c.x - S.dist * c.sp) % (W + 300) + W + 300) % (W + 300) - 150;
        const cy = c.y;
        const s = c.s;
        ctx.fillRect(cx, cy, 34 * s, 8 * s);
        ctx.fillRect(cx + 8 * s, cy - 6 * s, 18 * s, 8 * s);
      });

      /* the ground line */
      ctx.fillStyle = INK;
      ctx.fillRect(0, groundY, W, 2);

      /* scrolling pebbles + dashes below the line (deterministic) */
      ctx.fillStyle = FAINT;
      const dashGap = 34;
      const off = S.dist % dashGap;
      for (let gx = -off; gx < W; gx += dashGap) {
        const seed = Math.abs(Math.floor((gx + S.dist) / dashGap)) % 7;
        const gy = groundY + 8 + (seed % 3) * 6;
        ctx.fillRect(gx + (seed % 5), gy, 6 + (seed % 3) * 3, 2);
        if (seed === 2) ctx.fillRect(gx + 10, groundY + 5, 3, 2);
      }

      /* tiny notches riding the line */
      ctx.fillStyle = FAR;
      const bumpGap = 90;
      const offB = S.dist % bumpGap;
      for (let gx = -offB; gx < W; gx += bumpGap) {
        ctx.fillRect(gx, groundY - 2, 5, 2);
      }
    }

    /* ---------- obstacle spawning ---------- */
    function spawn() {
      const m = S.dist / 26;
      const birdChance = m > 500 ? 0.08 : 0;
      if (Math.random() < birdChance) {
        const px = PX;
        const high = Math.random() < 0.5;
        S.obstacles.push({
          kind: "bird",
          x: W + 40,
          w: 20 * px,
          h: 7 * px,
          gap: high ? 118 : 36, // clearance above the ground line
          px,
          rel: 1.12,
        });
        return;
      }
      const px = PX;
      if (Math.random() < 0.42) {
        /* a large cactus (sometimes with a small escort) */
        const withEscort = Math.random() < 0.15;
        S.obstacles.push({
          kind: "cactus",
          rows: CACTUS_L,
          x: W + 30,
          w: 12 * px,
          h: 15 * px,
          px,
          rel: 1,
        });
        if (withEscort) {
          S.obstacles.push({
            kind: "cactus",
            rows: CACTUS_S,
            x: W + 30 + 12 * px + 2,
            w: 8 * px,
            h: 13 * px,
            px,
            rel: 1,
          });
        }
      } else {
        /* a cluster of 1-3 small cacti */
        const n = 1 + (Math.random() < 0.45 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          S.obstacles.push({
            kind: "cactus",
            rows: CACTUS_S,
            x: W + 30 + i * (8 * px + 2),
            w: 8 * px,
            h: 13 * px,
            px,
            rel: 1,
          });
        }
      }
    }

    /* ---------- the loop ---------- */
    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      S.t += dt;

      /* update */
      if (S.mode === "run") {
        S.speed = Math.min(600, 280 + S.dist * 0.008);
        S.dist += S.speed * dt;
        S.phase += dt * (7 + S.speed * 0.008);
        setScore(S.dist / 26);

        /* jump physics */
        S.vy += G * dt;
        S.dinoY += S.vy * dt;
        if (S.dinoY > 0) {
          S.dinoY = 0;
          S.vy = 0;
        }

        /* spawn obstacles */
        S.nextGap -= S.speed * dt;
        if (S.nextGap <= 0) {
          spawn();
          const base = 560 + S.speed * 0.5;
          S.nextGap = base + Math.random() * base * 0.55;
        }
        S.obstacles.forEach((o) => (o.x -= S.speed * (o.rel || 1) * dt));
        S.obstacles = S.obstacles.filter((o) => o.x > -120);

        /* collision — dino box vs obstacle boxes (forgiving edges) */
        const px = PX;
        const dx = DINO_X() + 3 * px;
        const dy = groundY + S.dinoY - DINO_H * px + 3 * px;
        const dw = 15 * px;
        const dh = 17 * px;
        for (const o of S.obstacles) {
          const ox = o.x + 8;
          const ow = o.w - 16;
          let oy;
          let oh;
          if (o.kind === "bird") {
            oy = groundY - o.h - o.gap + 3;
            oh = o.h - 6;
          } else {
            oy = groundY - o.h + 4;
            oh = o.h - 4;
          }
          if (dx + dw - 10 > ox && dx + 10 < ox + ow && dy + dh > oy && dy + 8 < oy + oh) {
            die();
            break;
          }
        }
      } else if (S.mode === "idle") {
        S.phase += dt * 2;
        S.blink -= dt;
        if (S.blink < -0.16) S.blink = 2.4 + Math.random() * 2.4;
      } else {
        /* over — the dino tumbles */
        S.deadT += dt;
        S.vy += G * dt;
        S.dinoY = Math.min(0, S.dinoY + S.vy * dt);
      }

      if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2.4);
      if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 2.2);

      /* draw */
      ctx.save();
      if (S.shake > 0) {
        ctx.translate((Math.random() - 0.5) * 6 * S.shake, (Math.random() - 0.5) * 6 * S.shake);
      }
      drawScene();

      /* ground shadow */
      const shH = 1 - Math.min(1, -S.dinoY / 120);
      ctx.globalAlpha = 0.16 * shH;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(DINO_X() + 11 * PX, groundY + 6, 26 * shH * (PX / 4), 4 * shH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      S.obstacles.forEach(drawObstacle);

      /* idle — a cactus waits on the horizon as a preview */
      if (S.mode === "idle") {
        drawObstacle({ kind: "cactus", rows: CACTUS_L, x: W - 170, w: 12 * PX, h: 15 * PX, px: PX });
        drawObstacle({ kind: "cactus", rows: CACTUS_S, x: W - 170 + 12 * PX + 4, w: 8 * PX, h: 13 * PX, px: PX });
      }

      /* the dino — standing in idle & air, alternating legs while running */
      let leg = "S";
      if (S.mode === "run" && S.dinoY < -4) leg = "S";
      else if (S.mode === "run") leg = Math.floor(S.phase) % 2 ? "A" : "B";
      drawDino(leg, S.mode === "over", S.mode === "idle" && S.blink < 0);

      ctx.restore();

      /* death flash */
      if (S.flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${0.5 * S.flash})`;
        ctx.fillRect(0, 0, W, H);
      }

      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const halt = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    };

    /* run only while visible */
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (e.isIntersecting) play();
        else halt();
      },
      { threshold: 0.12 },
    );
    io.observe(wrap);

    const onVis = () => {
      if (document.hidden) halt();
      else if (inView) play();
    };
    document.addEventListener("visibilitychange", onVis);

    if (startEl) startEl.classList.add("show");

    return () => {
      halt();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVis);
      wrap.removeEventListener("pointerdown", onPointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="arcade" ref={secRef} aria-label="Dino Run game">
      <div className="gg-frame" ref={wrapRef}>
        <canvas ref={cvsRef} className="gg-canvas" aria-label="Dino Run — press space or tap to jump"></canvas>

        <div className="gg-hud mono" aria-hidden="true">
          <span className="gg-hi" ref={hiRef}>
            HI 00000
          </span>
          <span className="gg-score" ref={scoreRef}>
            00000
          </span>
        </div>

        <div className="gg-over mono" ref={overRef} aria-hidden="true">
          <div className="gg-panel">
            <p className="gg-over-t">G A M E&nbsp;&nbsp;O V E R</p>
            <p className="gg-over-s">
              RUN — <b>0m</b>
            </p>
            <p className="gg-over-h">{isTouch() ? "TAP TO RUN AGAIN" : "SPACE / CLICK TO RUN AGAIN"}</p>
          </div>
        </div>

        <div className="gg-start mono" ref={startRef}>
          <div className="gg-panel">
            <p className="gg-start-t">DINO RUN</p>
            <p className="gg-start-h">{isTouch() ? "TAP TO START" : "PRESS SPACE TO START"}</p>
          </div>
        </div>
      </div>

    </section>
  );
}
