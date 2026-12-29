import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import FlowGraph from "./FlowGraph";
import { KIND_LABEL, SYSTEMS, type Choice, type Kind, type Step } from "./flows";

// The agents at work. A run is drawn as a graph (FlowGraph) with the step in hand explained
// under it. It plays by itself while it is on screen, and waits for the visitor wherever a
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

const total = SYSTEMS.reduce((sum, system) => sum + system.roles.length, 0);
const staffed = SYSTEMS.filter((system) => system.roles.length).length;

export default function AgentFlow() {
  const calm = useReducedMotion();
  const [flowIndex, setFlowIndex] = useState(0);
  const [at, setAt] = useState(0);
  const [half, setHalf] = useState(false); // the second half of a step: the checker answers, the lead collects
  const [result, setResult] = useState<string | null>(null);
  const [playing, setPlaying] = useState(!calm);
  const [demo, setDemo] = useState(true); // nobody has touched it yet, so it runs itself
  const [visible, setVisible] = useState(false);
  const floor = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const system = SYSTEMS[flowIndex];
  const flow = system.flow;
  const step = flow?.steps[at];
  const finished = result !== null;
  const shift = step ? shiftOf(step, half) : null;
  const last = !!flow && at === flow.steps.length - 1;

  useEffect(() => {
    const element = floor.current;
    if (!element) return;
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  // The clock. It only runs while the floor is on screen.
  useEffect(() => {
    if (!playing || !visible || !flow || !step) return;
    let wait: number;
    let then: () => void;
    if (finished) {
      if (!demo) return;
      wait = REST_MS;
      then = () => {
        let next = (flowIndex + 1) % SYSTEMS.length;
        while (!SYSTEMS[next].flow) next = (next + 1) % SYSTEMS.length;
        setFlowIndex(next);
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

  // The graph is wider than the screen: keep whoever holds the work in the middle of it.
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
    else if (last && flow) setResult(flow.done);
    else {
      setHalf(false);
      setAt(at + 1);
    }
  };


  return (
    <>
      <div className="agents-head">
        <h2 className="v4-h2">
          {total} agent roles across {staffed} systems.
        </h2>
        <p className="v4-lede">
          An agent here is one model with one job. A lead plans and hands out work, a checker judges it, and plain code or a person has the last word.
          Pick a system to see who is in it.
        </p>
      </div>

      <div className="sys-grid" role="tablist" aria-label="Agent systems">
        {SYSTEMS.map((entry, index) => (
          <button key={entry.name} type="button" role="tab" aria-selected={index === flowIndex} className="sys-card" onClick={() => start(index)}>
            <span className="sys-count v4-display">{entry.roles.length}</span>
            <strong className="v4-display">{entry.name}</strong>
            <span className="sys-short">{entry.short}</span>
            <span className="sys-foot">
              {entry.roles.length ? "agent roles" : "agents"}
              {entry.flow ? ", watch it run" : ""}
            </span>
          </button>
        ))}
      </div>

      <div className="floor" ref={floor}>
        {flow && <FlowGraph key={flow.id} id={flow.id} steps={flow.steps} at={at} half={half} finished={finished} calm={!!calm} track={track} />}
        <div className="floor-now" aria-live={demo ? "off" : "polite"}>
          <p className="floor-step">
            <strong>{flow?.name ?? system.name}</strong>
            {flow?.status && <span className="floor-status">{flow.status}</span>}
            <span>{!flow ? "Who is in it" : finished ? "Finished" : `Step ${at + 1} of ${flow.steps.length}`}</span>
          </p>
          {flow && (
            <ol className="floor-bar" aria-hidden="true">
              {flow.steps.map((entry, index) => (
                <li key={entry.title} data-on={!finished && index === at} data-done={finished || index < at} />
              ))}
            </ol>
          )}

          {!flow || !step || !shift ? (
            <>
              <p className="floor-title v4-display">{system.short}</p>
              <p className="floor-does">There is no run to watch for this one. Each card is one agent and the single job it does.</p>
            </>
          ) : finished ? (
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

        {!flow && (
          <ul className="floor-cards" aria-label={`Everyone in ${system.name}`}>
            {system.roles.map((role) => (
              <li key={role.kind + role.name} className="agent-card floor-card" data-kind={role.kind} data-state="done">
                <span className="glyph" data-kind={role.kind} aria-hidden="true" />
                <strong className="agent-card-name v4-display">{role.name}</strong>
                <span className="floor-job">{role.job}</span>
                <span className="agent-card-foot">{KIND_LABEL[role.kind]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {flow && (
        <details className="fold room-care" key={`${flow.id}-care`}>
          <summary>The careful parts of {flow.name}</summary>
          <ul className="about-how">
            {flow.care.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
