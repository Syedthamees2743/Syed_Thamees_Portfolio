import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToEl } from "../lib/scroll.js";
import { PROFILE } from "../data.js";
import introImg from "../assets/images/intro.png";
import resumePdf from "../assets/images/Syed Thamees_Python Full Stack Developer.pdf";
import { isTouch, prefersReduced, scrambleCycle } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

const NAME_ROWS = ["SYED", "THAMEESUDEEN"];
const PHRASES = [
  "FULL STACK DEVELOPER",
  "BACKEND ENGINEER",
  "REST API ARCHITECT",
  "REACT INTERFACE BUILDER",
  "POSTGRESQL DATA MODELER",
];

/* deterministic 7x7 QR-ish pattern for the card back */
const QR = [
  1, 1, 1, 0, 1, 0, 1,
  0, 1, 0, 1, 0, 1, 1,
  1, 0, 1, 1, 0, 0, 1,
  0, 1, 0, 1, 1, 0, 1,
  1, 0, 0, 1, 0, 1, 0,
  0, 1, 1, 0, 1, 0, 1,
  1, 0, 1, 0, 0, 1, 1,
];

/* ============================================================
   HERO — "THE PASS DECK" (all-new landing template).

   A cinematic poster: a giant 3D-lettered name, a decoding
   role line beneath it, and the HOLO PASS — a fully
   palette-token ID card (light themes get a matching light
   card — no black text anywhere) that drops in, prints its
   data, gets VERIFIED with a light burst, floats forever,
   tilts toward the cursor (laptop) and flips on tap.

   Two choreographies, both fully 3D + light:
   · LAPTOP — cursor tilt + tracking glare + name parallax
   · MOBILE — idle 3D letter wave + travelling sheen + float
   Entrance replays whenever you return to the top; the whole
   deck lifts away on scroll (scrubbed).
============================================================ */
export default function Hero({ playIntro }) {
  const secRef = useRef(null);
  const wrapRef = useRef(null);
  const sceneRef = useRef(null);
  const decRef = useRef(null);
  const tlRef = useRef(null);
  const floatRef = useRef(null);
  const waveRef = useRef(null);

  const [flipped, setFlipped] = useState(false);

  const flipTo = (v) => {
    setFlipped(v);
    if (!sceneRef.current) return;
    if (prefersReduced()) {
      gsap.set(sceneRef.current, { rotationY: v ? 180 : 0 });
      return;
    }
    gsap.to(sceneRef.current, { rotationY: v ? 180 : 0, duration: 0.85, ease: "power3.inOut" });
  };

  useLayoutEffect(() => {
    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];

    const ctx = gsap.context(() => {
      /* ---------- entrance (paused — plays after the intro) ---------- */
      if (!REDUCED) {
        tlRef.current = gsap
          .timeline({ paused: true, defaults: { ease: "power4.out" } })
          .fromTo(".np-kicker", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0)
          .fromTo(
            ".np-lt",
            { yPercent: 85, rotationX: -88, opacity: 0 },
            { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.0, stagger: 0.034 },
            0.12,
          )
          .fromTo(".np-decode", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }, 0.62)
          /* the pass arrives */
          .fromTo(".np-strap i", { scaleY: 0 }, { scaleY: 1, duration: 0.45, stagger: 0.06, ease: "power2.inOut" }, 0.45)
          .fromTo(".np-clip", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, 0.47)
          .fromTo(
            ".np-pass",
            { y: -160, opacity: 0, rotationZ: -7 },
            { y: 0, opacity: 1, rotationZ: 0, duration: 1.05, ease: "power3.out" },
            0.58,
          )
          /* card content prints */
          .fromTo(".np-holo", { opacity: 0 }, { opacity: 1, duration: 0.45 }, 1.05)
          .fromTo(".np-photo img", { scale: 1.3 }, { scale: 1, duration: 0.8, ease: "power3.out" }, 1.0)
          .fromTo(".np-photo .np-tint", { opacity: 0 }, { opacity: 0.5, duration: 0.5 }, 1.35)
          .fromTo(
            ".np-fields > *",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.42, stagger: 0.09, ease: "power3.out" },
            1.12,
          )
          .fromTo(".np-bars i", { scaleX: 0, transformOrigin: "left" }, { scaleX: 1, duration: 0.42, stagger: 0.08, ease: "power2.out" }, 1.34)
          .fromTo(".np-chip", { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.2)" }, 1.44)
          .fromTo(".np-foot", { opacity: 0 }, { opacity: 1, duration: 0.42 }, 1.5)
          /* VERIFIED seal slams + light burst */
          .fromTo(
            ".np-seal",
            { scale: 3, opacity: 0, rotation: -32 },
            { scale: 1, opacity: 1, rotation: -12, duration: 0.34, ease: "power4.in" },
            1.78,
          )
          .fromTo(".np-burst", { opacity: 0, scale: 0.5 }, { opacity: 0.85, scale: 1, duration: 0.12, ease: "power1.in" }, 2.08)
          .to(".np-burst", { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out" }, 2.2)
          .fromTo(".np-hint", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.3)
          .fromTo(
            ".np-ctas .btn",
            { y: 26, opacity: 0, scale: 0.95 },
            { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.1, ease: "back.out(1.6)" },
            0.9,
          )
          .fromTo(".np-facts li", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 1.02)
          .fromTo(".np-bottom", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.15);

        /* ---------- the pass floats forever ---------- */
        floatRef.current = gsap.to(".np-float", {
          y: 9,
          rotationZ: 1.1,
          duration: 3.4,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          paused: true,
        });

        ScrollTrigger.create({
          trigger: secRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (s) => {
            if (s.isActive) {
              floatRef.current && floatRef.current.play();
              waveRef.current && waveRef.current.play();
            } else {
              floatRef.current && floatRef.current.pause();
              waveRef.current && waveRef.current.pause();
            }
          },
        });

        /* ---------- cinematic exit — the deck lifts away ---------- */
        gsap
          .timeline({
            scrollTrigger: { trigger: secRef.current, start: "top top", end: "bottom 42%", scrub: 0.6 },
          })
          .to(".np-row", { y: -72, opacity: 0, stagger: 0.05, ease: "none" }, 0)
          .to(".np-passzone", { y: -110, rotationZ: 5, opacity: 0, ease: "none" }, 0.06)
          .to(".np-decode, .np-ctas, .np-facts", { opacity: 0, y: -24, ease: "none" }, 0.12)
          .to(".np-bottom", { opacity: 0, ease: "none" }, 0.3);
      }
    }, secRef);

    /* ---------- LAPTOP choreography: tilt + glare + parallax ---------- */
    if (!TOUCH && !REDUCED && wrapRef.current) {
      gsap.set(wrapRef.current, { transformPerspective: 1400 });
      const rx = gsap.quickTo(wrapRef.current, "rotationX", { duration: 0.8, ease: "power3" });
      const ry = gsap.quickTo(wrapRef.current, "rotationY", { duration: 0.8, ease: "power3" });
      const nameYs = gsap
        .utils.toArray(".np-rin", secRef.current)
        .map((el, i) => gsap.quickTo(el, "y", { duration: 1.1, ease: "power3" }));
      const scene = sceneRef.current;
      const onMove = (e) => {
        const r = wrapRef.current.getBoundingClientRect();
        const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
        ry(nx * 10);
        rx(ny * -9);
        if (scene) {
          scene.style.setProperty("--gx", ((nx + 1) * 50).toFixed(1) + "%");
          scene.style.setProperty("--gy", ((ny + 1) * 50).toFixed(1) + "%");
        }
      };
      const onZone = (e) => {
        const ny = (e.clientY - window.innerHeight / 2) / window.innerHeight;
        nameYs.forEach((q, i) => q(ny * (i === 0 ? -10 : -16)));
      };
      const onLeave = () => {
        rx(0);
        ry(0);
        nameYs.forEach((q) => q(0));
        if (scene) {
          scene.style.setProperty("--gx", "50%");
          scene.style.setProperty("--gy", "50%");
        }
      };
      const zone = secRef.current.querySelector(".np-passzone");
      const stage = secRef.current.querySelector(".np-stage");
      if (zone) {
        zone.addEventListener("pointermove", onMove);
        zone.addEventListener("pointerleave", onLeave);
      }
      if (stage) stage.addEventListener("pointermove", onZone);
      extra.push(() => {
        if (zone) {
          zone.removeEventListener("pointermove", onMove);
          zone.removeEventListener("pointerleave", onLeave);
        }
        if (stage) stage.removeEventListener("pointermove", onZone);
      });
    }

    /* ---------- MOBILE choreography: idle 3D letter wave ---------- */
    if (TOUCH && !REDUCED) {
      waveRef.current = gsap.to(secRef.current.querySelectorAll(".np-lt i"), {
        y: -6,
        rotationX: 8,
        duration: 1.25,
        ease: "sine.inOut",
        stagger: { each: 0.075, repeat: -1, yoyo: true },
        paused: true,
      });
      waveRef.current.play();
      extra.push(() => waveRef.current && waveRef.current.kill());
    }

    return () => {
      extra.forEach((f) => f());
      ctx.revert();
    };
  }, []);

  /* decode cycler — the animation under the name (works everywhere) */
  useEffect(() => {
    const stop = scrambleCycle(decRef.current, PHRASES, { hold: 2.6, dur: 0.7 });
    return () => stop && stop();
  }, []);

  /* play after the intro; replay whenever you return to the top */
  useLayoutEffect(() => {
    if (!playIntro || !tlRef.current) return;
    tlRef.current.restart();
    if (floatRef.current) floatRef.current.play();
  }, [playIntro]);

  useEffect(() => {
    if (!tlRef.current) return;
    let armed = false;
    const onScroll = () => {
      if (window.scrollY < 8) {
        if (armed && tlRef.current) tlRef.current.restart();
      } else {
        armed = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (sel) => (e) => {
    e.preventDefault();
    const el = document.querySelector(sel);
    if (el) scrollToEl(el);
  };

  return (
    <section className="hero np" id="hero" ref={secRef}>
      {/* backdrop — aurora beams + fine grid */}
      <div className="np-bg" aria-hidden="true">
        <i className="np-aur a1" />
        <i className="np-aur a2" />
        <i className="np-grid" />
        <i className="np-vig" />
      </div>

      <div className="np-stage">
        <p className="np-kicker mono">
          <i aria-hidden="true" />
          ACCESS — PORTFOLIO 2026 · KOCHI, IN
        </p>

        <h1 className="np-name" aria-label={PROFILE.name}>
          {NAME_ROWS.map((row, r) => (
            <span className="np-row" key={r}>
              <span className="np-rin">
                {row.split("").map((ch, i) => (
                  <span className="np-lt" key={i}>
                    <i>{ch}</i>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h1>

        {/* the role decoder — scrambles through specialties */}
        <p className="np-decode mono" aria-hidden="true">
          <span className="np-dec-k">{"//"}</span>
          <span className="np-dec-word" ref={decRef}>
            {PHRASES[0]}
          </span>
        </p>

        {/* ---------- the HOLO PASS ---------- */}
        <div className="np-passzone">
          <a
            className="np-resume-button"
            href={resumePdf}
            download="Syed-Thameesudeen-Resume.pdf"
            aria-label="Download Syed Thameesudeen resume"
          >
            <span className="np-resume-orbit" aria-hidden="true" />
            <span className="np-resume-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
            </span>
            <span className="np-resume-copy">
              <small>GET MY</small>
              <b>RESUME</b>
            </span>
            <span className="np-resume-mobile">CV</span>
          </a>
          <div className="np-pass" ref={wrapRef}>
            <span className="np-aura" aria-hidden="true" />
            <div className="np-float">
              <div className="np-strap" aria-hidden="true">
                <i />
                <i />
                <span className="np-clip" />
              </div>

              <div
                className="np-scene"
                ref={sceneRef}
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label={flipped ? "Pass back — contact details. Tap to flip to front" : "Portfolio pass. Tap to flip for contact details"}
                onClick={() => flipTo(!flipped)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    flipTo(!flipped);
                  }
                }}
              >
                {/* front */}
                <div className="np-face np-front" aria-hidden={flipped}>
                  <span className="np-holo mono">
                    <b>
                      S<em>/T</em>
                    </b>
                    <span>PORTFOLIO PASS — ALL AREAS · 2026</span>
                  </span>

                  <div className="np-body">
                    <div className="np-photo">
                      <img src={introImg} width="720" height="900" alt="" loading="eager" />
                      <span className="np-tint" aria-hidden="true" />
                      <span className="np-scan" aria-hidden="true" />
                    </div>
                    <div className="np-fields">
                      <div className="f-name-row">
                        <p className="f-name">{PROFILE.name}</p>
                        <p className="f-place">KOCHI · IN</p>
                      </div>
                      <p className="f-role">PYTHON DJANGO — FULL STACK DEV</p>
                      <p className="f-id">PASS · STD-2743</p>
                      <span className="np-bars" aria-hidden="true">
                        <i className="b1" />
                        <i className="b2" />
                        <i className="b3" />
                      </span>
                    </div>
                  </div>

                  <span className="np-chip" aria-hidden="true" />

                  <div className="np-foot">
                    <span>ISSUED 2021</span>
                    <svg className="np-sig" viewBox="0 0 120 40" aria-hidden="true">
                      <path d="M6 30 C 18 6, 24 38, 34 16 S 52 32, 64 12 S 84 28, 96 16 S 108 24, 114 18" />
                    </svg>
                    <span>EXPIRY — NEVER</span>
                  </div>

                  <span className="np-seal" aria-hidden="true">
                    VERIFIED
                    <b>2026</b>
                  </span>
                  <span className="np-sheen" aria-hidden="true" />
                  <span className="np-glare" aria-hidden="true" />
                  <span className="np-burst" aria-hidden="true" />
                </div>

                {/* back — emergency contact */}
                <div className="np-face np-back" aria-hidden={!flipped}>
                  <span className="np-mag" aria-hidden="true" />
                  <div className="np-back-body">
                    <p className="bk-head mono">EMERGENCY CONTACT — 24H</p>
                    <p className="bk-row">
                      <b>EMAIL</b>
                      <span>{PROFILE.email}</span>
                    </p>
                    <p className="bk-row">
                      <b>PHONE</b>
                      <span>{PROFILE.phone}</span>
                    </p>
                    <p className="bk-row">
                      <b>LINKEDIN</b>
                      <span>/in/syedthamees2743</span>
                    </p>
                    <p className="bk-row">
                      <b>ZONE</b>
                      <span>9.93°N / 76.26°E — IST</span>
                    </p>
                    <span className="np-qr" aria-hidden="true">
                      {QR.map((v, i) => (
                        <i key={i} className={v ? "on" : ""} />
                      ))}
                    </span>
                    <p className="bk-foot mono">IF FOUND — PLEASE RETURN TO KOCHI</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="np-hint mono" aria-hidden="true">
              <b>TAP</b> — FLIP THE PASS
            </p>
          </div>
        </div>

        <div className="np-ctas">
          <a className="btn magnetic" href="#work" onClick={go("#work")}>
            <span>Explore Work</span>
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </a>
          <a className="btn ghost magnetic" href="#contact" onClick={go("#contact")}>
            <span>Contact Me</span>
            <svg viewBox="0 0 24 24">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </a>
        </div>

        <ul className="np-facts">
          <li>
            <b>BASE</b>
            <span>Kochi · Kerala — 9.93°N / 76.26°E</span>
          </li>
          <li>
            <b>NOW</b>
            <span>Python Full Stack Intern — Futura Labs</span>
          </li>
          <li>
            <b>STATUS</b>
            <span>
              <i className="dot" aria-hidden="true" />
              Open to work — IST UTC+5:30
            </span>
          </li>
        </ul>
      </div>

      <div className="np-bottom" aria-hidden="true">
        <span className="np-scroll mono">
          SCROLL
          <i />
        </span>
        <span className="np-ticker mono">PYTHON · DJANGO · REACT · TYPESCRIPT · POSTGRESQL · DRF · TAILWIND</span>
      </div>
    </section>
  );
}
