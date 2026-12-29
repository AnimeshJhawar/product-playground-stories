import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { KIND_LABEL, SYSTEMS, type Kind } from "./flows";
import { useWide } from "./useWide";

// Every agent role from the runs above, as one wall of cards. The section holds still while
// the cards stream past, so the number of them is felt, not read. Plain-code steps and
// people are left out: this wall is only the agents.

const staffed = SYSTEMS.filter((system) => system.roles.length);
const everyone = staffed.flatMap((system) => system.roles.map((role) => ({ ...role, system: system.name })));
const systems = staffed.length;
// What each shape of card means, with how many of them there are.
const KINDS: { kind: Kind; means: string }[] = [
  { kind: "lead", means: "plan the work and hand it out" },
  { kind: "agent", means: "do one job each" },
  { kind: "checker", means: "judge the work and can send it back" },
];

type Card = (typeof everyone)[number];

function AgentCard({ card, index }: { card: Card; index: number }) {
  return (
    <li className="agent-card" data-kind={card.kind} data-lean={index % 3}>
      <span className="glyph" data-kind={card.kind} aria-hidden="true" />
      <strong className="agent-card-name v4-display">{card.name}</strong>
      <span className="agent-card-job">{card.job}</span>
      <span className="agent-card-foot">
        {KIND_LABEL[card.kind]}, {card.system}
      </span>
    </li>
  );
}

// One column of cards. It travels its own height as the section is scrolled, starting a
// little lower or higher than its neighbours so the columns drift apart.
function Column({ cards, progress, lead, start }: { cards: Card[]; progress: MotionValue<number>; lead: number; start: number }) {
  const list = useRef<HTMLUListElement>(null);
  const [travel, setTravel] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const element = list.current;
      const frame = element?.parentElement;
      if (element && frame) setTravel(Math.max(0, element.scrollHeight - frame.clientHeight));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [cards.length]);
  const y = useTransform(progress, (value) => lead - value * (travel + lead));
  return (
    <div className="cast-col">
      <motion.ul ref={list} style={{ y }}>
        {cards.map((card, index) => (
          <AgentCard key={card.system + card.kind + card.name} card={card} index={start + index} />
        ))}
      </motion.ul>
    </div>
  );
}

export default function AgentWall() {
  const section = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const wide = useWide(1024);
  const [flat, setFlat] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const still = flat || !!calm;

  // The count climbs as the cards go by.
  const [seen, setSeen] = useState(still ? everyone.length : 0);
  useEffect(() => {
    if (still) return setSeen(everyone.length);
    const update = (value: number) => setSeen(Math.round(Math.min(1, value * 1.15) * everyone.length));
    update(scrollYProgress.get());
    return scrollYProgress.on("change", update);
  }, [scrollYProgress, still]);

  const columns = wide ? 4 : 2;
  const split = Array.from({ length: columns }, (_, column) => everyone.filter((_, index) => index % columns === column));
  const head = (
    <div className="cast-head">
      <p className="cast-count v4-display" aria-hidden="true">
        {String(seen).padStart(2, "0")}
      </p>
      <h2 className="v4-h2">
        {everyone.length} agent roles, {systems} systems.
      </h2>
      <p className="v4-lede">Each one has a single job, and most have someone checking their work.</p>
      <ul className="cast-key">
        {KINDS.map(({ kind, means }) => (
          <li key={kind}>
            <span className="glyph" data-kind={kind} aria-hidden="true" />
            <span>
              <b>
                {everyone.filter((card) => card.kind === kind).length} {KIND_LABEL[kind].toLowerCase()}s
              </b>{" "}
              {means}
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="quiet-toggle" aria-pressed={flat} onClick={() => setFlat(!flat)}>
        {flat ? "Back to the moving wall" : "See them all as a list"}
      </button>
    </div>
  );

  if (still) {
    return (
      <section id="cast" className="v4-panel cast cast-flat" ref={section}>
        {head}
        {staffed.map((system) => (
          <div className="cast-group" key={system.name}>
            <h3 className="v4-display">{system.name}</h3>
            <p>{system.short}</p>
            <ul className="cast-grid">
              {system.roles.map((role, index) => (
                <AgentCard key={role.kind + role.name} card={{ ...role, system: system.name }} index={index} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    );
  }
  return (
    <section id="cast" className="cast" ref={section}>
      <div className="cast-pin">
        {wide && split.slice(0, 2).map((cards, column) => <Column key={column} cards={cards} progress={scrollYProgress} lead={column ? 260 : 60} start={column} />)}
        {head}
        {split.slice(wide ? 2 : 0).map((cards, column) => (
          <Column key={`r${column}`} cards={cards} progress={scrollYProgress} lead={column ? 60 : 220} start={column + 2} />
        ))}
      </div>
    </section>
  );
}
