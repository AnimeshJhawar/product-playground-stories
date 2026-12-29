import { useEffect, useState } from "react";

// True when the window is at least this many pixels wide.
export function useWide(pixels: number) {
  const query = `(min-width: ${pixels}px)`;
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return wide;
}
