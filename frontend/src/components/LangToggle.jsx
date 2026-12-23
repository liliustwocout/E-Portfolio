import { LANGS } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const SHORT = { en: 'EN', vi: 'VI', ja: 'JP' }

export default function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div className="chip-group" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l} type="button" className="chip" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {SHORT[l]}
        </button>
      ))}
    </div>
  )
}
