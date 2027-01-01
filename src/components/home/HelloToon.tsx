import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import Mascot from "./Mascot";

// The cartoon, wandering along the top edge of the contact form: he walks to a spot, stops, waves, and picks
// another. When someone writes in the form he comes over and reads along. He only moves while the form is on screen, and stands still for anyone who asked for less motion.
const SPEED = 0.085; // pixels per millisecond

export default function HelloToon() {
  const toon = useRef<HTMLSpanElement>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const node = toon.current;
    const track = node?.parentElement;
    if (!node || !track || calm) return;
    let at = 0;
    let timer = 0;
    let seen = false;

    // Where he really is right now, even halfway through a walk.
    const here = () => parseFloat(getComputedStyle(node).translate) || 0;
    const room = () => Math.max(0, track.clientWidth - node.offsetWidth);
    const go = (to: number, then: () => void) => {
      at = here();
      const time = Math.abs(to - at) / SPEED;
      node.dataset.back = String(to < at);
      node.dataset.run = "true";
      node.style.transitionDuration = `${time}ms`;
      node.style.translate = `${to}px 0`;
      at = to;
      timer = window.setTimeout(() => {
        node.dataset.run = "false";
        node.dataset.back = "false";
        then();
      }, time);
    };

    const walk = () => {
      if (!seen || field) return;
      const space = room();
      let to = Math.random() * space;
      // A step too short to notice becomes a walk to the far side instead.
      if (Math.abs(to - at) < space * 0.3) to = at < space / 2 ? space * (0.65 + Math.random() * 0.35) : space * Math.random() * 0.35;
      // Every so often he goes all the way to a corner, so the whole edge gets walked.
      if (Math.random() < 0.4) to = at < space / 2 ? space : 0;
      go(to, () => {
        node.dataset.wave = "";
        timer = window.setTimeout(() => {
          delete node.dataset.wave;
          timer = window.setTimeout(walk, 500);
        }, 1900);
      });
    };

    // Someone is filling in the form: he walks over to stand above that field, leans in to read,
    // and nods along with every key. When they leave the form he goes back to wandering.
    let field: HTMLElement | null = null;
    let typing = 0;
    const attend = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!target.matches("input, textarea")) return;
      field = target;
      window.clearTimeout(timer);
      delete node.dataset.wave;
      delete node.dataset.peek;
      const box = target.getBoundingClientRect();
      const to = Math.max(0, Math.min(room(), box.left - track.getBoundingClientRect().left + box.width / 2 - node.offsetWidth / 2));
      go(to, () => (node.dataset.peek = ""));
    };
    const leave = (event: FocusEvent) => {
      if (event.relatedTarget instanceof HTMLElement && event.relatedTarget.matches("input, textarea") && track.contains(event.relatedTarget)) return;
      field = null;
      window.clearTimeout(timer);
      delete node.dataset.peek;
      timer = window.setTimeout(walk, 900);
    };
    const type = () => {
      node.dataset.type = "";
      window.clearTimeout(typing);
      typing = window.setTimeout(() => delete node.dataset.type, 420);
    };
    track.addEventListener("focusin", attend);
    track.addEventListener("focusout", leave);
    track.addEventListener("input", type);

    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      window.clearTimeout(timer);
      if (seen) timer = window.setTimeout(walk, 700);
    });
    watch.observe(track);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(typing);
      track.removeEventListener("focusin", attend);
      track.removeEventListener("focusout", leave);
      track.removeEventListener("input", type);
    };
  }, [calm]);

  return (
    <span ref={toon} className="hello-toon" data-run="false" aria-hidden="true">
      <Mascot />
    </span>
  );
}
