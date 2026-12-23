import { useEffect, useRef, useState } from 'react'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { audio } from '../lib/audio.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const ROUTE = { en: 'HANOI → FUTURE', vi: 'HÀ NỘI → TƯƠNG LAI', ja: 'ハノイ → 未来' }
const STATUS = {
  en: ['Your train is on its way…', 'Pulling in…', 'All aboard!'],
  vi: ['Tàu đang tới…', 'Tàu đang vào ga…', 'Mời bạn lên tàu!'],
  ja: ['まもなく電車がまいります…', '電車が到着します…', 'ご乗車ください！'],
}
const HOLES = 24
const RIDE = 2000 // ms the train needs to arrive when everything is already cached

// Follows `progress`, but never faster than one full ride, so a cached visit still sees the train come in.
function useRide(progress, reduced) {
  const [shown, setShown] = useState(0)
  const target = useRef(progress)
  useEffect(() => { target.current = progress }, [progress])
  useEffect(() => {
    if (reduced) return
    let raf = 0, last = performance.now(), at = 0
    const tick = () => {
      const now = performance.now()
      at = Math.min(target.current, at + (now - last) / RIDE)
      last = now
      setShown(at)
      if (at < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced])
  return reduced ? progress : shown
}

// Loading screen: the painted train pulls in across the paddies while the ticket's holes fill up,
// then the ticket is punched and the train leaves into the mist. index.html holds the same scene for the first paint.
export default function S00Ticket({ progress, onDone }) {
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState('loading') // loading → punched → leaving
  const shown = useRide(progress, reduced)
  const arrived = shown >= 1

  useEffect(() => {
    if (!arrived) return
    const timers = [
      setTimeout(() => { setPhase('punched'); audio.play('ticket') }, 250),
      setTimeout(() => setPhase('leaving'), 1000),
      setTimeout(() => onDone(), 2050),
    ]
    return () => timers.forEach(clearTimeout)
  }, [arrived, onDone])

  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  const lit = Math.round(shown * HOLES)
  const status = (STATUS[lang] || STATUS.en)[arrived ? 2 : shown > 0.55 ? 1 : 0]
  return (
    <div className={`boarding boarding--${phase}`} style={{ '--p': (1 - (1 - shown) ** 2).toFixed(4) }}>
      <div className="boarding__strip boarding__strip--sky" />
      <div className="boarding__strip boarding__strip--mid" />
      <div className="boarding__train"><img src="/media/img/L1/train-1400.webp" width="1400" height="374" alt="" /></div>
      <div className="boarding__strip boarding__strip--near" />
      <div className="boarding__mist" />
      <div className="ticket">
        <div className="ticket__top">
          <span className="ticket__jp" lang="ja">切符</span>
          <span className="ticket__no">No. {new Date().getFullYear()}-1217</span>
        </div>
        <p className="ticket__route">{t(ROUTE, lang)}</p>
        <p className="ticket__name">LÊ PHẠM THÀNH ĐẠT</p>
        <p className="ticket__date">{new Date().toLocaleDateString(lang)}</p>
        <div className="ticket__perf" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
          aria-label={t({ en: 'Loading', vi: 'Đang tải', ja: '読み込み中' }, lang)}>
          {Array.from({ length: HOLES }, (_, i) => <span key={i} className={i < lit ? 'on' : ''} />)}
        </div>
        <p className="ticket__status"><span aria-live="polite">{status}</span><b aria-hidden="true">{Math.round(shown * 100)}%</b></p>
        <span className="ticket__punch" aria-hidden="true" />
      </div>
    </div>
  )
}
