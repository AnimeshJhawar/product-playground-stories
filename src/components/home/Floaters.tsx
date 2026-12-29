import React from "react";

// Small shapes drifting behind a section: the same circle, diamond and square the agents are
// drawn with. Decoration only, hidden from screen readers and still under reduced motion.

const SHAPES = ["ring", "diamond", "square", "dot"] as const;

// Spread by a fixed pattern so the page looks the same on every visit.
const spots = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    shape: SHAPES[index % SHAPES.length],
    left: (index * 37 + 11) % 100,
    top: (index * 53 + 7) % 100,
    size: 10 + ((index * 7) % 5) * 6,
    time: 9 + ((index * 5) % 7) * 2,
    lime: index % 5 === 2,
  }));

export default function Floaters({ count = 12 }: { count?: number }) {
  return (
    <div className="floaters" aria-hidden="true">
      {spots(count).map((spot, index) => (
        <span
          key={index}
          data-shape={spot.shape}
          data-lime={spot.lime || undefined}
          style={{ left: `${spot.left}%`, top: `${spot.top}%`, width: spot.size, height: spot.size, animationDuration: `${spot.time}s`, animationDelay: `${-index * 1.3}s` }}
        />
      ))}
    </div>
  );
}

// A band of words that never stops moving. The list is written twice so the loop has no seam.
export function Ticker({ words }: { words: string[] }) {
  const row = (hidden: boolean) => (
    <span className="ticker-row" aria-hidden={hidden || undefined}>
      {words.map((word, index) => (
        <span className="ticker-item" key={word}>
          <span className="v4-display">{word}</span>
          <i data-shape={SHAPES[index % 3]} aria-hidden="true" />
        </span>
      ))}
    </span>
  );
  return (
    <div className="ticker">
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
