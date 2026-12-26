import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useSpring, useMotionValue, useInView } from 'framer-motion'
import { activities } from '../data'
import { useLang, ui } from '../i18n'
import { Reveal } from './Reveal'

/*
 * Activities — a ring of photo segments (like a portfolio flyer): the photos sit
 * on the right-hand arc of a large circle, the text lives inside the circle.
 * One screen only: arrows, dots, drag/swipe, keyboard and a gentle autoplay
 * turn the wheel. The activity facing you is in colour, the others in black &
 * white. Photos load only when the section gets close, and only the ones
 * around the current activity.
 */

const AUTOPLAY = 6000 // ms per activity while the section is on screen
const EASE = [0.22, 1, 0.36, 1]

const SPARE = 0 // no empty slots around the activities

const pad = (n) => String(n).padStart(2, '0')

// Ring geometry, in CSS pixels, for the current viewport.
function geometry(w, h) {
  const R2 = h * 1.55 // a very large circle: segments are tall and gently curved
  const thick = Math.min(w * 0.36, h * 0.62)
  const R1 = R2 - thick
  const Rm = (R1 + R2) / 2
  const arc = h * 0.46 // height of one segment along the ring
  const step = arc / Rm // radians between segments
  const gap = 12 / Rm // constant ~12px white gap
  return { w, h, R1, R2, Rm, thick, arc, step, gap, cx: w * 0.94 - R2, cy: h / 2 }
}

// Black & white copy of an image, made once.
function grayscale(img) {
  const k = Math.min(1, 760 / img.naturalWidth)
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  const x = c.getContext('2d')
  x.drawImage(img, 0, 0, c.width, c.height)
  const d = x.getImageData(0, 0, c.width, c.height)
  const p = d.data
  for (let i = 0; i < p.length; i += 4) {
    const v = Math.min(255, (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) * 1.04)
    p[i] = p[i + 1] = p[i + 2] = v
  }
  x.putImageData(d, 0, 0)
  return c
}

// Draws an image like object-fit: cover into a box, with a focal point.
function cover(ctx, img, x, y, bw, bh, fx = 0.3, fy = 0.22) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const s = Math.max(bw / iw, bh / ih)
  const dw = iw * s
  const dh = ih * s
  ctx.drawImage(img, x - (dw - bw) * fx, y - (dh - bh) * fy, dw, dh)
}

function RingCanvas({ pos, n, soonLabel, near, onPointer }) {
  const ref = useRef(null)
  const api = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let g = null
    let raf = 0
    let shade = null // pre-rendered segment + soft shadow, see makeShade()
    // Pictures are created lazily: nothing is downloaded until asked.
    const pics = activities.map((a) => ({ a, img: null, gray: null, focus: a.focus || [0.3, 0.22] }))
    // The black & white copy is a pixel loop on the main thread: run it when the browser is idle,
    // never in the middle of a scroll frame (that was the small freeze when the wheel came into view).
    const idle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 60))
    const makeGray = (pic, img) => idle(() => { pic.gray = grayscale(img); schedule() })
    const load = (i) => {
      const pic = pics[i]
      if (!pic || pic.img) return
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (img.decode) img.decode().catch(() => {}).finally(() => makeGray(pic, img))
        else makeGray(pic, img)
      }
      img.src = pic.a.image
      pic.img = img
    }
    api.current = { load }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      g = geometry(w, h)
      shade = makeShade(dpr)
      draw()
    }

    function sector(th, c = ctx) {
      const { cx, cy, R1, R2, step, gap } = g
      const a0 = th - step / 2 + gap / 2
      const a1 = th + step / 2 - gap / 2
      c.beginPath()
      c.arc(cx, cy, R2, a0, a1)
      c.arc(cx, cy, R1, a1, a0, true)
      c.closePath()
    }

    // A blurred canvas shadow costs ~10 ms per segment on every redraw (45 ms for the five visible
    // ones), which froze the page when the wheel came into view and while it turned. All segments are
    // the same shape rotated around the ring centre, so the segment with its shadow is drawn once here
    // and then simply rotated into place.
    function makeShade(dpr) {
      const { cx, cy, R1, R2, Rm, arc } = g
      const PAD = 70
      const x0 = cx + R1 * 0.9 - PAD
      const half = (arc / 2) * (R2 / Rm) + PAD
      const y0 = cy - half
      const sw = R2 - R1 * 0.9 + PAD * 2
      const sh = half * 2
      const c = document.createElement('canvas')
      c.width = Math.ceil(sw * dpr)
      c.height = Math.ceil(sh * dpr)
      const x = c.getContext('2d')
      x.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr)
      sector(0, x)
      x.shadowColor = 'rgba(22,20,26,.22)'
      x.shadowBlur = 24
      x.shadowOffsetY = 10
      x.fillStyle = '#e4e0da'
      x.fill()
      return { c, dx: x0 - cx, dy: y0 - cy, sw, sh }
    }

    function draw() {
      raf = 0
      if (!g || !shade) return
      const p = pos.get()
      const { w, h, cx, cy, Rm, thick, arc, step } = g
      ctx.clearRect(0, 0, w, h)
      for (let k = -SPARE; k < n + SPARE; k++) {
        const th = (k - p) * step
        const mx = cx + Rm * Math.cos(th)
        const my = cy + Rm * Math.sin(th)
        if (my < -arc || my > h + arc) continue // off screen
        // paper segment with its soft shadow, like printed photos on paper
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(th)
        ctx.drawImage(shade.c, shade.dx, shade.dy, shade.sw, shade.sh)
        ctx.restore()
        ctx.save()
        sector(th)
        ctx.clip()
        const bw = thick * 1.08
        const bh = arc * 1.35
        const pic = pics[k]
        if (pic && pic.gray) {
          cover(ctx, pic.gray, mx - bw / 2, my - bh / 2, bw, bh, ...pic.focus)
          const colour = Math.max(0, 1 - Math.abs(k - p) * 1.4) // in colour when facing you
          if (colour > 0.01) {
            ctx.globalAlpha = colour
            cover(ctx, pic.img, mx - bw / 2, my - bh / 2, bw, bh, ...pic.focus)
            ctx.globalAlpha = 1
          }
        } else {
          // photo still loading: plain paper tone
          ctx.fillStyle = '#dcd7d0'
          ctx.fillRect(mx - bw, my - bh, bw * 2, bh * 2)
        }
        ctx.restore()
      }
    }

    function schedule() { if (!raf) raf = requestAnimationFrame(draw) }
    const unsub = pos.on('change', schedule)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    return () => { unsub(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [pos, n, soonLabel])

  // Load the photos around the current activity (and nothing before the section is close).
  useEffect(() => { near.forEach((i) => api.current?.load(i)) }, [near])

  return <canvas ref={ref} className="acts__ring" aria-hidden {...onPointer} />
}

function Details({ a, index, total, dir = 1 }) {
  const { t } = useLang()
  return (
    <motion.div
      key={index}
      className="act-detail"
      initial={{ opacity: 0, y: 22 * dir }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 * dir }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <div className="act-detail__meta">
        <span className="act-chip">{t(a.kind)}</span>
        <span className="act-count">{pad(index + 1)} / {pad(total)}</span>
      </div>
      <h3 className="act-detail__title">{t(a.title)}</h3>
      {a.part && <div className="act-detail__part">{t(a.part)}</div>}
      <p className="act-detail__where">
        {t(a.date)} · {a.place} · {typeof a.org === 'string' ? a.org : t(a.org)}
      </p>
      {a.text.map((p, i) => <p key={i} className="act-detail__p">{t(p)}</p>)}
    </motion.div>
  )
}

function Heading() {
  const { t } = useLang()
  return (
    <div className="acts__head">
      <Reveal className="eyebrow eyebrow--dark">{t(ui.act.eyebrow)}</Reveal>
      <h2 className="acts__title">
        <Reveal as="span" className="acts__title-line">{t(ui.act.title1)}</Reveal>
        <Reveal as="span" delay={0.08} className="acts__title-line">{t(ui.act.title2)}</Reveal>
      </h2>
      <motion.span
        className="acts__rule"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <Reveal as="p" delay={0.15} className="acts__sub">{t(ui.act.sub)}</Reveal>
    </div>
  )
}

/* ---------- shared: carousel state ---------- */
function useCarousel(n, sectionRef, autoplay = true) {
  const [state, setState] = useState({ i: 0, dir: 1 })
  const [paused, setPaused] = useState(false)
  const onScreen = useInView(sectionRef, { amount: 0.55 })
  const seenNear = useInView(sectionRef, { once: true, margin: '2200px 0px' })
  // Safety net: some in-app browsers (social-media webviews) never report the intersection, which
  // would leave the photos unloaded. Load them anyway a few seconds after the page is ready.
  const [late, setLate] = useState(false)
  useEffect(() => { const id = setTimeout(() => setLate(true), 6000); return () => clearTimeout(id) }, [])
  const close = seenNear || late
  const go = useCallback((to) => {
    setState((s) => {
      const i = Math.max(0, Math.min(n - 1, to))
      return i === s.i ? s : { i, dir: i > s.i ? 1 : -1 }
    })
  }, [n])
  const step = useCallback((d) => {
    setState((s) => {
      // loops around: after the last activity comes the first one again
      const i = d === 'auto' ? (s.i + 1) % n : (s.i + d + n) % n
      return i === s.i ? s : { i, dir: d === 'auto' ? 1 : d }
    })
  }, [n])

  // Gentle autoplay, only while the section is on screen and not being touched.
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const playing = autoplay && n > 1 && onScreen && !paused && !reduce
  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => step('auto'), AUTOPLAY)
    return () => clearTimeout(id)
  }, [playing, state.i, step])

  // Keyboard ← → while the section is on screen.
  useEffect(() => {
    if (!onScreen) return
    const on = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onScreen, step])

  const near = useMemo(
    () => (close ? [state.i - 1, state.i, state.i + 1].filter((k) => k >= 0 && k < n) : []),
    [close, state.i, n],
  )
  return { ...state, go, step, playing, paused, setPaused, near, close }
}

function Controls({ c, n }) {
  const { lang } = useLang()
  return (
    <div className="act-nav">
      <button className="act-nav__btn" onClick={() => c.step(-1)}
        aria-label={lang === 'fr' ? 'Activité précédente' : 'Previous activity'}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="act-dots" role="tablist">
        {Array.from({ length: n }, (_, k) => (
          <button key={k} role="tab" aria-selected={k === c.i} aria-label={`${k + 1} / ${n}`}
            className={`act-dot ${k === c.i ? 'is-on' : ''}`} onClick={() => c.go(k)}>
            {k === c.i && (
              <span
                key={`${c.i}-${c.playing}`}
                className={`act-dot__fill ${c.playing ? 'is-playing' : ''}`}
                style={{ animationDuration: `${AUTOPLAY}ms` }}
              />
            )}
          </button>
        ))}
      </div>
      <button className="act-nav__btn" onClick={() => c.step(1)}
        aria-label={lang === 'fr' ? 'Activité suivante' : 'Next activity'}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  )
}

/* ---------- desktop: the wheel ---------- */
function Wheel() {
  const { t } = useLang()
  const n = activities.length
  const ref = useRef(null)
  const c = useCarousel(n, ref)

  // The wheel arrives turning into place, then follows the current activity.
  const inView = useInView(ref, { once: true, margin: '-20% 0px' })
  const target = useMotionValue(-0.9)
  const pos = useSpring(target, { stiffness: 70, damping: 18, mass: 0.9 })
  const drag = useRef(null)
  useEffect(() => { if (inView) target.set(c.i) }, [inView, c.i, target])

  // Drag the ring up / down to turn it.
  const onPointer = {
    onPointerDown: (e) => { drag.current = { y: e.clientY, from: c.i }; e.currentTarget.setPointerCapture(e.pointerId); c.setPaused(true) }, // hold autoplay while dragging
    onPointerMove: (e) => {
      if (!drag.current) return
      const dy = e.clientY - drag.current.y
      target.set(drag.current.from - dy / (window.innerHeight * 0.46))
    },
    onPointerUp: (e) => {
      if (!drag.current) return
      const dy = e.clientY - drag.current.y
      const to = Math.round(drag.current.from - dy / (window.innerHeight * 0.46))
      drag.current = null
      c.setPaused(false)
      const k = Math.max(0, Math.min(n - 1, to))
      if (k === c.i) target.set(c.i)
      else c.go(k)
    },
  }
  onPointer.onPointerCancel = onPointer.onPointerUp

  return (
    <div className="acts__stage" ref={ref}>
      <RingCanvas pos={pos} n={n} soonLabel={t(ui.act.soon)} near={c.near} onPointer={onPointer} />
      <div className="acts__inner container">
        <Heading />
        {n > 1 && <Controls c={c} n={n} />}
        <div className="acts__body">
          <AnimatePresence mode="wait" custom={c.dir}>
            <Details key={c.i} a={activities[c.i]} index={c.i} total={n} dir={c.dir} />
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* ---------- phones & tablets: one card, swipe to change ---------- */
function Slider() {
  const { t } = useLang()
  const n = activities.length
  const ref = useRef(null)
  const c = useCarousel(n, ref)
  const a = activities[c.i]
  // Swipe hint: shown once the photo is on screen, gone for good after the first swipe or tap.
  const photoRef = useRef(null)
  const seen = useInView(photoRef, { amount: 0.6 })
  const [touched, setTouched] = useState(false)
  if (c.i !== 0 && !touched) setTouched(true)

  // Warm the next photo so the swipe never waits.
  useEffect(() => {
    c.near.forEach((k) => { const img = new Image(); img.src = activities[k].image })
  }, [c.near])

  return (
    <div className="acts__slider container" ref={ref}>
      <Heading />
      <div className="act-card">
        <div className="act-card__photo" ref={photoRef}>
          <AnimatePresence initial={false} custom={c.dir} mode="popLayout">
            <motion.img
              key={c.i}
              src={c.close ? a.image : undefined}
              alt={t(a.alt)}
              draggable={false}
              style={a.focus ? { objectPosition: `${a.focus[0] * 100}% ${a.focus[1] * 100}%` } : undefined}
              custom={c.dir}
              initial={{ x: `${100 * c.dir}%`, opacity: 0.4 }}
              animate={{ x: '0%', opacity: 1 }}
              exit={{ x: `${-100 * c.dir}%`, opacity: 0.4 }}
              transition={{ duration: 0.55, ease: EASE }}
              drag={n > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              // Lock to the first axis the finger moves on: a vertical page scroll must never drag
              // the photo sideways, and a real swipe only stretches it a little.
              dragDirectionLock
              dragElastic={0.12}
              dragMomentum={false}
              onDragStart={() => { c.setPaused(true); setTouched(true) }}
              onDragEnd={(_, info) => {
                c.setPaused(false)
                if (info.offset.x < -50 || info.velocity.x < -400) c.step(1)
                else if (info.offset.x > 50 || info.velocity.x > 400) c.step(-1)
              }}
            />
          </AnimatePresence>
          {n > 1 && seen && !touched && (
            <div className="swipe-hint" aria-hidden>
              <span className="swipe-hint__chev swipe-hint__chev--l" />
              <span className="swipe-hint__finger" />
              <span className="swipe-hint__chev swipe-hint__chev--r" />
              <em>{t({ en: 'Swipe', fr: 'Glissez' })}</em>
            </div>
          )}
        </div>
        {n > 1 && <Controls c={c} n={n} />}
        <div className="acts__body acts__body--stack">
          {/* invisible copies reserve the height of the longest text */}
          {activities.map((x, k) => (
            <div key={`ghost-${k}`} className="act-ghost" aria-hidden><Details a={x} index={k} total={n} /></div>
          ))}
          <AnimatePresence mode="wait">
            <Details key={c.i} a={a} index={c.i} total={n} dir={c.dir} />
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default function Activities() {
  const [wide, setWide] = useState(() => window.innerWidth >= 960 && window.innerHeight >= 560)
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 960 && window.innerHeight >= 560)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return (
    <section className="acts" id="activities">
      {wide ? <Wheel /> : <Slider />}
    </section>
  )
}
