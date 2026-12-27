import React, { useEffect, useState } from "react";

// One set of links, shown two ways by the stylesheet: a bar across the top on wide screens,
// and a floating dock under the thumb on phones. The link for the section on screen is marked.

const LINKS = [
  { id: "agents", label: "Agents" },
  { id: "work", label: "Work" },
  { id: "journey", label: "Journey" },
  { id: "built", label: "Built" },
  { id: "contact", label: "Contact" },
];

// Sections without their own link light up the nearest link before them.
const OWNER: Record<string, string> = { how: "work", learning: "built", life: "built" };

export default function SiteNav() {
  const [current, setCurrent] = useState("agents");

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
    <nav className="v4-nav" aria-label="Sections">
      <a className="v4-nav-name v4-display" href="#agents" onClick={(event) => go(event, "agents")}>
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
      </span>
    </nav>
  );
}
