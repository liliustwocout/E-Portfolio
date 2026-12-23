import MediaSlot from './MediaSlot.jsx'
import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

// Northern Vietnam, very simplified (lon 102.1–108.1, lat 20.2–23.4).
const BOUNDS = { lon: [102.1, 108.1], lat: [20.2, 23.4] }
const W = 300, H = 180
const xy = (lon, lat) => [((lon - BOUNDS.lon[0]) / (BOUNDS.lon[1] - BOUNDS.lon[0])) * W, ((BOUNDS.lat[1] - lat) / (BOUNDS.lat[1] - BOUNDS.lat[0])) * H]
const OUTLINE = [
  [102.15, 22.4], [102.5, 22.75], [103.2, 22.6], [103.95, 22.5], [104.3, 22.75], [104.8, 22.9], [105.3, 23.3], [105.85, 22.95],
  [106.5, 22.95], [106.75, 22.8], [106.6, 22.35], [107.35, 21.65], [108.05, 21.55], [107.4, 21.0], [106.8, 20.7], [106.3, 20.25],
  [105.6, 20.3], [104.9, 20.35], [104.4, 20.5], [103.8, 20.65], [103.2, 20.85], [102.75, 21.3], [102.4, 21.75],
].map(([a, b]) => xy(a, b).join(',')).join(' ')

export default function StampMap({ travels, activeId, onHover, onPick }) {
  const { lang } = useLang()
  const hanoi = xy(105.85, 21.03)
  return (
    <figure className="stampmap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t({ en: 'Map of northern Vietnam with three places visited', vi: 'Bản đồ miền Bắc với ba điểm đã đi', ja: '訪れた3か所を示すベトナム北部の地図' }, lang)}>
        <polygon points={OUTLINE} className="stampmap__land" />
        <circle cx={hanoi[0]} cy={hanoi[1]} r="3" className="stampmap__hanoi" />
        <text x={hanoi[0] + 6} y={hanoi[1] + 4} className="stampmap__label">{t({ en: 'Hà Nội', ja: 'ハノイ' }, lang)}</text>
        {travels.map((tr) => {
          const [x, y] = xy(tr.lon, tr.lat)
          return <line key={tr.id} x1={hanoi[0]} y1={hanoi[1]} x2={x} y2={y} className={`stampmap__route ${activeId === tr.id ? 'is-on' : ''}`} />
        })}
      </svg>
      {travels.map((tr) => {
        const [x, y] = xy(tr.lon, tr.lat)
        const art = !resolveMedia(tr.stamp).isPlaceholder
        return (
          <button key={tr.id} type="button" data-testid={`stamp-${tr.id}`}
            className={`stamp ${activeId === tr.id ? 'is-on' : ''}`}
            style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
            onMouseEnter={() => onHover(tr.id)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(tr.id)} onBlur={() => onHover(null)}
            onClick={() => onPick?.(tr.id)} aria-label={t(tr.place, lang)}>
            {art ? <MediaSlot id={tr.stamp} compact /> : <span className="stamp__ink">{t(tr.place, lang)}</span>}
          </button>
        )
      })}
    </figure>
  )
}
