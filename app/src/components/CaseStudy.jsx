import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { projects } from '../data'
import { useLang, ui } from '../i18n'
import { getLenis } from '../hooks/useLenis'

/*
 * CaseStudy — a full sheet of grid paper that slides up over the page
 * with the detailed write-up of one project.
 */

const pad = (n) => String(n).padStart(2, '0')

function Section({ title, children, delay = 0 }) {
  return (
    <motion.section
      className="cs__section"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <h4 className="cs__h hand">{title}</h4>
      {children}
    </motion.section>
  )
}

function List({ items, mark = '✓', className = '' }) {
  return (
    <ul className={`cs__list ${className}`}>
      {items.map((it, k) => (
        <li key={k}><i aria-hidden>{mark}</i>{it}</li>
      ))}
    </ul>
  )
}

export default function CaseStudy({ index, onClose, onNav }) {
  const { t } = useLang()
  const p = projects[index]
  const cs = p.cs || {}
  const closeRef = useRef(null)
  const scrollRef = useRef(null)

  // Freeze the page behind, close on Escape, focus the close button.
  useEffect(() => {
    const lenis = getLenis()
    lenis?.stop()
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prevOverflow
      lenis?.start()
    }
  }, [onClose])

  // Back to the top when switching project.
  useEffect(() => { scrollRef.current?.scrollTo({ top: 0 }) }, [index])

  const builtTitle = cs.design ? ui.cs.design : ui.cs.built
  const hasPrev = index > 0
  const hasNext = index < projects.length - 1

  return (
    <motion.div
      className="cs"
      role="dialog"
      aria-modal="true"
      aria-label={`${t(ui.cs.caseStudy)} — ${t(p.title)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { delay: 0.15 } }}
      onClick={onClose}
    >
      <motion.article
        className="cs__sheet paper"
        initial={{ y: '105%', rotate: 2 }}
        animate={{ y: '0%', rotate: 0 }}
        exit={{ y: '105%', rotate: -2 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} className="cs__close" onClick={onClose} aria-label={t(ui.cs.close)}>
          <span>{t(ui.cs.close)}</span> ✕
        </button>

        <div className="cs__scroll" ref={scrollRef} data-lenis-prevent>
          <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            <header className="cs__head">
              <span className="cs__num hand">N° {pad(index + 1)} · {t(ui.cs.caseStudy)}</span>
              {p.featured && <span className="featured-badge">★ {t(ui.book.featured)}</span>}
              <span className="tag">{t(p.tag)}</span>
              <h3 className="cs__title">{t(p.title)}</h3>
              <div className="cs__meta">
                <span className={`stamp stamp--${p.tone}`}>{t(p.status)}</span>
                <div className="chips">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
              </div>
            </header>

            <div className="cs__grid">
              <div className="cs__col">
                {cs.problem && <Section title={t(ui.cs.problem)} delay={0.1}><p>{t(cs.problem)}</p></Section>}
                {cs.objective && <Section title={t(ui.cs.objective)} delay={0.15}><p>{t(cs.objective)}</p></Section>}
                {cs.architecture && (
                  <Section title={t(ui.cs.architecture)} delay={0.2}>
                    {p.flow ? (
                      <ol className="cs__flow">
                        {p.flow.map((st, k) => (
                          <li key={st}>
                            <span className={`note note--${k % 3}`}>{st}</span>
                            {k < p.flow.length - 1 && <b aria-hidden>→</b>}
                          </li>
                        ))}
                      </ol>
                    ) : p.image ? (
                      <figure className="print cs__print"><img src={p.image} alt={t(p.title)} /></figure>
                    ) : null}
                    <p>{t(cs.architecture)}</p>
                  </Section>
                )}
              </div>

              <div className="cs__col">
                {cs.built && <Section title={t(builtTitle)} delay={0.2}><List items={t(cs.built)} /></Section>}
                {cs.results && <Section title={t(cs.resultsTitle || ui.cs.results)} delay={0.25}><List items={t(cs.results)} mark="★" className="cs__list--results" /></Section>}
                {cs.challenges && <Section title={t(ui.cs.challenges)} delay={0.3}><List items={t(cs.challenges)} mark="!" /></Section>}
                {cs.next && <Section title={t(ui.cs.nextSteps)} delay={0.35}><List items={t(cs.next)} mark="→" className="cs__list--next" /></Section>}
                {cs.note && (
                  <motion.aside className="cs__note" initial={{ opacity: 0, rotate: -4, scale: 0.9 }} animate={{ opacity: 1, rotate: -1.5, scale: 1 }} transition={{ delay: 0.45, type: 'spring', stiffness: 200, damping: 14 }}>
                    <span className="tape tape--top" aria-hidden />
                    <strong className="hand">{t(ui.cs.note)}</strong>
                    <p>{t(cs.note)}</p>
                  </motion.aside>
                )}
              </div>
            </div>

            <footer className="cs__foot">
              <button className="cs__nav hand" disabled={!hasPrev} onClick={() => hasPrev && onNav(index - 1)}>
                {t(ui.cs.prevProject)}
              </button>
              <button className="cs__nav hand" disabled={!hasNext} onClick={() => hasNext && onNav(index + 1)}>
                {t(ui.cs.nextProject)}
              </button>
            </footer>
          </motion.div>
        </div>
      </motion.article>
    </motion.div>
  )
}
