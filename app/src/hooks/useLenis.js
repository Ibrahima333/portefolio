import { useEffect } from 'react'
import Lenis from 'lenis'
import { frame, cancelFrame } from 'framer-motion'

let lenisInstance = null
export const getLenis = () => lenisInstance

// Smooth, inertia-based scrolling for the whole page.
export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Touch screens keep their native scrolling: it already has momentum and runs off the main
    // thread. Lenis only smooths wheel input, so on a phone it would just burn a frame callback
    // and a scroll listener for nothing.
    if (window.matchMedia('(pointer: coarse)').matches) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    })
    lenisInstance = lenis
    window.__lenis = lenis // handy for debugging and performance tests

    // Drive Lenis from framer-motion's own frame loop: one requestAnimationFrame
    // for the whole page, and scroll is updated before the scroll-linked
    // animations read it (no double layout per frame).
    const update = (data) => lenis.raf(data.timestamp)
    frame.update(update, true)

    return () => {
      cancelFrame(update)
      lenis.destroy()
      lenisInstance = null
    }
  }, [enabled])
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = getLenis()
  if (lenis) {
    // Sections in between can grow while we travel (lazy content), which moves
    // the target. Land, then glide the last few pixels if it moved.
    lenis.scrollTo(el, {
      offset: 0,
      duration: 1.6,
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top) > 2) lenis.scrollTo(el, { offset: 0, duration: 0.5 })
      },
    })
  }
  else {
    // Native smooth scroll (touch screens). Sections in between can still grow while we travel,
    // so check where we landed and glide the last stretch if the target moved.
    el.scrollIntoView({ behavior: 'smooth' })
    const settle = () => { if (Math.abs(el.getBoundingClientRect().top) > 4) el.scrollIntoView({ behavior: 'smooth' }) }
    setTimeout(settle, 900)
    setTimeout(settle, 1800)
  }
}
