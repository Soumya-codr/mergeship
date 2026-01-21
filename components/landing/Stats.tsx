'use client'

import { motion } from 'framer-motion'

const stats = [
  { name: 'Active Contributors', value: '1,247+', description: 'Developers contributing daily' },
  { name: 'Organizations', value: '89', description: 'Open source projects using MergeShip' },
  { name: 'Issues Resolved', value: '2,341', description: 'Successfully matched and completed' },
  { name: 'Success Rate', value: '87%', description: 'Contributors complete their first issue' },
]

export function Stats() {
  return (
    <section className="py-16 sm:py-20 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trusted by the <span className="text-gradient">open source community</span>
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Join thousands of developers who are already using MergeShip to make meaningful contributions
          </p>
        </motion.div>
        
        <dl className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-10 text-center sm:mt-20 sm:grid-cols-2 lg:mx-0 lg:max-w-none lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="flex flex-col gap-y-3 neon-card hover:glow-purple transition-all duration-300 animate-float"
              style={{ animationDelay: `${index * 0.5}s` }}
            >
              <dt className="text-base leading-7 text-gray-400">{stat.name}</dt>
              <dd className="order-first text-3xl font-semibold tracking-tight text-gradient sm:text-5xl animate-neon-pulse">
                {stat.value}
              </dd>
              <dd className="text-sm text-gray-500">{stat.description}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  )
}