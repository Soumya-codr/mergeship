'use client'

import { useEffect } from 'react'

export function ClientScripts() {
  useEffect(() => {
    // Optimized custom cursor with throttling
    const cursor = document.querySelector('.cursor') as HTMLElement
    if (cursor) {
      let animationId: number
      
      const handleMouseMove = (e: MouseEvent) => {
        if (animationId) {
          cancelAnimationFrame(animationId)
        }
        
        animationId = requestAnimationFrame(() => {
          cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
        })
      }
      
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
      
      // Cleanup cursor
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        if (animationId) {
          cancelAnimationFrame(animationId)
        }
      }
    }
  }, [])

  useEffect(() => {
    // Workflow horizontal scroll implementation
    const workflowWrapper = document.getElementById('workflow-wrapper')
    const workflow = document.getElementById('workflow')
    const scrollIndicator = document.getElementById('scroll-indicator')
    
    if (workflowWrapper && workflow) {
      const handleWorkflowScroll = () => {
        const rect = workflowWrapper.getBoundingClientRect()
        const wrapperHeight = workflowWrapper.offsetHeight
        const windowHeight = window.innerHeight
        
        // Only animate when the wrapper is in view
        if (rect.top <= 0 && rect.bottom >= windowHeight) {
          // Calculate progress (0 to 1)
          const scrollProgress = Math.abs(rect.top) / (wrapperHeight - windowHeight)
          const clampedProgress = Math.max(0, Math.min(1, scrollProgress))
          
          // Calculate horizontal translation
          const maxTranslate = workflow.scrollWidth - window.innerWidth
          const translateX = clampedProgress * maxTranslate
          
          // Apply transform
          workflow.style.transform = `translateX(-${translateX}px)`
          
          // Update scroll indicator
          if (scrollIndicator) {
            const indicatorHeight = 33.33 + (clampedProgress * 66.67) // 33% to 100%
            scrollIndicator.style.height = `${indicatorHeight}%`
          }
        }
      }
      
      window.addEventListener('scroll', handleWorkflowScroll, { passive: true })
      handleWorkflowScroll()
      
      return () => {
        window.removeEventListener('scroll', handleWorkflowScroll)
      }
    }
  }, [])

  // Simple testimonials - no complex scroll needed

  useEffect(() => {
    // Simple scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in')
        }
      })
    }, observerOptions)

    // Observe elements for animation
    document.querySelectorAll('.bento-card, .test-card').forEach(el => {
      observer.observe(el)
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  return null
}