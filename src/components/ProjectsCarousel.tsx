import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import oneMgLogo from "@/assets/1mg-logo1.png";
import MobileSheet from "./MobileSheet";
import { Code2, Terminal, Figma, Github, ExternalLink, Mic, Play, ArrowUpRight } from "lucide-react";

type Project = {
  name: string;
  impact: string;
  tools: React.ReactNode[];
  logo?: string;
  demoLink?: string;
  videoLink?: string;
  githubLink?: string;
  caseStudyLink?: string;
};

export const technicalProjects: Project[] = [
  {
    name: "DawaDaar: Voice-first Pharmacy Billing",
    impact: "A point of sale for small Indian pharmacies where the person at the counter just talks, in Hindi, English or a mix, to bill, take in stock and track credit. The grown-up version of the Meditally idea.",
    tools: [<Mic key="voice" className="w-5 h-5" />, <Code2 key="code" className="w-5 h-5" />],
    demoLink: "https://dawadaar.up.railway.app",
    videoLink: "https://www.youtube.com/watch?v=oQfJs5H5Xhw",
  },
  {
    name: "Meditally: A Pharmacy POS App",
    impact: "Designed and developed a prototype platform digitizing pharmacy inventory.",
    tools: [<Code2 key="java" className="w-5 h-5" />, <Figma key="figma" className="w-5 h-5" />],
    githubLink: "https://meditally.netlify.app/",
  },
  {
    name: "DSCoin",
    impact: "Blockchain made from scratch for secure transactions & smart contracts.",
    tools: [<Code2 key="java" className="w-5 h-5" />, <Terminal key="python" className="w-5 h-5" />],
    githubLink: "https://github.com/AnimeshJhawar/DS_Coin",
  },
];

export const caseStudies: Project[] = [
  {
    name: "Tata 1mg Personalization",
    impact: "Enhanced personalization for users on the 1mg app to improve user experience and engagement.",
    tools: [<Figma key="figma" className="w-5 h-5" />],
    caseStudyLink: "https://drive.google.com/file/d/16_l4Ec_nga0X_BlZDzW3lCQDJR_4jAdu/view?usp=sharing",
    logo: oneMgLogo
  },
  {
    name: "Business Mela Competition by Recruit",
    impact: "Business opportunities creation and management mechanism for Medium Small Scale Enterprises.",
    tools: [<Figma key="figma" className="w-5 h-5" />],
    caseStudyLink: "#",
    logo: "/lovable-uploads/863f0d2c-1199-46ce-ae8d-11dd50ff8c8f.png"
  },
  {
    name: "Groww Campus Recruitment Deck",
    impact: "Strategic product case study for campus recruitment at Groww.",
    tools: [<Figma key="figma" className="w-5 h-5" />],
    caseStudyLink: "https://drive.google.com/file/d/1xFn2sjJgE8ww9UxzIsqiOP7rnGYxYkan/view?usp=sharing",
    logo: "/lovable-uploads/f14548cb-bf53-4ded-a927-ddf895c3574e.png"
  },
  {
    name: "Flipkart Campus Recruitment Deck", 
    impact: "Product strategy and analysis for Flipkart recruitment process.",
    tools: [<Figma key="figma" className="w-5 h-5" />],
    caseStudyLink: "https://drive.google.com/file/d/1yY9feLpPM6FsWUZGxvlGUb8QgxQY6zX/view?usp=sharing",
    logo: "/lovable-uploads/a107b915-9823-4083-b5d1-a5e562f21aa4.png"
  },
];

export default function ProjectsCarousel() {
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [shelf, setShelf] = useState<"built" | "cases">("built");

  const shelves = [
    { id: "built" as const, label: "Things I built", items: technicalProjects },
    { id: "cases" as const, label: "Case studies", items: caseStudies },
  ];
  const activeShelf = shelves.find((entry) => entry.id === shelf)!;

  // The one link worth a direct button on the card, so a phone user need not open the sheet first.
  const quickAction = (proj: Project) => {
    if (proj.demoLink) return { href: proj.demoLink, label: "Live demo" };
    if (proj.caseStudyLink && proj.caseStudyLink !== "#") return { href: proj.caseStudyLink, label: "Read it" };
    if (proj.githubLink) return { href: proj.githubLink, label: proj.githubLink.includes("github.com") ? "GitHub" : "Open" };
    return null;
  };

  const ProjectCard = ({ projects, type }: { projects: any[], type: string }) => (
    <div className="grid md:grid-cols-2 gap-6">
      {projects.map((proj, i) => (
        <motion.div 
          key={proj.name} 
          className="glass-card bg-white/70 dark:bg-slate-900/70 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md cursor-pointer hover:shadow-lg transition-all"
          onClick={() => setSelectedProject(proj)}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
        >
          <div className="flex items-center gap-3 mb-2">
            {proj.logo && (
              <img src={proj.logo} alt={proj.name} className="w-10 h-10 rounded-xl object-cover" />
            )}
            {!proj.logo && (
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-400">
                {proj.name.split(' ').map(word => word[0]).join('').substring(0, 2)}
              </div>
            )}
            <div className="font-semibold text-slate-900 dark:text-slate-100">{proj.name}</div>
          </div>
          <div className="flex gap-2 mb-3">{proj.tools}</div>
          <p className="text-slate-700 dark:text-slate-300 text-sm">{proj.impact}</p>
        </motion.div>
      ))}
    </div>
  );

  return (
    <section id="projects" className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 lg:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent">
            What I've Built
          </h2>
        </motion.div>

        {/* Phone: one switch between the two shelves, with the main link right on each card */}
        <div className="md:hidden">
          <div className="flex p-1 mb-5 rounded-full bg-slate-100 dark:bg-slate-800" role="tablist" aria-label="Kind of work">
            {shelves.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={shelf === entry.id}
                onClick={() => setShelf(entry.id)}
                className="relative flex-1 py-2.5 text-sm font-semibold rounded-full"
              >
                {shelf === entry.id && (
                  <motion.span
                    layoutId="projects-shelf"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white dark:bg-slate-700 shadow"
                  />
                )}
                <span className={`relative ${shelf === entry.id ? "text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400"}`}>
                  {entry.label}
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={shelf}
              initial={{ opacity: 0, x: shelf === "built" ? -24 : 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: shelf === "built" ? -24 : 24 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {activeShelf.items.map((proj, i) => {
                const action = quickAction(proj);
                const featured = shelf === "built" && i === 0;
                return (
                  <motion.div
                    key={proj.name}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedProject(proj)}
                    className={`rounded-2xl p-4 border cursor-pointer ${
                      featured
                        ? "bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border-blue-200 dark:border-blue-700 shadow-lg"
                        : "bg-white/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {proj.logo ? (
                        <img src={proj.logo} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl flex-shrink-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
                          {proj.tools[0]}
                        </div>
                      )}
                      <div className="font-semibold leading-snug text-slate-900 dark:text-slate-100">{proj.name}</div>
                    </div>
                    <p className={`text-sm text-slate-700 dark:text-slate-300 mb-3 ${featured ? "" : "line-clamp-2"}`}>{proj.impact}</p>
                    <div className="flex items-center gap-2">
                      {action && (
                        <a
                          href={action.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-blue-600 text-white text-sm font-semibold active:scale-95 transition-transform"
                        >
                          {action.label}
                          <ArrowUpRight size={15} />
                        </a>
                      )}
                      {proj.videoLink && (
                        <a
                          href={proj.videoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-slate-900 dark:bg-slate-700 text-white text-sm font-semibold active:scale-95 transition-transform"
                        >
                          <Play size={14} />
                          Watch
                        </a>
                      )}
                      <span className="ml-auto text-sm font-medium text-slate-500 dark:text-slate-400">More</span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hidden md:block space-y-12">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 text-center">My Technical Project Repo</h3>
            <ProjectCard projects={technicalProjects} type="technical" />
          </div>

          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 text-center">My Case Studies</h3>
            <ProjectCard projects={caseStudies} type="case-study" />
          </div>
        </div>

        {/* Project Modal */}
        <MobileSheet open={!!selectedProject} onClose={() => setSelectedProject(null)} maxWidth="max-w-md">
          {selectedProject && (
          <>
                <div className="flex items-center gap-4 mb-4">
                  {selectedProject.logo && (
                    <img src={selectedProject.logo} alt={selectedProject.name} className="w-12 h-12 rounded-xl object-cover" />
                  )}
                  {!selectedProject.logo && (
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-400">
                      {selectedProject.name.split(' ').map(word => word[0]).join('').substring(0, 2)}
                    </div>
                  )}
                  <h3 className="text-xl sm:text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100">{selectedProject.name}</h3>
                </div>
                <p className="text-slate-700 dark:text-slate-300 mb-6">{selectedProject.impact}</p>
                
                {selectedProject.demoLink && (
                  <a
                    href={selectedProject.demoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors mb-3"
                  >
                    <ExternalLink size={20} />
                    Try the live demo
                  </a>
                )}

                {selectedProject.videoLink && (
                  <a
                    href={selectedProject.videoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-slate-900 dark:bg-slate-700 text-white px-4 py-3 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                  >
                    <Play size={20} />
                    Watch the walkthrough
                  </a>
                )}

                {selectedProject.githubLink && (
                  <a
                    href={selectedProject.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-slate-900 dark:bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                  >
                    <Github size={20} />
                    View on GitHub
                  </a>
                )}

                {selectedProject.caseStudyLink && (
                  <a
                    href={selectedProject.caseStudyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors mb-3"
                  >
                    <ExternalLink size={20} />
                    View Case Study
                  </a>
                )}

                {selectedProject.name === "Pharmacy Digitization" && (
                  <a
                    href="https://meditally.lovable.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <ExternalLink size={20} />
                    View Prototype (made for mobile)
                  </a>
                )}
          </>
          )}
        </MobileSheet>
      </div>
    </section>
  );
}
