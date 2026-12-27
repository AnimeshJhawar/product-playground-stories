import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, TrendingUp, Target, Lightbulb, ChevronRight, Megaphone, PhoneCall, Search } from 'lucide-react';
import MobileSheet from './MobileSheet';

// Shared with the redesigned home page, which imports it from here.
export const projects = [
    {
      id: 5,
      title: "Gushwork Ads: Managed Meta Ads for B2B",
      company: "Gushwork",
      companyLink: "https://www.gushwork.ai",
      companyLogo: "/gushwork-symbol.svg",
      period: "2026",
      impact: ["0 → 1", "Research → creative → launch", "Client approval built in"],
      description: "A managed ads product for industrial businesses: AI researches the company, drafts the creative, the client approves, and it goes live.",
      tags: ["0 → 1 Product", "AI Agents", "PRD Writing", "Prototyping", "Creative Review", "Go-to-Market"],
      icon: <Megaphone className="w-6 h-6" />,
      details: "Set the product direction, wrote the PRDs, and built the lab and first prototype myself before working alongside engineers in the production codebase. The hard part was taste: getting AI-made ad creative to a standard a real business owner would approve, and keeping a human sign-off in the loop at the right moment."
    },
    {
      id: 6,
      title: "AI SDR: Lead Follow-up on Autopilot",
      company: "Gushwork",
      companyLink: "https://www.gushwork.ai",
      companyLogo: "/gushwork-symbol.svg",
      period: "2026",
      impact: ["Calls + emails", "Speaks as the client", "Hands over warm leads"],
      description: "An AI sales rep that calls and emails every new lead in the client's name, handles the replies, and passes on the interested ones.",
      tags: ["Voice AI", "Agent Design", "Conversation Design", "Evals", "Rollout"],
      icon: <PhoneCall className="w-6 h-6" />,
      details: "Small businesses lose leads because nobody follows up fast enough. I designed and built this from the first prototype through rollout: what the agent says, when it calls versus emails, how it handles replies, and when it steps back and hands the lead to a human."
    },
    {
      id: 7,
      title: "Agentic Keyword Research",
      company: "Gushwork",
      companyLink: "https://www.gushwork.ai",
      companyLogo: "/gushwork-symbol.svg",
      period: "2026",
      impact: ["Multi-agent pipeline", "Eval-driven", "Faster runs"],
      description: "An AI pipeline that decides which search topics a client's pages should go after, replacing slow manual research.",
      tags: ["Multi-agent Systems", "Evals", "Cost Optimisation", "SEO", "Explainer Design"],
      icon: <Search className="w-6 h-6" />,
      details: "A lead contributor and reviewer on a team project. My part was making quality measurable: replays on real cases, blind comparisons, and judging every model choice on quality and cost together. I also built a scroll-driven visual explainer so the whole company could see how it works."
    },
    {
      id: 1,
      title: "D-Web Diagnostics Website Revamp",
      company: "Tata 1mg",
      companyLink: "https://1mg.com",
      companyLogo: "/lovable-uploads/45b571f1-3160-4a68-b4e0-25bd8d7fcb56.png",
      period: "2024",
      impact: ["10k+ DAUs impacted", "+6% conversion", "+10pp CSAT"],
      description: "Complete revamp of diagnostics desktop journey with lean resources, boosting trust, SEO, and performance.",
      tags: ["Product Discovery", "UX Audit", "UI/UX Design", "Lean Product Development", "SEO Strategy"],
      icon: <TrendingUp className="w-6 h-6" />,
      details: "Redesigned entire diagnostics booking flow (Home → Search → PDP → Checkout). Conducted UX audit, optimized placement of trust-building elements, and improved conversion, SEO, and performance marketing efficiency."
    },
    {
      id: 2,
      title: "Partial Reports Development",
      company: "Tata 1mg",
      companyLink: "https://1mg.com",
      companyLogo: "/lovable-uploads/45b571f1-3160-4a68-b4e0-25bd8d7fcb56.png",
      period: "2024",
      impact: ["4000+ reports automated", "20,000 CX hours saved", "18% query reduction"],
      description: "Enabled automated partial reports & critical callouts, improving compliance and customer experience.",
      tags: ["Product Development", "Automation", "Compliance-Driven Design", "CX Optimization", "Operational Efficiency"],
      icon: <Target className="w-6 h-6" />,
      details: "Released partial reports for multi-test packages and automated critical callouts (4–5k/month). Saved 20,000 annual CX hours, reduced top query driver 'Where is my report?', and ensured compliance with government norms."
    },
    {
      id: 3,
      title: "Quick Commerce Communication Optimization",
      company: "Tata 1mg",
      companyLink: "https://1mg.com",
      companyLogo: "/lovable-uploads/45b571f1-3160-4a68-b4e0-25bd8d7fcb56.png",
      period: "2023-24",
      impact: ["₹10L annual savings", "55% comms reduced", "Improved UX"],
      description: "Redesigned comms touchpoints and built monitoring dashboards, cutting costs and improving UX.",
      tags: ["Communication Strategy", "Experimentation", "Analytics", "Cost Optimization"],
      icon: <Lightbulb className="w-6 h-6" />,
      details: "Introduced structured communication flow for quick commerce orders, eliminated redundant push notifications, and built dashboards for performance monitoring. Delivered significant annual savings while improving user experience."
    },
    {
      id: 4,
      title: "Rural Pharmacy POS Thesis",
      company: "Indian Network for Impact",
      companyLink: "https://indianetworkforimpact.com/",
      companyLogo: "/lovable-uploads/f464991b-15e7-4982-ac64-a80948474c26.png",
      period: "2024",
      impact: ["Market research", "Prototyping", "Digitization thesis"],
      description: "Defined product thesis for rural POS solution through research, prototyping, and interviews.",
      tags: ["User Research", "Market Discovery", "Product Prototyping", "Design Thinking"],
      icon: <Users className="w-6 h-6" />,
      details: "Conducted user interviews, market analysis, and prototype testing to explore inventory tracking at rural pharmacies. Built lightweight POS thesis leveraging existing tools and identified opportunities for scalable digitization."
    }
  ];

const PMPlayground = () => {
  const [selectedProject, setSelectedProject] = useState(0);
  // Phone: which card of the swipe deck is centred, and whether its story sheet is open
  const [deckIndex, setDeckIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);

  const handleDeckScroll = () => {
    const deck = deckRef.current;
    if (!deck) return;
    const centre = deck.scrollLeft + deck.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    Array.from(deck.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const distance = Math.abs(el.offsetLeft + el.offsetWidth / 2 - centre);
      if (distance < best) {
        best = distance;
        nearest = i;
      }
    });
    if (nearest !== deckIndex) setDeckIndex(nearest);
  };

  const goToCard = (i: number) => {
    const el = deckRef.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };


  return (
    <section id="playground" className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 lg:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent text-center">
            My PM Playground
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            Product stories, from AI agents at Gushwork to healthtech at Tata 1mg
          </p>
        </motion.div>

        {/* Phone and tablet: a swipe deck. Tap a card to pull up its story. */}
        <div className="lg:hidden -mx-4 sm:-mx-6">
          <div
            ref={deckRef}
            onScroll={handleDeckScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-[9vw] pb-4 no-scrollbar"
            aria-label="Product stories"
          >
            {projects.map((project, index) => {
              const isCentre = deckIndex === index;
              return (
                <motion.button
                  type="button"
                  key={project.id}
                  onClick={() => {
                    if (!isCentre) {
                      goToCard(index);
                      return;
                    }
                    setSheetOpen(true);
                  }}
                  animate={{ scale: isCentre ? 1 : 0.93, opacity: isCentre ? 1 : 0.6 }}
                  whileTap={{ scale: isCentre ? 0.97 : 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                  className={`snap-center shrink-0 w-[82vw] max-w-sm text-left rounded-3xl p-6 backdrop-blur-sm border ${
                    isCentre
                      ? 'bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border-blue-200 dark:border-blue-700 shadow-xl'
                      : 'bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 shadow'
                  }`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="p-3 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                      {project.icon}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400 mb-1">
                    {project.company} · {project.period}
                  </p>
                  <h3 className="text-xl font-bold leading-snug text-slate-900 dark:text-slate-100 mb-3">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.impact.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400">
                    Read the story
                    <ChevronRight size={16} />
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Deck position */}
          <div className="flex justify-center items-center gap-2 mt-2" role="tablist" aria-label="Choose a story">
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={deckIndex === index}
                aria-label={project.title}
                onClick={() => goToCard(index)}
                className="py-3"
              >
                <motion.span
                  animate={{ width: deckIndex === index ? 24 : 8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className={`block h-2 rounded-full ${
                    deckIndex === index
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                      : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>

          <MobileSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
            <div className="flex items-center gap-4 mb-5">
              <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                {projects[deckIndex].icon}
              </div>
              <div>
                <h3 className="text-xl font-bold leading-snug text-slate-900 dark:text-slate-100">
                  {projects[deckIndex].title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {projects[deckIndex].company} · {projects[deckIndex].period}
                </p>
              </div>
            </div>
            <div className="mb-5 flex flex-wrap gap-2">
              {projects[deckIndex].impact.map((item) => (
                <span
                  key={item}
                  className="px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full text-green-700 dark:text-green-400 text-xs font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
              {projects[deckIndex].details}
            </p>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">Key Skills Applied</h4>
            <div className="flex flex-wrap gap-2">
              {projects[deckIndex].tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </MobileSheet>
        </div>

        <div className="hidden lg:grid lg:grid-cols-2 gap-12 items-start">
          {/* Project Timeline */}
          <div className="space-y-4">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedProject(index)}
                className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 ${
                  selectedProject === index
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-700 shadow-lg'
                    : 'bg-white/60 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:shadow-md'
                } backdrop-blur-sm`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    selectedProject === index 
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  } transition-all duration-300`}>
                    {project.icon}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                          {project.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          {project.companyLogo ? (
                            <img src={project.companyLogo} alt={project.company} className="w-4 h-4 rounded" />
                          ) : (
                            <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-purple-500 text-white text-[9px] font-bold flex items-center justify-center">{project.company[0]}</div>
                          )}
                          <a 
                            href={project.companyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                          >
                            @ {project.company}
                          </a>
                        </div>
                      </div>
                      <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Calendar size={14} />
                        {project.period}
                      </span>
                    </div>
                    
                    <p className="text-slate-600 dark:text-slate-300 text-sm mb-3">
                      {project.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-2">
                      {project.impact.map((item, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Project Details */}
          <motion.div
            key={selectedProject}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
          >
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-2xl">
                  {projects[selectedProject].icon}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {projects[selectedProject].title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    {projects[selectedProject].period}
                  </p>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                {projects[selectedProject].impact.map((item, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full text-green-700 dark:text-green-400 text-xs font-medium"
                  >
                    <TrendingUp size={14} />
                    {item}
                  </div>
                ))}
              </div>
                
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
                {projects[selectedProject].details}
              </p>

              <div className="space-y-3">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">Key Skills Applied</h4>
                <div className="flex flex-wrap gap-2">
                  {projects[selectedProject].tags.map((tag, index) => (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PMPlayground;
