import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// The light or dark choice, shared by every page that shows the site header. It is remembered
// between visits, and a change comes down like a curtain where the browser can do that.

export type Theme = "light" | "dark";

const saved = (): Theme => {
  const choice = window.localStorage.getItem("theme");
  if (choice === "light" || choice === "dark") return choice;
  return "dark"; // the site opens dark until someone picks light
};

// The curtain that is coming down right now, if any, and how to clear it away early.
let falling: { skip: () => void; clear: () => void } | null = null;

export function useTheme(): [Theme, (from: HTMLElement) => void] {
  const [theme, setTheme] = useState<Theme>(saved);
  useEffect(() => {
    document.documentElement.dataset.theme = theme; // colours the page behind the scroll bounce
  }, [theme]);
  const flip = (from: HTMLElement) => {
    const next = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("theme", next);
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.startViewTransition) return setTheme(next);
    // A click while the curtain is still falling is not ignored: that curtain is dropped where it
    // is and a new one starts for the new choice.
    if (falling) {
      falling.skip();
      falling.clear();
    }
    // The new colours come down over the old like a curtain, in one pass with nothing in between:
    // the browser holds a picture of the old page and uncovers the new one from the top. The hem
    // of the curtain is a lime bar with the small cartoon of me hanging from it under the switch.
    const hem = document.createElement("div");
    hem.className = "curtain-hem";
    const figure = document.querySelector(".runner .mascot")?.cloneNode(true);
    if (figure) {
      const box = from.getBoundingClientRect();
      const holder = document.createElement("span");
      holder.className = "curtain-toon";
      holder.style.left = `${box.left + box.width / 2}px`;
      holder.append(figure);
      hem.append(holder);
    }
    root.dataset.flip = "";
    const change = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      root.dataset.theme = next;
      document.body.append(hem);
    });
    const fall = { duration: 760, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "both" as const };
    change.ready
      .then(() => {
        root.animate({ clipPath: ["inset(0 0 100% 0)", "inset(0 0 0 0)"] }, { ...fall, pseudoElement: "::view-transition-new(root)" });
        root.animate({ transform: ["translateY(0)", "translateY(calc(100vh + 120px))"] }, { ...fall, pseudoElement: "::view-transition-new(curtain-hem)" });
      })
      .catch(() => undefined);
    const mine = {
      skip: () => change.skipTransition(),
      clear: () => {
        hem.remove();
        if (falling === mine) {
          falling = null;
          delete root.dataset.flip;
        }
      },
    };
    falling = mine;
    change.finished.finally(mine.clear);
  };
  return [theme, flip];
}
