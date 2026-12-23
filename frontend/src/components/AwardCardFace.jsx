import { useState } from 'react'
import MediaSlot from './MediaSlot.jsx'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'
import { inkFor } from '../lib/cardFace.js'
import { resolveMedia } from '../lib/media.js'

// 2D card for small screens / no WebGL: tap to flip (CSS 3D).
export function AwardCard2D({ award }) {
  const { lang } = useLang()
  const [flipped, setFlipped] = useState(false)
  return (
    <button type="button" className={`acard ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped} aria-label={`${t(award.title, lang)} — ${t(award.org, lang)}`}>
      <span className="acard__inner">
        <span className="acard__face acard__front" style={{ background: award.cardColor, color: inkFor(award.cardColor) }}>
          <span className="acard__org">{t(award.org, lang)}</span>
          <span className="acard__title title-display">{t(award.title, lang)}</span>
          <span className="acard__date">{award.date}</span>
        </span>
        <span className="acard__face acard__back">
          {award.proof && !resolveMedia(award.proof).isPlaceholder
            ? <span className="acard__proof"><MediaSlot id={award.proof} fit="contain" /></span>
            : <MediaSlot id={award.image} compact />}
          <span className="acard__sum">{t(award.summary, lang)}</span>
        </span>
      </span>
    </button>
  )
}
