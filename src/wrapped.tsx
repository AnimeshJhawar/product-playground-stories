import React, { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import SiteNav from "@/components/home/SiteNav";
import Play from "@/components/home/Play";
import { SiteFoot, ReadingLine } from "@/components/home/sections";
import { useTheme } from "@/components/home/theme";
import "@/components/home/home.css";
import "@/components/home/phone.css";
import "@/components/home/themes.css";

// The Agent Wrapped page is plain HTML. This gives it the site's own header, theme switch and
// sign-off, the same components the home page draws, so the two can never drift apart.

// The dock's button presses the page's own copy button, so there is one way of copying, not two.
async function copyLine() {
  const button = document.getElementById("copy");
  if (!button) return false;
  button.click();
  await new Promise((resolve) => window.setTimeout(resolve, 250));
  return button.textContent?.trim() === "Copied";
}

function Nav() {
  const [theme, flip] = useTheme();
  // The page body carries the theme, and must change in the same instant as the switch.
  useLayoutEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
  return (
    <>
      <ReadingLine mascot />
      <SiteNav theme={theme} onFlip={flip} away act={{ label: "Copy the line", done: "Copied", run: copyLine }} />
      <Play away />
    </>
  );
}

// The opening screen stays long enough to be seen, then lifts once the page has loaded.
const opening = document.getElementById("aw-load");
if (opening) {
  const started = performance.now();
  const lift = () => window.setTimeout(() => (opening.dataset.done = ""), Math.max(0, 900 - (performance.now() - started)));
  if (document.readyState === "complete") lift();
  else window.addEventListener("load", lift, { once: true });
}

// Opened inside the home page's sheet (?embed), the page drops its own header and sign-off, since
// the home page is still there behind it, and its links leave the sheet for the whole window.
const embedded = new URLSearchParams(window.location.search).has("embed");
const nav = document.getElementById("site-nav");
const foot = document.getElementById("site-foot");
if (embedded) {
  document.documentElement.dataset.embed = "";
  foot?.remove();
  document.addEventListener("click", (event) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
    if (link && !link.hasAttribute("download") && !link.getAttribute("href")?.startsWith("#")) link.target = "_top";
  });
} else {
  if (nav) createRoot(nav).render(<Nav />);
  if (foot) createRoot(foot).render(<SiteFoot away />);
}
