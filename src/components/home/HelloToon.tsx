import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import Mascot from "./Mascot";

// The cartoon, wandering along the top edge of the contact form: he walks to a spot, stops, waves, and picks
// another. He only moves while the form is on screen, and stands still for anyone who asked for less motion.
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

    const walk = () => {
      if (!seen) return;
      const room = Math.max(0, track.clientWidth - node.offsetWidth);
      let to = Math.random() * room;
      // A step too short to notice becomes a walk to the far side instead.
      if (Math.abs(to - at) < room * 0.3) to = at < room / 2 ? room * (0.65 + Math.random() * 0.35) : room * Math.random() * 0.35;
      const time = Math.abs(to - at) / SPEED;
      node.dataset.back = String(to < at);
      node.dataset.run = "true";
      node.style.transitionDuration = `${time}ms`;
      node.style.translate = `${to}px 0`;
      at = to;
      timer = window.setTimeout(() => {
        node.dataset.run = "false";
        node.dataset.back = "false";
        node.dataset.wave = "";
        timer = window.setTimeout(() => {
          delete node.dataset.wave;
          timer = window.setTimeout(walk, 500);
        }, 1900);
      }, time);
    };

    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      window.clearTimeout(timer);
      if (seen) timer = window.setTimeout(walk, 700);
    });
    watch.observe(track);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [calm]);

  return (
    <span ref={toon} className="hello-toon" data-run="false" aria-hidden="true">
      <Mascot />
    </span>
  );
}
