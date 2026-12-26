import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { profile, projects, skills, experience, languages } from '../data'
import { useLang } from '../i18n'
import { scrollToId } from '../hooks/useLenis'
import { Reveal, SplitHeading } from './Reveal'

/*
 * Interactive terminal, adapted from Aceternity UI's "terminal" component
 * (auto-typed intro + bash syntax highlighting) and turned into a small shell:
 * help, whoami, skills, projects, open <n>, cv, lang, clear… with history (↑ ↓)
 * and Tab completion.
 */

const USER = 'ibrahima'
const HOST = 'portfolio'

// Bash-like highlighting (same rules as the Aceternity tokenizer).
function tokenize(text) {
  const out = []
  let first = true
  for (const w of text.split(/(\s+)/)) {
    if (!w) continue
    if (/^\s+$/.test(w)) out.push(['', w])
    else if (w.startsWith('#')) out.push(['comment', w])
    else if (w.startsWith('$')) { out.push(['variable', w]); first = false }
    else if (w.startsWith('-')) { out.push(['flag', w]); first = false }
    else if (/^["'].*["']$/.test(w)) { out.push(['string', w]); first = false }
    else if (/^\d+$/.test(w)) { out.push(['number', w]); first = false }
    else if (/^[|>&<]+$/.test(w)) { out.push(['operator', w]); first = true }
    else if (w.includes('/') || w.startsWith('.') || w.startsWith('~')) { out.push(['path', w]); first = false }
    else if (first) { out.push(['command', w]); first = false }
    else out.push(['', w])
  }
  return out
}

function Highlight({ text }) {
  return tokenize(text).map(([type, v], i) => (
    <span key={i} className={type ? `tk tk--${type}` : undefined}>{v}</span>
  ))
}

const Prompt = () => (
  <span className="term__prompt">
    <span className="term__user">{USER}@{HOST}</span>
    <span className="term__colon">:</span>
    <span className="term__path">~</span>
    <span className="term__dollar">$</span>{' '}
  </span>
)

const COMMANDS = ['help', 'whoami', 'about', 'skills', 'projects', 'open', 'education', 'languages', 'contact', 'cv', 'ask', 'lang', 'goto', 'clear', 'date', 'echo', 'sudo']

const INTRO = ['whoami', 'skills']

export default function Terminal() {
  const { t, lang, setLang } = useLang()
  const [lines, setLines] = useState([]) // { kind: 'cmd' | 'out' | 'ok' | 'err' | 'dim' | 'accent', text }
  const [typing, setTyping] = useState(null) // text being auto-typed
  const [ready, setReady] = useState(false) // input enabled once the intro is done
  const [value, setValue] = useState('')
  const history = useRef([])
  const histPos = useRef(-1)
  const wrapRef = useRef(null)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const inView = useInView(wrapRef, { once: true, margin: '-20% 0px' })
  const langRef = useRef(lang)
  useLayoutEffect(() => { langRef.current = lang }, [lang])

  const L = (en, fr) => (langRef.current === 'fr' ? fr : en)

  // Output of each command, as lines.
  const run = useCallback((raw) => {
    const input = raw.trim()
    const [cmd = '', ...args] = input.split(/\s+/)
    const c = cmd.toLowerCase()
    const out = (text, kind = 'out') => ({ kind, text })

    switch (c) {
      case '':
        return []
      case 'help':
        return [
          out(L('Available commands:', 'Commandes disponibles :'), 'accent'),
          ...[
            ['whoami', L('who I am', 'qui je suis')],
            ['about', L('a short presentation', 'une courte présentation')],
            ['skills', L('my technical skills', 'mes compétences techniques')],
            ['projects', L('list my projects', 'la liste de mes projets')],
            ['open <n>', L('read the case study of project n', 'lire l’étude de cas du projet n')],
            ['education', L('degrees and certifications', 'diplômes et certifications')],
            ['languages', L('languages I speak', 'les langues que je parle')],
            ['contact', L('how to reach me', 'comment me contacter')],
            ['cv', L('download my CV (PDF)', 'télécharger mon CV (PDF)')],
            ['ask', L('chat with my AI assistant', 'discuter avec mon assistant IA')],
            ['lang fr|en', L('switch the site language', 'changer la langue du site')],
            ['goto <section>', 'about · work · activities · experience · contact'],
            ['clear', L('clear the terminal', 'effacer le terminal')],
          ].map(([k, d]) => out(`  ${k.padEnd(16)} ${d}`)),
          out(L('Tip: ↑ ↓ for history, Tab to complete.', 'Astuce : ↑ ↓ pour l’historique, Tab pour compléter.'), 'dim'),
        ]
      case 'whoami':
        return [out(`${profile.firstName} ${profile.lastName}`), out('Data Engineering | AI | Data Science', 'dim')]
      case 'about':
        return [out(t(profile.about[0])), out(t(profile.about[1]), 'dim')]
      case 'skills':
        return [out(skills.slice(0, 8).join(' · ')), out(skills.slice(8).join(' · '), 'dim')]
      case 'projects':
        return [
          ...projects.map((p, i) => out(`${p.featured ? '★' : ' '} ${String(i + 1).padStart(2, '0')}  ${t(p.title).padEnd(30)} [${t(p.status)}]`, p.featured ? 'ok' : 'out')),
          out(L('Type "open 1" to read a case study.', 'Tapez « open 1 » pour lire une étude de cas.'), 'dim'),
        ]
      case 'open': {
        const n = parseInt(args[0], 10)
        if (!n || n < 1 || n > projects.length) {
          return [out(L(`usage: open <1-${projects.length}>`, `usage : open <1-${projects.length}>`), 'err')]
        }
        window.dispatchEvent(new CustomEvent('portfolio:open-case', { detail: n - 1 }))
        return [out(`✔ ${L('Opening', 'Ouverture de')} « ${t(projects[n - 1].title)} »…`, 'ok')]
      }
      case 'education':
        return experience.map((e) => out(`  ${t(e.period).padEnd(16)} ${t(e.role)}`))
      case 'languages':
        return languages.map((l) => out(`  ${t(l.name).padEnd(10)} ${t(l.level)}`))
      case 'contact':
        return [
          out(`email     ${profile.email}`),
          out(`${L('location', 'lieu')}      ${t(profile.location)}`),
          ...profile.socials.filter((s) => s.href).map((s) => out(`${s.label.toLowerCase().padEnd(9)} ${s.href}`)),
        ]
      case 'cv': {
        const a = document.createElement('a')
        const file = L(profile.cv.en, profile.cv.fr)
        a.href = file
        a.download = ''
        a.click()
        return [out(`✔ ${L('Downloading', 'Téléchargement de')} ${file.slice(1)}`, 'ok')]
      }
      case 'ask': {
        window.dispatchEvent(new Event('assistant:open'))
        return [out(`✔ ${L('Opening the AI assistant…', 'Ouverture de l’assistant IA…')}`, 'ok')]
      }
      case 'lang': {
        const l = (args[0] || '').toLowerCase()
        if (l !== 'fr' && l !== 'en') return [out('usage: lang fr | en', 'err')]
        setLang(l)
        return [out(l === 'fr' ? '✔ Langue : français' : '✔ Language: English', 'ok')]
      }
      case 'goto': {
        const id = (args[0] || '').toLowerCase()
        const ok = ['home', 'about', 'stack', 'work', 'activities', 'experience', 'contact']
        if (!ok.includes(id)) return [out(`usage: goto ${ok.join(' | ')}`, 'err')]
        setTimeout(() => scrollToId(id), 250)
        return [out(`→ #${id}`, 'ok')]
      }
      case 'date':
        return [out(new Date().toLocaleString(langRef.current === 'fr' ? 'fr-FR' : 'en-GB'))]
      case 'echo':
        return [out(args.join(' '))]
      case 'sudo':
        return [out(L('Nice try 😄 — but you’re already hired?', 'Bien essayé 😄 — mais vous m’avez déjà recruté ?'), 'err')]
      case 'clear':
        return null
      default:
        return [out(L(`command not found: ${cmd}. Type "help".`, `commande introuvable : ${cmd}. Tapez « help ».`), 'err')]
    }
  }, [t, setLang])

  const exec = useCallback((raw) => {
    const res = run(raw)
    if (res === null) { setLines([]); return }
    setLines((prev) => [...prev, { kind: 'cmd', text: raw }, ...res])
  }, [run])

  // Auto-typed intro, like the Aceternity demo, once the terminal is on screen.
  useEffect(() => {
    if (!inView) return
    let cancelled = false
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      setLines([
        { kind: 'ok', text: L(`Welcome to ${profile.firstName}'s Portfolio v1.0`, `Bienvenue sur le portfolio de ${profile.firstName} v1.0`) },
        { kind: 'out', text: L("Type 'help' to explore my portfolio.", "Tapez 'help' pour explorer mon portfolio.") },
      ])
      await wait(600)
      for (const cmd of INTRO) {
        for (let i = 1; i <= cmd.length; i++) {
          if (cancelled) return
          setTyping(cmd.slice(0, i))
          await wait(70 + Math.random() * 50)
        }
        await wait(250)
        if (cancelled) return
        setTyping(null)
        exec(cmd)
        await wait(500)
      }
      if (!cancelled) setReady(true)
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView])

  // Keep the newest line in view.
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines, typing])

  // The smooth-scroll library (Lenis) ignores the wheel over anything marked data-lenis-prevent. The
  // terminal body is a big area (most of the screen width), so with the mouse resting on it the page
  // scrolled roughly, or not at all, as soon as you reached this section. Only mark it while it really
  // has something to scroll inside (long command output); otherwise the page keeps scrolling smoothly.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const sync = () => el.toggleAttribute('data-lenis-prevent', el.scrollHeight > el.clientHeight + 1)
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [lines, typing])

  const submit = (cmd) => {
    if (!ready) return
    if (cmd.trim()) {
      history.current.push(cmd)
      histPos.current = history.current.length
    }
    exec(cmd)
    setValue('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(value) }
    else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.current.length) return
      histPos.current = Math.max(0, histPos.current - 1)
      setValue(history.current[histPos.current] ?? '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      histPos.current = Math.min(history.current.length, histPos.current + 1)
      setValue(history.current[histPos.current] ?? '')
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const m = COMMANDS.filter((c) => c.startsWith(value.trim().toLowerCase()))
      if (m.length === 1) setValue(m[0] + (['open', 'lang', 'goto', 'echo'].includes(m[0]) ? ' ' : ''))
      else if (m.length > 1 && value.trim()) setLines((p) => [...p, { kind: 'cmd', text: value }, { kind: 'dim', text: m.join('   ') }])
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]) }
  }

  // The intro types one letter at a time, re-rendering this component each time: keep the (animated)
  // title out of that, it only changes with the language.
  const heading = useMemo(() => (
    <>
      <Reveal className="eyebrow">{t({ en: '(—) Terminal', fr: '(—) Terminal' })}</Reveal>
      <SplitHeading className="h2" text={t({ en: 'Prefer the command line?', fr: 'Plutôt ligne de commande ?' })} />
    </>
  ), [t])

  const chips = ['help', 'projects', 'open 1', 'skills', 'education', 'contact', 'cv', lang === 'fr' ? 'lang en' : 'lang fr']

  return (
    <section className="section term-section" id="terminal">
      <div className="container">
        {heading}

        <motion.div
          ref={wrapRef}
          className="term"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
        >
          <div className="term__bar">
            <span className="term__lights" aria-hidden><i /><i /><i /></span>
            <span className="term__title">{USER}@{HOST} ~ zsh</span>
            <span className="term__lights term__lights--ghost" aria-hidden />
          </div>

          <div className="term__body" ref={bodyRef} aria-live="polite">
            {lines.map((l, i) => (
              <div key={i} className={`term__line term__line--${l.kind}`}>
                {l.kind === 'cmd' ? <><Prompt /><Highlight text={l.text} /></> : l.text}
              </div>
            ))}
            {typing !== null && (
              <div className="term__line term__line--cmd">
                <Prompt /><Highlight text={typing} /><span className="term__caret" />
              </div>
            )}
          </div>

          <form
            className={`term__input ${ready ? '' : 'is-busy'}`}
            onSubmit={(e) => { e.preventDefault(); submit(value) }}
          >
            <span className="term__dollar">$</span>
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={ready ? t({ en: 'Type a command… (try "help")', fr: 'Tapez une commande… (essayez « help »)' }) : '…'}
              aria-label={t({ en: 'Terminal command', fr: 'Commande du terminal' })}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              disabled={!ready}
            />
            <button type="submit" className="term__run" aria-label={t({ en: 'Run command', fr: 'Exécuter la commande' })} disabled={!ready}>
              <svg viewBox="0 0 24 24" aria-hidden><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M8 10l3 2-3 2M13 15h3" /></svg>
            </button>
          </form>
        </motion.div>

        <div className="term__chips">
          {chips.map((c) => (
            <button key={c} onClick={() => submit(c)} disabled={!ready} data-cursor="hover">{c}</button>
          ))}
        </div>
      </div>
    </section>
  )
}
