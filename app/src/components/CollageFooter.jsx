import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { useLang, ui } from '../i18n'
import { profile } from '../data'
import SocialIcon from './SocialIcon'

const YEAR = new Date().getFullYear()

// Collage footer: torn grid paper, a black band with a huge "PORTFOLIO",
// the cut-out photo with a camel silhouette behind it, and two ivory stars.

// Deterministic jagged edge (same shape on every render / visit).
function tornEdge(seed, side, base, amp, steps = 46) {
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100
    const y = base + (rnd() - 0.5) * amp + Math.sin(i * 0.7 + seed) * amp * 0.25
    pts.push(`${x.toFixed(2)}% ${y.toFixed(1)}px`)
  }
  // side "bottom": paper on top, jagged bottom edge; "top": paper below, jagged top edge
  return side === 'bottom'
    ? `polygon(0 0, 100% 0, ${pts.reverse().join(', ')})`
    : `polygon(${pts.join(', ')}, 100% 100%, 0 100%)`
}
const TOP_CLIP = tornEdge(7, 'bottom', 70, 26)
const BOTTOM_CLIP = tornEdge(19, 'top', 26, 24)

const Star = (props) => (
  <svg viewBox="0 0 100 100" aria-hidden {...props}>
    <path d="M50 0 C55 35 65 45 100 50 C65 55 55 65 50 100 C45 65 35 55 0 50 C35 45 45 35 50 0Z" fill="currentColor" />
  </svg>
)
const Flower = (props) => (
  <svg viewBox="0 0 100 100" aria-hidden {...props}>
    <g fill="currentColor">
      <ellipse cx="50" cy="24" rx="17" ry="24" />
      <ellipse cx="50" cy="76" rx="17" ry="24" />
      <ellipse cx="24" cy="50" rx="24" ry="17" />
      <ellipse cx="76" cy="50" rx="24" ry="17" />
    </g>
  </svg>
)

export default function CollageFooter() {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  // The word slides in as the footer comes into view; on a phone it already fills the width, so it travels much less.
  const narrow = typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches
  const wordX = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : narrow ? ['-3%', '0%'] : ['-9%', '2%'])
  const personY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [140, 0])
  const personScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1])
  const spin = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-90, 90])
  const spinBack = useTransform(spin, (v) => -v * 1.4)

  const toTop = () => (window.__lenis ? window.__lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))

  return (
    <footer className="cfoot" ref={ref}>
      <div className="cfoot__band">
        <div className="cfoot__paper cfoot__paper--top" style={{ clipPath: TOP_CLIP }} aria-hidden />

        <motion.div className="cfoot__word" style={{ x: wordX }} aria-hidden>
          PORTFOLIO
        </motion.div>

        <motion.div className="cfoot__flower" style={{ rotate: spin }}><Flower /></motion.div>
        <motion.div className="cfoot__star" style={{ rotate: spinBack }}><Star /></motion.div>

        <motion.div className="cfoot__person" style={{ y: personY, scale: personScale }}>
          <div className="cfoot__shape" aria-hidden />
          <img src="/sticker.webp" alt={`${profile.firstName} ${profile.lastName}`} width="888" height="1200" loading="lazy" />
        </motion.div>

        <div className="cfoot__paper cfoot__paper--bottom" style={{ clipPath: BOTTOM_CLIP }} aria-hidden />
      </div>

      <div className="cfoot__info">
        <div className="cfoot__row">
          <strong className="cfoot__name">{profile.firstName}<span>.</span></strong>
          <div className="cfoot__socials">
            {profile.socials.filter((s) => s.href).map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer"><SocialIcon name={s.label} size={16} />{s.label}</a>
            ))}
            <a href={`mailto:${profile.email}`}>Email</a>
          </div>
          <button className="cfoot__top" onClick={toTop}>{t(ui.footer.top)} ↑</button>
        </div>
        <div className="cfoot__row cfoot__row--small">
          <span>© {YEAR} {profile.firstName} {profile.lastName}</span>
          <span>{t(ui.contact.built)}</span>
        </div>
      </div>
    </footer>
  )
}
