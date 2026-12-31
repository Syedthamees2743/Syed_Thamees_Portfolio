import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TECH } from "../data.js";

gsap.registerPlugin(ScrollTrigger);

const REPLAY = "restart none restart reset";

/* Cinematic scroll-driven film strip — the page scroll itself turns
   the reel, identical on laptop and mobile. */
export default function TechReel() {
  const secRef = useRef(null);
  const screenRef = useRef(null);
  const trackRef = useRef(null);
  const [reader, setReader] = useState({ cat: "STACK INDEX", name: "Full Stack", desc: "" });

  useLayoutEffect(() => {
    const wrap = secRef.current?.querySelector(".reel-wrap");
    const screenEl = screenRef.current;
    const track = trackRef.current;
    if (!wrap || !screenEl || !track) return;

    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = gsap.utils.toArray(".frame", track);
    const N = frames.length;
    if (!N) return;

    let centerIdx = -1;
    let reelST = null;
    let reelActive = false;

    const getDist = () => Math.max(1, track.scrollWidth - screenEl.clientWidth);
    const trackX = () =>
      screenEl.classList.contains("is-native") ? -screenEl.scrollLeft : gsap.getProperty(track, "x") || 0;
    const frameCenter = (f) => f.offsetLeft + f.offsetWidth / 2 + trackX();

    function fillReader(i) {
      const t = TECH[i];
      if (!t) return;
      setReader((prev) =>
        prev.name === t.name && prev.cat === t.cat
          ? prev
          : { cat: t.cat, name: t.name, desc: t.desc },
      );
    }

    function spotlight() {
      const cx = screenEl.clientWidth / 2;
      let best = 0;
      let bd = Infinity;
      frames.forEach((f, i) => {
        const d = Math.abs(frameCenter(f) - cx);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      frames.forEach((f) => {
        const off = (frameCenter(f) - cx) / screenEl.clientWidth;
        const co = Math.max(-1, Math.min(1, off));
        f.style.setProperty("--tilt", (co * -34).toFixed(2) + "deg");
        f.style.setProperty("--dep", Math.min(1, Math.abs(off) * 1.5).toFixed(3));
      });
      if (best === centerIdx) return;
      centerIdx = best;
      frames.forEach((f, i) => f.classList.toggle("is-center", i === best));
      const tc = document.getElementById("reelTc");
      if (tc)
        tc.textContent =
          "FRAME " + String(best + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      fillReader(best);
    }

    function jumpToFrame(i) {
      const f = frames[i];
      if (!f) return;
      if (!reelST) {
        screenEl.scrollTo({
          left: f.offsetLeft - (screenEl.clientWidth - f.offsetWidth) / 2,
          behavior: REDUCED ? "auto" : "smooth",
        });
        return;
      }
      const targetX = -(f.offsetLeft + f.offsetWidth / 2 - screenEl.clientWidth / 2);
      const p = gsap.utils.clamp(0, 1, -targetX / getDist());
      const y = reelST.start + (reelST.end - reelST.start) * p;
      window.scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" });
    }

    const ctx = gsap.context(() => {
      frames.forEach((f) => f.addEventListener("click", () => jumpToFrame(frames.indexOf(f))));

      if (REDUCED) {
        screenEl.classList.add("is-native");
        screenEl.addEventListener("scroll", spotlight, { passive: true });
        spotlight();
        return;
      }

      const reelTween = gsap.to(track, {
        x: () => -getDist(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: () => "+=" + Math.round(getDist() * 1.05 + 260),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            reelActive = self.isActive;
            if (reelActive) spotlight();
          },
          onRefresh: spotlight,
        },
      });
      reelST = reelTween.scrollTrigger;

      function reelOnScreen() {
        const r = wrap.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight;
      }
      const tick = () => {
        if (reelActive || reelOnScreen()) spotlight();
      };
      gsap.ticker.add(tick);

      /* cinematic entrance — replays every time */
      gsap.fromTo(
        frames,
        { y: 64, opacity: 0, rotateY: 16 },
        {
          y: 0,
          opacity: 1,
          rotateY: 0,
          stagger: 0.045,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: wrap, start: "top 72%", toggleActions: REPLAY },
        },
      );

      gsap.fromTo(
        ".sec-head",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          scrollTrigger: { trigger: ".sec-head", start: "top 86%", toggleActions: REPLAY },
        },
      );

      const onResize = () => requestAnimationFrame(spotlight);
      window.addEventListener("resize", onResize);
      spotlight();
    }, secRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const related = (() => {
    const t = TECH.find((x) => x.name === reader.name);
    return t ? t.rel : [];
  })();

  return (
    <section className="sec" id="technology" ref={secRef}>
      <header className="sec-head">
        <span className="sh-num">03</span>
        <span className="sh-name">Technology — The Stack</span>
        <span className="sh-line"></span>
      </header>
      <div className="reel-wrap">
        <div className="reel-pin">
          <div className="reel-head">
            <span className="mono oc-label">STACK INDEX — 16 TECHNOLOGIES</span>
            <span className="mono reel-tc" id="reelTc">
              FRAME 01 / 16
            </span>
          </div>
          <div className="reel-screen" id="reelScreen" ref={screenRef}>
            <div className="reel-bgfx" aria-hidden="true">
              <i className="rb-grid"></i>
              <i className="rb-beam rb-b1"></i>
              <i className="rb-beam rb-b2"></i>
              <i className="rb-scan"></i>
              <span className="rb-dot" style={{ "--x": "8%", "--t": "11s", "--d": "0s" }}></span>
              <span className="rb-dot" style={{ "--x": "21%", "--t": "14.5s", "--d": "2.6s" }}></span>
              <span className="rb-dot" style={{ "--x": "33%", "--t": "9.5s", "--d": "5.2s" }}></span>
              <span className="rb-dot" style={{ "--x": "45%", "--t": "13s", "--d": "1.4s" }}></span>
              <span className="rb-dot" style={{ "--x": "57%", "--t": "10.5s", "--d": "6.8s" }}></span>
              <span className="rb-dot" style={{ "--x": "69%", "--t": "15.5s", "--d": "3.9s" }}></span>
              <span className="rb-dot" style={{ "--x": "81%", "--t": "12s", "--d": "8.2s" }}></span>
              <span className="rb-dot" style={{ "--x": "93%", "--t": "16.5s", "--d": "10.4s" }}></span>
            </div>
            <div className="reel-track" id="reelTrack" ref={trackRef} role="list" aria-label="Technologies">
              {TECH.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  className={"frame f-t" + t.tier + (t.serif ? " f-serif" : "")}
                  role="listitem"
                  data-id={t.id}
                  aria-label={t.name + " — " + t.cat}
                >
                  <span className="fr-card">
                    <span className="fr-no mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="fr-icon">
                      <img src={t.icon} alt="" loading="lazy" />
                    </span>
                    <span className="fr-name">{t.name}</span>
                    <span className="fr-cat mono">{t.cat}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="reel-fog" aria-hidden="true"></div>
          </div>
          <aside className="reel-reader" aria-live="polite">
            <div>
              <p className="wr-cat">{reader.cat}</p>
              <h3 className="wr-name">{reader.name}</h3>
            </div>
            <p className="wr-desc">
              {reader.desc ||
                "Scroll to turn the reel — every frame is a technology in the stack. Tap any frame to pull it into focus."}
            </p>
            <div className="wr-rel">
              {related.map((r) => {
                const rt = TECH.find((x) => x.id === r);
                return rt ? (
                  <span key={r} data-rel={r}>
                    {rt.name}
                  </span>
                ) : null;
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
