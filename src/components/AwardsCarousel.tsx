import React, { useState } from "react";
import SectionCarousel from "./SectionCarousel";
import { motion } from "framer-motion";
import mckLogo from "@/assets/mck.png";

export const awards = [
  {
    name: "Thinking Competition - First Runner Up",
    detail: "Issued by Indian Network For Impact",
    year: "Dec 2024",
    logo: "/lovable-uploads/f464991b-15e7-4982-ac64-a80948474c26.png"
  },
   {
    name: "McKinsey Forward Graduate",
    detail: "Issued by McKinsey & Company",
    year: "Jul 2025",
    logo: mckLogo
  },
  {
    name: "Business Mela Contest Winner",
    detail: "Issued by Recruit Co.Pvt. Ltd and IIT Delhi",
    year: "May 2024",
    logo: "/lovable-uploads/863f0d2c-1199-46ce-ae8d-11dd50ff8c8f.png"
  },
  {
    name: "Best House Secretary Award",
    detail: "Issued by Board of Hostel Management, IIT Delhi",
    year: "May 2024",
    logo: "/lovable-uploads/d687c6b1-d050-4cb4-867a-c0c07f79897a.png"
  },
  {
    name: "Cumulative Outstanding Contribution to Hostel Activities",
    detail: "Issued by Indian Institute of Technology, Delhi",
    year: "May 2024",
    logo: "/lovable-uploads/d687c6b1-d050-4cb4-867a-c0c07f79897a.png"
  },
  {
    name: "Pride of Alumni Relations",
    detail: "Issued by Student Alumni Relations, IIT Delhi",
    year: "May 2024",
    logo: "/lovable-uploads/d687c6b1-d050-4cb4-867a-c0c07f79897a.png"
  },
  {
    name: "Best Maintenance Secretary",
    detail: "Issued by Board of Hostel Management, IIT Delhi",
    year: "May 2023",
    logo: "/lovable-uploads/d687c6b1-d050-4cb4-867a-c0c07f79897a.png"
  },
  {
    name: "Outstanding Contribution to Club",
    detail: "Issued by Student Alumni Relations, IIT Delhi",
    year: "May 2023",
    logo: "/lovable-uploads/d687c6b1-d050-4cb4-867a-c0c07f79897a.png"
  }
];

export default function AwardsCarousel() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  return (
    <section id="awards" className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent">
            Awards & Achievements
          </h2>
        </motion.div>

        {/* Phone: a shelf of cards. Tap one to flip it and see who gave the award. */}
        <div className="md:hidden -mx-4 sm:-mx-6">
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-3 no-scrollbar" aria-label="Awards">
            {awards.map((award, i) => {
              const flipped = flippedIdx === i;
              return (
                <button
                  type="button"
                  key={award.name}
                  onClick={() => setFlippedIdx(flipped ? null : i)}
                  aria-pressed={flipped}
                  aria-label={`${award.name}, ${award.year}. ${award.detail}`}
                  className="snap-start shrink-0 w-40 h-48 [perspective:800px] active:scale-95 transition-transform"
                >
                  <motion.div
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="relative w-full h-full"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                      className="absolute inset-0 rounded-2xl p-4 flex flex-col items-center justify-center text-center bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow"
                    >
                      <img src={award.logo} alt="" className="w-12 h-12 rounded-xl object-cover mb-3" />
                      <div className="font-semibold text-sm leading-snug text-slate-900 dark:text-slate-100 line-clamp-3">{award.name}</div>
                      <div className="text-xs text-slate-400 mt-2">{award.year}</div>
                    </div>
                    <div
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      className="absolute inset-0 rounded-2xl p-4 flex flex-col items-center justify-center text-center bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-lg"
                    >
                      <div className="text-sm font-semibold leading-snug">{award.detail}</div>
                      <div className="text-xs mt-2 opacity-90">{award.year}</div>
                    </div>
                  </motion.div>
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-1">
            {awards.length} awards. Swipe along, tap one to flip it.
          </p>
        </div>

        <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-3">
          {awards.map((award, i) => (
            <motion.div 
              key={award.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.03 }}
              onHoverStart={() => setHoveredIdx(i)}
              onHoverEnd={() => setHoveredIdx(null)}
            >
              <div
                className={`glass-card flex flex-col items-center p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow transition-all cursor-pointer min-h-20
                  ${hoveredIdx === i ? "ring-2 ring-yellow-400 bg-yellow-50/90 dark:bg-yellow-900/40 z-10" : "bg-white/80 dark:bg-slate-900/80 hover:shadow-lg"}
                `}
              >
                <div className="flex items-center gap-2 w-full mb-1">
                  {award.logo && (
                    <img src={award.logo} alt={award.name} className="w-6 h-6 rounded-lg object-cover flex-shrink-0" />
                  )}
                  {!award.logo && (
                    <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-400 flex-shrink-0">
                      {award.name.split(' ').map(word => word[0]).join('').substring(0, 2)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs line-clamp-2">{award.name}</div>
                    <div className="text-xs text-slate-400">{award.year}</div>
                  </div>
                </div>
                {hoveredIdx === i && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-slate-700 dark:text-slate-300 text-xs text-center mt-1"
                  >
                    {award.detail}
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
