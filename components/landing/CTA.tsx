'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export function CTA() {
  return (
    <section className="min-h-screen w-full relative flex flex-col justify-center items-center text-center px-8 md:px-32 py-40 border-t border-white/8">
      <motion.div
        initial={{ opacity: 0, scale: 0, rotate: -180 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ 
          duration: 0.8,
          type: "spring",
          stiffness: 200
        }}
        viewport={{ once: true }}
        className="hero-badge mb-8"
      >
        Join the revolution
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 100, scale: 0.5 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ 
          duration: 1,
          type: "spring",
          stiffness: 100
        }}
        viewport={{ once: true }}
        className="text-4xl md:text-[5vw] font-['Outfit'] font-extrabold mb-6"
      >
        <motion.span
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
        >
          STOP SEARCHING.
        </motion.span>
        <br />
        <motion.span 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          viewport={{ once: true }}
          className="accent-text"
        >
          START BUILDING.
        </motion.span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        viewport={{ once: true }}
        className="text-gray-400 text-lg md:text-xl max-w-2xl mb-12"
      >
        Join 15,000+ developers who've found their perfect open source match. 
        Your next breakthrough contribution is just one click away.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        viewport={{ once: true }}
        className="flex flex-col sm:flex-row gap-6"
      >
        <motion.div
          whileHover={{ 
            scale: 1.1, 
            y: -10,
            boxShadow: "0 20px 40px rgba(255,255,255,0.1)"
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Link
            href="/auth/signup?role=contributor"
            className="btn-premium text-lg px-12 py-4"
          >
            Start Contributing
          </Link>
        </motion.div>
        <motion.div
          whileHover={{ 
            scale: 1.1, 
            y: -10,
            boxShadow: "0 20px 40px rgba(255,255,255,0.05)"
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Link
            href="/auth/signup?role=maintainer"
            className="btn-secondary text-lg px-12 py-4"
          >
            Find Contributors
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ 
          duration: 0.6, 
          delay: 1.1,
          type: "spring",
          stiffness: 200
        }}
        viewport={{ once: true }}
        className="mt-12 text-sm text-gray-500"
      >
        Free forever • No credit card required • 2 minute setup
      </motion.div>
    </section>
  )
}