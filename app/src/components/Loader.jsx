import { motion } from 'framer-motion'
import { profile } from '../data'

export default function Loader({ progress }) {
  const pct = Math.round(progress * 100)
  return (
    <motion.div
      className="loader"
      initial={{ opacity: 1 }}
      exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 1, ease: [0.76, 0, 0.24, 1] } }}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <div className="loader__inner">
        <motion.span
          className="loader__name"
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {profile.firstName}
          <em>.</em>
        </motion.span>
        <div className="loader__bar">
          <div className="loader__fill" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <span className="loader__pct">{String(pct).padStart(3, '0')}%</span>
      </div>
    </motion.div>
  )
}
