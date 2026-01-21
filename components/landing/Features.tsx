'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

const features = [
  {
    title: 'AI-Powered Matching',
    subtitle: 'Find Perfect Projects Instantly',
    description: 'Our intelligent algorithm analyzes your GitHub profile, coding patterns, and preferences to find perfect project matches.',
    highlight: 'No more endless scrolling through irrelevant issues.',
    icon: '🤖',
    direction: 'left',
    category: 'Core Technology',
    color: 'blue'
  },
  {
    title: 'Smart Issue Filtering',
    subtitle: 'Work on What You Love',
    description: 'Filter issues by difficulty, tech stack, time commitment, and learning goals.',
    highlight: 'Find exactly what you want to work on.',
    icon: '🎯',
    direction: 'right',
    category: 'Discovery',
    color: 'purple'
  },
  {
    title: 'Skill-Based Leveling',
    subtitle: 'Gamified Developer Growth',
    description: 'Level up through our gamified system. Earn XP for contributions, unlock achievements.',
    highlight: 'See your developer journey visualized.',
    icon: '⚡',
    direction: 'left',
    category: 'Growth',
    color: 'yellow'
  },
  {
    title: 'Maintainer Dashboard',
    subtitle: 'Effortless Project Management',
    description: 'Powerful tools for project maintainers to manage contributors and track progress.',
    highlight: 'Automate issue assignments intelligently.',
    icon: '⚙️',
    direction: 'right',
    category: 'Management',
    color: 'green'
  },
  {
    title: 'Learning Paths',
    subtitle: 'Structured Skill Development',
    description: 'Structured learning journeys that guide you from beginner to expert.',
    highlight: 'Through carefully curated project contributions.',
    icon: '📚',
    direction: 'left',
    category: 'Education',
    color: 'orange'
  },
  {
    title: 'Real-time Collaboration',
    subtitle: 'Connect & Learn Together',
    description: 'Connect with other contributors working on similar issues.',
    highlight: 'Share knowledge, pair program, and learn together.',
    icon: '🤝',
    direction: 'right',
    category: 'Community',
    color: 'pink'
  }
]

export function Features() {
  return (
    <section id="features" className="min-h-screen w-full relative px-8 md:px-32 py-40">
      {/* Section Header */}
      <div className="text-center mb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="hero-badge mb-6"
        >
          🚀 Platform Features
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="section-title mb-6"
        >
          Built for <span className="accent-text">Modern Developers</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-gray-300 text-xl max-w-4xl mx-auto leading-relaxed mb-8"
        >
          Every feature is designed to solve <span className="text-white font-semibold">real problems</span> developers face in open source. 
          From <span className="text-blue-400 font-semibold">AI-powered matching</span> to <span className="text-purple-400 font-semibold">gamified learning</span> - we've got you covered.
        </motion.p>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-8 text-sm"
        >
          <div className="flex items-center gap-2 text-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-medium">6 Core Features</span>
          </div>
          <div className="flex items-center gap-2 text-blue-400">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <span className="font-medium">AI-Powered</span>
          </div>
          <div className="flex items-center gap-2 text-purple-400">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            <span className="font-medium">Developer-First</span>
          </div>
        </motion.div>
      </div>

      {/* Features Grid - Organized Layout */}
      <div className="max-w-7xl mx-auto">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ 
              opacity: 0,
              x: feature.direction === 'left' ? -100 : 100,
              y: 50
            }}
            whileInView={{ 
              opacity: 1,
              x: 0,
              y: 0
            }}
            transition={{ 
              duration: 0.8,
              delay: index * 0.2,
              type: "spring",
              stiffness: 100
            }}
            viewport={{ once: true, margin: "-100px" }}
            className={`mb-20 ${index % 2 === 0 ? 'md:pr-20' : 'md:pl-20'}`}
          >
            <div className={`flex flex-col md:flex-row items-center gap-12 ${
              feature.direction === 'right' ? 'md:flex-row-reverse' : ''
            }`}>
              {/* Feature Icon & Category */}
              <motion.div
                whileHover={{ 
                  scale: 1.1,
                  rotate: 5,
                  transition: { duration: 0.3 }
                }}
                className="flex-shrink-0"
              >
                <div className={`w-32 h-32 bg-gradient-to-br ${
                  feature.color === 'blue' ? 'from-blue-500/20 to-blue-600/30' :
                  feature.color === 'purple' ? 'from-purple-500/20 to-purple-600/30' :
                  feature.color === 'yellow' ? 'from-yellow-500/20 to-yellow-600/30' :
                  feature.color === 'green' ? 'from-green-500/20 to-green-600/30' :
                  feature.color === 'orange' ? 'from-orange-500/20 to-orange-600/30' :
                  'from-pink-500/20 to-pink-600/30'
                } rounded-3xl flex items-center justify-center border border-white/10 backdrop-blur-sm`}>
                  <span className="text-6xl">{feature.icon}</span>
                </div>
                <div className="text-center mt-4">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                    feature.color === 'blue' ? 'text-blue-400 bg-blue-500/10' :
                    feature.color === 'purple' ? 'text-purple-400 bg-purple-500/10' :
                    feature.color === 'yellow' ? 'text-yellow-400 bg-yellow-500/10' :
                    feature.color === 'green' ? 'text-green-400 bg-green-500/10' :
                    feature.color === 'orange' ? 'text-orange-400 bg-orange-500/10' :
                    'text-pink-400 bg-pink-500/10'
                  }`}>
                    {feature.category}
                  </span>
                </div>
              </motion.div>

              {/* Feature Content */}
              <div className={`flex-1 ${feature.direction === 'right' ? 'md:text-right' : ''}`}>
                {/* Subtitle - Eye-catching */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.2 }}
                  viewport={{ once: true }}
                  className={`text-sm font-bold mb-3 ${
                    feature.color === 'blue' ? 'text-blue-400' :
                    feature.color === 'purple' ? 'text-purple-400' :
                    feature.color === 'yellow' ? 'text-yellow-400' :
                    feature.color === 'green' ? 'text-green-400' :
                    feature.color === 'orange' ? 'text-orange-400' :
                    'text-pink-400'
                  } uppercase tracking-wider`}
                >
                  {feature.subtitle}
                </motion.div>

                {/* Main Title - High Impact */}
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.3 }}
                  viewport={{ once: true }}
                  className="text-3xl md:text-4xl font-['Outfit'] font-bold mb-4 text-white"
                >
                  {feature.title}
                </motion.h3>
                
                {/* Description - Readable */}
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.4 }}
                  viewport={{ once: true }}
                  className="text-gray-300 text-lg leading-relaxed mb-4 max-w-lg"
                >
                  {feature.description}
                </motion.p>

                {/* Highlight - Key Benefit */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.5 }}
                  viewport={{ once: true }}
                  className={`p-4 rounded-xl border-l-4 ${
                    feature.color === 'blue' ? 'bg-blue-500/5 border-blue-400' :
                    feature.color === 'purple' ? 'bg-purple-500/5 border-purple-400' :
                    feature.color === 'yellow' ? 'bg-yellow-500/5 border-yellow-400' :
                    feature.color === 'green' ? 'bg-green-500/5 border-green-400' :
                    feature.color === 'orange' ? 'bg-orange-500/5 border-orange-400' :
                    'bg-pink-500/5 border-pink-400'
                  } backdrop-blur-sm`}
                >
                  <p className="text-white font-medium text-base">
                    💡 {feature.highlight}
                  </p>
                </motion.div>

                {/* Status Indicator */}
                <motion.div
                  initial={{ opacity: 0, x: feature.direction === 'right' ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.6 }}
                  viewport={{ once: true }}
                  className="mt-6"
                >
                  <div className={`inline-flex items-center gap-2 text-sm ${
                    feature.color === 'blue' ? 'text-blue-400' :
                    feature.color === 'purple' ? 'text-purple-400' :
                    feature.color === 'yellow' ? 'text-yellow-400' :
                    feature.color === 'green' ? 'text-green-400' :
                    feature.color === 'orange' ? 'text-orange-400' :
                    'text-pink-400'
                  }`}>
                    <div className={`w-2 h-2 rounded-full animate-pulse ${
                      feature.color === 'blue' ? 'bg-blue-400' :
                      feature.color === 'purple' ? 'bg-purple-400' :
                      feature.color === 'yellow' ? 'bg-yellow-400' :
                      feature.color === 'green' ? 'bg-green-400' :
                      feature.color === 'orange' ? 'bg-orange-400' :
                      'bg-pink-400'
                    }`}></div>
                    <span className="font-medium">Live & Active</span>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Separator Line */}
            {index < features.length - 1 && (
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: index * 0.2 + 0.6 }}
                viewport={{ once: true }}
                className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mt-20"
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="text-center mt-20 p-8 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl border border-white/10 backdrop-blur-sm"
      >
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-2xl font-['Outfit'] font-bold mb-4 text-white"
        >
          Ready to Experience These Features?
        </motion.h3>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="text-gray-300 mb-6 max-w-2xl mx-auto"
        >
          Join <span className="text-white font-semibold">15,000+ developers</span> who are already using these features to 
          <span className="text-blue-400 font-semibold"> find perfect projects</span> and 
          <span className="text-purple-400 font-semibold"> level up their skills</span>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Link
              href="/auth/signup"
              className="btn-premium text-lg px-12 py-4"
            >
              🚀 Start Free Today
            </Link>
          </motion.div>
          
          <div className="text-sm text-gray-400">
            <span className="text-green-400">✓</span> No credit card required
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}