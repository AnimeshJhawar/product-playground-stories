import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import AgentFlow from "@/components/home/AgentFlow";
import Floaters, { Ticker } from "@/components/home/Floaters";
import Hero from "@/components/home/Hero";
import SiteNav from "@/components/home/SiteNav";
import { arriveAt, springEnds } from "@/components/home/go";
import { About, Builds, Contact, More, ReadingLine } from "@/components/home/sections";
import "@/components/home/home.css";

// The home page: the motto, a run of agents to watch, a wall of every agent, then everything built.

type Theme = "light" | "dark";
const saved = () => {
  const choice = window.localStorage.getItem("theme");
  if (choice === "light" || choice === "dark") return choice;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export default function Home() {
  const [theme, setTheme] = useState<Theme>(saved);
  useEffect(() => {
    document.documentElement.dataset.theme = theme; // colours the page behind the scroll bounce
  }, [theme]);
  useEffect(() => springEnds(document.getElementById("top"), document.getElementById("contact")), []);
  useEffect(arriveAt, []);
  // The new theme opens in a circle from the switch, where the browser can do that.
  const flip = (from: HTMLElement) => {
    const next = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("theme", next);
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return setTheme(next);
    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.dataset.flip = "";
    const change = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      root.dataset.theme = next;
    });
    change.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => undefined);
    change.finished.finally(() => delete root.dataset.flip);
  };

  return (
    <div className="v4" data-theme={theme}>
      <ReadingLine />
      <SiteNav theme={theme} onFlip={flip} />
      <Hero photo="/me.jpg" />
      <Ticker words={["Image ads", "Video ads", "Keyword research", "Sales calls", "Emails", "Voicemail"]} />
      <main id="agents" className="v4-panel v4-dark v4-agents">
        <Floaters count={7} />
        <AgentFlow />
      </main>
      <Builds />
      <About />
      <More />
      <Contact />
    </div>
  );
}
