import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Agent Wrapped opens over the home page instead of replacing it: any link to it on this page
// slides a sheet up, a small calendar fills in while the page loads inside, and closing it puts
// you back exactly where you were. The address gains #agent-wrapped, so Back closes it too.

const PAGE = "/agent-wrapped/";
const HASH = "#agent-wrapped";

export default function WrappedSheet() {
  const calm = useReducedMotion();
  const [open, setOpen] = useState(() => window.location.hash === HASH);
  const [ready, setReady] = useState(false);
  const shut = useRef<HTMLButtonElement>(null);
  const since = useRef(0);
  const back = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const close = () => {
    if (window.history.state?.sheet) window.history.back();
    else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setOpen(false);
    }
  };

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(`a[href="${PAGE}"]`);
      if (!link || link.closest(".sheet")) return;
      event.preventDefault();
      opener.current = link;
      window.history.pushState({ sheet: true }, "", HASH);
      setOpen(true);
    };
    const moved = () => setOpen(window.location.hash === HASH);
    document.addEventListener("click", click);
    window.addEventListener("popstate", moved);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", moved);
    };
  }, []);

  // While it is open the page behind stays put, and Esc closes it.
  useEffect(() => {
    if (!open) return;
    setReady(false);
    since.current = Date.now();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    shut.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", key);
    const layer = back.current;
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", key);
      if (layer) layer.style.pointerEvents = "none"; // it is on its way out: the page behind is usable at once
      opener.current?.focus({ preventScroll: true });
    };
  }, [open]);

  // The loader stays long enough to be seen, so a fast load does not flicker.
  const loaded = () => window.setTimeout(() => setReady(true), Math.max(0, 650 - (Date.now() - since.current)));

  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={back} className="sheet-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Agent Wrapped"
            initial={calm ? { opacity: 0 } : { y: "100%" }}
            animate={calm ? { opacity: 1 } : { y: 0 }}
            exit={calm ? { opacity: 0 } : { y: "100%", transition: { duration: 0.3, ease: [0.6, 0, 0.8, 0.4] } }}
            transition={{ type: "spring", stiffness: 240, damping: 30 }}
          >
            <div className="sheet-bar">
              <strong className="v4-display">Agent Wrapped</strong>
              <a className="v4-link" href={PAGE}>
                Open as a page
              </a>
              <button ref={shut} type="button" className="sheet-close" aria-label="Close" onClick={close}>
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="sheet-body" data-ready={ready || undefined}>
              <div className="sheet-load" aria-hidden={ready}>
                <div className="sheet-grid">
                  {Array.from({ length: 7 * 20 }, (_, index) => (
                    <i key={index} style={{ "--i": Math.floor(index / 7) + (index % 7) * 0.35 } as React.CSSProperties} />
                  ))}
                </div>
                <p className="v4-display">Wrapping the year</p>
              </div>
              <iframe title="Agent Wrapped" src={`${PAGE}?embed=1`} allow="clipboard-write; web-share" onLoad={loaded} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
