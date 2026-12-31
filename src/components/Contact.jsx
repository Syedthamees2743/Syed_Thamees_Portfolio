import { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import { scrollToTop } from "../lib/scroll.js";
import { isMobile, scrambleCycle } from "../lib/device.js";
import { reveal, revealEach } from "../lib/reveal.js";
import finaleImg from "../assets/images/finale.png";
import DinoGame from "./DinoGame.jsx";

gsap.registerPlugin(ScrollTrigger);

/* the five channels that light the beacon array */
const CHANNELS = [
  {
    id: "email",
    label: "EMAIL",
    value: "thameessyed2743@gmail.com",
    href: "mailto:thameessyed2743@gmail.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M4 7.5l8 6 8-6" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LINKEDIN",
    value: "/in/syedthamees2743",
    href: PROFILE.linkedin,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M7.5 10.5V17M7.5 7.6v.1M11.5 17v-4.2c0-1.4.9-2.3 2.2-2.3s2.3.9 2.3 2.4V17" />
      </svg>
    ),
  },
  {
    id: "github",
    label: "GITHUB",
    value: "/Syedthamees2743",
    href: PROFILE.github,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
      </svg>
    ),
  },
  {
    id: "phone",
    label: "PHONE",
    value: "+91 70929 60618",
    href: PROFILE.phoneHref,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
      </svg>
    ),
  },
  {
    id: "web",
    label: "WEBSITE",
    value: "syedthamees.netlify.app",
    href: PROFILE.website,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18z" />
      </svg>
    ),
  },
];

const KICKER_PHRASES = [
  "TRANSMISSION 06 — CHANNEL OPEN",
  "RESPONSE TIME — UNDER 24H",
  "SIGNAL SOURCE — KOCHI · IN",
];

/* ============================================================
   CONTACT v5 — "THE BEACON ARRAY".

   · LAPTOP — five channel beacons arranged in a real 3D arc
     (like a curved console facing you). Every beacon carries
     a pulsing light, a cone beam that ignites on hover, and
     the card lifts out of the arc in perspective. One big
     mail CTA fires from the centre console.

   · MOBILE — the same beacons as full-width signal cards,
     each tilting in 3D on its own scroll trigger with its
     light pulsing — thumb-sized, zero ambiguity.

   The pinned portrait finale closes the site as before.
============================================================ */
export default function Contact() {
  const secRef = useRef(null);
  const finRef = useRef(null);
  const kickRef = useRef(null);
  const MOBILE = useMemo(() => isMobile(), []);

  useLayoutEffect(() => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      reveal(document, [
        {
          sel: "#contact .sec-head",
          from: { y: 22, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.7, stagger: 0.07 },
        },
        {
          sel: ".bc-title .mask > span",
          from: { yPercent: 118, rotationX: -56, transformPerspective: 900 },
          to: { yPercent: 0, rotationX: 0, duration: 1.1, stagger: 0.13, ease: "power4.out" },
          trigger: "#contact",
          start: "top 74%",
        },
        {
          sel: ".bc-sub",
          from: { y: 22, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        },
        {
          sel: ".bc-array",
          from: { y: 70, opacity: 0, scale: 0.94, rotationX: -14, transformPerspective: 1100 },
          to: { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 1.05, ease: "power3.out" },
          trigger: "#contact",
          start: "top 60%",
        },
        {
          sel: ".bc-ctas .btn",
          from: { y: 26, opacity: 0, scale: 0.95 },
          to: { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(1.7)" },
          trigger: ".bc-ctas",
          start: "top 92%",
        },
      ]);

      revealEach(document, [
        {
          sel: ".bc-card",
          from: { y: 54, opacity: 0, rotationX: -22, transformPerspective: 900 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.7, ease: "power4.out", clearProps: "transform" },
          start: "top 94%",
        },
        {
          sel: ".bc-meta > span",
          from: { y: 16, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          start: "top 96%",
        },
      ]);

      if (!REDUCED) {
        /* headline parallax */
        const title = document.querySelector(".bc-title");
        if (title) {
          gsap.fromTo(
            title,
            { y: 60 },
            {
              y: -30,
              ease: "none",
              scrollTrigger: { trigger: "#contact", start: "top 85%", end: "bottom 45%", scrub: 0.6 },
            },
          );
        }

        /* the centre console breathes */
        gsap.to(".bc-core-inner", {
          y: 6,
          duration: 3.4,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });

        /* finale — scrubbed cinematic close (unchanged, proven) */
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
    });
    return () => ctx.revert();
  }, []);

  /* the kicker decodes itself */
  useLayoutEffect(() => {
    const el = kickRef.current;
    if (!el) return;
    const stop = scrambleCycle(el, KICKER_PHRASES, { hold: 3.2, dur: 0.8 });
    return () => stop && stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        {/* aurora fields */}
        <span className="bc-glow g1" aria-hidden="true" />
        <span className="bc-glow g2" aria-hidden="true" />

        <header className="sec-head">
          <span className="sh-num">06</span>
          <span className="sh-name">Contact — Signal</span>
          <span className="sh-line"></span>
        </header>

        <div className="bc-wrap">
          <p className="bc-kicker mono">
            <i aria-hidden="true" />
            <span ref={kickRef}>{KICKER_PHRASES[0]}</span>
          </p>

          <h2 className="bc-title">
            <span className="mask">
              <span>GOT A ROLE</span>
            </span>
            <span className="mask">
              <span>
                IN <em className="serif">mind?</em>
              </span>
            </span>
          </h2>

          <p className="bc-sub">
            An engineering challenge, a product to ship, or a team that needs a Django + React
            developer? Light a beacon — the signal is strong.
          </p>

          {/* ============================ THE BEACON ARRAY ============================ */}
          <div className="bc-array" aria-label="Contact channels">
            {/* the horizon line the beacons stand on */}
            <span className="bc-horizon" aria-hidden="true" />

            {CHANNELS.map((c, i) => {
              const arc = i - (CHANNELS.length - 1) / 2;
              return (
                <div
                  key={c.id}
                  className="bc-bay"
                  style={{ "--arc": String(arc) }}
                >
                  <a
                    className="bc-card"
                    href={c.href}
                    target={c.id === "email" || c.id === "phone" ? undefined : "_blank"}
                    rel="noopener"
                    data-cursor={c.label}
                  >
                    <span className="bc-beam" aria-hidden="true" />
                    <span className="bc-lamp" aria-hidden="true">
                      <i />
                    </span>
                    <span className="bc-card-ic">{c.icon}</span>
                    <b className="bc-card-label mono">{c.label}</b>
                    <span className="bc-card-val">{c.value}</span>
                    <span className="bc-card-cta mono" aria-hidden="true">
                      OPEN →
                    </span>
                  </a>
                </div>
              );
            })}

            {/* the centre console */}
            <div className="bc-core" aria-hidden="true">
              <div className="bc-core-inner">
                <span className="bc-core-pulse" />
                <b>
                  S<em>/T</em>
                </b>
              </div>
              <span className="bc-core-cap mono">CORE — OPEN TO WORK</span>
            </div>
          </div>

          {/* CTAs (shared) */}
          <div className="bc-ctas">
            <a className="btn magnetic" href={"mailto:" + PROFILE.email}>
              <span>Send an Email</span>
              <svg viewBox="0 0 24 24">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </a>
          </div>

          <div className="bc-meta mono">
            <span>KOCHI · KERALA · INDIA</span>
            <span>IST — UTC +5:30</span>
            <span>9.93°N / 76.26°E</span>
          </div>
        </div>
      </section>

      <section id="finale" ref={finRef} aria-label="Closing">
        <div className="finale-stage">
          <div className="bar bar-top" aria-hidden="true" />
          <div className="bar bar-bottom" aria-hidden="true" />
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

      {/* the arcade is the final scroll stop */}
      <DinoGame />
    </>
  );
}
