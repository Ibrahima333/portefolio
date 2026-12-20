import { useEffect, useId, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useAnimationFrame, useInView } from 'framer-motion'

/**
 * FlipButton — a round "seal" with text running around the edge.
 * The ring of text spins slowly, speeds up on hover, the arrow slides
 * out and back in on click, and the whole button leans toward the mouse.
 */
export default function FlipButton({ dir = 'next', label, ariaLabel, onClick, disabled }) {
  const id = useId().replace(/:/g, '')
  const [kick, setKick] = useState(0)
  const [hover, setHover] = useState(false)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 220, damping: 14 })
  const y = useSpring(my, { stiffness: 220, damping: 14 })
  const isNext = dir === 'next'

  // Ring spin: speed eases between slow (idle) and fast (hover) without jumps.
  const spin = useMotionValue(0)
  const speed = useSpring(0, { stiffness: 60, damping: 20 })
  useEffect(() => { speed.set(hover && !disabled ? 70 : 20) }, [hover, disabled, speed]) // degrees per second
  const btnRef = useRef(null)
  const onScreen = useInView(btnRef)
  useAnimationFrame((_, delta) => {
    if (!onScreen) return
    spin.set(spin.get() + (isNext ? 1 : -1) * speed.get() * (delta / 1000))
  })

  return (
    <motion.button
      type="button"
      ref={btnRef}
      className={`flip-btn flip-btn--${dir}`}
      aria-label={ariaLabel}
      disabled={disabled}
      style={{ x, y }}
      whileTap={{ scale: 0.88 }}
      onPointerEnter={() => setHover(true)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left - r.width / 2) * 0.3)
        my.set((e.clientY - r.top - r.height / 2) * 0.3)
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); setHover(false) }}
      onClick={() => { setKick((k) => k + 1); onClick?.() }}
    >
      {/* The ring spins inside its own GPU layer, so the text is drawn once, not every frame. */}
      <motion.span className="flip-btn__spin" style={{ rotate: spin }} aria-hidden>
      <svg
        className="flip-btn__ring"
        viewBox="0 0 120 120"
      >
        <defs>
          <path id={`c${id}`} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text>
          <textPath href={`#c${id}`} startOffset="0">{label}</textPath>
        </text>
      </svg>
      </motion.span>

      <span className="flip-btn__core">
        <motion.span
          key={kick}
          className="flip-btn__arrow"
          initial={kick ? { x: 0 } : false}
          animate={kick ? { x: [0, isNext ? 28 : -28, isNext ? -28 : 28, 0], opacity: [1, 0, 0, 1] } : {}}
          transition={{ duration: 0.55, times: [0, 0.45, 0.46, 1], ease: 'easeInOut' }}
        >
          {isNext ? '→' : '←'}
        </motion.span>
      </span>
    </motion.button>
  )
}
