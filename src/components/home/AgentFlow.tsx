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
    about: "Runs Meta ads for industrial businesses, with the owner signing off before anything goes out.",
    steps: [
      { who: "agent", title: "Research the business", does: "Reads the company's site and works out what it sells, and to whom." },
      { who: "agent", title: "Draft the ads", does: "Writes the copy and makes the creative." },
      {
        who: "person",
        title: "Owner approves",
        does: "Nothing runs until the owner says yes.",
        ask: "You are the owner. Happy with the ad?",
        choices: [{ label: "Approve it" }, { label: "Ask for changes", ends: "Sent back. The agent redrafts and asks again." }],
      },
      { who: "agent", title: "Go live", does: "Launches the campaign." },
    ],
    done: "The ad is live.",
  },
  {
    id: "sales",
    tab: "Sales rep",
    name: "An AI sales rep",
    about: "Follows up every new lead in the client's name, and passes on the ones who are interested.",
    steps: [
      { who: "agent", title: "New lead comes in", does: "An enquiry lands for the client." },
      { who: "agent", title: "Reach out", does: "Calls or emails the lead, speaking as the client." },
      {
        who: "person",
        title: "Lead replies",
        does: "The agent reads the reply and decides what to do next.",
        ask: "You are the lead. What do you say?",
        choices: [{ label: "Send me a quote" }, { label: "Not interested", ends: "Marked as not interested. The agent stops there." }],
      },
      { who: "agent", title: "Hand over", does: "Passes the lead to the owner with the conversation so far." },
    ],
    done: "The owner has a warm lead and the full conversation.",
  },
  {
    id: "keywords",
    tab: "Keyword research",
    name: "Keyword research that plans itself",
    about: "Works out which searches a client's pages should go after.",
    steps: [
      { who: "agent", title: "Understand the business", does: "Learns what the client makes and who buys it." },
      { who: "agent", title: "Collect searches", does: "Gathers what those buyers type into search." },
      { who: "agent", title: "Pick the ones worth it", does: "Keeps the searches the client can realistically win." },
      { who: "agent", title: "Plan the pages", does: "Decides which page should target which search." },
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
                <span className="v4-node-who">{entry.who === "person" ? "A person decides" : "The agent"}</span>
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
