import React, { useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';
import { Film, BookOpen, Gamepad2, Lightbulb, Coffee } from 'lucide-react';

// Shared with the redesigned home page, which imports it from here.
export const tabs = [
    {
      title: "🎥 Cinema Love",
      icon: <Film className="w-6 h-6" />,
      content: {
        title: "Stories That Inspire",
        items: [
          { name: "KGF 2", why: "How cinema can present a new, larger-than-life immersive world, where every detail is well thought out and creative." },
          { name: "Money Heist", why: "A masterclass in narrative power – how the director tricks the audience, shifts sympathies, and redefines heroes through screenplay." },
          { name: "The Social Network", why: "Product strategy lessons from Zuck’s journey and execution under pressure." },
          { name: "Steve Jobs", why: "Vision meets execution storytelling – shaping ideas into revolutionary products." }
        ]
      }
    },
    {
      title: "📚 New-Age Reading",
      icon: <BookOpen className="w-6 h-6" />,
      content: {
        title: "Currently Reading Stack",
        items: [
          { name: "Bhagavad Gita", why: "Timeless lessons on duty, clarity of thought, and decision-making under dilemmas." },
          { name: "Atomic Habits", why: "Building systems for continuous improvement through small, compounding actions." },
          { name: "The Power of Your Subconscious Mind", why: "Harnessing inner thought processes to build confidence and focus." },
          { name: "Hooked", why: "Building habit-forming products by understanding human psychology." }
        ]
      }
    },
    {
      title: "🎮 Play & Sports",
      icon: <Gamepad2 className="w-6 h-6" />,
      content: {
        title: "Games & Sports Philosophy",
        items: [
          { name: "Football", why: "Teamwork, strategy, and adapting quickly in dynamic situations." },
          { name: "Gym", why: "Discipline, consistency, and incremental growth mindset." },
          { name: "Table Tennis", why: "Quick decision-making under pressure and reflex training." },
          { name: "Random Insta Ad Games", why: "Exploring quick design psychology – downloading, playing, then deleting reveals user retention challenges." }
        ]
      }
    },
    {
      title: "🎨 Creative Projects",
      icon: <Lightbulb className="w-6 h-6" />,
      content: {
        title: "Team Building & Events",
        items: [
          { name: "Swarnleela (Golden Jubilee)", why: "Complex stakeholder management & cultural storytelling." },
          { name: "50th Birthday Celebration", why: "Personalized experience design & surprise choreography." },
          { name: "Team Offsites", why: "Building psychological safety and keeping the team connected through creativity." },
          { name: "Organizing Ideas", why: "Enjoying the process of planning and executing events that keep the team together." }
        ]
      }
    }
  ];

const LifeBeyondWork = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [direction, setDirection] = useState(1);
  const isMobile = useIsMobile();

  const goToTab = (next: number, count: number) => {
    if (next < 0 || next >= count || next === activeTab) return;
    setDirection(next > activeTab ? 1 : -1);
    setActiveTab(next);
  };


  return (
    <section id="life" className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-orange-600 dark:from-slate-100 dark:to-orange-400 bg-clip-text text-transparent">
            🎥 Life Beyond Work
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            The creative playground where lateral thinking meets personal passion
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Tab Navigation */}
          {/* Phone: a chip row; the card below also swipes left and right */}
          <div className="md:hidden -mx-4 sm:-mx-6 mb-5">
            <div className="flex gap-2 overflow-x-auto px-4 sm:px-6 no-scrollbar" role="tablist" aria-label="Topics">
              {tabs.map((tab, index) => (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === index}
                  onClick={(event) => {
                    goToTab(index, tabs.length);
                    event.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                  }}
                  className="relative shrink-0 px-4 py-2.5 rounded-full text-sm font-semibold"
                >
                  {activeTab === index && (
                    <motion.span
                      layoutId="life-chip"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 shadow"
                    />
                  )}
                  <span className={`relative ${activeTab === index ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                    {tab.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {tabs.map((tab, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(index)}
                className={`p-4 rounded-2xl font-semibold transition-all duration-300 ${
                  activeTab === index
                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                    : 'bg-white/60 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:shadow-md'
                } backdrop-blur-sm`}
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  {tab.icon}
                  <span className="text-sm">{tab.title}</span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={isMobile ? { opacity: 0, x: direction * 60 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: isMobile ? 0.3 : 0.6 }}
            drag={isMobile ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -500) goToTab(activeTab + 1, tabs.length);
              else if (info.offset.x > 70 || info.velocity.x > 500) goToTab(activeTab - 1, tabs.length);
            }}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl p-5 md:p-8 border border-slate-200 dark:border-slate-700 shadow-xl touch-pan-y"
          >
            <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-5 md:mb-8 text-center">
              {tabs[activeTab].content.title}
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              {tabs[activeTab].content.items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="p-4 md:p-6 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-2xl"
                >
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {item.name}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                    {item.why}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Personal Philosophy */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 p-6 bg-gradient-to-r from-orange-50 to-pink-50 dark:from-orange-900/20 dark:to-pink-900/20 rounded-2xl border-l-4 border-orange-400"
            >
              <div className="flex items-start gap-4">
                <Coffee className="w-6 h-6 text-orange-500 mt-1" />
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Personal Philosophy
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                    Every hobby teaches product thinking – from how narratives shape loyalty in cinema, 
                    to exploring retention challenges in mobile games, to orchestrating events that keep teams together. 
                    Lateral thinking outside work sharpens creative problem-solving within it.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <div className="md:hidden flex justify-center gap-2 mt-4" aria-hidden="true">
            {tabs.map((_, index) => (
              <span
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeTab === index ? 'w-6 bg-gradient-to-r from-orange-500 to-pink-500' : 'w-2 bg-slate-300 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LifeBeyondWork;
