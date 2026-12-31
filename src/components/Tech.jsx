import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { TECH } from "../data.js";
import { isMobile, isTouch, prefersReduced } from "../lib/device.js";
import { reveal, revealEach } from "../lib/reveal.js";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

/* Map data.js categories into groups */
const GROUP_OF = {
  Language: "Languages",
  Backend: "Backend",
  "API Layer": "Backend",
  Runtime: "Backend",
  Frontend: "Frontend",
  Style: "Frontend",
  "UI Kit": "Frontend",
  Markup: "Frontend",
  Database: "Database",
  Tool: "Tools",
};

const TIER_LABEL = { 1: "Core", 2: "Strong", 3: "Working" };
const GROUPS = ["All", "Languages", "Backend", "Frontend", "Database", "Tools"];

/* the board grid — 5 columns × up to 4 rows (percent coords) */
const BOARD_W = 1000;
const BOARD_H = 560;
const COLS = 5;
const px = (c) => 9 + c * 20.5; // 9, 29.5, 50, 70.5, 91  (%)
const py = (r) => 12 + r * 25.4; // 12, 37.4, 62.8, 88.2 (%)

/* ============================================================
   TECH v6 — "THE CIRCUIT LAB".

   The stack as a live printed circuit board:

   · LAPTOP — a real 3D board: tilted into depth (rotateX),
     every technology is an IC package standing on the PCB
     with its own pins. Copper traces connect related chips
     and light pulses travel the routes forever. Hover a chip
     — it lifts out of its socket, its traces run hot and the
     oscilloscope dossier prints on the right. The whole
     board tilts toward your cursor.

   · MOBILE — "THE DEAL RACK": a full 3D coverflow of DIMM
     cards. Swipe (or let it auto-rotate) — cards fan around
     the selected one in real perspective, generous spacing,
     the dossier prints below. No cramped chip rail, no flat
     list — a genuinely 3D phone design.
============================================================ */
export default function Tech() {
  const secRef = useRef(null);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const svgRef = useRef(null);
  const fanRef = useRef(null);
  const hoverRef = useRef(false);
  const scanHoldRef = useRef(0);
  const posRef = useRef(0);
  const dragRef = useRef(null);
  const [group, setGroup] = useState("All");
  const [active, setActive] = useState(0);

  const MOBILE = useMemo(() => isMobile(), []);

  const list = useMemo(
    () => (group === "All" ? TECH : TECH.filter((t) => (GROUP_OF[t.cat] || "Tools") === group)),
    [group],
  );

  const counts = useMemo(() => {
    const c = { All: TECH.length };
    TECH.forEach((t) => {
      const g = GROUP_OF[t.cat] || "Tools";
      c[g] = (c[g] || 0) + 1;
    });
    return c;
  }, []);

  const cur = list[Math.min(active, list.length - 1)] || list[0] || TECH[0];

  /* ---------- deterministic chip layout for the current list ---------- */
  const layout = useMemo(() => {
    const map = new Map();
    list.forEach((t, i) => {
      map.set(t.id, {
        x: px(i % COLS),
        y: py(Math.floor(i / COLS)),
      });
    });
    return map;
  }, [list]);

  /* ---------- copper traces between related chips ---------- */
  const traces = useMemo(() => {
    const out = [];
    const seen = new Set();
    list.forEach((t) => {
      const a = layout.get(t.id);
      if (!a) return;
      t.rel.forEach((rid) => {
        if (rid === t.id) return;
        const b = layout.get(rid);
        if (!b) return;
        const key = [t.id, rid].sort().join("→");
        if (seen.has(key)) return;
        seen.add(key);
        const ax = (a.x / 100) * BOARD_W;
        const ay = (a.y / 100) * BOARD_H;
        const bx = (b.x / 100) * BOARD_W;
        const by = (b.y / 100) * BOARD_H;
        const mx = Math.round((ax + bx) / 2);
        const d =
          Math.abs(ay - by) < 6
            ? `M${Math.round(ax)} ${Math.round(ay)} L${Math.round(bx)} ${Math.round(by)}`
            : `M${Math.round(ax)} ${Math.round(ay)} L${mx} ${Math.round(ay)} L${mx} ${Math.round(by)} L${Math.round(bx)} ${Math.round(by)}`;
        out.push({
          key,
          a: t.id,
          b: rid,
          d,
          ax: Math.round(ax),
          ay: Math.round(ay),
          bx: Math.round(bx),
          by: Math.round(by),
        });
      });
    });
    return out;
  }, [list, layout]);

  /* ---------- section head entrance ---------- */
  useLayoutEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const ctx = gsap.context(() => {
      reveal(sec, [
        {
          sel: ".cb-head > *",
          from: { y: 22, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" },
        },
      ]);
    }, sec);
    return () => ctx.revert();
  }, []);

  /* ============================================================
     DESKTOP — THE CIRCUIT BOARD ENGINE
  ============================================================ */
  useLayoutEffect(() => {
    if (MOBILE) return;
    const sec = secRef.current;
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    const svg = svgRef.current;
    if (!sec || !stage || !tilt || !svg || !list.length) return;

    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];
    let scanTimer = null;
    const pulseTweens = [];
    let pulsesLive = false;

    /* the board rests tilted into the screen */
    gsap.set(tilt, { rotationX: 13, transformPerspective: 1500 });

    /* ---------- chips are placed on the board ---------- */
    const chipEls = () => gsap.utils.toArray(".cb-chip", stage);

    const dealChips = (fast) => {
      const nodes = chipEls();
      if (REDUCED) {
        gsap.set(nodes, { opacity: 1 });
        return;
      }
      gsap.killTweensOf(nodes);
      gsap.set(nodes, { opacity: 0 });
      gsap.fromTo(
        nodes,
        { y: -26, z: 90, rotationX: -34, opacity: 0 },
        {
          y: 0,
          z: 0,
          rotationX: 0,
          opacity: 1,
          duration: fast ? 0.55 : 0.75,
          stagger: { each: fast ? 0.03 : 0.05, from: "start" },
          ease: "back.out(1.8)",
          clearProps: "transform, opacity",
        },
      );
    };

    /* ---------- the traces fade in ---------- */
    const traceEls = () => gsap.utils.toArray(".cb-trace", svg);
    const wakeTraces = () => {
      const els = traceEls();
      if (REDUCED) {
        gsap.set(els, { opacity: 1 });
        return;
      }
      gsap.killTweensOf(els);
      gsap.set(els, { opacity: 0 });
      gsap.to(els, { opacity: 1, duration: 0.7, stagger: 0.012, ease: "power1.inOut", delay: 0.15 });
    };

    /* ---------- light pulses riding the copper ---------- */
    const launchPulses = () => {
      pulseTweens.forEach((t) => t.kill());
      pulseTweens.length = 0;
      svg.querySelectorAll(".cb-pulse").forEach((p) => p.remove());
      if (REDUCED) return;
      const els = traceEls();
      const N = Math.min(7, els.length);
      for (let k = 0; k < N; k++) {
        const path = els[(k * 3) % els.length];
        if (!path) continue;
        const c = document.createElementNS(svg.namespaceURI, "circle");
        c.setAttribute("r", "3.6");
        c.setAttribute("class", "cb-pulse");
        svg.appendChild(c);
        pulseTweens.push(
          gsap.to(c, {
            motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
            duration: 3.4 + (k % 3) * 1.3,
            delay: k * 0.55,
            repeat: -1,
            ease: "none",
            paused: !pulsesLive,
          }),
        );
      }
    };
    const setPulses = (on) => {
      pulsesLive = on;
      pulseTweens.forEach((t) => (on ? t.play() : t.pause()));
    };

    /* first ignition — wait until the board scrolls into view.
       Re-entering the board replays the chips one by one. */
    const r0 = stage.getBoundingClientRect();
    const ignite = () => {
      dealChips(false);
      wakeTraces();
      launchPulses();
    };
    if (REDUCED || r0.top < window.innerHeight * 0.88) {
      ignite();
    } else {
      ScrollTrigger.create({
        trigger: stage,
        start: "top 88%",
        onEnter: ignite,
        onEnterBack: ignite,
      });
    }

    /* power management — everything sleeps off-screen */
    ScrollTrigger.create({
      trigger: sec,
      start: "top bottom",
      end: "bottom top",
      onToggle: (s) => setPulses(s.isActive && !document.hidden),
    });

    /* idle auto-scan — the system reads itself */
    if (!REDUCED) {
      scanTimer = setInterval(() => {
        if (document.hidden || hoverRef.current) return;
        if (performance.now() < scanHoldRef.current) return;
        setActive((a) => (a + 1) % list.length);
      }, 2800);
    }

    /* ---------- chip interaction ---------- */
    const focusChip = (id, fromTap) => {
      const idx = list.findIndex((t) => t.id === id);
      if (idx < 0) return;
      scanHoldRef.current = performance.now() + 7000;
      setActive(idx);
      if (fromTap) {
        const chip = stage.querySelector(`.cb-chip[data-id="${id}"]`);
        if (chip && !prefersReduced()) {
          gsap.fromTo(chip, { z: 34 }, { z: 0, duration: 0.55, ease: "back.out(3)", clearProps: "transform" });
        }
      }
    };

    chipEls().forEach((n) => {
      const onEnter = () => {
        hoverRef.current = true;
        focusChip(n.dataset.id);
      };
      const onLeave = () => {
        hoverRef.current = false;
      };
      const onTap = (e) => {
        e.preventDefault();
        focusChip(n.dataset.id, true);
      };
      if (!TOUCH) {
        n.addEventListener("pointerenter", onEnter);
        n.addEventListener("pointerleave", onLeave);
      }
      n.addEventListener("click", onTap);
      extra.push(() => {
        if (!TOUCH) {
          n.removeEventListener("pointerenter", onEnter);
          n.removeEventListener("pointerleave", onLeave);
        }
        n.removeEventListener("click", onTap);
      });
    });

    /* ---------- the board tilts toward the cursor ---------- */
    if (!TOUCH && !REDUCED) {
      const tx = gsap.quickTo(tilt, "rotationX", { duration: 1.1, ease: "power3" });
      const ty = gsap.quickTo(tilt, "rotationY", { duration: 1.1, ease: "power3" });
      const onMove = (e) => {
        const rc = stage.getBoundingClientRect();
        const nx = (e.clientX - (rc.left + rc.width / 2)) / rc.width;
        const ny = (e.clientY - (rc.top + rc.height / 2)) / rc.height;
        ty(nx * 5);
        tx(13 + ny * -4);
      };
      const onOut = () => {
        tx(13);
        ty(0);
      };
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onOut);
      extra.push(() => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", onOut);
      });
    }

    return () => {
      extra.forEach((f) => f());
      if (scanTimer) clearInterval(scanTimer);
      pulseTweens.forEach((t) => t.kill());
      svg.querySelectorAll(".cb-pulse").forEach((p) => p.remove());
    };
  }, [group, list, MOBILE]);

  /* ============================================================
     MOBILE — THE 3D DEAL RACK (coverflow)
  ============================================================ */
  useEffect(() => {
    if (!MOBILE) return;
    const fan = fanRef.current;
    const sec = secRef.current;
    if (!fan || !sec) return;

    let spacing = Math.min(118, window.innerWidth * 0.27);
    const onResize = () => {
      spacing = Math.min(118, window.innerWidth * 0.27);
      renderFan();
    };
    window.addEventListener("resize", onResize);

    const cards = () => gsap.utils.toArray(".cf-card", fan);

    /* position every card around the current float position */
    function renderFan() {
      const pos = posRef.current;
      cards().forEach((el, i) => {
        const off = i - pos;
        const abs = Math.abs(off);
        if (abs > 3.2) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          el.style.transform = "translate(-50%,-50%) translateX(" + off * spacing + "px) translateZ(-260px)";
          return;
        }
        el.style.opacity = String(Math.max(0, 1 - abs * 0.24));
        el.style.pointerEvents = abs > 3.1 ? "none" : "auto";
        el.style.zIndex = String(100 - Math.round(abs * 10));
        el.style.transform =
          "translate(-50%,-50%) translateX(" +
          (off * spacing).toFixed(1) +
          "px) rotateY(" +
          (-off * 36).toFixed(1) +
          "deg) translateZ(" +
          (-abs * 105).toFixed(1) +
          "px)";
      });
      const dots = sec.querySelectorAll(".cf-dot");
      dots.forEach((d, i) => d.classList.toggle("is-on", i === Math.round(pos) % Math.max(1, dots.length)));
    }

    /* glide to a position */
    function glideTo(target, instant) {
      const t = Math.max(0, Math.min(list.length - 1, target));
      if (instant) {
        posRef.current = t;
        renderFan();
        setActive(Math.round(t));
        return;
      }
      gsap.to(posRef, {
        v: t,
        duration: 0.65,
        ease: "power3.out",
        onUpdate: renderFan,
        onComplete: () => {
          posRef.current = t;
          renderFan();
        },
      });
      setActive(Math.round(t));
    }

    /* drag / swipe */
    const onDown = (e) => {
      dragRef.current = {
        startX: e.clientX,
        startPos: posRef.current,
        moved: 0,
        raf: null,
      };
      gsap.killTweensOf(posRef);
      try {
        fan.setPointerCapture && fan.setPointerCapture(e.pointerId);
      } catch (_) {
        /* synthetic / stale pointerId — capture is an optimisation only */
      }
    };
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      d.moved = Math.max(d.moved, Math.abs(dx));
      posRef.current = Math.max(-0.6, Math.min(list.length - 0.4, d.startPos - dx / spacing));
      renderFan();
    };
    const onUp = () => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d) return;
      if (d.moved < 8) return; /* it was a tap — the click handler takes it */
      glideTo(Math.round(posRef.current));
    };
    fan.addEventListener("pointerdown", onDown);
    fan.addEventListener("pointermove", onMove);
    fan.addEventListener("pointerup", onUp);
    fan.addEventListener("pointercancel", onUp);

    /* tap a card — bring it home */
    cards().forEach((el, i) => {
      const onTap = (e) => {
        if (dragRef.current && dragRef.current.moved > 8) return;
        e.preventDefault();
        scanHoldRef.current = performance.now() + 9000;
        glideTo(i);
      };
      el.addEventListener("click", onTap);
    });

    /* idle auto-rotate while on stage */
    let onStage = false;
    const io = new IntersectionObserver(([e]) => (onStage = e.isIntersecting), { threshold: 0.15 });
    io.observe(fan);
    const auto = setInterval(() => {
      if (!onStage || document.hidden || dragRef.current) return;
      if (performance.now() < scanHoldRef.current) return;
      glideTo((Math.round(posRef.current) + 1) % list.length);
    }, 3800);

    renderFan();

    return () => {
      window.removeEventListener("resize", onResize);
      fan.removeEventListener("pointerdown", onDown);
      fan.removeEventListener("pointermove", onMove);
      fan.removeEventListener("pointerup", onUp);
      fan.removeEventListener("pointercancel", onUp);
      clearInterval(auto);
      io.disconnect();
      gsap.killTweensOf(posRef);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, list, MOBILE]);

  /* mobile entrance effects */
  useLayoutEffect(() => {
    if (!MOBILE) return;
    const sec = secRef.current;
    if (!sec) return;
    const ctx = gsap.context(() => {
      revealEach(sec, [
        {
          sel: ".cf-stage",
          from: { y: 50, opacity: 0, rotationX: -16, transformPerspective: 1100 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.9, ease: "power3.out" },
          start: "top 92%",
        },
        {
          sel: ".cb-dossier",
          from: { y: 40, opacity: 0, rotationY: -12, transformPerspective: 900 },
          to: { y: 0, opacity: 1, rotationY: 0, duration: 0.75, ease: "power3.out" },
          start: "top 96%",
        },
      ]);

      const fan = fanRef.current;
      const cards = fan ? gsap.utils.toArray(".cf-card", fan) : [];
      if (cards.length) {
        const cardTl = gsap.timeline({ paused: true }).fromTo(
          cards,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.42,
            stagger: 0.055,
            ease: "power2.out",
            clearProps: "clipPath",
          },
        );
        ScrollTrigger.create({
          trigger: fan,
          start: "top 88%",
          onEnter: () => cardTl.restart(),
          onEnterBack: () => cardTl.restart(),
        });
      }
    }, sec);
    return () => ctx.revert();
  }, [MOBILE]);

  /* ---------- dossier sync: hot traces + highlight + swap ---------- */
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const id = cur?.id;

    /* hot traces on the board */
    const svg = svgRef.current;
    if (svg) {
      const hot = (el) => el.dataset.a === id || el.dataset.b === id;
      svg.querySelectorAll(".cb-trace").forEach((p) => p.classList.toggle("is-hot", hot(p)));
      svg.querySelectorAll(".cb-pad").forEach((p) => p.classList.toggle("is-hot", hot(p)));
      sec.querySelectorAll(".cb-chip").forEach((n) => n.classList.toggle("is-act", n.dataset.id === id));
    }

    if (!prefersReduced()) {
      gsap.fromTo(
        sec.querySelectorAll(".cb-dossier .cb-swap"),
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.035, ease: "power3.out", overwrite: "auto" },
      );
    }
  }, [active, group, cur]);

  const switchGroup = (g) => {
    if (g === group) return;
    setGroup(g);
    setActive(0);
    posRef.current = 0;
  };

  const selectFromReel = (idx) => {
    scanHoldRef.current = performance.now() + 7000;
    setActive(idx);
    posRef.current = idx;
  };

  /* ---------------- dossier body (shared by both screens) ---------------- */
  const dossier = (
    <aside className="cb-dossier" aria-live="polite">
      <p className="cb-dscope mono">
        <i aria-hidden="true" />
        OSCILLOSCOPE — SIGNAL LOCKED
      </p>
      <p className="cb-dtag mono cb-swap">
        {cur.cat} · TIER {cur.tier} {TIER_LABEL[cur.tier].toUpperCase()}
      </p>
      <h3 className="cb-dname cb-swap">{cur.name}</h3>
      <p className="cb-ddesc cb-swap">{cur.desc}</p>
      <p className="cb-drel cb-swap">
        <em>TRACE LINKED</em>
        {cur.rel.map((rid) => {
          const rt = TECH.find((x) => x.id === rid);
          return rt ? (
            <i key={rid}>
              <img src={rt.icon} alt="" loading="lazy" />
              {rt.name}
            </i>
          ) : null;
        })}
      </p>
      <div className="cb-dstatus mono" aria-hidden="true">
        <span className="cb-dled on" />
        <span className="cb-dled on" />
        <span className="cb-dled" />
        <span>
          {MOBILE ? "RACK STABLE" : "BOARD STABLE"} — {list.length} NODES LIVE
        </span>
      </div>
    </aside>
  );

  return (
    <section className="sec" id="technology" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">03</span>
        <span className="sh-name">Technology — The Stack</span>
        <span className="sh-line"></span>
      </header>

      <div className="cb-head">
        <h2 className="cb-h">
          {TECH.length} systems <em className="serif">{MOBILE ? "on the rack." : "on the board."}</em>
        </h2>
        <p className="cb-sub">
          {MOBILE ? (
            <>
              Swipe the <b>3D card rack</b> — every technology is a DIMM you can pull. The scope
              prints the selected card below.
            </>
          ) : (
            <>
              A living <b>3D circuit board</b> — every technology is a chip standing on the PCB,
              wired to the stack it works with. Hover a chip to lift it and run its traces hot.
            </>
          )}
        </p>

        <div className="cb-reel" aria-label="Rolling technology stack">
          <div className="cb-reel-track">
            {[0, 1].map((copy) =>
              list.map((t, i) => (
                <button
                  type="button"
                  className={"cb-reel-item mono" + (i === active ? " is-active" : "")}
                  key={copy + "-" + t.id}
                  onClick={() => selectFromReel(i)}
                  tabIndex={copy === 0 ? 0 : -1}
                  aria-hidden={copy === 1 ? "true" : undefined}
                  aria-label={copy === 0 ? t.name + " — show details" : undefined}
                >
                  <img src={t.icon} alt="" loading="lazy" draggable="false" />
                  <span>{t.short || t.name}</span>
                </button>
              )),
            )}
          </div>
        </div>

        <div className="cb-filters" role="tablist" aria-label="Technology groups">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={group === g}
              className={"cb-tab mono" + (group === g ? " is-on" : "")}
              onClick={() => switchGroup(g)}
            >
              {g}
              <i>{counts[g] || 0}</i>
            </button>
          ))}
        </div>
      </div>

      {/* ============================ MOBILE — THE 3D DEAL RACK ============================ */}
      {MOBILE && (
        <div className="cf-wrap">
          <div className="cf-stage" ref={fanRef} aria-label="Technology rack — swipe to browse">
            {list.map((t, i) => (
              <button
                type="button"
                className={"cf-card mono" + (i === active ? " is-on" : "")}
                key={t.id}
                data-id={t.id}
                aria-label={t.name + " — " + t.cat}
              >
                <span className="cf-socket" aria-hidden="true">
                  <img src={t.icon} alt="" loading="lazy" draggable="false" />
                  <i className="cf-socket-ring" />
                  <i className="cf-socket-notch" />
                </span>
                <b className="cf-name">{t.short || t.name}</b>
                <span className="cf-meta">
                  <i className="cf-tier">{TIER_LABEL[t.tier].toUpperCase()}</i>
                  <i className="cf-cat">{t.cat.toUpperCase()}</i>
                </span>
              </button>
            ))}
          </div>
          <div className="cf-dots" aria-hidden="true">
            {list.map((t, i) => (
              <i key={t.id} className={"cf-dot" + (i === active ? " is-on" : "")} />
            ))}
          </div>
          <p className="cf-note mono" aria-hidden="true">
            <i aria-hidden="true" />
            SWIPE THE RACK · TAP A CARD — {list.length} LIVE
          </p>

          {dossier}
        </div>
      )}

      {/* ============================ DESKTOP — THE CIRCUIT LAB ============================ */}
      {!MOBILE && (
      <div className="cb-lab">
        <div className="cb-stage" ref={stageRef}>
          <div className="cb-tilt" ref={tiltRef}>
            <div className="cb-board">
              {/* solder mask texture */}
              <span className="cb-mask" aria-hidden="true" />

              {/* copper traces */}
              <svg
                className="cb-traces"
                ref={svgRef}
                viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {traces.map((t) => (
                  <g key={t.key}>
                    <path className="cb-trace" data-a={t.a} data-b={t.b} d={t.d} />
                    <circle className="cb-pad" data-a={t.a} data-b={t.b} cx={t.ax} cy={t.ay} r="5" />
                    <circle className="cb-pad" data-a={t.a} data-b={t.b} cx={t.bx} cy={t.by} r="5" />
                  </g>
                ))}
              </svg>

              {/* the IC packages */}
              {list.map((t) => {
                const p = layout.get(t.id);
                if (!p) return null;
                return (
                  <button
                    type="button"
                    className={"cb-chip mono" + (t.tier === 1 ? " is-core" : "")}
                    key={t.id}
                    data-id={t.id}
                    style={{ left: p.x + "%", top: p.y + "%" }}
                    aria-label={t.name + " — " + t.cat}
                  >
                    <i className="cb-chip-pin pl" aria-hidden="true" />
                    <i className="cb-chip-pin pr" aria-hidden="true" />
                    <span className="cb-chip-notchole" aria-hidden="true" />
                    <span className="cb-chip-ic">
                      <img src={t.icon} alt="" loading="lazy" draggable="false" />
                    </span>
                    <b className="cb-chip-name">{t.short || t.name}</b>
                    <i className="cb-chip-tier">{TIER_LABEL[t.tier].toUpperCase()}</i>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="cb-stage-note mono" aria-hidden="true">
            {isTouch() ? "TAP A CHIP — IT LIFTS OUT OF ITS SOCKET" : "HOVER A CHIP — IT LIFTS, ITS TRACES RUN HOT"}
          </p>
        </div>

        {dossier}
      </div>
      )}
    </section>
  );
}
