import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

export default function RouteMapNav({ stations, activeId, onSelect, theme = 'day' }) {
  const { lang } = useLang()
  return (
    <nav className="route-map" data-theme={theme} aria-label={t({ en: 'Route map', vi: 'Bản đồ tuyến', ja: '路線図' }, lang)}>
      <ol>
        {stations.map((s) => {
          const active = s.id === activeId
          return (
            <li key={s.id}>
              <button
                type="button"
                className="route-map__stop"
                aria-current={active ? 'step' : undefined}
                aria-label={t(s.label, lang)}
                onClick={() => onSelect(s.id)}
              >
                <span className="route-map__dot" aria-hidden="true" />
                <span className="route-map__label" aria-hidden="true">{t(s.label, lang)}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
