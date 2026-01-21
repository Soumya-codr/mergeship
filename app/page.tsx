import { Hero } from '@/components/landing/Hero'
import { Features } from '@/components/landing/Features'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { Testimonials } from '@/components/landing/Testimonials'
import { CTA } from '@/components/landing/CTA'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ClientScripts } from '@/components/ClientScripts'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Custom Cursor */}
      <div className="cursor" />
      
      <Header />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
      
      {/* Client-side scripts for animations */}
      <ClientScripts />
    </div>
  )
}