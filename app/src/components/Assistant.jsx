import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang, ui } from '../i18n'
import { profile } from '../data'

// AI Portfolio Assistant — chat bubble that talks to the RAG API in /api (FastAPI + embeddings + Claude).
const API = (import.meta.env.VITE_ASSISTANT_URL || 'http://localhost:8000').replace(/\/$/, '')
const EASE = [0.22, 1, 0.36, 1]
// If the answer has not started after this long, the free host is most likely waking up.
const WAKE_AFTER_MS = 2500

// Wakes the sleeping API in the background (once per visit) so it is ready when the visitor asks something.
let warmed = false
function warmUp() {
  if (warmed) return
  warmed = true
  fetch(`${API}/api/health`, { cache: 'no-store' }).catch(() => { warmed = false })
}

// Tiny, safe markdown: **bold** and "- " lists. Builds React elements, never HTML strings.
function Rich({ text }) {
  const bold = (s, k) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith('**') && p.endsWith('**') ? <strong key={`${k}-${i}`}>{p.slice(2, -2)}</strong> : p
    )
  const blocks = []
  let list = null
  text.split('\n').forEach((line, i) => {
    const m = line.match(/^\s*[-*•]\s+(.*)/)
    if (m) {
      if (!list) blocks.push((list = { items: [], key: i }))
      list.items.push(bold(m[1], i))
    } else {
      list = null
      if (line.trim()) blocks.push(<p key={i}>{bold(line, i)}</p>)
    }
  })
  return blocks.map((b) => (b.items ? <ul key={`l${b.key}`}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul> : b))
}

const timeOf = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function BotRow({ name, error, children }) {
  return (
    <div className={`ai-bot ${error ? 'is-error' : ''}`}>
      <span className="ai-bot__name">{name}</span>
      <div className="ai-bot__row">
        <img className="ai-bot__avatar" src="/avatar-sm.webp" alt="" width="34" height="34" />
        <div className="ai-bot__bubble">{children}</div>
      </div>
    </div>
  )
}

async function* readSSE(res) {
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) return
    buf += dec.decode(value, { stream: true })
    let i
    while ((i = buf.indexOf('\n\n')) !== -1) {
      const raw = buf.slice(0, i)
      buf = buf.slice(i + 2)
      const ev = raw.match(/^event: (.*)$/m)?.[1]
      const data = raw.match(/^data: (.*)$/m)?.[1]
      if (ev && data) yield [ev, JSON.parse(data)]
    }
  }
}

export default function Assistant() {
  const { lang, t } = useLang()
  const a = ui.assistant
  const [open, setOpen] = useState(false)
  const [teaser, setTeaser] = useState(false)
  const [msgs, setMsgs] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [openedAt, setOpenedAt] = useState(() => Date.now())
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)
  const msgsRef = useRef(msgs)
  useEffect(() => { msgsRef.current = msgs }, [msgs])

  // Opening the chat hides the hello bubble and, for a fresh conversation, stamps its time.
  const openChat = useCallback(() => {
    setTeaser(false)
    if (msgsRef.current.length === 0) setOpenedAt(Date.now())
    warmUp()
    setOpen(true)
  }, [])

  // Open from elsewhere (terminal command, project book link).
  useEffect(() => {
    window.addEventListener('assistant:open', openChat)
    return () => window.removeEventListener('assistant:open', openChat)
  }, [openChat])

  // Start waking the server a few seconds after landing, while the visitor reads the page.
  useEffect(() => {
    const id = setTimeout(warmUp, 4000)
    return () => clearTimeout(id)
  }, [])

  // A small "hello" bubble, once, a while after landing.
  useEffect(() => {
    if (sessionStorage.getItem('assistant-teased')) return
    const show = setTimeout(() => { setTeaser(true); sessionStorage.setItem('assistant-teased', '1') }, 9000)
    const hide = setTimeout(() => setTeaser(false), 17000)
    return () => { clearTimeout(show); clearTimeout(hide) }
  }, [])

  useEffect(() => {
    if (!open) return
    // On a phone, focusing the field opens the keyboard at once and hides the conversation.
    const touch = window.matchMedia('(pointer: coarse)').matches
    const id = touch ? 0 : setTimeout(() => inputRef.current?.focus(), 350)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(id); window.removeEventListener('keydown', onKey) }
  }, [open])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, open])

  // Phones: the chat is a bottom sheet. It follows the on-screen keyboard (visualViewport) and
  // the page behind it is locked, so a swipe inside the chat never scrolls the site.
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 560px)').matches) return
    const root = document.documentElement
    const vv = window.visualViewport
    const apply = () => {
      if (!vv) return
      root.style.setProperty('--ai-kb', `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`)
      root.style.setProperty('--ai-vvh', `${vv.height}px`)
    }
    apply()
    vv?.addEventListener('resize', apply)
    vv?.addEventListener('scroll', apply)
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      vv?.removeEventListener('resize', apply)
      vv?.removeEventListener('scroll', apply)
      root.style.removeProperty('--ai-kb')
      root.style.removeProperty('--ai-vvh')
      root.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => () => abortRef.current?.abort(), [])

  const patchLast = (fn) => setMsgs((m) => [...m.slice(0, -1), fn(m[m.length - 1])])

  async function ask(question) {
    const q = question.trim()
    if (!q || busy) return
    setInput('')
    const now = Date.now()
    const history = [...msgs, { role: 'user', content: q, at: now }]
    setMsgs([...history, { role: 'assistant', content: '', sources: [], pending: true, at: now }])
    setBusy(true)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    // Nothing back yet after a few seconds: tell the visitor the server is waking up.
    const wakeTimer = setTimeout(() => {
      patchLast((m) => (m.pending && !m.content ? { ...m, waking: true } : m))
    }, WAKE_AFTER_MS)
    try {
      const res = await fetch(`${API}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: history.filter((m) => m.content && !m.error).map(({ role, content }) => ({ role, content })),
        }),
        signal: ctrl.signal,
      })
      if (res.status === 429) throw Object.assign(new Error('rate'), { kind: 'rate' })
      if (!res.ok) throw new Error(String(res.status))
      for await (const [ev, data] of readSSE(res)) {
        if (ev === 'sources') patchLast((m) => ({ ...m, sources: data }))
        else if (ev === 'text') patchLast((m) => ({ ...m, pending: false, content: m.content + data }))
        else if (ev === 'done') patchLast((m) => ({ ...m, pending: false, offline: data.mode === 'offline' }))
        else if (ev === 'error') throw Object.assign(new Error(data), { kind: data === 'rate_limited' ? 'rate' : 'api' })
      }
    } catch (e) {
      if (e.name === 'AbortError') return
      const text = e.kind === 'rate' ? t(a.errRate) : `${t(a.errOffline)} ${profile.email}`
      patchLast((m) => ({ ...m, pending: false, error: true, content: m.content || text }))
    } finally {
      clearTimeout(wakeTimer)
      setBusy(false)
    }
  }

  const suggestions = a.suggestions[lang] || a.suggestions.en

  return (
    <>
      <AnimatePresence>
        {teaser && !open && (
          <motion.button
            className="ai-teaser"
            onClick={openChat}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {t(a.teaser)}
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        className={`ai-fab ${open ? 'is-open' : ''}`}
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? t(a.close) : t(a.open)}
        aria-expanded={open}
        data-cursor-label={open ? undefined : 'Chat'}
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1.2, type: 'spring', stiffness: 260, damping: 18 }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
      >
        <img src="/avatar-sm.webp" alt="" width="96" height="96" />
        <span className="ai-fab__dot" aria-hidden />
        <AnimatePresence>
          {open && (
            <motion.span className="ai-fab__x" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-hidden>
              ✕
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            className="ai-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            aria-hidden
          />
        )}
        {open && (
          <motion.section
            key="panel"
            className="ai-panel"
            role="dialog"
            aria-label={t(a.title)}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <header className="ai-panel__head">
              <strong>{t(a.title)}</strong>
              <button className="ai-panel__close" onClick={() => setOpen(false)} aria-label={t(a.close)}>✕</button>
            </header>

            <div className="ai-panel__list" ref={listRef} data-lenis-prevent>
              <p className="ai-time">{timeOf(openedAt)}</p>
              <BotRow name={profile.firstName}><p>{t(a.hello)}</p></BotRow>
              {msgs.length === 0 && (
                <div className="ai-suggest">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => ask(s)}>{s}</button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) => {
                const prev = msgs[i - 1]
                const showTime = m.role === 'user' && (!prev || m.at - prev.at > 60000)
                const last = i === msgs.length - 1
                return (
                  <div key={i} className="ai-group">
                    {showTime && <p className="ai-time">{timeOf(m.at)}</p>}
                    {m.role === 'user' ? (
                      <div className="ai-me"><p>{m.content}</p></div>
                    ) : (
                      <BotRow name={profile.firstName} error={m.error}>
                        {m.pending ? (
                          <>
                            <span className="ai-typing" aria-label={t(a.thinking)}><i /><i /><i /></span>
                            {m.waking && <p className="ai-wake" role="status">{t(a.waking)}</p>}
                          </>
                        ) : (
                          <Rich text={m.content} />
                        )}
                      </BotRow>
                    )}
                    {last && m.role === 'assistant' && !m.pending && <p className="ai-now">{t(a.justNow)}</p>}
                  </div>
                )
              })}
            </div>

            <form className="ai-panel__form" onSubmit={(e) => { e.preventDefault(); ask(input) }}>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setTimeout(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight }, 320)}
                enterKeyHint="send"
                autoComplete="off"
                placeholder={t(a.placeholder)}
                maxLength={500}
                aria-label={t(a.placeholder)}
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label={t(a.send)}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
