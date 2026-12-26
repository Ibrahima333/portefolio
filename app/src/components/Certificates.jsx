import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { certificates } from '../data'
import { useLang, ui } from '../i18n'

/*
 * Certificates — small cards beside the education timeline.
 * Click a card to open the certificate full size (← → to browse, Esc to close).
 */

const EASE = [0.22, 1, 0.36, 1]
const label = (t, v) => (typeof v === 'string' ? v : t(v))

function Viewer({ index, onClose, onStep }) {
  const { t } = useLang()
  const c = certificates[index]

  useEffect(() => {
    window.__lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const on = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', on)
    return () => {
      window.removeEventListener('keydown', on)
      document.documentElement.style.overflow = ''
      window.__lenis?.start()
    }
  }, [onClose, onStep])

  return (
    <motion.div
      className="cert-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={t(c.title)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
      data-lenis-prevent
    >
      <button className="cert-viewer__close" onClick={onClose} aria-label={t(ui.edu.close)}>✕</button>
      <AnimatePresence mode="wait">
        <motion.figure
          key={index}
          className="cert-viewer__fig"
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.4, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
        >
          <img src={c.image} alt={t(c.title)} />
          <figcaption>
            <strong>{t(c.title)}</strong>
            <span>{label(t, c.issuer)} · {t(c.date)}</span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      {certificates.length > 1 && (
        <>
          <button className="cert-viewer__nav cert-viewer__nav--prev" onClick={(e) => { e.stopPropagation(); onStep(-1) }} aria-label="←">←</button>
          <button className="cert-viewer__nav cert-viewer__nav--next" onClick={(e) => { e.stopPropagation(); onStep(1) }} aria-label="→">→</button>
        </>
      )}
    </motion.div>
  )
}

export default function Certificates() {
  const { t } = useLang()
  const [open, setOpen] = useState(null)
  const n = certificates.length
  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((d) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n])

  // Preload the full-size images once the cards are on screen (they are light).
  const warm = (i) => { const img = new Image(); img.src = certificates[i].image }

  return (
    <aside className="certs">
      <span className="certs__title">{t(ui.edu.certs)} <em>{String(n).padStart(2, '0')}</em></span>
      <div className="certs__list">
        {certificates.map((c, i) => (
          <motion.button
            key={i}
            className="cert"
            onClick={() => setOpen(i)}
            onPointerEnter={() => warm(i)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
            aria-label={`${t(ui.edu.view)} : ${t(c.title)}`}
          >
            <span className="cert__thumb">
              <img src={c.thumb} alt="" loading="lazy" decoding="async" />
              <span className="cert__zoom" aria-hidden>
                <svg viewBox="0 0 24 24" width="16" height="16"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {t(ui.edu.view)}
              </span>
            </span>
            <span className="cert__body">
              <strong>{t(c.title)}</strong>
              <span className="cert__meta">{label(t, c.issuer)} · {t(c.date)}</span>
              <span className="cert__text">{t(c.text)}</span>
            </span>
          </motion.button>
        ))}
      </div>
      {createPortal(
        <AnimatePresence>
          {open !== null && <Viewer index={open} onClose={close} onStep={step} />}
        </AnimatePresence>,
        document.body,
      )}
    </aside>
  )
}
