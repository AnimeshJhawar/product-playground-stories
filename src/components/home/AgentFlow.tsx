import React, { useEffect, useMemo, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { FLOWS, KIND_LABEL, cast, type Choice, type Kind, type Step } from "./flows";

// The agents at work, as a floor of cards. Everyone in a run has a card; the cards doing the
// current step light up, and one token (the work itself) moves from card to card as it is
// handed on. It plays by itself while it is on screen, and waits for the visitor wherever a
// person decides in real life, once the visitor has taken the controls.

const key = (kind: Kind, name: string) => `${kind}:${name}`;

// Who is busy in this half of a step, who holds the work, and one line saying so.
function shiftOf(step: Step, half: boolean): { busy: string[]; holder: string; line: string } {
  const { stage } = step;
  if (stage.kind === "fan") {
    const lead = key(stage.checks ? "checker" : "lead", stage.lead);
    const named = stage.workers.filter(Boolean);
    const crew = [...named, ...(stage.group ? [stage.group] : [])].map((name) => key("agent", name));
    if (stage.checks) {
      return half
        ? { busy: [lead], holder: lead, line: `${stage.lead} checks each one` }
        : { busy: crew, holder: crew[0], line: `${stage.group}, several at once` };
    }
    if (half) return { busy: [lead], holder: lead, line: `${stage.lead} collects what came back` };
    const line = named.length ? `${stage.lead} hands work to ${named.join(", ")}, all at once` : `${stage.lead} runs several at once: ${stage.group?.toLowerCase()}`;
    return { busy: [lead, ...crew], holder: lead, line };
  }
  if (stage.kind === "pair") {
    const maker = key("agent", stage.a);
    const checker = key("checker", stage.b);
    return half ? { busy: [checker], holder: checker, line: `${stage.b} checks it` } : { busy: [maker], holder: maker, line: `${stage.a} makes it` };
  }
  if (stage.kind === "gate") return { busy: [key("person", stage.name)], holder: key("person", stage.name), line: `${stage.name} decides` };
  if (stage.kind === "code") return { busy: [key("code", stage.name)], holder: key("code", stage.name), line: `${stage.name} runs as plain code` };
  return { busy: [key("agent", stage.name)], holder: key("agent", stage.name), line: `${stage.name} works on it` };
}

const STEP_MS = 2000;
const GATE_MS = 3400; // how long a person's decision is shown before the demo moves on by itself
const REST_MS = 4200; // how long a finished run is shown before the next system starts

export default function AgentFlow({ children }: { children?: React.ReactNode }) {
  const calm = useReducedMotion();
  const [flowIndex, setFlowIndex] = useState(0);
  const [at, setAt] = useState(0);
  const [half, setHalf] = useState(false); // the second half of a step: the checker answers, the lead collects
  const [result, setResult] = useState<string | null>(null);
  const [playing, setPlaying] = useState(!calm);
  const [demo, setDemo] = useState(true); // nobody has touched it yet, so it runs itself
  const [visible, setVisible] = useState(false);
  const floor = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  const flow = FLOWS[flowIndex];
  const members = useMemo(() => cast(flow.steps), [flow]);
  const step = flow.steps[at];
  const finished = result !== null;
  const shift = shiftOf(step, half);
  const last = at === flow.steps.length - 1;

  useEffect(() => {
    const element = floor.current;
    if (!element) return;
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  // The clock. It only runs while the floor is on screen.
  useEffect(() => {
    if (!playing || !visible) return;
    let wait: number;
    let then: () => void;
    if (finished) {
      if (!demo) return;
      wait = REST_MS;
      then = () => {
        setFlowIndex((flowIndex + 1) % FLOWS.length);
        setAt(0);
        setHalf(false);
        setResult(null);
      };
    } else if (!half) {
      wait = (step.ms ?? STEP_MS) / 2;
      then = () => setHalf(true);
    } else if (step.choices && !demo) {
      return; // a person decides here, and the visitor is that person
    } else {
      wait = step.choices ? GATE_MS : (step.ms ?? STEP_MS) / 2;
      then = () => {
        if (last) setResult(flow.done);
        else {
          setHalf(false);
          setAt(at + 1);
        }
      };
    }
    const timer = window.setTimeout(then, wait);
    return () => window.clearTimeout(timer);
  }, [playing, visible, finished, demo, half, at, last, step, flow, flowIndex]);

  // On a phone the cards sit in one row: keep the card holding the work in the middle of it.
  useEffect(() => {
    const row = track.current;
    const card = row?.querySelector<HTMLElement>('[data-holder="true"]');
    if (!row || !card || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }, [at, half, flowIndex, calm]);

  const start = (index: number) => {
    setDemo(false);
    setFlowIndex(index);
    setAt(0);
    setHalf(false);
    setResult(null);
    setPlaying(true);
  };
  const choose = (choice: Choice) => {
    setDemo(false);
    if (choice.ends) setResult(choice.ends);
    else if (last) setResult(flow.done);
    else {
      setHalf(false);
      setAt(at + 1);
    }
  };

  // A card that stands for several workers says so while it is busy.
  const many = new Set(flow.steps.flatMap(({ stage }) => (stage.kind === "fan" && stage.group ? [key("agent", stage.group)] : [])));

  return (
    <>
      <div className="hero-top">{children}</div>

      <div className="v4-tabs" role="tablist" aria-label="Agent systems">
        {FLOWS.map((entry, index) => (
          <button key={entry.id} type="button" role="tab" aria-selected={index === flowIndex} className="v4-tab" onClick={() => start(index)}>
            {entry.tab}
          </button>
        ))}
      </div>
      <p className="floor-about">{flow.about}</p>

      <div className="floor" ref={floor}>
        <div className="floor-now" aria-live={demo ? "off" : "polite"}>
          <p className="floor-step">
            <strong>{flow.name}</strong>
            {flow.status && <span className="floor-status">{flow.status}</span>}
            <span>{finished ? "Finished" : `Step ${at + 1} of ${flow.steps.length}`}</span>
          </p>
          <ol className="floor-bar" aria-hidden="true">
            {flow.steps.map((entry, index) => (
              <li key={entry.title} data-on={!finished && index === at} data-done={finished || index < at} />
            ))}
          </ol>

          {finished ? (
            <>
              <p className="floor-title v4-display">{result}</p>
              <button type="button" className="v4-run" onClick={() => start(flowIndex)}>
                Run it again
              </button>
            </>
          ) : (
            <>
              <p className="floor-title v4-display">{step.title}</p>
              <p className="floor-line">{shift.line}</p>
              <p className="floor-does">{step.does}</p>
              {step.makes && (
                <p className="floor-gives">
                  <b>Hands over</b> {step.makes}
                </p>
              )}
              {step.guard && (
                <p className="floor-gives">
                  <b>The careful part</b> {step.guard}
                </p>
              )}
              {step.choices && (
                <div className="floor-ask">
                  <p>{step.ask}</p>
                  <div className="v4-choices">
                    {step.choices.map((choice) => (
                      <button key={choice.label} type="button" className="v4-run" onClick={() => choose(choice)}>
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!playing && (
                <button type="button" className="v4-run" onClick={() => start(flowIndex)}>
                  Run it
                </button>
              )}
            </>
          )}
        </div>

        <LayoutGroup id={flow.id}>
          <motion.ul className="floor-cards" ref={track} layoutScroll aria-label={`Everyone in ${flow.name}`}>
            {members.map((member) => {
              const id = key(member.kind, member.name);
              const busy = !finished && shift.busy.includes(id);
              const done = finished || Math.max(...member.at) < at;
              const holder = !finished && shift.holder === id;
              return (
                <li key={id} className="agent-card floor-card" data-kind={member.kind} data-state={busy ? "busy" : done ? "done" : "idle"} data-holder={holder}>
                  <span className="glyph" data-kind={member.kind} aria-hidden="true" />
                  <strong className="agent-card-name v4-display">{member.name}</strong>
                  <span className="agent-card-foot">{busy ? (many.has(id) ? "Several working" : "Working") : done ? "Done" : KIND_LABEL[member.kind]}</span>
                  {holder && <motion.span layoutId="work" className="work-token" aria-hidden="true" transition={calm ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 26 }} />}
                </li>
              );
            })}
          </motion.ul>
        </LayoutGroup>
      </div>

      <details className="fold room-care" key={`${flow.id}-care`}>
        <summary>The careful parts of {flow.name}</summary>
        <ul className="about-how">
          {flow.care.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
