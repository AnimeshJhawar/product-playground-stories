import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Bot, Scale, MessagesSquare, ArrowRight, Check, X } from 'lucide-react';

// Shared with the redesigned home page, which imports it from here.
export const systems = [
    {
      title: "Test Before Deciding",
      short: "Test first",
      icon: <FlaskConical className="w-8 h-8" />,
      description: "No change ships on a hunch. It gets replayed on real cases and compared blind first.",
      diagram: "test-first",
      metrics: ["Replay", "Blind A/B", "Human labels"]
    },
    {
      title: "Building With AI Agents",
      short: "Build with agents",
      icon: <Bot className="w-8 h-8" />,
      description: "I write the spec and review the result. Coding agents do the building in between.",
      diagram: "agents",
      metrics: ["Spec", "Build", "Review"]
    },
    {
      title: "Cost per Good Result",
      short: "Cost per result",
      icon: <Scale className="w-8 h-8" />,
      description: "A model is judged on quality and price together, never on either one alone.",
      diagram: "cost",
      metrics: ["Quality", "Price", "Speed"]
    },
    {
      title: "Discovery That Returns Facts",
      short: "Fact-first discovery",
      icon: <MessagesSquare className="w-8 h-8" />,
      description: "Every customer question must come back with a name, a number, a date or a real instance.",
      diagram: "discovery",
      metrics: ["A name", "A number", "A date"]
    }
  ];

const SystemsThinking = () => {
  const [activeSystem, setActiveSystem] = useState(0);


  const diagrams = {
    "test-first": (
      <div className="w-full min-h-64 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-4 sm:p-6 flex items-center justify-center">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          {["Idea", "Replay on real cases", "Blind comparison", "Ship or drop"].map((stage, i) => (
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold">
                {i + 1}
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{stage}</p>
              {i < 3 && <ArrowRight className="hidden sm:block w-4 h-4 mx-auto mt-2 text-slate-400" />}
            </motion.div>
          ))}
        </div>
      </div>
    ),
    "agents": (
      <div className="w-full min-h-64 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-2xl p-4 sm:p-6 flex flex-col justify-center gap-4">
        {[
          { who: "Me", steps: ["Talk to customers", "Write the spec", "Review and decide"], tone: "bg-blue-500" },
          { who: "Agents", steps: ["Prototype", "Write the code", "Run the tests"], tone: "bg-purple-500" }
        ].map((lane, i) => (
          <motion.div
            key={lane.who}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.2 }}
            className="flex items-center gap-3"
          >
            <div className={`w-16 flex-shrink-0 text-center text-xs font-bold text-white py-2 rounded-lg ${lane.tone}`}>
              {lane.who}
            </div>
            <div className="flex-1 grid grid-cols-3 gap-2">
              {lane.steps.map((step) => (
                <div key={step} className="bg-white dark:bg-slate-700 px-2 py-3 rounded-lg shadow-sm text-xs text-center font-medium text-slate-700 dark:text-slate-200">
                  {step}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    ),
    "cost": (
      <div className="w-full min-h-64 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl p-4 sm:p-6 flex flex-col justify-center gap-4">
        {[
          { name: "Biggest model", quality: "w-[95%]", cost: "w-[90%]", pick: false },
          { name: "Mid model", quality: "w-[88%]", cost: "w-[35%]", pick: true },
          { name: "Smallest model", quality: "w-[55%]", cost: "w-[10%]", pick: false }
        ].map((row, i) => (
          <motion.div
            key={row.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className={`bg-white dark:bg-slate-700 p-3 rounded-xl shadow-sm ${row.pick ? 'ring-2 ring-green-500' : ''}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{row.name}</span>
              {row.pick && <span className="text-[10px] font-bold text-green-600 dark:text-green-400">BEST VALUE</span>}
            </div>
            <div className="space-y-1.5">
              <div className="h-2 bg-slate-100 dark:bg-slate-600 rounded-full"><div className={`h-full bg-blue-500 rounded-full ${row.quality}`} /></div>
              <div className="h-2 bg-slate-100 dark:bg-slate-600 rounded-full"><div className={`h-full bg-orange-400 rounded-full ${row.cost}`} /></div>
            </div>
          </motion.div>
        ))}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
          <span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-1" />quality
          <span className="inline-block w-2 h-2 rounded-full bg-orange-400 ml-3 mr-1" />cost · illustration, not real data
        </p>
      </div>
    ),
    "discovery": (
      <div className="w-full min-h-64 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-4 sm:p-6 flex flex-col justify-center gap-3">
        {[
          { q: "Would you use this?", ok: false, why: "Returns an opinion" },
          { q: "Who handled your last lead, and when?", ok: true, why: "Returns a name and a date" },
          { q: "Is follow-up a problem for you?", ok: false, why: "Returns a feeling" },
          { q: "How many leads went unanswered last month?", ok: true, why: "Returns a number" }
        ].map((row, i) => (
          <motion.div
            key={row.q}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12 }}
            className="flex items-center gap-3 bg-white dark:bg-slate-700 p-3 rounded-xl shadow-sm"
          >
            <div className={`w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center text-white ${row.ok ? 'bg-green-500' : 'bg-slate-400'}`}>
              {row.ok ? <Check size={16} /> : <X size={16} />}
            </div>
            <div className="min-w-0">
              <p className={`text-sm font-medium ${row.ok ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400 line-through'}`}>{row.q}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{row.why}</p>
            </div>
          </motion.div>
        ))}
      </div>
    )
  };

  return (
    <section id="systems" className="py-20 bg-slate-50/50 dark:bg-slate-900/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-purple-800 dark:from-slate-100 dark:to-purple-200 bg-clip-text text-transparent">
            🧠 Thinking in Systems
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            The habits behind how I decide, build and learn
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-5 lg:gap-8">
          {/* Phone: swipeable chips, so the picture stays right under your thumb */}
          <div className="lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 flex gap-2 overflow-x-auto no-scrollbar snap-x">
            {systems.map((system, index) => (
              <motion.button
                key={system.short}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={(e) => {
                  setActiveSystem(index);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }}
                aria-pressed={activeSystem === index}
                className={`relative snap-start shrink-0 min-h-[44px] px-4 rounded-full text-sm font-semibold border transition-colors ${
                  activeSystem === index
                    ? 'text-white border-transparent'
                    : 'bg-white/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {activeSystem === index && (
                  <motion.span
                    layoutId="systems-chip"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  />
                )}
                <span className="relative">{system.short}</span>
              </motion.button>
            ))}
          </div>

          {/* System Navigation */}
          <div className="hidden lg:block space-y-4">
            {systems.map((system, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setActiveSystem(index)}
                className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 ${
                  activeSystem === index
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-700 shadow-lg'
                    : 'bg-white/60 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:shadow-md'
                } backdrop-blur-sm`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    activeSystem === index 
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  } transition-all duration-300`}>
                    {system.icon}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">
                      {system.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm">
                      {system.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* System Visualization */}
          <div className="lg:col-span-2">
            <motion.div
              key={activeSystem}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-xl"
            >
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {systems[activeSystem].title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  {systems[activeSystem].description}
                </p>
              </div>

              {/* System Diagram */}
              <div className="mb-8">
                {diagrams[systems[activeSystem].diagram]}
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {systems[activeSystem].metrics.map((metric, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center p-3 sm:p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-xl"
                  >
                    <div className="font-bold text-sm sm:text-lg text-blue-600 dark:text-blue-400">
                      {metric.split(':')[0]}
                    </div>
                    {metric.includes(':') && (
                      <div className="text-sm text-slate-600 dark:text-slate-300">
                        {metric.split(':')[1]}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SystemsThinking;
