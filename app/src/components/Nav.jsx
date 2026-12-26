import { Fragment, useEffect, useState } from 'react'
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion'
import { scrollToId } from '../hooks/useLenis'
import { profile } from '../data'
import { useLang, ui } from '../i18n'


const links = [
  { id: 'about', label: ui.nav.about },
  { id: 'stack', label: ui.nav.stack },
  { id: 'work', label: ui.nav.work },
  { id: 'activities', label: ui.nav.activities },
  { id: 'experience', label: ui.nav.education },
  { id: 'contact', label: ui.nav.contact },
]

// EN / FR pill with a sliding highlight.
export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`lang ${className}`} role="group" aria-label="Language">
      {['en', 'fr'].map((l, i) => (
        <Fragment key={l}>
          {i > 0 && <span className="lang__slash" aria-hidden>/</span>}
          <button onClick={() => setLang(l)} aria-pressed={lang === l} className={lang === l ? 'is-on' : ''}>
            <span>{l.toUpperCase()}</span>
            {lang === l && (
              <svg className="lang__ring" viewBox="0 0 60 36" aria-hidden>
                <motion.path
                  d="M40 4C24 1 6 6 5 18s16 16 30 15 21-7 20-16C54 9 44 4 30 5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
                />
              </svg>
            )}
          </button>
        </Fragment>
      ))}
    </div>
  )
}

function CvTag({ className = '' }) {
  const { t } = useLang()
  return (
    <a className={`cv-tag ${className}`} href={t(profile.cv)} download aria-label={t(ui.nav.cv)} data-cursor="hover">
      <i className="cv-tag__tape" aria-hidden />
      <span>{t({ en: 'my CV', fr: 'mon CV' })}</span>
      <svg viewBox="0 0 20 24" aria-hidden><path d="M10 2c1 6-1 12 0 19M4 15c2 2 4 4 6 6 2-3 4-5 6-7" /></svg>
    </a>
  )
}

export default function Nav() {
  const { t } = useLang()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)

  // Which section is in the middle of the screen: its link keeps the pen stroke.
  useEffect(() => {
    const els = links.map((l) => document.getElementById(l.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Tablets and computers: the bar slides away while scrolling down and returns on the way up.
  // Phones: it always stays (on a small screen the address bar already moves; hiding this one too
  // made it flicker with every small change of direction).
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    const phone = window.matchMedia('(max-width: 700px)').matches
    setHidden(!phone && y > prev && y > 200 && !open)
    setSolid(y > 40)
  })

  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <>
      <motion.header
        className={`nav ${solid ? 'nav--solid' : ''}`}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <button className="nav__logo" onClick={() => go('home')} data-cursor="hover">
          {profile.firstName}<em>.</em>
        </button>
        <nav className="nav__links">
          {links.map((l) => (
            <button key={l.id} onClick={() => go(l.id)} data-cursor="hover"
              className={active === l.id ? 'is-on' : ''} aria-current={active === l.id ? 'true' : undefined}>
              <span>{t(l.label)}</span>
              <svg className="nav__scribble" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
                <path d="M2 6c12-4 22 3 34 0s20-4 32 0 18 2 30-2" />
              </svg>
            </button>
          ))}
        </nav>
        <div className="nav__right">
          <LangSwitch />
          <CvTag />
        </div>
        <button
          className={`nav__burger ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={t(ui.nav.menu)}
        >
          <i /><i />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {links.map((l, i) => (
              <motion.button
                key={l.id}
                onClick={() => go(l.id)}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.07 }}
              >
                {t(l.label)}
              </motion.button>
            ))}
            <motion.div className="menu__extra" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <LangSwitch className="lang--menu" />
              <CvTag className="cv-tag--menu" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
