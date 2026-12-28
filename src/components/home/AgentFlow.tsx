import React, { Suspense, lazy, useEffect, useState } from "react";
import type { Shape, Stage, StoneState } from "./AgentScene";

// The agents, as a scene the visitor can run. Each step says what shape it has
// (one agent, a lead with workers, two agents in a loop, or a person at a gate);
// where a person decides in real life, the run pauses and the visitor decides.

type Choice = { label: string; ends?: string };
type Step = {
  title: string;
  label: string;
  stage: Stage;
  ms?: number;
  does: string;
  who: "agent" | "person";
  uses?: string; // what this step reads or calls
  makes?: string; // what comes out of it
  guard?: string; // the careful part
  ask?: string;
  choices?: Choice[];
};

type Flow = { id: string; tab: string; name: string; shape: Shape; status?: string; about: string; team: string[]; steps: Step[]; done: string; care: string[] };

const solo = (name: string): Stage => ({ kind: "solo", name });
const code = (name: string): Stage => ({ kind: "code", name });
const gate = (name: string): Stage => ({ kind: "gate", name });
const pair = (a: string, b: string): Stage => ({ kind: "pair", a, b });
const fan = (lead: string, workers: string[], group?: string): Stage => ({ kind: "fan", lead, workers, group });
const FAN_MS = 2500;
const PAIR_MS = 2200;

// Each system as it really runs, in plain words. No client names, vendors or internal figures.
const FLOWS: Flow[] = [
  {
    id: "sdr",
    team: ["One voice agent calls. A second agent reads what happened.", "An agent proposes the next move, and plain code checks it before anything is sent.", "People switch it live, and take over the moment a lead is interested."],
    shape: "loop",
    tab: "Sales rep",
    name: "AI sales rep",
    about: "Follows up every new lead a business gets, by phone and email in the business's own name, until a person takes over, the lead says no, or every step has been tried.",
    done: "Handed over. The client's team has a warm lead, what was said, and when to call.",
    care: [
      "Calling law is written as code: hours, holidays and limits depend on where the lead is.",
      "The model proposes, code decides. Fixed rules take over if the model is unavailable.",
      "A hang-up with no words is not a conversation, and voicemail is not a pickup.",
      "One opt-out stops both phone and email.",
      "Every lead shows why it was or was not contacted.",
    ],
    steps: [
      { title: "Set up the client", label: "Setup", stage: solo("Drafter"), who: "agent", does: "Drafts the business profile, the call script, the email rules and the contact sequence.", uses: "the client's profile and sample leads", makes: "a setup our team approves part by part" },
      { title: "Rehearse, then go live", label: "Go live", stage: gate("Our team"), who: "person", does: "Every step is planned and recorded, but nothing reaches a lead until a person switches it on.", uses: "a setup checklist", makes: "a dry run of the whole journey", ask: "The rehearsal looks right. Switch it live?", choices: [{ label: "Switch it live" }, { label: "Keep rehearsing", ends: "Still in rehearsal. Nothing has reached a real lead." }] },
      { title: "Take in leads", label: "Intake", stage: code("Intake"), who: "agent", does: "Pulls in new leads and skips spam, no-contact and out-of-scope ones.", uses: "the lead source", makes: "an accepted lead, or a skip with its reason", guard: "Every skip is written down in plain words." },
      { title: "Enrich and prepare", label: "Enrich", stage: code("Enrich"), who: "agent", does: "Works out the phone line, country, time zone and whether the email is real, then writes the short phrase used to mention the enquiry.", uses: "phone and email lookups, the form answers", makes: "a contact-ready lead" },
      { title: "Plan the sequence", label: "Plan", stage: code("Scheduler"), who: "agent", does: "Merges duplicates, checks the service area, and schedules calls and emails in the lead's local time.", uses: "the approved sequence and calling rules", makes: "a dated contact plan" },
      { title: "Call", label: "Call", stage: solo("Caller"), who: "agent", does: "Checks legal hours, holidays, call limits and do-not-call lists, then dials and talks.", uses: "a voice calling service", makes: "a recording and a transcript", guard: "If a call must wait for legal hours, the email goes first." },
      { title: "Read the call", label: "Read", stage: solo("Reader"), who: "agent", does: "Sorts what happened: picked up, voicemail, busy, declined, phone menu, call screen. Real conversations get read for intent.", uses: "the call result and transcript", makes: "an outcome, the intent, a callback time", guard: "Someone else answering does not count as reaching the lead." },
      { title: "Decide the next move", label: "Decide", stage: pair("Proposer", "Rule gate"), ms: PAIR_MS, who: "agent", does: "An agent proposes what to do after a real conversation or reply. Code checks every proposal before anything happens.", uses: "the lead's full history", makes: "a decision with its reason" },
      { title: "Email and answer replies", label: "Email", stage: pair("Writer", "Checker"), ms: PAIR_MS, who: "agent", does: "Writes emails, reads replies, answers questions and confirms a time.", uses: "an email service and the client's hours", makes: "a sent email or a reply in the thread", guard: "Checked for banned wording, private details, repeated answers and the opt-out line." },
      { title: "The lead answers", label: "Reply", stage: gate("The lead"), who: "person", does: "A real person decides what happens next.", ask: "The lead replied. What did they say?", choices: [{ label: "I'm interested" }, { label: "Stop contacting me", ends: "Stopped for good. Phone and email both end for this lead." }] },
      { title: "Hand to a person", label: "Hand over", stage: gate("Client's team"), who: "person", does: "Interested leads go to the client's team with what was said and when to call.", makes: "a hand-off note" },
      { title: "Close, report, audit", label: "Audit", stage: code("Auditor"), who: "agent", does: "Gives a final verdict, sends the full record back, and overnight re-checks every call against the rules it was placed under.", makes: "the full journey and a report of any misses" },
    ],
  },
  {
    id: "creative",
    team: ["One lead plans, then four specialists research at the same time.", "Angles, copy and pictures each have a maker and a critic who sends work back.", "People decide three times: the brief, the angles, the finished ads."],
    shape: "funnel",
    tab: "Image ads",
    name: "Creative agent",
    about: "Researches a business and its buyers, finds the strongest reasons to buy, and makes finished image ads in every size the ad platform needs.",
    done: "Approved. The ads are ready in every size.",
    care: [
      "It reads its own ads back: the letters in the finished image are compared with the approved copy.",
      "The real logo is never drawn by AI. The model leaves a space and code places the real file.",
      "A quote survives only if it appears in the source.",
      "A separate critic from another model family judges every picture, at phone-feed size.",
      "Rejections become standing rules that later research, copy and pictures read.",
    ],
    steps: [
      { title: "Brief", label: "Brief", stage: gate("Our team"), who: "person", does: "Staff pick the products or services to advertise and add notes.", makes: "a structured brief" },
      { title: "Listen to the client", label: "Listen", stage: solo("Listener"), who: "agent", does: "Pulls what the client has said and keeps it as checked facts.", uses: "calls, emails, lead notes and onboarding answers", makes: "client facts with their sources" },
      { title: "Research", label: "Research", stage: fan("Lead", ["Brand", "Buyer", "Offer", "Rivals"]), ms: FAN_MS, who: "agent", does: "A lead agent plans, then four specialists investigate at once.", uses: "the client's website and live search results", makes: "four research reports" },
      { title: "Merge and verify", label: "Verify", stage: pair("Merger", "Fact check"), ms: PAIR_MS, who: "agent", does: "Joins the findings into offers, buyers, buyer answers and the market, then checks quotes, figures and sources.", uses: "the saved source pages", makes: "a verified research record" },
      { title: "Find the angles", label: "Angles", stage: pair("Writer", "Critic"), ms: PAIR_MS, who: "agent", does: "Writes many angles, critiques, rewrites and scores them, then picks a varied set.", makes: "ranked angles with backups", guard: "Each must name a real pain, be concrete, and be understood by this buyer." },
      { title: "Pick", label: "Pick", stage: gate("Account manager"), who: "person", does: "A person chooses which angles to run.", ask: "Here are the ranked angles. Run the strongest?", choices: [{ label: "Run them" }, { label: "None are good enough", ends: "Back to research, with the reasons. Nothing gets made from weak angles." }] },
      { title: "Plan the campaign", label: "Campaign", stage: solo("Planner"), who: "agent", does: "Builds the ad sets, sizes the audience and drafts the lead form.", uses: "the ad platform's real estimates", makes: "ad sets, an audience and a lead form" },
      { title: "Write the words", label: "Words", stage: pair("Copywriter", "Judge"), ms: PAIR_MS, who: "agent", does: "Writes the ad copy, judges it and rewrites the weak lines.", makes: "approved copy", guard: "No unsupported claims, no repetition." },
      { title: "Choose a real photo", label: "Photo", stage: solo("Photo picker"), who: "agent", does: "Looks for the client's own photo that fits the ad.", uses: "the client's image library", makes: "a selected photo" },
      { title: "Draw", label: "Draw", stage: fan("Critic", ["", "", "", ""], "One artist per ad"), ms: FAN_MS, who: "agent", does: "One agent per ad draws, zooms in, edits and retries, several ads at once. The critic says keep, fix or redo.", uses: "an image model and editing tools", makes: "a finished square ad", guard: "It stops when redraws stop improving, and keeps the best version." },
      { title: "Fit every size", label: "Sizes", stage: code("Resizer"), who: "agent", does: "Redraws the kept square into the other three shapes. An agent steps in only if a size fails.", makes: "four sizes per ad" },
      { title: "Review and learn", label: "Review", stage: gate("Staff, then client"), who: "person", does: "The set is reviewed together for near-twins and off-brand ads, then people decide.", ask: "The ads are ready for review. Approve them?", choices: [{ label: "Approve" }, { label: "Reject one", ends: "Rejected. The reason becomes a standing rule every later ad reads." }] },
    ],
  },
  {
    id: "video",
    team: ["Almost every step is a maker with a checker behind it.", "The judge is never from the same model family as the writer.", "I watch the final cut, and my notes become rules."],
    shape: "line",
    tab: "Video ads",
    name: "Video agent",
    status: "A working prototype",
    about: "Turns what a business can prove about itself, plus its real photos and screens, into a short vertical video ad with voice, music and captions. The client films nothing.",
    done: "Approved. A finished vertical video ad.",
    care: [
      "The product is never invented. AI footage is only for context, and real product pixels go back over the frames.",
      "Every figure must be backed by the client's material or a named source.",
      "A model never ranks writing from its own family.",
      "Any failed measured check caps the score, however good the video looks.",
      "Feedback becomes code: repeated notes turn into rules that fail a plan before it renders.",
    ],
    steps: [
      { title: "Gather provable claims", label: "Claims", stage: code("Claims"), who: "agent", does: "Asks fixed questions about the business and saves the passages that back each answer.", uses: "the client's own material", makes: "a claims file" },
      { title: "Compete the openings", label: "Openings", stage: pair("Writer", "Blind judge"), ms: PAIR_MS, who: "agent", does: "Writes several openings and ranks them blind.", makes: "ranked openings", guard: "A cold reader retells the script, and a swap test asks whether a rival could run it." },
      { title: "Write the script and scenes", label: "Script", stage: solo("Scriptwriter"), who: "agent", does: "Plans each line, picture and movement.", uses: "the claims file and the chosen opening", makes: "a script and scene plan" },
      { title: "Review the script", label: "Script check", stage: pair("Reviewer", "Second pass"), ms: PAIR_MS, who: "agent", does: "Answers twenty questions before anything is rendered, twice and independently. It can block.", makes: "a pass, a fix list or a block", guard: "Code confirms every quoted line." },
      { title: "Match real pictures", label: "Pictures", stage: pair("Finder", "Visual judge"), ms: PAIR_MS, who: "agent", does: "Finds a real photo or screen for each line, then tests it for sharpness.", uses: "the client's image library and website", makes: "a picture per line" },
      { title: "Fill the gaps", label: "Footage", stage: solo("Footage"), who: "agent", does: "Makes background footage only where no real picture exists.", uses: "a video model and an image model", makes: "context clips" },
      { title: "Record the voice", label: "Voice", stage: pair("Voice", "Listener"), ms: PAIR_MS, who: "agent", does: "Picks a voice to suit the ad, records it, then listens back and compares the take with the script.", uses: "a voice model and a speech-to-text model", makes: "a voice track with word timings" },
      { title: "Assemble", label: "Assemble", stage: code("Editor"), who: "agent", does: "Times pictures, captions, music and effects to the spoken words.", makes: "the full timeline" },
      { title: "Render and measure", label: "Measure", stage: code("Checks"), who: "agent", does: "Renders, then measures safe zones, frozen frames, dark flashes, sharpness, loudness, claims and length.", makes: "a pass or fail report" },
      { title: "Judge as the buyer", label: "Judge", stage: pair("Judge", "Second judge"), ms: PAIR_MS, who: "agent", does: "Scores eight things: stop, clear, real, design, flow, sound, proof and ask. A third pass runs if the two disagree.", makes: "a scorecard" },
      { title: "Compare versions", label: "Versus", stage: solo("Versus"), who: "agent", does: "A blind side-by-side with the last accepted cut, asked twice with the sides swapped.", makes: "a better or worse verdict" },
      { title: "Final watch", label: "Final watch", stage: gate("Me"), who: "person", does: "I watch it and rule.", ask: "The video passed every check. Approve it?", choices: [{ label: "Approve" }, { label: "Send it back", ends: "Sent back. The note becomes a rule that fails the next plan before it renders." }] },
    ],
  },
  {
    id: "keywords",
    team: ["One planner sets the run, then one agent per product works in its own lane.", "Three agents write the grading rubric: intent, scope and a verifier who argues back.", "A critic checks borderline pages, and a second pass reopens lanes if too few survive."],
    shape: "lanes",
    tab: "Keyword research",
    name: "SEO keyword research",
    about: "Works out what a business's buyers search for and returns a ranked plan of which pages to build, each with its group of keywords.",
    done: "Delivered. A ranked plan of which page goes after which searches.",
    care: [
      "The agent proposes, governors dispose: budgets, limits and stop rules are code.",
      "The budget is split up front, with money held back for the final stages and a second pass.",
      "It survives crashes and resumes from checkpoints.",
      "It remembers past runs, so it does not repeat work.",
      "If it cannot find enough good pages, it says so.",
    ],
    steps: [
      { title: "Understand the business", label: "Understand", stage: solo("Reader"), who: "agent", does: "Reads the profile and onboarding calls for products, buyers, competitors and work that is out of scope.", uses: "the business profile and onboarding calls", makes: "an enriched profile" },
      { title: "Plan the run", label: "Plan", stage: solo("Planner"), who: "agent", does: "Decides which products or services to research, and in what order.", makes: "a research plan", guard: "A fixed plan takes over if the planner fails." },
      { title: "Research in lanes", label: "Lanes", stage: fan("Dispatcher", ["", "", "", "", "", ""], "One lane per product"), ms: FAN_MS, who: "agent", does: "One lane per product or service, several at once. Each finds buyer angles and starting keywords.", makes: "starting keywords" },
      { title: "Expand", label: "Expand", stage: solo("Expander"), who: "agent", does: "Grows the list from related terms, live results and competitors, and learns patterns from the winners.", uses: "a keyword database and live search results", makes: "a large pool of candidates", guard: "A lane stops early when it stops finding good keywords." },
      { title: "Filter cheaply", label: "Filter", stage: code("Filter"), who: "agent", does: "Removes duplicates, off-scope and too-hard terms before paying to grade anything.", makes: "a shortlist" },
      { title: "Grade", label: "Grade", stage: fan("Grader", ["Intent", "Scope", "Verifier"]), ms: FAN_MS, who: "agent", does: "Scores each keyword against a rubric written for this client by three agents: a buyer-intent scorer, a scope auditor and an adversarial verifier.", makes: "graded keywords" },
      { title: "Group", label: "Group", stage: code("Grouper"), who: "agent", does: "Groups keywords that bring up the same live results.", uses: "live search results", makes: "keyword groups" },
      { title: "Turn groups into pages", label: "Pages", stage: solo("Page maker"), who: "agent", does: "Picks a page type, writes a title, and merges pages that would compete with each other.", uses: "what already ranks", makes: "page candidates" },
      { title: "Score and prune", label: "Score", stage: solo("Scorer"), who: "agent", does: "Scores each page for fit and drops pages the client already ranks for.", uses: "the client's current rankings", makes: "scored pages" },
      { title: "Verify", label: "Verify", stage: pair("Checker", "Critic"), ms: PAIR_MS, who: "agent", does: "Strong pages pass, weak ones are cut, and borderline ones go to a critic.", makes: "verified pages" },
      { title: "Go back for more", label: "Second pass", stage: solo("Second pass"), who: "agent", does: "If there are too few good pages, it reopens the promising lanes using the budget held in reserve.", makes: "extra pages, or a flagged shortfall" },
      { title: "Deliver", label: "Deliver", stage: gate("Account manager"), who: "person", does: "The plan is ranked and handed to the account manager.", makes: "a ranked page plan" },
    ],
  },
  {
    id: "cost",
    team: ["No agents here: eight plain-code steps and one person.", "Three streams of cost meet in one ledger.", "It is on this page because agents are only worth building if you know what they cost."],
    shape: "streams",
    tab: "Cost tracker",
    name: "Cost tracker",
    about: "Shows what our AI page-building platform costs, by project, step and page, so the team can see where the money goes. There are no agents here: it is careful plumbing.",
    done: "Up to date. The team can see where every part of the spend went.",
    care: [
      "Self-healing: each run re-reads the whole window, so late or missed data corrects itself.",
      "One broken source cannot wipe good data.",
      "It shows what it does not know: unassigned spend is visible, and estimates are labelled.",
      "It needed no changes to the platform it measures.",
    ],
    steps: [
      { title: "Tag at the source", label: "Tag", stage: code("Labels"), who: "agent", does: "Each AI call is labelled with its project and step.", makes: "labelled usage" },
      { title: "Collect daily", label: "Collect", stage: code("Daily job"), who: "agent", does: "A scheduled job re-reads a rolling window of usage.", makes: "raw cost records" },
      { title: "Add outside costs", label: "Outside", stage: code("Sources"), who: "agent", does: "Pulls in the costs the main feed cannot see: keyword research, site reading, images and search.", uses: "databases, logs and service usage", makes: "the full set of costs" },
      { title: "Translate to plain steps", label: "Translate", stage: code("Step map"), who: "agent", does: "Maps technical job names to steps people recognise.", makes: "costs by readable step" },
      { title: "Price and reconcile", label: "Reconcile", stage: code("Pricing"), who: "agent", does: "Uses the reported cost where there is one, and scales estimates to match the real total.", makes: "reconciled costs, with estimates labelled" },
      { title: "Save to one ledger", label: "Ledger", stage: code("Ledger"), who: "agent", does: "Updates the records safely on every run.", makes: "one cost ledger" },
      { title: "Check for gaps", label: "Gaps", stage: code("Audit"), who: "agent", does: "Compares the true total with the sum of projects and steps.", makes: "a list of unassigned spend" },
      { title: "Show and drill down", label: "Dashboard", stage: code("Dashboard"), who: "agent", does: "Overall, then project, then step, then page, plus a spend log.", makes: "a dashboard" },
      { title: "Add fixed costs", label: "Fixed costs", stage: gate("A teammate"), who: "person", does: "Someone enters the company-wide costs and confirms. Their name is recorded.", makes: "the company cost view" },
    ],
  },
];

const STEP_MS = 1300;

// How a step is staffed, in words, for the list under the scene.
function staffing(stage: Stage) {
  if (stage.kind === "fan") return stage.group ? `${stage.group}, all at once` : `1 lead and ${stage.workers.length} agents at once`;
  if (stage.kind === "pair") return "2 agents in a loop";
  if (stage.kind === "gate") return "A person decides";
  if (stage.kind === "code") return "Plain code, no AI";
  return "1 agent";
}
function tally(steps: Step[]) {
  let agents = 0;
  let people = 0;
  let loops = 0;
  let plain = 0;
  for (const { stage } of steps) {
    if (stage.kind === "fan") agents += stage.group ? 2 : 1 + stage.workers.length; // a repeated role counts once
    else if (stage.kind === "pair") {
      agents += 2;
      loops += 1;
    }
    else if (stage.kind === "gate") people += 1;
    else if (stage.kind === "code") plain += 1;
    else if (stage.kind === "solo") agents += 1;
  }
  const say = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  return [
    say(steps.length, "step", "steps"),
    agents && say(agents, "agent role", "agent roles"),
    loops && say(loops, "review loop", "review loops"),
    plain && say(plain, "plain-code step", "plain-code steps"),
    people && say(people, "human step", "human steps"),
  ].filter(Boolean) as string[];
}
// Everyone on the board, by role, for screens too small to name them on the board itself.
const ROLES = [
  { kind: "lead", title: "Leads" },
  { kind: "agent", title: "Agents" },
  { kind: "checker", title: "Checkers" },
  { kind: "code", title: "Plain code" },
  { kind: "person", title: "People" },
] as const;
function roster(steps: Step[]) {
  const cast = new Map<string, Map<string, number[]>>();
  const note = (kind: string, name: string | undefined, index: number) => {
    if (!name) return; // some members of a group have no name of their own
    const names = cast.get(kind) ?? new Map<string, number[]>();
    names.set(name, [...(names.get(name) ?? []), index]);
    cast.set(kind, names);
  };
  steps.forEach(({ stage }, index) => {
    if (stage.kind === "fan") {
      note("lead", stage.lead, index);
      stage.workers.forEach((worker) => note("agent", worker, index));
      note("agent", stage.group, index);
    } else if (stage.kind === "pair") {
      note("agent", stage.a, index);
      note("checker", stage.b, index);
    } else if (stage.kind === "gate") note("person", stage.name, index);
    else if (stage.kind === "code") note("code", stage.name, index);
    else note("agent", stage.name, index);
  });
  return ROLES.flatMap((role) => {
    const names = cast.get(role.kind);
    return names ? [{ ...role, names: [...names].map(([name, at]) => ({ name, at })) }] : [];
  });
}
const AgentScene = lazy(() => import("./AgentScene"));

// The hero: the words on one side, the agent at work on the other.
export default function AgentFlow({ children }: { children?: React.ReactNode }) {
  const [flowIndex, setFlowIndex] = useState(0);
  const [at, setAt] = useState(-1); // -1 = not started
  const [result, setResult] = useState<string | null>(null);
  const [peek, setPeek] = useState<number | null>(null); // a station the visitor is pointing at
  const [openStep, setOpenStep] = useState<number | null>(null);
  const flow = FLOWS[flowIndex];
  const step = at >= 0 ? flow.steps[at] : null;
  const peeked = at < 0 && peek !== null ? flow.steps[peek] : null;
  const waiting = !!step?.choices && !result;
  const finished = result !== null;
  const completed = finished && result === flow.done;

  useEffect(() => {
    if (at < 0 || finished || !step || step.choices) return;
    const timer = window.setTimeout(() => {
      if (at === flow.steps.length - 1) setResult(flow.done);
      else setAt(at + 1);
    }, step.ms ?? STEP_MS);
    return () => window.clearTimeout(timer);
  }, [at, finished, step, flow]);

  const pick = (index: number) => {
    setFlowIndex(index);
    setOpenStep(null);
    setPeek(null);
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

  const stateOf = (index: number): StoneState => {
    if (at < 0) return "idle";
    if (index < at || (completed && index === at)) return "done";
    if (index === at) return finished ? "stopped" : "active";
    return "idle";
  };

  return (
    <>
    <div className="hero">
      <div className="hero-copy">
        {children}
        <div className="v4-tabs" role="tablist" aria-label="Agents">
          {FLOWS.map((entry, index) => (
            <button key={entry.id} type="button" role="tab" aria-selected={index === flowIndex} className="v4-tab" onClick={() => pick(index)}>
              {entry.tab}
            </button>
          ))}
        </div>

        <div className="hero-step" aria-live="polite">
          {!step && !peeked && (
            <>
              <p className="hero-does">
                <strong>{flow.name}.</strong> {flow.status && <em className="hero-status">{flow.status}. </em>}
                {flow.about}
              </p>
              <ul className="hero-team">
                {flow.team.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          )}
          {peeked && (
            <>
              <p className="hero-count">
                Step {peek! + 1} of {flow.steps.length}, {peeked.who === "person" ? "a person decides" : "agents at work"}
              </p>
              <p className="hero-title v4-display">{peeked.title}</p>
              <p className="hero-does">{peeked.does}</p>
            </>
          )}
          {step && !finished && (
            <>
              <p className="hero-count">
                Step {at + 1} of {flow.steps.length}, {step.who === "person" ? "a person decides" : "agents at work"}
              </p>
              <p className="hero-title v4-display">{step.title}</p>
              <p className="hero-does">{waiting ? step.ask : step.does}</p>
            </>
          )}
          {finished && <p className="hero-title v4-display">{result}</p>}
        </div>

        <div className="hero-actions">
          {at < 0 && (
            <button type="button" className="v4-run" onClick={run}>
              Run this agent
            </button>
          )}
          {waiting && step && (
            <div className="v4-choices">
              {step.choices!.map((choice) => (
                <button key={choice.label} type="button" className="v4-run" onClick={() => choose(choice)}>
                  {choice.label}
                </button>
              ))}
            </div>
          )}
          {finished && (
            <button type="button" className="v4-again" onClick={run}>
              Run it again
            </button>
          )}
        </div>
      </div>

      <div className="hero-stage">
        <Suspense fallback={<div className="scene" />}>
          <AgentScene
            flowId={flow.id}
            shape={flow.shape}
            stages={flow.steps.map((entry) => entry.stage)}
            labels={flow.steps.map((entry) => entry.label)}
            states={flow.steps.map((_, index) => stateOf(index))}
            completed={completed}
            onPeek={setPeek}
            focus={at < 0 ? peek : null}
          />
        </Suspense>
        <p className="hero-legend">
          <span data-kind="agent">An agent</span>
          <span data-kind="lead">A lead, who hands work out</span>
          <span data-kind="checker">A checker</span>
          <span data-kind="code">Plain code</span>
          <span data-kind="person">A person</span>
          <span data-kind="bead">The work</span>
        </p>
        <div className="roster">
          {roster(flow.steps).map((role) => (
            <div key={role.kind} className="roster-row">
              <span className="roster-role" data-kind={role.kind}>
                {role.title}
              </span>
              <span className="roster-names">
                {role.names.map((member) => (
                  <button
                    key={member.name}
                    type="button"
                    className="roster-chip"
                    data-on={at >= 0 ? member.at.includes(at) : member.at.includes(peek ?? -1)}
                    disabled={at >= 0}
                    onClick={() => setPeek(member.at.includes(peek ?? -1) ? null : member.at[0])}
                  >
                    {member.name}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>

      <details className="plan" key={flow.id}>
        <summary className="plan-tally">
          <strong>{flow.name}, every step</strong>
          {tally(flow.steps).map((part) => (
            <span key={part}>{part}</span>
          ))}
        </summary>
        <ol className="plan-list">
          {flow.steps.map((entry, index) => {
            const isOpen = openStep === index;
            return (
              <li key={entry.title} className="plan-step" data-state={stateOf(index)} data-kind={entry.stage.kind} data-open={isOpen}>
                <button type="button" className="plan-row" aria-expanded={isOpen} onClick={() => setOpenStep(isOpen ? null : index)}>
                  <span className="plan-no">{index + 1}</span>
                  <span className="plan-title">{entry.title}</span>
                  <span className="plan-staff">{staffing(entry.stage)}</span>
                </button>
                {isOpen && (
                  <div className="plan-more">
                    <p className="plan-does">{entry.does}</p>
                    {entry.uses && (
                      <p className="plan-io">
                        <b>Uses</b> {entry.uses}
                      </p>
                    )}
                    {entry.makes && (
                      <p className="plan-io">
                        <b>Makes</b> {entry.makes}
                      </p>
                    )}
                    {entry.guard && <p className="plan-guard">{entry.guard}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <div className="plan-care">
          <p className="plan-care-title">The careful parts</p>
          <ul>
            {flow.care.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </details>
    </>
  );
}