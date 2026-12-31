import React, { useEffect, useMemo, useRef, useState } from "react";
import { burst } from "./burst";
import { goTo } from "./go";

// Small extras. Every press sends a ring out from what was pressed. And two for people who use a keyboard the way I do. Press / (or Cmd K) for a quick
// menu that goes anywhere on the site. Type the word "build" anywhere and the page celebrates.

const PLACES = [
  { id: "top", label: "Home" },
  { id: "agents", label: "Agents" },
  { id: "built", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

type Item = { label: string; kind: string; href?: string; section?: string; run?: () => void };

export default function Play({ away = false }: { away?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [toast, setToast] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef("");
  const before = useRef<HTMLElement | null>(null);
  const timer = useRef(0);

  const say = (text: string) => {
    setToast(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 2800);
  };
  const close = () => {
    setOpen(false);
    before.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const show = () => {
      before.current = document.activeElement as HTMLElement | null;
      setQuery("");
      setAt(0);
      setOpen(true);
    };
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const writing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !writing)) {
        event.preventDefault();
        show();
        return;
      }
      if (writing || event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return;
      typed.current = (typed.current + event.key.toLowerCase()).slice(-5);
      if (typed.current !== "build") return;
      typed.current = "";
      burst();
      say("You typed build. Same here, most days.");
    };
    // Every press sends a ring out from the thing pressed (the stylesheet draws it).
    const ping = (event: PointerEvent) => {
      const hit = (event.target as HTMLElement).closest<HTMLElement>("button, .v4-link, .work-more, .work-at, .v4-nav-links a, .site-links a, .site-social a, .contact-ways a");
      const target = hit?.classList.contains("gnode-hit") ? hit.parentElement : hit;
      if (!target || target.closest(".theme-flip")) return;
      target.removeAttribute("data-ping");
      void target.offsetWidth;
      target.setAttribute("data-ping", "");
      target.addEventListener("animationend", () => target.removeAttribute("data-ping"), { once: true });
    };
    window.addEventListener("keydown", key);
    window.addEventListener("quick-menu", show);
    window.addEventListener("pointerdown", ping);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("quick-menu", show);
      window.removeEventListener("pointerdown", ping);
    };
  }, []);

  const items = useMemo<Item[]>(
    () => [
      ...PLACES.map((place) => ({ label: place.label, kind: "Section", href: away ? (place.id === "top" ? "/" : `/#${place.id}`) : `#${place.id}`, section: away ? undefined : place.id })),
      { label: "Agent Wrapped", kind: "Page", href: "/agent-wrapped/" },
      { label: "Switch theme", kind: "Action", run: () => document.querySelector<HTMLElement>(".theme-flip")?.click() },
      {
        label: "Copy this page's link",
        kind: "Action",
        run: () => {
          navigator.clipboard?.writeText(window.location.href).then(
            () => say("Link copied."),
            () => say("Your browser blocked copying."),
          );
        },
      },
      { label: "Celebrate", kind: "For fun", run: () => burst() },
    ],
    [away],
  );
  const found = items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  const pick = Math.min(at, Math.max(0, found.length - 1));

  const keys = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return close();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (pick + (event.key === "ArrowDown" ? 1 : -1) + found.length) % Math.max(1, found.length);
      setAt(next);
      list.current?.querySelectorAll<HTMLElement>(".play-item")[next]?.scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      list.current?.querySelectorAll<HTMLElement>(".play-item")[pick]?.click();
    }
  };

  return (
    <>
      {open && (
        <div className="play-back" onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <div className="play" role="dialog" aria-modal="true" aria-label="Quick menu" onKeyDown={keys}>
            <input
              autoFocus
              type="text"
              value={query}
              placeholder="Where to?"
              aria-label="Search the quick menu"
              onChange={(event) => {
                setQuery(event.target.value);
                setAt(0);
              }}
            />
            <ul ref={list}>
              {found.map((item, index) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      className="play-item"
                      data-on={index === pick}
                      href={item.href}
                      onMouseEnter={() => setAt(index)}
                      onClick={(event) => {
                        setOpen(false);
                        if (item.section) goTo(event, item.section);
                      }}
                    >
                      {item.label}
                      <small>{item.kind}</small>
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="play-item"
                      data-on={index === pick}
                      onMouseEnter={() => setAt(index)}
                      onClick={() => {
                        close();
                        item.run?.();
                      }}
                    >
                      {item.label}
                      <small>{item.kind}</small>
                    </button>
                  )}
                </li>
              ))}
              {found.length === 0 && <li className="play-none">Nothing by that name. Try "agents".</li>}
            </ul>
            <p className="play-tip">Arrow keys to move, Enter to go, Esc to close. Try typing "build" anywhere on the site.</p>
          </div>
        </div>
      )}
      <p className="play-toast" role="status" data-on={!!toast}>
        {toast}
      </p>
    </>
  );
}
