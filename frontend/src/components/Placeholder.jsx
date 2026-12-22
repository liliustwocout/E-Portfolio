import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const ratio = (aspect) => (aspect || '16/9').replace('/', ' / ')

export default function Placeholder({ slot, className = '', compact = false, style }) {
  const { lang } = useLang()
  const alt = t(slot.alt, lang), need = t(slot.need, lang)
  return (
    <div
      role="img"
      aria-label={need && need !== alt ? `${alt} — ${need}` : alt}
      className={`media-placeholder ${className}`}
      data-slot={slot.id}
      style={{ aspectRatio: ratio(slot.aspect), ...style }}
    >
      <span className="media-placeholder__id">{slot.id}</span>
      {!compact && (
        <>
          <span className="media-placeholder__need">{t(slot.need, lang)}</span>
          {slot.folder && <span className="media-placeholder__folder">raw-assets/{slot.folder}</span>}
        </>
      )}
    </div>
  )
}
