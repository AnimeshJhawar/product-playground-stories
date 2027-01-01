import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import Mascot from "./Mascot";
import { CupMark, DayMark, PageMark, PlusMark, type Glyph } from "./icons";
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
import { builds, dawadaar, writing, type Build, type Project } from "./content";
import { burst } from "./burst";
import CounterToy from "./CounterToy";
import HelloToon from "./HelloToon";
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
        <PlusMark className="v4-row-mark" size={24} aria-hidden="true" />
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

// A thin line across the top that grows as the page is read, with the small cartoon of me at its
// tip: he runs while the page moves, turns around when it goes back up, and stands when it stops.
// The small floating nav bar, and the link in it for the section (or page) on screen.
const HOME_NAV = ".v4-nav";
const HOME_LINK = `${HOME_NAV} .v4-nav-links a[aria-current="true"]`;

export function ReadingLine({ mascot = false }: { mascot?: boolean }) {
  const { scrollYProgress } = useScroll();
  const place = useSpring(scrollYProgress, { stiffness: 900, damping: 62, mass: 1 });
  // He is also a handle: drag him along the top and the page scrolls with him, start to end.
  const held = useMotionValue(-1);
  // On a wide screen he lives on the nav bar once it has shrunk into its floating shape: beside
  // the link for the section on screen, or beside the link under the pointer. `away` is how far
  // he still is from that link. Before the bar shrinks he is out of sight, so he never has to
  // chase a bar that is changing shape. Where there is no such bar (a phone, the Agent Wrapped
  // page) he runs along the top of the screen instead.
  const away = useMotionValue(0);
  const tick = useMotionValue(0); // nudged when the nav bar moves, so his place is read again
  const peek = useRef<HTMLElement | null>(null); // the nav link under the pointer
  const goal = () => {
    const nav = document.querySelector<HTMLElement>(HOME_NAV);
    if (nav?.dataset.scrolled !== "true") return null;
    const link = peek.current?.isConnected ? peek.current : nav.querySelector<HTMLElement>('.v4-nav-links a[aria-current="true"]');
    return link?.offsetWidth ? link : null; // on a phone he is in the menu instead, not on the bar
  };
  const x = useTransform([place, held, away, tick], ([value, grip, gap]: number[]) => {
    const at = Math.max(0, Math.min(1, grip >= 0 ? grip : value)) * window.innerWidth;
    if (grip >= 0) return at;
    const link = goal();
    if (link) return link.getBoundingClientRect().left - 2 + gap;
    return window.innerWidth >= 768 ? Math.max(28, at) : at;
  });
  const shift = useTransform(x, (value) => value + 18); // moved with a transform, so the page is not laid out again each frame
  const speed = useVelocity(x);
  const runner = useRef<HTMLSpanElement>(null);
  const side = useRef<number | null>(null); // which side of the nav bar he is on: -1 left, 0 over it, 1 right
  const over = useRef<Element | null>(null); // the nav item he is passing
  const trip = useRef<ReturnType<typeof animate>>();
  const press = useRef<{ x: number; dragging: boolean } | null>(null);

  // Run from wherever he is now to his link, and give the link a knock on arrival.
  const goHome = (from: number) => {
    const link = goal();
    if (!link) return;
    const spot = link.getBoundingClientRect().left - 2;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    trip.current?.stop();
    if (calm || Math.abs(from - spot) < 4) return away.set(0);
    // jump(), not set(): set() would hand the spring the speed of this instant reposition, and he
    // would be flung far past his tab before coming back.
    away.jump(from - spot);
    const way = from < spot ? "r" : "l";
    trip.current = animate(away, 0, { type: "spring", stiffness: 150, damping: 21, velocity: 0 });
    window.setTimeout(() => {
      if (goal() !== link || held.get() >= 0 || link.dataset.hit) return;
      link.dataset.hit = way;
      window.setTimeout(() => delete link.dataset.hit, 440);
    }, 330);
  };

  // A press that does not move is a click: he jumps and throws sparks. Only a real drag scrolls.
  const pull = (event: React.PointerEvent) => {
    const start = press.current;
    if (!start) return;
    if (!start.dragging) {
      if (Math.abs(event.clientX - start.x) < 6) return;
      start.dragging = true;
      trip.current?.stop();
      if (runner.current) runner.current.dataset.held = "";
    }
    const part = Math.max(0, Math.min(1, event.clientX / window.innerWidth));
    held.set(part);
    window.scrollTo({ top: part * (document.documentElement.scrollHeight - window.innerHeight), behavior: "instant" });
  };
  const grab = (event: React.PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    press.current = { x: event.clientX, dragging: false };
  };
  const drop = () => {
    const start = press.current;
    press.current = null;
    const element = runner.current;
    if (!start || !element) return;
    if (!start.dragging) {
      const box = element.querySelector(".mascot")?.getBoundingClientRect();
      if (box) burst(box.left + box.width / 2, box.top + box.height / 2, 12);
      delete element.dataset.sleep;
      element.dataset.hop = "";
      window.setTimeout(() => delete element.dataset.hop, 620);
      return;
    }
    const from = held.get() * window.innerWidth;
    place.jump(held.get());
    held.set(-1);
    delete element.dataset.held;
    goHome(from);
  };

  useEffect(() => {
    const element = runner.current;
    if (!mascot || !element) return;
    const nav = document.querySelector<HTMLElement>(HOME_NAV);
    const again = () => tick.set(tick.get() + 1);
    let frame = 0;
    let show = 0;
    let quiet = 0;
    let doze = 0;
    const follow = (until: number) => {
      again();
      if (performance.now() < until) frame = requestAnimationFrame(() => follow(until));
    };
    // Out of sight until the bar has finished shrinking; gone again the moment it grows back.
    const sync = () => {
      window.clearTimeout(show);
      const waits = !!nav && nav.dataset.scrolled !== "true";
      if (waits) return void (element.dataset.off = "");
      if (!("off" in element.dataset)) return;
      show = window.setTimeout(
        () => {
          away.jump(0);
          again();
          delete element.dataset.off;
        },
        nav ? 560 : 0,
      );
    };
    const act = () => (element.dataset.act = document.querySelector<HTMLElement>(HOME_LINK)?.dataset.id ?? "");
    const watch = new MutationObserver((changes) => {
      if (changes.some((change) => change.attributeName === "data-scrolled")) sync();
      if (changes.some((change) => change.attributeName === "aria-current")) {
        act();
        if (held.get() < 0 && !peek.current && !("off" in element.dataset)) goHome(x.get());
      }
      cancelAnimationFrame(frame);
      follow(performance.now() + 700);
    });
    if (nav) watch.observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current", "data-scrolled"] });
    // While the page is moving he does the move that belongs to the section on screen.
    // And when the reader reaches the very end and stops, he nods off. Any scroll wakes him.
    const moved = () => {
      again();
      delete element.dataset.sleep;
      element.dataset.busy = "";
      window.clearTimeout(quiet);
      window.clearTimeout(doze);
      quiet = window.setTimeout(() => delete element.dataset.busy, 1600);
      doze = window.setTimeout(() => {
        const page = document.documentElement;
        if (window.scrollY < 200 || window.scrollY + window.innerHeight < page.scrollHeight - 80 || held.get() >= 0) return;
        delete element.dataset.busy;
        element.dataset.sleep = "";
      }, 1700);
    };
    // Point at a link and he comes over to it; leave the links and he goes back to his own.
    const look = (to: HTMLElement | null) => {
      if (to === peek.current || held.get() >= 0 || "off" in element.dataset) return;
      const from = x.get();
      peek.current = to;
      goHome(from);
    };
    const links = nav?.querySelector<HTMLElement>(".v4-nav-links");
    const hover = (event: MouseEvent) => look((event.target as HTMLElement).closest<HTMLElement>("a[data-id]"));
    const leave = () => look(null);
    links?.addEventListener("mouseover", hover);
    links?.addEventListener("mouseleave", leave);
    const resized = () => {
      sync();
      again();
    };
    window.addEventListener("scroll", moved, { passive: true });
    window.addEventListener("resize", resized);
    act();
    sync();
    follow(performance.now() + 1500); // fonts and layout settle after load
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(show);
      window.clearTimeout(quiet);
      window.clearTimeout(doze);
      trip.current?.stop();
      watch.disconnect();
      links?.removeEventListener("mouseover", hover);
      links?.removeEventListener("mouseleave", leave);
      window.removeEventListener("scroll", moved);
      window.removeEventListener("resize", resized);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mascot]);

  useMotionValueEvent(speed, "change", (value) => {
    const element = runner.current;
    if (!element) return;
    const moving = Math.abs(value) > 6 && !("off" in element.dataset);
    element.dataset.run = String(moving);
    // He faces the way the page reads. He turns round only while really running back to a tab on
    // his left, never because the bar shifted a little under him.
    element.dataset.back = String(moving && value < -120);
  });
  // Running into either end of the nav bar knocks the whole bar, and every item he runs past on
  // it (the name, each link, the buttons) gets a knock of its own.
  useMotionValueEvent(x, "change", (value) => {
    const element = runner.current;
    const nav = document.querySelector<HTMLElement>(".v4-nav");
    if (!mascot || !element || !nav || window.innerWidth < 768) return;
    const running = held.get() < 0 && !("off" in element.dataset) && Math.abs(speed.get()) > 60; // really running, not the bar shifting under him
    const box = nav.getBoundingClientRect();
    const now = nav.dataset.scrolled !== "true" ? null : value < box.left ? -1 : value > box.right ? 1 : 0;
    if (running && now !== null && side.current !== null && now !== side.current) {
      const edge = (now === 0 ? side.current : now) < 0 ? box.left : box.right;
      nav.dataset.bump = now > side.current ? "r" : "l";
      element.dataset.bonk = "";
      burst(edge, box.top + box.height / 2, 9);
      window.setTimeout(() => {
        delete nav.dataset.bump;
        delete element.dataset.bonk;
      }, 480);
    }
    side.current = now;
    let item: Element | null = null;
    nav.querySelectorAll(".v4-nav-name, .v4-nav-links > a, .v4-nav-links > button").forEach((each) => {
      const spot = each.getBoundingClientRect();
      if (spot.width && value >= spot.left && value <= spot.right) item = each;
    });
    if (item !== over.current) {
      const hit = item as HTMLElement | null;
      if (hit && running && !hit.dataset.hit) {
        hit.dataset.hit = speed.get() < 0 ? "l" : "r";
        window.setTimeout(() => delete hit.dataset.hit, 440);
      }
      over.current = item;
    }
  });
  if (!mascot) return null;
  return (
    <motion.span ref={runner} className="runner" style={{ x: shift }} data-run="false" data-back="false" data-off="" aria-hidden="true">
      <Mascot />
      <span className="runner-grip" title="Drag me to move through the page" onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} />
    </motion.span>
  );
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

// Whose work it was, as a small logo. My own projects carry my initials.
function Mark({ of }: { of: string }) {
  const mark = MARKS.find(([word]) => of.toLowerCase().includes(word.toLowerCase()));
  return mark ? (
    <img className="work-logo" src={mark[1]} alt="" />
  ) : (
    <span className="work-logo work-logo-me" aria-hidden="true">
      AJ
    </span>
  );
}

// One project. The card turns green under the pointer and swaps its tags for my part in it. A tap does the same on a phone.
function BuildFace({ build, onToggle }: { build: Build; onToggle: () => void }) {
  return (
    <div className="work-card-face" onClick={onToggle}>
      <p className="work-when">
        <Mark of={build.where} />
        <span>{build.year ? `${build.where}, ${build.year}` : build.where}</span>
      </p>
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
  );
}

function Feature() {
  return (
    <Reveal className="wall-feature">
      <div>
        <p className="work-when">
          <Mark of="My own" />
          <span>My own, on the side, still building</span>
        </p>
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
  );
}

// One wall for everything: work and my own projects side by side, no ranking by employer.
// On a wide screen the wall is pinned: the heading and a running count hold the middle while
// four columns of cards travel past it, two going up and two going down. On smaller screens
// the cards are an ordinary list and the count rides along at the top.
const COLS = 4;
export function Builds() {
  const calm = !!useReducedMotion();
  const moving = useWide(1200) && !calm;
  const swipe = !useWide(768); // on a phone the wall is one row you swipe through
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [seen, setSeen] = useState(1);
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const cols = useRef<(HTMLUListElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const toggle = (id: string) => setOpen((now) => (now === id ? null : id));

  const place = useCallback(
    (part: number) => {
      if (moving) {
        const height = pin.current?.clientHeight ?? 0;
        cols.current.forEach((col, index) => {
          if (!col) return;
          const travel = Math.max(0, col.scrollHeight - height * 0.78);
          const from = index % 2 ? -travel : height * 0.2;
          const to = index % 2 ? height * 0.2 : -travel;
          col.style.transform = `translate3d(0, ${(from + (to - from) * part).toFixed(1)}px, 0)`;
        });
        setSeen(Math.min(builds.length, Math.round(COLS + part * (builds.length - COLS))));
        return;
      }
      const cards = section.current?.querySelectorAll(".work-card") ?? [];
      let passed = 0;
      cards.forEach((card) => {
        const box = card.getBoundingClientRect();
        if (swipe ? box.left < window.innerWidth * 0.72 : box.top < window.innerHeight * 0.72) passed += 1;
      });
      setSeen(Math.max(1, passed));
    },
    [moving, swipe],
  );
  useMotionValueEvent(scrollYProgress, "change", place);
  useEffect(() => {
    const again = () => place(scrollYProgress.get());
    again();
    window.addEventListener("resize", again);
    window.addEventListener("scroll", again, { passive: true });
    // The row's own sideways scroll does not reach the window, so catch it on the way down.
    const here = section.current;
    here?.addEventListener("scroll", again, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", again);
      window.removeEventListener("scroll", again);
      here?.removeEventListener("scroll", again, { capture: true });
    };
  }, [place, scrollYProgress, all]);

  const count = (
    <p className="deck-count v4-display" aria-label={`${builds.length} things built`}>
      <span key={seen} aria-hidden="true">
        {seen}
      </span>
      <small aria-hidden="true">of {builds.length} built</small>
    </p>
  );

  if (moving) {
    const column = (index: number) => (
      <div className="deck-col" key={index}>
        <ul
          ref={(element) => {
            cols.current[index] = element;
          }}
        >
          {builds
            .filter((_, at) => at % COLS === index)
            .map((build) => (
              <li key={build.id} className="work-card" data-open={open === build.id} data-mine={build.mine}>
                <BuildFace build={build} onToggle={() => toggle(build.id)} />
              </li>
            ))}
        </ul>
      </div>
    );
    return (
      <>
        <section id="built" ref={section} className="deck">
          <div className="deck-pin" ref={pin}>
            {column(0)}
            {column(1)}
            <div className="deck-head">
              {count}
              <h2 className="v4-h2">Everything I have built.</h2>
              <p className="v4-lede">Work and side projects on one wall. Keep scrolling and it fills up.</p>
            </div>
            {column(2)}
            {column(3)}
          </div>
        </section>
        <section className="v4-panel v4-wide wall-panel wall-after">
          <Feature />
        </section>
      </>
    );
  }

  const shown = all || swipe ? builds : builds.slice(0, 8);
  return (
    <section id="built" ref={section} className="v4-panel v4-wide wall-panel">
      <Reveal className="wall-head">
        <h2 className="v4-h2">Everything I have built.</h2>
        <p className="v4-lede">Work and side projects on one wall.</p>
      </Reveal>
      <div className="wall-count">{count}</div>
      <ul className="wall">
        {shown.map((build, index) => (
          // Each card arrives by itself. Cards added later by the button below must not wait for a parent that has already finished.
          <motion.li
            key={build.id}
            className="work-card"
            initial={calm ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -6% 0px" }}
            transition={{ duration: 0.6, ease: EASE, delay: (index % 3) * 0.07 }}
            onPointerMove={tilt}
            onPointerLeave={settle}
            data-open={open === build.id}
            data-mine={build.mine}
          >
            <BuildFace build={build} onToggle={() => toggle(build.id)} />
          </motion.li>
        ))}
      </ul>
      {!all && builds.length > shown.length && (
        <button type="button" className="wall-all" onClick={() => setAll(true)}>
          Show all {builds.length} builds
        </button>
      )}
      <Feature />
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
function Logo({ of, or: Fallback }: { of: string; or?: Glyph }) {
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
function Icon({ of: Shape }: { of: Glyph }) {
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
  const calm = useReducedMotion();
  return (
    <section id="about" className="v4-panel about">
      <div className="about-top">
        <Reveal>
          <h2 className="v4-h2">A product manager who builds the first version.</h2>
          <p className="v4-lede about-lede">I talk to customers, write the spec, then build the first version myself with coding agents before engineers take it to production.</p>
          <ul className="notes" aria-label="Things I have written">
            {writing.map((note) => (
              <li key={note.url}>
                <a className="note" href={note.url} {...outside}>
                  <span className="note-from">
                    <img src={note.icon} alt="" loading="lazy" />
                    {note.where}
                    <small>{note.when}</small>
                  </span>
                  <strong className="note-title v4-display">{note.title}</strong>
                  <span className="note-line">{note.line}</span>
                  <span className="note-go">{note.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="about-words">
          <h3 className="about-how-title">How I build</h3>
          <ul className="how-grid">
            {systems.map((system, index) => (
              <motion.li
                key={system.title}
                className="how-card"
                initial={calm ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.55, ease: EASE, delay: index * 0.08 }}
              >
                <strong className="v4-display">{system.title}</strong>
                <p>{system.description}</p>
                <ul className="how-tags">
                  {system.metrics.map((metric) => (
                    <li key={metric}>{metric}</li>
                  ))}
                </ul>
              </motion.li>
            ))}
          </ul>
        </div>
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

// A row of tabs where the chosen one is a pill that slides over from the last choice.
function Tabs({ id, label, tabs, active, onPick, className }: { id: string; label: string; tabs: { key: string; label: React.ReactNode }[]; active: number; onPick: (index: number) => void; className?: string }) {
  return (
    <div className={className ? `v4-tabs ${className}` : "v4-tabs"} role="tablist" aria-label={label}>
      {tabs.map((tab, index) => (
        <button key={tab.key} type="button" role="tab" aria-selected={index === active} className="v4-tab tab-slide" onClick={() => onPick(index)}>
          {index === active && <motion.span layoutId={id} className="tab-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// What is under the tabs: the old set drifts up and out, the new one comes up into place.
function Swap({ id, children }: { id: React.Key; children: React.ReactNode }) {
  const calm = useReducedMotion();
  return (
    <div className="swap">
      {/* the old set leaves while the new one arrives, so a tab never waits on an animation */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
        key={id}
        initial={calm ? false : { opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        exit={calm ? undefined : { opacity: 0, y: -16, transition: { duration: 0.16 } }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// The picture at the top of a card: the organisation's own logo, or an icon where there is none.
function Art({ of, or: Fallback }: { of: string; or?: Glyph }) {
  const mark = MARKS.find(([word]) => of.toLowerCase().includes(word.toLowerCase()));
  return (
    <span className="more-art" data-logo={mark ? "" : undefined} aria-hidden="true">
      {mark ? <img src={mark[1]} alt="" /> : Fallback ? <Fallback size={56} strokeWidth={1.5} /> : null}
    </span>
  );
}
const lean = (index: number) => ({ className: "more-card life-card", style: { "--i": index } as React.CSSProperties, onPointerMove: tilt, onPointerLeave: settle });

function Life() {
  const [active, setActive] = useState(0);
  const topic = lifeTopics[active];
  return (
    <>
      <Tabs
        id="life-pill"
        label="Topics"
        className="tabs-sub"
        active={active}
        onPick={setActive}
        tabs={lifeTopics.map((entry) => ({
          key: entry.title,
          label: topicName(entry.title),
        }))}
      />
      <Swap id={topic.title}>
        <ul className="more-cards">
          {topic.content.items.map((item, index) => (
            <li key={item.name} {...lean(index)}>
              <span className="life-art" data-tone={index % 2 ? "ink" : "lime"}>
                {item.image ? (
                  <img src={item.image} alt={item.alt} loading="lazy" style={item.at ? { objectPosition: item.at } : undefined} />
                ) : (
                  <span className="life-poster v4-display" aria-hidden="true">
                    <b>{item.name}</b>
                    {item.by && <small>{item.by}</small>}
                  </span>
                )}
              </span>
              <strong className="v4-display">{item.name}</strong>
              <span>{item.why}</span>
              {item.link && (
                <a className="v4-link life-link" href={item.link.href} {...outside}>
                  {item.link.label}
                </a>
              )}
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
      </Swap>
    </>
  );
}

// Everything a resume would list, one tab at a time, with the first already open.
const chapters = [
  {
    title: "Studied",
    body: () => (
      <ul className="more-cards">
        {educationData.map((school, index) => (
          <li key={school.degree} {...lean(index)}>
            <Art of={school.institution} />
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
        {awards.map((award, index) => (
          <li key={award.name} {...lean(index)}>
            <Art of={award.detail} or={CupMark} />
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
        {caseStudies.map((project, index) => {
          const link = linkFor(project);
          return (
            <li key={project.name} {...lean(index)}>
              <Art of={project.name} or={PageMark} />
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
      <Tabs id="more-pill" label="The rest of me" className="more-tabs" active={open} onPick={setOpen} tabs={chapters.map((chapter) => ({ key: chapter.title, label: chapter.title }))} />
      <div className="more-body">
        <Swap id={open}>{chapters[open].body()}</Swap>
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


const FOOT_LINKS = [
  { id: "top", label: "Home" },
  { id: "agents", label: "Agents" },
  { id: "built", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const NAME = "Animesh Jhawar";

// The letters of the name rise toward the pointer and fall away on either side of it, like a
// wave following the hand. Each letter is told how near the pointer is; the stylesheet does the rest.
function wave(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const reach = parseFloat(getComputedStyle(event.currentTarget).fontSize) * 1.7;
  event.currentTarget.querySelectorAll<HTMLElement>("b").forEach((letter) => {
    const box = (letter.parentElement as HTMLElement).getBoundingClientRect();
    const near = Math.max(0, 1 - Math.abs(event.clientX - (box.left + box.width / 2)) / reach);
    letter.style.setProperty("--lift", (near * near).toFixed(3));
  });
}
function still(event: React.PointerEvent<HTMLElement>) {
  event.currentTarget.querySelectorAll<HTMLElement>("b").forEach((letter) => letter.style.setProperty("--lift", "0"));
}

// The sign-off under every page, centred: the name as wide as the page, the way around the
// site, and where else to find me. On the home page it sits under the last section and is
// uncovered as that section scrolls away (`under`), growing into place as it appears.
// On any other page (`away`) the links lead back to the home page.
export function SiteFoot({ away = false, under = false }: { away?: boolean; under?: boolean }) {
  const foot = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!under) return;
    const read = () => {
      const element = foot.current;
      const holder = element?.parentElement;
      if (!element || !holder) return;
      const page = document.documentElement;
      const part = Math.max(0, Math.min(1, (window.scrollY + window.innerHeight - (page.scrollHeight - holder.offsetHeight)) / holder.offsetHeight));
      element.style.setProperty("--show", part.toFixed(3));
      if (part > 0.45) setShown(true);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [under]);

  return (
    <div className="site-foot" ref={foot} data-under={under ? "dark" : undefined}>
      {/* The line that clips the name is what gets watched: the letters start hidden, so they could never count as on screen. */}
      <motion.p
        className="site-name v4-display"
        aria-label={NAME}
        initial="below"
        animate={shown ? "up" : "below"}
        onViewportEnter={under ? undefined : () => setShown(true)}
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.035 }}
        onPointerMove={wave}
        onPointerLeave={still}
      >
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
        <a className="site-links-new" href="/agent-wrapped/">
          Agent Wrapped <small>new</small>
        </a>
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
        <span>My own corner of the internet. © 2027</span>
      </p>
    </div>
  );
}

type Fields = { name: string; email: string; phone: string; message: string };
const BLANK: Fields = { name: "", email: "", phone: "", message: "" };
const LONGEST = 1200;

// What is wrong with what has been typed, said the way I would say it across a table.
function problems(fields: Fields) {
  const found: Partial<Record<keyof Fields, string>> = {};
  const email = fields.email.trim();
  const phone = fields.phone.trim();
  if (fields.name.trim().length < 2) found.name = "Tell me your name.";
  if (!email) found.email = "I need an email to reply to.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) found.email = "That email does not look right. Check for a typo.";
  if (phone && (/[^\d\s()+-]/.test(phone) || phone.replace(/\D/g, "").length < 7 || phone.replace(/\D/g, "").length > 15)) found.phone = "Digits only, 7 to 15 of them. Add the country code if you are outside India.";
  if (fields.message.trim().length < 10) found.message = "A line or two helps me reply well.";
  return found;
}

function Field({ id, label, hint, error, ok, grow, children }: { id: string; label: string; hint?: string; error?: string; ok?: boolean; grow?: boolean; children: React.ReactNode }) {
  return (
    <label className="field" data-bad={error ? "" : undefined} data-ok={ok ? "" : undefined} data-grow={grow ? "" : undefined}>
      <span className="field-top">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      {children}
      <span className="field-msg" id={`${id}-msg`} aria-live="polite">
        {error}
      </span>
    </label>
  );
}

// A short form that reaches me directly, beside every other way to find me. Each field is
// checked when you leave it, and again when you send.
export function Contact() {
  const [values, setValues] = useState<Fields>(BLANK);
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [shake, setShake] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const errors = problems(values);
  const bad = (key: keyof Fields) => (touched[key] ? errors[key] : undefined);
  const good = (key: keyof Fields) => !!touched[key] && !errors[key] && values[key].trim().length > 0;
  const bind = (key: keyof Fields) => ({
    name: key,
    value: values[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((old) => ({ ...old, [key]: event.target.value })),
    onBlur: () => setTouched((old) => ({ ...old, [key]: true })),
    "aria-invalid": bad(key) ? true : undefined,
    "aria-describedby": `${key}-msg`,
  });

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, email: true, phone: true, message: true });
    const first = (["name", "email", "phone", "message"] as const).find((key) => errors[key]);
    if (first) {
      setShake((count) => count + 1);
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    try {
      const phone = values.phone.trim();
      const message = values.message.trim();
      const response = await fetch("/.netlify/functions/saveContact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The number rides along inside the message, so nothing about how messages are stored has to change.
        body: JSON.stringify({ name: values.name.trim(), email: values.email.trim(), message: phone ? `${message}\n\nPhone: ${phone}` : message, useCase: "Portfolio" }),
      });
      if (!response.ok) throw new Error("not saved");
      const box = form.current?.getBoundingClientRect();
      setValues(BLANK);
      setTouched({});
      setState("sent");
      if (box) burst(box.left + box.width / 2, box.top + box.height / 2, 40);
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
      <p className="v4-lede">Happy to talk about AI agents, product work or pharmacies that still bill on paper.</p>

      <div className="contact-grid">
        <form ref={form} className="contact-form" noValidate onSubmit={send} data-shake={shake ? (shake % 2 ? "a" : "b") : undefined}>
          <HelloToon />
          {state === "sent" ? (
            <div className="contact-sent" role="status">
              <strong className="v4-display">Sent.</strong>
              <p>Thank you for writing. I will reply by email.</p>
              <button type="button" className="v4-tab" onClick={() => setState("idle")}>
                Send another
              </button>
            </div>
          ) : (
            <>
              <div className="field-pair">
                <Field id="name" label="Your name" error={bad("name")} ok={good("name")}>
                  <input type="text" autoComplete="name" {...bind("name")} />
                </Field>
                <Field id="email" label="Your email" error={bad("email")} ok={good("email")}>
                  <input type="email" inputMode="email" autoComplete="email" {...bind("email")} />
                </Field>
              </div>
              <Field id="phone" label="Your number" hint="Optional" error={bad("phone")} ok={good("phone")}>
                <input type="tel" inputMode="tel" autoComplete="tel" {...bind("phone")} />
              </Field>
              <Field id="message" label="What is on your mind" hint={`${values.message.length} of ${LONGEST}`} error={bad("message")} grow>
                <textarea rows={5} maxLength={LONGEST} {...bind("message")} />
              </Field>
              <div className="contact-send">
                <button type="submit" className="v4-run" disabled={state === "sending"}>
                  {state === "sending" ? "Sending" : "Send message"}
                </button>
                <p className="contact-private">Your details reach only me. I use them to reply, and for nothing else.</p>
                <p className="contact-note" role="status">
                  {state === "failed" && (
                    <>
                      That did not send. Email me at <a href="mailto:jhawaranimesh12@gmail.com">jhawaranimesh12@gmail.com</a> instead.
                    </>
                  )}
                </p>
              </div>
            </>
          )}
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
                  <Icon of={DayMark} />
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
    </section>
  );
}
