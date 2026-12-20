import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import MacbookScroll from './MacbookScroll'
import { skillGroups } from '../data'
import { skillIcons } from '../skillIcons'
import { useLang, ui } from '../i18n'
import { Reveal, SplitHeading } from './Reveal'

/*
 * Skills — every technology with its real logo, grouped by domain.
 * Pure inline SVG (no image requests); logos keep their brand colour, very dark
 * ones switch to ivory so they stay readable on the dark background.
 */

const EASE = [0.22, 1, 0.36, 1]

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

// Very dark logos → ivory; dim ones are lifted toward white, keeping their hue.
function readable(hex) {
  const L = luminance(hex)
  if (L < 0.05) return '#f3ede6'
  if (L >= 0.22) return hex
  const k = L < 0.12 ? 0.5 : 0.35
  const n = parseInt(hex.slice(1), 16)
  const mix = (v) => Math.round(v + (255 - v) * k)
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`
}

function Logo({ icon }) {
  const i = skillIcons[icon]
  if (!i) return null
  if (i.badge) {
    return <span className="tech__badge" aria-hidden>{i.badge}</span>
  }
  return (
    <svg className="tech__svg" viewBox="0 0 24 24" aria-hidden focusable="false">
      <path d={i.path} />
    </svg>
  )
}

function Tile({ item, i }) {
  const icon = skillIcons[item.icon]
  const brand = icon?.hex || '#c9a27a'
  const tone = readable(brand) // keep dark logos visible on the dark background
  return (
    <motion.li
      className="tech"
      style={{ '--brand': brand, '--tone': tone }}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.5, delay: 0.04 * i, ease: EASE }}
    >
      <span className="tech__icon"><Logo icon={item.icon} /></span>
      <span className="tech__name">{item.name}</span>
    </motion.li>
  )
}

// Compact version of the stack, drawn on the MacBook screen (desktop only).
function StackScreen({ total, t }) {
  return (
    <div className="mscreen">
      <div className="mscreen__bar">
        <i /><i /><i />
        <span>sory@portfolio: ~/stack</span>
      </div>
      <div className="mscreen__head">
        <span className="mscreen__prompt">$ ls ./skills</span>
        <span className="mscreen__count"><b>{total}</b> {t(ui.stack.count)}</span>
      </div>
      <div className="mscreen__grid">
        {skillGroups.map((g, gi) => (
          <div className="mscreen__group" key={gi}>
            <div className="mscreen__group-head">
              <span>{t(g.title)}</span>
              <em>{String(g.items.length).padStart(2, '0')}</em>
            </div>
            <ul>
              {g.items.map((item) => {
                const brand = skillIcons[item.icon]?.hex || '#c9a27a'
                return (
                  <li key={item.name} style={{ '--tone': readable(brand), '--brand': brand }}>
                    <span className="mscreen__ico"><Logo icon={item.icon} /></span>
                    {item.name}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function useDesktop() {
  const q = '(min-width: 900px)'
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setOk(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return ok
}

export default function TechStack() {
  const { t } = useLang()
  const desktop = useDesktop()
  const total = new Set(skillGroups.flatMap((g) => g.items.map((x) => x.name))).size
  if (desktop) {
    return (
      <section className="stack stack--mac" id="stack">
        <MacbookScroll
          title={
            <div className="stack__mac-title">
              <Reveal className="eyebrow">{t(ui.stack.eyebrow)}</Reveal>
              <SplitHeading className="h2" text={t(ui.stack.heading)} />
              <p className="stack__count"><b>{total}</b> {t(ui.stack.count)}</p>
            </div>
          }
          logo={<span className="mbs__logo">S<i>.</i></span>}
          showGradient={false}
          fit
        >
          <StackScreen total={total} t={t} />
        </MacbookScroll>
      </section>
    )
  }
  return (
    <section className="section stack" id="stack">
      <div className="container">
        <div className="stack__head">
          <div>
            <Reveal className="eyebrow">{t(ui.stack.eyebrow)}</Reveal>
            <SplitHeading className="h2" text={t(ui.stack.heading)} />
          </div>
          <Reveal as="p" delay={0.1} className="stack__count"><b>{total}</b> {t(ui.stack.count)}</Reveal>
        </div>
        <div className="stack__grid">
          {skillGroups.map((g, gi) => (
            <motion.div
              key={gi}
              className="stack__group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.7, delay: (gi % 3) * 0.08, ease: EASE }}
            >
              <div className="stack__group-head">
                <h3>{t(g.title)}</h3>
                <span>{String(g.items.length).padStart(2, '0')}</span>
              </div>
              <ul className="stack__list">
                {g.items.map((item, i) => <Tile key={item.name} item={item} i={i} />)}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
