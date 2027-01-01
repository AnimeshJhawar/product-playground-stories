import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import FlowGraph from "./FlowGraph";
import { useWide } from "./useWide";
import { burst } from "./burst";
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
    const line = named.length ? `${stage.lead} hands work to ${named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named[named.length - 1]}` : named[0]}, all at once` : `${stage.lead} runs ${stage.count ?? "several"} at once: ${stage.group?.toLowerCase()}`;
    return { busy: [lead, ...crew], holder: lead, line };
  }
  if (stage.kind === "pair") {
    const maker = key("agent", stage.a);
    const checker = key("checker", stage.b);
    return half ? { busy: [checker], holder: checker, line: stage.back ? `${stage.b} checks it and sends ${stage.back} back` : `${stage.b} checks it` } : { busy: [maker], holder: maker, line: `${stage.a} makes it` };
  }
  if (stage.kind === "gate") return { busy: [key("person", stage.name)], holder: key("person", stage.name), line: `${stage.name} decides` };
  if (stage.kind === "code") return { busy: [key("code", stage.name)], holder: key("code", stage.name), line: `${stage.name} runs as plain code` };
  return { busy: [key("agent", stage.name)], holder: key("agent", stage.name), line: `${stage.name} works on it` };
}

export default function AgentFlow() {
  const calm = !!useReducedMotion();
  const scale = useWide(700) ? "wide" : "small";
  const [index, setIndex] = useState(0);
  const [lit, setLit] = useState(-1); // on a touch screen, the card crossing the middle of the screen turns green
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

  const caps = useRef<HTMLUListElement>(null);
  // On a phone the team pills are one row you slide: keep the chosen one in the middle of it.
  const teams = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = teams.current;
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [index]);
  useEffect(() => {
    const list = caps.current;
    if (!list) return;
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setLit(Number((entry.target as HTMLElement).dataset.cap))),
      { rootMargin: "-45% -45% -45% -45%" }, // a small box in the middle of the screen, so it works for a stack and for a row
    );
    list.querySelectorAll(".cap").forEach((card) => watch.observe(card));
    return () => watch.disconnect();
  }, []);

  // Which teams this visit has run to the end. The first finish of each one is marked.
  const [ran, setRan] = useState<string[]>(() => {
    try {
      return JSON.parse(window.sessionStorage.getItem("ran") ?? "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (!finished || ran.includes(product.id)) return;
    const next = [...ran, product.id];
    setRan(next);
    window.sessionStorage.setItem("ran", JSON.stringify(next));
    const box = track.current?.getBoundingClientRect();
    if (box) burst(box.left + box.width / 2, box.top + box.height * 0.6, next.length === CAPABILITIES.length ? 60 : 26);
  }, [finished, product.id, ran]);
  const tally = ran.length >= CAPABILITIES.length ? "You ran all four teams. That is more testing than most launches get." : `You have run ${ran.length} of ${CAPABILITIES.length} teams.`;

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

  // If the graph is larger than its box, keep whoever holds the work in the middle of it.
  useEffect(() => {
    const row = track.current;
    if (!row || (row.scrollWidth <= row.clientWidth && row.scrollHeight <= row.clientHeight)) return;
    const card = row.querySelector<HTMLElement>('[data-holder="true"]');
    const left = card ? card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2 : finished ? row.scrollWidth : 0;
    const top = card ? card.offsetTop - (row.clientHeight - card.offsetHeight) / 2 : finished ? row.scrollHeight : 0;
    row.scrollTo({ left, top, behavior: calm ? "auto" : "smooth" });
  }, [tick, finished, index, calm, scale]);

  // Scroll the page to where a given half-step sits in the track, so the scroll and the picture never disagree.
  const goTick = (target: number) => {
    const element = run.current;
    if (!element) return;
    const pin = element.firstElementChild as HTMLElement;
    const top = element.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(pin).top) || 0);
    const span = element.offsetHeight - pin.offsetHeight;
    const to = Math.max(0, Math.min(count * 2, target));
    window.scrollTo({ top: top + (span * (to + 0.5)) / (count * 2 + 1), behavior: calm ? "auto" : "smooth" });
  };
  // Only steps with a helper look different in their second half; the others move on in one press.
  const twoPart = (position: number) => ["fan", "pair"].includes(product.steps[position].stage.kind);
  const forward = finished ? count * 2 : !half && twoPart(at) ? tick + 1 : (at + 1) * 2;
  const back = finished ? (twoPart(count - 1) ? count * 2 - 1 : (count - 1) * 2) : half && twoPart(at) ? at * 2 : at === 0 ? 0 : twoPart(at - 1) ? at * 2 - 1 : (at - 1) * 2;
  const atStart = !finished && at === 0 && !(half && twoPart(0));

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
        <a className="work-at" href="https://www.gushwork.ai" target="_blank" rel="noreferrer">
          <img src="/gushwork-symbol.svg" alt="" />
          <strong className="v4-display">Gushwork</strong>
          <span>gushwork.ai</span>
        </a>
        <h2 className="v4-h2">What I build at work.</h2>
        <p className="v4-lede">
          <span className="next-long">Gushwork helps industrial small businesses get found and win customers. These are four teams of AI agents I work on there. Name a client, and a team comes back with finished work that another agent has already checked.</span>
          <span className="next-short">Four teams of AI agents I work on at Gushwork. Name a client, and a team comes back with finished work.</span>
        </p>
      </div>

      <ul className="caps" ref={caps}>
        {CAPABILITIES.map((entry, at) => (
          <motion.li
            key={entry.id}
            className="cap"
            data-lit={lit === at}
            data-cap={at}
            initial={calm ? false : { opacity: 0, y: 48, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "0px 0px -12% 0px" }}
            transition={{ duration: 0.65, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="cap-say">
              <p className="cap-give v4-display">{entry.name}</p>
              <h3 className="cap-get v4-display">{entry.promise}</h3>
            </div>
            <div className="cap-side">
              <ul className="cap-features">
                {entry.features.map((feature, row) => (
                  <motion.li
                    key={feature}
                    initial={calm ? false : { opacity: 0, x: 28 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                    transition={{ duration: 0.45, delay: 0.25 + row * 0.1 }}
                  >
                    {feature}
                  </motion.li>
                ))}
              </ul>
              <button type="button" className="cap-how" onClick={() => pick(at, true)}>
                See how it works
              </button>
            </div>
          </motion.li>
        ))}
      </ul>

      <div className="run-head">
        <h3 className="run-title v4-display">How a team of agents works, roughly.</h3>
        <p className="run-note">An example run with made-up numbers, not the real pipeline. Scroll to run it, or press any card to see what it does.</p>
        <div className="v4-tabs" role="tablist" aria-label="Which team to run" ref={teams}>
          {CAPABILITIES.map((entry, at) => (
            <button key={entry.id} type="button" role="tab" aria-selected={at === index} className="v4-tab" onClick={() => pick(at)}>
              {entry.name}
            </button>
          ))}
        </div>
      </div>
      <div className="run" ref={run} style={{ "--ticks": count * 2 + 1 } as React.CSSProperties}>
        <div className="run-pin">
          <div className="floor">
            <FlowGraph
              key={product.id}
              id={product.id}
              steps={product.steps}
              at={at}
              half={half}
              finished={finished}
              calm={calm}
              scale={scale}
              track={track}
              cue={tick === 0}
              onPick={(position, second) => goTick(position * 2 + (second ? 1 : 0))}
              onStep={(by) => goTick(by === 1 ? forward : back)}
            />
            <div className="floor-now">
              <p className="floor-step">
                <strong>{product.name}</strong>
                <span>{finished ? "Finished" : `Step ${at + 1} of ${count}`}</span>
              </p>
              <ol className="floor-bar">
                {product.steps.map((entry, position) => (
                  <li key={entry.label} data-on={!finished && position === at} data-done={finished || position < at}>
                    <button type="button" aria-label={`Step ${position + 1}, ${entry.label}`} onClick={() => goTick(position * 2)} />
                  </li>
                ))}
              </ol>
              {finished ? (
                <>
                  <p className="floor-title v4-display">{product.done}</p>
                  <p className="floor-line">{tally}</p>
                  <div className="floor-ctl">
                    <button type="button" className="v4-tab" onClick={() => goTick(back)}>
                      Back
                    </button>
                    <button type="button" className="v4-run" onClick={() => pick(next, true)}>
                      <span className="next-long">Next: {CAPABILITIES[next].name.toLowerCase().replace(/ (generation )?agent$/, "").replace(/^seo\b/, "SEO")}</span>
                      <span className="next-short">Next team</span>
                    </button>
                    <button type="button" className="floor-skip" onClick={() => go("start")}>
                      Run it again
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="floor-title v4-display">{step.title}</p>
                  <p className="floor-line">{shift.line}</p>
                  <p className="floor-does">{step.does}</p>
                  <div className="floor-ctl">
                    <button type="button" className="v4-tab" disabled={atStart} onClick={() => goTick(back)}>
                      Back
                    </button>
                    <button type="button" className="v4-run" onClick={() => goTick(forward)}>
                      {at === count - 1 && (half || !twoPart(at)) ? "Finish" : "Next"}
                    </button>
                    <span className="floor-tip">or keep scrolling</span>
                    <button type="button" className="floor-skip" onClick={() => go("end")}>
                      Skip to the end
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
