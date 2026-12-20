import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useVelocity, useTransform } from 'framer-motion'

/**
 * Elastic cursor: a precise dot + a soft ring that trails behind with a spring,
 * stretches in the direction you move, grows over links and shows a label
 * over elements with data-cursor-label (e.g. project cards → "View").
 */
export default function Cursor() {
  const [enabled] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  const [hover, setHover] = useState(false)
  const [label, setLabel] = useState('')
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })

  // Stretch along the direction of travel.
  const vx = useVelocity(rx)
  const vy = useVelocity(ry)
  const speed = useTransform([vx, vy], ([a, b]) => Math.min(Math.hypot(a, b), 3000))
  const angle = useTransform([vx, vy], ([a, b]) => (Math.hypot(a, b) > 20 ? (Math.atan2(b, a) * 180) / Math.PI : 0))
  const stretchX = useSpring(useTransform(speed, [0, 3000], [1, 1.45]), { stiffness: 400, damping: 30 })
  const stretchY = useSpring(useTransform(speed, [0, 3000], [1, 0.7]), { stiffness: 400, damping: 30 })

  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const t = e.target?.closest?.('[data-cursor-label], a, button, [data-cursor="hover"]')
      setHover(!!t)
      setLabel(t?.getAttribute?.('data-cursor-label') || '')
    }
    const leave = () => setVisible(false)
    const press = () => setDown(true)
    const release = () => setDown(false)
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = label ? 84 : hover ? 56 : 30
  const ringScale = down ? 0.8 : 1

  return (
    <>
      <motion.div
        className="cursor-dot"
        style={{ x, y }}
        animate={{ opacity: visible && !label ? 1 : 0, scale: hover ? 0 : 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div className="cursor-ring-pos" style={{ x: rx, y: ry, rotate: label ? 0 : angle }}>
        <motion.div style={{ scaleX: label ? 1 : stretchX, scaleY: label ? 1 : stretchY }}>
          <motion.div
            className={`cursor-ring ${hover ? 'is-hover' : ''} ${label ? 'has-label' : ''}`}
            animate={{ width: size, height: size, opacity: visible ? 1 : 0, scale: ringScale }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          >
            <motion.span
              animate={{ opacity: label ? 1 : 0, scale: label ? 1 : 0.6 }}
              transition={{ duration: 0.25 }}
            >
              {label}
            </motion.span>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  )
}
