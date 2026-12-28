import React, { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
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
  card.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - 0.5) * 7}deg`);
  card.style.setProperty("--rx", `${(0.5 - (event.clientY - box.top) / box.height) * 7}deg`);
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
  const shown = all ? builds : builds.slice(0, 6);

  return (
    <section id="built" className="v4-panel v4-dark v4-wide wall-panel">
      <Reveal className="wall-head">
        <h2 className="v4-h2">Everything I have built.</h2>
        <p className="v4-lede">
          Work and my own projects on one wall. The pale ones are mine alone.
        </p>
      </Reveal>

      <motion.ul className="wall" variants={oneByOne} initial={calm ? false : "hidden"} whileInView="shown" viewport={{ once: true, margin: "0px 0px -5% 0px" }}>
        {shown.map((build) => {
          const isOpen = open === build.id;
          return (
            <motion.li key={build.id} className="work-card" variants={card} onPointerMove={tilt} onPointerLeave={settle} data-open={isOpen} data-mine={build.mine}>
              <div className="work-card-face">
                <p className="work-when">{build.year ? `${build.where}, ${build.year}` : build.where}</p>
                <h3 className="work-title v4-display">{build.title}</h3>
                <p className="work-sub">{isOpen ? build.story : build.made}</p>
                <ul className="work-facts">
                  {build.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                {build.story && (
                  <button type="button" className="work-more" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : build.id)}>
                    {isOpen ? "Back to what I made" : "How it went"}
                  </button>
                )}
                {build.links?.map((link) => (
                  <a key={link.href} className="work-more" href={link.href} {...outside}>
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
          <h3 className="wall-feature-title v4-display">DawaDaar, a pharmacy counter you talk to.</h3>
          <p className="work-sub">
            I am building this for small Indian pharmacies. The person at the counter says the order in
            Hindi, English or a mix, and it writes the bill. This is a working piece of it. Try an order.
          </p>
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
const journey = [
  ...roles.map((role) => {
    const [title, company] = role.title.split(" @ ");
    return { company, title, period: role.period };
  }),
  ...experiences.map((job) => ({ company: job.company, title: job.title, period: job.duration })),
];
const RECENT = 3;

export function About({ photo }: { photo: string }) {
  const calm = useReducedMotion();
  const [all, setAll] = useState(false);
  return (
    <section id="about" className="v4-panel v4-wide about">
      <Reveal>
        <Portrait photo={photo} />
      </Reveal>
      <div className="about-words">
        <Reveal>
          <h2 className="v4-h2">I would rather build it than describe it.</h2>
          <p className="v4-lede">
            My title says product manager, but I am happiest with a prototype open. I build AI agents at
            Gushwork in Bengaluru. Before that came Tata 1mg, and electrical engineering at IIT Delhi.
          </p>
        </Reveal>
        <div>
          <motion.ul className="about-path" variants={oneByOne} initial={calm ? false : "hidden"} whileInView="shown" viewport={inView}>
            {journey.slice(0, RECENT).map((job) => (
              <motion.li key={job.company} variants={line}>
                <span className="about-when">{job.period}</span>
                <span className="about-where v4-display">{job.company}</span>
                <span className="about-role">{job.title}</span>
              </motion.li>
            ))}
            {/* Rows added later are plain: the list's entrance has already played. */}
            {all &&
              journey.slice(RECENT).map((job) => (
                <li key={job.company}>
                  <span className="about-when">{job.period}</span>
                  <span className="about-where v4-display">{job.company}</span>
                  <span className="about-role">{job.title}</span>
                </li>
              ))}
          </motion.ul>
          {journey.length > RECENT && (
            <button type="button" className="quiet-toggle" aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? "Hide earlier roles" : "Show earlier roles"}
            </button>
          )}
        </div>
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
      </div>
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
            {topicName(entry.title)}
          </button>
        ))}
      </div>
      <ul className="v4-life" key={topic.title}>
        {topic.content.items.map((item) => (
          <li key={item.name}>
            <h3 className="v4-h3">{item.name}</h3>
            <p>{item.why}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

// Everything a resume would list, in one panel of four closed rows.
const chapters = [
  {
    title: "Case studies",
    body: () => (
      <ul className="v4-list">
        {caseStudies.map((project) => {
          const link = linkFor(project);
          return (
            <li key={project.name}>
              <span>
                <strong>{project.name}</strong>
                <span className="v4-list-sub">{project.impact}</span>
              </span>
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
  {
    title: "Where I studied",
    body: () => (
      <ul className="v4-list">
        {educationData.map((school) => (
          <li key={school.degree}>
            <span>
              <strong>{school.institution}</strong>
              <span className="v4-list-sub">{school.degree}</span>
            </span>
            <span className="more-when">{school.duration}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Awards",
    body: () => (
      <ul className="v4-awards more-awards">
        {awards.map((award) => (
          <li key={award.name}>
            <strong>{award.name}</strong>
            <span className="v4-list-sub">
              {award.detail.replace("Issued by ", "")}, {award.year}
            </span>
          </li>
        ))}
      </ul>
    ),
  },
  { title: "Outside work", body: () => <Life /> },
];

export function More() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="more" className="v4-panel v4-wide more">
      <h2 className="v4-h2">The longer version</h2>
      <ul className="v4-rows">
        {chapters.map((chapter, index) => (
          <Row
            key={chapter.title}
            open={open === index}
            onToggle={() => setOpen(open === index ? null : index)}
            head={<span className="v4-row-title">{chapter.title}</span>}
          >
            {open === index && chapter.body()}
          </Row>
        ))}
      </ul>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="v4-panel v4-dark v4-wide v4-contact">
      <Reveal>
        <h2 className="v4-h2 v4-contact-title">
          <motion.span initial={{ y: "105%" }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
            Say hello.
          </motion.span>
        </h2>
        <p className="v4-lede">Happy to talk about AI agents, product work, or pharmacies that still bill on paper.</p>
        <p className="v4-links">
          <a className="v4-link v4-link-solid" href="mailto:jhawaranimesh12@gmail.com">
            Email me
          </a>
          <a className="v4-link" href="https://topmate.io/animesh_jhawar_iitd" {...outside}>
            Book a call
          </a>
        </p>
        <p className="contact-also">
          {socialPlatforms.map((platform) => (
            <a key={platform.name} href={platform.url} {...outside}>
              {platform.name.replace(" Portfolio", "")}
            </a>
          ))}
        </p>
        <p className="v4-small">© 2026 Animesh Jhawar</p>
      </Reveal>
    </section>
  );
}
