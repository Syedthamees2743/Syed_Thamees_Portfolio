import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CERTS } from "../data.js";
import { reveal, revealEach } from "../lib/reveal.js";

gsap.registerPlugin(ScrollTrigger);

/* Certificate wall — every certificate is its OWN scroll trigger,
   so on a tall one-column phone each paper performs its 3D fold
   entrance the moment IT enters the viewport (previously all four
   fired at once off-screen → cards 2–4 looked static on mobile).
   The paper folds in, the wax seal stamps down with a bounce and
   a light sweep runs across the surface. Pure transform/opacity
   → identical on mobile and desktop. */
function Seal() {
  return (
    <div className="cert-seal" aria-hidden="true">
      <svg viewBox="0 0 120 132">
        <path className="seal-ribbon-l" d="M50 98 L38 130 L54 121 L60 132 L60 102 Z" />
        <path className="seal-ribbon-r" d="M70 98 L82 130 L66 121 L60 132 L60 102 Z" />
        <circle className="seal-r1" cx="60" cy="60" r="56" />
        <circle className="seal-r2" cx="60" cy="60" r="47" />
        <circle className="seal-r3" cx="60" cy="60" r="37" />
        <path
          className="seal-star"
          d="M60 41 l4.4 9 9.9 1.4 -7.2 7 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.2 -7 9.9 -1.4 Z"
        />
      </svg>
    </div>
  );
}

function Signature({ org }) {
  return (
    <>
      <svg className="cf-sig" viewBox="0 0 150 42" aria-hidden="true">
        <path d="M8 32 C 20 6, 32 36, 46 18 S 68 8, 76 26 S 100 36, 110 14 S 132 12, 142 24" />
      </svg>
      <p className="cf-label">
        Authorised Signature
        <b>{org}</b>
      </p>
    </>
  );
}

export default function Certs() {
  const secRef = useRef(null);

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const ctx = gsap.context(() => {
      /* head — one group trigger is fine (short block) */
      reveal(scope, [
        {
          sel: ".certs-head > *",
          from: { y: 24, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.75, stagger: 0.09 },
        },
      ]);

      /* every paper folds in on its OWN trigger — this is the
         mobile fix: cards far below the fold used to animate
         unseen; now each one performs as it scrolls into view */
      revealEach(scope, [
        {
          sel: ".cert",
          from: {
            y: 120,
            opacity: 0,
            rotationX: -34,
            rotationZ: -2.4,
            scale: 0.93,
            transformPerspective: 1100,
          },
          to: {
            y: 0,
            opacity: 1,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.05,
            ease: "power4.out",
            clearProps: "transform",
          },
          start: "top 90%",
          cls: "is-in", // fires the one-shot paper shine sweep
        },
        {
          sel: ".cert-seal",
          from: { scale: 2.6, opacity: 0, rotate: -58 },
          to: {
            scale: 1,
            opacity: 1,
            rotate: -12,
            duration: 0.55,
            delay: 0.42,
            ease: "back.out(2.6)",
          },
          start: "top 74%",
        },
      ]);
    }, scope);
    return () => ctx.revert();
  }, []);

  return (
    <section id="certs" ref={secRef} tabIndex="-1" aria-label="Certification gallery">
      <div className="certs-head">
        <header className="sec-head" style={{ marginBottom: 0 }}>
          <span className="sh-num">05</span>
          <span className="sh-name">Certifications — Credentials</span>
          <span className="sh-line"></span>
        </header>
        <h2 className="certs-title">
          CERTIFICATE <span className="serif">gallery.</span>
        </h2>
        <p className="certs-sub">
          Official records of completion — each document below is a verified certificate from its
          issuing organisation.
        </p>
      </div>

      <div className="cert-wall">
        {CERTS.map((c) => (
          <article className="cert" data-cursor="VIEW" key={c.arch}>
            <div className="cert-paper">
              <span className="cert-watermark" aria-hidden="true">
                ST
              </span>
              <span className="cert-shine" aria-hidden="true"></span>

              <div className="cert-top">
                <div className="cert-org">
                  <span className="cert-monogram" aria-hidden="true">
                    {c.mono}
                  </span>
                  <span className="co-name">
                    {c.org}
                    <i>{c.orgSub}</i>
                  </span>
                </div>
                <div className="cert-no">
                  <b>{c.arch}</b>
                  <span>{c.issued}</span>
                </div>
              </div>

              <div className="cert-mark">
                <i></i>
                <span>Certificate</span>
                <i></i>
              </div>
              <p className="cert-mark-sub">OF COMPLETION</p>

              <p className="cert-presented">This is to certify that</p>
              <h3 className="cert-name">Syed Thameesudeen</h3>
              <div className="cert-name-rule" aria-hidden="true"></div>

              <p className="cert-course">{c.course}</p>
              <p className="cert-domains">{c.domains}</p>

              <div className="cert-foot">
                <div className="cf-cell">
                  <Signature org={c.signer} />
                </div>
                <div className="cf-cell cf-seal-cell">
                  <Seal />
                </div>
                <div className="cf-cell cf-end">
                  <p className="cf-label">
                    Date of Issue
                    <b>{c.year}</b>
                  </p>
                  <p className="cf-label cf-loc">
                    Awarded at
                    <b>{c.awardedAt}</b>
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
