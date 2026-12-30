import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FOCUS, LANGS } from "../data.js";
import { reveal, revealEach, revealCounters } from "../lib/reveal.js";
import aboutImg from "../assets/images/about.png";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { n: 3, plus: true, label: "Projects Built", note: "1" },
  { n: 3, plus: false, label: "Certifications", note: "2" },
  { n: 16, plus: true, label: "Technologies", note: "3" },
];

/* Career milestones — consistent with data.js (education, certs, internships) */
const ROADMAP = [
  { y: "2021", t: "B.E. Computer Science begins", o: "Nellai College of Engineering — Tamil Nadu" },
  { y: "2024", t: "Full stack foundations certified", o: "Udemy Academy — Complete Full Stack Web Development Bootcamp" },
  { y: "2024", t: "First industry exposure", o: "AI & ML Internship — Neural Transformers AI, Chennai" },
  { y: "2025", t: "Graduated B.E. CSE", o: "CGPA 7.3 / 10 — Nellai College of Engineering" },
  { y: "2026", t: "Python Full Stack Intern", o: "Futura Labs — Kochi, Kerala" },
];

/* ============================================================
   ABOUT — EDITORIAL GAZETTE (new template).
   The section reads like a magazine spread:

   masthead → cover headline → arch portrait (tap for colour)
   + drop-cap manifesto → stat band → giant pull quote →
   outline-year journey log → craft index → newspaper fact
   columns (education · currently · languages).

   Every block enters on its OWN trigger (revealEach) so a
   stacked phone layout still animates each spread as it
   scrolls into view. Transform/opacity only → silky.
============================================================ */
export default function About() {
  const secRef = useRef(null);
  const [color, setColor] = useState(false);

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      /* headline + masthead */
      reveal(scope, [
        {
          sel: ".ed-mast > *",
          from: { y: 14, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.55, stagger: 0.09, ease: "power3.out" },
        },
        {
          sel: ".ed-head .ln > span",
          from: { yPercent: 118, rotationX: -52 },
          to: { yPercent: 0, rotationX: 0, duration: 1.05, stagger: 0.13, ease: "power4.out" },
          trigger: ".ed-head",
          start: "top 84%",
        },
      ]);

      /* every spread / row / column — its own trigger */
      revealEach(scope, [
        {
          sel: ".ed-fig",
          from: { y: 60, opacity: 0, scale: 0.97 },
          to: { y: 0, opacity: 1, scale: 1, duration: 0.95, ease: "power3.out", clearProps: "transform" },
          start: "top 88%",
        },
        {
          sel: ".ed-lead, .ed-bio, .ed-keys",
          from: { y: 34, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", clearProps: "transform" },
          start: "top 88%",
        },
        {
          sel: ".ed-stat",
          from: { y: 46, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", clearProps: "transform" },
          start: "top 92%",
        },
        {
          sel: ".ed-quote",
          from: { y: 40, opacity: 0, scale: 0.96 },
          to: { y: 0, opacity: 1, scale: 1, duration: 1.0, ease: "power3.out", clearProps: "transform" },
          start: "top 86%",
        },
        {
          sel: ".ed-sec-head",
          from: { y: 20, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" },
          start: "top 92%",
        },
        {
          sel: ".ed-tl-item",
          from: { y: 44, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.75, ease: "power3.out", clearProps: "transform" },
          start: "top 93%",
        },
        {
          sel: ".ed-craft-item",
          from: { x: -46, opacity: 0 },
          to: { x: 0, opacity: 1, duration: 0.7, ease: "power4.out", clearProps: "transform" },
          start: "top 94%",
        },
        {
          sel: ".ed-col",
          from: { y: 54, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", clearProps: "transform" },
          start: "top 92%",
        },
      ]);

      revealCounters(scope, ".ed-num span", ".ed-stats");

      /* language bars — fill when the facts column arrives */
      const bars = gsap.utils.toArray(".ed-bar-track i", scope);
      if (bars.length) {
        bars.forEach((b) => b.setAttribute("data-rv", "1"));
        if (REDUCED) {
          bars.forEach((b) => (b.style.transform = "scaleX(1)"));
        } else {
          const tl = gsap.timeline({ paused: true });
          tl.fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.14 });
          ScrollTrigger.create({
            trigger: scope.querySelector(".ed-langs"),
            start: "top 88%",
            onEnter: () => tl.play(0),
            onEnterBack: () => tl.play(0),
            onLeaveBack: () => tl.pause(0),
          });
        }
      }

      /* the portrait breathes against the scroll */
      const photo = scope.querySelector(".ed-arch img");
      if (!REDUCED && photo) {
        gsap.fromTo(
          photo,
          { yPercent: -4 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: ".ed-fig", start: "top 75%", end: "bottom 35%", scrub: 0.5 },
          },
        );
      }
    }, scope);
    return () => ctx.revert();
  }, []);

  return (
    <section className="sec" id="about" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">01</span>
        <span className="sh-name">About — Profile</span>
        <span className="sh-line"></span>
      </header>

      <div className="ed">
        {/* masthead */}
        <div className="ed-mast">
          <span className="ed-mast-mark">VOL. 05 — ISSUE 01</span>
          <span className="ed-mast-line" aria-hidden="true"></span>
          <span>THE DEVELOPER GAZETTE · KOCHI EDITION</span>
        </div>

        {/* cover headline */}
        <h2 className="ed-head">
          <span className="ln">
            <span>The developer</span>
          </span>
          <span className="ln">
            <span>
              behind <em className="serif">the terminal.</em>
            </span>
          </span>
        </h2>

        {/* opening spread: arch portrait + manifesto */}
        <div className="ed-grid">
          <figure
            className={"ed-fig" + (color ? " is-color" : "")}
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
            <div className="ed-arch">
              <img src={aboutImg} width="640" height="800" loading="lazy" alt="Syed Thameesudeen working at his desk" />
            </div>
            <figcaption>
              <b>FIG. 01</b> — SYED THAMEESUDEEN, AT WORK · KOCHI 2026 · <em>TAP FOR COLOUR</em>
            </figcaption>
          </figure>

          <div className="ed-copy">
            <p className="ed-lead">
              I&apos;m Syed Thameesudeen — a <mark>Python</mark> full stack developer from{" "}
              <mark>Kochi</mark> who treats every endpoint, query and pixel as part of <mark>one system</mark>.
            </p>
            <p className="ed-bio">
              Python Full Stack Developer with internship and academic project experience in developing
              responsive web applications using Python, Django, Django REST Framework, React.js and
              PostgreSQL. Skilled in REST API integration, JWT authentication, role-based access control,
              database management and frontend development.
            </p>
            <ul className="ed-keys">
              <li>PYTHON</li>
              <li>DJANGO</li>
              <li>DRF</li>
              <li>REACT.JS</li>
              <li>POSTGRESQL</li>
              <li>JWT</li>
            </ul>
          </div>
        </div>

        {/* stat band */}
        <div className="ed-stats" data-counters>
          {STATS.map((s) => (
            <div className="ed-stat" key={s.label}>
              <p className="ed-num">
                <span data-count={s.n}>0</span>
                {s.plus && <i>+</i>}
              </p>
              <span className="ed-stat-label">
                {s.label}
                <sup aria-hidden="true">*{s.note}</sup>
              </span>
            </div>
          ))}
        </div>

        {/* pull quote */}
        <blockquote className="ed-quote">
          <p>
            Every endpoint, query and pixel — treated as part of <em className="serif">one system</em>.
          </p>
        </blockquote>

        {/* 02 · journey */}
        <div className="ed-sec">
          <div className="ed-sec-head">
            <b>02</b>
            <span>THE JOURNEY SO FAR</span>
            <i aria-hidden="true"></i>
          </div>
          <ol className="ed-tl">
            {ROADMAP.map((m) => (
              <li className={"ed-tl-item" + (m.live ? " is-live" : "")} key={m.y + m.t}>
                <span className="ed-tl-y">{m.y}</span>
                <div className="ed-tl-b">
                  <p className="ed-tl-t">{m.t}</p>
                  <p className="ed-tl-o">{m.o}</p>
                  {m.live && (
                    <span className="ed-live mono">
                      <i aria-hidden="true"></i>ACTIVE — JAN 2026 → PRESENT
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* 03 · craft index */}
        <div className="ed-sec">
          <div className="ed-sec-head">
            <b>03</b>
            <span>CRAFT INDEX</span>
            <i aria-hidden="true"></i>
          </div>
          <ul className="ed-craft">
            {FOCUS.map((f) => (
              <li className="ed-craft-item" key={f.n}>
                <span className="ed-craft-n">{f.n}</span>
                <span className="ed-craft-t">{f.t}</span>
                <span className="ed-craft-arrow" aria-hidden="true">
                  →
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* 04 · record & facts — newspaper columns */}
        <div className="ed-sec">
          <div className="ed-sec-head">
            <b>04</b>
            <span>RECORD &amp; FACTS</span>
            <i aria-hidden="true"></i>
          </div>
          <div className="ed-cols">
            <div className="ed-col">
              <span className="ed-coltag">EDUCATION</span>
              <p className="big">B.E. Computer Science</p>
              <p className="co">Nellai College of Engineering · 2021–2025</p>
              <p className="ed-cgpa mono">
                CGPA <b>7.3 / 10</b>
              </p>
            </div>

            <div className="ed-col">
              <span className="ed-coltag">CURRENTLY</span>
              <p className="big">Python Full Stack Intern</p>
              <p className="co">Futura Labs — Kochi, Kerala</p>
              <span className="ed-live mono">
                <i aria-hidden="true"></i>COMPLETED · JAN — SEP 2026
              </span>
            </div>

            <div className="ed-col ed-langs">
              <span className="ed-coltag">LANGUAGES</span>
              {LANGS.map((l) => (
                <div className="ed-bar" key={l.name}>
                  <div className="ed-bar-row">
                    <b>{l.name}</b>
                    <span>{l.level}</span>
                  </div>
                  <span className="ed-bar-track" aria-hidden="true">
                    <i style={{ "--v": Math.round(l.v * 100) + "%" }}></i>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
