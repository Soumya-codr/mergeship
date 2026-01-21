'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useState, useEffect } from 'react'

const chatMessages = [
  {
    user: 'Alex Kumar',
    avatar: 'AK',
    role: 'Full Stack Dev',
    message: "Before MergeShip, I spent hours searching for good first issues...",
    time: '2:34 PM',
    color: 'bg-blue-500'
  },
  {
    user: 'Alex Kumar',
    avatar: 'AK',
    role: 'Full Stack Dev',
    message: "Now the AI finds perfect matches for my skill level in seconds! 🚀",
    time: '2:34 PM',
    color: 'bg-blue-500'
  },
  {
    user: 'Jessica Wong',
    avatar: 'JW',
    role: 'Maintainer',
    message: "Managing 200+ issues was overwhelming until MergeShip.",
    time: '2:35 PM',
    color: 'bg-green-500'
  },
  {
    user: 'Jessica Wong',
    avatar: 'JW',
    role: 'Maintainer',
    message: "Our PR quality improved by 60% and response time dropped to hours! ⚡",
    time: '2:35 PM',
    color: 'bg-green-500'
  },
  {
    user: 'David Okafor',
    avatar: 'DO',
    role: 'Junior Dev',
    message: "The learning paths are incredible.",
    time: '2:36 PM',
    color: 'bg-purple-500'
  },
  {
    user: 'David Okafor',
    avatar: 'DO',
    role: 'Junior Dev',
    message: "I went from struggling with React to contributing to major projects! 💪",
    time: '2:36 PM',
    color: 'bg-purple-500'
  },
  {
    user: 'Maria Gonzalez',
    avatar: 'MG',
    role: 'DevOps',
    message: "Finally, a platform that understands DevOps contributions aren't just code.",
    time: '2:37 PM',
    color: 'bg-orange-500'
  },
  {
    user: 'Maria Gonzalez',
    avatar: 'MG',
    role: 'DevOps',
    message: "Game changer for non-code contributors! 🔧",
    time: '2:37 PM',
    color: 'bg-orange-500'
  },
  {
    user: 'Ryan Mitchell',
    avatar: 'RM',
    role: 'CTO',
    message: "We found 5 amazing contributors through MergeShip who now work with us full-time.",
    time: '2:38 PM',
    color: 'bg-pink-500'
  },
  {
    user: 'Aisha Hassan',
    avatar: 'AH',
    role: 'ML Engineer',
    message: "The AI matching is scary good. Ended up landing my dream job! 🎯",
    time: '2:39 PM',
    color: 'bg-yellow-500'
  }
]

function TypingAnimation({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTyping(true)
      let index = 0
      const interval = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1))
          index++
        } else {
          clearInterval(interval)
          setIsTyping(false)
        }
      }, 40) // Typing speed

      return () => clearInterval(interval)
    }, delay)

    return () => clearTimeout(timer)
  }, [text, delay])

  return (
    <span>
      {displayedText}
      {isTyping && <span className="animate-pulse text-blue-400">|</span>}
    </span>
  )
}

export function Testimonials() {
  return (
    <section id="crew" className="min-h-screen w-full relative px-8 md:px-32 py-40">
      {/* Section Header */}
      <div className="text-center mb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="hero-badge mb-6"
        >
          💬 Developer Community
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="section-title text-center mb-6"
        >
          Live from <span className="accent-text">MergeShip Community</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-gray-300 text-xl max-w-3xl mx-auto mb-8"
        >
          Real conversations from our <span className="text-white font-semibold">developer community</span> sharing their 
          <span className="text-blue-400 font-semibold"> success stories</span> in real-time.
        </motion.p>
      </div>

      {/* Single Phone with Group Chat */}
      <div className="flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          viewport={{ once: true }}
          className="relative"
        >
          {/* Phone Frame */}
          <div className="relative w-96 h-[700px] bg-black rounded-[3rem] border-4 border-white shadow-2xl overflow-hidden">
            {/* Phone Notch */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl border-l-2 border-r-2 border-b-2 border-white z-10"></div>
            
            {/* Status Bar */}
            <div className="flex justify-between items-center px-6 pt-8 pb-2 text-white text-sm bg-gray-900">
              <span className="font-medium">9:41</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-2 border border-white rounded-sm">
                  <div className="w-3 h-1 bg-white rounded-sm m-0.5"></div>
                </div>
                <span className="text-xs">100%</span>
              </div>
            </div>

            {/* Chat Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-800 border-b border-gray-700">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-white text-sm">
                MS
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold text-sm">MergeShip Community</h3>
                <p className="text-gray-400 text-xs">6 members • 4 online</p>
              </div>
              <div className="text-green-400 text-xs">● Online</div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 space-y-4 bg-gray-950 h-[520px] overflow-y-auto">
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    duration: 0.4, 
                    delay: index * 0.6,
                    type: "spring",
                    stiffness: 200
                  }}
                  viewport={{ once: true }}
                  className="flex items-start gap-3"
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 ${msg.color} rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0`}>
                    {msg.avatar}
                  </div>
                  
                  {/* Message Content */}
                  <div className="flex-1 max-w-[75%]">
                    {/* User Info */}
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-semibold text-sm">{msg.user}</span>
                      <span className="text-gray-500 text-xs">{msg.role}</span>
                      <span className="text-gray-500 text-xs">{msg.time}</span>
                    </div>
                    
                    {/* Message Bubble */}
                    <div className="bg-gray-800 rounded-2xl rounded-tl-md px-4 py-3 border border-gray-600">
                      <div className="text-white text-sm leading-relaxed">
                        <TypingAnimation 
                          text={msg.message} 
                          delay={index * 800}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Typing Indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: chatMessages.length * 0.6 }}
                viewport={{ once: true }}
                className="flex items-start gap-3"
              >
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center font-bold text-white text-xs">
                  +
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-400 text-sm">More developers</span>
                    <span className="text-gray-500 text-xs">are typing...</span>
                  </div>
                  <div className="bg-gray-800 rounded-2xl rounded-tl-md px-4 py-3 border border-gray-600">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Message Input */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900 border-t border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-800 rounded-full px-4 py-3 border border-gray-600">
                  <span className="text-gray-500 text-sm">Share your MergeShip story...</span>
                </div>
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">→</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="text-center mt-20 p-8 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl border border-white/10 backdrop-blur-sm max-w-4xl mx-auto"
      >
        <h3 className="text-3xl font-['Outfit'] font-bold mb-6 text-white">
          Ready to Join Our Community?
        </h3>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Link
              href="/auth/signup"
              className="btn-premium text-xl px-16 py-5"
            >
              💬 Join the Chat
            </Link>
          </motion.div>
          
          <div className="text-gray-400">
            <span className="text-green-400">✓</span> Free forever • <span className="text-yellow-400">⭐</span> 4.9/5 rating
          </div>
        </div>
      </motion.div>
    </section>
  )
}