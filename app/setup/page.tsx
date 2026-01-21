'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function SetupPage() {
  const [activeStep, setActiveStep] = useState(1)

  const steps = [
    {
      id: 1,
      title: 'Create Supabase Project',
      description: 'Set up your database and authentication',
      content: (
        <div className="space-y-4">
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Go to <a href="https://supabase.com" target="_blank" className="text-blue-400 hover:underline">supabase.com</a></li>
            <li>Click "Start your project" and sign in with GitHub</li>
            <li>Create a new project named "mergeship"</li>
            <li>Wait for project creation (2-3 minutes)</li>
            <li>Go to Settings → API and copy your credentials</li>
          </ol>
        </div>
      )
    },
    {
      id: 2,
      title: 'Create GitHub App',
      description: 'Enable GitHub OAuth integration',
      content: (
        <div className="space-y-4">
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Go to <a href="https://github.com/settings/developers" target="_blank" className="text-blue-400 hover:underline">GitHub Developer Settings</a></li>
            <li>Click "GitHub Apps" → "New GitHub App"</li>
            <li>Fill the form with these values:</li>
          </ol>
          <div className="bg-gray-800 p-4 rounded-lg mt-4">
            <pre className="text-sm text-gray-300">
{`App name: MergeShip-[YourUsername]
Homepage URL: http://localhost:3000
Callback URL: http://localhost:3000/auth/callback
Webhook URL: http://localhost:3000/api/webhooks/github
Webhook secret: mergeship-webhook-secret-2024`}
            </pre>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: 'Configure Permissions',
      description: 'Set up required GitHub permissions',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold text-white mb-2">Repository Permissions</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Contents: Read</li>
                <li>• Issues: Read & Write</li>
                <li>• Pull requests: Read & Write</li>
                <li>• Metadata: Read</li>
              </ul>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold text-white mb-2">Account Permissions</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Email addresses: Read</li>
                <li>• Profile: Read</li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 4,
      title: 'Update Environment',
      description: 'Configure your local environment variables',
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">Run this command to set up your environment:</p>
          <div className="bg-gray-800 p-4 rounded-lg">
            <code className="text-green-400">node setup-env.js</code>
          </div>
          <p className="text-sm text-gray-400">
            This script will guide you through entering all required credentials.
          </p>
        </div>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">MS</span>
            </div>
            <span className="text-xl font-bold text-white">MergeShip</span>
          </Link>
          
          <h1 className="text-4xl font-bold text-white mb-4">
            Setup Guide
          </h1>
          <p className="text-gray-400 text-lg">
            Get your GitHub authentication working in 4 simple steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    activeStep >= step.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {step.id}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-24 h-1 mx-4 ${
                      activeStep > step.id ? 'bg-blue-600' : 'bg-gray-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="glass-card p-8 mb-8">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">{activeStep}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {steps[activeStep - 1].title}
                </h2>
                <p className="text-gray-400">
                  {steps[activeStep - 1].description}
                </p>
              </div>
            </div>
            
            {steps[activeStep - 1].content}
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
            disabled={activeStep === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="flex gap-2">
            {steps.map((step) => (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`w-3 h-3 rounded-full ${
                  activeStep === step.id ? 'bg-blue-600' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          
          {activeStep < steps.length ? (
            <button
              onClick={() => setActiveStep(Math.min(steps.length, activeStep + 1))}
              className="btn-premium"
            >
              Next
            </button>
          ) : (
            <Link href="/auth/signin" className="btn-premium">
              Test Sign In
            </Link>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-12 text-center">
          <div className="glass-card p-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Need Help?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-gray-300">
                <div className="text-blue-400 font-semibold mb-1">📚 Documentation</div>
                Check the SETUP_GUIDE.md file
              </div>
              <div className="text-gray-300">
                <div className="text-green-400 font-semibold mb-1">🔧 Quick Setup</div>
                Run: node setup-env.js
              </div>
              <div className="text-gray-300">
                <div className="text-purple-400 font-semibold mb-1">🐛 Troubleshooting</div>
                Check browser console for errors
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}