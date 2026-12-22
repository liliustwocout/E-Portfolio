import { useEffect, useMemo, useRef } from 'react'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { createFrameBank } from '../lib/frameBank.js'
import { blendLayers, framePosition, nearestLoaded } from '../lib/sequence.js'

const OVERSCAN = 1.05 // hides the edge of the slightly smaller incoming frame

// Draws the frame at `progress`, cover-fit, blending towards the next one so slow scrolling stays smooth.
// Starts loading (even frames first, then odd) once the canvas is within two screens.
// `frames` may be a fresh array on every render; only a change of its contents restarts loading.
// `focus` = which part of the picture (0 left – 1 right) stays visible when the sides are cropped.
export default function ImageSequenceCanvas({ frames: given, progress, zoom, focus = 0.5, className = '', label }) {
  const key = given.join('|')
  const frames = useMemo(() => key.split('|'), [key])
  const canvas = useRef(null)
  const bank = useRef(null)
  const wanted = useRef(0)
  const reduced = useReducedMotion()
  const near = useInView(canvas, { rootMargin: '200% 0px', once: true })
  const close = useInView(canvas, { rootMargin: '70% 0px' })

  const draw = () => {
    const c = canvas.current
    const frames = bank.current?.frames
    if (!c || !frames) return
    let layers = blendLayers(wanted.current, zoom)
    if (!layers.every((l) => frames[l.frame])) {
      const frame = nearestLoaded(frames, Math.floor(wanted.current))
      if (frame < 0) return
      layers = [{ frame, scale: 1, alpha: 1 }]
    }
    const first = frames[layers[0].frame]
    // Never more pixels than the picture has: they would only cost time.
    const own = Math.min(first.width / (c.clientWidth || 1), first.height / (c.clientHeight || 1))
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, own))
    const w = Math.round(c.clientWidth * dpr)
    const h = Math.round(c.clientHeight * dpr)
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    const ctx = c.getContext('2d')
    if (!ctx) return
    const [vx, vy] = zoom?.at ?? [0.5, 0.5]
    for (const { frame, scale, alpha } of layers) {
      const img = frames[frame]
      const s = Math.max(w / img.width, h / img.height)
      const dw = img.width * s, dh = img.height * s
      const k = scale * (zoom ? OVERSCAN : 1)
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (w - dw) * focus + dw * vx * (1 - k), (h - dh) / 2 + dh * vy * (1 - k), dw * k, dh * k)
    }
    ctx.globalAlpha = 1
  }

  useEffect(() => {
    if (!near) return
    const mine = createFrameBank(reduced ? frames.slice(0, 1) : frames, (i) => {
      // The scroll may have stopped before this frame arrived: repaint if it is one we want.
      const now = nearestLoaded(mine.frames, Math.floor(wanted.current))
      if (i === now || i === Math.ceil(wanted.current)) draw()
    })
    bank.current = mine
    mine.want(wanted.current)
    return () => { mine.close(); bank.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames, reduced, near])

  // Unpacked frames are heavy: keep them only while the scene is around.
  useEffect(() => {
    if (close) bank.current?.want(wanted.current); else bank.current?.rest()
  }, [close, near])

  useEffect(() => {
    wanted.current = reduced ? 0 : framePosition(progress, frames.length)
    if (close) bank.current?.want(wanted.current)
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, reduced, frames.length, focus, close])

  useEffect(() => {
    const ro = new ResizeObserver(() => draw())
    ro.observe(canvas.current)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames, zoom, focus])

  return <canvas ref={canvas} className={`sequence-canvas ${className}`} role="img" aria-label={label} />
}
