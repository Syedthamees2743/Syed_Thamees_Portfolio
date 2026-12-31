import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXP, IMPACT, EDUCATION, ACADEMIC } from "../data.js";
import { reveal, revealEach } from "../lib/reveal.js";
import { isTouch, prefersReduced, scrambleCycle } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

/* deterministic flight-log stamps — stable across renders */
const STAMPS = [
  "T+00:04:12",
  "T+00:11:37",
  "T+00:26:03",
  "T+00:41:58",
  "T+01:07:44",
  "T+01:22:19",
  "T+01:45:06",
];

const KICKER_PHRASES = [
  "FLIGHT RECORDER — FUTURA LABS",
  "BLACK BOX — 7 ENTRIES RECOVERED",
  "KOCHI RUNWAY — JAN 2026",
];

/* ============================================================
   EXPERIENCE v6 — "THE FLIGHT RECORDER".

   The internship read as a recovered black box:

   · a MISSION BRIEF card that tilts in 3D toward the cursor
     (laptops) and floats gently (phones), with a live glare
   · a glowing spine that draws itself as you scroll, nodes
     igniting as you pass them
   · every achievement is a LOG ENTRY that swings out of
     depth (rotationY) with a huge parallax ghost number
     drifting behind it
   · the impact report is THE BLACK BOX — an accent panel
     with a rotating conic light border
   · education is the FLIGHT PLAN that started it all

   Laptop: entries alternate left / right of the spine.
   Phone:  the spine hugs the left edge, entries swing in
   from the right — same machine, same 3D, same light.
============================================================ */
export default function Experience() {
  const secRef = useRef(null);
  const kickRef = useRef(null);

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];

    const ctx = gsap.context(() => {
      /* ---------- head reveals ---------- */
      reveal(scope, [
        { sel: ".sec-head", from: { y: 22, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.07 } },
        {
          sel: ".fr-lede .ln > span",
          from: { yPercent: 118, rotationX: -56, transformPerspective: 900 },
          to: { yPercent: 0, rotationX: 0, duration: 1.05, stagger: 0.1, ease: "power4.out" },
          trigger: ".fr-lede",
          start: "top 86%",
        },
        {
          sel: ".fr-sub",
          from: { y: 16, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        },
      ]);

      /* ---------- the mission brief swings in ---------- */
      revealEach(scope, [
        {
          sel: ".fr-brief",
          from: { y: 56, opacity: 0, rotationX: -16, transformPerspective: 1000 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.9, ease: "power4.out", clearProps: "transform" },
          start: "top 90%",
        },
        {
          sel: ".fr-item",
          from: { x: -46, opacity: 0, rotationY: -22, transformPerspective: 1000 },
          to: { x: 0, opacity: 1, rotationY: 0, duration: 0.8, ease: "power4.out", clearProps: "transform" },
          start: "top 92%",
          cls: "is-pass",
        },
        {
          sel: ".fr-node",
          from: { scale: 0, opacity: 0 },
          to: { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.6)", clearProps: "transform" },
          start: "top 94%",
        },
        {
          sel: ".fr-box",
          from: { y: 60, opacity: 0, rotationX: -18, transformPerspective: 1100 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.95, ease: "power4.out", clearProps: "transform" },
          start: "top 90%",
        },
        {
          sel: ".fr-plan",
          from: { y: 50, opacity: 0, rotationY: 14, transformPerspective: 1000 },
          to: { y: 0, opacity: 1, rotationY: 0, duration: 0.85, ease: "power3.out", clearProps: "transform" },
          start: "top 92%",
        },
      ]);

      /* the spine draws as you scroll */
      const spine = scope.querySelector(".fr-spine i");
      if (spine) {
        if (REDUCED) gsap.set(spine, { scaleY: 1 });
        else
          gsap.to(spine, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: ".fr-log", start: "top 72%", end: "bottom 68%", scrub: 0.4 },
          });
      }

      /* nodes ignite as you pass them */
      gsap.utils.toArray(".fr-item", scope).forEach((it) => {
        ScrollTrigger.create({
          trigger: it,
          start: "top 68%",
          end: "bottom 26%",
          onEnter: () => it.classList.add("is-pass"),
          onLeaveBack: () => it.classList.remove("is-pass"),
        });
      });

      /* ghost numbers drift at their own depth */
      if (!REDUCED) {
        gsap.utils.toArray(".fr-ghost", scope).forEach((g) => {
          gsap.fromTo(
            g,
            { y: 34 },
            {
              y: -34,
              ease: "none",
              scrollTrigger: { trigger: g.closest(".fr-item"), start: "top bottom", end: "bottom top", scrub: 0.7 },
            },
          );
        });
      }
    }, scope);

    /* LAPTOP — the brief card tilts to the cursor with a glare */
    if (!TOUCH && !REDUCED) {
      const brief = scope.querySelector(".fr-brief");
      if (brief) {
        gsap.set(brief, { transformPerspective: 1100 });
        const rx = gsap.quickTo(brief, "rotationX", { duration: 0.7, ease: "power3" });
        const ry = gsap.quickTo(brief, "rotationY", { duration: 0.7, ease: "power3" });
        const onMove = (e) => {
          const r = brief.getBoundingClientRect();
          const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
          ry(nx * 8);
          rx(ny * -6);
          brief.style.setProperty("--gx", ((nx + 1) * 50).toFixed(1) + "%");
          brief.style.setProperty("--gy", ((ny + 1) * 50).toFixed(1) + "%");
        };
        const onLeave = () => {
          rx(0);
          ry(0);
          brief.style.setProperty("--gx", "50%");
          brief.style.setProperty("--gy", "50%");
        };
        brief.addEventListener("pointermove", onMove);
        brief.addEventListener("pointerleave", onLeave);
        extra.push(() => {
          brief.removeEventListener("pointermove", onMove);
          brief.removeEventListener("pointerleave", onLeave);
        });
      }
    }

    return () => {
      extra.forEach((f) => f());
      ctx.revert();
    };
  }, []);

  /* the kicker decodes itself */
  useLayoutEffect(() => {
    const el = kickRef.current;
    if (!el) return;
    const stop = scrambleCycle(el, KICKER_PHRASES, { hold: 3.4, dur: 0.85 });
    return () => stop && stop();
  }, []);

  return (
    <section className="sec" id="experience" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">02</span>
        <span className="sh-name">Experience — Journey</span>
        <span className="sh-line"></span>
      </header>

      <div className="fr">
        <p className="fr-kicker mono">
          <i aria-hidden="true" />
          <span ref={kickRef}>{KICKER_PHRASES[0]}</span>
        </p>

        <div className="fr-lede">
          <h2 className="fr-lede-h">
            <span className="ln">
              <span>One internship,</span>
            </span>
            <span className="ln">
              <span>
                seven <em className="serif">shipped systems.</em>
              </span>
            </span>
          </h2>
          <p className="fr-sub">
            The flight recorder from the Smart IT Service Desk internship — every log entry below is
            a real engineering achievement, sealed by the black-box impact report and opened with the
            flight plan where it all began.
          </p>
        </div>

        {/* ================= THE MISSION BRIEF ================= */}
        <div className="fr-brief">
          <span className="fr-brief-glow" aria-hidden="true" />
          <div className="fr-brief-tx">
            <p className="fr-brief-name mono">
              FLIGHT PLAN <b>STD-2743</b>
              <span className="fr-brief-badge mono">ACTIVE</span>
            </p>
            <h3 className="fr-brief-role">
              Python <em className="serif">Full Stack</em> Intern
            </h3>
            <p className="fr-brief-org mono">FUTURA LABS — KOCHI · JAN 2026 → PRESENT</p>
            <p className="fr-brief-desc">
              A production-grade AI-powered IT Service Desk built end-to-end — three roles, one
              workflow, every ticket on the clock.
            </p>
            <div className="fr-chips">
              {["Django", "DRF", "React", "PostgreSQL", "JWT"].map((c) => (
                <i key={c} className="mono">
                  {c}
                </i>
              ))}
            </div>
          </div>
          <span className="fr-brief-dial mono" aria-hidden="true">
            <i />
            ALT
            <b>10K</b>
          </span>
        </div>

        {/* ================= THE RECORDER LOG ================= */}
        <div className="fr-log">
          <div className="fr-spine" aria-hidden="true">
            <i />
          </div>
          <ol className="fr-list">
            {EXP.map((e, i) => (
              <li className="fr-item" key={i}>
                <span className="fr-node" aria-hidden="true">
                  <i />
                </span>
                <span className="fr-ghost serif" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <article className="fr-card">
                  <header className="fr-chead mono">
                    <span className="fr-stamp">
                      <i aria-hidden="true" />
                      {STAMPS[i % STAMPS.length]}
                    </span>
                    <span className="fr-cwhen">LOG {String(i + 1).padStart(2, "0")} — {e.tags[0].toUpperCase()}</span>
                  </header>
                  <h4 className="fr-t">{e.t}</h4>
                  <p className="fr-d">{e.d}</p>
                  <div className="fr-tags">
                    {e.tags.map((t) => (
                      <i key={t} className="mono">
                        {t}
                      </i>
                    ))}
                  </div>
                </article>
              </li>
            ))}

            {/* the black box — impact */}
            <li className="fr-item fr-box-item">
              <span className="fr-node is-box" aria-hidden="true">
                <i />
              </span>
              <span className="fr-ghost serif" aria-hidden="true">
                ▲▲
              </span>
              <article className="fr-box">
                <span className="fr-box-border" aria-hidden="true" />
                <header className="fr-chead mono">
                  <span className="fr-stamp is-box">
                    <i aria-hidden="true" />
                    SEALED
                  </span>
                  <span className="fr-cwhen">BLACK BOX — IMPACT REPORT</span>
                </header>
                <h4 className="fr-t">
                  Recovered from <em className="serif">main.</em>
                </h4>
                <ul className="fr-mlist">
                  {IMPACT.map((t, i) => (
                    <li key={i}>
                      <b aria-hidden="true">✓</b>
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </li>

            {/* the flight plan — education */}
            <li className="fr-item fr-plan-item">
              <span className="fr-node is-plan" aria-hidden="true">
                <i />
              </span>
              <span className="fr-ghost serif" aria-hidden="true">
                00
              </span>
              <article className="fr-plan">
                <header className="fr-chead mono">
                  <span className="fr-stamp is-plan">
                    <i aria-hidden="true" />
                    T-0
                  </span>
                  <span className="fr-cwhen">FLIGHT PLAN — WHERE IT STARTED</span>
                </header>
                <h4 className="fr-t">
                  {EDUCATION.degree}
                  <em className="serif"> · {EDUCATION.years}</em>
                </h4>
                <p className="fr-d">
                  {EDUCATION.school}, {EDUCATION.place} — CGPA {EDUCATION.cgpa}.
                </p>
                <div className="fr-academic">
                  <p className="fr-ac-kick mono">ACADEMIC PROJECT — {ACADEMIC.meta}</p>
                  <p className="fr-ac-t">{ACADEMIC.t}</p>
                  <p className="fr-ac-d">{ACADEMIC.d}</p>
                </div>
              </article>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
