import React from "react";
import CounterToy from "@/components/v2/CounterToy";
import "@/components/v2/v2.css";

// Redesign mockup: the first screen and one playable piece of work.
// Opened with ?v2 while the current site stays as it is.

const work = [
  {
    year: "2026",
    title: "Gushwork Ads",
    where: "Gushwork",
    what: "An ads service for industrial businesses. AI researches the company and drafts the creative, the owner approves it, and it goes live.",
  },
  {
    year: "2026",
    title: "An AI sales rep",
    where: "Gushwork",
    what: "Calls and emails every new lead in the client's name, handles the replies, and hands over the ones who are interested.",
  },
  {
    year: "2026",
    title: "Keyword research that plans itself",
    where: "Gushwork",
    what: "A pipeline of agents that works out which searches a client's pages should go after.",
  },
  {
    year: "2024",
    title: "Lab test booking, rebuilt",
    where: "Tata 1mg",
    what: "Redesigned how more than five million people a month find, book and read their lab tests.",
  },
];

export default function V2() {
  return (
    <div className="v2">
      <div className="v2-wrap">
        <header className="v2-top">
          <a className="v2-top-name" href="?v2">Animesh Jhawar</a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="https://www.linkedin.com/in/animeshjhawar/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://topmate.io/animesh_jhawar_iitd" target="_blank" rel="noopener noreferrer">Book a call</a>
          </nav>
        </header>

        <main>
          <section className="v2-hero">
            <div>
              <h1 className="v2-statement">
                I build AI agents that do the work a small business never gets to.
              </h1>
              <p className="v2-lede">
                I'm Animesh, a product manager at Gushwork in Bengaluru. I design the agents that run ads,
                chase leads and plan content for small businesses, and I build the first version myself.
              </p>
              <p className="v2-lede v2-quiet">
                The quickest way to see what that means is to use one. This is a small pharmacy counter
                that bills from plain speech, Hindi and English mixed.
              </p>
            </div>

            <div>
              <CounterToy />
              <p className="v2-caption">
                A toy cut of DawaDaar, my side project for small Indian pharmacies. The real one also takes
                in stock and tracks credit.{" "}
                <a href="https://dawadaar.up.railway.app" target="_blank" rel="noopener noreferrer">
                  Open the full demo
                </a>
              </p>
            </div>
          </section>

          <section id="work" className="v2-work">
            <h2>Work</h2>
            <ul className="v2-ledger">
              {work.map((entry) => (
                <li key={entry.title}>
                  <span className="year">{entry.year}</span>
                  <span className="title">
                    {entry.title}
                    <span className="where">{entry.where}</span>
                  </span>
                  <span className="what">{entry.what}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}
