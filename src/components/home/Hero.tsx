import React from "react";
import Floaters from "./Floaters";
import { CAPABILITIES } from "./flows";

// The first screen: the motto at full size, the person saying it, three kinds of agent
// leaning on the photo, and what his agents do, as four promises along the bottom. The word
// "building." drops into place letter by letter, and keeps moving a little.

const cards = [
  { kind: "lead", name: "Lead agent", job: "Plans the work and hands it out" },
  { kind: "checker", name: "Checker", job: "Sends weak work back" },
  { kind: "agent", name: "Agent", job: "Does one job well" },
] as const;

export default function Hero({ photo }: { photo: string }) {
  return (
    <header id="top" className="v4-panel hero">
      <Floaters count={14} />
      <p className="hero-caps">
        <span>Product manager at Gushwork</span>
        <span>Bengaluru, India</span>
      </p>
      <h1 className="v4-headline hero-title">
        <span>I love</span>
        <span className="build" aria-label="building.">
          {"building.".split("").map((letter, index) => (
            <span key={index} className="brick" aria-hidden="true" style={{ "--i": index } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </h1>

      <div className="hero-art">
        <div className="hero-photo">
          <img src={photo} alt="Animesh Jhawar speaking at a table" width={1125} height={1125} />
        </div>
        <ul className="hero-cards" aria-hidden="true">
          {cards.map((card) => (
            <li key={card.kind} className="agent-card" data-kind={card.kind}>
              <span className="glyph" data-kind={card.kind} />
              <strong className="agent-card-name v4-display">{card.name}</strong>
              <span className="agent-card-foot">{card.job}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-foot">
        <p className="v4-lede">
          I'm Animesh. I build teams of AI agents that do real marketing and sales work for small businesses, and a pharmacy counter of my own on the side.
        </p>
        <p className="v4-links">
          <a className="v4-link v4-link-solid" href="#agents">
            See what they do
          </a>
          <a className="v4-link" href="#contact">
            Say hello
          </a>
        </p>
      </div>

      <ul className="hero-does">
        {CAPABILITIES.map((entry) => (
          <li key={entry.id}>
            <a href="#agents">
              <span>{entry.give}</span>
              <strong className="v4-display">{entry.get}</strong>
            </a>
          </li>
        ))}
      </ul>
    </header>
  );
}
