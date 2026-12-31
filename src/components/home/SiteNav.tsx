import React, { useCallback, useEffect, useRef, useState } from "react";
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
  const [current, setCurrent] = useState(away ? "" : "top");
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

  // The mark behind the current link is one shape that moves. When the section changes, the small
  // cartoon of me drops onto the bar behind it and pushes it across to the new link.
  type Spot = { left: number; top: number; width: number; height: number };
  const links = useRef<HTMLSpanElement>(null);
  const [pill, setPill] = useState<Spot | null>(null);
  const [push, setPush] = useState<{ left: number; back: boolean; stage: "in" | "go" | "out" } | null>(null);
  const was = useRef(current);
  const now = useRef(current);
  const spot = useCallback((id: string): Spot | null => {
    const link = links.current?.querySelector<HTMLElement>(`a[data-id="${id}"]`);
    return link && link.offsetWidth ? { left: link.offsetLeft, top: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight } : null;
  }, []);

  useEffect(() => {
    const from = spot(was.current);
    const to = spot(current);
    was.current = current;
    now.current = current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || !to || calm || from.left === to.left) return setPill(to);
    const back = to.left < from.left;
    const behind = (place: Spot) => (back ? place.left + place.width : place.left);
    const say = (busy: boolean) => window.dispatchEvent(new CustomEvent("toon-busy", { detail: busy }));
    setPush({ left: behind(from), back, stage: "in" });
    say(true);
    const timers = [
      window.setTimeout(() => {
        setPill(to);
        setPush({ left: behind(to), back, stage: "go" });
      }, 260),
      window.setTimeout(() => setPush({ left: behind(to), back, stage: "out" }), 260 + 640),
      window.setTimeout(() => {
        setPush(null);
        say(false);
      }, 260 + 640 + 300),
    ];
    return () => {
      timers.forEach(window.clearTimeout);
      setPush(null);
      setPill(spot(now.current));
      say(false);
    };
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

  return (
    <nav ref={bar} className={flipped ? "v4-nav v4-dark" : "v4-nav"} data-scrolled={scrolled} data-away={away || undefined} aria-label={away ? "Animesh Jhawar's site" : "Sections"}>
      <a className="v4-nav-name v4-display" href={address("top")} onClick={travel("top")}>
        Animesh Jhawar
      </a>
      <span className="v4-nav-links" ref={links}>
        {pill && <span className="nav-pill" data-push={push ? "" : undefined} style={pill} aria-hidden="true" />}
        {push && (
          <span className="nav-toon" data-stage={push.stage} data-run={push.stage === "go"} data-back={push.back} style={{ left: push.left }} aria-hidden="true">
            <Mascot />
          </span>
        )}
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
  );
}
