import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Floaters from "./Floaters";
import { CAPABILITIES } from "./flows";
import { goTo } from "./go";

// The first screen: the motto, finished by a small line that keeps changing; the person saying
// it; two of the roles his agents play; and what those agents produce, along the bottom.

const OBJECTS = ["agents that do the work.", "products people use."];

const cards = [
  { kind: "lead", name: "Lead agent", job: "Plans the work and hands it out" },
  { kind: "checker", name: "Checker", job: "Sends weak work back" },
] as const;

export default function Hero({ photo }: { photo: string }) {
  const calm = useReducedMotion();
  const [turn, setTurn] = useState(0); // counts every change, so the wave knows the first showing from the rest
  useEffect(() => {
    if (calm) return;
    const timer = window.setInterval(() => setTurn((value) => value + 1), 2800);
    return () => window.clearInterval(timer);
  }, [calm]);

  return (
    <header id="top" className="v4-panel hero">
      <Floaters count={6} />
      <p className="hero-caps">
        <span>Product manager at Gushwork</span>
        <span>Bengaluru, India</span>
      </p>
      <h1 className="v4-headline hero-title" aria-label={`I love building ${OBJECTS.join(" ")}`}>
        <span aria-hidden="true">I love</span>
        <span className="build" data-wave={turn === 0 ? undefined : turn % 2 ? "a" : "b"} aria-hidden="true">
          {"building".split("").map((letter, index) => (
            <span key={index} className="brick" style={{ "--i": index } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
        <span className="hero-what" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={turn}
              className="hero-what-chip"
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {OBJECTS[turn % OBJECTS.length]}
            </motion.span>
          </AnimatePresence>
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
          I'm Animesh, a product manager who builds. At Gushwork I work on teams of AI agents that make ads, research keywords and follow up leads
          for small businesses.
        </p>
        <p className="v4-links">
          <a className="v4-link v4-link-solid" href="#agents" onClick={(event) => goTo(event, "agents")}>
            See the agents
          </a>
          <a className="v4-link" href="#contact" onClick={(event) => goTo(event, "contact")}>
            Say hello
          </a>
        </p>
      </div>

      <ul className="hero-does">
        {CAPABILITIES.map((entry) => (
          <li key={entry.id}>
            <a href="#agents" onClick={(event) => goTo(event, "agents")}>
              <span>{entry.name}</span>
              <strong className="v4-display">{entry.promise}</strong>
            </a>
          </li>
        ))}
      </ul>
    </header>
  );
}
