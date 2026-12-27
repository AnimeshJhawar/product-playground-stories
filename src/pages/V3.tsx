import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic } from "lucide-react";
import { EXAMPLES, rupees, useCounter } from "@/components/v2/useCounter";
import "@/components/v2/v3.css";

// Redesign mockup, second look: loud signboard colours, and the bill prints as a till receipt.
// Opened with ?v3. Same counter logic as ?v2, different skin.

const work = [
  { tone: "green", when: "2026, Gushwork", title: "Gushwork Ads", what: "AI researches the business and drafts the ads. The owner approves. It goes live." },
  { tone: "red", when: "2026, Gushwork", title: "An AI sales rep", what: "Calls and emails every new lead in the client's name, then hands over the interested ones." },
  { tone: "plum", when: "2026, Gushwork", title: "Keyword research that plans itself", what: "Agents work out which searches a client's pages should go after." },
  { tone: "paper", when: "2024, Tata 1mg", title: "Lab test booking, rebuilt", what: "How more than five million people a month find, book and read their lab tests." },
];

function Receipt() {
  const { bill, total, text, setText, heard, listening, take, toggleMic, micAvailable } = useCounter();

  return (
    <div>
      <form
        className="v3-say"
        onSubmit={(event) => {
          event.preventDefault();
          take(text);
        }}
      >
        <input
          aria-label="Tell the counter what the customer wants"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="do Crocin aur ek Dolo"
          autoComplete="off"
          enterKeyHint="done"
        />
        {micAvailable && (
          <button
            type="button"
            className="v3-round v3-round-mic"
            aria-pressed={listening}
            aria-label={listening ? "Stop listening" : "Speak the order"}
            onClick={toggleMic}
          >
            <Mic size={20} />
          </button>
        )}
        <button type="submit" className="v3-round">Bill it</button>
      </form>

      <div className="v3-chips">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" className="v3-chip" onClick={() => take(example)}>
            {example}
          </button>
        ))}
      </div>

      <p className="v3-heard" aria-live="polite">
        {listening ? "Listening…" : heard ? heard.note : "Tap an order and watch the bill print."}
      </p>

      <div className="v3-receipt">
        <div className="v3-receipt-head">DawaDaar counter</div>
        <div className="v3-receipt-sub">Bill no. 0142</div>
        <hr className="v3-dash" />
        <ul className="v3-lines">
          <AnimatePresence initial={false}>
            {bill.map((line) => (
              <motion.li
                key={line.item.id}
                className="v3-line"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <span>
                  {line.qty} x {line.item.name}
                </span>
                <span>{rupees(line.qty * line.item.rate)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
          {bill.length === 0 && <li className="v3-empty">Nothing billed yet.</li>}
        </ul>
        <hr className="v3-dash" />
        <div className="v3-sum">
          <span>Total</span>
          <span>{rupees(total)}</span>
        </div>
        <div className="v3-receipt-foot">
          <button type="button" onClick={() => take("naya bill")} disabled={bill.length === 0}>
            New bill
          </button>
          <span>Sample prices</span>
        </div>
      </div>
    </div>
  );
}

export default function V3() {
  return (
    <div className="v3">
      <div className="v3-wrap">
        <header className="v3-top">
          <a href="?v3">Animesh Jhawar</a>
          <a className="v3-call" href="https://topmate.io/animesh_jhawar_iitd" target="_blank" rel="noopener noreferrer">
            Book a call
          </a>
        </header>

        <section className="v3-hero">
          <div>
            <h1 className="v3-statement">I build AI agents that do the work a small business never gets to.</h1>
            <p className="v3-lede">
              I'm Animesh, a product manager at Gushwork in Bengaluru. Don't read about it. Run the counter.
            </p>
          </div>
          <div>
            <Receipt />
            <p className="v3-caption">
              A toy cut of DawaDaar, my side project: a pharmacy counter that bills from plain speech.{" "}
              <a href="https://dawadaar.up.railway.app" target="_blank" rel="noopener noreferrer">
                Open the full demo
              </a>
            </p>
          </div>
        </section>
      </div>

      <ul className="v3-bands" id="work">
        {work.map((entry) => (
          <li key={entry.title} className={`v3-band ${entry.tone}`}>
            <div className="v3-wrap v3-band-inner">
              <h3>{entry.title}</h3>
              <p>
                <span className="when">{entry.when}</span>
                {entry.what}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
