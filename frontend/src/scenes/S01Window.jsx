import { useEffect, useRef, useState } from 'react'
import CarriageSign from '../components/CarriageSign.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import Passengers from '../components/Passengers.jsx'
import useSceneProgress from '../hooks/useSceneProgress.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { resolveMedia } from '../lib/media.js'
import { rangeProgress, scrollToId } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

// Window rectangles in % of the carriage art (G1.interior, 16:9).
const WINDOWS = [
  // Measured from the keyed G1 v4 panes (key_chroma.py), +0.6% bleed so no seam shows under the frame.
  { left: 8.03, top: 29.03, width: 21.48, height: 30.3 },
  { left: 39.02, top: 29.03, width: 21.92, height: 30.37 },
  { left: 70.49, top: 29.03, width: 21.48, height: 30.37 },
]
// One landscape runs behind the whole wall, so it reads as a single view through three windows.
const VIEW = ['sky', 'mid', 'near']

// ms a bubble stays once the pointer has left; a finger leaves at once, so it gets time to read
const STAY = { mouse: 900, touch: 9000 }

export default function S01Window() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const p = useSceneProgress(wrap)
  const zoom = reduced ? 0 : rangeProgress(p, 0, 0.95)
  const mid = WINDOWS[1]
  const origin = `${mid.left + mid.width / 2}% ${mid.top + mid.height / 2}%`
  const hasArt = !resolveMedia('G1.interior').isPlaceholder
  const carriage = useRef(null)
  const views = useRef(null)
  const [picked, setPicked] = useState(null)
  const [near, setNear] = useState(false) // pointer or keyboard focus on a passenger or its bubble
  const stay = useRef(STAY.mouse)
  const life = useRef(null)
  const away = zoom > 0.2

  useEffect(() => {
    if (!picked || (near && !away)) return
    const id = setTimeout(() => setPicked(null), away ? 0 : stay.current)
    return () => clearTimeout(id)
  }, [picked, near, away])

  // Escape or a press anywhere else closes the bubble.
  useEffect(() => {
    if (!picked) return
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !life.current?.contains(e.target)) setPicked(null) }
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', close)
    return () => { window.removeEventListener('keydown', close); window.removeEventListener('pointerdown', close) }
  }, [picked])

  // Mouse parallax: carriage moves a little (0.3), the landscape behind the glass more (0.8).
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5
      const y = e.clientY / window.innerHeight - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (carriage.current) carriage.current.style.translate = `${x * -0.3 * 24}px ${y * -0.3 * 14}px`
        if (views.current) views.current.style.translate = `${x * 0.8 * 24}px ${y * 0.8 * 14}px`
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [reduced])

  return (
    <div ref={wrap} className="s01">
      <div className="s01__stage stage">
        <div className="s01__carriage" style={{ transform: `scale(${1 + zoom * 3.2})`, transformOrigin: origin }}>
          <div ref={views} className="s01__views" role="img" aria-label={t({ en: 'Countryside passing the train windows', vi: 'Đồng quê trôi qua cửa sổ tàu', ja: '車窓を流れる田園風景' }, lang)}>
            {VIEW.map((name) => {
              const m = resolveMedia(`V1.${name}`)
              return m.isPlaceholder ? null : (
                <div key={name} className={`s01__pan s01__pan--${name}`} style={{ backgroundImage: `url(${m.src})` }} />
              )
            })}
          </div>
          <div ref={carriage} className="s01__shell">
          {hasArt ? (
            <MediaSlot id="G1.interior" className="s01__art" fit="fill" />
          ) : (
            <CssCarriage />
          )}
            <div ref={life} className="s01__life" style={{ opacity: 1 - rangeProgress(zoom, 0.12, 0.4) }} inert={away}
              onPointerOver={() => setNear(true)}
              onPointerLeave={(e) => { stay.current = e.pointerType === 'mouse' ? STAY.mouse : STAY.touch; setNear(false) }}
              onFocus={(e) => { if (e.target.matches(':focus-visible')) setNear(true) }} onBlur={(e) => { if (!e.currentTarget.matches(':hover')) setNear(false) }}>
              <CarriageSign lang={lang} />
              <Passengers lang={lang} reduced={reduced} active={!away} picked={picked} onPick={setPicked} />
            </div>
          </div>
        </div>
        <button type="button" className="s01__down" style={{ opacity: 1 - rangeProgress(zoom, 0.03, 0.16), visibility: zoom > 0.16 ? 'hidden' : 'visible' }}
          aria-label={t({ en: 'Scroll down', vi: 'Cuộn xuống', ja: '下へスクロール' }, lang)} onClick={() => scrollToId('s02', { reducedMotion: reduced })}>
          <svg viewBox="0 0 60 66" aria-hidden="true"><path d="M23 5C27 3 34 4 38 5C37 14 37 22 38 31C43 30 49 30 55 32C48 43 40 53 30 62C21 53 12 43 5 32C11 30 17 30 22 31C24 22 24 14 23 5Z" /></svg>
        </button>
      </div>
    </div>
  )
}

// Stand-in carriage until G1 art exists: wall with three window holes, frames, seat.
function CssCarriage() {
  const holes = WINDOWS.map((w) => `M${w.left},${w.top} h${w.width} v${w.height} h${-w.width} Z`).join(' ')
  return (
    <svg className="s01__css-carriage" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0,0 H100 V100 H0 Z ${holes}`} fillRule="evenodd" fill="#efe3c8" />
      <rect x="0" y="0" width="100" height="10" fill="#f6eedb" />
      {WINDOWS.map((w) => (
        <g key={w.left}>
          <rect x={w.left} y={w.top} width={w.width} height={w.height} fill="none" stroke="#b98b55" strokeWidth="1.6" rx="1.2" />
          <rect x={w.left - 1.6} y={w.top + w.height + 0.8} width={w.width + 3.2} height="1.4" fill="#a9794a" rx="0.4" />
          <path d={`M${w.left + 0.8},${w.top} q2,10 0,${w.height * 0.9}`} stroke="#fff3dc" strokeWidth="2.2" fill="none" opacity=".9" />
        </g>
      ))}
      {[18, 34, 50, 66, 82].map((x) => (
        <g key={x}><line x1={x} y1="0" x2={x} y2="6" stroke="#8a8a8a" strokeWidth=".25" /><circle cx={x} cy="7.2" r="1.2" fill="none" stroke="#f0a35e" strokeWidth=".5" /></g>
      ))}
      <rect x="3" y="64" width="94" height="17" rx="2.5" fill="#6fa77d" />
      <rect x="3" y="78" width="94" height="4" rx="1" fill="#4b7657" />
      <rect x="0" y="86" width="100" height="14" fill="#d8c6a2" />
    </svg>
  )
}
