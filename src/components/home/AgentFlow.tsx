import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import FlowGraph from "./FlowGraph";
import { useWide } from "./useWide";
import { CAPABILITIES, type Kind, type Step } from "./flows";

// What the agents do, sold as a promise, with a simplified picture of how. The picture is a
// graph (FlowGraph) the visitor drives by scrolling: it stays pinned on screen while the
// page scrolls through a tall track behind it, and each stretch of scroll is half a step.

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

export default function AgentFlow() {
  const calm = !!useReducedMotion();
  const wide = useWide(700);
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0); // half-steps scrolled through; one past the last means finished
  const run = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const product = CAPABILITIES[index];
  const count = product.steps.length;
  const finished = tick >= count * 2;
  const at = Math.min(Math.floor(tick / 2), count - 1);
  const half = finished || tick % 2 === 1; // the second half of a step: the checker answers, the lead collects
  const step = product.steps[at];
  const shift = shiftOf(step, half);

  // Where the page's scroll stands inside the run's track, as a number of half-steps.
  useEffect(() => {
    const element = run.current;
    if (!element) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const pin = element.firstElementChild as HTMLElement;
      const span = element.offsetHeight - pin.offsetHeight;
      const gone = (parseFloat(getComputedStyle(pin).top) || 0) - element.getBoundingClientRect().top;
      const part = span > 0 ? Math.max(0, Math.min(1, gone / span)) : 0;
      setTick(Math.min(count * 2, Math.floor(part * (count * 2 + 1))));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [count, index]);

  // If the graph is wider than the screen, keep whoever holds the work in the middle of it.
  useEffect(() => {
    const row = track.current;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const card = row.querySelector<HTMLElement>('[data-holder="true"]');
    const left = card ? card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2 : finished ? row.scrollWidth : 0;
    row.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
  }, [tick, finished, index, calm, wide]);

  // Scroll the page to the start or the end of the run.
  const go = (where: "start" | "end") => {
    const element = run.current;
    if (!element) return;
    const pin = element.firstElementChild as HTMLElement;
    const top = element.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(pin).top) || 0);
    window.scrollTo({ top: where === "start" ? top : top + element.offsetHeight - pin.offsetHeight, behavior: calm ? "auto" : "smooth" });
  };
  const pick = (next: number, andRun = false) => {
    setIndex(next);
    setTick(0);
    if (andRun) requestAnimationFrame(() => go("start"));
  };
  const next = (index + 1) % CAPABILITIES.length;

  return (
    <>
      <div className="agents-head">
        <h2 className="v4-h2">Agents that do the whole job.</h2>
        <p className="v4-lede">Each of these is a team of AI agents I have worked on at Gushwork. Hand one a client and it comes back with finished work.</p>
      </div>

      <div className="v4-tabs" role="tablist" aria-label="What the agents do">
        {CAPABILITIES.map((entry, at) => (
          <button key={entry.id} type="button" role="tab" aria-selected={at === index} className="v4-tab" onClick={() => pick(at)}>
            {entry.name}
          </button>
        ))}
      </div>

      <div className="cap" key={product.id}>
        <div className="cap-say">
          <p className="cap-give v4-display">{product.give}</p>
          <h3 className="cap-get v4-display">{product.get}</h3>
        </div>
        <ul className="cap-features">
          {product.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>

      <p className="run-note">How it works, roughly. This is a simplified picture, not the real pipeline. Scroll to run it.</p>
      <div className="run" ref={run} style={{ "--ticks": count * 2 + 1 } as React.CSSProperties}>
        <div className="run-pin">
          <div className="floor">
            <FlowGraph key={product.id} id={product.id} steps={product.steps} at={at} half={half} finished={finished} calm={calm} compact={!wide} track={track} />
            <div className="floor-now">
              <p className="floor-step">
                <strong>{product.name}</strong>
                <span>{finished ? "Finished" : `Step ${at + 1} of ${count}`}</span>
              </p>
              <ol className="floor-bar" aria-hidden="true">
                {product.steps.map((entry, position) => (
                  <li key={entry.label} data-on={!finished && position === at} data-done={finished || position < at} />
                ))}
              </ol>
              {finished ? (
                <>
                  <p className="floor-title v4-display">{product.done}</p>
                  <div className="v4-choices floor-end">
                    <button type="button" className="v4-run" onClick={() => pick(next, true)}>
                      Next: {CAPABILITIES[next].name.toLowerCase()}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="floor-title v4-display">{step.title}</p>
                  <p className="floor-line">{shift.line}</p>
                  <p className="floor-does">{step.does}</p>
                  <p className="floor-hint">
                    <span>{tick === 0 ? "Scroll to run it" : "Keep scrolling"}</span>
                    <button type="button" onClick={() => go("end")}>
                      Skip to the end
                    </button>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
