import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TECH } from "../data.js";
import { isMobile, isTouch, prefersReduced } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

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

/* ============================================================
   TECH — THE HELIX CONVEYOR (all-new template).

   The stack is mounted on a true 3D ring. YOUR SCROLL is the
   motor: every pixel you scroll turns the helix and flies the
   next technology to the front, where it ignites — glow ring,
   light burst, dossier print. Orbiting light streaks ride the
   ring, the floor reflects the front tool, and a tick rail
   tracks your position.

   Two choreographies, both fully 3D + light:
   · LAPTOP — the whole helix leans toward your cursor
   · MOBILE — the helix breathes (auto sway) while scroll
     turns it 1:1, so the effect stays in your thumb's control

   Engine: one scroll-scrubbed proxy → a single render pass
   writes rotation + per-cell scale/opacity (transform only).
   No rAF loops, no drag handlers — nothing can ever fight the
   page scroll on touch screens. The whole setup lives in one
   gsap.context so a filter change rebuilds it cleanly.
============================================================ */
export default function Tech() {
  const secRef = useRef(null);
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const tiltRef = useRef(null);
  const hudRef = useRef(null);
  const railFillRef = useRef(null);

  const [group, setGroup] = useState("All");
  const [shown, setShown] = useState(0);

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

  const cur = list[Math.min(shown, list.length - 1)] || list[0] || TECH[0];
  const N = list.length;
  const step = N ? 360 / N : 360;

  /* ---------- HUD swap whenever the front tool changes ---------- */
  useLayoutEffect(() => {
    if (!hudRef.current || prefersReduced()) return;
    gsap.fromTo(
      hudRef.current.querySelectorAll(".hx-swap"),
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", overwrite: "auto" },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, group]);

  /* ---------- the helix engine (fully rebuilt on group change) ---------- */
  useLayoutEffect(() => {
    const sec = secRef.current;
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const ring = ringRef.current;
    const tilt = tiltRef.current;
    if (!sec || !wrap || !stage || !ring || !tilt || !N) return;

    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];
    const state = { armed: false, dealing: false, settled: false, front: -1, p: 0 };
    let sway = null; /* mobile breath — started only after the entrance settles */

    const ctx = gsap.context(() => {
      /* geometry: ring radius from the stage width */
      const setRadius = () => {
        const W = stage.clientWidth || 900;
        const R = W < 900 ? Math.max(148, Math.min(W * 0.42, 310)) : Math.max(290, Math.min(W * 0.3, 450));
        stage.style.setProperty("--hx-r", Math.round(R) + "px");
      };
      setRadius();

      /* pin length: one technology per step of scroll */
      const stepVh = isMobile() ? 26 : 30;
      wrap.style.height = `calc(100svh + ${Math.round((N - 1) * stepVh)}vh)`;

      const items = gsap.utils.toArray(".hx-item", stage);
      const cells = items.map((it) => it.firstElementChild);
      const ticks = gsap.utils.toArray(".hx-tickdot", sec);

      /* ---------- the single render pass (scroll truth → DOM) ---------- */
      const render = (p, force) => {
        state.p = p;
        const rot = -360 * p;
        ring.style.transform = `rotateY(${rot.toFixed(3)}deg)`;

        let bestI = 0;
        let bestA = 999;
        for (let i = 0; i < N; i++) {
          let wa = (((i * step + rot) % 360) + 360) % 360;
          if (wa > 180) wa -= 360;
          if (Math.abs(wa) < Math.abs(bestA)) {
            bestA = wa;
            bestI = i;
          }
          if (state.armed && !state.dealing) {
            const t = (Math.cos((wa * Math.PI) / 180) + 1) / 2; // 1 = facing you
            gsap.set(cells[i], {
              opacity: 0.15 + 0.85 * Math.pow(t, 1.6),
              scale: 0.78 + 0.38 * t,
            });
          }
          items[i].style.zIndex = String(100 + Math.round(Math.cos((wa * Math.PI) / 180) * 50));
        }

        if (railFillRef.current) railFillRef.current.style.transform = `scaleY(${p})`;

        /* front tool changed → HUD + glow + rail ticks */
        if (force || bestI !== state.front) {
          state.front = bestI;
          items.forEach((it, i) => it.classList.toggle("is-front", i === bestI));
          ticks.forEach((tk, i) => tk.classList.toggle("on", i === bestI));
          setShown(bestI);

          if (state.armed && !REDUCED) {
            const glow = stage.querySelector(".hx-glow");
            if (glow) {
              glow.classList.remove("is-live");
              void glow.offsetWidth;
              glow.classList.add("is-live");
            }
          }
        }
      };

      /* ---------- entrance: the helix assembles from deep space ---------- */
      const hudEls = [sec.querySelector(".hx-hud"), sec.querySelector(".hx-rail")];

      if (!REDUCED) {
        gsap.set(tilt, { opacity: 0, y: 80, rotationX: 16, transformPerspective: 1200 });
        gsap.set(cells, { z: -560, opacity: 0 });
        gsap.set(hudEls, { opacity: 0, y: 18 });

        const enter = () => {
          if (state.armed) return;
          state.armed = true;
          state.dealing = true;
          gsap.to(tilt, {
            opacity: 1,
            y: 0,
            rotationX: -8,
            duration: 1.0,
            ease: "power4.out",
            onComplete: () => {
              /* hand over to device-specific motion from the settled base */
              state.settled = true;
              if (sway) sway.play();
            },
          });
          gsap.to(cells, {
            z: 0,
            opacity: 1,
            duration: 0.95,
            delay: 0.08,
            stagger: 0.035,
            ease: "power3.out",
            onComplete: () => {
              state.dealing = false;
              render(state.p, true);
            },
          });
          gsap.to(hudEls, { opacity: 1, y: 0, duration: 0.7, delay: 0.45, ease: "power3.out" });
          render(state.p, true);
        };

        const r = wrap.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.82) requestAnimationFrame(enter);
        else ScrollTrigger.create({ trigger: wrap, start: "top 82%", once: true, onEnter: enter });

        /* ---------- the motor: your scroll turns the ring ---------- */
        gsap.to(state, {
          p: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.7,
          },
          onUpdate: () => render(state.p),
        });
      } else {
        state.armed = true;
        gsap.set(tilt, { rotationX: -8, transformPerspective: 1200 });
        render(0, true);
      }

      /* ---------- device-specific choreography ---------- */
      if (!TOUCH && !REDUCED) {
        /* LAPTOP — the helix leans toward the cursor */
        const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3" });
        const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3" });
        const onMove = (e) => {
          if (!state.settled) return; /* never fight the entrance */
          const rc = stage.getBoundingClientRect();
          const nx = (e.clientX - rc.left) / rc.width - 0.5;
          const ny = (e.clientY - rc.top) / rc.height - 0.5;
          rx(-8 + ny * 5);
          ry(nx * 7);
        };
        const onLeave = () => {
          rx(-8);
          ry(0);
        };
        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerleave", onLeave);
        extra.push(() => {
          stage.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointerleave", onLeave);
        });
      } else if (!REDUCED) {
        /* MOBILE — the helix breathes while scroll turns it
           (relative tween: oscillates the settled -8° base ±3°) */
        sway = gsap.to(tilt, {
          rotationX: "+=3",
          duration: 3.2,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          paused: true,
        });
        extra.push(() => sway && sway.kill());
      }

      /* radius reacts to resizes */
      const onResize = () => {
        setRadius();
        render(state.p, true);
      };
      window.addEventListener("resize", onResize);
      extra.push(() => window.removeEventListener("resize", onResize));
    }, sec);

    /* other sections' triggers must learn the new pin height */
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      extra.forEach((f) => f());
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, N]);

  return (
    <section className="sec" id="technology" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">03</span>
        <span className="sh-name">Technology — The Stack</span>
        <span className="sh-line"></span>
      </header>

      <div className="hx-head">
        <h2 className="hx-h">
          {TECH.length} tools on one <em className="serif">helix</em>.
        </h2>
        <p className="hx-sub">
          The stack spins on a 3D ring and <b>your scroll is the motor</b> — every turn flies the next
          tool to the front and ignites it.
        </p>

        <div className="hx-filters" role="tablist" aria-label="Technology groups">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={group === g}
              className={"hx-tab mono" + (group === g ? " is-on" : "")}
              onClick={() => setGroup((cur) => (cur === g ? cur : g))}
            >
              {g}
              <i>{counts[g] || 0}</i>
            </button>
          ))}
        </div>
      </div>

      {/* ---------- the scroll-driven helix ---------- */}
      <div className="hx-wrap" ref={wrapRef}>
        <div className="hx-sticky">
          <div className="hx-stage" ref={stageRef}>
            <span className="hx-floor" aria-hidden="true" />
            <span className="hx-glow" aria-hidden="true" />

            <div className="hx-tilt" ref={tiltRef}>
              <div className="hx-ring" ref={ringRef}>
                {list.map((t, i) => (
                  <div
                    className="hx-item"
                    key={t.id}
                    style={{ "--a": (i * step).toFixed(3) + "deg" }}
                  >
                    <div className="hx-cell">
                      <span className="hx-ic">
                        <img src={t.icon} alt="" loading="lazy" draggable="false" />
                      </span>
                      <b className="hx-nm">{t.name}</b>
                      <span className="hx-tier mono" aria-hidden="true">
                        <i className={t.tier >= 1 ? "f" : ""} />
                        <i className={t.tier >= 2 ? "f" : ""} />
                        <i className={t.tier >= 3 ? "f" : ""} />
                      </span>
                    </div>
                  </div>
                ))}
                {/* orbiting light streaks */}
                <i className="hx-streak s1" style={{ "--a": "26deg" }} aria-hidden="true" />
                <i className="hx-streak s2" style={{ "--a": "150deg" }} aria-hidden="true" />
                <i className="hx-streak s3" style={{ "--a": "266deg" }} aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* ---------- dossier HUD ---------- */}
          <div className="hx-hud" ref={hudRef} aria-live="polite">
            <p className="hx-cat mono hx-swap">
              <i aria-hidden="true" />
              {cur.cat} · T{cur.tier} {TIER_LABEL[cur.tier]} tier
            </p>
            <h3 className="hx-title hx-swap">{cur.name}</h3>
            <p className="hx-desc hx-swap">{cur.desc}</p>
            <p className="hx-rel hx-swap">
              <em>pairs with</em>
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
          </div>

          {/* ---------- position rail (ticks, no numbers) ---------- */}
          <div className="hx-rail" aria-hidden="true">
            <span className="hx-rail-track">
              <i className="hx-rail-fill" ref={railFillRef} />
            </span>
            <span className="hx-rail-dots">
              {list.map((_, i) => (
                <i key={i} className="hx-tickdot" />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* ---------- finale: the whole stack rolls past ---------- */}
      <div className="hx-finale" aria-hidden="true">
        <div className="mq hx-frow">
          <div className="mq-track" style={{ "--mq-dur": "38s" }}>
            {[...TECH, ...TECH].map((t, i) => (
              <span className="hx-fitem" key={"a" + i}>
                <img src={t.icon} alt="" loading="lazy" />
                <b>{t.name}</b>
              </span>
            ))}
          </div>
        </div>
        <div className="mq hx-frow">
          <div className="mq-track is-rev" style={{ "--mq-dur": "46s" }}>
            {[...TECH, ...TECH].reverse().map((t, i) => (
              <span className="hx-fitem" key={"b" + i}>
                <img src={t.icon} alt="" loading="lazy" />
                <b>{t.name}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
