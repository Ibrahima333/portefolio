import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useLang } from '../i18n'
import EncryptedText from './EncryptedText'

// "Hello, I'm" in the four languages Sory speaks, re-scrambled every few seconds.
const GREETINGS = [
  { code: 'fr', text: 'Bonjour, je suis' },
  { code: 'en', text: 'Hello, I’m' },
  { code: 'ko', text: '안녕하세요, 저는' },
  { code: 'bm', text: 'Aw ni ce, n tɔgɔ ye' },
]
const EVERY_MS = 3200

export default function GreetingCycle() {
  const { lang } = useLang()
  const reduce = useReducedMotion()
  const startAt = Math.max(0, GREETINGS.findIndex((g) => g.code === lang))
  const [i, setI] = useState(startAt)

  const [from, setFrom] = useState(startAt)
  if (from !== startAt) { setFrom(startAt); setI(startAt) } // language changed → restart there
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % GREETINGS.length)
    }, EVERY_MS)
    return () => clearInterval(id)
  }, [reduce])

  const g = GREETINGS[i]
  return (
    <span className="greet" lang={g.code}>
      <EncryptedText key={i} text={g.text} revealDelayMs={45} flipDelayMs={45} />
    </span>
  )
}
