import React, { useEffect, useState } from "react";
import { Bot, Check, User } from "lucide-react";

// A workflow diagram the visitor can run. Each agent is a short line of steps;
// where a person decides in real life, the run pauses and the visitor decides.

type Choice = { label: string; ends?: string };
type Step = { title: string; does: string; who: "agent" | "person"; ask?: string; choices?: Choice[] };
type Flow = { id: string; tab: string; name: string; about: string; steps: Step[]; done: string };

const FLOWS: Flow[] = [
  {
    id: "ads",
    tab: "Ads",
    name: "Gushwork Ads",
    about: "Runs Meta ads for industrial businesses. Agents do the research and the making; people sign off at the points that matter.",
    steps: [
      { who: "agent", title: "Research the business", does: "Several agents study the client's site, its buyers and its competitors." },
      { who: "person", title: "Our team checks it", does: "Someone on our team confirms the research before anything is made." },
      { who: "agent", title: "Plan the angles", does: "Proposes more angles than are needed, so a person can pick the strongest." },
      { who: "agent", title: "Make the ads", does: "Writes the copy and makes the picture. A second agent critiques each ad and sends weak ones back." },
      {
        who: "person",
        title: "Client approves",
        does: "Nothing goes out until the client says yes.",
        ask: "You are the client. Happy with the ad?",
        choices: [{ label: "Approve it" }, { label: "Ask for changes", ends: "Sent back with your notes. The agent redrafts and asks again." }],
      },
    ],
    done: "Approved. The ads are drafted and ready to launch.",
  },
  {
    id: "sales",
    tab: "Sales rep",
    name: "An AI sales rep",
    about: "Follows up every lead a client gets, by phone and email, in the client's own name.",
    steps: [
      { who: "agent", title: "A lead arrives", does: "Checks the enquiry is real and reachable, and works out the lead's time zone." },
      { who: "agent", title: "Call", does: "Rings in the lead's own morning or evening, speaking as the client." },
      { who: "agent", title: "Email if no answer", does: "Follows up by email while calls are not connecting, and reads the replies." },
      {
        who: "person",
        title: "The lead answers",
        does: "What they say decides how the thread ends.",
        ask: "You are the lead. What do you say?",
        choices: [
          { label: "Tuesday 3pm works" },
          { label: "Not interested", ends: "Closed politely. The agent stops there." },
          { label: "Stop contacting me", ends: "Opted out. That number and email are not contacted again." },
        ],
      },
      { who: "agent", title: "Hand over", does: "Confirms the time and passes the lead to the client with the full record." },
    ],
    done: "The client has a warm lead, a time, and everything that was said.",
  },
  {
    id: "keywords",
    tab: "Keyword research",
    name: "Keyword research that plans itself",
    about: "Works out which searches a client's pages should go after, with no person in the run.",
    steps: [
      { who: "agent", title: "Ground in the business", does: "Learns what the client sells and who buys it, from its site and what it has told us." },
      { who: "agent", title: "Plan the research", does: "A planner agent splits the work into lanes, each chasing a different angle." },
      { who: "agent", title: "Discover in parallel", does: "The lanes hunt at once, from seed ideas, live search results and competitors, sharing one memory." },
      { who: "agent", title: "Grade every keyword", does: "Keeps what is relevant and winnable. If the run falls short, it goes round again." },
      { who: "agent", title: "Turn keywords into pages", does: "Groups what is left into the pages the client should build." },
    ],
    done: "A plan of which page goes after which search.",
  },
];

const STEP_MS = 1100;

export default function AgentFlow() {
  const [flowIndex, setFlowIndex] = useState(0);
  const [at, setAt] = useState(-1); // -1 = not started
  const [result, setResult] = useState<string | null>(null);
  const flow = FLOWS[flowIndex];
  const step = at >= 0 ? flow.steps[at] : null;
  const waiting = !!step?.choices && !result;
  const finished = result !== null;
  const completed = finished && result === flow.done;

  useEffect(() => {
    if (at < 0 || finished || !step || step.choices) return;
    const timer = window.setTimeout(() => {
      if (at === flow.steps.length - 1) setResult(flow.done);
      else setAt(at + 1);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [at, finished, step, flow]);

  const pick = (index: number) => {
    setFlowIndex(index);
    setAt(-1);
    setResult(null);
  };
  const run = () => {
    setResult(null);
    setAt(0);
    if (navigator.vibrate) navigator.vibrate(8);
  };
  const choose = (choice: Choice) => {
    if (choice.ends) setResult(choice.ends);
    else if (at === flow.steps.length - 1) setResult(flow.done); // the decision was the last step
    else setAt(at + 1);
  };

  const stateOf = (index: number) => {
    if (at < 0) return "idle";
    if (index < at || (completed && index === at)) return "done";
    if (index === at) return finished ? "stopped" : "active";
    return "idle";
  };

  return (
    <div className="v4-agents">
      <div className="v4-tabs" role="tablist" aria-label="Agents">
        {FLOWS.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={index === flowIndex}
            className="v4-tab"
            onClick={() => pick(index)}
          >
            {entry.tab}
          </button>
        ))}
      </div>

      <p className="v4-about">
        <strong>{flow.name}.</strong> {flow.about}
      </p>

      <ol className="v4-flow" style={{ ["--steps" as string]: flow.steps.length }}>
        {flow.steps.map((entry, index) => {
          const state = stateOf(index);
          return (
            <li key={entry.title} className="v4-node" data-state={state} data-who={entry.who}>
              <span className="v4-node-dot" aria-hidden="true">
                {state === "done" ? <Check size={18} /> : entry.who === "person" ? <User size={18} /> : <Bot size={18} />}
              </span>
              <span className="v4-node-body">
                <span className="v4-node-who">{entry.who === "person" ? "A person" : "The agent"}</span>
                <span className="v4-node-title">{entry.title}</span>
                <span className="v4-node-does">{entry.does}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="v4-controls" aria-live="polite">
        {at < 0 && (
          <button type="button" className="v4-run" onClick={run}>
            Run this agent
          </button>
        )}
        {at >= 0 && !waiting && !finished && <p className="v4-status">Working: {step?.title.toLowerCase()}…</p>}
        {waiting && step && (
          <>
            <p className="v4-status">{step.ask}</p>
            <div className="v4-choices">
              {step.choices!.map((choice) => (
                <button key={choice.label} type="button" className="v4-run" onClick={() => choose(choice)}>
                  {choice.label}
                </button>
              ))}
            </div>
          </>
        )}
        {finished && (
          <>
            <p className="v4-status v4-status-done">{result}</p>
            <button type="button" className="v4-again" onClick={run}>
              Run it again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
