import type React from "react";

// One way to travel to a section, shared by the menu and every in-page button: glide there
// (or jump, for people who ask for less motion), keep the address in step, and hand keyboard
// focus to the section so the next Tab continues from where the reader landed.
export function goTo(event: React.MouseEvent, id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  event.preventDefault();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  // The menu bar slims down as the page leaves the top, which moves everything under it. So once
  // the glide ends, look again and close whatever gap that left.
  if (!calm && "onscrollend" in window) {
    window.addEventListener("scrollend", () => element.scrollIntoView({ behavior: "smooth", block: "start" }), { once: true });
  }
  if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
  if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
  element.dataset.landed = "";
  element.focus({ preventScroll: true });
}

// Arriving from another page with a section in the address (the recap page's header links here):
// the sections do not exist until the page has drawn itself, so the browser's own jump misses.
// Jump now, then keep the section in place while fonts and images settle and the page finds its
// final length. Stop the moment the reader scrolls for themselves, and after three seconds anyway.
export function arriveAt() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const element = id ? document.getElementById(id) : null;
  if (!element) return () => undefined;
  const land = () => element.scrollIntoView({ behavior: "instant", block: "start" });
  land();
  const watch = new ResizeObserver(land);
  watch.observe(document.body);
  const mine = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const stop = () => {
    watch.disconnect();
    window.clearTimeout(timer);
    mine.forEach((name) => window.removeEventListener(name, stop));
  };
  const timer = window.setTimeout(stop, 3000);
  mine.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  return stop;
}

// A soft stretch when the wheel pushes past the very top or bottom of the page, easing back
// when it stops. Normal scrolling is untouched. Apple devices and touch screens already
// stretch on their own, so this stays out of their way.
export function springEnds(top: HTMLElement | null, bottom: HTMLElement | null) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const apple = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
  if (calm || touch || apple || !top || !bottom) return () => undefined;
  const LIMIT = 34;
  let pull = 0;
  let rest = 0;
  const set = (element: HTMLElement, value: number, moving: boolean) => {
    element.style.transition = moving ? "none" : "translate 0.7s cubic-bezier(0.34, 1.45, 0.5, 1)";
    element.style.translate = value ? `0 ${value}px` : "";
  };
  const wheel = (event: WheelEvent) => {
    const page = document.documentElement;
    const atTop = window.scrollY <= 0 && event.deltaY < 0;
    const atBottom = window.scrollY + window.innerHeight >= page.scrollHeight - 1 && event.deltaY > 0;
    if (!atTop && !atBottom) return;
    const room = 1 - Math.abs(pull) / LIMIT; // the further it is pulled, the harder it resists
    pull = Math.max(-LIMIT, Math.min(LIMIT, pull - event.deltaY * 0.12 * room));
    const target = atTop ? top : bottom;
    set(target, pull, true);
    window.clearTimeout(rest);
    rest = window.setTimeout(() => {
      pull = 0;
      set(top, 0, false);
      set(bottom, 0, false);
    }, 110);
  };
  window.addEventListener("wheel", wheel, { passive: true });
  return () => {
    window.removeEventListener("wheel", wheel);
    window.clearTimeout(rest);
  };
}
