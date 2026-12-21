import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useTransform, animate, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Reveal, SplitHeading } from './Reveal'
import FlipButton from './FlipButton'
import { profile, projects } from '../data'
import { scrollToId } from '../hooks/useLenis'
import { useLang, ui } from '../i18n'
import CaseStudy from './CaseStudy'

// Lets any page jump to a spread or open a case study.
const BookCtx = createContext({ goTo: () => {}, openCase: () => {} })

/*
 * ProjectBook — an open ring binder on grid paper.
 * Spread 0 is the intro (photo + index), then one spread per project.
 * Pages turn in 3D: a "leaf" with a front and back face rotates around the spine.
 */

const pad = (n) => String(n).padStart(2, '0')
const SPREADS = projects.length + 2 // intro + one per project + the end
const FLIP_MS = 0.95

/* Keeps a page's content inside the sheet: if it runs long (French copy, a small screen), the whole page is
   shrunk just enough to fit instead of spilling out of the notebook. */
function useFit() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.style.transform = ''
      // On phones the two pages are stacked inside .single, which is what gets fitted, not each page.
      if (el.parentElement?.classList.contains('single')) return
      const single = el.classList.contains('single')
      const base = single ? el.offsetTop : 0
      let bottom = 0
      const measure = (parent, top) => {
        for (const c of parent.children) {
          if (getComputedStyle(c).position === 'absolute') continue
          bottom = Math.max(bottom, top + c.offsetTop + c.offsetHeight)
        }
      }
      // .single: measure the content of each stacked page (the pages themselves get stretched by the grid).
      if (single) for (const pgEl of el.children) measure(pgEl, pgEl.offsetTop - base)
      else measure(el, 0)
      const padB = single ? 40 : parseFloat(getComputedStyle(el).paddingBottom) || 0
      const room = el.clientHeight - padB * 0.45
      if (bottom > room && bottom > 0) {
        el.style.transformOrigin = 'top left'
        el.style.transform = `scale(${Math.max(0.7, room / bottom).toFixed(4)})`
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  })
  return ref
}

/* ---------- small hand-drawn bits ---------- */
function PenCircle({ className, delay = 0.35 }) {
  return (
    <svg className={`pen-circle ${className || ''}`} viewBox="0 0 220 80" preserveAspectRatio="none" aria-hidden>
      <motion.path
        d="M18 46 C 10 18, 120 6, 190 18 C 222 26, 214 58, 160 66 C 100 76, 24 70, 14 50 C 8 36, 40 22, 80 18"
        fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

function PenArrow({ className }) {
  return (
    <svg className={`pen-arrow ${className || ''}`} viewBox="0 0 80 60" aria-hidden>
      <path d="M8 50 C 14 20, 40 8, 66 14 M56 6 L68 14 L58 24" fill="none" stroke="currentColor"
        strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Tape({ className }) {
  return <span className={`tape ${className || ''}`} aria-hidden />
}

function PaperClip({ className }) {
  return (
    <svg className={`clip ${className || ''}`} viewBox="0 0 30 80" aria-hidden>
      <path d="M10 70 V16 a8 8 0 0 1 16 0 V62 a12 12 0 0 1 -24 0 V22" fill="none" stroke="#9a9a9a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/* ---------- page contents ---------- */
function IntroLeft() {
  const fit = useFit()
  const { t } = useLang()
  return (
    <div ref={fit} className="pg pg--intro-left">
      <span className="pg__scribble" aria-hidden>{t(ui.book.scribble)}</span>
      <div className="polaroid">
        <PaperClip />
        <img src="/sticker-sm.webp" alt={`${profile.firstName} ${profile.lastName}`} />
        <div className="polaroid__text">
          <p className="hand hand--lg">{t(ui.book.hi)} {profile.firstName}</p>
          <p className="hand">
            {t(ui.book.student)}{' '}
            <span className="circled">
              {t(ui.book.circled)}
              <PenCircle />
            </span>
          </p>
          <p className="hand hand--red">
            {t(ui.book.welcome1)} <br />{t(ui.book.welcome2)} <span className="down">↓</span>
          </p>
        </div>
      </div>
    </div>
  )
}

function IntroRight() {
  const fit = useFit()
  const { t } = useLang()
  const { goTo } = useContext(BookCtx)
  return (
    <div ref={fit} className="pg pg--intro-right">
      <span className="pg__scribble pg__scribble--r" aria-hidden>━━━━━━━━━━</span>
      <h3 className="book-title">
        <em>{t(ui.book.titleEm)}</em>{t(ui.book.titleRest)}
      </h3>
      <span className="years">
        {projects.length} {t(ui.book.count)}
        <PenCircle delay={0.6} />
      </span>
      <div className="index-card">
        <Tape className="tape--tl" />
        <Tape className="tape--br" />
        <ol>
          {projects.map((p, i) => (
            <li key={i}>
              <button onClick={() => goTo(i + 1)}>
                <span>{pad(i + 1)}/</span> {t(p.title)}{p.featured && <b className="index-star"> ★</b>}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function Flow({ steps, i }) {
  // Hand-drawn architecture: sticky notes joined by pen arrows.
  const { t } = useLang()
  return (
    <div className="flow">
      <span className="flow__title hand">{t(ui.book.how)}</span>
      <ol>
        {steps.map((st, k) => (
          <li key={st} style={{ '--tilt': `${((k + i) % 3) - 1}deg` }}>
            <span className={`note note--${(k + i) % 3}`}>{st}</span>
            {k < steps.length - 1 && <span className="flow__arrow" aria-hidden>↓</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

function ProjectLeft({ p, i }) {
  const fit = useFit()
  const { t } = useLang()
  return (
    <div ref={fit} className="pg pg--proj-left">
      <span className="pg__num hand hand--red">N° {pad(i + 1)}</span>
      <PenArrow className="pg__arrow" />
      {p.image ? (
        <figure className="print" style={{ rotate: i % 2 ? '2deg' : '-2.5deg' }}>
          <Tape className="tape--top" />
          <img src={p.image} alt={t(p.title)} />
          <figcaption className="hand">{t(p.caption)}</figcaption>
        </figure>
      ) : (
        <Flow steps={p.flow} i={i} />
      )}
      {p.next && <p className="pg__next hand">{t(p.next)}</p>}
    </div>
  )
}

function ProjectRight({ p, i }) {
  const fit = useFit()
  const { t } = useLang()
  const { openCase } = useContext(BookCtx)
  const external = p.link && !p.link.startsWith('#')
  return (
    <div ref={fit} className="pg pg--proj-right">
      {p.featured && (
        <motion.span
          className="featured-badge featured-badge--book"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 4 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.2 }}
        >
          ★ {t(ui.book.featured)}
        </motion.span>
      )}
      <span className="tag">{t(p.tag)}</span>
      <h3 className="proj-title">{t(p.title)}</h3>
      <span className={`stamp stamp--${p.tone}`}>{t(p.status)}</span>
      <p className="proj-desc">{t(p.desc)}</p>
      <dl className="proj-meta">
        <dt className="hand">{t(p.builtLabel || ui.book.built)}</dt>
        <dd>
          <ul className="built">{t(p.built).map((b) => <li key={b}>{b}</li>)}</ul>
        </dd>
        {p.fact && (
          <>
            <dt className="hand">{t(ui.book.result)}</dt>
            <dd className="fact">{t(p.fact)}</dd>
          </>
        )}
        <dt className="hand">{t(ui.book.stack)}</dt>
        <dd className="chips">{p.stack.map((s) => <span key={s}>{s}</span>)}</dd>
      </dl>
      <div className="proj-actions">
      {p.cs && (
        <button className="cs-open" onClick={() => openCase(i)} data-cursor-label={t(ui.book.read)}>
          <span>{t(ui.book.caseStudy)}</span> <b>→</b>
        </button>
      )}
      {p.link && (
        <a
          className="proj-link hand hand--red"
          href={p.link}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          onClick={(e) => {
            if (external) return
            e.preventDefault()
            if (p.link === '#assistant') window.dispatchEvent(new Event('assistant:open'))
            else scrollToId(p.link.slice(1))
          }}
        >
          {t(p.linkLabel || ui.book.live)}
        </a>
      )}
      </div>
    </div>
  )
}

/* ---------- the last spread ---------- */
function OutroLeft() {
  const fit = useFit()
  const { t } = useLang()
  return (
    <div ref={fit} className="pg pg--outro-left">
      <span className="pg__scribble" aria-hidden>{t(ui.book.endScribble)}</span>
      <figure className="outro-photo">
        <Tape className="tape--top" />
        <img src="/sticker-sm.webp" alt={`${profile.firstName} ${profile.lastName}`} loading="lazy" />
        <figcaption className="hand hand--red">{t(ui.book.endCaption)}</figcaption>
      </figure>
    </div>
  )
}

function OutroRight() {
  const fit = useFit()
  const { t } = useLang()
  const { goTo } = useContext(BookCtx)
  return (
    <div ref={fit} className="pg pg--outro-right">
      <h3 className="book-title book-title--end">
        <em>{t(ui.book.endTitleEm)}</em>{t(ui.book.endTitleRest)}
      </h3>
      <p className="outro-text">{t(ui.book.endText)}</p>
      <div className="outro-actions">
        <button className="cs-open" onClick={() => scrollToId('contact')}>
          <span>{t(ui.book.endContact)}</span> <b>→</b>
        </button>
        <a className="proj-link hand hand--red" href={t(profile.cv)} download>{t(ui.book.endCv)} ↓</a>
      </div>
      <button className="outro-back hand" onClick={() => goTo(0)}>{t(ui.book.endBack)}</button>
      <PenArrow className="outro-arrow" />
    </div>
  )
}

/* ---------- big sticker next to the book ---------- */
function BookSticker() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [70, -70]), { stiffness: 90, damping: 24 })
  return (
    <div className="book-sticker book-sticker--photo" ref={ref} aria-hidden>
      <motion.div className="book-sticker__float" style={{ y }}>
        <i className="book-sticker__tape" />
        <motion.img
          src="/about.webp"
          alt=""
          initial={{ opacity: 0, scale: 0.55, rotate: -16, y: 80 }}
          whileInView={{ opacity: 1, scale: 1, rotate: -4, y: 0 }}
          whileHover={{ rotate: 0, scale: 1.04 }}
          viewport={{ once: true, margin: '-15% 0px' }}
          transition={{ type: 'spring', stiffness: 160, damping: 15, mass: 0.9 }}
          draggable={false}
        />
        <motion.span
          className="book-sticker__label hand"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          {t(ui.book.me)}
        </motion.span>
      </motion.div>
    </div>
  )
}

function Left({ s }) {
  if (s === 0) return <IntroLeft />
  if (s === SPREADS - 1) return <OutroLeft />
  return <ProjectLeft p={projects[s - 1]} i={s - 1} />
}
function Right({ s }) {
  if (s === 0) return <IntroRight />
  if (s === SPREADS - 1) return <OutroRight />
  return <ProjectRight p={projects[s - 1]} i={s - 1} />
}
function Single({ s }) {
  const fit = useFit()
  return (
    <div ref={fit} className="single">
      <Left s={s} />
      <Right s={s} />
    </div>
  )
}

/* ---------- the turning leaf ---------- */
function Leaf({ dir, front, back, single, onDone, from = 0, to: toProp }) {
  // next: leaf sits on the right page and turns to the left (0 → -180)
  // prev: leaf sits on the left page and turns to the right (0 → 180)
  const rot = useMotionValue(from)
  const target = toProp ?? (dir === 'next' ? -180 : 180)
  const shade = useTransform(rot, (r) => Math.sin((Math.abs(r) * Math.PI) / 180) * 0.45)
  const lift = useTransform(rot, (r) => 1 + Math.sin((Math.abs(r) * Math.PI) / 180) * 0.04)

  useEffect(() => {
    const c = animate(rot, target, { duration: FLIP_MS, ease: [0.645, 0.045, 0.355, 1], onComplete: onDone })
    return () => c.stop()
  }, [rot, target, onDone])

  const cls = single ? 'leaf leaf--single' : `leaf leaf--${dir}`
  return (
    <motion.div className={cls} style={{ rotateY: rot, scaleY: lift }}>
      <div className="leaf__face leaf__face--front paper">
        {front}
        <motion.i className="leaf__shade" style={{ opacity: shade }} />
      </div>
      <div className="leaf__face leaf__face--back paper">
        {back}
        <motion.i className="leaf__shade leaf__shade--back" style={{ opacity: shade }} />
      </div>
    </motion.div>
  )
}

/* ---------- main ---------- */
export default function ProjectBook() {
  const { t } = useLang()
  const [index, setIndex] = useState(0)
  const [caseIdx, setCaseIdx] = useState(null)
  const closeCase = useCallback(() => setCaseIdx(null), [])

  // The terminal's "open <n>" command opens a case study from anywhere.
  useEffect(() => {
    const open = (e) => setCaseIdx(e.detail)
    window.addEventListener('portfolio:open-case', open)
    return () => window.removeEventListener('portfolio:open-case', open)
  }, [])
  const [flip, setFlip] = useState(null) // { dir, to }
  const [single, setSingle] = useState(() => window.innerWidth < 860)
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px' })

  useEffect(() => {
    const onResize = () => setSingle(window.innerWidth < 860)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const goTo = useCallback(
    (to) => {
      if (flip || to === index || to < 0 || to >= SPREADS) return
      setFlip({ dir: to > index ? 'next' : 'prev', to })
    },
    [flip, index],
  )

  const flipRef = useRef(null)
  useLayoutEffect(() => { flipRef.current = flip }, [flip])
  const done = useCallback(() => {
    if (flipRef.current) setIndex(flipRef.current.to)
    setFlip(null)
  }, [])

  // Arrow keys while the book is on screen.
  useEffect(() => {
    if (!inView || caseIdx !== null) return
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowRight') goTo(index + 1)
      if (e.key === 'ArrowLeft') goTo(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inView, goTo, index, caseIdx])

  const to = flip?.to ?? index
  const next = flip?.dir === 'next'

  // What the static pages show underneath the moving leaf.
  const staticLeft = flip ? (next ? index : to) : index
  const staticRight = flip ? (next ? to : index) : index

  let leaf = null
  if (flip) {
    if (single) {
      // One page: current page lifts away (next) or the previous one comes back (prev).
      leaf = next ? (
        <Leaf key={`l${index}-${to}`} dir="next" single onDone={done}
          front={<Single s={index}  />} back={<div className="pg pg--blank" />} />
      ) : (
        <Leaf key={`l${index}-${to}`} dir="prev" single onDone={done} from={-180} to={0}
          front={<Single s={to}  />} back={<div className="pg pg--blank" />} />
      )
    } else {
      leaf = next ? (
        <Leaf key={`l${index}-${to}`} dir="next" onDone={done}
          front={<Right s={index}  />} back={<Left s={to}  />} />
      ) : (
        <Leaf key={`l${index}-${to}`} dir="prev" onDone={done}
          front={<Left s={index}  />} back={<Right s={to}  />} />
      )
    }
  }

  return (
    <BookCtx.Provider value={{ goTo, openCase: setCaseIdx }}>
    <section className="section work-book" id="work" ref={ref}>
      <div className="container">
        <Reveal className="eyebrow">{t(ui.work.eyebrow)}</Reveal>
        <SplitHeading className="h2" text={t(ui.work.heading)} />

        <div className="work-stage">
        <BookSticker />
        <div className="work-main">
        <Reveal y={80} className="book-wrap">
          <div className={`book ${single ? 'book--single' : ''}`}>
            <div className="book__cover" aria-hidden />
            <div className="book__pages">
              {single ? (
                <div className="paper page page--single">
                  <Single s={flip && next ? to : index}  />
                </div>
              ) : (
                <>
                  <div className="paper page page--left"><Left s={staticLeft}  /></div>
                  <div className="paper page page--right"><Right s={staticRight}  /></div>
                  <div className="rings" aria-hidden>{[0, 1, 2, 3].map((k) => <i key={k} />)}</div>
                </>
              )}
              {leaf}
            </div>
          </div>
        </Reveal>

        <div className="book-nav">
          <FlipButton dir="prev" label={t(ui.book.prev)} ariaLabel={t(ui.book.prevAria)} onClick={() => goTo(index - 1)} disabled={index === 0 || !!flip} />
          <div className="book-nav__count">
            <span className="hand">{t(ui.book.page)}</span>
            <strong>{pad(to + 1)}</strong>
            <span>/ {pad(SPREADS)}</span>
          </div>
          <FlipButton dir="next" label={t(ui.book.next)} ariaLabel={t(ui.book.nextAria)} onClick={() => goTo(index + 1)} disabled={index === SPREADS - 1 || !!flip} />
        </div>
        </div>
        </div>
      </div>
    </section>
    <AnimatePresence>
      {caseIdx !== null && <CaseStudy key="cs" index={caseIdx} onClose={closeCase} onNav={setCaseIdx} />}
    </AnimatePresence>
    </BookCtx.Provider>
  )
}
