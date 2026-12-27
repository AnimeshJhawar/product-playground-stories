import React from "react";
import AgentFlow from "@/components/home/AgentFlow";
import SiteNav from "@/components/home/SiteNav";
import { Built, Contact, HowIWork, Journey, Learning, Life, Work } from "@/components/home/sections";
import "@/components/v2/v2.css";
import "@/components/home/home.css";

// The home page: one blue hue, a duotone portrait, and the Gushwork agents first,
// as a workflow diagram the visitor can run.

export default function Home() {
  return (
    <div className="v4">
      <SiteNav />
      <div className="v4-grid">
        <main id="agents" className="v4-panel">
          <h1 className="v4-headline">I build AI agents that do real work.</h1>
          <p className="v4-lede">
            I'm Animesh, a product manager at Gushwork in Bengaluru. These are three agents I work on for
            small industrial businesses. Pick one and run it.
          </p>
          <AgentFlow />
          <p className="v4-note v4-footrow">Simplified versions of the real workflows.</p>
        </main>

        <aside className="v4-poster">
          <div className="v4-photo">
            <img src="/lovable-uploads/d37d583c-e245-4f7a-ab32-d863d9c0abfd.png" alt="Animesh Jhawar speaking at a table" />
          </div>
          <div className="v4-band v4-display">Animesh Jhawar</div>
          <p className="v4-poster-words v4-display">Product, built by hand.</p>
        </aside>

        <Work />
        <HowIWork />
        <Journey />
        <Built />
        <Learning />
        <Life />
        <Contact />
      </div>
    </div>
  );
}
