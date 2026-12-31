import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { goTo } from "./go";
import Mascot from "./Mascot";

// One set of links, shown two ways by the stylesheet: a tall bar across the top on wide screens
// that tightens into a floating pill once the page scrolls, and a dock under the thumb on phones. The link for the section on screen is marked.

const LINKS = [
  { id: "top", label: "Home" },
  { id: "agents", label: "Agents" },
  { id: "built", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

// Sections without their own link light up the nearest link before them.
const OWNER: Record<string, string> = { cast: "agents", more: "about" };

// A hello for anyone who opens the console, since that is what I would do.
console.info("%cHello, fellow builder.%c\nYou opened the console, which is what I would have done. Say hi from the Contact section.", "font: 600 16px system-ui; color: #0a0a0a; background: #c8f53b; padding: 4px 10px; border-radius: 6px", "font: 14px system-ui");

// On any other page (`away`), the same links lead back to the home page and its sections.
// `act` is that page's one action. On a phone it takes the place of the section links in the dock,
// so the thing the page is for sits under the thumb. It returns whether it worked.
type Act = { label: string; done: string; run: () => Promise<boolean> };

export default function SiteNav({ theme, onFlip, away = false, act }: { theme: "light" | "dark"; onFlip: (from: HTMLElement) => void; away?: boolean; act?: Act }) {
  const [acted, setActed] = useState(false);
  const [current, setCurrent] = useState(away ? "wrapped" : "top");
  const address = (id: string) => (away ? (id === "top" ? "/" : `/#${id}`) : `#${id}`);
  const travel = (id: string) => (away ? undefined : (event: React.MouseEvent) => goTo(event, id));
  const [scrolled, setScrolled] = useState(false); // past the top: the bar tightens into a floating pill

  // The bar wears the colours of whatever section it is over, so it never sits light on dark.
  // A block that is the same colour in both themes says which with data-under.
  const [flipped, setFlipped] = useState(false);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const read = () => {
      setScrolled(window.scrollY > 40);
      const box = bar.current?.getBoundingClientRect();
      if (!box) return;
      const line = box.top + box.height / 2;
      let over = false;
      document.querySelectorAll<HTMLElement>(".v4-dark:not(.v4-nav), [data-under]").forEach((block) => {
        const place = block.getBoundingClientRect();
        if (place.top > line || place.bottom < line) return;
        over = block.dataset.under ? block.dataset.under !== theme : true;
      });
      setFlipped(over);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [theme]);

  useEffect(() => {
    if (away) return;
    const ids = [...LINKS.map((link) => link.id), ...Object.keys(OWNER)];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(OWNER[entry.target.id] ?? entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [away]);

  // The mark behind the current link is one shape that slides from link to link. On a wide screen
  // the small cartoon of me is standing at that link when it happens (see ReadingLine).
  type Spot = { left: number; top: number; width: number; height: number };
  const links = useRef<HTMLSpanElement>(null);
  const [pill, setPill] = useState<Spot | null>(null);
  const [sliding, setSliding] = useState(false);
  const now = useRef(current);
  const spot = useCallback((id: string): Spot | null => {
    const link = links.current?.querySelector<HTMLElement>(`a[data-id="${id}"]`);
    return link && link.offsetWidth ? { left: link.offsetLeft, top: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight } : null;
  }, []);

  useEffect(() => {
    now.current = current;
    setSliding(true);
    setPill(spot(current));
    const done = window.setTimeout(() => setSliding(false), 520);
    return () => window.clearTimeout(done);
  }, [current, spot]);

  // The links change size when the bar tightens and when the font arrives: keep the mark on its link.
  useEffect(() => {
    const holder = links.current;
    if (!holder) return;
    const watch = new ResizeObserver(() => setPill(spot(now.current)));
    watch.observe(holder);
    holder.querySelectorAll("a").forEach((link) => watch.observe(link));
    return () => watch.disconnect();
  }, [spot]);

  // On a phone the bar keeps only what is used most. Everything else is in a menu that opens from
  // its button as a growing circle, with the small cartoon of me waiting inside.
  type Box = { x: number; y: number; w: number; h: number };
  const [menu, setMenu] = useState(false);
  const [from, setFrom] = useState<Box>({ x: 0, y: 0, w: 44, h: 44 });
  const [host, setHost] = useState<Element | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => setHost(document.querySelector(".v4") ?? document.body), []);
  const openMenu = () => {
    const box = opener.current?.getBoundingClientRect();
    if (box) setFrom({ x: box.left, y: box.top, w: box.width, h: box.height });
    setMenu(true);
  };
  const shutMenu = useCallback((refocus = true) => {
    setMenu(false);
    if (refocus) opener.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!menu) return;
    const page = document.documentElement;
    const before = page.style.overflow;
    page.style.overflow = "hidden";
    closer.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") shutMenu();
      if (event.key !== "Tab") return;
      // Keep the keyboard inside the menu while it is open.
      const stops = sheet.current?.querySelectorAll<HTMLElement>("a, button");
      if (!stops?.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const wrap = event.shiftKey ? document.activeElement === first && last : document.activeElement === last && first;
      if (!wrap) return;
      event.preventDefault();
      wrap.focus();
    };
    const wide = () => window.innerWidth >= 768 && shutMenu(false);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", wide);
    return () => {
      page.style.overflow = before;
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", wide);
    };
  }, [menu, shutMenu]);
  const pick = (id: string) => (event: React.MouseEvent) => {
    shutMenu(false);
    if (!away) goTo(event, id);
  };

  return (
    <>
    <nav ref={bar} className={flipped ? "v4-nav v4-dark" : "v4-nav"} data-scrolled={scrolled} data-away={away || undefined} aria-label={away ? "Animesh Jhawar's site" : "Sections"}>
      <a className="v4-nav-name v4-display" href={address("top")} onClick={travel("top")}>
        Animesh Jhawar
      </a>
      <span className="v4-nav-links" ref={links}>
        <button ref={opener} type="button" className="nav-menu" aria-label="Menu" aria-haspopup="dialog" aria-expanded={menu} onClick={openMenu}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M4 7.5h16M4 12h16M4 16.5h10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="nav-menu-word">Menu</span>
        </button>
        {pill && <span className="nav-pill" data-push={sliding ? "" : undefined} style={{ translate: `${pill.left}px ${pill.top}px`, width: pill.width, height: pill.height }} aria-hidden="true" />}
        {LINKS.map((link) => (
          <a
            key={link.id}
            data-id={link.id}
            href={address(link.id)}
            aria-current={current === link.id ? "true" : undefined}
            onClick={travel(link.id)}
          >
            {link.label}
          </a>
        ))}
        {away && (
          // On the Agent Wrapped page this is where you are, so it carries the mark.
          <a data-id="wrapped" href="/agent-wrapped/" aria-current="true">
            Agent Wrapped
          </a>
        )}
        {!away && (
          // Opens over the page, without leaving it: the home page catches the click.
          <a className="nav-wrapped" href="/agent-wrapped/">
            <span className="nav-wrapped-long">Agent </span>Wrapped<small>new</small>
          </a>
        )}
        {act && (
          <button
            type="button"
            className="v4-nav-act"
            onClick={async () => {
              if (!(await act.run())) return;
              setActed(true);
              window.setTimeout(() => setActed(false), 2200);
            }}
          >
            {acted ? act.done : act.label}
          </button>
        )}
        <button type="button" className="nav-key" aria-label="Open the quick menu" title="Quick menu" onClick={() => window.dispatchEvent(new Event("quick-menu"))}>
          <kbd aria-hidden="true">/</kbd>
        </button>
        <button type="button" className="theme-flip" role="switch" aria-checked={theme === "dark"} aria-label="Dark theme" onClick={(event) => onFlip(event.currentTarget)}>
          <span className="theme-knob" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <mask id="theme-bite">
                <rect width="24" height="24" fill="#fff" />
                <circle className="theme-bite" cx="25" cy="3" r="7" fill="#000" />
              </mask>
              <circle className="theme-orb" cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-bite)" />
              <path className="theme-rays" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
            </svg>
          </span>
        </button>
      </span>
    </nav>
    {host &&
      createPortal(
        <div
          ref={sheet}
          className="menu"
          data-open={menu || undefined}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          // @ts-expect-error inert is a real attribute that this React version does not type
          inert={menu ? undefined : ""}
          style={{ "--mx": `${from.x + from.w / 2}px`, "--my": `${from.y + from.h / 2}px`, "--bx": `${from.x}px`, "--by": `${from.y}px`, "--bh": `${from.h}px` } as React.CSSProperties}
        >
          <div className="menu-links">
            {LINKS.map((link, index) => (
              <a key={link.id} className="v4-display" href={address(link.id)} aria-current={current === link.id ? "true" : undefined} style={{ "--i": index } as React.CSSProperties} onClick={pick(link.id)}>
                {link.label}
              </a>
            ))}
            <a className="v4-display menu-wrapped" href="/agent-wrapped/" aria-current={away ? "true" : undefined} style={{ "--i": LINKS.length } as React.CSSProperties} onClick={() => shutMenu(false)}>
              Agent Wrapped{!away && <small>new</small>}
            </a>
            {
              // On a phone the theme switch lives in the menu, on every page, so the dock stays short.
              <button
                type="button"
                className="menu-theme"
                onClick={() => {
                  shutMenu();
                  if (opener.current) onFlip(opener.current);
                }}
              >
                {theme === "dark" ? "Switch to light" : "Switch to dark"}
              </button>
            }
          </div>
          <span className="menu-toon">
            <Mascot />
          </span>
          <button ref={closer} type="button" className="menu-close" onClick={() => shutMenu()}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Close
          </button>
        </div>,
        host,
      )}
    </>
  );
}
