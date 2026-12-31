import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FOCUS, LANGS, EDUCATION } from "../data.js";
import { reveal, revealEach, revealCounters } from "../lib/reveal.js";
import { isTouch, prefersReduced, scrambleCycle } from "../lib/device.js";
import aboutImg from "../assets/images/about.png";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { n: 18, plus: true, label: "Technologies" },
  { n: 4, plus: false, label: "Certifications" },
  { n: 3, plus: true, label: "Projects Built" },
  { n: 7.3, decimal: true, label: "CGPA / 10" },
];

/* Career milestones — consistent with data.js (education, certs, internships) */
const MILESTONES = [
  { y: "2021", t: "B.E. Computer Science begins", o: "Nellai College of Engineering — Tamil Nadu" },
  { y: "2024", t: "Full stack foundations certified", o: "Udemy Academy — Web Bootcamp + React e-commerce" },
  { y: "2024", t: "First industry exposure", o: "AI & ML Internship — Neural Transformers AI, Chennai" },
  { y: "2025", t: "Graduated B.E. CSE", o: "CGPA 7.3 / 10 — Nellai College of Engineering" },
  { y: "2026", t: "Python Full Stack Intern", o: "Futura Labs — Kochi, Kerala", live: true },
];

const KICKER_PHRASES = [
  "DOSSIER 01 — IDENTITY RECORD",
  "CLASS OF 2026 — FULL STACK",
  "KOCHI — 9.93°N / 76.26°E",
];

/* ============================================================
   ABOUT v7 — "THE HOLO DOSSIER".

   Not a box grid — a declassified hologram file:

   · a HOLOGRAPHIC PHOTO PLATE — the portrait floats in a
     3D frame with corner brackets, a scanning beam that
     sweeps forever and a holo shimmer (tilts toward the
     cursor on laptops, tilts with scroll on phones)
   · flip-down stat plates that count up as they land
   · focus rows wired like a circuit — a light line draws
     into each node as it enters
   · a depth timeline with parallax ghost years
   · an embossed education plate with a rotating light sweep

   Light FX: a huge conic lighthouse beam slowly rotating
   behind the whole section. Every block arrives on its OWN
   3D trigger — laptop and phone get the full show.
============================================================ */
export default function About() {
  const secRef = useRef(null);
  const kickRef = useRef(null);
  const [color, setColor] = useState(false);

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];

    const ctx = gsap.context(() => {
      /* kicker + display headline — 3D line flips */
      reveal(scope, [
        {
          sel: ".ab-kicker",
          from: { y: 16, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        },
        {
          sel: ".ab-head .ln > span",
          from: { yPercent: 118, rotationX: -52 },
          to: { yPercent: 0, rotationX: 0, duration: 1.05, stagger: 0.13, ease: "power4.out" },
          trigger: ".ab-head",
          start: "top 84%",
        },
      ]);

      /* every block arrives on its OWN 3D trigger — mobile included */
      revealEach(scope, [
        {
          sel: ".ab-photo",
          from: { y: 60, opacity: 0, rotationY: -22, rotationZ: -3, transformPerspective: 1100 },
          to: { y: 0, opacity: 1, rotationY: 0, rotationZ: 0, duration: 1.0, ease: "power4.out" },
          start: "top 90%",
        },
        {
          sel: ".ab-plate",
          from: { y: 44, opacity: 0, rotationY: 16, transformPerspective: 1100 },
          to: { y: 0, opacity: 1, rotationY: 0, duration: 0.85, ease: "power3.out" },
          start: "top 92%",
        },
        {
          sel: ".ab-leadwrap",
          from: { y: 44, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
          start: "top 90%",
          cls: "is-in",
        },
        {
          sel: ".ab-stat",
          from: { y: 40, opacity: 0, rotationX: -84, transformPerspective: 800 },
          to: {
            y: 0,
            opacity: 1,
            rotationX: 0,
            duration: 0.75,
            ease: "back.out(1.5)",
            clearProps: "transform",
          },
          start: "top 94%",
          cls: "is-in",
        },
        {
          sel: ".ab-fo",
          from: { x: 30, opacity: 0, rotationY: 20, transformPerspective: 900 },
          to: { x: 0, opacity: 1, rotationY: 0, duration: 0.65, ease: "power3.out", clearProps: "transform" },
          start: "top 94%",
          cls: "is-in",
        },
        {
          sel: ".ab-mv",
          from: { x: -34, opacity: 0, rotationY: -16, transformPerspective: 900 },
          to: { x: 0, opacity: 1, rotationY: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" },
          start: "top 94%",
          cls: "is-pass",
        },
        {
          sel: ".ab-edu",
          from: { y: 44, opacity: 0, rotationX: -14, transformPerspective: 1000 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.85, ease: "power3.out" },
          start: "top 92%",
          cls: "is-in",
        },
      ]);

      /* numbers count up as the plates flip down */
      revealCounters(scope, ".ab-stat b[data-count]", ".ab-stats");

      /* language bars fill on arrival */
      const bars = scope.querySelector(".ab-langs");
      if (bars) {
        const fill = () =>
          scope.querySelectorAll(".ab-lang").forEach((l) => {
            const bar = l.querySelector("i");
            if (bar) bar.style.transform = "scaleX(" + (l.dataset.v || 0.5) + ")";
          });
        if (REDUCED) fill();
        else {
          gsap.set(scope.querySelectorAll(".ab-lang i"), { scaleX: 0, transformOrigin: "left center" });
          ScrollTrigger.create({
            trigger: bars,
            start: "top 90%",
            onEnter: () => {
              scope.querySelectorAll(".ab-lang").forEach((l, k) => {
                const bar = l.querySelector("i");
                if (!bar) return;
                gsap.to(bar, {
                  scaleX: +(l.dataset.v || 0.5),
                  duration: 1.1,
                  delay: k * 0.12,
                  ease: "power3.inOut",
                });
              });
            },
            onLeaveBack: () =>
              gsap.to(scope.querySelectorAll(".ab-lang i"), { scaleX: 0, duration: 0.3 }),
          });
        }
      }

      /* the holo plate gently swings as you scroll past (all screens) */
      const photo = scope.querySelector(".ab-photo");
      if (!REDUCED && photo) {
        gsap.fromTo(
          photo,
          { rotationY: 4, transformPerspective: 1100 },
          {
            rotationY: -4,
            ease: "none",
            scrollTrigger: { trigger: ".ab-grid", start: "top 85%", end: "bottom 25%", scrub: 0.6 },
          },
        );
      }

      /* ghost years drift at their own depth on the timeline */
      if (!REDUCED) {
        gsap.utils.toArray(".ab-mv-y", scope).forEach((y) => {
          gsap.fromTo(
            y,
            { y: 26 },
            {
              y: -26,
              ease: "none",
              scrollTrigger: { trigger: y.closest(".ab-mv"), start: "top bottom", end: "bottom top", scrub: 0.7 },
            },
          );
        });
        /* the spine draws itself */
        const spine = scope.querySelector(".ab-route-line i");
        if (spine) {
          gsap.to(spine, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: ".ab-mlist", start: "top 78%", end: "bottom 65%", scrub: 0.4 },
          });
        }
      }

      /* the lighthouse beam rotates forever (transform-only) */
      if (!REDUCED) {
        const beam = scope.querySelector(".ab-beam");
        if (beam) {
          const spin = gsap.to(beam, { rotation: 360, duration: 46, repeat: -1, ease: "none" });
          ScrollTrigger.create({
            trigger: scope,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? spin.play() : spin.pause()),
          });
        }
      }
    }, scope);

    /* LAPTOP — the holo plate tracks the cursor */
    if (!TOUCH && !REDUCED) {
      const photo = scope.querySelector(".ab-photo-frame");
      if (photo) {
        gsap.set(photo, { transformPerspective: 1100 });
        const rx = gsap.quickTo(photo, "rotationX", { duration: 0.7, ease: "power3" });
        const ry = gsap.quickTo(photo, "rotationY", { duration: 0.7, ease: "power3" });
        const onMove = (e) => {
          const r = photo.getBoundingClientRect();
          const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
          ry(nx * 10);
          rx(ny * -8);
          photo.style.setProperty("--gx", ((nx + 1) * 50).toFixed(1) + "%");
          photo.style.setProperty("--gy", ((ny + 1) * 50).toFixed(1) + "%");
        };
        const onLeave = () => {
          rx(0);
          ry(0);
          photo.style.setProperty("--gx", "50%");
          photo.style.setProperty("--gy", "50%");
        };
        photo.addEventListener("pointermove", onMove);
        photo.addEventListener("pointerleave", onLeave);
        extra.push(() => {
          photo.removeEventListener("pointermove", onMove);
          photo.removeEventListener("pointerleave", onLeave);
        });
      }
    }

    return () => {
      extra.forEach((f) => f());
      ctx.revert();
    };
  }, []);

  /* the kicker decodes itself — cycling phrases */
  useEffect(() => {
    const el = kickRef.current;
    if (!el) return;
    const stop = scrambleCycle(el, KICKER_PHRASES, { hold: 3.2, dur: 0.85 });
    return () => stop && stop();
  }, []);

  return (
    <section className="sec" id="about" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">01</span>
        <span className="sh-name">About — Profile</span>
        <span className="sh-line"></span>
      </header>

      <div className="ab">
        {/* the lighthouse — a slow conic beam behind everything */}
        <span className="ab-beam" aria-hidden="true" />

        <p className="ab-kicker mono">
          <i aria-hidden="true" />
          <span ref={kickRef}>{KICKER_PHRASES[0]}</span>
        </p>

        {/* display headline */}
        <h2 className="ab-head">
          <span className="ln">
            <span>Decoding the</span>
          </span>
          <span className="ln">
            <span>
              <em className="serif">developer.</em>
            </span>
          </span>
        </h2>

        {/* ---------- the hologram spread ---------- */}
        <div className="ab-grid">
          {/* ===== LEFT — the holo rail ===== */}
          <aside className="ab-side">
            <figure
              className={"ab-photo" + (color ? " is-color" : "")}
              role="button"
              tabIndex={0}
              aria-label="Toggle photo colour"
              aria-pressed={color}
              onClick={() => setColor((c) => !c)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setColor((c) => !c);
                }
              }}
            >
              <div className="ab-photo-frame">
                <img src={aboutImg} width="640" height="800" loading="lazy" alt="Syed Thameesudeen working at his desk" />
                <span className="ab-photo-holo" aria-hidden="true" />
                <span className="ab-photo-scan" aria-hidden="true" />
                <span className="ab-brackets" aria-hidden="true">
                  <i className="b-tl" />
                  <i className="b-tr" />
                  <i className="b-bl" />
                  <i className="b-br" />
                </span>
                <span className="ab-readout mono" aria-hidden="true">
                  HOLO-IMG 01 · STABLE
                </span>
              </div>
              <figcaption className="mono">
                FIG. 01 — THE OPERATOR · <em>TAP FOR COLOUR</em>
              </figcaption>
            </figure>

            <div className="ab-plate">
              <div className="ab-plate-top">
                <p className="ab-plate-name">Syed Thameesudeen</p>
                <p className="ab-plate-role mono">PYTHON DJANGO · FULL STACK</p>
              </div>

              <ul className="ab-plate-meta mono">
                <li>
                  <b>BASE</b>
                  <span>Kochi · Kerala — IN</span>
                </li>
                <li>
                  <b>ORIGIN</b>
                  <span>Tamil Nadu</span>
                </li>
                <li>
                  <b>ZONE</b>
                  <span>IST · UTC +5:30</span>
                </li>
                <li>
                  <b>STATUS</b>
                  <span className="ab-live">
                    <i aria-hidden="true" /> Open to work
                  </span>
                </li>
              </ul>

              <div className="ab-langs">
                <p className="ab-langs-k mono">LANGUAGES</p>
                {LANGS.map((l) => (
                  <div className="ab-lang" key={l.name} data-v={l.v}>
                    <span className="ab-lang-t">
                      <b>{l.name}</b>
                      <em className="mono">{l.level}</em>
                    </span>
                    <span className="ab-lang-bar" aria-hidden="true">
                      <i />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* ===== RIGHT — the dossier column ===== */}
          <div className="ab-main">
            {/* the lead */}
            <div className="ab-leadwrap">
              <p className="ab-lead">
                I&apos;m Syed Thameesudeen — a{" "}
                <mark style={{ "--d": "0.05s" }}>Python Django</mark> full stack developer from{" "}
                <mark style={{ "--d": "0.2s" }}>Kochi</mark> who treats every{" "}
                <mark style={{ "--d": "0.35s" }}>endpoint, query and pixel</mark> as part of{" "}
                <mark style={{ "--d": "0.5s" }}>one system</mark>.
              </p>
              <p className="ab-bio">
                Trained across structured internships and production-grade builds, I work end-to-end:
                robust Django backends, decoupled REST APIs, secure JWT sessions and React interfaces
                that stay fast on real devices. From ticket workflows to prediction dashboards, I like
                software you can actually ship.
              </p>
              <p className="ab-sig mono">
                <i aria-hidden="true" /> RECORD DECLASSIFIED — KOCHI · JAN 2026
              </p>
            </div>

            {/* the flip-down stat plates */}
            <div className="ab-stats" data-counters>
              {STATS.map((s) => (
                <div className="ab-stat" key={s.label}>
                  <span className="ab-stat-notch" aria-hidden="true" />
                  <p className="ab-stat-n">
                    <b data-count={s.n} data-decimal={s.decimal ? "1" : undefined}>
                      0
                    </b>
                    {s.plus && <i>+</i>}
                  </p>
                  <span className="ab-stat-l">{s.label}</span>
                </div>
              ))}
            </div>

            {/* focus areas — wired like a circuit */}
            <div className="ab-focus">
              <p className="ab-sec-k mono">FOCUS AREAS</p>
              <ul className="ab-flist">
                {FOCUS.map((f) => (
                  <li className="ab-fo" key={f.n}>
                    <span className="ab-fo-node" aria-hidden="true">
                      <i />
                    </span>
                    <span className="ab-fo-line" aria-hidden="true" />
                    <span className="ab-fo-n mono">{f.n}</span>
                    <span className="ab-fo-t">{f.t}</span>
                    <span className="ab-fo-arrow" aria-hidden="true">
                      →
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* the depth timeline */}
            <div className="ab-route">
              <p className="ab-sec-k mono">THE ROUTE SO FAR</p>
              <div className="ab-route-body">
                <span className="ab-route-line" aria-hidden="true">
                  <i />
                </span>
                <ol className="ab-mlist">
                  {MILESTONES.map((m) => (
                    <li className={"ab-mv" + (m.live ? " is-live" : "")} key={m.y + m.t}>
                      <span className="ab-mv-dot" aria-hidden="true">
                        <i />
                      </span>
                      <span className="ab-mv-y serif">{m.y}</span>
                      <div className="ab-mv-b">
                        <p className="ab-mv-t">{m.t}</p>
                        <p className="ab-mv-o">{m.o}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* education plate */}
            <article className="ab-edu">
              <span className="ab-edu-seal" aria-hidden="true">
                <i>S</i>
              </span>
              <div className="ab-edu-main">
                <p className="ab-edu-k mono">EDUCATION — CERTIFIED</p>
                <p className="ab-edu-deg">{EDUCATION.degree}</p>
                <p className="ab-edu-school">
                  {EDUCATION.school} · {EDUCATION.place} · {EDUCATION.years}
                </p>
              </div>
              <span className="ab-edu-cgpa mono">
                CGPA <b>{EDUCATION.cgpa}</b>
              </span>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
