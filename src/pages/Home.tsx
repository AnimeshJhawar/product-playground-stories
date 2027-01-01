import React, { useEffect } from "react";
import AgentFlow from "@/components/home/AgentFlow";
import Floaters, { Ticker } from "@/components/home/Floaters";
import Hero from "@/components/home/Hero";
import SiteNav from "@/components/home/SiteNav";
import Play from "@/components/home/Play";
import { arriveAt, springEnds } from "@/components/home/go";
import { useTheme } from "@/components/home/theme";
import { About, Builds, Contact, More, ReadingLine, SiteFoot } from "@/components/home/sections";
import WrappedSheet from "@/components/home/WrappedSheet";
import "@/components/home/home.css";
import "@/components/home/phone.css";
import "@/components/home/themes.css";

// The home page: the motto, a run of agents to watch, a wall of every agent, then everything built.

export default function Home() {
  const [theme, flip] = useTheme();
  useEffect(() => springEnds(document.getElementById("top"), document.getElementById("contact")), []);
  useEffect(arriveAt, []);

  return (
    <div className="v4" data-theme={theme}>
      <ReadingLine mascot />
      <SiteNav theme={theme} onFlip={flip} />
      <Play />
      <Hero photo="/me-hills.jpg" />
      <Ticker words={["Image ads agent", "Video ads agent", "Keyword research agent", "Sales calling agent", "Cost tracking agent", "Website image generation agent"]} />
      <main id="agents" className="v4-panel v4-black v4-agents" data-under="dark">
        <Floaters count={7} />
        <AgentFlow />
      </main>
      <Builds />
      <About />
      <More />
      <Contact />
      <footer className="foot-reveal">
        <SiteFoot under />
      </footer>
      <WrappedSheet />
    </div>
  );
}
