import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic } from "lucide-react";
import { EXAMPLES, rupees, useCounter } from "./useCounter";

export default function CounterToy() {
  const { bill, total, text, setText, heard, listening, take, toggleMic, micAvailable } = useCounter();

  return (
    <div className="v2-pad">
      <div className="v2-pad-head">
        <span className="v2-pad-title">Pharmacy counter</span>
        <span className="v2-pad-meta">Bill no. 0142</span>
      </div>

      <form
        className="v2-say"
        onSubmit={(event) => {
          event.preventDefault();
          take(text);
        }}
      >
        <label htmlFor="v2-order">Tell the counter what the customer wants</label>
        <div className="v2-say-row">
          <input
            id="v2-order"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="do Crocin aur ek Dolo"
            autoComplete="off"
            enterKeyHint="done"
          />
          {micAvailable && (
            <button
              type="button"
              className="v2-btn v2-btn-mic"
              aria-pressed={listening}
              aria-label={listening ? "Stop listening" : "Speak the order"}
              onClick={toggleMic}
            >
              <Mic size={20} />
            </button>
          )}
          <button type="submit" className="v2-btn">Add to bill</button>
        </div>
        <div className="v2-chips">
          {EXAMPLES.map((example) => (
            <button key={example} type="button" className="v2-chip" onClick={() => take(example)}>
              {example}
            </button>
          ))}
        </div>
        <p className="v2-heard" aria-live="polite">
          {listening
            ? "Listening…"
            : heard && (
                <>
                  {heard.said && <>Heard “{heard.said}”. </>}
                  <strong>{heard.note}</strong>
                </>
              )}
        </p>
      </form>

      <table className="v2-bill">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="num">Rate</th>
            <th scope="col" className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {bill.map((line) => (
              <motion.tr
                key={line.item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <td>{line.item.name}</td>
                <td className="num">{line.qty}</td>
                <td className="num">{rupees(line.item.rate)}</td>
                <td className="num">{rupees(line.qty * line.item.rate)}</td>
              </motion.tr>
            ))}
          </AnimatePresence>
          {bill.length === 0 && (
            <tr className="v2-bill-empty">
              <td colSpan={4}>Nothing billed yet. Tap an order above, or type your own.</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="v2-total">
        <span>Total</span>
        <span>{rupees(total)}</span>
      </div>

      <div className="v2-pad-foot">
        <button type="button" className="v2-link-btn" onClick={() => take("naya bill")} disabled={bill.length === 0}>
          New bill
        </button>
        <span className="v2-quiet">Sample prices</span>
      </div>
    </div>
  );
}
