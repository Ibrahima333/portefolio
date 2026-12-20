import { useRef, useEffect, useState } from 'react'
import { motion, useInView, useScroll, useTransform, animate } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

// Fade + slide up when the element enters the viewport.
export function Reveal({ children, delay = 0, y = 40, className, as = 'div' }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </M>
  )
}

// Heading where each word slides up from behind a mask.
// The in-view trigger lives on the heading (words start clipped, so they can't observe themselves).
export function SplitHeading({ text, className, as = 'h2' }) {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ staggerChildren: 0.06 }}
    >
      {words.map((w, i) => (
        <span className="word-mask" key={i} aria-hidden>
          <motion.span
            className="word"
            variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 0.9, ease }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

// Paragraph whose words light up one after another as you scroll through it.
export function ScrollText({ text, className }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.15, 1])
  return (
    <motion.span style={{ opacity }} className="scroll-word">
      {children}{' '}
    </motion.span>
  )
}

// Number that counts up when visible.
export function Counter({ value, suffix = '', decimals = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 2, ease, onUpdate: (v) => setN(Number(v.toFixed(decimals))) })
    return () => c.stop()
  }, [inView, value, decimals])
  return <span ref={ref}>{n.toFixed(decimals)}{suffix}</span>
}
