import React, { useEffect, useState } from "react";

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

export default function SiteNav({ theme, onFlip }: { theme: "light" | "dark"; onFlip: (from: HTMLElement) => void }) {
  const [current, setCurrent] = useState("top");
  const [scrolled, setScrolled] = useState(false); // past the top: the bar tightens into a floating pill

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 40);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  useEffect(() => {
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
  }, []);

  const go = (event: React.MouseEvent, id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <nav className="v4-nav" data-scrolled={scrolled} aria-label="Sections">
      <a className="v4-nav-name v4-display" href="#top" onClick={(event) => go(event, "top")}>
        Animesh Jhawar
      </a>
      <span className="v4-nav-links">
        {LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            aria-current={current === link.id ? "true" : undefined}
            onClick={(event) => go(event, link.id)}
          >
            {link.label}
          </a>
        ))}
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
