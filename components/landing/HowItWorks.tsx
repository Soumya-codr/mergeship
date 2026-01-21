'use client'

import { motion } from 'framer-motion'

const stories = [
  {
    number: '01',
    persona: 'Maintainer',
    problem: 'Overwhelmed_by_Issues',
    description: 'Project maintainers struggle with hundreds of issues, pull requests, and finding the right contributors for their projects.',
    solution: 'MergeShip\'s AI matches skilled contributors to your issues automatically, reducing your workload by 70%.'
  },
  {
    number: '02', 
    persona: 'Contributor',
    problem: 'Lost_in_Complexity',
    description: 'New contributors feel intimidated by large codebases and don\'t know where to start or which issues match their skill level.',
    solution: 'Our smart recommendation engine finds beginner-friendly issues that match your exact skills and learning goals.'
  },
  {
    number: '03',
    persona: 'Community',
    problem: 'Broken_Connections',
    description: 'Great developers and amazing projects never find each other, leading to stagnant repos and frustrated contributors.',
    solution: 'MergeShip bridges this gap with AI-powered matching, creating thriving open source communities.'
  }
]

export function HowItWorks() {
  return (
    <section className="py-20">
      {/* Section Header */}
      <div className="text-center mb-20 px-8">
        <div className="hero-badge">The Problem & Solution</div>
        <h2 className="section-title">
          Why Open Source <span className="accent-text">Struggles</span>
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Every day, brilliant developers and amazing projects miss each other. Here's how we're fixing that.
        </p>
      </div>

      <div id="workflow-wrapper">
        {/* Clean scroll indicator */}
        <div className="fixed top-1/2 right-8 z-50 flex flex-col gap-2">
          <div className="w-2 h-8 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="w-full bg-white rounded-full transition-all duration-300"
              style={{ height: '33.33%' }}
              id="scroll-indicator"
            />
          </div>
          <div className="text-xs text-gray-500 rotate-90 origin-center whitespace-nowrap">
            SCROLL
          </div>
        </div>

        <div className="sticky top-0 h-screen overflow-hidden">
          <div id="workflow">
            {stories.map((story) => (
              <div 
                key={story.number}
                className="workflow-panel px-8 md:px-40"
              >
                <div className="flex flex-col md:flex-row items-center gap-8 md:gap-20 max-w-6xl">
                  <div className="text-[20vw] md:text-[15vw] font-extrabold opacity-5 font-['Outfit'] select-none">
                    {story.number}
                  </div>
                  <div className="max-w-lg text-center md:text-left">
                    {/* Persona Badge */}
                    <div className="inline-block px-4 py-2 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium mb-4">
                      {story.persona}
                    </div>
                    
                    {/* Problem */}
                    <motion.h2
                      initial={{ opacity: 0, x: 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6 }}
                      viewport={{ once: true }}
                      className="text-3xl md:text-5xl font-['Outfit'] font-bold mb-4 text-red-400"
                    >
                      {story.problem}
                    </motion.h2>
                    
                    {/* Problem Description */}
                    <motion.p
                      initial={{ opacity: 0, x: 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      viewport={{ once: true }}
                      className="text-gray-400 text-base md:text-lg leading-relaxed mb-6"
                    >
                      {story.description}
                    </motion.p>

                    {/* Solution */}
                    <motion.div
                      initial={{ opacity: 0, x: 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 }}
                      viewport={{ once: true }}
                      className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg"
                    >
                      <h3 className="text-green-400 font-semibold mb-2">Our Solution:</h3>
                      <p className="text-gray-300 text-sm md:text-base">
                        {story.solution}
                      </p>
                    </motion.div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}