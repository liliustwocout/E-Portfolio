import { useRef } from 'react'
import Birds from '../components/Birds.jsx'
import CloudSea from '../components/CloudSea.jsx'
import ParallaxLayers from '../components/ParallaxLayers.jsx'
import useSceneProgress from '../hooks/useSceneProgress.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { content } from '../content/index.js'
import { BANKS, bankPose } from '../lib/clouds.js'
import { resolveMedia } from '../lib/media.js'
import { rangeProgress, scrollToId } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const COPY = {
  start: { en: 'Start the journey', vi: 'Bắt đầu hành trình', ja: '旅を始める' },
  cv: { en: 'Download CV', vi: 'Tải CV', ja: '履歴書をダウンロード' },
  cvSoon: { en: 'CV is being updated', vi: 'CV đang cập nhật', ja: '履歴書は更新中です' },
}

export default function S02Hero() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const p = useSceneProgress(wrap)
  const { profile, travels } = content
  const taXua = travels.find((x) => x.id === 'ta-xua')
  const dive = reduced ? 0 : rangeProgress(p, 0.45, 1)
  const drift = reduced ? 0 : p
  const cv = resolveMedia(profile.cv)

  const title = (
    <div className="s02__title-wrap" style={{ opacity: 1 - rangeProgress(dive, 0.12, 0.42), transform: `translate3d(0, ${dive * -60}px, 0)` }}>
      <h1 className="s02__title title-script" data-reveal={reduced ? 'static' : 'write'}>{profile.heroTitle}</h1>
    </div>
  )
  // Two wisps cross the valley behind the ridge, for ever.
  const wisps = <div className="s02__wisps">{['a', 'b'].map((k) => <img key={k} className={`s02__wisp s02__wisp--${k}`} src={`/media/img/G2/wisp-${k}.webp`} alt="" />)}</div>

  return (
    <div ref={wrap} className="s02">
      <div className="s02__stage stage">
        <ParallaxLayers
          scrollProgress={drift}
          layers={[
            { slot: 'sea', depth: 0.12, node: <CloudSea /> },
            { slot: 'wisps', depth: 0.3, node: wisps },
            { slot: 'title', depth: 0.35, node: title },
            { slot: 'birds', depth: 0.42, node: <Birds /> },
            { slot: 'G2.mid', depth: 0.5 },
            { slot: 'G2.fore', depth: 0.9 },
          ]}
        />
        {!reduced && (
          <div className="s02__banks" aria-hidden="true">
            {BANKS.map((b, i) => {
              const q = bankPose(b, dive)
              return (
                <img key={i} src={`/media/img/G2/${b.src}.webp`} alt="" decoding="async"
                  style={{ width: `${b.w}vmax`, visibility: q ? 'visible' : 'hidden', transform: q ? `translate3d(${q.x.toFixed(3)}vw, ${q.y.toFixed(3)}vh, 0) translate(-50%, -50%) scale(${(b.flip ? -q.scale : q.scale).toFixed(4)}, ${q.scale.toFixed(4)})` : 'none' }} />
              )
            })}
            <div className="s02__fog" style={{ opacity: rangeProgress(dive, 0.72, 1) }} />
          </div>
        )}
        <div className="s02__copy" style={{ opacity: 1 - dive * 1.6 }}>
          <p className="s02__role">{t(profile.role, lang)}</p>
          <p className="s02__headline">{t(profile.headline, lang)}</p>
          <div className="s02__actions">
            <button type="button" className="btn btn--primary" onClick={() => scrollToId('s03', { reducedMotion: reduced })}>
              {t(COPY.start, lang)} ↓
            </button>
            {cv.isPlaceholder ? (
              <button type="button" className="btn btn--ghost" disabled title={t(COPY.cvSoon, lang)} aria-describedby="cv-soon">
                {t(COPY.cv, lang)}
                <span id="cv-soon" className="sr-only">{t(COPY.cvSoon, lang)}</span>
              </button>
            ) : (
              <a className="btn btn--ghost" href={cv.src} download>{t(COPY.cv, lang)}</a>
            )}
          </div>
        </div>
        <p className="s02__place" style={{ opacity: 1 - dive * 3 }}>
          {t(taXua.place, lang)}, {t(taXua.province, lang)}
          {taXua.date && taXua.date !== 'TODO' ? ` · ${taXua.date}` : ''}
        </p>
      </div>
    </div>
  )
}
