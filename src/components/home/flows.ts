// What the agent products do, said as a promise, with a simplified picture of how.
// The pictures are deliberately generic: a brief, agents working at once, a maker and a
// checker, a person at the end. The real pipelines are not described anywhere on this site.

export type Kind = "lead" | "agent" | "checker" | "code" | "person";
export const KIND_LABEL: Record<Kind, string> = { lead: "Lead agent", agent: "Agent", checker: "Checker", code: "Plain code", person: "Person" };

export type Stage =
  | { kind: "solo"; name: string }
  | { kind: "code"; name: string }
  | { kind: "gate"; name: string }
  | { kind: "pair"; a: string; b: string }
  | { kind: "fan"; lead: string; workers: string[]; group?: string; checks?: boolean };

export type Choice = { label: string; ends?: string };
export type Step = { title: string; label: string; stage: Stage; does: string; choices?: Choice[] };

export type Capability = {
  id: string;
  name: string;
  promise: string; // what comes back, in one line
  short: string; // who it is for, said once on the first screen so the promise is not repeated
  features: string[];
  steps: Step[];
  done: string;
};

const solo = (name: string): Stage => ({ kind: "solo", name });
const code = (name: string): Stage => ({ kind: "code", name });
const gate = (name: string): Stage => ({ kind: "gate", name });
const pair = (a: string, b: string): Stage => ({ kind: "pair", a, b });
const fan = (lead: string, workers: string[], group?: string): Stage => ({ kind: "fan", lead, workers, group });

const brief: Step = { title: "Start with a client", label: "Brief", stage: gate("A person"), does: "Someone names the client and what is wanted." };
const approve: Step = { title: "A person says yes", label: "Approve", stage: gate("A person"), does: "Nothing goes out until a person has looked at it." };

export const CAPABILITIES: Capability[] = [
  {
    id: "images",
    name: "Image ads",
    promise: "Finished image ads for any client.",
    short: "For a business with no design team.",
    features: ["Reads up on the business first", "Writes the words and draws the pictures", "A person approves before anything runs"],
    steps: [
      brief,
      { title: "Read up on the business", label: "Research", stage: fan("Lead", [], "Readers"), does: "A lead agent splits the reading between several agents working at once." },
      { title: "Make the ads", label: "Make", stage: pair("Maker", "Checker"), does: "One agent makes the ads. Another judges them and sends the weak ones back." },
      approve,
    ],
    done: "Finished image ads, approved by a person.",
  },
  {
    id: "video",
    name: "Video ads",
    promise: "Video ads with nothing filmed.",
    short: "Made from photos the business already has.",
    features: ["Works from what the business can show and prove", "Script, voice and cut", "A person watches the final cut"],
    steps: [
      brief,
      { title: "Write the script", label: "Script", stage: pair("Writer", "Checker"), does: "One agent writes the script. Another judges it and sends it back until it holds up." },
      { title: "Produce the video", label: "Produce", stage: fan("Lead", [], "Makers"), does: "A lead agent hands the pictures, the voice and the cut to several agents at once." },
      approve,
    ],
    done: "A finished video ad, watched by a person.",
  },
  {
    id: "research",
    name: "Keyword research",
    promise: "A deep keyword database for any business.",
    short: "What its buyers type when they search.",
    features: ["Covers every product and service", "Many agents researching at once", "Ready to plan pages from"],
    steps: [
      brief,
      { title: "Research every product", label: "Research", stage: fan("Lead", [], "Finders"), does: "A lead agent sends several agents out at once, one per product or service." },
      { title: "Sort and score", label: "Sort", stage: pair("Sorter", "Checker"), does: "One agent sorts what came back. Another checks it and sends the doubtful parts back." },
      { title: "Hand it over", label: "Deliver", stage: gate("A person"), does: "The database goes to the person who plans the client's pages." },
    ],
    done: "A keyword database, handed to a person.",
  },
  {
    id: "sales",
    name: "Sales rep",
    promise: "Calls, emails and voicemail for every lead.",
    short: "Follows up before a lead goes cold.",
    features: ["Looks up the calling hours allowed for each place and day", "Buys new phone numbers by itself", "Writes its own scripts", "Hands interested leads to a person"],
    steps: [
      { title: "Write the scripts", label: "Set up", stage: solo("Writer"), does: "An agent writes the call script and the emails for this client." },
      { title: "Know the rules", label: "Rules", stage: code("Rules"), does: "Calling hours for each place and day are looked up, then followed without exception." },
      { title: "Reach every lead", label: "Reach out", stage: fan("Planner", ["Calls", "Emails", "Voicemail"]), does: "Each lead is reached by call, email and voicemail, at hours that are allowed." },
      { title: "Hand over", label: "Hand over", stage: gate("A person"), does: "An interested lead goes to a person, with what was said." },
    ],
    done: "A warm lead, handed to a person.",
  },
];
