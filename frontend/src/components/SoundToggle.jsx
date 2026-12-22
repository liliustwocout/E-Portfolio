import { useEffect, useState } from 'react'
import { audio } from '../lib/audio.js'
import { useLang } from '../lib/LangContext.jsx'

export default function SoundToggle() {
  const [on, setOn] = useState(() => audio.isEnabled())
  const { lang } = useLang()
  useEffect(() => audio.subscribe(setOn), [])
  const label = on ? (lang === 'vi' ? 'Tắt âm thanh' : 'Sound off') : (lang === 'vi' ? 'Bật âm thanh' : 'Sound on')
  return (
    <button type="button" className="chip" aria-pressed={on} aria-label={label} onClick={() => audio.setEnabled(!on)}>
      <span aria-hidden="true">{on ? '♪' : '♪̸'}</span>
    </button>
  )
}
