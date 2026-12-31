import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// The light or dark choice, shared by every page that shows the site header. It is remembered
// between visits, and a change comes down like a curtain.

export type Theme = "light" | "dark";

const saved = (): Theme => {
  const choice = window.localStorage.getItem("theme");
  if (choice === "light" || choice === "dark") return choice;
  return "dark"; // the site opens dark until someone picks light
};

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
    if (calm || !document.body.animate) return setTheme(next);
    if (document.querySelector(".curtain")) return;
    // A curtain in the new colour comes down over the page, pulled by the small cartoon of me
    // hanging from its hem under the switch. The colours change behind it, then it clears.
    const curtain = document.createElement("div");
    curtain.className = "curtain";
    curtain.dataset.to = next;
    const figure = document.querySelector(".runner .mascot")?.cloneNode(true);
    if (figure) {
      const box = from.getBoundingClientRect();
      const holder = document.createElement("span");
      holder.className = "curtain-toon";
      holder.style.left = `${box.left + box.width / 2}px`;
      holder.append(figure);
      curtain.append(holder);
    }
    document.body.append(curtain);
    curtain
      .animate({ transform: ["translateY(-100%)", "translateY(0)"] }, { duration: 680, easing: "cubic-bezier(0.5, 0, 0.75, 0.5)", fill: "forwards" })
      .finished.then(() => {
        flushSync(() => setTheme(next));
        root.dataset.theme = next;
        return curtain.animate({ opacity: [1, 0] }, { duration: 280, easing: "ease-out", fill: "forwards" }).finished;
      })
      .catch(() => setTheme(next))
      .finally(() => curtain.remove());
  };
  return [theme, flip];
}
