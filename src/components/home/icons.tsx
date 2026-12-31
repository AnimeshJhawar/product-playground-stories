// The few small pictures the site needs, drawn here in one hand: square ends, one line weight,
// the same plain shapes as the marks in the agent diagram.
export type Glyph = (props: { size?: number; strokeWidth?: number; className?: string }) => JSX.Element;

const draw =
  (shape: JSX.Element): Glyph =>
  ({ size = 24, strokeWidth = 2, className }) => (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      {shape}
    </svg>
  );

export const PlusMark = draw(<path d="M12 4v16M4 12h16" />);

// A cup on a block
export const CupMark = draw(
  <>
    <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
    <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8" />
  </>,
);

// A page with a folded corner and three lines of writing
export const PageMark = draw(
  <>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 16h6" />
  </>,
);

// A calendar page with one day filled in
export const DayMark = draw(
  <>
    <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
    <path d="M13 14h3v3h-3z" fill="currentColor" />
  </>,
);

export const MicMark = draw(
  <>
    <path d="M9 4h6v8H9z" />
    <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
  </>,
);
