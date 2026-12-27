import React, { useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ChevronRight } from "lucide-react";
import MobileSheet from "./MobileSheet";

export interface Experience {
  company: string;
  logo: string;
  title: string;
  duration: string;
  summary: string;
  location: string;
  fullDescription: string;
  achievements: string[];
  skills: string[];
  link?: string;
}

export const experiences: Experience[] = [
  {
    company: "Tata 1mg",
    logo: "/lovable-uploads/45b571f1-3160-4a68-b4e0-25bd8d7fcb56.png",
    title: "Associate Product Manager",
    duration: "Jul 2024 – Mar 2026",
    summary: "Lab test booking, health reports and order communications for millions of users.",
    location: "Gurugram, India",
    fullDescription: "Led the complete desktop web revamp for lab test bookings, impacting 5M+ users. Reimagined how users discover, book and access their health reports, and worked on internal order management systems to make the supply chain more efficient.",
    achievements: [
      "Spearheaded lab test booking flow redesign affecting 5M+ monthly users",
      "Released automated partial reports and critical callouts, saving 20,000 CX hours a year",
      "Redesigned quick commerce communications, cutting messages by 55% and saving ₹10L annually",
      "Built dashboards for monitoring communication performance and supply chain metrics",
      "Ran A/B tests across product features with engineering, design and operations"
    ],
    skills: ["Product Strategy", "User Research", "A/B Testing", "Supply Chain Optimization", "Healthcare UX", "Cross-functional Leadership"],
    link: "https://www.1mg.com/labs"
  },
  {
    company: "Indian Network for Impact",
    logo: "/lovable-uploads/f464991b-15e7-4982-ac64-a80948474c26.png",
    title: "Fellow",
    duration: "2025",
    summary: "Bridging healthcare & technology for social impact.",
    location: "Remote",
    fullDescription: "Developed Meditally, a POS application designed for rural pharmacies to improve inventory management in underserved healthcare markets. It addresses gaps in pharmaceutical supply chain management in rural India.",
    achievements: [
      "Designed and developed Meditally POS system for rural pharmacy inventory management",
      "Conducted extensive field research in rural pharmacy operations across 3 states",
      "Built user-friendly interface considering low digital literacy constraints",
      "Implemented offline-first architecture for areas with poor connectivity",
      "Established partnerships with 50+ rural pharmacies for pilot deployment"
    ],
    skills: ["Social Impact", "Rural Healthcare", "POS Systems", "Inventory Management", "User Research", "Product Development"],
    link: "https://meditally.lovable.app"
  },
  {
    company: "Crackle Technologies",
    logo: "/lovable-uploads/8afa878a-8e32-45d5-922d-5826f7ae39b2.png",
    title: "Product Development Intern",
    duration: "Jan 2024 – May 2024",
    summary: "Part of the founding team, and developed ML model for ad quality.",
    location: "New Delhi, India",
    fullDescription: "Worked on building data-driven ad-tech solutions by developing a BERT-based machine learning model to evaluate app quality, improving ad performance by 30%. Conducted market analysis of SSPs and DSPs, identified differentiating features, and optimized header bidding strategies to boost revenue by 15%.",
    achievements: [
      "Developed BERT-based machine learning model for app quality assessment, boosting ad performance by 30%",
      "Conducted competitive analysis of top SSPs and DSPs, identifying 10+ unique features for platform enhancement",
      "Optimized and refined header bidding strategies, achieving a 15% increase in CPM and revenue potential"
    ],
    skills: ["Machine Learning", "AdTech", "BERT", "Competitive Analysis", "Header Bidding", "Revenue Optimization"],
    link: "https://www.linkedin.com/company/crackletech/"
  },
  {
    company: "Samsung Research & Development Institute",
    logo: "/lovable-uploads/ae619e62-847a-4da5-be26-da76e8ba61ac.png",
    title: "Developer Automation Intern",
    duration: "May 2023 – Jun 2023",
    summary: "Built automation utilities and test suites to improve API validation.",
    location: "New Delhi, India",
    fullDescription: "Designed and implemented automation tools to streamline API testing workflows. Created 40+ utility functions and 12 specialized test suites to validate diverse scenarios, significantly enhancing extensibility and reliability. Leveraged the TestNG framework to accelerate processing, achieving a 70% efficiency gain over manual test execution.",
    achievements: [
      "Constructed 40+ utility functions to streamline field additions and improve test case extensibility",
      "Developed 12 specialized test suites for diverse scenarios, rigorously validating API calls",
      "Leveraged TestNG framework to boost test case processing time, achieving 70% efficiency gain over manual execution"
    ],
    skills: ["Automation", "API Testing", "TestNG", "Java", "Software Development", "Process Efficiency"]
  }
];


export default function ExperienceCarousel() {
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 75%", "end 55%"] });
  const railFill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const handleExperienceClick = (experience: Experience) => {
    setSelectedExperience(experience);
    setIsModalOpen(true);
  };

  return (
    <section id="experience" className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 lg:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent">
            Past Experience
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            The roles and internships that shaped my product journey
          </p>
        </motion.div>

        {/* Phone: a timeline whose line fills in as you scroll through it */}
        <div ref={railRef} className="md:hidden relative pl-16">
          <div className="absolute left-[23px] top-3 bottom-3 w-0.5 rounded-full bg-slate-200 dark:bg-slate-700" />
          <motion.div
            style={{ scaleY: railFill }}
            className="absolute left-[23px] top-3 bottom-3 w-0.5 origin-top rounded-full bg-gradient-to-b from-blue-500 to-purple-500"
          />
          {experiences.map((experience) => (
            <motion.button
              type="button"
              key={experience.company}
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              transition={{ type: "spring", stiffness: 220, damping: 26 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleExperienceClick(experience)}
              className="relative block w-full text-left glass-card rounded-2xl p-4 mb-5 last:mb-0"
            >
              <span className="absolute -left-16 top-3 w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-slate-700 shadow-md">
                <img src={experience.logo} alt="" className="w-full h-full object-contain" />
              </span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400 mb-1">
                {experience.duration}
              </span>
              <span className="block font-bold text-slate-900 dark:text-slate-100 leading-snug">
                {experience.title}
              </span>
              <span className="block text-sm text-slate-500 dark:text-slate-400 mb-2">
                {experience.company}
              </span>
              <span className="block text-sm text-slate-600 dark:text-slate-300 mb-3">
                {experience.summary}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400">
                What I did
                <ChevronRight size={16} />
              </span>
            </motion.button>
          ))}
        </div>

        <div className="hidden md:grid md:grid-cols-2 gap-5 md:gap-8 max-w-4xl mx-auto">
          {experiences.map((experience, index) => (
            <motion.div
              key={experience.company}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleExperienceClick(experience)}
              className="glass-card rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-700">
                  <img 
                    src={experience.logo} 
                    alt={`${experience.company} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {experience.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-2">
                    <span>{experience.company}</span>
                    <span>•</span>
                    <span>{experience.duration}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mb-3">
                    {experience.summary}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {experience.location}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Experience Detail Modal */}
      <MobileSheet open={isModalOpen && !!selectedExperience} onClose={() => setIsModalOpen(false)} maxWidth="max-w-2xl">
        {selectedExperience && (
        <>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700">
                  <img 
                    src={selectedExperience.logo} 
                    alt={`${selectedExperience.company} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {selectedExperience.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    {selectedExperience.company} • {selectedExperience.duration}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    {selectedExperience.location}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    About the Role
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                    {selectedExperience.fullDescription}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Key Achievements
                  </h4>
                  <ul className="space-y-2">
                    {selectedExperience.achievements.map((achievement, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                  {selectedExperience.company === "Crackle" && (
                    <a 
                      href="https://meditally.lovable.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-3 text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
                    >
                      View Crackle →
                    </a>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Skills & Technologies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedExperience.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
        </>
        )}
      </MobileSheet>
    </section>
  );
}
