import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import AgentFlow from "@/components/home/AgentFlow";
import AgentWall from "@/components/home/AgentWall";
import SiteNav from "@/components/home/SiteNav";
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
      <main id="agents" className="v4-panel v4-hero">
        <AgentFlow>
          <h1 className="v4-headline">I love building.</h1>
          <p className="v4-lede">
            I'm Animesh. I build AI agents at Gushwork, and a few things of my own. Pick a system and watch its agents work.
          </p>
        </AgentFlow>
      </main>
      <AgentWall />
      <Builds />
      <About photo="/lovable-uploads/d37d583c-e245-4f7a-ab32-d863d9c0abfd.png" />
      <More />
      <Contact />
    </div>
  );
}
