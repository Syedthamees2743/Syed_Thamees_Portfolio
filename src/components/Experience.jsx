import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXP, IMPACT } from "../data.js";
import { reveal, revealEach } from "../lib/reveal.js";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   EXPERIENCE — career logbook template, motion amplified.
   3D folding headline, dossier clip-wipe, and a scroll-scrubbed
   spine. Every log entry now flies in on its OWN trigger with a
   3D card entrance (fixes entries below the fold landing
   pre-animated on mobile) and the index numbers stamp in with a
   spring. The impact report closes the log with a checklist
   that ticks in line by line.
============================================================ */
export default function Experience() {
  const secRef = useRef(null);

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      reveal(scope, [
        { sel: ".sec-head", from: { y: 22, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.07 } },
        {
          sel: ".xp2-role .ln > span",
          from: { yPercent: 118, rotationX: -64 },
          to: { yPercent: 0, rotationX: 0, duration: 1.05, stagger: 0.1, ease: "power4.out" },
          trigger: ".xp2-role",
          start: "top 84%",
        },
        {
          sel: ".xp2-meta > *",
          from: { y: 30, opacity: 0, scale: 0.9 },
          to: { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.09, ease: "back.out(1.9)", clearProps: "transform" },
        },
        {
          sel: ".xp2-dossier",
          from: { y: 64, opacity: 0, clipPath: "inset(0 0 100% 0)" },
          to: { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "power4.out" },
          start: "top 84%",
        },
      ]);

      /* every log entry flies in on its OWN trigger — mobile fix:
         entries deep in a tall single-column log used to animate
         unseen; now each card performs as it scrolls into view */
      revealEach(scope, [
        {
          sel: ".xp2-entry",
          from: {
            x: -84,
            y: 56,
            opacity: 0,
            rotationX: -26,
            rotationZ: -1.8,
            scale: 0.95,
            transformPerspective: 1100,
          },
          to: {
            x: 0,
            y: 0,
            opacity: 1,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 0.95,
            ease: "power4.out",
            clearProps: "transform",
          },
          start: "top 90%",
        },
        {
          sel: ".xp2-eno",
          from: { scale: 2.3, opacity: 0, rotate: -30 },
          to: { scale: 1, opacity: 1, rotate: 0, duration: 0.6, delay: 0.24, ease: "back.out(2.8)", clearProps: "transform" },
          start: "top 90%",
        },
        {
          sel: ".xp2-report li",
          from: { x: -46, opacity: 0 },
          to: { x: 0, opacity: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" },
          start: "top 92%",
        },
      ]);

      /* spine + meter — scroll-scrubbed, transform only */
      const spine = scope.querySelector(".xp2-spine i");
      const meter = scope.querySelector(".xp2-meter i");
      if (spine && !REDUCED) {
        gsap.to(spine, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".xp2-log", start: "top 72%", end: "bottom 70%", scrub: 0.4 },
        });
      } else if (spine) {
        gsap.set(spine, { scaleY: 1 });
      }
      if (meter && !REDUCED) {
        gsap.to(meter, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".xp2-log", start: "top 72%", end: "bottom 70%", scrub: 0.4 },
        });
      } else if (meter) {
        gsap.set(meter, { scaleY: 1 });
      }

      /* entry nodes light up as you pass them */
      gsap.utils.toArray(".xp2-entry", scope).forEach((it) => {
        ScrollTrigger.create({
          trigger: it,
          start: "top 68%",
          end: "bottom 30%",
          onEnter: () => it.classList.add("is-pass"),
          onLeaveBack: () => it.classList.remove("is-pass"),
        });
      });
    }, scope);
    return () => ctx.revert();
  }, []);

  return (
    <section className="sec" id="experience" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">02</span>
        <span className="sh-name">Experience — Journey</span>
        <span className="sh-line"></span>
      </header>

      {/* ---------- role headline ---------- */}
      <div className="xp2-head">
        <h3 className="xp2-role">
          <span className="ln">
            <span>Python</span>
          </span>
          <span className="ln">
            <span>Full Stack</span>
          </span>
          <span className="ln">
            <span>
              <em className="serif">Intern</em>
            </span>
          </span>
        </h3>
        <div className="xp2-meta">
          <span className="xp2-co">
            <i></i>FUTURA LABS — KOCHI
          </span>
          <p className="xp2-when">JAN 2026 — PRESENT</p>
        </div>
      </div>

      <div className="xp2-body">
        {/* ---------- sticky dossier ---------- */}
        <aside className="xp2-side">
          <div className="xp2-dossier">
            <span className="xp2-dtag">Role Dossier</span>
            <dl>
              <div className="xp2-drow">
                <dt>Organization</dt>
                <dd>Futura Labs · Kochi, Kerala</dd>
              </div>
              <div className="xp2-drow">
                <dt>Period</dt>
                <dd>Jan 2026 — Sep 2026</dd>
              </div>
              <div className="xp2-drow">
                <dt>Project</dt>
                <dd>Smart IT Service Desk — Django full stack web application</dd>
              </div>
              <div className="xp2-drow">
                <dt>Domain</dt>
                <dd>IT Service Management & Asset Tracking</dd>
              </div>
            </dl>
            <div className="xp2-meter" aria-hidden="true">
              <i></i>
            </div>
          </div>
        </aside>

        {/* ---------- achievement log ---------- */}
        <div className="xp2-logwrap">
          <div className="xp2-spine" aria-hidden="true">
            <i></i>
          </div>
          <ol className="xp2-log">
            {EXP.map((e, i) => (
              <li key={i} className="xp2-entry">
                <span className="xp2-eno" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="xp2-ecard">
                  <h4>{e.t}</h4>
                  <p>{e.d}</p>
                  <div className="xp2-tags">
                    {e.tags.map((t) => (
                      <i key={t}>{t}</i>
                    ))}
                  </div>
                </div>
              </li>
            ))}

            {/* ---------- impact report ---------- */}
            <li className="xp2-entry xp2-report-wrap">
              <span className="xp2-eno" aria-hidden="true">
                ∑
              </span>
              <div className="xp2-ecard xp2-report">
                <h3 className="xp2-report-title">
                  Impact <em className="serif">report</em>
                </h3>
                <ul>
                  {IMPACT.map((t, i) => (
                    <li key={i}>
                      <b aria-hidden="true">✓</b>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
