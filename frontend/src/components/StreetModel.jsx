import { useState } from 'react'
import HouseModel from '../three/HouseModel.jsx'
import { HOME } from '../three/street.js'
import { t } from '../lib/i18n.js'
import ThreeGate from './ThreeGate.jsx'

const C = {
  night: { en: 'See it at night', vi: 'Xem ban đêm', ja: '夜の様子を見る' },
  day: { en: 'See it by day', vi: 'Xem ban ngày', ja: '昼の様子を見る' },
  home: { en: 'Back to the first view', vi: 'Về góc nhìn ban đầu', ja: '最初の角度に戻す' },
}
const CAMERA = { position: HOME.toArray(), fov: 32, near: 0.1, far: 400 }
const Icon = ({ children }) => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">{children}</svg>

// The 3D street of EstateSmart's report, with its day/night and reset buttons.
export default function StreetModel({ reduced, lang }) {
  const [night, setNight] = useState(false), [home, setHome] = useState(0)
  return (
    <div className={`street ${night ? 'is-night' : ''}`}>
      <ThreeGate fallbackSlot="B4.house" className="plat__three" camera={CAMERA} flat shadows>
        <HouseModel reduced={reduced} night={night} home={home} />
      </ThreeGate>
      <div className="street__tools">
        <button type="button" onClick={() => setNight(!night)} aria-label={t(night ? C.day : C.night, lang)} title={t(night ? C.day : C.night, lang)}>
          <Icon>{night
            ? <><circle cx="8" cy="8" r="3" /><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3" /></>
            : <path d="M13.5 9.8A5.8 5.8 0 0 1 6.2 2.5a5.8 5.8 0 1 0 7.3 7.3Z" />}</Icon>
        </button>
        <button type="button" onClick={() => setHome((n) => n + 1)} aria-label={t(C.home, lang)} title={t(C.home, lang)}>
          <Icon><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9" /><path d="M2.5 2.5v3h3" /></Icon>
        </button>
      </div>
    </div>
  )
}
