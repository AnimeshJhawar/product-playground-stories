
import React, { useState } from "react";
import SectionCarousel from "./SectionCarousel";
import RoleDetailModal from "./RoleDetailModal";
import { motion, AnimatePresence } from "framer-motion";

export const roles = [
  {
    title: "Product Manager @ Gushwork",
    logo: "/gushwork-symbol.svg",
    summary: "Building AI agents that do real marketing and sales work for small businesses.",
    period: "Apr 2026 – Now",
    status: "Full Time",
    location: "Bengaluru, India",
    fullDescription: "Gushwork helps industrial small businesses get found and win customers. I work on its AI products end to end: talking to customers, writing the PRD, building the first prototype myself with coding agents, and then shipping alongside engineers.",
    achievements: [
      "Took Gushwork Ads, a managed Meta ads product for B2B firms, from idea to live clients",
      "Designed and built an AI sales rep that calls and emails each client's new leads and hands over the interested ones",
      "Lead contributor on the agentic keyword research pipeline that plans what a client's pages should target",
      "Built internal tools along the way: an AI cost dashboard, a delivery tracker and an in-house support desk",
      "Work test-first: replays on real cases, blind comparisons and human-labelled sets before a change ships"
    ],
    skills: ["AI Agents", "0 → 1 Product", "Evals", "Prototyping", "Customer Discovery", "Cost Optimisation"],
    link: "https://www.gushwork.ai"
  }
];

export default function RolesCarousel() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<typeof roles[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRoleClick = (role: typeof roles[0]) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  return (
    <section className="py-20" id="roles">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 lg:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent">
            Current Roles
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            What I am building right now
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {roles.map((role, index) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRoleClick(role)}
              className="glass-card rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl"
            >
              <div className="flex items-start gap-4 mb-4">
                {role.logo ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-700">
                    <img 
                      src={role.logo} 
                      alt={`${role.title} logo`}
                      className={role.logo.endsWith(".svg") ? "w-full h-full object-contain p-2" : "w-full h-full object-cover"}
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 text-white text-lg font-bold flex items-center justify-center">
                    {role.title.split("@ ")[1]?.[0] ?? role.title[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {role.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-2">
                    <span>{role.period}</span>
                    <span>•</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      role.status === 'Active' 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                    }`}>
                      {role.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mb-3">
                    {role.summary}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {role.location}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <RoleDetailModal
        role={selectedRole}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
