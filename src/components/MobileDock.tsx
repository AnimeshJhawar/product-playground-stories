import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, Sparkles, Hammer, Heart, Send } from "lucide-react";

// Each tab owns a run of sections, so the dock always shows where you are on the page.
const tabs = [
  { id: "home", label: "Home", icon: Home, target: "#intro", sections: ["intro"] },
  { id: "stories", label: "Stories", icon: Sparkles, target: "#playground", sections: ["playground", "roles", "experience"] },
  { id: "built", label: "Built", icon: Hammer, target: "#projects", sections: ["projects", "awards", "education"] },
  { id: "me", label: "Me", icon: Heart, target: "#omnipresence", sections: ["omnipresence", "systems", "life"] },
  { id: "contact", label: "Connect", icon: Send, target: "#contact", sections: ["contact"] },
];

const MobileDock = () => {
  const [active, setActive] = useState("home");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.4;
      let current = "home";
      for (const tab of tabs) {
        for (const id of tab.sections) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= marker) current = tab.id;
        }
      }
      // At the very bottom the last section may be too short to cross the marker
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const go = (target: string) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(8);
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.nav
      aria-label="Sections"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 26, delay: 0.6 }}
      className="lg:hidden fixed inset-x-3 z-40"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto max-w-md flex items-stretch justify-between gap-1 p-1.5 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/70 dark:border-slate-700/70 shadow-xl shadow-slate-900/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => go(tab.target)}
              whileTap={{ scale: 0.9 }}
              aria-current={isActive ? "true" : undefined}
              className="relative flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-full"
            >
              {isActive && (
                <motion.span
                  layoutId="dock-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-md"
                />
              )}
              <Icon
                size={18}
                className={`relative transition-colors ${isActive ? "text-white" : "text-slate-500 dark:text-slate-400"}`}
              />
              <span
                className={`relative text-[10px] font-semibold leading-none transition-colors ${
                  isActive ? "text-white" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
};

export default MobileDock;
