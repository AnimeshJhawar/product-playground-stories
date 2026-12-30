import React, { useEffect } from "react";
import AgentFlow from "@/components/home/AgentFlow";
import Floaters, { Ticker } from "@/components/home/Floaters";
import Hero from "@/components/home/Hero";
import SiteNav from "@/components/home/SiteNav";
import Play from "@/components/home/Play";
import { arriveAt, springEnds } from "@/components/home/go";
import { useTheme } from "@/components/home/theme";
import { About, Builds, Contact, More, ReadingLine } from "@/components/home/sections";
import "@/components/home/home.css";

// The home page: the motto, a run of agents to watch, a wall of every agent, then everything built.

export default function Home() {
  const [theme, flip] = useTheme();
  useEffect(() => springEnds(document.getElementById("top"), document.getElementById("contact")), []);
  useEffect(arriveAt, []);

  return (
    <div className="v4" data-theme={theme}>
      <ReadingLine />
      <SiteNav theme={theme} onFlip={flip} />
      <Play />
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
