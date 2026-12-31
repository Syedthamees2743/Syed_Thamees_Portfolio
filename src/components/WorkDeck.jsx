import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import djangoPoster from "../assets/images/django.jpg";
import railVideo from "../assets/images/django-project.mp4";

gsap.registerPlugin(ScrollTrigger);

const SUITS = ["\u2660\uFE0E", "\u2665\uFE0E", "\u2666\uFE0E", "\u2663\uFE0E"];

/* NOTE: Panel lives at MODULE level on purpose — if it were defined
   inside WorkDeck, every re-render would create a new component type,
   remount all panels and wipe the GSAP inline styles (deck tops, .rv). */
function Panel({ cls, num, label, children }) {
  return (
    <article className={"panel " + cls}>
      <span className="p-ghost" aria-hidden="true">
        {String(num ?? "").padStart(2, "0")}
      </span>
      <div className="p-fit">
        <span className="p-chip mono" aria-hidden="true">
          {label}
        </span>
        {children}
      </div>
      <span className="pc-shade" aria-hidden="true"></span>
    </article>
  );
}

/* ACE-style scroll-dealt card deck. Normal page scroll deals one
   card behind the previous. Every panel's cinematic reveal REPLAYS
   each time the card comes back to the front. */
export default function WorkDeck() {
  const secRef = useRef(null);
  const deckRef = useRef(null);
  const videoRef = useRef(null);

  useLayoutEffect(() => {
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* ONE deck choreography for every screen — the ACE stack:
       cards stick and deal one behind another, each scaled to fit
       the viewport. The old phone-only vertical flow is gone; the
       replay engine below drives desktop AND mobile alike. */
    const deck = deckRef.current;
    const cards = gsap.utils.toArray(".panel", deck);
    const total = cards.length;
    if (!deck || !total) return;

    const idxEl = document.getElementById("deckIdx");
    const totalEl = document.getElementById("deckTotal");
    const fillEl = document.getElementById("deckFill");
    const meter = document.getElementById("deckMeter");
    if (totalEl) totalEl.textContent = String(total).padStart(2, "0");

    const fitWraps = cards.map((c) => c.querySelector(".p-fit"));
    const shades = cards.map((c) => c.querySelector(".pc-shade"));

    /* sticky geometry — cards stack with a stagger, each scaled to
       fit the remaining viewport (laptop + phone, same machine) */
    function tune() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const phone = vw < 900;
      const base = phone ? 68 : 84;
      const stagger = phone ? 7 : vh < 820 ? 10 : 13;
      const pad = phone ? 10 : 14;
      cards.forEach((c, i) => {
        const w = fitWraps[i];
        c.style.height = "";
        c.style.minHeight = "";
        w.style.transform = "";
        const h = c.offsetHeight;
        const staggerTop = base + i * stagger;
        const fitTop = Math.round(vh - h - (phone ? 6 : 12));
        let topPx = Math.min(staggerTop, Math.max(base, fitTop));
        if (h > vh - topPx - pad && h > 0) topPx = staggerTop;
        const maxH = vh - topPx - pad;
        if (h > maxH && h > 0) {
          const cs = getComputedStyle(c);
          const chrome =
            parseFloat(cs.paddingTop) +
            parseFloat(cs.paddingBottom) +
            parseFloat(cs.borderTopWidth) +
            parseFloat(cs.borderBottomWidth);
          const inner = h - chrome;
          const z = inner > 0 ? (maxH - chrome) / inner : 1;
          const floor = phone ? 0.46 : 0.56;
          if (z < floor || maxH - chrome <= 0) {
            c.classList.add("is-tall");
            c.style.top = "";
            return;
          }
          w.style.transformOrigin = "top center";
          w.style.transform = "scale(" + z.toFixed(4) + ")";
          c.style.minHeight = "0px";
          c.style.height = Math.round(maxH) + "px";
          c.classList.remove("is-tall");
          c.style.top = topPx + "px";
        } else {
          c.classList.remove("is-tall");
          c.style.top = topPx + "px";
        }
      });
    }

    /* recede — a card shrinks back as the next one lands on it
       (every screen: the deck feel is identical on phones) */
    if (!REDUCED) {
      cards.forEach((card, i) => {
        if (i === total - 1) return;
        const trig = { trigger: cards[i + 1], start: "top bottom", end: "top 22%", scrub: true };
        gsap.to(card, {
          scale: 0.93,
          yPercent: -2,
          rotation: i % 2 ? 0.7 : -0.7,
          ease: "none",
          scrollTrigger: { ...trig },
        });
        gsap.to(shades[i], { opacity: 0.55, ease: "none", scrollTrigger: { ...trig } });
      });
    }

    /* ---------- per-panel cinematic reveals (with replay) ---------- */
    const wfItems = gsap.utils.toArray(".wf li", deck);
    const wfFill = deck.querySelector("#wfFill");
    const archEdges = gsap.utils.toArray(".arch .edge:not(.flow)", deck);
    const sLine = deck.querySelector("#stockLine");
    const sProj = deck.querySelector("#stockProj");
    let stockLen = 0,
      projLen = 0;

    archEdges.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    try {
      if (sLine && sProj) {
        stockLen = sLine.getTotalLength();
        projLen = sProj.getTotalLength();
        gsap.set(sLine, { strokeDasharray: stockLen, strokeDashoffset: stockLen });
        gsap.set(sProj, { strokeDasharray: projLen, strokeDashoffset: projLen, opacity: 0 });
      }
    } catch (err) {
      /* SVG not measurable yet — panel reveals still work */
    }
    if (!REDUCED) {
      gsap.set(deck.querySelectorAll(".rv"), { y: 26, opacity: 0, rotationX: -14, transformPerspective: 800 });
    }

    function resetPanel(panel) {
      if (REDUCED) return;
      const killable = panel.querySelectorAll(".rv, .mock-chart i, .wf-fill, .wf li, .station, .sp-pt");
      if (killable.length) gsap.killTweensOf(killable);
      gsap.killTweensOf([panel.querySelector("#trainDot"), panel.querySelector("#railProg"), panel.querySelector("#stockLine"), panel.querySelector("#stockProj"), panel.querySelector("#wfFill")].filter(Boolean));
      const rvs = panel.querySelectorAll(".rv");
      if (rvs.length) gsap.set(rvs, { y: 26, opacity: 0, rotationX: -14, transformPerspective: 800 });

      if (panel.classList.contains("p-arch")) {
        panel.querySelectorAll(".arch .edge:not(.flow)").forEach((p) =>
          gsap.set(p, { strokeDashoffset: p.getTotalLength() }),
        );
      }
      if (panel.classList.contains("p-result")) {
        gsap.set(panel.querySelectorAll(".mock-chart i"), { scaleY: 0.15, transformOrigin: "bottom" });
      }
      if (panel.classList.contains("p-workflow")) {
        if (wfFill) gsap.set(wfFill, { scaleY: 0 });
        panel.querySelectorAll(".wf li").forEach((li) => li.classList.remove("is-on"));
      }
      if (panel.classList.contains("p-railway")) {
        const dot = panel.querySelector("#trainDot");
        const prog = panel.querySelector("#railProg");
        if (dot) gsap.set(dot, { left: "0%" });
        if (prog) gsap.set(prog, { scaleX: 0 });
        panel.querySelectorAll(".station").forEach((st) => st.classList.remove("past"));
      }
      if (panel.classList.contains("p-stock") && sLine && sProj) {
        gsap.set(sLine, { strokeDashoffset: stockLen });
        gsap.set(sProj, { strokeDashoffset: projLen, opacity: 0 });
        gsap.set(panel.querySelectorAll(".sp-pt"), { scale: 0, transformOrigin: "center" });
      }
    }

    function playPanel(panel) {
      if (!REDUCED) {
        const reveals = panel.querySelectorAll(".rv");
        if (reveals.length)
          gsap.fromTo(
            reveals,
            { y: 26, opacity: 0, rotationX: -14, transformPerspective: 800 },
            {
              y: 0,
              opacity: 1,
              rotationX: 0,
              stagger: 0.06,
              duration: 0.7,
              ease: "power3.out",
              overwrite: "auto",
            },
          );
      }

      if (panel.classList.contains("p-arch") && archEdges.length) {
        if (REDUCED) gsap.set(archEdges, { strokeDashoffset: 0 });
        else
          gsap.to(archEdges, {
            strokeDashoffset: 0,
            stagger: 0.07,
            duration: 0.7,
            ease: "none",
          });
      }

      if (panel.classList.contains("p-result")) {
        const bars = panel.querySelectorAll(".mock-chart i");
        if (bars.length) {
          if (REDUCED) gsap.set(bars, { scaleY: 1, transformOrigin: "bottom" });
          else
            gsap.fromTo(
              bars,
              { scaleY: 0.15, transformOrigin: "bottom" },
              { scaleY: 1, stagger: 0.04, duration: 0.55, ease: "power2.out" },
            );
        }
      }

      if (panel.classList.contains("p-workflow") && wfItems.length) {
        if (REDUCED) {
          if (wfFill) gsap.set(wfFill, { scaleY: 1 });
          wfItems.forEach((li) => li.classList.add("is-on"));
        } else {
          const prog = { v: 0 };
          gsap.to(prog, {
            v: 1,
            duration: 2.4,
            ease: "power1.inOut",
            onUpdate: () => {
              if (wfFill) gsap.set(wfFill, { scaleY: prog.v });
              wfItems.forEach((li, i) =>
                li.classList.toggle("is-on", prog.v >= (i + 0.55) / wfItems.length),
              );
            },
          });
        }
      }

      if (panel.classList.contains("p-railway")) {
        const stations = panel.querySelectorAll(".station");
        const trainDot = panel.querySelector("#trainDot");
        const railProgress = panel.querySelector("#railProg");
        if (trainDot && railProgress && stations.length) {
          if (REDUCED) {
            gsap.set(trainDot, { left: "100%" });
            gsap.set(railProgress, { scaleX: 1 });
            stations.forEach((st) => st.classList.add("past"));
          } else {
            gsap.fromTo(
              trainDot,
              { left: "0%" },
              {
                left: "100%",
                duration: 3,
                ease: "power1.inOut",
                onUpdate: function () {
                  const p = this.progress();
                  const si = Math.min(stations.length - 1, Math.floor(p * stations.length));
                  stations.forEach((st, i) => st.classList.toggle("past", i <= si));
                  gsap.set(railProgress, { scaleX: p });
                },
              },
            );
          }
        }
      }

      if (panel.classList.contains("p-stock") && sLine && sProj) {
        if (REDUCED) {
          gsap.set(sLine, { strokeDashoffset: 0 });
          gsap.set(sProj, { strokeDashoffset: 0, opacity: 1 });
          gsap.set(panel.querySelectorAll(".sp-pt"), { scale: 1 });
        } else {
          gsap.to(sLine, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" });
          gsap.to(sProj, { strokeDashoffset: 0, opacity: 1, duration: 0.6, delay: 1.15 });
          gsap.fromTo(
            panel.querySelectorAll(".sp-pt"),
            { scale: 0, transformOrigin: "center" },
            { scale: 1, stagger: 0.1, duration: 0.35, delay: 0.4 },
          );
        }
      }
    }

    /* ---------- front-card tracking + meter (with replay) ---------- */
    /* instantly finish a panel's reveal — used for cards that a fast
       scroll JUMPED OVER (they peek out from the pile fully dealt,
       never an empty shell) */
    function finalizePanel(panel) {
      gsap.killTweensOf(panel.querySelectorAll(".rv, .mock-chart i, .wf-fill, .station, .sp-pt"));
      gsap.set(panel.querySelectorAll(".rv"), { y: 0, opacity: 1, rotationX: 0 });
      if (panel.classList.contains("p-arch")) {
        panel.querySelectorAll(".arch .edge:not(.flow)").forEach((p) => gsap.set(p, { strokeDashoffset: 0 }));
      }
      if (panel.classList.contains("p-result")) {
        gsap.set(panel.querySelectorAll(".mock-chart i"), { scaleY: 1, transformOrigin: "bottom" });
      }
      if (panel.classList.contains("p-workflow")) {
        if (wfFill) gsap.set(wfFill, { scaleY: 1 });
        panel.querySelectorAll(".wf li").forEach((li) => li.classList.add("is-on"));
      }
      if (panel.classList.contains("p-railway")) {
        const d = panel.querySelector("#trainDot");
        const pr = panel.querySelector("#railProg");
        if (d) gsap.set(d, { left: "100%" });
        if (pr) gsap.set(pr, { scaleX: 1 });
        panel.querySelectorAll(".station").forEach((st) => st.classList.add("past"));
      }
      if (panel.classList.contains("p-stock") && sLine && sProj) {
        gsap.set(sLine, { strokeDashoffset: 0 });
        gsap.set(sProj, { strokeDashoffset: 0, opacity: 1 });
        gsap.set(panel.querySelectorAll(".sp-pt"), { scale: 1 });
      }
    }

    let active = -1;
    let liveT = null;
    function pulse() {
      if (!meter) return;
      meter.classList.add("is-live");
      clearTimeout(liveT);
      liveT = setTimeout(() => meter.classList.remove("is-live"), 1500);
    }
    function update() {
      const vh = window.innerHeight;
      const dr = deck.getBoundingClientRect();
      if (meter) meter.classList.toggle("is-on", dr.top < vh * 0.6 && dr.bottom > vh * 0.75);
      if (dr.bottom < -40 || dr.top > vh + 40) return;
      pulse();
      let front = 0;
      let seen = false;
      cards.forEach((c, i) => {
        if (c.getBoundingClientRect().top < vh * 0.45) {
          front = i;
          seen = true;
        }
      });
      if (!seen) front = 0;
      if (front === active) return;
      active = front;
      cards.forEach((c, i) => c.classList.toggle("is-active", i === front));
      if (idxEl) idxEl.textContent = String(front + 1).padStart(2, "0");
      if (fillEl) gsap.set(fillEl, { scaleX: total > 1 ? front / (total - 1) : 0 });
      /* replay engine — resets the cards still in the pile, performs
         the front card, and instantly finishes any card a fast fling
         or anchor jump skipped (never an empty shell mid-deck) */
      for (let i = front + 1; i < total; i++) resetPanel(cards[i]);
      resetPanel(cards[front]);
      playPanel(cards[front]);
      for (let i = 0; i < front; i++) {
        const first = cards[i].querySelector(".rv");
        if (first && +getComputedStyle(first).opacity < 0.5) finalizePanel(cards[i]);
      }
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };

    tune();
    update();
    cards[0].classList.add("is-active");

    let tuneT = null;
    const onResize = () => {
      clearTimeout(tuneT);
      tuneT = setTimeout(() => {
        tune();
        ScrollTrigger.refresh();
      }, 160);
    };
    const onLoad = () => {
      tune();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);
    window.addEventListener("scroll", onScroll, { passive: true });
    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.then(() => {
            tune();
            ScrollTrigger.refresh();
          })
        : null;

    /* railway video only runs while on stage */
    const railVid = videoRef.current;
    let vidObs = null;
    if (railVid) {
      vidObs = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) railVid.play().catch(() => {});
          else railVid.pause();
        },
        { threshold: 0.2 },
      );
      vidObs.observe(railVid);
    }

    /* live stock tickers while the panel is on stage */
    const stockPanel = deck.querySelector(".p-stock");
    let tkInterval = null;
    let tkObs = null;
    if (stockPanel) {
      const tkVals = stockPanel.querySelectorAll(".tk-v");
      const tkBase = [24850, 81620, 51940, 1640];
      tkObs = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && !tkInterval) {
            tkInterval = setInterval(() => {
              if (!stockPanel.classList.contains("is-active")) return;
              tkVals.forEach((v, i) => {
                const d = (Math.random() - 0.48) * tkBase[i] * 0.003;
                const n = tkBase[i] + d;
                v.textContent = n.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
                v.classList.toggle("dn", d < 0);
              });
            }, 900);
          }
          if (!e.isIntersecting && tkInterval) {
            clearInterval(tkInterval);
            tkInterval = null;
          }
        },
        { rootMargin: "60px" },
      );
      tkObs.observe(stockPanel);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("scroll", onScroll);
      if (vidObs) vidObs.disconnect();
      if (tkObs) tkObs.disconnect();
      if (tkInterval) clearInterval(tkInterval);
      if (fontsReady) fontsReady.cancel && fontsReady.cancel();
    };
  }, []);

  return (
    <section id="work" ref={secRef}>
      <div className="work-head">
        <header className="sec-head" style={{ marginBottom: 0 }}>
          <span className="sh-num">04</span>
          <span className="sh-name">Work — Case Study</span>
          <span className="sh-line"></span>
        </header>
        <p className="mono work-hint">SCROLL — CARDS DEAL ONE BEHIND ANOTHER · 10 CARDS</p>
      </div>

      <div className="deck" id="deck" ref={deckRef} aria-label="Project case study — scroll-dealt card deck">
        {/* 01 INTRO */}
        <Panel cls="p-intro" num={1} label="Intro">
          <p className="mono cs-kicker rv">FUTURA LABS, KOCHI — DJANGO FULL STACK — AUG 2026</p>
          <h3>
            <span className="rv">SMART IT</span>
            <span className="rv">SERVICE DESK</span>
            <span className="serif rv">&amp; Ticket Management System</span>
          </h3>
          <p className="cs-sub rv">
            A role-based IT support platform built end-to-end with Django, Django REST Framework,
            React and PostgreSQL — where every ticket has a role, an owner, a status and a clock.
          </p>
          <div className="cs-meta rv">
            <div>
              ROLE
              <br />
              <b>Python Full Stack Intern</b>
            </div>
            <div>
              BUILT WITH
              <br />
              <b>Django · DRF · React · PostgreSQL</b>
            </div>
            <div>
              STATUS
              <br />
              <b>Delivered — Aug 2026</b>
            </div>
          </div>
          <div className="proj-actions rv">
            <a
              className="btn magnetic"
              href="https://github.com/Syedthamees2743/smart-it-helpdesk-ticket-management"
              target="_blank"
              rel="noopener"
            >
              <span>GitHub</span>
              <svg viewBox="0 0 24 24">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </a>
          </div>
          <div className="cs-hint" aria-hidden="true">
            KEEP SCROLLING — NEXT CARD DEALS ON TOP
          </div>
        </Panel>

        {/* 02 PROBLEM */}
        <Panel cls="p-problem" num={2} label="The Problem">
          <h4 className="p-state rv">
            Support requests don't fail loudly — <em className="serif">they get lost between roles.</em>
          </h4>
          <div className="p-points">
            <div className="p-point rv">
              <b>P.01</b>
              <div>
                <h5>Three roles, one workflow</h5>
                <p>Admin, Employee and Technician each require dedicated portal states without fragmenting collaboration.</p>
              </div>
            </div>
            <div className="p-point rv">
              <b>P.02</b>
              <div>
                <h5>Status without visibility</h5>
                <p>Once a request is filed, progress must be trackable — ownership and status updates cannot live in inboxes.</p>
              </div>
            </div>
            <div className="p-point rv">
              <b>P.03</b>
              <div>
                <h5>Time that must be tracked</h5>
                <p>Response and resolution windows require explicit SLA timers rather than loose estimates.</p>
              </div>
            </div>
          </div>
        </Panel>

        {/* 03 SOLUTION */}
        <Panel cls="p-solution" num={3} label="The Solution">
          <h4 className="p-state rv">
            A unified platform where every ticket has a role, an owner, a status —{" "}
            <em className="serif">and a clock.</em>
          </h4>
          <div className="p-points">
            <div className="p-point rv">
              <b>S.01</b>
              <div>
                <h5>Role-based access with JWT authentication</h5>
                <p>Secure token-based sessions across Admin, Employee and Technician roles.</p>
              </div>
            </div>
            <div className="p-point rv">
              <b>S.02</b>
              <div>
                <h5>React frontend over Django REST APIs</h5>
                <p>State hydration handled via Axios into a fast responsive interface.</p>
              </div>
            </div>
            <div className="p-point rv">
              <b>S.03</b>
              <div>
                <h5>PostgreSQL as single source of truth</h5>
                <p>Relational consistency enforced through Django ORM across tickets, assets and audit logs.</p>
              </div>
            </div>
          </div>
        </Panel>

        {/* 04 ARCHITECTURE */}
        <Panel cls="p-arch" num={4} label="Architecture">
          <svg className="arch rv" viewBox="0 0 860 440" role="img" aria-label="System architecture diagram">
            <g fill="none">
              <path className="edge" d="M250 100 H340" />
              <path className="edge flow" d="M250 100 H340" />
              <path className="edge" d="M580 100 H660" />
              <path className="edge flow" d="M580 100 H660" />
              <path className="edge" d="M460 132 V210" />
              <path className="edge flow" d="M460 132 V210" />
              <path className="edge" d="M460 258 V320" />
              <path className="edge flow" d="M460 258 V320" />
              <path className="edge" d="M580 344 H660" />
              <path className="edge flow" d="M580 344 H660" />
            </g>
            <text className="arch-edge-label" x="295" y="88">REST · AXIOS</text>
            <text className="arch-edge-label" x="620" y="88">SMTP</text>
            <text className="arch-edge-label" x="474" y="176">GUARDS</text>
            <text className="arch-edge-label" x="474" y="294">MODELS</text>
            <text className="arch-edge-label" x="620" y="332">SQL</text>
            <g className="arch-node">
              <rect x="60" y="68" width="190" height="64" rx="6" />
              <text x="155" y="102">REACT FRONTEND</text>
              <text className="n2" x="155" y="119">BOOTSTRAP / CSS · AXIOS</text>
            </g>
            <g className="arch-node">
              <rect x="340" y="68" width="240" height="64" rx="6" />
              <text x="460" y="102">DJANGO REST API</text>
              <text className="n2" x="460" y="119">DJANGO REST FRAMEWORK</text>
            </g>
            <g className="arch-node">
              <rect x="660" y="68" width="150" height="64" rx="6" />
              <text x="735" y="102">SMTP EMAIL</text>
              <text className="n2" x="735" y="119">NOTIFICATIONS</text>
            </g>
            <g className="arch-node">
              <rect x="340" y="210" width="240" height="48" rx="6" />
              <text x="460" y="239">JWT AUTH</text>
            </g>
            <g className="arch-node">
              <rect x="340" y="320" width="240" height="48" rx="6" />
              <text x="460" y="349">DJANGO ORM</text>
            </g>
            <g className="arch-node">
              <rect x="660" y="320" width="150" height="48" rx="6" />
              <text x="735" y="349">POSTGRESQL</text>
            </g>
          </svg>
          <p className="arch-cap rv">JWT-SECURED REST LAYER BETWEEN REACT AND POSTGRESQL — SMTP NOTIFICATIONS</p>
        </Panel>

        {/* 05 FEATURES */}
        <Panel cls="p-features" num={5} label="Features">
          <div className="feat-list">
            <div className="feat rv">
              <b>F.01</b>
              <svg viewBox="0 0 24 24">
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                <path d="M13 5v2M13 11v2M13 17v2" />
              </svg>
              <div>
                <h5>Ticket Management</h5>
                <p>Assignment, queue priority and status updates across authenticated roles.</p>
              </div>
            </div>
            <div className="feat rv">
              <b>F.02</b>
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <div>
                <h5>SLA Tracking</h5>
                <p>Enforces response and resolution milestones based on priority tiers.</p>
              </div>
            </div>
            <div className="feat feat-email rv">
              <b>F.03</b>
              <svg viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <div>
                <h5>
                  Email Notifications <span className="smtp-pill">SMTP TRIGGER</span>
                </h5>
                <p>Automated transactional alerts fired on ticket creation, technician assignment, status escalation, and closure confirmation.</p>
              </div>
            </div>
            <div className="feat rv">
              <b>F.04</b>
              <svg viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
              </svg>
              <div>
                <h5>Feedback Validation</h5>
                <p>Employees acknowledge and verify ticket resolution before closing.</p>
              </div>
            </div>
            <div className="feat rv">
              <b>F.05</b>
              <svg viewBox="0 0 24 24">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              <div>
                <h5>Knowledge Base</h5>
                <p>Self-service documentation portal for troubleshooting recurring issues.</p>
              </div>
            </div>
            <div className="feat rv">
              <b>F.06</b>
              <svg viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6" />
              </svg>
              <div>
                <h5>PDF Reports</h5>
                <p>Structured audit trails exported on demand for operational reviews.</p>
              </div>
            </div>
          </div>
        </Panel>

        {/* 06 WORKFLOW */}
        <Panel cls="p-workflow" num={6} label="Ticket Workflow">
          <div className="wf-wrap">
            <ol className="wf" id="wf">
              <div className="wf-line" aria-hidden="true">
                <div className="wf-fill" id="wfFill"></div>
              </div>
              <li>
                <div className="wf-c">
                  <h5>EMPLOYEE</h5>
                  <span>CREATES ISSUE</span>
                </div>
                <span className="wf-dot" aria-hidden="true"></span>
              </li>
              <li>
                <span className="wf-dot" aria-hidden="true"></span>
                <div className="wf-c">
                  <h5>CREATE TICKET</h5>
                  <span>SUBJECT + DETAILS</span>
                </div>
              </li>
              <li>
                <div className="wf-c">
                  <h5>ADMIN REVIEW</h5>
                  <span>CATEGORISE + ASSIGN</span>
                </div>
                <span className="wf-dot" aria-hidden="true"></span>
              </li>
              <li>
                <span className="wf-dot" aria-hidden="true"></span>
                <div className="wf-c">
                  <h5>TECHNICIAN ASSIGNED</h5>
                  <span>OWNERSHIP ACTIVATED</span>
                </div>
              </li>
              <li>
                <div className="wf-c">
                  <h5>IN PROGRESS</h5>
                  <span>SLA TIMER RUNNING</span>
                </div>
                <span className="wf-dot" aria-hidden="true"></span>
              </li>
              <li>
                <span className="wf-dot" aria-hidden="true"></span>
                <div className="wf-c">
                  <h5>RESOLVED</h5>
                  <span>FIX SUBMITTED</span>
                </div>
              </li>
              <li>
                <div className="wf-c">
                  <h5>EMPLOYEE CONFIRMATION</h5>
                  <span>FEEDBACK RECORDED</span>
                </div>
                <span className="wf-dot" aria-hidden="true"></span>
              </li>
              <li>
                <span className="wf-dot" aria-hidden="true"></span>
                <div className="wf-c">
                  <h5>CLOSED</h5>
                  <span>RECORD ARCHIVED</span>
                </div>
              </li>
            </ol>
          </div>
        </Panel>

        {/* 07 TECHNOLOGY */}
        <Panel cls="p-spec" num={7} label="Technology">
          <dl className="spec">
            <div className="spec-row rv">
              <dt>Frontend</dt>
              <dd>
                React.js <em>BOOTSTRAP / CSS · AXIOS</em>
              </dd>
            </div>
            <div className="spec-row rv">
              <dt>API</dt>
              <dd>
                Django REST Framework <em>REST PIPELINE</em>
              </dd>
            </div>
            <div className="spec-row rv">
              <dt>Auth</dt>
              <dd>
                JWT <em>ADMIN / EMPLOYEE / TECHNICIAN</em>
              </dd>
            </div>
            <div className="spec-row rv">
              <dt>Database</dt>
              <dd>
                PostgreSQL <em>DJANGO ORM</em>
              </dd>
            </div>
            <div className="spec-row rv">
              <dt>Email</dt>
              <dd>SMTP Notifications</dd>
            </div>
            <div className="spec-row rv">
              <dt>Reporting</dt>
              <dd>Dashboard Analytics · PDF Reports</dd>
            </div>
            <div className="spec-row rv">
              <dt>Testing</dt>
              <dd>
                Postman <em>API ENDPOINTS + WORKFLOWS</em>
              </dd>
            </div>
          </dl>
        </Panel>

        {/* 08 RESULT */}
        <Panel cls="p-result" num={8} label="Result">
          <div className="p-body">
            <div>
              <ul className="impact-list">
                <li className="rv">
                  <b>R.01</b>Production-grade Django REST API endpoints connected seamlessly with React component views.
                </li>
                <li className="rv">
                  <b>R.02</b>Implemented robust JWT session tokens, scoped permissions, and indexed PostgreSQL relationships.
                </li>
                <li className="rv">
                  <b>R.03</b>Built a complete role-based IT Service Desk with full end-to-end SLA tracking and audit logging.
                </li>
              </ul>
            </div>

            <div className="mock rv" aria-hidden="true">
              <div className="mock-top">
                <span className="mt-dots">
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
                <span className="mono">IT SERVICE DESK // ADMIN CONSOLE</span>
                <span className="mono mt-live">
                  <i></i>CONNECTED
                </span>
              </div>
              <div className="mock-body">
                <div className="mock-nav">
                  <span className="on">DASHBOARD</span>
                  <span>TICKETS</span>
                  <span>SLA WATCH</span>
                  <span>ASSETS</span>
                  <span>AUDIT LOG</span>
                </div>
                <div className="mock-main">
                  <div className="mock-tiles">
                    <span>
                      TOTAL<b>148</b>
                    </span>
                    <span>
                      PENDING<b>12</b>
                    </span>
                    <span>
                      RESOLVED<b>136</b>
                    </span>
                    <span>
                      SLA<b>99.4%</b>
                    </span>
                  </div>
                  <div className="mock-chart" id="mockChart">
                    <i style={{ "--h": "34%" }}></i>
                    <i className="a" style={{ "--h": "58%" }}></i>
                    <i style={{ "--h": "42%" }}></i>
                    <i style={{ "--h": "70%" }}></i>
                    <i className="a" style={{ "--h": "50%" }}></i>
                    <i style={{ "--h": "76%" }}></i>
                    <i style={{ "--h": "40%" }}></i>
                    <i className="a" style={{ "--h": "86%" }}></i>
                    <i style={{ "--h": "62%" }}></i>
                    <i style={{ "--h": "48%" }}></i>
                    <i className="a" style={{ "--h": "75%" }}></i>
                    <i style={{ "--h": "56%" }}></i>
                  </div>
                  <div className="mock-rows">
                    <div className="mrow">
                      <span className="mono mr-id">#TK-8942 · POSTGRES DEADLOCK ISSUE</span>
                      <span className="chip chip-a">HIGH PRIORITY</span>
                      <span className="mr-bar">
                        <i style={{ "--w": "88%" }}></i>
                      </span>
                    </div>
                    <div className="mrow">
                      <span className="mono mr-id">#TK-8941 · JWT TOKEN EXPIRATION FIX</span>
                      <span className="chip">IN PROGRESS</span>
                      <span className="mr-bar">
                        <i style={{ "--w": "45%" }}></i>
                      </span>
                    </div>
                    <div className="mrow">
                      <span className="mono mr-id">#TK-8939 · NEW EMPLOYEE ASSET ALLOC</span>
                      <span className="chip">CLOSED</span>
                      <span className="mr-bar">
                        <i style={{ "--w": "100%" }}></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Panel>

        {/* 09 PROJECT 02: RAILWAY RESERVATION SYSTEM */}
        <Panel cls="p-railway" num={9} label="Project 02 — Transactional System">
          <h3 className="proj-title rv">
            RAILWAY <span className="serif">Reservation System</span>
          </h3>

          <div className="route rv" aria-hidden="true">
            <div className="rline"></div>
            <div className="rline-progress" id="railProg"></div>
            <div id="trainDot"></div>
            <div className="station" style={{ left: "0%" }}>
              <i></i>
              <span className="s-code">ERS</span>
              <span className="s-name">KOCHI</span>
            </div>
            <div className="station" style={{ left: "25%" }}>
              <i></i>
              <span className="s-code">TCR</span>
              <span className="s-name">THRISSUR</span>
            </div>
            <div className="station" style={{ left: "50%" }}>
              <i></i>
              <span className="s-code">PGT</span>
              <span className="s-name">PALAKKAD</span>
            </div>
            <div className="station" style={{ left: "75%" }}>
              <i></i>
              <span className="s-code">CBE</span>
              <span className="s-name">COIMBATORE</span>
            </div>
            <div className="station" style={{ left: "calc(100% - 2px)" }}>
              <i></i>
              <span className="s-code">MAS</span>
              <span className="s-name">CHENNAI</span>
            </div>
          </div>

          <div className="pr-grid">
            <div>
              <p className="proj-desc rv">
                A full-scale railway reservation flow engineered around strict transactional database
                integrity — resolving concurrency challenges during live coach booking, seat
                inventory matrix allocation, automated waiting list escalations, and ticket
                cancellation audits.
              </p>
              <div className="proj-tech rv">
                <span>PYTHON</span>
                <span>DJANGO ORM</span>
                <span>POSTGRESQL</span>
                <span>ATOMIC TRANSACTIONS</span>
                <span>JAVASCRIPT</span>
              </div>

              <div className="proj-actions rv">
                <a className="btn magnetic" href={PROFILE.github} target="_blank" rel="noopener">
                  <span>GitHub</span>
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </a>
              </div>

              <div className="ticket-stub rv">
                <div className="ts-main">
                  <span className="mono">AUTHENTICATED BOARDING PASS // SYSTEM GENERATED</span>
                  <b>PNR 4265-8821-90</b>
                  <div className="ts-details">
                    <span>TRAIN: 12678 / INTERCITY EXP</span>
                    <span>ORIGIN: ERS ➔ MAS</span>
                  </div>
                </div>
                <div className="ts-side">
                  <span>CLASS</span>
                  <b>3A</b> <span>COACH</span>
                  <b>B-2</b>
                  <span>BERTH</span>
                  <b>42 (MB)</b>
                </div>
              </div>
            </div>

            <figure className="r-img rail-video-wrap rv" data-cursor="VIEW PROJECT">
              <video
                id="railVideo"
                ref={videoRef}
                className="rail-video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={djangoPoster}
                aria-label="Railway Reservation System project preview"
              >
                <source src={railVideo} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              <div className="rail-curve rail-curve-1"></div>
              <div className="rail-curve rail-curve-2"></div>
              <div className="video-overlay"></div>

              <div className="video-badge">
                <span className="video-dot"></span>
                LIVE PROJECT PREVIEW
              </div>
            </figure>
          </div>
        </Panel>

        {/* 10 PROJECT 03: STOCK MARKET PREDICTION & TRACKER */}
        <Panel cls="p-stock" num={10} label="Project 03 — Data Intelligence">
          <div className="p-stock-head">
            <div>
              <h3 className="proj-title rv">
                STOCK MARKET <span className="serif">Prediction &amp; Tracker</span>
              </h3>
              <p className="proj-desc rv" style={{ marginTop: 12 }}>
                A comprehensive financial monitoring suite featuring automated historical data
                ingestion, statistical trend forecast projections, and an interactive real-time
                dashboard engineered with sub-second chart rendering.
              </p>
              <div className="proj-tech rv">
                <span>PYTHON</span>
                <span>DJANGO REST</span>
                <span>REACT.JS</span>
                <span>PREDICTIVE MODELS</span>
                <span>CHART VISUALS</span>
              </div>
            </div>

            <div className="proj-actions rv" style={{ marginTop: 0 }}>
              <a className="btn magnetic" href={PROFILE.github} target="_blank" rel="noopener">
                <span>GitHub</span>
                <svg viewBox="0 0 24 24">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </div>

          <div className="chart-wrap rv" style={{ marginTop: "2.5vh" }}>
            <svg id="stockSvg" viewBox="0 0 900 380" role="img" aria-label="Market trend chart with projection">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="sg" d="M0,76 H900 M0,152 H900 M0,228 H900 M0,304 H900" />
              <path className="sg" d="M112,0 V380 M225,0 V380 M337,0 V380 M450,0 V380 M562,0 V380 M675,0 V380 M787,0 V380" />
              <text className="sl" x="12" y="70">24,850.00</text>
              <text className="sl" x="12" y="146">24,620.00</text>
              <text className="sl" x="12" y="222">24,380.00</text>
              <text className="sl" x="12" y="298">24,100.00</text>

              <path
                id="stockAreaF"
                fill="url(#chartGlow)"
                d="M30,318 L100,286 L170,300 L240,252 L310,266 L380,214 L450,230 L520,176 L590,192 L660,128 L730,142 L800,88 L860,58 L860,372 L30,372 Z"
              />
              <path
                id="stockLine"
                d="M30,318 L100,286 L170,300 L240,252 L310,266 L380,214 L450,230 L520,176 L590,192 L660,128 L730,142 L800,88 L860,58"
              />
              <path id="stockProj" d="M860,58 L898,38" />

              <circle className="sp-pt" cx="240" cy="252" r="4" />
              <circle className="sp-pt" cx="450" cy="230" r="4" />
              <circle className="sp-pt" cx="660" cy="128" r="4" />
              <circle className="sp-pt" cx="860" cy="58" r="4" />
              <text className="sl" x="60" y="368">09:15 AM</text>
              <text className="sl" x="430" y="368">12:30 PM</text>
              <text className="sl" x="812" y="368">03:30 PM</text>
            </svg>

            <div className="tick-col" aria-hidden="true">
              <div className="tk">
                <span className="mono">NIFTY 50</span>
                <span className="tk-v" data-tk="24">—</span>
              </div>
              <div className="tk">
                <span className="mono">SENSEX</span>
                <span className="tk-v" data-tk="81">—</span>
              </div>
              <div className="tk">
                <span className="mono">BANK NIFTY</span>
                <span className="tk-v" data-tk="51">—</span>
              </div>
              <div className="tk">
                <span className="mono">INFOSYS</span>
                <span className="tk-v" data-tk="1">—</span>
              </div>
            </div>
            <p className="mono feed-note">PREDICTIVE TREND ENGINE // CONFIDENCE SCORE: 94.2%</p>
          </div>
        </Panel>
      </div>

      {/* progress hairline — no card numbers, just how deep in the deck you are */}
      <div className="deck-meter" id="deckMeter" aria-hidden="true">
        <span className="case-bar">
          <i id="deckFill"></i>
        </span>
      </div>
    </section>
  );
}
