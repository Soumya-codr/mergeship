'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="min-h-screen w-full relative flex flex-col justify-center items-center text-center px-8 md:px-32 py-40">
      {/* Lightweight background instead of Three.js */}
      <div className="hero-bg" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hero-badge"
      >
        Building for the next billion devs
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 1.2, 
          ease: "easeOut",
          type: "spring",
          stiffness: 100
        }}
        className="hero-title mb-8"
      >
        WHERE GREAT
        <br />
        <motion.span 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="accent-text"
        >
          CODE MEETS
        </motion.span>
        <br />
        <motion.span
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          GREAT MINDS
        </motion.span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.9 }}
        className="max-w-3xl text-gray-400 text-lg md:text-xl mb-12 font-light leading-relaxed"
      >
        Stop wasting time on mismatched projects. MergeShip's AI connects you with the perfect open source opportunities, 
        tracks your growth, and rewards your contributions. Whether you're a maintainer drowning in issues or a contributor 
        looking for your next challenge - we've got you covered.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.1 }}
        className="flex flex-col sm:flex-row gap-6 mb-16 md:mb-32"
      >
        <motion.div
          whileHover={{ scale: 1.05, y: -5 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Link
            href="/auth/signup?role=contributor"
            className="btn-premium text-base px-10 py-4"
          >
            Get Started
          </Link>
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.05, y: -5 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Link
            href="#features"
            className="btn-secondary"
          >
            View Projects
          </Link>
        </motion.div>
      </motion.div>

      {/* Stats with staggered animation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.3 }}
        className="flex flex-col md:flex-row gap-8 md:gap-20 text-center"
      >
        {[
          { value: "2.5K+", label: "ACTIVE PROJECTS" },
          { value: "15K+", label: "CONTRIBUTORS" },
          { value: "89%", label: "SUCCESS RATE" },
          { value: "24/7", label: "AI MATCHING" }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 0.6, 
              delay: 1.4 + (index * 0.1),
              type: "spring",
              stiffness: 200
            }}
            whileHover={{ 
              scale: 1.1,
              transition: { duration: 0.2 }
            }}
            className="stat-item"
          >
            <h4>{stat.value}</h4>
            <p>{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}