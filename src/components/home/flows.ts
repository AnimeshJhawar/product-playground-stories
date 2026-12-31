// What the agent products do, said as a promise, with a simplified picture of how.
// The pictures are deliberately generic: a brief, agents working at once, a maker and a
// checker, a person at the end. The real pipelines are not described anywhere on this site,
// and every number in a run (how many at once, how many sent back) is made up for the example.

export type Kind = "lead" | "agent" | "checker" | "code" | "person";
export const KIND_LABEL: Record<Kind, string> = { lead: "Lead agent", agent: "Agent", checker: "Checker", code: "Plain code", person: "Person" };

// Why a step is done by this kind of worker: the reasoning behind the shape, not the real pipeline.
export const KIND_WHY: Record<Kind, string> = {
  lead: "A lead agent plans and hands work out. It does none of the work itself, so it can keep the whole job in view.",
  agent: "One agent, one narrow job. An agent asked to do everything does each part worse.",
  checker: "An agent that only judges. Whoever made the work is the worst one to spot what is wrong with it.",
  code: "Not everything needs AI. Where the right answer is always the same, plain code is cheaper and never has an off day.",
  person: "A person decides. An agent can be confident and wrong, so nothing leaves without someone looking.",
};

export type Stage =
  | { kind: "solo"; name: string }
  | { kind: "code"; name: string }
  | { kind: "gate"; name: string }
  | { kind: "pair"; a: string; b: string; back?: number } // back: how many the checker returned
  | { kind: "fan"; lead: string; workers: string[]; group?: string; count?: number; checks?: boolean } // count: how many run at once;

export type Choice = { label: string; ends?: string };
// gives: what this step hands to the next one, in a word or two
export type Step = { title: string; label: string; stage: Stage; does: string; gives?: string; choices?: Choice[] };

export type Capability = {
  id: string;
  name: string;
  promise: string; // what comes back, in one line
  features: string[];
  steps: Step[];
  done: string;
};

const solo = (name: string): Stage => ({ kind: "solo", name });
const code = (name: string): Stage => ({ kind: "code", name });
const gate = (name: string): Stage => ({ kind: "gate", name });
const pair = (a: string, b: string, back?: number): Stage => ({ kind: "pair", a, b, back });
const fan = (lead: string, workers: string[], group?: string, count?: number): Stage => ({ kind: "fan", lead, workers, group, count });

const brief: Step = { title: "Start with a client", label: "Brief", stage: gate("A person"), does: "Someone names the client and what is wanted.", gives: "brief" };
const approve: Step = { title: "A person says yes", label: "Approve", stage: gate("A person"), does: "Nothing goes out until a person has looked at it." };

export const CAPABILITIES: Capability[] = [
  {
    id: "images",
    name: "Image ads generation agent",
    promise: "Finished image ads for any client.",
    features: ["Reads up on the business first", "Writes the words and draws the pictures", "A person approves before anything runs"],
    steps: [
      brief,
      { title: "Read up on the business", label: "Research", stage: fan("Lead", [], "Readers", 4), does: "A lead agent splits the reading between four agents working at once.", gives: "notes" },
      { title: "Decide what to say", label: "Plan", stage: solo("Planner"), does: "One agent turns the notes into six ideas, each a different reason to buy.", gives: "6 ideas" },
      { title: "Make the ads", label: "Make", stage: pair("Maker", "Checker", 2), does: "One agent writes and draws each ad. Another judges them and sends the weak ones back.", gives: "6 ads" },
      { title: "Fit every size", label: "Resize", stage: code("Resizer"), does: "No agent needed here. Plain code fits each ad to every size it will run in.", gives: "all sizes" },
      approve,
    ],
    done: "Finished image ads, approved by a person.",
  },
  {
    id: "video",
    name: "Video ads generation agent",
    promise: "Video ads with nothing filmed.",
    features: ["Works from what the business can show and prove", "Script, voice and cut", "A person watches the final cut"],
    steps: [
      brief,
      { title: "Gather what is real", label: "Gather", stage: solo("Collector"), does: "An agent collects what the business can show and prove: its photos and its facts.", gives: "material" },
      { title: "Write the script", label: "Script", stage: pair("Writer", "Checker", 1), does: "One agent writes the script. Another judges it and sends it back until it holds up.", gives: "script" },
      { title: "Produce the parts", label: "Produce", stage: fan("Lead", ["Scenes", "Voice"]), does: "A lead agent hands the scenes and the voice to two agents at once.", gives: "parts" },
      { title: "Cut it together", label: "Edit", stage: code("Editor"), does: "Plain code joins the scenes, the voice and the captions into one video.", gives: "first cut" },
      approve,
    ],
    done: "A finished video ad, watched by a person.",
  },
  {
    id: "research",
    name: "SEO keyword research agent",
    promise: "A deep keyword database for any business.",
    features: ["Covers every product and service", "Many agents researching at once", "Ready to plan pages from"],
    steps: [
      brief,
      { title: "List what they sell", label: "Map", stage: solo("Mapper"), does: "An agent lists every product and service the business offers.", gives: "9 items" },
      { title: "Research every product", label: "Research", stage: fan("Lead", [], "Finders", 9), does: "A lead agent sends nine agents out at once, one per product or service.", gives: "raw list" },
      { title: "Clear out the repeats", label: "Clean", stage: code("Cleaner"), does: "Plain code removes the repeats and the ones that do not fit.", gives: "clean" },
      { title: "Sort and score", label: "Sort", stage: pair("Sorter", "Checker", 1), does: "One agent sorts what is left. Another checks it and sends the doubtful parts back.", gives: "database" },
      { title: "Hand it over", label: "Deliver", stage: gate("A person"), does: "The database goes to the person who plans the client's pages." },
    ],
    done: "A keyword database, handed to a person.",
  },
  {
    id: "sales",
    name: "Sales calling agent",
    promise: "Calls, emails and voicemail for every lead.",
    features: ["Looks up the calling hours allowed for each place and day", "Buys new phone numbers by itself", "Writes its own scripts", "Hands interested leads to a person"],
    steps: [
      { title: "Start with the leads", label: "Brief", stage: gate("A person"), does: "Someone names the client and the leads to reach.", gives: "leads" },
      { title: "Write the scripts", label: "Scripts", stage: pair("Writer", "Checker", 1), does: "One agent writes the call script and the emails. Another checks them before anyone hears them.", gives: "scripts" },
      { title: "Know the rules", label: "Rules", stage: code("Rules"), does: "Calling hours for each place and day are looked up, then followed without exception.", gives: "hours" },
      { title: "Reach every lead", label: "Reach out", stage: fan("Planner", ["Calls", "Emails", "Voicemail"]), does: "Each lead is reached by call, email and voicemail, at hours that are allowed.", gives: "replies" },
      { title: "Read the replies", label: "Listen", stage: solo("Listener"), does: "An agent reads what each lead said and picks out the ones who are interested.", gives: "warm" },
      { title: "Hand over", label: "Hand over", stage: gate("A person"), does: "An interested lead goes to a person, with what was said." },
    ],
    done: "A warm lead, handed to a person.",
  },
];
