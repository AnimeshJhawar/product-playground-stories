import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { CalendarClock, FileText, Plus, Trophy, type LucideIcon } from "lucide-react";
import behanceIcon from "@/assets/behance-logo.png";
import mckLogo from "@/assets/mck.png";
import {
  awards,
  caseStudies,
  educationData,
  experiences,
  lifeTopics,
  roles,
  socialPlatforms,
  systems,
} from "./content";
import { builds, dawadaar, type Project } from "./content";
import CounterToy from "./CounterToy";
import { goTo } from "./go";
import { useWide } from "./useWide";

// The sections of the home page below the agents. The words live in content.ts;
// this file only decides how they are shown.

function Row({
  open,
  onToggle,
  head,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  head: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="v4-row" data-open={open}>
      <button type="button" className="v4-row-head" aria-expanded={open} onClick={onToggle}>
        <span className="v4-row-headtext">{head}</span>
        <Plus className="v4-row-mark" size={24} aria-hidden="true" />
      </button>
      <div className="v4-row-body">
        <div className="v4-row-inner">{children}</div>
      </div>
    </li>
  );
}

const outside = { target: "_blank", rel: "noopener noreferrer" } as const;

// Content fades up once as it scrolls into view. Skipped for people who ask for less motion.
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const calm = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={calm ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

// A thin line across the top that fills as the page is read.
export function ReadingLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  return <motion.div className="reading-line" style={{ scaleX }} aria-hidden="true" />;
}

// The portrait drifts a little slower than the page.
function Portrait({ photo }: { photo: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <div className="about-photo" ref={frame}>
      <motion.img src={photo} alt="Animesh Jhawar speaking at a table" loading="lazy" style={calm ? undefined : { y, scale: 1.16 }} />
    </div>
  );
}

const EASE = [0.2, 0.7, 0.2, 1] as const;
const line = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };
const card = { hidden: { opacity: 0, y: 40 }, shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };
const oneByOne = { hidden: {}, shown: { transition: { staggerChildren: 0.09 } } };
const inView = { once: true, margin: "0px 0px -12% 0px" };

// A card that leans toward the pointer.
function tilt(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  card.style.setProperty("--ry", `${(x - 0.5) * 7}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
  // where the pointer is, for a card that draws a glint under it
  card.style.setProperty("--mx", `${x * 100}%`);
  card.style.setProperty("--my", `${y * 100}%`);
}
function settle(event: React.PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--ry", "0deg");
  event.currentTarget.style.setProperty("--rx", "0deg");
}

// One wall for everything: work and my own projects side by side, no ranking by employer.
export function Builds() {
  const calm = useReducedMotion();
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const shown = all ? builds : builds.slice(0, 8);

  return (
    <section id="built" className="v4-panel v4-dark v4-wide wall-panel">
      <Reveal className="wall-head">
        <h2 className="v4-h2">Everything I have built.</h2>
        <p className="v4-lede">
          Work and side projects on one wall.
        </p>
      </Reveal>

      <motion.ul className="wall" variants={oneByOne} initial={calm ? false : "hidden"} whileInView="shown" viewport={{ once: true, margin: "0px 0px -5% 0px" }}>
        {shown.map((build) => {
          const isOpen = open === build.id;
          return (
            <motion.li key={build.id} className="work-card" variants={card} onPointerMove={tilt} onPointerLeave={settle} data-open={isOpen} data-mine={build.mine}>
              {/* The card turns green under the pointer and swaps its tags for my part in it. A tap does the same on a phone. */}
              <div className="work-card-face" onClick={() => setOpen(isOpen ? null : build.id)}>
                <p className="work-when">{build.year ? `${build.where}, ${build.year}` : build.where}</p>
                <h3 className="work-title v4-display">{build.title}</h3>
                <div className="work-swap">
                  <ul className="work-facts">
                    {build.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                  <p className="work-sub">{build.made}</p>
                </div>
                {build.links?.map((link) => (
                  <a key={link.href} className="work-more" href={link.href} onClick={(event) => event.stopPropagation()} {...(link.href.startsWith("/") ? {} : outside)}>
                    {link.label}
                  </a>
                ))}
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
      {!all && builds.length > shown.length && (
        <button type="button" className="wall-all" onClick={() => setAll(true)}>
          Show all {builds.length} builds
        </button>
      )}

      <Reveal className="wall-feature">
        <div>
          <p className="work-when">My own, on the side, still building</p>
          <h3 id="counter" className="wall-feature-title v4-display">DawaDaar, a pharmacy counter you talk to.</h3>
          <p className="work-sub">Say the order in Hindi, English or a mix, and it writes the bill. Try one.</p>
          <p className="v4-links">
            <a className="v4-link" href={dawadaar.demo} {...outside}>
              Open the full demo
            </a>
            <a className="v4-link" href={dawadaar.video} {...outside}>
              Watch the video
            </a>
          </p>
        </div>
        <CounterToy />
      </Reveal>
    </section>
  );
}

// Every job as one short row: when, where, what.
// Each organisation's own logo file, found by a word in its name. The first match wins, so
// the more specific names come first.
const UPLOADS = "/lovable-uploads/";
const MARKS: [string, string][] = [
  ["Gushwork", "/gushwork-symbol.svg"],
  ["1mg", `${UPLOADS}45b571f1-3160-4a68-b4e0-25bd8d7fcb56.png`],
  ["Indian Network", `${UPLOADS}f464991b-15e7-4982-ac64-a80948474c26.png`],
  ["Crackle", `${UPLOADS}8afa878a-8e32-45d5-922d-5826f7ae39b2.png`],
  ["Samsung", `${UPLOADS}ae619e62-847a-4da5-be26-da76e8ba61ac.png`],
  ["Management Studies", `${UPLOADS}7f08cf7d-67dd-477b-a780-ea1ae45b9406.png`],
  ["Kendriya", `${UPLOADS}6df560c3-c310-4034-a2e2-0d802aef101b.png`],
  ["McKinsey", mckLogo],
  ["Groww", `${UPLOADS}f14548cb-bf53-4ded-a927-ddf895c3574e.png`],
  ["Flipkart", `${UPLOADS}a107b915-9823-4083-b5d1-a5e562f21aa4.png`],
  ["Recruit", `${UPLOADS}863f0d2c-1199-46ce-ae8d-11dd50ff8c8f.png`],
  ["IIT Delhi", `${UPLOADS}d687c6b1-d050-4cb4-867a-c0c07f79897a.png`],
  ["Indian Institute of Technology", `${UPLOADS}d687c6b1-d050-4cb4-867a-c0c07f79897a.png`],
];
// A logo where there is one, and an icon in the same tile where there is not.
function Logo({ of, or: Fallback }: { of: string; or?: LucideIcon }) {
  const mark = MARKS.find(([word]) => of.toLowerCase().includes(word.toLowerCase()));
  // Loaded up front, not lazily: a logo's width is only known once it arrives, and a late one
  // narrows the text beside it, which makes the page grow under someone scrolling past.
  if (mark) return <img className="logo-tile" src={mark[1]} alt="" />;
  return Fallback ? (
    <span className="icon-tile" aria-hidden="true">
      <Fallback size={22} strokeWidth={1.75} />
    </span>
  ) : null;
}
function Icon({ of: Shape }: { of: LucideIcon }) {
  return (
    <span className="icon-tile" aria-hidden="true">
      <Shape size={22} strokeWidth={1.75} />
    </span>
  );
}

const journey = [
  ...roles.map((role) => {
    const [title, company] = role.title.split(" @ ");
    return { company, title, period: role.period, summary: role.summary };
  }),
  ...experiences.map((job) => ({ company: job.company, title: job.title, period: job.duration, summary: job.summary })),
];

// The career as one line drawn down the page, with a stop at each job. The line inks
// itself in as the section is read.
function Path() {
  const list = useRef<HTMLOListElement>(null);
  const wide = useWide(768);
  const calm = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 55%"] });
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const watch = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  const row = size.height / journey.length;
  const xs = journey.map((_, index) => (wide ? (index % 2 ? 0.6 : 0.4) * size.width : 9));
  let d = `M ${xs[0]} 0 L ${xs[0]} ${row / 2}`;
  for (let index = 1; index < journey.length; index += 1) {
    const from = (index - 0.5) * row;
    const to = (index + 0.5) * row;
    d += ` C ${xs[index - 1]} ${from + row / 2}, ${xs[index]} ${to - row / 2}, ${xs[index]} ${to}`;
  }
  d += ` L ${xs[journey.length - 1]} ${size.height}`;

  return (
    <ol className="path" ref={list}>
      {size.height > 0 && (
        <svg className="path-line" width={size.width} height={size.height} aria-hidden="true">
          <path d={d} className="path-rail" />
          <motion.path d={d} className="path-ink" style={{ pathLength: calm ? 1 : scrollYProgress }} />
        </svg>
      )}
      {journey.map((job, index) => (
        <li key={job.company} data-side={wide && index % 2 === 0 ? "left" : "right"} style={{ "--x": `${xs[index]}px` } as React.CSSProperties}>
          <span className="path-dot" aria-hidden="true" />
          <div className="path-text">
            <Logo of={job.company} />
            <span className="path-when">{job.period}</span>
            <strong className="path-where v4-display">{job.company}</strong>
            <span className="path-role">{job.title}</span>
            <span className="path-sum">{job.summary}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function About() {
  return (
    <section id="about" className="v4-panel about">
      <div className="about-top">
        <Reveal>
          <h2 className="v4-h2">Product manager by title. Builder by habit.</h2>
        </Reveal>
        <Reveal className="about-words">
          <p className="v4-lede">
            I talk to customers, write the spec, build the first version myself with coding agents, then ship it with engineers.
          </p>
          <details className="fold">
            <summary>How I build</summary>
            <ul className="about-how">
              {systems.map((system) => (
                <li key={system.title}>
                  <strong>{system.title}.</strong> {system.description}
                </li>
              ))}
            </ul>
          </details>
        </Reveal>
      </div>
      <h3 className="path-title v4-display">The story so far</h3>
      <Path />
    </section>
  );
}

function linkFor(project: Project) {
  if (project.demoLink) return { href: project.demoLink, label: "Live demo" };
  if (project.caseStudyLink && project.caseStudyLink !== "#") return { href: project.caseStudyLink, label: "Read it" };
  if (project.githubLink) return { href: project.githubLink, label: project.githubLink.includes("github.com") ? "GitHub" : "Open it" };
  return null;
}

// The old titles start with an emoji; this look does without them.
const topicName = (title: string) => title.replace(/^[^A-Za-z]+/, "");

// Each topic's title starts with its emoji.
const topicEmoji = (title: string) => title.match(/^[^A-Za-z]+/)?.[0].trim() ?? "";

function Life() {
  const [active, setActive] = useState(0);
  const topic = lifeTopics[active];
  return (
    <>
      <div className="v4-tabs" role="tablist" aria-label="Topics">
        {lifeTopics.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            role="tab"
            aria-selected={index === active}
            className="v4-tab"
            onClick={() => setActive(index)}
          >
            <span aria-hidden="true">{topicEmoji(entry.title)} </span>
            {topicName(entry.title)}
          </button>
        ))}
      </div>
      <ul className="more-cards" key={topic.title}>
        {topic.content.items.map((item, index) => (
          <li key={item.name} className="more-card life-card" style={{ "--i": index } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={settle}>
            <span className="life-art" data-tone={index % 2 ? "ink" : "lime"}>
              {item.image ? (
                <img src={item.image} alt={item.alt} loading="lazy" />
              ) : (
                <span className="life-poster v4-display" aria-hidden="true">
                  <i>{topicEmoji(topic.title)}</i>
                  <b>{item.name}</b>
                  {item.by && <small>{item.by}</small>}
                </span>
              )}
            </span>
            <strong className="v4-display">{item.name}</strong>
            <span>{item.why}</span>
          </li>
        ))}
      </ul>
      {topic.content.items.some((item) => item.credit) && (
        <details className="fold credits">
          <summary>Photo credits</summary>
          <ul className="about-how">
            {topic.content.items
              .filter((item) => item.credit)
              .map((item) => (
                <li key={item.name}>
                  <strong>{item.name}.</strong> {item.credit?.replace("Photo: ", "")}
                </li>
              ))}
          </ul>
        </details>
      )}
    </>
  );
}

// Everything a resume would list, one tab at a time, with the first already open.
const chapters = [
  {
    title: "Studied",
    body: () => (
      <ul className="more-cards">
        {educationData.map((school) => (
          <li key={school.degree} className="more-card">
            <Logo of={school.institution} />
            <strong className="v4-display">{school.institution}</strong>
            <span>{school.degree}</span>
            <span className="more-when">{school.duration}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Awards",
    body: () => (
      <ul className="more-cards">
        {awards.map((award) => (
          <li key={award.name} className="more-card">
            <Logo of={award.detail} or={Trophy} />
            <span className="more-when">{award.year}</span>
            <strong className="v4-display">{award.name}</strong>
            <span>{award.detail.replace("Issued by ", "")}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Case studies",
    body: () => (
      <ul className="more-cards">
        {caseStudies.map((project) => {
          const link = linkFor(project);
          return (
            <li key={project.name} className="more-card">
              <Logo of={project.name} or={FileText} />
              <strong className="v4-display">{project.name}</strong>
              <span>{project.impact}</span>
              {link && (
                <a className="v4-link" href={link.href} {...outside}>
                  {link.label}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    ),
  },
  { title: "Outside work", body: () => <Life /> },
];

export function More() {
  const [open, setOpen] = useState(0);
  return (
    <section id="more" className="v4-panel v4-wide more">
      <h2 className="v4-h2">The rest of me.</h2>
      <div className="v4-tabs more-tabs" role="tablist" aria-label="The rest of me">
        {chapters.map((chapter, index) => (
          <button key={chapter.title} type="button" role="tab" aria-selected={index === open} className="v4-tab" onClick={() => setOpen(index)}>
            {chapter.title}
          </button>
        ))}
      </div>
      <div className="more-body" key={open}>
        {chapters[open].body()}
      </div>
    </section>
  );
}

// Each site's own icon. The call booking site does not serve one, so it keeps a drawn icon.
const SITE_ICONS: Record<string, string> = { Email: "/favicons/gmail.ico", LinkedIn: "/favicons/linkedin.ico", YouTube: "/favicons/youtube.png", Behance: behanceIcon, GitHub: "/favicons/github.ico" };
const WAYS = [
  { name: "Email", description: "jhawaranimesh12@gmail.com", url: "mailto:jhawaranimesh12@gmail.com" },
  { name: "Book a call", description: "Pick a time that suits you", url: "https://topmate.io/animesh_jhawar_iitd" },
  ...socialPlatforms.map((platform) => ({ ...platform, name: platform.name.replace(" Portfolio", "") })),
];

// What the clock in Bengaluru says, and a guess at what I am doing at that hour.
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(timer);
  }, []);
  const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(now);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false }).format(now)) % 24;
  const guess = hour < 1 ? "I should be asleep" : hour < 7 ? "I am probably asleep" : hour < 10 ? "I am probably planning the day" : hour < 19 ? "I am probably building" : hour < 23 ? "I am probably building something of my own" : "I should be asleep";
  // How far the reader's own clock is from mine. India is five and a half hours ahead of GMT.
  const gap = 330 + now.getTimezoneOffset();
  const span = [Math.floor(Math.abs(gap) / 60) ? `${Math.floor(Math.abs(gap) / 60)} h` : "", Math.abs(gap) % 60 ? `${Math.abs(gap) % 60} min` : ""].filter(Boolean).join(" ");
  const apart = gap === 0 ? "Same time as you." : `That is ${span} ${gap > 0 ? "ahead of" : "behind"} you.`;
  return (
    <span className="site-clock">
      <i aria-hidden="true" />
      It is {time} in Bengaluru, so {guess}. {apart}
    </span>
  );
}

const FOOT_LINKS = [
  { id: "top", label: "Home" },
  { id: "agents", label: "Agents" },
  { id: "built", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const NAME = "Animesh Jhawar";

// The sign-off under every page, centred: the name as wide as the page with letters that hop
// under the pointer, the way around the site, where else to find me, and the time where I am.
// On any other page (`away`) the links lead back to the home page.
export function SiteFoot({ away = false }: { away?: boolean }) {
  return (
    <div className="site-foot">
      {/* The line that clips the name is what gets watched: the letters start hidden, so they could never count as on screen. */}
      <motion.p className="site-name v4-display" aria-label={NAME} initial="below" whileInView="up" viewport={{ once: true }} transition={{ staggerChildren: 0.035 }}>
        {[...NAME].map((letter, index) =>
          letter === " " ? (
            <span key={index} className="site-gap" aria-hidden="true" />
          ) : (
            <motion.span key={index} aria-hidden="true" variants={{ below: { y: "110%" }, up: { y: 0 } }} transition={{ duration: 0.7, ease: EASE }}>
              <b>{letter}</b>
            </motion.span>
          ),
        )}
      </motion.p>
      <nav className="site-links" aria-label="Footer">
        {FOOT_LINKS.map((link) => (
          <a key={link.id} href={away ? (link.id === "top" ? "/" : `/#${link.id}`) : `#${link.id}`} onClick={away ? undefined : (event) => goTo(event, link.id)}>
            {link.label}
          </a>
        ))}
        <a href="/agent-wrapped/">Agent Wrapped</a>
      </nav>
      <ul className="site-social">
        {WAYS.map((way) => (
          <li key={way.name}>
            <a href={way.url} {...(way.url.startsWith("mailto:") ? {} : outside)}>
              {way.name}
            </a>
          </li>
        ))}
      </ul>
      <p className="v4-small site-end">
        <Clock />
        <span>My own corner of the internet. © 2026</span>
      </p>
    </div>
  );
}

// A short form that reaches me directly, beside every other way to find me.
export function Contact() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const response = await fetch("/.netlify/functions/saveContact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), message: data.get("message"), useCase: "Portfolio" }),
      });
      if (!response.ok) throw new Error("not saved");
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <section id="contact" className="v4-panel v4-dark v4-wide v4-contact">
      <h2 className="v4-h2 v4-contact-title">
        <motion.span initial={{ y: "105%" }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
          Say hello.
        </motion.span>
      </h2>
      <p className="v4-lede">Happy to talk about AI agents, product work, or pharmacies that still bill on paper.</p>

      <div className="contact-grid">
        <form className="contact-form" onSubmit={send}>
          <label>
            Your name
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label>
            Your email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            What is on your mind
            <textarea name="message" rows={4} required />
          </label>
          <button type="submit" className="v4-run" disabled={state === "sending"}>
            {state === "sending" ? "Sending" : "Send message"}
          </button>
          <p className="contact-note" role="status">
            {state === "sent" && "Sent. I will reply by email."}
            {state === "failed" && (
              <>
                That did not send. Email me at <a href="mailto:jhawaranimesh12@gmail.com">jhawaranimesh12@gmail.com</a> instead.
              </>
            )}
          </p>
        </form>

        <ul className="contact-ways">
          {WAYS.map((way) => (
            <li key={way.name}>
              <a href={way.url} {...(way.url.startsWith("mailto:") ? {} : outside)}>
                {SITE_ICONS[way.name] ? (
                  <span className="icon-tile site-tile" aria-hidden="true">
                    <img src={SITE_ICONS[way.name]} alt="" loading="lazy" />
                  </span>
                ) : (
                  <Icon of={CalendarClock} />
                )}
                <span className="contact-way">
                  <strong className="v4-display">{way.name}</strong>
                  <span>{way.description}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <SiteFoot />
    </section>
  );
}
