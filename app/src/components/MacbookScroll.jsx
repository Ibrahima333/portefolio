import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

/*
 * MacbookScroll — port of Aceternity UI's "Macbook Scroll" (Tailwind/TS → JSX + CSS
 * classes in index.css, `motion/react` → framer-motion, same transforms and timings).
 * The lid opens and the screen grows as you scroll. The screen shows `children`
 * (here: the tech stack) or, like the original, an image `src`.
 */

export function MacbookScroll({ src, showGradient, title, badge, children, logo, fit = false }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  const [isMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768)

  const scaleX = useTransform(scrollYProgress, [0, 0.3], [1.2, isMobile ? 1 : 1.5])
  const scaleY = useTransform(scrollYProgress, [0, 0.3], [0.6, isMobile ? 1 : 1.5])
  // fit: instead of the fixed 0 → 1500px slide (made for very tall screens), park the
  // opened screen in the middle of the viewport while the visitor reads it, then let it go.
  const lidRef = useRef(null)
  const [geo, setGeo] = useState(null)
  useEffect(() => {
    if (!fit) return
    const measure = () => {
      const H = ref.current.offsetHeight
      const L = lidRef.current.getBoundingClientRect().top - ref.current.getBoundingClientRect().top
      const screenH = 384 * 1.5
      const park = Math.max(70, (window.innerHeight - screenH) / 2 + 20) // screen top in the viewport
      setGeo({ H, L, park })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [fit])
  const translate = useTransform(scrollYProgress, (p) => {
    if (!fit || !geo) return p * 1500
    const { H, L, park } = geo
    const at = (q) => Math.max(0, q * H - (L - park)) // keeps the screen at `park` once reached
    return at(Math.min(p, 0.75))
  })
  const rotate = useTransform(scrollYProgress, [0.1, 0.12, 0.3], [-28, -28, 0])
  const textTransform = useTransform(scrollYProgress, [0, 0.3], [0, 100])
  const textOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])

  return (
    <div ref={ref} className="mbs">
      <motion.div className="mbs__title" style={{ translateY: textTransform, opacity: textOpacity }}>
        {title}
      </motion.div>
      <Lid
        lidRef={lidRef}
        src={src}
        logo={logo}
        scaleX={scaleX}
        scaleY={scaleY}
        rotate={reduce ? 0 : rotate}
        translate={translate}
      >
        {children}
      </Lid>
      {/* Base area */}
      <div className="mbs__base">
        <div className="mbs__bar"><div /></div>
        <div className="mbs__deck">
          <div className="mbs__side"><SpeakerGrid /></div>
          <div className="mbs__keys"><Keypad /></div>
          <div className="mbs__side"><SpeakerGrid /></div>
        </div>
        <Trackpad />
        <div className="mbs__notch" />
        {showGradient && <div className="mbs__gradient" />}
        {badge && <div className="mbs__badge">{badge}</div>}
      </div>
    </div>
  )
}

export function Lid({ scaleX, scaleY, rotate, translate, src, children, logo, lidRef }) {
  return (
    <div className="mbs__lid" ref={lidRef}>
      <div className="mbs__lid-back">
        <div className="mbs__lid-back-in">{logo}</div>
      </div>
      <motion.div
        className="mbs__screen"
        style={{ scaleX, scaleY, rotateX: rotate, translateY: translate, transformStyle: 'preserve-3d', transformOrigin: 'top' }}
      >
        <div className="mbs__screen-bg" />
        {children
          ? <div className="mbs__screen-content">{children}</div>
          : <img src={src} alt="" className="mbs__screen-img" />}
      </motion.div>
    </div>
  )
}

export function Trackpad() {
  return <div className="mbs__trackpad" />
}

export function KBtn({ className = '', children, childrenClassName = '', backlit = true }) {
  return (
    <div className={`kbtn ${backlit ? 'kbtn--backlit' : ''}`}>
      <div className={`kbtn__key ${className}`}>
        <div className={`kbtn__label ${childrenClassName}`}>{children}</div>
      </div>
    </div>
  )
}

const I = ({ c }) => <span className="kbtn__ico" aria-hidden>{c}</span>
const two = (a, b) => (<><span>{a}</span><span>{b}</span></>)

export function Keypad() {
  const fkeys = ['☼', '☀', '▦', '⌕', '🎙', '☾', '⏮', '⏯', '⏭', '🔇', '🔉', '🔊']
  return (
    <div className="keypad">
      <div className="keypad__row">
        <KBtn className="kbtn--w10 kbtn--bl" childrenClassName="kbtn__label--start">esc</KBtn>
        {fkeys.map((ic, i) => (
          <KBtn key={i}><I c={ic} /><span className="kbtn__f">F{i + 1}</span></KBtn>
        ))}
        <KBtn><div className="kbtn__power"><div /></div></KBtn>
      </div>
      <div className="keypad__row">
        {[['~', '`'], ['!', '1'], ['@', '2'], ['#', '3'], ['$', '4'], ['%', '5'], ['^', '6'], ['&', '7'], ['*', '8'], ['(', '9'], [')', '0'], ['—', '_'], ['+', '=']].map(([a, b]) => (
          <KBtn key={b}>{two(a, b)}</KBtn>
        ))}
        <KBtn className="kbtn--w10 kbtn--br" childrenClassName="kbtn__label--end">delete</KBtn>
      </div>
      <div className="keypad__row">
        <KBtn className="kbtn--w10 kbtn--bl" childrenClassName="kbtn__label--start">tab</KBtn>
        {'QWERTYUIOP'.split('').map((k) => <KBtn key={k}><span>{k}</span></KBtn>)}
        <KBtn>{two('{', '[')}</KBtn>
        <KBtn>{two('}', ']')}</KBtn>
        <KBtn>{two('|', '\\')}</KBtn>
      </div>
      <div className="keypad__row">
        <KBtn className="kbtn--w28 kbtn--bl" childrenClassName="kbtn__label--start">caps lock</KBtn>
        {'ASDFGHJKL'.split('').map((k) => <KBtn key={k}><span>{k}</span></KBtn>)}
        <KBtn>{two(':', ';')}</KBtn>
        <KBtn>{two('"', "'")}</KBtn>
        <KBtn className="kbtn--w285 kbtn--br" childrenClassName="kbtn__label--end">return</KBtn>
      </div>
      <div className="keypad__row">
        <KBtn className="kbtn--w365 kbtn--bl" childrenClassName="kbtn__label--start">shift</KBtn>
        {'ZXCVBNM'.split('').map((k) => <KBtn key={k}><span>{k}</span></KBtn>)}
        <KBtn>{two('<', ',')}</KBtn>
        <KBtn>{two('>', '.')}</KBtn>
        <KBtn>{two('?', '/')}</KBtn>
        <KBtn className="kbtn--w365 kbtn--br" childrenClassName="kbtn__label--end">shift</KBtn>
      </div>
      <div className="keypad__row">
        <KBtn childrenClassName="kbtn__label--split"><div className="r">fn</div><div className="l"><I c="🌐" /></div></KBtn>
        <KBtn childrenClassName="kbtn__label--split"><div className="r">⌃</div><div className="l">control</div></KBtn>
        <KBtn childrenClassName="kbtn__label--split"><div className="r"><OptionKey /></div><div className="l">option</div></KBtn>
        <KBtn className="kbtn--w8" childrenClassName="kbtn__label--split"><div className="r">⌘</div><div className="l">command</div></KBtn>
        <KBtn className="kbtn--space" />
        <KBtn className="kbtn--w8" childrenClassName="kbtn__label--split"><div className="l">⌘</div><div className="l">command</div></KBtn>
        <KBtn childrenClassName="kbtn__label--split"><div className="l"><OptionKey /></div><div className="l">option</div></KBtn>
        <div className="keypad__arrows">
          <KBtn className="kbtn--arrow"><I c="▲" /></KBtn>
          <div className="keypad__arrows-row">
            <KBtn className="kbtn--arrow"><I c="◀" /></KBtn>
            <KBtn className="kbtn--arrow"><I c="▼" /></KBtn>
            <KBtn className="kbtn--arrow"><I c="▶" /></KBtn>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SpeakerGrid() {
  return <div className="mbs__speaker" />
}

export function OptionKey({ className = 'kbtn__opt' }) {
  return (
    <svg fill="none" viewBox="0 0 32 32" className={className} aria-hidden>
      <rect stroke="currentColor" strokeWidth={2} x="18" y="5" width="10" height="2" />
      <polygon stroke="currentColor" strokeWidth={2} points="10.6,5 4,5 4,7 9.4,7 18.4,27 28,27 28,25 19.6,25 " />
    </svg>
  )
}

export default MacbookScroll
