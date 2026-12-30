import React, { useId, useMemo } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { KIND_LABEL, type Kind, type Step } from "./flows";

// One run drawn as a node graph. On a wide screen the steps sit on a main line, left to
// right, joined by arrows, and whoever works under a step hangs below it. On a phone the line
// runs top to bottom instead, with the helpers beside their step, so the whole run fits the
// width of the screen. Helpers are: the agents a lead hands work to, on
// branches, or a checker in a loop with the agent it checks. A step where a person can
// stop the run has a dashed way out. Lines the work is moving along are dashed and moving.

// Sizes for a wide screen and for a phone. COL is one step.
const SIZES = {
  large: { COL: 290, W: 228, H: 78, SUB_H: 64, INDENT: 36 },
  mid: { COL: 190, W: 152, H: 56, SUB_H: 48, INDENT: 26 },
  small: { COL: 150, W: 128, H: 50, SUB_H: 50, INDENT: 18 },
};
// The phone drawing: a column of steps, helpers to the right of each.
const TALL = { PADX: 12, TOP: 30, SIDE: 26, W2: 116, STEP: 44, ROW: 8, LINE: 16 };
export type GraphSize = keyof typeof SIZES;
type Size = (typeof SIZES)[GraphSize];
const PAD = 22;
const TOP = 44; // room for the step's caption
const DROP = 30; // from the main line down to whoever hangs below
const GAP = 12;

type Node = { id: string; step: number; name: string; kind: Kind; x: number; y: number; w: number; h: number; main: boolean; stack?: boolean };
// when: 0 in the first half of the step, 1 in the second, 2 through both (down, then back up)
type Edge = { id: string; d: string; step: number; when: 0 | 1 | 2; arrow?: boolean; back?: boolean };
type Stop = { id: string; x: number; y: number };
type Cap = { x: number; y: number };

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
        nodes.push({ id: `m${index}w${row}`, step: index, name: member.name, kind: "agent", x: x2, y: top, w: W2, h: SUB_H, main: false, stack: member.stack });
        edges.push({ id: `b${index}-${row}`, d: `M${x + W} ${y + H / 2} H${x + W + SIDE / 2} V${mid} H${x2}`, step: index, when: 2 });
      });
      tall = Math.max(H, crew.length * (SUB_H + ROW) - ROW);
    } else if (stage.kind === "pair") {
      main(stage.a, "agent");
      nodes.push({ id: `m${index}w0`, step: index, name: stage.b, kind: "checker", x: x2, y, w: W2, h: SUB_H, main: false });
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

  return { nodes, edges, stops, caps, width: x2 + W2 + PADX + 10, height: y - STEP + 18 };
}

function layout(steps: Step[], size: Size) {
  const { COL, W, H, SUB_H, INDENT } = size;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const stops: Stop[] = [];
  let deepest = 0;
  const below = (row: number) => TOP + H + DROP + row * (SUB_H + GAP);

  steps.forEach((step, index) => {
    const x = PAD + index * COL;
    const { stage } = step;
    const main = (name: string, kind: Kind) => nodes.push({ id: `m${index}`, step: index, name, kind, x, y: TOP, w: W, h: H, main: true });
    if (index > 0) edges.push({ id: `in${index}`, d: `M${x - (COL - W) + 2} ${TOP + H / 2} H${x - 9}`, step: index, when: 0, arrow: true });

    if (stage.kind === "fan") {
      main(stage.lead, stage.checks ? "checker" : "lead");
      const named = stage.workers.filter(Boolean);
      const crew = named.length ? named.map((name) => ({ name, stack: false })) : [{ name: stage.group ?? "Several agents", stack: true }];
      crew.forEach((member, row) => {
        const y = below(row);
        const mid = y + SUB_H / 2;
        nodes.push({ id: `m${index}w${row}`, step: index, name: member.name, kind: "agent", x: x + INDENT, y, w: W - INDENT, h: SUB_H, main: false, stack: member.stack });
        edges.push({ id: `b${index}-${row}`, d: `M${x + 11} ${TOP + H} V${mid - 9} Q${x + 11} ${mid} ${x + 20} ${mid} H${x + INDENT}`, step: index, when: 2 });
      });
      deepest = Math.max(deepest, crew.length);
    } else if (stage.kind === "pair") {
      main(stage.a, "agent");
      const y = below(0);
      nodes.push({ id: `m${index}w0`, step: index, name: stage.b, kind: "checker", x, y, w: W, h: SUB_H, main: false });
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
  return { nodes, edges, stops, caps, width, height };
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

type Props = {
  id: string; steps: Step[]; at: number; half: boolean; finished: boolean; calm: boolean; scale: GraphSize; track: React.RefObject<HTMLDivElement>;
  cue: boolean; // nothing has run yet: say how to run it
  onPick: (step: number, second: boolean) => void;
  onStep: (by: 1 | -1) => void;
};

export default function FlowGraph({ id, steps, at, half, finished, calm, scale, track, cue, onPick, onStep }: Props) {
  const size = SIZES[scale];
  const uid = useId().replace(/:/g, "");
  const tall = scale === "small";
  const { nodes, edges, stops, caps, width, height } = useMemo(() => (tall ? layoutTall(steps, size) : layout(steps, size)), [steps, size, tall]);
  const holder = finished ? null : holderOf(steps[at], at, half);

  return (
    <div className="graph-wrap">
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
          data-size={scale}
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
              </button>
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
                    style={{ left: node.x, top: node.y, width: node.w, height: node.h }}
                  >
                    <span className="glyph" data-kind={node.kind} aria-hidden="true" />
                    <strong>{node.name}</strong>
                    <small>{node.stack ? "Several at once" : state === "busy" ? "Working" : KIND_LABEL[node.kind]}</small>
                    {node.id === holder && (
                      <motion.span layoutId="work" className="work-token" aria-hidden="true" transition={calm ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 26 }} />
                    )}
                    <button type="button" className="gnode-hit" aria-label={`Step ${node.step + 1}, ${node.name}`} aria-current={node.id === holder ? "step" : undefined} onClick={() => onPick(node.step, secondHalf(node, steps[node.step]))} />
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </LayoutGroup>
      {cue && (
        <p className="graph-cue" aria-hidden="true">
          Scroll down, or press any step
        </p>
      )}
    </div>
  );
}
