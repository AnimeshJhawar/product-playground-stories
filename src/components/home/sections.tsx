import React, { useState } from "react";
import { Plus } from "lucide-react";
import { projects as stories } from "@/components/PMPlayground";
import { roles } from "@/components/RolesCarousel";
import { experiences } from "@/components/ExperienceCarousel";
import { technicalProjects, caseStudies } from "@/components/ProjectsCarousel";
import { awards } from "@/components/AwardsCarousel";
import { educationData } from "@/components/Education";
import { tabs as lifeTopics } from "@/components/LifeBeyondWork";
import { systems } from "@/components/SystemsThinking";
import { socialPlatforms } from "@/components/OmniPresence";
import CounterToy from "@/components/v2/CounterToy";

// The sections of the home page below the agents. All content comes from the lists the
// earlier site already kept; this file only decides how it is shown.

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

export function Work() {
  const companies = ["All", ...Array.from(new Set(stories.map((story) => story.company)))];
  const [company, setCompany] = useState("All");
  const [open, setOpen] = useState<number | null>(stories[0].id);
  const matches = (name: string) => stories.filter((story) => name === "All" || story.company === name);
  const shown = matches(company);
  // Changing the filter opens the first story it leaves, so there is always one to read.
  const pick = (name: string) => {
    setCompany(name);
    setOpen(matches(name)[0]?.id ?? null);
  };

  return (
    <section id="work" className="v4-panel v4-dark v4-wide">
      <h2 className="v4-h2">What I have shipped</h2>
      <p className="v4-lede">Seven product stories, newest first. Open one for how it went.</p>
      <div className="v4-tabs" role="tablist" aria-label="Filter by company">
        {companies.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === company}
            className="v4-tab"
            onClick={() => pick(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <ul className="v4-rows">
        {shown.map((story) => (
          <Row
            key={story.id}
            open={open === story.id}
            onToggle={() => setOpen(open === story.id ? null : story.id)}
            head={
              <>
                <span className="v4-row-title">{story.title}</span>
                <span className="v4-row-meta">
                  {story.period}, {story.company}
                </span>
                <span className="v4-row-sub">{story.description}</span>
              </>
            }
          >
            <ul className="v4-facts">
              {story.impact.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <p className="v4-prose">{story.details}</p>
            <p className="v4-small">{story.tags.join(", ")}</p>
          </Row>
        ))}
      </ul>
    </section>
  );
}

export function HowIWork() {
  return (
    <section id="how" className="v4-panel v4-wide">
      <h2 className="v4-h2">How I work</h2>
      <ul className="v4-principles">
        {systems.map((system) => (
          <li key={system.title}>
            <h3 className="v4-h3">{system.title}</h3>
            <p>{system.description}</p>
            <p className="v4-pills">
              {system.metrics.map((metric) => (
                <span key={metric}>{metric}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const journey = [
  ...roles.map((role) => {
    const [title, company] = role.title.split(" @ ");
    return { company, title, period: role.period, location: role.location, summary: role.summary, achievements: role.achievements, link: role.link as string | undefined };
  }),
  ...experiences.map((job) => ({
    company: job.company,
    title: job.title,
    period: job.duration,
    location: job.location,
    summary: job.summary,
    achievements: job.achievements,
    link: job.link,
  })),
];

export function Journey() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="journey" className="v4-panel v4-wide">
      <h2 className="v4-h2">Where I have worked</h2>
      <ul className="v4-rows v4-journey">
        {journey.map((job, index) => (
          <Row
            key={job.company}
            open={open === index}
            onToggle={() => setOpen(open === index ? null : index)}
            head={
              <>
                <span className="v4-row-when">{job.period}</span>
                <span className="v4-row-title">{job.company}</span>
                <span className="v4-row-meta">
                  {job.title}, {job.location}
                </span>
                <span className="v4-row-sub">{job.summary}</span>
              </>
            }
          >
            <ul className="v4-bullets">
              {job.achievements.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            {job.link && (
              <p>
                <a href={job.link} {...outside}>
                  Visit {job.company}
                </a>
              </p>
            )}
          </Row>
        ))}
      </ul>
    </section>
  );
}

const [dawadaar, ...alsoBuilt] = technicalProjects;

function linkFor(project: (typeof technicalProjects)[number]) {
  if (project.demoLink) return { href: project.demoLink, label: "Live demo" };
  if (project.caseStudyLink && project.caseStudyLink !== "#") return { href: project.caseStudyLink, label: "Read it" };
  if (project.githubLink) return { href: project.githubLink, label: project.githubLink.includes("github.com") ? "GitHub" : "Open it" };
  return null;
}

function ProjectList({ title, items }: { title: string; items: typeof technicalProjects }) {
  return (
    <div>
      <h3 className="v4-h3">{title}</h3>
      <ul className="v4-list">
        {items.map((project) => {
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
    </div>
  );
}

export function Built() {
  return (
    <section id="built" className="v4-panel v4-wide">
      <div className="v4-side">
        <div>
          <h2 className="v4-h2">On the side: a pharmacy counter you talk to.</h2>
          <p className="v4-lede">
            DawaDaar is my own project for small Indian pharmacies. The person at the counter says the order
            in Hindi, English or a mix, and it writes the bill. This is a small cut of it, so try an order.
          </p>
          <p className="v4-links">
            {dawadaar.demoLink && (
              <a className="v4-link" href={dawadaar.demoLink} {...outside}>
                Open the full demo
              </a>
            )}
            {dawadaar.videoLink && (
              <a className="v4-link" href={dawadaar.videoLink} {...outside}>
                Watch the video
              </a>
            )}
          </p>
        </div>
        <CounterToy />
      </div>
      <div className="v4-side v4-side-lists">
        <ProjectList title="Also built" items={alsoBuilt} />
        <ProjectList title="Case studies" items={caseStudies} />
      </div>
    </section>
  );
}

const detailLabels: Record<string, string> = {
  leadership: "Leadership",
  welfare: "Student welfare",
  cultural: "Cultural",
  technical: "Technical",
  courses: "Courses",
  achievements: "Achievements",
  grade: "Grade",
};

export function Learning() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="learning" className="v4-panel v4-dark v4-wide">
      <div className="v4-side">
        <div>
          <h2 className="v4-h2">Where I studied</h2>
          <ul className="v4-rows">
            {educationData.map((school, index) => (
              <Row
                key={school.degree}
                open={open === index}
                onToggle={() => setOpen(open === index ? null : index)}
                head={
                  <>
                    <span className="v4-row-title">{school.institution}</span>
                    <span className="v4-row-meta">
                      {school.degree}, {school.duration}
                    </span>
                  </>
                }
              >
                {(Object.entries(school.details) as [string, string | string[]][]).map(([key, value]) =>
                  Array.isArray(value) ? (
                    <div key={key}>
                      <h4 className="v4-h4">{detailLabels[key] ?? key}</h4>
                      <ul className="v4-bullets">
                        {value.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p key={key} className="v4-prose">
                      {detailLabels[key] ?? key}: {value}
                    </p>
                  ),
                )}
              </Row>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="v4-h2">Awards</h2>
          <ul className="v4-awards">
            {awards.map((award) => (
              <li key={award.name}>
                <span className="v4-row-when">{award.year}</span>
                <strong>{award.name}</strong>
                <span className="v4-list-sub">{award.detail.replace("Issued by ", "")}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// The old titles start with an emoji; this look does without them.
const topicName = (title: string) => title.replace(/^[^A-Za-z]+/, "");

export function Life() {
  const [active, setActive] = useState(0);
  const topic = lifeTopics[active];
  return (
    <section id="life" className="v4-panel v4-wide">
      <h2 className="v4-h2">Outside work</h2>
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
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="v4-panel v4-dark v4-wide v4-contact">
      <h2 className="v4-h2 v4-contact-title">Say hello.</h2>
      <p className="v4-lede">
        Happy to talk about AI agents, product work, or pharmacies that still bill on paper.
      </p>
      <p className="v4-links">
        <a className="v4-link v4-link-solid" href="mailto:jhawaranimesh12@gmail.com">
          Email me
        </a>
        <a className="v4-link" href="https://topmate.io/animesh_jhawar_iitd" {...outside}>
          Book a call
        </a>
        {socialPlatforms.map((platform) => (
          <a key={platform.name} className="v4-link" href={platform.url} {...outside}>
            {platform.name.replace(" Portfolio", "")}
          </a>
        ))}
      </p>
      <p className="v4-small">© 2026 Animesh Jhawar</p>
    </section>
  );
}
