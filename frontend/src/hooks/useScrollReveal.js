import { useEffect, useRef, useState } from 'react'

/**
 * Lightweight IntersectionObserver hook for subtle scroll-triggered reveals.
 * Prepares clean section reveal states prior to Phase 5 Motion/GSAP integration.
 */
export function useScrollReveal({ threshold = 0.14, rootMargin = '0px 0px -40px 0px' } = {}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (isVisible) return undefined
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.disconnect()
          }
        })
      },
      { threshold, rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [isVisible, threshold, rootMargin])

  return { ref, isVisible }
}
