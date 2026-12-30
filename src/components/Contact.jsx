import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import { scrollToTop } from "../lib/scroll.js";
import { reveal, revealEach } from "../lib/reveal.js";
import finaleImg from "../assets/images/finale.png";

gsap.registerPlugin(ScrollTrigger);

/* deterministic 7x7 QR-ish pattern for the card back */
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
   CONTACT — THE SIGNAL DESK (new template).
   The identity loop closes: the site opens with the ID card
   and signs off with the CALLING CARD.

   · editorial ask + three full-width channel rows that flood
     with ember on hover (email · linkedin · phone)
   · a floating 3D business card that tilts toward the cursor,
     breathes forever and flips on tap — the back is a
     scan-to-connect plate
   · the pinned finale (portrait curtain + thank-you) closes
     the site exactly as before, now in the ember palette
============================================================ */
export default function Contact() {
  const secRef = useRef(null);
  const finRef = useRef(null);
  const cardRef = useRef(null);
  const sceneRef = useRef(null);

  const [flipped, setFlipped] = useState(false);

  const flipTo = (v) => {
    setFlipped(v);
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (REDUCED || !sceneRef.current) return;
    gsap.to(sceneRef.current, {
      rotationY: v ? 180 : 0,
      duration: 0.85,
      ease: "power3.inOut",
    });
  };

  useLayoutEffect(() => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE = window.matchMedia("(pointer: fine)").matches;

    const ctx = gsap.context(() => {
      reveal(document, [
        {
          sel: "#contact .sec-head",
          from: { y: 22, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.07 },
        },
        {
          sel: ".cx-title .mask > span",
          from: { yPercent: 118, rotationX: -56, transformPerspective: 900 },
          to: {
            yPercent: 0,
            rotationX: 0,
            duration: 1.1,
            stagger: 0.13,
            ease: "power4.out",
          },
          trigger: "#contact",
          start: "top 74%",
        },
        {
          sel: ".cx-status",
          from: { y: 14, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        },
        {
          sel: ".cx-sub",
          from: { y: 22, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        },
        {
          sel: ".cx-card-wrap",
          from: { y: 80, opacity: 0, rotationZ: -6, scale: 0.94 },
          to: {
            y: 0,
            opacity: 1,
            rotationZ: 0,
            scale: 1,
            duration: 1.05,
            ease: "power3.out",
            clearProps: "transform",
          },
          trigger: "#contact",
          start: "top 68%",
        },
      ]);

      /* channel rows slide in one by one */
      revealEach(document, [
        {
          sel: ".cx-row",
          from: { x: -46, opacity: 0 },
          to: { x: 0, opacity: 1, duration: 0.7, ease: "power4.out", clearProps: "transform" },
          start: "top 94%",
        },
        {
          sel: ".cx-meta > span",
          from: { y: 18, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          start: "top 96%",
        },
        {
          sel: ".cx-card-hint",
          from: { opacity: 0 },
          to: { opacity: 1, duration: 0.6 },
          start: "top 98%",
        },
      ]);

      if (!REDUCED) {
        /* headline parallax */
        const title = document.querySelector(".cx-title");
        if (title) {
          gsap.fromTo(
            title,
            { y: 60 },
            {
              y: -30,
              ease: "none",
              scrollTrigger: {
                trigger: "#contact",
                start: "top 85%",
                end: "bottom 45%",
                scrub: 0.6,
              },
            },
          );
        }

        /* the calling card breathes forever */
        gsap.to(".cx-card-wrap .cx-breathe", {
          y: 8,
          rotationZ: 1,
          duration: 3.6,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });

        /* finale — scrubbed cinematic close (scroll-linked by nature) */
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#finale",
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: true,
              anticipatePin: 1,
            },
          })
          .to(".bar-top", { scaleY: 1, duration: 0.3, ease: "power2.inOut" }, 0)
          .to(".bar-bottom", { scaleY: 1, duration: 0.3, ease: "power2.inOut" }, 0)
          .fromTo(
            ".finale-portrait",
            { clipPath: "inset(38% 22% 38% 22%)" },
            { clipPath: "inset(4% 4% 4% 4%)", duration: 0.5, ease: "power3.inOut" },
            0.1,
          )
          .fromTo("#finaleImg", { scale: 1.3 }, { scale: 1.02, duration: 0.9, ease: "none" }, 0)
          .from(".ft-thanks", { opacity: 0, y: 16, duration: 0.3 }, 0.35)
          .from(".ft-name", { opacity: 0, y: 30, duration: 0.4 }, 0.42)
          .from(".ft-role", { opacity: 0, y: 16, duration: 0.3 }, 0.5)
          .from(".finale-social a", { opacity: 0, y: 14, duration: 0.3, stagger: 0.06 }, 0.58)
          .from(".footer", { opacity: 0, duration: 0.3 }, 0.7);
      }

      /* desktop: the calling card leans toward the cursor */
      if (FINE && !REDUCED && cardRef.current) {
        gsap.set(cardRef.current, { transformPerspective: 1300 });
        const rx = gsap.quickTo(cardRef.current, "rotationX", { duration: 0.7, ease: "power3" });
        const ry = gsap.quickTo(cardRef.current, "rotationY", { duration: 0.7, ease: "power3" });
        const zone = secRef.current.querySelector(".cx-cardzone");
        if (zone) {
          const onMove = (e) => {
            const r = cardRef.current.getBoundingClientRect();
            const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
            const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
            ry(nx * 12);
            rx(ny * -10);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
          };
          zone.addEventListener("pointermove", onMove);
          zone.addEventListener("pointerleave", onLeave);
        }
      }
    });
    return () => ctx.revert();
  }, []);

  const toTop = () => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (REDUCED) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    scrollToTop();
  };

  return (
    <>
      <section className="sec" id="contact" ref={secRef}>
        {/* glow fields behind everything */}
        <span className="cx-glow g1" aria-hidden="true"></span>
        <span className="cx-glow g2" aria-hidden="true"></span>

        <header className="sec-head">
          <span className="sh-num">06</span>
          <span className="sh-name">Contact — Signal</span>
          <span className="sh-line"></span>
        </header>

        <div className="cx-grid">
          <div className="cx-copy">
            <p className="cx-status mono">
              <i aria-hidden="true"></i>CHANNEL OPEN — RESPONDS WITHIN 24H
            </p>

            <h2 className="cx-title">
              <span className="mask">
                <span>GOT A ROLE</span>
              </span>
              <span className="mask">
                <span>
                  IN <em className="serif">mind?</em>
                </span>
              </span>
            </h2>

            <p className="cx-sub">
              An engineering challenge, a product to ship, or a team that needs a Django + React
              developer? Pick a channel — the signal is strong.
            </p>

            <div className="cx-links">
              <a className="cx-row" href={"mailto:" + PROFILE.email}>
                <span className="cx-row-l">01 — EMAIL</span>
                <span className="cx-row-v">{PROFILE.email}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
              <a
                className="cx-row"
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener"
              >
                <span className="cx-row-l">02 — LINKEDIN</span>
                <span className="cx-row-v">/in/syedthamees2743</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
              <a className="cx-row" href={PROFILE.phoneHref}>
                <span className="cx-row-l">03 — PHONE</span>
                <span className="cx-row-v">{PROFILE.phone}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
            </div>

            <div className="cx-meta mono">
              <span>KOCHI · KERALA · INDIA</span>
              <span>IST — UTC +5:30</span>
              <span>9.93°N / 76.26°E</span>
            </div>
          </div>

          {/* ---------- the calling card ---------- */}
          <div className="cx-cardzone">
            <div className="cx-card-wrap" ref={cardRef}>
              <span className="cx-aura" aria-hidden="true"></span>
              <div className="cx-breathe">
                <div
                  className="cx-card"
                  ref={sceneRef}
                  role="button"
                  tabIndex={0}
                  aria-pressed={flipped}
                  aria-label={flipped ? "Business card back — scan to connect. Tap to flip" : "Business card. Tap to flip to scan"}
                  onClick={() => flipTo(!flipped)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      flipTo(!flipped);
                    }
                  }}
                >
                  {/* front */}
                  <div className="cx-face cx-front" aria-hidden={flipped}>
                    <p className="cx-mark">
                      S<em>/T</em>
                    </p>
                    <span className="cx-mark-rule" aria-hidden="true"></span>
                    <p className="cx-card-name">Syed Thameesudeen</p>
                    <p className="cx-card-role">PYTHON DJANGO — FULL STACK DEV</p>
                    <p className="cx-card-loc">KOCHI · KERALA — IN</p>
                    <div className="cx-card-foot">
                      <span>PORTFOLIO — 2026</span>
                      <span className="cx-card-bars" aria-hidden="true">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                    </div>
                    <span className="cx-shine" aria-hidden="true"></span>
                  </div>

                  {/* back — scan to connect */}
                  <div className="cx-face cx-back" aria-hidden={!flipped}>
                    <div className="cx-back-body">
                      <p className="cx-back-head">SCAN TO CONNECT</p>
                      <span className="cx-qr" aria-hidden="true">
                        {QR.map((v, i) => (
                          <i key={i} className={v ? "on" : ""}></i>
                        ))}
                      </span>
                      <div className="cx-back-links">
                        <span>
                          <b>MAIL</b>
                          {PROFILE.email}
                        </span>
                        <span>
                          <b>IN</b>
                          /in/syedthamees2743
                        </span>
                        <span>
                          <b>TEL</b>
                          {PROFILE.phone}
                        </span>
                      </div>
                      <p className="cx-back-foot">THANK YOU FOR VISITING</p>
                    </div>
                    <span className="cx-shine" aria-hidden="true"></span>
                  </div>
                </div>
              </div>
            </div>
            <p className="cx-card-hint" aria-hidden="true">
              <b>TAP</b> — FLIP THE CARD
            </p>
          </div>
        </div>
      </section>

      <section id="finale" ref={finRef} aria-label="Closing">
        <div className="finale-stage">
          <div className="bar bar-top" aria-hidden="true"></div>
          <div className="bar bar-bottom" aria-hidden="true"></div>
          <figure className="finale-portrait">
            <img id="finaleImg" src={finaleImg} width="640" height="800" loading="lazy" alt="" />
          </figure>
          <div className="finale-type">
            <p className="ft-thanks">THANK YOU FOR VISITING</p>
            <h2 className="ft-name">
              SYED
              <br />
              THAMEESUDEEN
            </h2>
            <p className="ft-role">PYTHON DJANGO FULL STACK DEVELOPER — KOCHI</p>
            <div className="finale-social">
              <a href={"mailto:" + PROFILE.email}>EMAIL</a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener">
                LINKEDIN
              </a>
              <a href={PROFILE.phoneHref}>PHONE</a>
            </div>
          </div>
          <footer className="footer">
            <span>© 2026 SYED THAMEESUDEEN — KOCHI, KERALA</span>
            <span>PYTHON · DJANGO · REACT · TYPESCRIPT · POSTGRESQL</span>
            <button type="button" id="toTop" onClick={toTop}>
              BACK TO TOP ↑
            </button>
          </footer>
        </div>
      </section>
    </>
  );
}
