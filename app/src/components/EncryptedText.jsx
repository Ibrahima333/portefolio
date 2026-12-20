import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

// Port of Aceternity UI's EncryptedText (plain React + CSS classes instead of Tailwind).
// Scrambled characters flip until each real one is revealed, left to right.
// `replayKey` restarts the effect (used to re-scramble when the text changes).

const DEFAULT_CHARSET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?'

const randomChar = (charset) => charset.charAt(Math.floor(Math.random() * charset.length))
const gibberish = (text, charset) =>
  [...text].map((ch) => (ch === ' ' ? ' ' : randomChar(charset)))

export default function EncryptedText({
  text,
  className = '',
  revealDelayMs = 50,
  charset = DEFAULT_CHARSET,
  flipDelayMs = 50,
  encryptedClassName = 'enc--scrambled',
  revealedClassName = 'enc--revealed',
  start = true,
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const chars = [...text]
  // What is on screen: how many real characters are revealed + the current gibberish.
  const [view, setView] = useState(() => ({ count: 0, scr: gibberish(text, charset) }))

  useEffect(() => {
    if (!isInView || !start || reduce) return
    const scr = gibberish(text, charset)
    const t0 = performance.now()
    let lastFlip = t0
    let raf
    let cancelled = false

    const update = (now) => {
      if (cancelled) return
      const count = Math.min(chars.length, Math.floor((now - t0) / Math.max(1, revealDelayMs)))
      if (count < chars.length && now - lastFlip >= Math.max(0, flipDelayMs)) {
        for (let i = count; i < chars.length; i++) scr[i] = chars[i] === ' ' ? ' ' : randomChar(charset)
        lastFlip = now
      }
      setView({ count, scr: scr.slice() })
      if (count < chars.length) raf = requestAnimationFrame(update)
    }
    raf = requestAnimationFrame(update)
    return () => { cancelled = true; cancelAnimationFrame(raf) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, start, text, revealDelayMs, charset, flipDelayMs, reduce])

  const revealCount = reduce ? chars.length : view.count
  if (!text) return null
  return (
    <span ref={ref} className={className} aria-label={text} role="text">
      {chars.map((ch, i) => {
        const shown = i < revealCount
        return (
          <span key={i} aria-hidden className={shown ? revealedClassName : encryptedClassName}>
            {shown ? ch : ch === ' ' ? ' ' : view.scr[i] ?? ch}
          </span>
        )
      })}
    </span>
  )
}
