import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MicMark } from "./icons";
import { EXAMPLES, rupees, useCounter } from "./useCounter";

export default function CounterToy() {
  const { bill, total, text, setText, heard, listening, take, toggleMic, micAvailable } = useCounter();

  return (
    <div className="till-pad">
      <div className="till-pad-head">
        <span className="till-pad-title">Pharmacy counter</span>
        <span className="till-pad-meta">Bill no. 0142</span>
      </div>

      <form
        className="till-say"
        onSubmit={(event) => {
          event.preventDefault();
          take(text);
        }}
      >
        <label htmlFor="till-order">Tell the counter what the customer wants</label>
        <div className="till-say-row">
          <input
            id="till-order"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="do Crocin aur ek Dolo"
            autoComplete="off"
            enterKeyHint="done"
          />
          {micAvailable && (
            <button
              type="button"
              className="till-btn till-btn-mic"
              aria-pressed={listening}
              aria-label={listening ? "Stop listening" : "Speak the order"}
              onClick={toggleMic}
            >
              <MicMark size={20} />
            </button>
          )}
          <button type="submit" className="till-btn">Add to bill</button>
        </div>
        <div className="till-chips">
          {EXAMPLES.map((example) => (
            <button key={example} type="button" className="till-chip" onClick={() => take(example)}>
              {example}
            </button>
          ))}
        </div>
        <p className="till-heard" aria-live="polite">
          {listening
            ? "Listening…"
            : heard && (
                <>
                  {heard.said && <>Heard "{heard.said}". </>}
                  <strong>{heard.note}</strong>
                </>
              )}
        </p>
      </form>

      <table className="till-bill">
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
            <tr className="till-bill-empty">
              <td colSpan={4}>Nothing billed yet. Tap an order above, or type your own.</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="till-total">
        <span>Total</span>
        <span>{rupees(total)}</span>
      </div>

      <div className="till-pad-foot">
        <button type="button" className="till-link-btn" onClick={() => take("naya bill")} disabled={bill.length === 0}>
          New bill
        </button>
        <span className="till-quiet">Sample prices</span>
      </div>
    </div>
  );
}
