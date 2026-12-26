import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion'
import { FRAME_COUNT, IS_PHONE_FRAMES } from '../hooks/useFrames'
import { heroChapters, profile } from '../data'
import ParticleText from './ParticleText/ParticleText'
import GreetingCycle from './GreetingCycle'
import { useLang, ui } from '../i18n'

const BG = '#08070c'
// Where the scroll-driven motion starts and ends (share of the hero's scroll distance).
// Phones: motion from the first pixels to the end of the fade, with no still stretch at either end,
// so every swipe visibly moves the picture. The picture, zoom and fade all finish together.
const LEAD = IS_PHONE_FRAMES ? 0.015 : 0 // tiny delay: lets the address bar slide away before the picture moves
const END = IS_PHONE_FRAMES ? 0.97 : 0.92 // frames play up to here
// Phones: the portrait crop fills the whole tall screen, so the face felt too close. Start a little wider.
const BASE_ZOOM = IS_PHONE_FRAMES ? 0.9 : 1
const ZOOM = IS_PHONE_FRAMES ? [0.7, 0.97] : [0.72, 1]
const FADE = IS_PHONE_FRAMES ? [0.78, 0.97] : [0.8, 0.975]
// On touch screens the name ignores fingers (a swipe that starts on it must scroll the page); only a quick tap on it makes it burst.
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches

// Draws an image (or decoded bitmap) onto the canvas with "object-fit: cover" behaviour.
function drawCover(ctx, img, w, h, zoom = 1) {
  const iw = img?.naturalWidth ?? img?.width
  const ih = img?.naturalHeight ?? img?.height
  if (!iw || !ih) return
  const ir = iw / ih
  const cr = w / h
  let dw, dh
  if (cr > ir) { dw = w; dh = w / ir } else { dh = h; dw = h * ir }
  dw *= zoom; dh *= zoom
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)
  // Zoomed out (phones): sit the picture on the bottom edge so the jacket is never cut by a dark band;
  // the spare space goes to the top, where the backdrop is already dark and sits behind the nav bar.
  ctx.drawImage(img, (w - dw) / 2, dh < h ? h - dh : (h - dh) / 2, dw, dh)
}

function Chapter({ progress, index, total, chapter, revealed }) {
  // Each chapter owns an equal slice of the scroll; it fades/slides in and out.
  const slice = 1 / total
  const start = index * slice
  const end = start + slice
  const fadeIn = start + slice * 0.18
  const fadeOut = end - slice * 0.18
  const isFirst = index === 0
  const isLast = index === total - 1

  // The last chapter also leaves the stage (a little before the hero ends) so the exit is a clean fade
  // into the page background instead of text on a half-dark picture.
  const marks = isLast ? IS_PHONE_FRAMES ? [start, fadeIn, 0.9, 0.96] : [start, fadeIn, 0.93, 0.985] : [start, fadeIn, fadeOut, end]
  const opacity = useTransform(progress, marks, [isFirst ? 1 : 0, 1, 1, 0])
  const y = useTransform(progress, marks, [isFirst ? 0 : 60, 0, 0, -40])

  const side = index % 2 === 0 ? 'left' : 'right'
  const { t } = useLang()

  return (
    <motion.div className={`chapter chapter--${side}${index !== 0 ? " chapter--wide" : ""}`} style={{ opacity, y }}>
      <span className="chapter__kicker">{index === 0 ? <GreetingCycle /> : t(chapter.kicker)}</span>
      <h1 className="chapter__title">
        {index === 0 ? (
          revealed ? (
            <ParticleText
              className="hero-name"
              text={t(chapter.title)}
              particleSize={2.8}
              density={3}
              color="#f3ede6"
              highlightColor="#c9a27a"
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={180}
              gatherDuration={1600}
              stagger={420}
              clickBurst
              burstStrength={1}
              pointerRepel={40}
              repelRadius={120}
              idleDrift={TOUCH ? 0.5 : 0}
              tapBurst={TOUCH}
              trigger="hover"
              fontSize="inherit"
              fontWeight={400}
              fontFamily="inherit"
              align="left"
              inset={24}
              glow
            />
          ) : <span className="hero-name hero-name--wait" aria-label={t(chapter.title)} />
        ) : t(chapter.title)}
      </h1>
      {index !== 0 && <span className="chapter__sub">{t(chapter.sub)}</span>}
      {index === 0 && <span className={`chapter__role${revealed ? ' is-in' : ''}`}>{t(profile.role)}</span>}
    </motion.div>
  )
}

// Tiny pixel flags (crisp 3-band layout, Senegal's star drawn as pixels).
function FlagMali({ title }) {
  return (
    <svg className="flag" viewBox="0 0 12 8" shapeRendering="crispEdges" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width="4" height="8" fill="#14b53a" />
      <rect x="4" width="4" height="8" fill="#fcd116" />
      <rect x="8" width="4" height="8" fill="#ce1126" />
    </svg>
  )
}
function FlagSenegal({ title }) {
  return (
    <svg className="flag" viewBox="0 0 12 8" shapeRendering="crispEdges" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width="4" height="8" fill="#00853f" />
      <rect x="4" width="4" height="8" fill="#fdef42" />
      <rect x="8" width="4" height="8" fill="#e31b23" />
      <path d="M5.5 3.5h1v-1h1v1h1v1h-1v1h-1v-1h-1z" fill="#00853f" transform="translate(-1 0)" />
    </svg>
  )
}

export default function ScrollHero({ images, ready, revealed = true }) {
  const { t } = useLang()
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const targetFrame = useRef(0)
  const currentFrame = useRef(0)
  const zoomRef = useRef(1)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  const kickRef = useRef(() => {})

  // Frames play from LEAD to END (see top of file), then it holds on the last frame.
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    targetFrame.current = Math.min(1, Math.max(0, v - LEAD) / (END - LEAD)) * (FRAME_COUNT - 1)
    const zt = Math.min(1, Math.max(0, (v - ZOOM[0]) / (ZOOM[1] - ZOOM[0])))
    zoomRef.current = BASE_ZOOM + 0.1 * zt * zt * (3 - 2 * zt) // eased: no kink where the zoom starts
    kickRef.current()
  })

  // Canvas render loop. Performance notes:
  //  - frames near the playhead are decoded ahead of time off the main thread
  //    (createImageBitmap), so drawing never waits on a WebP decode;
  //  - only a small window of decoded frames is kept in memory;
  //  - the loop sleeps when the playhead has settled or the hero is off screen.
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { alpha: false })
    // Phones play 96 frames instead of 192, so each frame covers twice the scroll distance:
    // a smaller window is enough and it keeps less decoded video in memory.
    // Decode further ahead than before: scrolling down lands on frames nobody has decoded yet, which showed
    // up as the picture "holding" and then catching up. Phone frames are small (640×1080), so it stays light.
    const AHEAD = IS_PHONE_FRAMES ? 16 : 18
    const KEEP = IS_PHONE_FRAMES ? 24 : 26
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const bitmaps = new Map() // idx -> ImageBitmap
    const pending = new Set()
    let raf = 0
    let lastDrawn = -1
    let lastZoom = -1
    let size = { w: 0, h: 0 }
    let visible = true
    let disposed = false
    const generation = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = window.innerWidth
      let h = window.innerHeight
      if (coarse) {
        // Phones: the address bar slides in and out while scrolling, which changes the viewport
        // height by ~60px and fires `resize`. Re-allocating the canvas blanks the picture for a
        // frame, so size it once for the tallest viewport (the CSS, object-fit: cover, trims the
        // difference) and ignore height changes that fit inside it.
        if (w === size.w && h <= size.h) return
        if (w !== size.w) h = Math.min(Math.round(h * 1.12), Math.max(h, window.screen?.height || h))
        else h = Math.max(h, size.h)
      }
      size = { w, h }
      canvas.width = Math.round(size.w * dpr)
      canvas.height = Math.round(size.h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingQuality = 'medium'
      lastDrawn = -1
      kick()
    }

    // Decoding a Blob with createImageBitmap happens off the main thread.
    // At most MAX_JOBS decodes run at once, nearest frames first.
    const MAX_JOBS = Math.max(3, Math.min(5, (navigator.hardwareConcurrency || 4) - 2))
    let center = 0
    const pump = () => {
      if (disposed) return
      // Decode in the direction of travel first; only a few frames behind the playhead.
      const dir = targetFrame.current >= currentFrame.current ? 1 : -1
      const BEHIND = Math.ceil(AHEAD / 3)
      for (let k = 0; k <= AHEAD && pending.size < MAX_JOBS; k++) {
        for (const i of k <= BEHIND ? [center + k * dir, center - k * dir] : [center + k * dir]) {
          if (pending.size >= MAX_JOBS) break
          if (i < 0 || i >= FRAME_COUNT || bitmaps.get(i)?.gen === generation || pending.has(i) || !images[i]) continue
          pending.add(i)
          const gen = generation
          createImageBitmap(images[i])
            .then((bmp) => {
              pending.delete(i)
              if (disposed || Math.abs(i - center) > KEEP) return bmp.close()
              bmp.gen = gen
              bitmaps.get(i)?.close()
              bitmaps.set(i, bmp)
              if (Math.abs(i - Math.round(currentFrame.current)) <= AHEAD) kick()
              pump()
            })
            .catch(() => { pending.delete(i); pump() })
        }
      }
    }

    const manage = (c) => {
      if (c !== center) {
        center = c
        for (const [i, bmp] of bitmaps) {
          if (Math.abs(i - c) > KEEP) { bmp.close(); bitmaps.delete(i) }
        }
      }
      pump()
    }

    // Nearest frame that is ready to draw, so scrolling never stalls.
    const pick = (idx) => {
      if (bitmaps.has(idx)) return [idx, bitmaps.get(idx)]
      for (let k = 1; k <= KEEP; k++) {
        if (bitmaps.has(idx - k)) return [idx - k, bitmaps.get(idx - k)]
        if (bitmaps.has(idx + k)) return [idx + k, bitmaps.get(idx + k)]
      }
      return [-1, null]
    }

    const tick = () => {
      raf = 0
      const diff = targetFrame.current - currentFrame.current
      // Phones scroll natively with their own momentum, so the picture should follow the finger closely
      // (a soft 0.18 felt like a delay). The further behind it is, the faster it catches up.
      const follow = coarse ? Math.min(0.85, 0.5 + Math.abs(diff) * 0.04) : 0.18
      // Never travel further in one tick than the decoded window can cover. After an abrupt scroll the
      // playhead used to leap past the frames that were ready: the picture froze for a few ticks, then
      // snapped. Capped, it keeps moving through frames that are decoded (or the nearest ones).
      const maxStep = AHEAD / 2
      currentFrame.current += Math.max(-maxStep, Math.min(maxStep, diff * follow))
      const idx = Math.round(currentFrame.current)
      const zoom = zoomRef.current
      manage(idx)
      const [shown, src] = pick(idx)
      if (src && (shown !== lastDrawn || Math.abs(zoom - lastZoom) > 0.0005)) {
        drawCover(ctx, src, size.w, size.h, zoom)
        lastDrawn = shown
        lastZoom = zoom
      }
      const settled = Math.abs(diff) < 0.05 && shown === idx && Math.abs(zoom - lastZoom) <= 0.0005
      if (!settled && visible) raf = requestAnimationFrame(tick)
    }

    function kick() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(tick)
    }
    kickRef.current = kick

    // The loop sleeps while the hero is off screen, so the playhead goes stale. When the visitor jumps back
    // (End/Home keys, a fast flick, a nav link) it would visibly rewind through every frame in between:
    // snap it to where the scroll is, a screen before the hero comes into view so frames can decode.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) { currentFrame.current = targetFrame.current; lastDrawn = -1; kick() }
    }, { rootMargin: '80% 0px 80% 0px' })
    io.observe(sectionRef.current)

    resize()
    window.addEventListener('resize', resize)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      kickRef.current = () => {}
      for (const bmp of bitmaps.values()) bmp.close()
      bitmaps.clear()
    }
  }, [images, ready])

  const barScale = useTransform(smooth, [0, 1], [0, 1])
  const hintOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0])
  // Mali + Senegal flags slide in quietly once the visitor starts scrolling.
  const flagsOpacity = useTransform(scrollYProgress, [0.01, 0.07], [0, 0.85])
  const flagsX = useTransform(scrollYProgress, [0.01, 0.07], [-10, 0])
  // Picture dissolves completely into the page background (same colour as the next section).
  const overlayOpacity = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - FADE[0]) / (FADE[1] - FADE[0])))
    return t * t * (3 - 2 * t) // smoothstep
  })
  const barOpacity = useTransform(scrollYProgress, [IS_PHONE_FRAMES ? 0.88 : 0.9, 0.97], [1, 0])

  return (
    <section ref={sectionRef} className="hero" id="home">
      <div className="hero__sticky">
        <canvas ref={canvasRef} className="hero__canvas" />
        <div className="hero__vignette" />
        <div className="hero__grain" />
        <motion.div className="hero__fade" style={{ opacity: overlayOpacity }} />

        <div className="hero__chapters">
          {heroChapters.map((c, i) => (
            <Chapter key={i} index={i} total={heroChapters.length} chapter={c} progress={smooth} revealed={revealed} />
          ))}
        </div>

        <div className="hero__meta hero__meta--left hero__place" aria-label={t(profile.location)}>
          <svg className="hero__pin" viewBox="0 0 32 40" aria-hidden>
            <path d="M16 37c-1-4-11-12-11-21A11 11 0 0 1 27 15.5C27 25 17.5 32 16 37Z" />
            <circle cx="16" cy="15.5" r="4" />
          </svg>
          <span className="hero__place-text">
            <small>{t({ en: 'based in', fr: 'basé à' })}</small>
            <strong>{t({ en: 'Dakar, Senegal', fr: 'Dakar, Sénégal' })}</strong>
            <svg className="hero__squiggle" viewBox="0 0 160 12" preserveAspectRatio="none" aria-hidden>
              <path d="M2 7c18-6 30 4 48-1s28-5 44 0 32 3 64-3" />
            </svg>
            <em>14.71° N · 17.46° W</em>
          </span>
          <motion.span className="hero__flags" style={{ opacity: flagsOpacity, x: flagsX }}>
            <FlagMali title={t({ en: 'Mali — where I’m from', fr: 'Mali — mes origines' })} />
            <FlagSenegal title={t({ en: 'Senegal — where I live', fr: 'Sénégal — là où je vis' })} />
          </motion.span>
        </div>

        <motion.div className="hero__hint" style={{ opacity: hintOpacity }}>
          <div className="hero__hint-line" aria-label={t(ui.hero.scroll)}><i /></div>
        </motion.div>

        <motion.div className="hero__progress" style={{ opacity: barOpacity }}>
          <motion.div className="hero__progress-bar" style={{ scaleX: barScale }} />
        </motion.div>
      </div>
    </section>
  )
}
