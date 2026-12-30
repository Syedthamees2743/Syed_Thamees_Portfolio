import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import finaleImg from "../assets/images/finale.png";
import { prefersReduced } from "../lib/device.js";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   INTRO — "PASS ISSUANCE" (new boot).

   A printing terminal issues the portfolio pass: the frame
   locks in, a light slit opens, the card PRINTS out of it
   edge-first (with a travelling print-head light), the name
   decodes glyph-by-glyph, ACCESS VERIFIED flashes, the card
   takes one 3D strut to show its depth and the stage wipes up.

   Bulletproofing (the "stuck intro" bug can never return):
   · finish() is idempotent — guarded by a ref
   · a hard 4.2s timeout ALWAYS releases the page
   · skip button + ESC still work
   · reduced-motion → instant finish
   · every colour is a palette token — light themes render a
     light terminal, no black-on-black text anywhere
============================================================ */

const NAME_ROWS = ["SYED", "THAMEESUDEEN"];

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
    const hardStop = setTimeout(finish, 4200);

    if (prefersReduced()) {
      clearTimeout(hardStop);
      finish();
      return () => clearTimeout(hardStop);
    }

    document.body.classList.add("is-loading");

    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray(".in-lt", root);
      const decode = { p: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      });

      /* 1 — ambient + frame lock-in */
      tl.fromTo(".in-glow", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power2.inOut" }, 0)
        .fromTo(".in-frame i", { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 0.5, stagger: 0.05, ease: "power2.inOut" }, 0.25)
        .fromTo(".in-meta", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06 }, 0.4)

        /* 2 — the printer: slit opens, print-head light charges */
        .fromTo(".in-slit", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 0.55)
        .fromTo(".in-head", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.7)
        .to(".in-head", { opacity: 0.25, duration: 0.3, yoyo: true, repeat: 1 }, 0.95)

        /* 3 — the card PRINTS out, edge light travels down with it */
        .fromTo(".in-cardbox", { yPercent: -102 }, { yPercent: 0, duration: 0.95, ease: "power3.inOut" }, 0.95)
        .fromTo(".in-card", { rotationX: 14 }, { rotationX: 0, duration: 0.95, ease: "power3.out" }, 0.95)
        .fromTo(".in-card-in", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.0)
        .fromTo(".in-scanline", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.55)
        .to(".in-scanline", { opacity: 0, duration: 0.35 }, 1.9)

        /* 4 — the name decodes glyph by glyph */
        .fromTo(
          letters,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.028,
            onStart: () => {
              gsap.to(decode, {
                p: 1,
                duration: 1.05,
                ease: "power2.inOut",
                onUpdate: () => {
                  letters.forEach((lt) => {
                    const real = lt.dataset.ch;
                    const lock = Math.floor(decode.p * real.length);
                    lt.textContent = decode.p >= 1 ? real : real.slice(0, lock) || "#";
                    if (decode.p < 1 && !lt.textContent) lt.textContent = "#%&"[(Math.random() * 3) | 0];
                  });
                },
              });
            },
          },
          1.15,
        )

        /* 5 — status chip + verified flash */
        .fromTo(".in-status", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 2.05)
        .fromTo(".in-flash", { opacity: 0 }, { opacity: 0.9, duration: 0.12, ease: "power1.in" }, 2.3)
        .to(".in-flash", { opacity: 0, duration: 0.45, ease: "power2.out" }, 2.42)
        .fromTo(".in-card", { scale: 1 }, { scale: 1.045, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.inOut" }, 2.3)

        /* 6 — one 3D strut to show the card is real */
        .fromTo(".in-card", { rotationY: 16 }, { rotationY: 0, duration: 0.6, ease: "power3.inOut" }, 2.55)

        /* 7 — pack up and lift away */
        .to(".in-cardbox, .in-slit, .in-head", { y: -46, opacity: 0, duration: 0.45, ease: "power2.in" }, 3.05)
        .to(letters, { y: -34, opacity: 0, duration: 0.4, stagger: 0.015, ease: "power2.in" }, 3.1)
        .to(".in-status", { opacity: 0, duration: 0.3 }, 3.15)
        .to(".in-meta", { opacity: 0, y: -10, duration: 0.35, stagger: 0.03 }, 3.15)
        .to(".in-glow", { opacity: 0, duration: 0.5 }, 3.25)
        .to(".in-frame i", { scaleX: 0, scaleY: 0, duration: 0.35, stagger: 0.03, ease: "power2.in" }, 3.2)
        .to(root, { clipPath: "inset(0 0 100% 0)", duration: 0.85, ease: "power4.inOut" }, 3.45);
    }, root);

    /* fast-forward controls */
    const skip = (fast) => {
      if (finishedRef.current) return;
      if (fast) tl.timeScale(3);
      else finish();
    };
    const skipBtn = root.querySelector(".in-skip");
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
      <div className="in-glow" />
      <div className="in-frame" aria-hidden="true">
        <i className="f-tl" />
        <i className="f-tr" />
        <i className="f-bl" />
        <i className="f-br" />
      </div>

      <span className="in-meta m-tl mono">ST—26 · PORTFOLIO PASS</span>
      <span className="in-meta m-tr mono">KOCHI · 9.93°N / 76.26°E</span>
      <span className="in-meta m-bl mono">PYTHON · DJANGO · REACT</span>
      <span className="in-meta m-br mono">ISSUANCE TERMINAL</span>

      <div className="in-center">
        {/* the printer */}
        <div className="in-printer" aria-hidden="true">
          <span className="in-slit" />
          <span className="in-head" />
        </div>

        {/* the card prints out of it */}
        <div className="in-mask">
          <div className="in-cardbox">
            <div className="in-card">
              <div className="in-card-in">
                <p className="in-card-holo mono">ST·26 — ALL AREAS · VERIFIED</p>
                <div className="in-card-body">
                  <div className="in-card-photo">
                    <img src={finaleImg} width="640" height="800" alt="" />
                    <span className="in-scanline" />
                  </div>
                  <div className="in-card-meta">
                    <span className="mono in-card-id">PASS · STD-2743</span>
                    <b>{PROFILE.name}</b>
                    <span className="mono in-card-role">PYTHON DJANGO — FULL STACK DEV</span>
                    <span className="in-card-bars" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                </div>
                <span className="in-card-chip" aria-hidden="true" />
                <span className="in-flash" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        <h2 className="in-name" aria-label={PROFILE.name}>
          {NAME_ROWS.map((row, r) => (
            <span className="in-row" key={r}>
              {row.split("").map((ch, i) => (
                <span className="in-lt" key={i} data-ch={ch}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h2>

        <p className="in-status mono">
          <i aria-hidden="true" />
          ACCESS PASS — VERIFIED · ISSUED 2026
        </p>
      </div>

      <button className="in-skip" type="button">
        Skip — ESC
      </button>
    </div>
  );
}
