import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Youtube } from 'lucide-react';
import linkedinLogo from '@/assets/linkedin-logo.png';
import behanceLogo from '@/assets/behance-logo.png';
import githubLogo from '@/assets/github-logo.png';

export const socialPlatforms = [
  {
    name: 'LinkedIn',
    description: 'Professional updates and industry insights',
    url: 'https://www.linkedin.com/in/animeshjhawar/',
    gradient: 'from-blue-600 to-blue-700',
    logo: linkedinLogo
  },
  {
    name: 'YouTube', 
    description: 'More about my life',
    url: 'https://www.youtube.com/@beingaakrshit',
    gradient: 'from-red-600 to-red-700',
    logo: '' // the repo's youtube-logo.png is a text placeholder, not an image
  },
  {
    name: 'Behance Portfolio',
    description: 'Design work and case studies',
    url: 'https://www.behance.net/animeshjhawar',
    gradient: 'from-purple-600 to-purple-700',
    logo: behanceLogo
  },
  {
    name: 'GitHub',
    description: 'Open source projects and code repositories',
    url: 'https://github.com/AnimeshJhawar',
    gradient: 'from-gray-700 to-gray-800',
    logo: githubLogo
  }
];

export default function OmniPresence() {
  return (
    <section id="omnipresence" className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-blue-800 dark:from-slate-100 dark:to-blue-200 bg-clip-text text-transparent">
            Omni Presence
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            Connect with me across different platforms for insights, updates, and collaborations
          </p>
        </motion.div>

        {/* Phone: four big tiles, thumb-sized */}
        <div className="md:hidden grid grid-cols-2 gap-3">
          {socialPlatforms.map((platform, index) => (
            <motion.a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22, delay: index * 0.06 }}
              viewport={{ once: true }}
              whileTap={{ scale: 0.94 }}
              className="relative glass-card rounded-2xl p-4 h-36 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                {platform.logo ? (
                  <img src={platform.logo} alt="" className="w-10 h-10 rounded-xl" />
                ) : (
                  <span className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center">
                    <Youtube className="w-6 h-6" />
                  </span>
                )}
                <ArrowUpRight className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <div className={`font-bold bg-gradient-to-r ${platform.gradient} bg-clip-text text-transparent`}>
                  {platform.name.replace(' Portfolio', '')}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">{platform.description}</div>
              </div>
            </motion.a>
          ))}
        </div>

        <div className="hidden md:grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {socialPlatforms.map((platform, index) => (
            <motion.a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              className="glass-card rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl group block"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                  {platform.logo ? (
                    <img src={platform.logo} alt={platform.name} className="w-8 h-8 rounded-lg flex-shrink-0" />
                  ) : (
                    <span className="w-8 h-8 rounded-lg flex-shrink-0 bg-red-600 text-white flex items-center justify-center">
                      <Youtube className="w-5 h-5" />
                    </span>
                  )}
                  <div className="flex-1">
                    <h3 className={`font-bold text-lg mb-2 bg-gradient-to-r ${platform.gradient} bg-clip-text text-transparent group-hover:scale-105 transition-transform`}>
                      {platform.name}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm">
                      {platform.description}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
