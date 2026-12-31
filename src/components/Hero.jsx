import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE, TECH } from "../data.js";
import introImg from "../assets/images/intro.png";
import resumePdf from "../assets/resume-syed-thameesudeen.pdf";
import { isTouch, prefersReduced } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

const NAME_ROWS = ["SYED", "THAMEESUDEEN"];
const PHRASES = [
  "FULL STACK DEVELOPER",
  "BACKEND ENGINEER",
  "REST API ARCHITECT",
  "REACT INTERFACE BUILDER",
  "POSTGRESQL DATA MODELER",
];

/* the three chips that float around the badge (desktop only) */
const FLOAT_CHIPS = ["python", "react", "django"];

/* deterministic 7x7 QR-ish pattern for the badge back */
const QR = [
  1, 0, 1, 1, 0, 1, 0,
  0, 1, 1, 0, 1, 0, 1,
  1, 1, 0, 1, 0, 1, 1,
  0, 1, 0, 0, 1, 1, 0,
  1, 0, 1, 1, 0, 0, 1,
  0, 1, 0, 1, 1, 1, 0,
  1, 1, 0, 0, 1, 0, 1,
];

/* ============================================================
   HERO v4 — "THE 3D ID BADGE".

   The landing is built around a physical ID badge: a lanyard
   slot, a live photo, engraved fields, a holo seal and a real
   barcode — floating in 3D space with orbiting stack chips.

   · LAPTOP  — the badge tracks your cursor (quickTo tilt),
               a glare patch follows the pointer, three stack
               chips parallax at different depths, click flips.
   · MOBILE  — the badge floats on its own, sheen sweeps across,
               the name letters ripple in a 3D wave, tap flips.
   The typewriter under the name is a plain JS interval — it
   runs on every device no matter what scroll does.
============================================================ */
export default function Hero({ playIntro }) {
  const secRef = useRef(null);
  const zoneRef = useRef(null);
  const cardRef = useRef(null);
  const innerRef = useRef(null);
  const typeRef = useRef(null);
  const tlRef = useRef(null);
  const floatRef = useRef(null);
  const waveRef = useRef(null);
  const [flipped, setFlipped] = useState(false);

  /* ---------- typewriter — the animation under the name ---------- */
  useEffect(() => {
    const el = typeRef.current;
    if (!el) return;
    if (prefersReduced()) {
      el.textContent = PHRASES[0];
      return;
    }
    let pi = 0;
    let ci = 0;
    let deleting = false;
    let timer = null;
    const tick = () => {
      const word = PHRASES[pi];
      if (!deleting) {
        ci++;
        el.textContent = word.slice(0, ci);
        if (ci >= word.length) {
          deleting = true;
          timer = setTimeout(tick, 2100);
          return;
        }
        timer = setTimeout(tick, 58);
      } else {
        ci--;
        el.textContent = word.slice(0, ci);
        if (ci <= 0) {
          deleting = false;
          pi = (pi + 1) % PHRASES.length;
          timer = setTimeout(tick, 420);
          return;
        }
        timer = setTimeout(tick, 30);
      }
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, []);

  /* ---------- the flip (works on every device) ---------- */
  const flipTo = (v) => {
    setFlipped(v);
    if (prefersReduced() || !innerRef.current) return;
    gsap.to(innerRef.current, {
      rotationY: v ? 180 : 0,
      duration: 0.85,
      ease: "power3.inOut",
    });
  };

  useLayoutEffect(() => {
    const REDUCED = prefersReduced();
    const TOUCH = isTouch();
    const extra = [];

    const ctx = gsap.context(() => {
      if (!REDUCED) {
        /* ---------- entrance (paused — plays after the intro) ---------- */
        tlRef.current = gsap
          .timeline({ paused: true, defaults: { ease: "power4.out" } })
          .fromTo(".idh-kicker", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0)
          .fromTo(
            ".idh-lt",
            { yPercent: 85, rotationX: -88, opacity: 0 },
            { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.95, stagger: 0.03 },
            0.1,
          )
          .fromTo(".idh-type", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.58)
          .fromTo(
            ".idh-ctas .btn",
            { y: 24, opacity: 0, scale: 0.95 },
            { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(1.7)" },
            0.72,
          )
          .fromTo(".idh-facts li", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: "power3.out" }, 0.86)

          /* the badge materialises — a real 3D swing in */
          .fromTo(
            ".idh-card3d",
            { y: 90, opacity: 0, rotationY: -84, rotationZ: -6, transformPerspective: 1400 },
            { y: 0, opacity: 1, rotationY: 0, rotationZ: 0, duration: 1.15, ease: "power4.out" },
            0.42,
          )
          .fromTo(
            ".idh-aura",
            { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, duration: 0.9, ease: "power2.inOut" },
            0.5,
          )
          .fromTo(
            ".idh-chip",
            { opacity: 0, scale: 0.4, y: 18 },
            { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "back.out(2.2)" },
            0.98,
          )
          .fromTo(".idh-hint", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.8)
          .fromTo(".idh-bottom", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.6);

        /* the badge floats forever */
        floatRef.current = gsap.to(".idh-float", {
          y: 10,
          rotationZ: 0.9,
          duration: 3.8,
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

        /* cinematic exit — the stage lifts away */
        gsap
          .timeline({
            scrollTrigger: { trigger: secRef.current, start: "top top", end: "bottom 44%", scrub: 0.6 },
          })
          .to(".idh-left > *", { y: -54, opacity: 0, stagger: 0.04, ease: "none" }, 0)
          .to(".idh-right", { y: -90, rotationZ: 4, opacity: 0, ease: "none" }, 0.06)
          .to(".idh-bottom", { opacity: 0, ease: "none" }, 0.28);
      } else {
        gsap.set(".idh-card3d, .idh-chip, .idh-hint, .idh-bottom, .idh-facts li, .idh-ctas .btn, .idh-type, .idh-kicker", {
          opacity: 1,
        });
      }
    }, secRef);

    /* ---------- NAME AUTOFIT ----------
       The display name must NEVER collide with the badge column:
       measure the widest row after paint and shrink the font to
       fit the left column exactly (re-measured on every resize). */
    const fitName = () => {
      const left = secRef.current && secRef.current.querySelector(".idh-left");
      const name = secRef.current && secRef.current.querySelector(".idh-name");
      if (!left || !name) return;
      name.style.fontSize = "";
      let widest = 0;
      secRef.current.querySelectorAll(".idh-rin").forEach((r) => {
        widest = Math.max(widest, r.scrollWidth);
      });
      const avail = left.clientWidth;
      if (widest > avail && widest > 0) {
        const fs = parseFloat(getComputedStyle(name).fontSize);
        name.style.fontSize = Math.max(30, fs * (avail / widest) * 0.99).toFixed(1) + "px";
      }
    };
    fitName();
    const onNameResize = () => fitName();
    window.addEventListener("resize", onNameResize);
    extra.push(() => window.removeEventListener("resize", onNameResize));
    /* fonts can change the metrics after first paint — refit once
       the webfonts have settled */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => fitName()).catch(() => {});
    }

    /* ---------- LAPTOP: badge tracks the cursor ---------- */
    if (!TOUCH && !REDUCED && cardRef.current && zoneRef.current) {
      gsap.set(cardRef.current, { transformPerspective: 1400 });
      const rx = gsap.quickTo(cardRef.current, "rotationX", { duration: 0.75, ease: "power3" });
      const ry = gsap.quickTo(cardRef.current, "rotationY", { duration: 0.75, ease: "power3" });
      /* the three chips parallax at different depths */
      const chips = gsap.utils.toArray(".idh-chip", secRef.current);
      const chipTweens = chips.map((c, i) => ({
        x: gsap.quickTo(c, "x", { duration: 0.9 + i * 0.15, ease: "power3" }),
        y: gsap.quickTo(c, "y", { duration: 0.9 + i * 0.15, ease: "power3" }),
        depth: 14 + i * 10,
      }));
      const card = cardRef.current;
      const onMove = (e) => {
        const r = zoneRef.current.getBoundingClientRect();
        const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
        ry(nx * 13);
        rx(ny * -11);
        card.style.setProperty("--gx", ((nx + 1) * 50).toFixed(1) + "%");
        card.style.setProperty("--gy", ((ny + 1) * 50).toFixed(1) + "%");
        chipTweens.forEach((t) => {
          t.x(nx * t.depth);
          t.y(ny * t.depth * 0.7);
        });
      };
      const onLeave = () => {
        rx(0);
        ry(0);
        card.style.setProperty("--gx", "50%");
        card.style.setProperty("--gy", "50%");
        chipTweens.forEach((t) => {
          t.x(0);
          t.y(0);
        });
      };
      zoneRef.current.addEventListener("pointermove", onMove);
      zoneRef.current.addEventListener("pointerleave", onLeave);
      extra.push(() => {
        if (!zoneRef.current) return;
        zoneRef.current.removeEventListener("pointermove", onMove);
        zoneRef.current.removeEventListener("pointerleave", onLeave);
      });
    }

    /* ---------- MOBILE: idle 3D letter wave ---------- */
    if (TOUCH && !REDUCED) {
      waveRef.current = gsap.to(secRef.current.querySelectorAll(".idh-lt i"), {
        y: -6,
        rotationX: 8,
        duration: 1.3,
        ease: "sine.inOut",
        stagger: { each: 0.07, repeat: -1, yoyo: true },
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

  /* play after the intro; replay when you return to the top */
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

  const chipTech = FLOAT_CHIPS.map((id) => TECH.find((t) => t.id === id)).filter(Boolean);

  return (
    <section className="hero idh" id="hero" ref={secRef}>
      {/* backdrop — aurora beams + fine grid */}
      <div className="idh-bg" aria-hidden="true">
        <i className="idh-aur a1" />
        <i className="idh-aur a2" />
        <i className="idh-grid" />
        <i className="idh-vig" />
      </div>

      <div className="idh-stage">
        {/* ================= LEFT — identity ================= */}
        <div className="idh-left">
          <p className="idh-kicker mono">
            <i aria-hidden="true" />
            IDENTITY VERIFIED — PORTFOLIO 2026 · KOCHI, IN
          </p>

          <h1 className="idh-name" aria-label={PROFILE.name}>
            {NAME_ROWS.map((row, r) => (
              <span className="idh-row" key={r}>
                <span className="idh-rin">
                  {row.split("").map((ch, i) => (
                    <span className="idh-lt" key={i} style={{ "--i": r * 10 + i }}>
                      <i>{ch}</i>
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          <p className="idh-type mono" aria-hidden="true">
            <span className="idh-type-prompt">~/syed&nbsp;$</span>
            <span className="idh-type-role" ref={typeRef} />
            <span className="idh-caret" aria-hidden="true" />
          </p>

          <div className="idh-ctas">
            <a className="btn magnetic idh-resume" href={resumePdf} download="Syed_Thameesudeen_Resume.pdf">
              <span>Download Resume</span>
              <svg viewBox="0 0 24 24">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
              </svg>
            </a>
          </div>

          <ul className="idh-facts">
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

        {/* ================= RIGHT — the 3D badge ================= */}
        <div className="idh-right" ref={zoneRef}>
          <div className="idh-cardzone">
            <span className="idh-aura" aria-hidden="true" />

            {/* floating stack chips (desktop) */}
            <span className="idh-chip c1" aria-hidden="true">
              <img src={chipTech[0]?.icon} alt="" loading="lazy" />
              <b>{chipTech[0]?.name}</b>
            </span>
            <span className="idh-chip c2" aria-hidden="true">
              <img src={chipTech[1]?.icon} alt="" loading="lazy" />
              <b>{chipTech[1]?.name}</b>
            </span>
            <span className="idh-chip c3" aria-hidden="true">
              <img src={chipTech[2]?.icon} alt="" loading="lazy" />
              <b>{chipTech[2]?.name}</b>
            </span>

            <div className="idh-float">
              <div
                className="idh-card3d"
                ref={cardRef}
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label={
                  flipped
                    ? "ID badge back — scan to connect. Tap to flip back"
                    : "3D developer ID badge. Tap to flip"
                }
                onClick={() => flipTo(!flipped)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    flipTo(!flipped);
                  }
                }}
              >
                <div className="idh-inner" ref={innerRef}>
                  {/* ---------- FRONT ---------- */}
                  <div className="idh-face idh-front" aria-hidden={flipped}>
                    <div className="idh-slot" aria-hidden="true" />
                    <p className="idh-strip mono">
                      <span>OFFICIAL DEVELOPER ID</span>
                      <span className="idh-strip-dot" aria-hidden="true" />
                      <span>IN · 2026</span>
                    </p>

                    <div className="idh-photo">
                      <img src={introImg} width="720" height="900" alt="" loading="eager" />
                      <span className="idh-holo" aria-hidden="true" />
                      <span className="idh-scanline" aria-hidden="true" />
                    </div>

                    <div className="idh-body">
                      <h2 className="idh-card-name">SYED THAMEESUDEEN</h2>
                      <p className="idh-card-role">PYTHON DJANGO — FULL STACK DEVELOPER</p>

                      <dl className="idh-fields mono">
                        <div>
                          <dt>ID NO</dt>
                          <dd>STD-2743</dd>
                        </div>
                        <div>
                          <dt>ISSUED</dt>
                          <dd>2026</dd>
                        </div>
                        <div>
                          <dt>EXPIRY</dt>
                          <dd>∞</dd>
                        </div>
                        <div>
                          <dt>ZONE</dt>
                          <dd>IST +5:30</dd>
                        </div>
                      </dl>

                      <div className="idh-foot">
                        <span className="idh-barcode" aria-hidden="true" />
                        <span className="idh-seal" aria-hidden="true">
                          <i />
                        </span>
                      </div>
                    </div>
                    <span className="idh-glare" aria-hidden="true" />
                    <span className="idh-sheen" aria-hidden="true" />
                  </div>

                  {/* ---------- BACK ---------- */}
                  <div className="idh-face idh-back" aria-hidden={!flipped}>
                    <div className="idh-slot" aria-hidden="true" />
                    <p className="idh-strip mono">
                      <span>SCAN TO CONNECT</span>
                      <span className="idh-strip-dot" aria-hidden="true" />
                      <span>VERIFIED</span>
                    </p>

                    <div className="idh-back-body">
                      <span className="idh-qr" aria-hidden="true">
                        {QR.map((v, i) => (
                          <i key={i} className={v ? "on" : ""} />
                        ))}
                      </span>

                      <ul className="idh-back-rows mono">
                        <li>
                          <b>MAIL</b>
                          <span>thameessyed2743@gmail.com</span>
                        </li>
                        <li>
                          <b>IN</b>
                          <span>/in/syedthamees2743</span>
                        </li>
                        <li>
                          <b>GH</b>
                          <span>/Syedthamees2743</span>
                        </li>
                        <li>
                          <b>WEB</b>
                          <span>syedthamees.netlify.app</span>
                        </li>
                        <li>
                          <b>TEL</b>
                          <span>+91 70929 60618</span>
                        </li>
                      </ul>

                      <p className="idh-back-note mono">AUTHENTIC PORTFOLIO — 2026 EDITION</p>
                      <span className="idh-barcode" aria-hidden="true" />
                    </div>
                    <span className="idh-glare" aria-hidden="true" />
                    <span className="idh-sheen" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="idh-hint mono" aria-hidden="true">
            <b>{isTouch() ? "TAP" : "HOVER + CLICK"}</b>{" "}
            — {isTouch() ? "FLIP THE BADGE" : "THE BADGE FOLLOWS YOU · FLIP IT"}
          </p>
        </div>
      </div>

      <div className="idh-bottom" aria-hidden="true">
        <span className="idh-scroll mono">
          SCROLL
          <i />
        </span>
        <span className="idh-ticker mono">
          PYTHON · DJANGO · REACT · TYPESCRIPT · POSTGRESQL · DRF · TAILWIND · GIT
        </span>
      </div>
    </section>
  );
}
