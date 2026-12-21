import { useRef } from 'react'
import {
  motion, useScroll, useTransform, useSpring, useMotionValue, useVelocity,
  useAnimationFrame,
  useInView,
} from 'framer-motion'
import { Reveal, SplitHeading, ScrollText, Counter } from './Reveal'
import ShatterReveal from './ShatterReveal'
import Certificates from './Certificates'
import SocialIcon from './SocialIcon'
import { profile, stats, skills, experience, languages } from '../data'
import { useLang, ui } from '../i18n'

/* ---------------- About ---------------- */
export function About() {
  const { t } = useLang()
  return (
    <section className="section about" id="about">
      <div className="container">
        <Reveal className="eyebrow">{t(ui.about.eyebrow)}</Reveal>
        <ScrollText key={t(profile.intro)} className="about__lead" text={t(profile.intro)} />
        <div className="about__grid">
          <div className="about__photo-wrap">
            <ShatterReveal className="shatter--cutout" src="/sticker.webp" alt={`${profile.firstName} ${profile.lastName}`} />
          </div>
          <div className="about__text">
            {profile.about.map((p, i) => (
              <Reveal key={i} delay={i * 0.1} as="p">{t(p)}</Reveal>
            ))}
            <div className="stats">
              {stats.map((s, i) => (
                <Reveal key={i} delay={i * 0.08} className="stat">
                  <strong>{s.text ?? <Counter value={s.value} suffix={s.suffix} decimals={s.decimals} />}</strong>
                  <span>{t(s.label)}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Skills marquee (reacts to scroll velocity) ---------------- */
function wrap(min, max, v) {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

function MarqueeRow({ items, baseVelocity }) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smoothVel = useSpring(velocity, { damping: 50, stiffness: 400 })
  const factor = useTransform(smoothVel, [-1000, 0, 1000], [-4, 0, 4], { clamp: false })
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const dir = useRef(1)
  const rowRef = useRef(null)
  const onScreen = useInView(rowRef)

  useAnimationFrame((_, delta) => {
    if (!onScreen) return // no work while the row is off screen
    let move = dir.current * baseVelocity * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * f
    baseX.set(baseX.get() + move)
  })

  const content = [...items, ...items]
  return (
    <div className="marquee" ref={rowRef}>
      <motion.div className="marquee__track" style={{ x }}>
        {content.map((s, i) => (
          <span key={i} className="marquee__item">
            {s}<i>✦</i>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

export function Skills() {
  const half = Math.ceil(skills.length / 2)
  return (
    <section className="skills" aria-label="Skills">
      <MarqueeRow items={skills} baseVelocity={-2} />
      <MarqueeRow items={[...skills.slice(half), ...skills.slice(0, half)]} baseVelocity={2} />
    </section>
  )
}

/* ---------------- Experience timeline ---------------- */
export function Experience() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <section className="section experience" id="experience">
      <div className="container">
        <Reveal className="eyebrow">{t(ui.edu.eyebrow)}</Reveal>
        <SplitHeading className="h2" text={t(ui.edu.heading)} />
        <div className="edu-grid">
        <div className="timeline" ref={ref}>
          <div className="timeline__rail"><motion.i style={{ scaleY: line }} /></div>
          {experience.map((e, i) => (
            <Reveal key={i} className="timeline__item" delay={0.05}>
              <span className="timeline__dot" />
              <span className="timeline__period">{t(e.period)}</span>
              <div>
                <h3>{t(e.role)}</h3>
                <span className="timeline__company">{t(e.company)}</span>
                <p>{t(e.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Certificates />
        </div>
        <Reveal className="langs">
          <span className="langs__title">{t(ui.edu.languages)}</span>
          <ul>
            {languages.map((l, i) => (
              <li key={i}><strong>{t(l.name)}</strong><span>{t(l.level)}</span></li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------- Contact + footer ---------------- */
function Magnetic({ children }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 15 })
  const sy = useSpring(y, { stiffness: 200, damping: 15 })
  return (
    <motion.div
      style={{ x: sx, y: sy, display: 'inline-block' }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.35)
        y.set((e.clientY - r.top - r.height / 2) * 0.35)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}

export function Contact() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.85, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [80, 0])

  return (
    <section className="contact" id="contact" ref={ref}>
      <motion.div className="contact__panel" style={{ scale, borderRadius: radius }}>
        <div className="container contact__inner">
          <Reveal className="eyebrow">{t(ui.contact.eyebrow)}</Reveal>
          <SplitHeading className="contact__title" text={t(ui.contact.title)} />
          <Reveal delay={0.2}>
            <Magnetic>
              <a className="contact__btn" href={`mailto:${profile.email}`}>
                {t(ui.contact.cta)}
              </a>
            </Magnetic>
          </Reveal>
          <Reveal delay={0.3} className="contact__links">
            <a className="contact__email" href={`mailto:${profile.email}`}>{profile.email}</a>
            <a className="contact__cv" href={t(profile.cv)} download>{t(ui.contact.cv)} <b>↓</b></a>
            {profile.socials.filter((x) => x.href).map((x) => (
              <a key={x.label} className="contact__cv contact__social" href={x.href} target="_blank" rel="noreferrer"><SocialIcon name={x.label} size={20} />{x.label} <b>↗</b></a>
            ))}
          </Reveal>
        </div>
      </motion.div>
    </section>
  )
}
