import { useEffect, useState } from 'react'

// JPEG frames: they decode about twice as fast as WebP, which is what keeps the
// scroll smooth.
//  - 'mp': phones held upright. Portrait crops (640×1080) centred on the subject, so
//    the picture is sharp on a tall screen instead of a landscape frame stretched ~1.6×.
//    Half as many frames (96): half the download and half the decoding, which is what a
//    phone can keep up with during a fast swipe.
//  - 'sm': 720p for laptops. 'lg': 1080p only for large monitors (canvas density capped at 1.5×).
const PHONE = typeof window !== 'undefined' && window.innerWidth <= 700 && window.innerHeight > window.innerWidth
const QUALITY = PHONE
  ? 'mp'
  : typeof window !== 'undefined' && window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.5) >= 2200
    ? 'lg'
    : 'sm'
export const FRAME_COUNT = QUALITY === 'mp' ? 96 : 192
export const IS_PHONE_FRAMES = QUALITY === 'mp'
export const frameSrc = (i) => `/frames/${QUALITY}/f${String(i).padStart(3, '0')}.jpg`

// Download order: the opening frames first (so the page can appear quickly),
// then every 8th frame (so any scroll position has a close frame), then the rest.
const SCALE = FRAME_COUNT / 192
const FIRST = Math.round(24 * SCALE)
const KEY_STEP = Math.round(8 * SCALE)
function downloadOrder() {
  const order = []
  const seen = new Set()
  const add = (i) => { if (i < FRAME_COUNT && !seen.has(i)) { seen.add(i); order.push(i) } }
  for (let i = 0; i < FIRST; i++) add(i)
  for (let i = 0; i < FRAME_COUNT; i += KEY_STEP) add(i)
  for (let i = 0; i < FRAME_COUNT; i++) add(i)
  return order
}

// Downloads the frames as compressed Blobs (decoded later, off the main thread,
// near the playhead). `ready` turns true once the opening frames and the
// key frames are in; the rest keeps loading in the background.
export function useFrames() {
  const [state, setState] = useState({ images: [], progress: 0, ready: false })

  useEffect(() => {
    let cancelled = false
    let loaded = 0
    const blobs = new Array(FRAME_COUNT)
    const order = downloadOrder()
    const needed = FIRST + Math.ceil((FRAME_COUNT - FIRST) / KEY_STEP) // opening + key frames
    let wasReady = false

    const done = () => {
      loaded++
      if (cancelled) return
      const ready = loaded >= needed
      // Re-render only while the loader shows. After that the hero reads the
      // shared `blobs` array directly, so later frames need no React update
      // (a re-render of the whole page mid-scroll was a visible hitch).
      if (!wasReady && (loaded % 4 === 0 || ready)) {
        wasReady = ready
        setState({ images: blobs, progress: Math.min(1, loaded / needed), ready, complete: loaded === FRAME_COUNT })
      }
    }

    let next = 0
    const worker = async () => {
      while (!cancelled && next < order.length) {
        const i = order[next++]
        try {
          const res = await fetch(frameSrc(i))
          blobs[i] = await res.blob()
        } catch { /* a missing frame falls back to its neighbours */ }
        done()
      }
    }
    for (let k = 0; k < 4; k++) worker()
    return () => { cancelled = true }
  }, [])

  return state
}
