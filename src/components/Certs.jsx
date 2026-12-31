import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CERTS } from "../data.js";
import { reveal, revealEach } from "../lib/reveal.js";
import { isMobile, prefersReduced } from "../lib/device.js";
import futuraCert from "../assets/images/Syed Thameesudeen A Y.jpg";
import reactCert from "../assets/images/UC-004f49f6-45a7-4f35-a204-c5034ea3ed75.jpg";
import bootcampCert from "../assets/images/UC-68ebe94b-cbe4-46db-b958-0f966df5c611_page-0001.jpg";
import scalarCert from "../assets/images/Scalar Masterclass.png";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   CERTS v6 — "THE GRADUATE BOOK — CENTER STAGE".

   The book is now the hero, perfectly centered at all times:

   · DESKTOP — closed, the book sits dead-center. Open it and
     the cover physically swings -180° around its spine while
     the book slides right, so the SPINE lands exactly at the
     centre: the full two-page spread (endpaper left,
     certificate right) is perfectly centered. The certificate
     prints itself line by line as the page is revealed.

   · MOBILE — the same 3D swing at a reading angle (-105°),
     the certificate page stays centered and full-width while
     the opened cover holds depth behind it.

   Light FX: a warm lamp glow above, gold shimmer sweeping the
   embossed cover, the page glowing from within when open,
   dust motes drifting over the desk, and a soft contact
   shadow that widens as the book opens.
============================================================ */

const SPINE_TONES = ["sp-a", "sp-b", "sp-c", "sp-d"];
const CERT_IMAGES = {
  "ARCH-001": futuraCert,
  "ARCH-002": reactCert,
  "ARCH-003": bootcampCert,
  "ARCH-005": scalarCert,
};
const CERT_RATIOS = {
  "ARCH-001": 1240 / 1755,
  "ARCH-002": 1600 / 1190,
  "ARCH-003": 6667 / 4959,
  "ARCH-005": 1250 / 830,
};

export default function Certs() {
  const secRef = useRef(null);
  const bookRef = useRef(null);
  const coverRef = useRef(null);
  const pageRef = useRef(null);
  const shadowRef = useRef(null);
  const [pick, setPick] = useState(0);
  const [open, setOpen] = useState(false);
  const busyRef = useRef(false);
  const MOBILE = useMemo(() => isMobile(), []);
  const c = CERTS[pick];
  const realCert = CERT_IMAGES[c.arch];
  const certRatio = CERT_RATIOS[c.arch] || 5 / 6;

  /* the open pose — a full flat spread on desktop, a reading
     angle on mobile (the page stays centered and readable) */
  const OPEN_ANGLE = MOBILE ? -105 : -180;

  /* ---------- open / close ----------
     overwrite: true — a click mid-animation simply retargets the
     swing smoothly; no click is ever dropped. */
  const animateTo = (nextOpen, then) => {
    const cover = coverRef.current;
    const book = bookRef.current;
    const shadow = shadowRef.current;
    if (!cover) return;
    gsap.set(cover, { transformOrigin: "left center" });
    const REDUCED = prefersReduced();

    if (REDUCED) {
      gsap.set(cover, { rotationY: nextOpen ? OPEN_ANGLE : 0 });
      if (!MOBILE && book) gsap.set(book, { xPercent: nextOpen ? 50 : 0 });
      if (!MOBILE && shadow) gsap.set(shadow, { scaleX: nextOpen ? 2.05 : 1 });
      setOpen(nextOpen);
      if (then) then();
      return;
    }

    busyRef.current = true;
    const dur = nextOpen ? 1.05 : 0.62;
    const ease = nextOpen ? "power3.inOut" : "power2.in";

    gsap.to(cover, {
      rotationY: nextOpen ? OPEN_ANGLE : 0,
      duration: dur,
      ease,
      overwrite: true,
    });

    /* desktop — the book slides so the SPINE lands dead-centre:
       closed = centered book · open = centered two-page spread */
    if (!MOBILE && book) {
      gsap.to(book, { xPercent: nextOpen ? 50 : 0, duration: dur, ease, overwrite: true });
    }
    if (!MOBILE && shadow) {
      gsap.to(shadow, { scaleX: nextOpen ? 2.05 : 1, duration: dur, ease, overwrite: true });
    }

    if (nextOpen && pageRef.current) {
      /* the certificate prints itself on the page */
      gsap.fromTo(
        pageRef.current.querySelectorAll(".gb-prv"),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, delay: 0.5, ease: "power3.out", overwrite: "auto" },
      );
      /* the wax seal lands with a pop */
      const seal = pageRef.current.querySelector(".gb-seal");
      if (seal) {
        gsap.fromTo(
          seal,
          { scale: 2.1, opacity: 0, rotation: -30 },
          { scale: 1, opacity: 1, rotation: 0, duration: 0.45, delay: 1.05, ease: "back.out(2.4)", overwrite: "auto" },
        );
      }
    }

    gsap.delayedCall(dur, () => {
      busyRef.current = false;
      if (then) then();
    });
    setOpen(nextOpen);
  };

  /* cover click */
  const toggleBook = () => {
    if (busyRef.current) return;
    animateTo(!open);
  };

  /* spine click — swap the cert inside the book.
     The close always starts from wherever the cover currently is,
     so mid-animation clicks simply redirect the flow. */
  const choose = (i) => {
    if (i === pick) {
      if (!busyRef.current) animateTo(!open);
      return;
    }
    animateTo(false, () => {
      setTimeout(() => {
        setPick(i);
        requestAnimationFrame(() => animateTo(true));
      }, 70);
    });
  };

  useLayoutEffect(() => {
    const scope = secRef.current;
    if (!scope) return;
    const REDUCED = prefersReduced();

    const ctx = gsap.context(() => {
      reveal(scope, [
        {
          sel: ".gb-headblock > *",
          from: { y: 24, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.75, stagger: 0.09 },
        },
      ]);

      /* the shelf slides in, spines rise out of it one by one */
      revealEach(scope, [
        {
          sel: ".gb-shelf",
          from: { y: 30, opacity: 0 },
          to: { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" },
          start: "top 90%",
        },
        {
          sel: ".gb-spine",
          from: { y: 46, opacity: 0, rotationX: -34, transformPerspective: 800 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 0.7, ease: "back.out(1.5)", clearProps: "transform" },
          start: "top 94%",
        },
        {
          sel: ".gb-desk",
          from: { y: 70, opacity: 0, rotationX: -18, transformPerspective: 1200 },
          to: { y: 0, opacity: 1, rotationX: 0, duration: 1.0, ease: "power4.out" },
          start: "top 88%",
          cls: "is-in",
        },
      ]);

      /* once the desk arrives, the book opens itself —
         the certificate greets you without a single tap */
      if (!REDUCED) {
        ScrollTrigger.create({
          trigger: ".gb-desk",
          start: "top 70%",
          once: true,
          onEnter: () => animateTo(true),
        });
      } else {
        setOpen(true);
      }
    }, scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cTone = SPINE_TONES[pick % SPINE_TONES.length];

  return (
    <section id="certs" ref={secRef} tabIndex="-1" aria-label="The graduate book — certifications">
      <div className="gb-headblock">
        <header className="sec-head" style={{ marginBottom: 0 }}>
          <span className="sh-num">05</span>
          <span className="sh-name">Certifications — Credentials</span>
          <span className="sh-line"></span>
        </header>
        <h2 className="gb-title">
          The graduate <span className="serif">book.</span>
        </h2>
        <p className="gb-sub">
          Five verified records, bound as one volume — pull a book from the shelf and open it to
          read the certificate inside.
        </p>
      </div>

      {/* ============================ THE SHELF ============================ */}
      <div className="gb-shelfwrap">
        <div className="gb-shelf" role="tablist" aria-label="Certification volumes">
          {CERTS.map((b, i) => (
            <button
              key={b.arch}
              type="button"
              role="tab"
              aria-selected={i === pick}
              className={"gb-spine mono " + SPINE_TONES[i % SPINE_TONES.length] + (i === pick ? " is-on" : "")}
              onClick={() => choose(i)}
            >
              <span className="gb-spine-txt">
                <b className="gb-spine-full">{b.org}</b>
                <b className="gb-spine-code">{b.mono}</b>
                <i>{b.year}</i>
              </span>
              <span className="gb-spine-bands" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="gb-spine-no">{String(i + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <span className="gb-shelf-board" aria-hidden="true" />
      </div>

      {/* ============================ THE DESK + BOOK ============================ */}
      <div className="gb-deskwrap">
        <div className="gb-desk">
          {/* light FX */}
          <span className="gb-lamp" aria-hidden="true" />
          <span className="gb-motes" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="gb-desk-surface" aria-hidden="true" />

          {/* the book: one page wide, dead-center. The cover swings
              around its spine; on desktop the book also slides so the
              spine — and the open spread — stays perfectly centered. */}
          <div className="gb-book" ref={bookRef} style={{ "--cert-ratio": certRatio }}>
            {/* ---------- THE PAGE (the certificate) ---------- */}
            <div className="gb-page" ref={pageRef} aria-hidden={!open}>
              <span className="gb-page-edge" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>

              {realCert ? (
                <img className="gb-real-cert" src={realCert} alt={c.course + " certificate"} loading="eager" />
              ) : (
              <div className="gb-page-in">
                <span className="gb-water serif" aria-hidden="true">
                  {c.mono}
                </span>
                <span className="gb-verified mono" aria-hidden="true">
                  <i />
                  VERIFIED
                </span>
                <p className="gb-kicker mono gb-prv">CERTIFICATE OF COMPLETION · {c.arch}</p>
                <h3 className="gb-course gb-prv">{c.course}</h3>
                <p className="gb-domains gb-prv">{c.domains}</p>
                <span className="gb-flourish gb-prv" aria-hidden="true">
                  <i />
                  <em>❦</em>
                  <i />
                </span>

                <div className="gb-cert-foot">
                  <div className="gb-sig gb-prv">
                    <svg viewBox="0 0 150 42" aria-hidden="true">
                      <path d="M8 32 C 20 6, 32 36, 46 18 S 68 8, 76 26 S 100 36, 110 14 S 132 12, 142 24" />
                    </svg>
                    <p className="mono">
                      AUTHORISED — <b>{c.signer}</b>
                    </p>
                  </div>

                  <div className="gb-foot-right gb-prv">
                    <span className="gb-seal" aria-hidden="true">
                      <i />
                      <em>OK</em>
                    </span>
                    <div className="gb-dates mono">
                      <span>
                        ISSUED <b>{c.year}</b>
                      </span>
                      <span>
                        AT <b>{c.awardedAt}</b>
                      </span>
                      <span className="gb-serial">STD-2743 · {String(pick + 1).padStart(2, "0")} / 05</span>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* ---------- THE COVER (swings open around its spine) ---------- */}
            <div
              className={"gb-cover " + cTone}
              ref={coverRef}
              role="button"
              tabIndex={0}
              aria-pressed={open}
              aria-label={(open ? "Close" : "Open") + " the graduate book — " + c.course}
              onClick={toggleBook}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleBook();
                }
              }}
            >
              {/* outside face */}
              <div className="gb-cover-face gb-cover-front">
                <span className="gb-cover-frame" aria-hidden="true" />
                <span className="gb-cover-shimmer" aria-hidden="true" />
                <p className="gb-cover-kicker mono">CLASS OF {c.year} — OFFICIAL RECORD</p>
                <h3 className="gb-cover-title">
                  GRADUATE
                  <em className="serif">Book</em>
                </h3>
                <p className="gb-cover-org">{c.org}</p>
                <p className="gb-cover-course">{c.course}</p>
                <span className="gb-cover-crest" aria-hidden="true">
                  <i>S</i>
                </span>
                <span className="gb-cover-hint mono">{open ? "TAP TO CLOSE" : "TAP TO OPEN"}</span>
                <span className="gb-spine-cap" aria-hidden="true" />
              </div>

              {/* inside face — the endpaper that lands beside the page */}
              <div className="gb-cover-face gb-cover-back" aria-hidden="true">
                <div className="gb-endpaper">
                  <span className="gb-ep-crest" aria-hidden="true">
                    <i>S</i>
                  </span>
                  <p className="mono">THIS BOOK BELONGS TO</p>
                  <p className="gb-ep-name">Syed Thameesudeen</p>
                  <p className="gb-ep-sub mono">
                    {c.org} · {c.orgSub}
                  </p>
                  <span className="gb-barcode" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          {/* contact shadow — widens as the book opens */}
          <span className="gb-book-shadow" ref={shadowRef} aria-hidden="true" />
        </div>

        <p className="gb-hint mono" aria-hidden="true">
          <i aria-hidden="true" />
          PULL A SPINE — THE BOOK DEALS THE NEXT CERTIFICATE
        </p>
      </div>
    </section>
  );
}
