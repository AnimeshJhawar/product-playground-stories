import React from "react";
import AgentFlow from "@/components/home/AgentFlow";
import SiteNav from "@/components/home/SiteNav";
import { About, Builds, Contact, More, ReadingLine } from "@/components/home/sections";
import "@/components/home/home.css";

// The home page: the motto, an agent to run as proof, then one wall of everything built.

export default function Home() {
  return (
    <div className="v4">
      <ReadingLine />
      <SiteNav />
      <div className="v4-grid">
        <main id="agents" className="v4-panel v4-wide v4-hero">
          <AgentFlow>
            <h1 className="v4-headline">I love building.</h1>
            <p className="v4-lede">
              I'm Animesh. I build AI agents at Gushwork, and a few things of my own. Pick one and run it.
            </p>
          </AgentFlow>
        </main>

        <Builds />
        <About photo="/lovable-uploads/d37d583c-e245-4f7a-ab32-d863d9c0abfd.png" />
        <More />
        <Contact />
      </div>
    </div>
  );
}
