import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Floaters from "./Floaters";
import { CAPABILITIES } from "./flows";
import { flyTo, goTo } from "./go";

// The first screen: the motto, finished by a small line that keeps changing; the person saying
// it; two of the roles his agents play; and the agents by name, along the bottom.

// What I love building, one at a time. Short enough to stay on one line on a phone.
const OBJECTS = ["agents that do the work.", "products people use.", "the first version myself.", "tools that count every token.", "things a small shop can use."];

const cards = [
  { kind: "lead", name: "Orchestrator", job: "Hands out the work and keeps it all moving" },
  { kind: "agent", name: "Creative agent", job: "Makes the image and video ads" },
] as const;

// The photo and its cards lean toward the pointer, and the cards drift apart a little.
function lean(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty("--lx", x.toFixed(3));
  event.currentTarget.style.setProperty("--ly", y.toFixed(3));
}
function rest(event: React.PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--lx", "0");
  event.currentTarget.style.setProperty("--ly", "0");
}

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

      <div className="hero-art" onPointerMove={lean} onPointerLeave={rest}>
        <div className="hero-photo">
          <img src={photo} alt="Animesh Jhawar speaking at a table" width={1125} height={1125} />
          <span className="hero-shine" aria-hidden="true" />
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
          I'm Animesh. I build teams of AI agents for small businesses.
        </p>
        <p className="v4-links">
          <a className="v4-link v4-link-solid" href="#agents" onClick={(event) => goTo(event, "agents")}>
            See the agents
          </a>
          <a className="v4-link" href="#contact" onClick={(event) => flyTo(event, "contact", "Hello.")}>
            Say hello
          </a>
        </p>
      </div>

      <ul className="hero-does">
        {CAPABILITIES.map((entry) => (
          <li key={entry.id}>
            <a href="#agents" onClick={(event) => goTo(event, "agents")}>
              <strong className="v4-display">{entry.name}</strong>
            </a>
          </li>
        ))}
      </ul>
    </header>
  );
}
