import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { KIND_LABEL, KIND_WHY, type Kind, type Step } from "./flows";

// One run drawn as a node graph. On a wide screen the steps sit on a main line, left to
// right, joined by arrows, and whoever works under a step hangs below it. On a phone the line
// runs top to bottom instead, with the helpers beside their step, so the whole run fits the
// width of the screen. Helpers are: the agents a lead hands work to, on
// branches, or a checker in a loop with the agent it checks. A step where a person can
// stop the run has a dashed way out. Lines the work is moving along are dashed and moving.

// Sizes for a wide screen and for a phone. COL is one step.
type Size = { COL: number; W: number; H: number; SUB_H: number; INDENT: number };
const SMALL: Size = { COL: 150, W: 128, H: 50, SUB_H: 50, INDENT: 18 };
// On a wide screen the cards are sized so the whole line fits the room there is, within limits.
function fit(room: number, count: number): Size {
  const W = Math.max(124, Math.min(228, Math.floor((room - PAD * 2 - 4) / (count + (count - 1) * 0.42))));
  const H = Math.round(Math.max(54, Math.min(78, W * 0.38)));
  return { COL: Math.round(W * 1.42), W, H, SUB_H: Math.round(H * 0.84), INDENT: Math.round(W * 0.16) };
}
// The phone drawing: a column of steps, helpers to the right of each.
const TALL = { PADX: 12, TOP: 30, SIDE: 26, W2: 116, STEP: 44, ROW: 8, LINE: 16 };
export type GraphSize = "wide" | "small";
const PAD = 22;
const TOP = 44; // room for the step's caption
const DROP = 30; // from the main line down to whoever hangs below
const GAP = 12;

// note: a count shown under the name, such as how many run at once or how many were sent back
type Node = { id: string; step: number; name: string; kind: Kind; x: number; y: number; w: number; h: number; main: boolean; stack?: boolean; note?: string };
// when: 0 in the first half of the step, 1 in the second, 2 through both (down, then back up)
type Edge = { id: string; d: string; step: number; when: 0 | 1 | 2; arrow?: boolean; back?: boolean };
type Stop = { id: string; x: number; y: number };
type Cap = { x: number; y: number };
// What one step hands to the next, written on the arrow between them
type Tag = { id: string; step: number; x: number; y: number; text: string };
const many = (count?: number) => (count ? `${count} at once` : "Several at once");
const returned = (back?: number) => (back ? `Sent ${back} back` : undefined);

function layoutTall(steps: Step[], size: Size) {
  const { W, H, SUB_H } = size;
  const { PADX, SIDE, W2, STEP, ROW, LINE } = TALL;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const stops: Stop[] = [];
  const caps: Cap[] = [];
  const x = PADX;
  const x2 = PADX + W + SIDE;
  let y = TALL.TOP;
  let from = 0; // the bottom of the step above, where the line down starts

  steps.forEach((step, index) => {
    const { stage } = step;
    const main = (name: string, kind: Kind) => nodes.push({ id: `m${index}`, step: index, name, kind, x, y, w: W, h: H, main: true });
    caps.push({ x: x + LINE + 14, y: y - 22 });
    if (index > 0) edges.push({ id: `in${index}`, d: `M${x + LINE} ${from + 2} V${y - 9}`, step: index, when: 0, arrow: true });
    let tall = H;

    if (stage.kind === "fan") {
      main(stage.lead, stage.checks ? "checker" : "lead");
      const named = stage.workers.filter(Boolean);
      const crew = named.length ? named.map((name) => ({ name, stack: false })) : [{ name: stage.group ?? "Several agents", stack: true }];
      crew.forEach((member, row) => {
        const top = y + row * (SUB_H + ROW);
        const mid = top + SUB_H / 2;
        nodes.push({ id: `m${index}w${row}`, step: index, name: member.name, kind: "agent", x: x2, y: top, w: W2, h: SUB_H, main: false, stack: member.stack, note: member.stack ? many(stage.count) : undefined });
        edges.push({ id: `b${index}-${row}`, d: `M${x + W} ${y + H / 2} H${x + W + SIDE / 2} V${mid} H${x2}`, step: index, when: 2 });
      });
      tall = Math.max(H, crew.length * (SUB_H + ROW) - ROW);
    } else if (stage.kind === "pair") {
      main(stage.a, "agent");
      nodes.push({ id: `m${index}w0`, step: index, name: stage.b, kind: "checker", x: x2, y, w: W2, h: SUB_H, main: false, note: returned(stage.back) });
      edges.push({ id: `d${index}`, d: `M${x + W} ${y + H * 0.32} H${x2 - 8}`, step: index, when: 1, arrow: true });
      edges.push({ id: `u${index}`, d: `M${x2} ${y + H * 0.68} H${x + W + 8}`, step: index, when: 1, arrow: true, back: true });
    } else {
      main(stage.name, stage.kind === "gate" ? "person" : stage.kind === "code" ? "code" : "agent");
      if (step.choices?.some((choice) => choice.ends)) {
        edges.push({ id: `x${index}`, d: `M${x + W} ${y + H / 2} H${x2 - 2}`, step: -1, when: 0, back: true });
        stops.push({ id: `x${index}`, x: x2 + 48, y: y + H / 2 - 11 });
      }
    }
    from = y + H;
    y += tall + STEP;
  });

  return { nodes, edges, stops, caps, tags: [] as Tag[], width: x2 + W2 + PADX + 10, height: y - STEP + 18 };
}

function layout(steps: Step[], size: Size) {
  const { COL, W, H, SUB_H, INDENT } = size;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const stops: Stop[] = [];
  const tags: Tag[] = [];
  let deepest = 0;
  const below = (row: number) => TOP + H + DROP + row * (SUB_H + GAP);

  steps.forEach((step, index) => {
    const x = PAD + index * COL;
    const { stage } = step;
    const main = (name: string, kind: Kind) => nodes.push({ id: `m${index}`, step: index, name, kind, x, y: TOP, w: W, h: H, main: true });
    if (index > 0) edges.push({ id: `in${index}`, d: `M${x - (COL - W) + 2} ${TOP + H / 2} H${x - 9}`, step: index, when: 0, arrow: true });
    const gives = index > 0 ? steps[index - 1].gives : undefined;
    if (gives) tags.push({ id: `t${index}`, step: index, x: x - (COL - W) / 2, y: TOP + H / 2 - 22, text: gives });

    if (stage.kind === "fan") {
      main(stage.lead, stage.checks ? "checker" : "lead");
      const named = stage.workers.filter(Boolean);
      const crew = named.length ? named.map((name) => ({ name, stack: false })) : [{ name: stage.group ?? "Several agents", stack: true }];
      crew.forEach((member, row) => {
        const y = below(row);
        const mid = y + SUB_H / 2;
        nodes.push({ id: `m${index}w${row}`, step: index, name: member.name, kind: "agent", x: x + INDENT, y, w: W - INDENT, h: SUB_H, main: false, stack: member.stack, note: member.stack ? many(stage.count) : undefined });
        edges.push({ id: `b${index}-${row}`, d: `M${x + 11} ${TOP + H} V${mid - 9} Q${x + 11} ${mid} ${x + 20} ${mid} H${x + INDENT}`, step: index, when: 2 });
      });
      deepest = Math.max(deepest, crew.length);
    } else if (stage.kind === "pair") {
      main(stage.a, "agent");
      const y = below(0);
      nodes.push({ id: `m${index}w0`, step: index, name: stage.b, kind: "checker", x, y, w: W, h: SUB_H, main: false, note: returned(stage.back) });
      edges.push({ id: `d${index}`, d: `M${x + W * 0.34} ${TOP + H} V${y - 9}`, step: index, when: 1, arrow: true });
      edges.push({ id: `u${index}`, d: `M${x + W * 0.66} ${y} V${TOP + H + 9}`, step: index, when: 1, arrow: true, back: true });
      deepest = Math.max(deepest, 1);
    } else {
      main(stage.name, stage.kind === "gate" ? "person" : stage.kind === "code" ? "code" : "agent");
      if (step.choices?.some((choice) => choice.ends)) {
        const y = below(0);
        edges.push({ id: `x${index}`, d: `M${x + W / 2} ${TOP + H} V${y - 2}`, step: -1, when: 0, back: true });
        stops.push({ id: `x${index}`, x: x + W / 2, y });
        deepest = Math.max(deepest, 1);
      }
    }
  });

  const width = PAD * 2 + (steps.length - 1) * COL + W;
  const height = TOP + H + (deepest ? DROP + deepest * (SUB_H + GAP) - GAP : 0) + PAD;
  const caps: Cap[] = steps.map((_, index) => ({ x: PAD + index * COL, y: 12 }));
  return { nodes, edges, stops, caps, tags, width, height };
}

type State = "idle" | "busy" | "done";

function nodeState(node: Node, step: Step, at: number, half: boolean, finished: boolean): State {
  if (finished || node.step < at) return "done";
  if (node.step > at) return "idle";
  const { stage } = step;
  if (stage.kind === "fan") {
    if (node.main) return stage.checks && !half ? "idle" : "busy";
    return half ? "done" : "busy";
  }
  if (stage.kind === "pair") return node.main ? (half ? "done" : "busy") : half ? "busy" : "idle";
  return "busy";
}

// Who holds the work right now: the card the token sits on.
function holderOf(step: Step, at: number, half: boolean) {
  const { stage } = step;
  if (stage.kind === "pair") return half ? `m${at}w0` : `m${at}`;
  if (stage.kind === "fan" && stage.checks && !half) return `m${at}w0`;
  return `m${at}`;
}

function edgeState(edge: Edge, at: number, half: boolean, finished: boolean): State {
  if (edge.step < 0) return "idle";
  if (finished || edge.step < at) return "done";
  if (edge.step > at) return "idle";
  if (edge.when === 2) return "busy";
  if (edge.when === 0) return half ? "done" : "busy";
  return half ? "busy" : "idle";
}

const KEY: Kind[] = ["lead", "agent", "checker", "code", "person"];

// A click on a card lands on the half of its step where that card is the one working.
function secondHalf(node: Node, step: Step) {
  const { stage } = step;
  if (stage.kind === "pair") return !node.main;
  return stage.kind === "fan" && !!stage.checks && node.main;
}

// What a card on the graph does, said for someone who pressed it to find out.
function explain(node: Node, step: Step) {
  const { stage } = step;
  if (stage.kind === "fan") {
    if (node.main) return "Splits the job into parts, hands each part to another agent, then gathers what comes back.";
    return node.stack ? `${stage.count ?? "Several"} copies of the same agent, each given one part of the job, all working at the same moment.` : `Does the ${node.name.toLowerCase()} part while the others do theirs, at the same moment.`;
  }
  if (stage.kind === "pair") {
    if (node.main) return "Does the making, then does it again for whatever the checker sends back.";
    return stage.back ? `Judges every piece and sends the weak ones back to be redone. In this example run it sent ${stage.back} back.` : "Judges every piece and sends the weak ones back to be redone.";
  }
  return step.does;
}

type Props = {
  id: string; steps: Step[]; at: number; half: boolean; finished: boolean; calm: boolean; scale: GraphSize; track: React.RefObject<HTMLDivElement>;
  cue: boolean; // nothing has run yet: say how to run it
  onPick: (step: number, second: boolean) => void;
  onStep: (by: 1 | -1) => void;
};

export default function FlowGraph({ id, steps, at, half, finished, calm, scale, track, cue, onPick, onStep }: Props) {
  const uid = useId().replace(/:/g, "");
  const tall = scale === "small";
  const wrap = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(1100);
  useLayoutEffect(() => {
    const element = wrap.current;
    if (!element) return;
    setRoom(element.clientWidth);
    const watch = new ResizeObserver(() => setRoom(element.clientWidth));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  const size = useMemo(() => (tall ? SMALL : fit(room, steps.length)), [tall, room, steps.length]);
  const { nodes, edges, stops, caps, tags, width, height } = useMemo(() => (tall ? layoutTall(steps, size) : layout(steps, size)), [steps, size, tall]);
  const holder = finished ? null : holderOf(steps[at], at, half);

  // The card someone pressed, explained in a small card beside it, in the opposite colours to
  // the page so it reads as something on top. It follows its card while
  // the page moves, and goes away once the run has moved on to another step.
  const [openId, setOpenId] = useState<string | null>(null);
  const open = nodes.find((node) => node.id === openId) ?? null;
  const card = useRef<HTMLDivElement>(null);
  const reached = useRef(false);
  const [spot, setSpot] = useState<{ left: number; top: number; up: boolean } | null>(null);
  const close = () => setOpenId(null);
  useEffect(() => {
    if (!open) return;
    if (!finished && open.step === at) reached.current = true;
    else if (reached.current) setOpenId(null);
  }, [open, at, finished]);
  useLayoutEffect(() => {
    if (!openId || tall) return;
    const place = () => {
      const anchor = wrap.current?.querySelector<HTMLElement>(`[data-node="${openId}"]`)?.getBoundingClientRect();
      const box = card.current;
      if (!anchor || !box) return;
      const left = Math.max(12, Math.min(window.innerWidth - box.offsetWidth - 12, anchor.left + anchor.width / 2 - box.offsetWidth / 2));
      const up = anchor.bottom + 14 + box.offsetHeight > window.innerHeight - 12 && anchor.top - 14 - box.offsetHeight > 70;
      setSpot({ left, top: up ? anchor.top - 14 - box.offsetHeight : anchor.bottom + 14, up });
    };
    place();
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [openId, tall, at, half]);
  useEffect(() => {
    if (!openId) return;
    const key = (event: KeyboardEvent) => event.key === "Escape" && setOpenId(null);
    const press = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".gnote, .gnode-hit")) setOpenId(null);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", press);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", press);
    };
  }, [openId]);
  const gets = open && open.step > 0 ? steps[open.step - 1].gives : undefined;
  const gives = open ? steps[open.step].gives : undefined;

  return (
    <div className="graph-wrap" ref={wrap}>
      <ul className="graph-key">
        {KEY.map((kind) => (
          <li key={kind}>
            <span className="glyph" data-kind={kind} aria-hidden="true" />
            {KIND_LABEL[kind]}
          </li>
        ))}
        <li>
          <span className="graph-key-line" aria-hidden="true" />
          Work moving
        </li>
      </ul>
      <LayoutGroup id={id}>
        <motion.div
          className="graph"
          data-size={tall ? "small" : size.W >= 200 ? "large" : "mid"}
          ref={track}
          layoutScroll
          tabIndex={0}
          role="group"
          aria-label="The run, drawn as a graph. Press a step to jump to it, or use the left and right arrow keys."
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            onStep(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          <div className="graph-canvas" style={{ width, height }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
              <defs>
                {(["idle", "busy", "done"] as const).map((state) => (
                  <marker key={state} id={`${uid}-${state}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" className="gmark" data-state={state} />
                  </marker>
                ))}
              </defs>
              {edges.map((edge) => {
                const state = edgeState(edge, at, half, finished);
                return (
                  <path
                    key={edge.id}
                    d={edge.d}
                    className="gedge"
                    data-state={state}
                    data-back={edge.back || undefined}
                    data-reverse={(edge.when === 2 && half) || undefined}
                    markerEnd={edge.arrow ? `url(#${uid}-${state})` : undefined}
                  />
                );
              })}
            </svg>

            {steps.map((step, index) => (
              <button key={step.title} type="button" tabIndex={-1} className="gcap" data-on={!finished && index === at} style={{ left: caps[index].x, top: caps[index].y }} onClick={() => onPick(index, false)}>
                <b>{index + 1}</b>
                {step.label}
                {tall && index > 0 && steps[index - 1].gives && <span className="gcap-gets">gets {steps[index - 1].gives}</span>}
              </button>
            ))}

            {tags.map((tag) => (
              <span key={tag.id} className="gtag" data-on={finished || tag.step <= at} style={{ left: tag.x, top: tag.y }}>
                {tag.text}
              </span>
            ))}

            {stops.map((stop) => (
              <span key={stop.id} className="gstop" style={{ left: stop.x, top: stop.y }}>
                Can stop here
              </span>
            ))}

            <ul className="gnodes">
              {nodes.map((node) => {
                const state = nodeState(node, steps[at], at, half, finished);
                return (
                  <li
                    key={node.id}
                    className="gnode"
                    data-kind={node.kind}
                    data-state={state}
                    data-stack={node.stack || undefined}
                    data-holder={node.id === holder}
                    data-node={node.id}
                    data-open={node.id === openId || undefined}
                    style={{ left: node.x, top: node.y, width: node.w, height: node.h }}
                  >
                    <span className="glyph" data-kind={node.kind} aria-hidden="true" />
                    <strong>{node.name}</strong>
                    <small>{node.stack ? node.note : state === "busy" ? "Working" : state === "done" && node.note ? node.note : KIND_LABEL[node.kind]}</small>
                    {node.id === holder && (
                      <motion.span layoutId="work" className="work-token" aria-hidden="true" transition={calm ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 26 }} />
                    )}
                    <button type="button" className="gnode-hit" aria-label={`Step ${node.step + 1}, ${node.name}`} aria-current={node.id === holder ? "step" : undefined}
                      aria-expanded={node.id === openId}
                      onClick={() => {
                        reached.current = !finished && node.step === at;
                        setSpot(null);
                        setOpenId(node.id === openId ? null : node.id);
                        onPick(node.step, secondHalf(node, steps[node.step]));
                      }}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </LayoutGroup>
      {cue && (
        <p className="graph-cue" aria-hidden="true">
          Scroll down, or press any card to see what it does
        </p>
      )}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key={open.id}
              ref={card}
              className="gnote v4"
              data-theme={wrap.current?.closest<HTMLElement>(".v4")?.dataset.theme === "dark" ? "light" : "dark"}
              data-kind={open.kind}
              data-sheet={tall || undefined}
              role="dialog"
              aria-label={`${open.name}, explained`}
              style={tall ? undefined : { left: spot?.left ?? 0, top: spot?.top ?? 0, visibility: spot ? "visible" : "hidden", transformOrigin: spot?.up ? "50% 100%" : "50% 0%" }}
              initial={calm ? false : tall ? { opacity: 0, y: 60 } : { opacity: 0, scale: 0.6, y: spot?.up ? 18 : -18, rotate: -2.5 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              exit={calm ? { opacity: 0 } : tall ? { opacity: 0, y: 40, transition: { duration: 0.18 } } : { opacity: 0, scale: 0.85, transition: { duration: 0.14 } }}
              transition={{ type: "spring", stiffness: 380, damping: 22, mass: 0.8 }}
            >
              <p className="gnote-kind">
                <span className="glyph" data-kind={open.kind} aria-hidden="true" />
                {KIND_LABEL[open.kind]}
                <span className="gnote-step">
                  Step {open.step + 1}, {steps[open.step].label}
                </span>
              </p>
              <strong className="gnote-name v4-display">{open.name}</strong>
              <p className="gnote-does">{explain(open, steps[open.step])}</p>
              {(gets || gives) && (
                <dl className="gnote-flow">
                  {gets && (
                    <div>
                      <dt>Gets</dt>
                      <dd>{gets}</dd>
                    </div>
                  )}
                  {gives && (
                    <div>
                      <dt>Hands over</dt>
                      <dd>{gives}</dd>
                    </div>
                  )}
                </dl>
              )}
              <p className="gnote-why">{KIND_WHY[open.kind]}</p>
              <button type="button" className="gnote-close" aria-label="Close" onClick={close}>
                <span aria-hidden="true">×</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
