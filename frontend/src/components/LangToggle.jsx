import { useLang } from '../lib/LangContext.jsx'

export default function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div className="chip-group" role="group" aria-label="Language">
      {['en', 'vi'].map((l) => (
        <button key={l} type="button" className="chip" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
