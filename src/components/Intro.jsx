import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import { prefersReduced } from "../lib/device.js";
import introImg from "../assets/images/intro.png";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   INTRO v5 — "ID ISSUANCE".

   The intro IS the ID card now. A credential printer produces
   the badge in real 3D:

   1. the blank card flies in from deep space (far Z, spun)
   2. a scanner beam sweeps it and the photo "develops"
   3. the name letters punch in, fields print, barcode stamps
   4. the card does a full 360° showcase spin (front + back)
   5. a VERIFIED seal slams onto the corner
   6. the card zooms at the camera → the site wipes open

   Bulletproofing (the "stuck intro" bug can never return):
   · finish() is idempotent — guarded by a ref
   · a hard 4.4s timeout ALWAYS releases the page
   · skip button + ESC still work (timeScale fast-forward)
   · reduced-motion → instant finish
   · every colour is a palette token — light themes render a
     light card with dark ink, no black-on-black anywhere
============================================================ */

const NAME_ROWS = ["SYED", "THAMEESUDEEN"];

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

export default function Intro({ onFinish }) {
  const rootRef = useRef(null);
  const finishedRef = useRef(false);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      document.body.classList.remove("is-loading");
      onFinish && onFinish();
      setGone(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    /* hard safety net — the page can NEVER stay locked */
    const hardStop = setTimeout(finish, 4400);

    if (prefersReduced()) {
      clearTimeout(hardStop);
      finish();
      return () => clearTimeout(hardStop);
    }

    document.body.classList.add("is-loading");

    const ctx = gsap.context(() => {
      const statusEl = root.querySelector(".ic-status-t");

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      });

      /* 1 — the printer wakes up */
      tl.fromTo(".ic-glow", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power2.inOut" }, 0)
        .fromTo(".ic-grid", { opacity: 0 }, { opacity: 0.5, duration: 0.5 }, 0.05)
        .fromTo(".ic-meta", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.04 }, 0.08)

      /* 2 — the blank card flies in from deep space */
        .fromTo(
          ".ic-card",
          { y: 150, opacity: 0, scale: 0.34, rotationY: -168, rotationZ: -10, transformPerspective: 1300 },
          { y: 0, opacity: 1, scale: 1, rotationY: 0, rotationZ: 0, duration: 1.0, ease: "power4.out" },
          0.14,
        )
        .fromTo(".ic-shadow", { opacity: 0, scaleX: 0.4 }, { opacity: 1, scaleX: 1, duration: 0.5 }, 0.6)

      /* 3 — scanner beam sweeps the card, photo develops */
        .fromTo(".ic-scanline", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.72)
        .fromTo(".ic-scanline", { yPercent: -8 }, { yPercent: 108, duration: 0.62, ease: "power1.inOut" }, 0.78)
        .to(".ic-scanline", { opacity: 0, duration: 0.18 }, 1.4)
        .fromTo(".ic-bg-image", { filter: "blur(14px) brightness(2.4) saturate(0)", scale: 1.14 }, { filter: "blur(0px) brightness(1) saturate(1)", scale: 1, duration: 0.7, ease: "power2.out" }, 0.82)
        .fromTo(".ic-holo", { opacity: 0, rotation: -40, scale: 0.5 }, { opacity: 1, rotation: 0, scale: 1, duration: 0.5, ease: "back.out(2.2)" }, 1.18)

      /* 4 — the identity prints: name punches in, fields stamp */
        .fromTo(
          ".ic-lt",
          { yPercent: 78, rotationX: -94, opacity: 0 },
          { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.42, stagger: 0.02, ease: "back.out(1.9)" },
          0.98,
        )
        .fromTo(".ic-role", { opacity: 0, letterSpacing: "0.6em" }, { opacity: 1, letterSpacing: "0.18em", duration: 0.5 }, 1.34)
        .fromTo(".ic-field", { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.07 }, 1.4)
        .fromTo(".ic-barcode", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power2.out" }, 1.6)
        .fromTo(".ic-strip", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.7)

      /* 5 — full 360° showcase spin (front and back) */
        .to(".ic-inner", { rotationY: 360, duration: 1.05, ease: "power2.inOut" }, 1.86)

      /* 6 — the VERIFIED seal slams on */
        .fromTo(
          ".ic-stamp",
          { opacity: 0, scale: 2.7, rotation: -26 },
          { opacity: 1, scale: 1, rotation: -12, duration: 0.42, ease: "power4.in" },
          2.68,
        )
        .to(".ic-stamp", { scale: 1.06, duration: 0.1, ease: "power1.out" }, 3.1)
        .to(".ic-stamp", { scale: 1, duration: 0.16, ease: "power1.inOut" }, 3.2)
        .fromTo(".ic-flash", { opacity: 0 }, { opacity: 0.8, duration: 0.08, ease: "power1.in" }, 2.86)
        .to(".ic-flash", { opacity: 0, duration: 0.45, ease: "power2.out" }, 2.96)
        .add(() => {
          if (statusEl) statusEl.textContent = "IDENTITY VERIFIED — WELCOME";
        }, 2.95)

      /* 7 — the card launches at the camera, the site opens */
        .to(".ic-scene", { scale: 1.9, opacity: 0, y: -60, duration: 0.62, ease: "power3.in" }, 3.42)
        .to(".ic-shadow", { opacity: 0, duration: 0.3 }, 3.42)
        .to(".ic-status", { opacity: 0, y: -10, duration: 0.3 }, 3.5)
        .to(".ic-glow, .ic-grid", { opacity: 0, duration: 0.35 }, 3.56)
        .to(".ic-meta", { opacity: 0, duration: 0.25 }, 3.56)
        .to(root, { clipPath: "inset(0 0 100% 0)", duration: 0.62, ease: "power4.inOut" }, 3.7);
    }, root);

    /* fast-forward controls */
    const skip = (fast) => {
      if (finishedRef.current) return;
      if (fast) tl.timeScale(3.4);
      else finish();
    };
    const skipBtn = root.querySelector(".ic-skip");
    const onSkip = () => skip(true);
    const onKey = (e) => {
      if (e.key === "Escape") skip(true);
    };
    if (skipBtn) skipBtn.addEventListener("click", onSkip);
    window.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(hardStop);
      if (skipBtn) skipBtn.removeEventListener("click", onSkip);
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      document.body.classList.remove("is-loading");
    };
  }, []);

  if (gone) return null;

  return (
    <div id="intro" ref={rootRef} aria-hidden="true">
      <div className="ic-glow" aria-hidden="true" />
      <div className="ic-grid" aria-hidden="true" />

      <span className="ic-meta m-tl mono">CREDENTIAL PRINTER — ONLINE</span>
      <span className="ic-meta m-tr mono">KOCHI · 9.93°N / 76.26°E</span>
      <span className="ic-meta m-bl mono">FILE · STD-2743</span>
      <span className="ic-meta m-br mono">PORTFOLIO 2026</span>

      <div className="ic-center">
        <div className="ic-scene">
          <span className="ic-shadow" aria-hidden="true" />

          <div className="ic-card">
            <div className="ic-inner">
              {/* ---------- CARD FRONT ---------- */}
              <div className="ic-face ic-front">
                <img className="ic-bg-image" src={introImg} width="768" height="1009" alt="" loading="eager" />
                <div className="ic-slot" aria-hidden="true" />
                <p className="ic-strip mono">
                  <span>OFFICIAL DEVELOPER ID</span>
                  <i className="ic-dot" aria-hidden="true" />
                  <span>IN · 2026</span>
                </p>

                <span className="ic-holo" aria-hidden="true" />

                <div className="ic-body">
                  <h2 className="ic-name" aria-label={PROFILE.name}>
                    {NAME_ROWS.map((row, r) => (
                      <span className="ic-row" key={r}>
                        {row.split("").map((ch, i) => (
                          <span className="ic-lt" key={i}>
                            {ch}
                          </span>
                        ))}
                      </span>
                    ))}
                  </h2>
                  <p className="ic-role mono">PYTHON DJANGO — FULL STACK</p>

                  <dl className="ic-fields mono">
                    <div className="ic-field">
                      <dt>ID NO</dt>
                      <dd>STD-2743</dd>
                    </div>
                    <div className="ic-field">
                      <dt>ISSUED</dt>
                      <dd>2026</dd>
                    </div>
                    <div className="ic-field">
                      <dt>CLEARANCE</dt>
                      <dd>FULL STACK</dd>
                    </div>
                  </dl>

                  <span className="ic-barcode" aria-hidden="true" />
                </div>
                <span className="ic-sheen" aria-hidden="true" />
              </div>

              {/* ---------- CARD BACK ---------- */}
              <div className="ic-face ic-back">
                <div className="ic-slot" aria-hidden="true" />
                <p className="ic-strip mono">
                  <span>SCAN TO CONNECT</span>
                  <i className="ic-dot" aria-hidden="true" />
                  <span>VERIFIED</span>
                </p>
                <div className="ic-backbody">
                  <span className="ic-qr" aria-hidden="true">
                    {QR.map((v, i) => (
                      <i key={i} className={v ? "on" : ""} />
                    ))}
                  </span>
                  <ul className="ic-backrows mono">
                    <li>
                      <b>MAIL</b>
                      <span>thameessyed2743@gmail.com</span>
                    </li>
                    <li>
                      <b>GH</b>
                      <span>/Syedthamees2743</span>
                    </li>
                    <li>
                      <b>WEB</b>
                      <span>syedthamees.netlify.app</span>
                    </li>
                  </ul>
                  <p className="ic-backnote mono">AUTHENTIC PORTFOLIO — 2026</p>
                  <span className="ic-barcode" aria-hidden="true" />
                </div>
                <span className="ic-sheen" aria-hidden="true" />
              </div>
            </div>

            <span className="ic-scanline" aria-hidden="true" />
          </div>

          <div className="ic-stamp mono" aria-hidden="true">
            <i />
            VERIFIED
          </div>
          <span className="ic-flash" aria-hidden="true" />
        </div>

        <p className="ic-status mono">
          <i className="ic-dotline" aria-hidden="true" />
          <span className="ic-status-t">PRINTING CREDENTIAL — STD-2743</span>
        </p>
      </div>

      <button className="ic-skip" type="button">
        Skip — ESC
      </button>
    </div>
  );
}
