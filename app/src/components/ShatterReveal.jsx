import { useRef } from 'react'
import {
  motion, useScroll, useTransform, useSpring, useMotionValue,
} from 'framer-motion'

/**
 * ShatterReveal — the photo arrives as 3D strips flying in from above and below,
 * turning like blinds and snapping together as you scroll. Stickers pop on after.
 */

const STRIPS = 12

function Strip({ i, src, progress }) {
  // Strips in the middle land first, the edges last.
  const half = (STRIPS - 1) / 2
  const d = Math.abs(i - half) / half
  const start = 0.02 + d * 0.12
  const end = start + 0.24
  const dir = i % 2 === 0 ? 1 : -1
  const jitter = ((i * 37) % 7) / 7 // stable pseudo-random per strip

  const y = useTransform(progress, [start, end], [`${dir * (90 + jitter * 70)}%`, '0%'])
  const rotateY = useTransform(progress, [start, end], [dir * 85, 0])
  const rotateZ = useTransform(progress, [start, end], [dir * (4 + jitter * 6), 0])
  const z = useTransform(progress, [start, end], [180 + jitter * 220, 0])
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1])

  const w = 100 / STRIPS
  return (
    <motion.div
      className="shatter__strip"
      style={{
        left: `${i * w}%`,
        width: `calc(${w}% + 1px)`,
        backgroundImage: `url(${src})`,
        backgroundSize: `${STRIPS * 100}% 100%`,
        backgroundPosition: `${(i / (STRIPS - 1)) * 100}% 0`,
        y, rotateY, rotateZ, z, opacity,
      }}
    />
  )
}

export default function ShatterReveal({ src, alt, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.35 })

  // Whole frame: tilted back in space, straightens as it assembles.
  const frameRotX = useTransform(p, [0, 0.38], [28, 0])
  const frameScale = useTransform(p, [0, 0.38, 1], [0.82, 1, 0.96])
  const frameY = useTransform(p, [0.38, 1], ['0%', '-6%'])

  // Mouse tilt once it's assembled.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const tiltX = useSpring(my, { stiffness: 150, damping: 18 })
  const tiltY = useSpring(mx, { stiffness: 150, damping: 18 })
  const rotateX = useTransform([frameRotX, tiltX], ([a, b]) => a + b)

  // Stickers.
  const pop1 = useTransform(p, [0.36, 0.44], [0, 1])
  const pop2 = useTransform(p, [0.42, 0.5], [0, 1])
  const s1 = useSpring(pop1, { stiffness: 300, damping: 12 })
  const s2 = useSpring(pop2, { stiffness: 300, damping: 12 })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 12)
    my.set(-((e.clientY - r.top) / r.height - 0.5) * 12)
  }
  const onLeave = () => { mx.set(0); my.set(0) }

  return (
    <div ref={ref} className={`shatter ${className}`.trim()} onPointerMove={onMove} onPointerLeave={onLeave} data-cursor="hover">
      <motion.div
        className="shatter__frame"
        role="img"
        aria-label={alt}
        style={{ rotateX, rotateY: tiltY, scale: frameScale, y: frameY }}
      >
        {Array.from({ length: STRIPS }, (_, i) => (
          <Strip key={i} i={i} src={src} progress={p} />
        ))}
      </motion.div>

      <motion.span className="shatter__sticker shatter__sticker--a" style={{ scale: s1, opacity: pop1 }}>
        <i className="dot" /> Big Data · DIT Dakar
      </motion.span>
      <motion.span className="shatter__sticker shatter__sticker--b" style={{ scale: s2, opacity: pop2 }}>
        ✦ Data × Code
      </motion.span>
    </div>
  )
}
