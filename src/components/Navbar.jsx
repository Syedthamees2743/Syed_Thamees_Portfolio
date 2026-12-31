import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../data.js";
import { scrollToEl } from "../lib/scroll.js";

gsap.registerPlugin(ScrollTrigger);

const SUN_PATH =
  "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z";
const MOON_PATH = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";

/* Signature palettes — RDR2 is the new default. */
const PALETTES = [
  { id: "rdr2", label: "RDR2", dot: "#b33a24" },
  { id: "ember", label: "EMBER", dot: "#ff6a3c" },
  { id: "sapphire", label: "SAPPHIRE", dot: "#5b8cff" },
  { id: "amethyst", label: "AMETHYST", dot: "#b78ce8" },
  { id: "emerald", label: "EMERALD", dot: "#3fd69b" },
];

const SECTIONS = [
  ["about", "01", "ABOUT"],
  ["experience", "02", "EXPERIENCE"],
  ["technology", "03", "TECHNOLOGY"],
  ["work", "04", "WORK"],
  ["certs", "05", "CERTIFICATIONS"],
  ["contact", "06", "CONTACT"],
  ["arcade", "07", "ARCADE"],
];

export default function Navbar() {
  const navRef = useRef(null);
  const menuRef = useRef(null);
  const themeBtnRef = useRef(null);
  const paletteBtnRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "dark";
    } catch {
      return "dark";
    }
  });
  const [palette, setPalette] = useState(() => {
    try {
      const p = localStorage.getItem("palette");
      if (p === "ember") {
        localStorage.setItem("palette", "rdr2");
        return "rdr2";
      }
      return PALETTES.some((x) => x.id === p) ? p : "rdr2";
    } catch {
      return "rdr2";
    }
  });
  const [open, setOpen] = useState(false);
  const menuTl = useRef(null);

  useEffect(() => {
    /* apply stored theme + palette once on mount (index.html already
       set them pre-paint; this keeps state and DOM in sync) */
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-palette", palette);
  }, []); // eslint-disable-line

  /* ---------- buttery theme switch ----------
     1. View Transitions API → circular gold reveal expanding
        from the toggle button (Chrome/Edge/Safari 18+).
     2. Fallback → html.theming class cross-fades every surface
        (colors, borders, shadows) over 0.55s.                     */
  const applyTheme = (next) => {
    const doc = document.documentElement;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const commit = () => {
      doc.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };

    if (REDUCED || !document.startViewTransition) {
      doc.classList.add("theming");
      commit();
      window.setTimeout(() => doc.classList.remove("theming"), 650);
      return;
    }

    // circle origin = center of the theme button
    const btn = themeBtnRef.current;
    let x = window.innerWidth - 60;
    let y = 40;
    if (btn && btn.getBoundingClientRect) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const vt = document.startViewTransition(commit);
    vt.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 620,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }).catch(() => {});
  };

  /* ---------- buttery palette switch ----------
     Same transition machinery as the theme toggle: a circular
     reveal when View Transitions are available, otherwise the
     html.theming cross-fade repaints every surface smoothly. */
  const applyPalette = (next) => {
    const doc = document.documentElement;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const commit = () => {
      doc.setAttribute("data-palette", next);
      try {
        localStorage.setItem("palette", next);
      } catch {}
    };

    if (REDUCED || !document.startViewTransition) {
      doc.classList.add("theming");
      commit();
      window.setTimeout(() => doc.classList.remove("theming"), 650);
      return;
    }

    const btn = paletteBtnRef.current;
    let x = window.innerWidth - 120;
    let y = 40;
    if (btn && btn.getBoundingClientRect) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const vt = document.startViewTransition(commit);
    vt.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  };

  const cyclePalette = () => {
    const i = PALETTES.findIndex((p) => p.id === palette);
    const next = PALETTES[(i + 1) % PALETTES.length].id;
    applyPalette(next);
    setPalette(next);
  };

  /* smooth anchor scroll — routed through Lenis when active */
  const goTo = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (REDUCED) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }
    scrollToEl(el);
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      /* scrolled state */
      const onScroll = () => {
        const holder = navRef.current;
        if (!holder) return;
        if (window.scrollY > 35) holder.classList.add("scrolled");
        else holder.classList.remove("scrolled");
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      /* progress rails */
      const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!REDUCED) {
        gsap.to(".rail-fill", {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: 0.3,
            onUpdate: (s) => {
              const n = document.querySelector(".rail-num");
              if (n) n.textContent = Math.round(s.progress * 100) + "%";
            },
          },
        });
        gsap.to(".mbar i", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
        });
      }

      /* menu timeline */
      const menu = menuRef.current;
      if (menu && !REDUCED) {
        menuTl.current = gsap
          .timeline({
            paused: true,
            onReverseComplete: () => {
              menu.classList.remove("open");
              menu.setAttribute("aria-hidden", "true");
            },
          })
          .fromTo(
            menu,
            { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: "power4.inOut" },
          )
          .from(".menu-item .mi-word > span", { yPercent: 120, duration: 0.75, stagger: 0.05 }, "-=0.35")
          .from(".menu-item .mi-num", { opacity: 0, x: -14, duration: 0.45, stagger: 0.05 }, "<0.04")
          .from(".menu-item .mi-tag", { opacity: 0, duration: 0.35, stagger: 0.04 }, "<0.18")
          .from(".menu-sidebar-info .ms-block", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.45");
      }

      /* section indicator + active menu item */
      const siNum = document.querySelector(".si-num");
      const siName = document.querySelector(".si-name");
      function setIndicator(num, name) {
        if (!siName || siName.textContent === name) return;
        siNum.textContent = num;
        siName.textContent = name;
        gsap.fromTo(
          [siNum, siName],
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.05 },
        );
      }
      [["hero", "00", "SYED"], ...SECTIONS].forEach(([id, num, name]) => {
        ScrollTrigger.create({
          trigger: "#" + id,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => {
            if (!s.isActive) return;
            if (id !== "hero") setIndicator(num, name);
            document.querySelectorAll(".menu-item").forEach((mi) => {
              const target = mi.getAttribute("href").replace("#", "");
              mi.classList.toggle("is-active", target === id);
            });
          },
        });
      });

      const header = document.querySelector(".header");
      ScrollTrigger.create({
        trigger: "#finale",
        start: "top 60%",
        onEnter: () => header && header.classList.add("is-hidden"),
        onLeaveBack: () => header && header.classList.remove("is-hidden"),
      });

      return () => window.removeEventListener("scroll", onScroll);
    });
    return () => ctx.revert();
  }, []);

  /* menu open/close */
  useEffect(() => {
    const menu = menuRef.current;
    const btn = document.getElementById("menuBtn");
    if (!menu || !btn) return;
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (REDUCED) {
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", String(!open));
      return;
    }
    if (menuTl.current) {
      if (open) {
        menu.classList.add("open");
        menu.setAttribute("aria-hidden", "false");
        menuTl.current.timeScale(1).play();
      } else {
        menuTl.current.timeScale(1.4).reverse();
      }
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const menuGo = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => goTo(href), REDUCED ? 0 : 480);
  };

  return (
    <>
      {/* progress rails */}
      <div className="rail" aria-hidden="true">
        <div className="rail-fill"></div>
        <span className="rail-num">0%</span>
      </div>
      <div className="mbar" aria-hidden="true">
        <i></i>
      </div>

      <div className="nav-holder" id="navHolder" ref={navRef}>
        <header className="header" id="header">
          <a
            className="logo"
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              goTo("#hero");
            }}
            aria-label="Syed Thameesudeen — home"
          >
            S<b>/T</b>
          </a>
          <div className="nav-controls">
            <div className="sec-ind" aria-hidden="true">
              <span className="si-num">01</span>
              <span className="si-name">ABOUT</span>
            </div>

            <button
              className="palette-btn"
              type="button"
              ref={paletteBtnRef}
              aria-label={"Switch color palette — current: " + (PALETTES.find((p) => p.id === palette) || PALETTES[0]).label}
              onClick={cyclePalette}
            >
              <span className="pb-dots" aria-hidden="true">
                {PALETTES.map((p) => (
                  <i
                    key={p.id}
                    className={p.id === palette ? "is-on" : ""}
                    style={{ "--dot": p.dot }}
                  ></i>
                ))}
              </span>
              <span className="pb-label">
                {(PALETTES.find((p) => p.id === palette) || PALETTES[0]).label}
              </span>
            </button>

            <button
              className="theme-btn"
              type="button"
              ref={themeBtnRef}
              aria-label="Toggle Theme"
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark";
                applyTheme(next); // commits DOM + storage inside the transition
                setTheme(next); // updates the icon only
              }}
            >
              <svg viewBox="0 0 24 24">
                <path d={theme === "dark" ? SUN_PATH : MOON_PATH} />
              </svg>
              <span>{theme === "dark" ? "LIGHT" : "DARK"}</span>
            </button>

            <button
              className="menu-btn"
              id="menuBtn"
              type="button"
              aria-expanded="false"
              aria-controls="menu"
              aria-label="Open menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="mb-lines" aria-hidden="true">
                <i></i>
                <i></i>
              </span>
              <span className="mb-label">MENU</span>
            </button>
          </div>
        </header>
      </div>

      <div className="menu" id="menu" ref={menuRef} aria-hidden="true">
        <div className="menu-content-grid">
          <nav className="menu-list" aria-label="Primary Navigation">
            {SECTIONS.map(([id, num, name], i) => (
              <a
                key={id}
                className="menu-item"
                data-sec={id}
                href={"#" + id}
                onClick={(e) => menuGo(e, "#" + id)}
              >
                <span className="mi-num">{num}</span>
                <span className="mi-word mask">
                  <span>{name}</span>
                </span>
                <span className="mi-tag">
                  {["OVERVIEW", "TRAJECTORY", "THE STACK", "CASE STUDY", "ARCHIVE", "SIGNAL", "PLAY"][i]}
                </span>
              </a>
            ))}
          </nav>
          <div className="menu-sidebar-info">
            <div className="ms-block">
              <span className="mono">DIRECT SIGNAL</span>
              <a href={"mailto:" + PROFILE.email}>{PROFILE.email}</a>
              <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
            </div>
            <div className="ms-block">
              <span className="mono">LOCATION & ZONE</span>
              <span>Kochi, Kerala, India</span>
              <span style={{ color: "var(--ink-2)", fontSize: "12.5px" }}>{PROFILE.timezone}</span>
            </div>
            <div className="ms-block">
              <span className="mono">NETWORK</span>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener">
                LinkedIn Profile ↗
              </a>
              <a href={PROFILE.github} target="_blank" rel="noopener">
                GitHub Profile ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
