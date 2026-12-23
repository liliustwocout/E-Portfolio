import { useEffect, useState } from 'react'
import { audio } from '../lib/audio.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const OFF = { en: 'Sound off', vi: 'Tắt âm thanh', ja: '音を消す' }
const ON = { en: 'Sound on', vi: 'Bật âm thanh', ja: '音を出す' }

export default function SoundToggle() {
  const [on, setOn] = useState(() => audio.isEnabled())
  const { lang } = useLang()
  useEffect(() => audio.subscribe(setOn), [])
  const label = t(on ? OFF : ON, lang)
  return (
    <button type="button" className="chip" aria-pressed={on} aria-label={label} onClick={() => audio.setEnabled(!on)}>
      <span aria-hidden="true">{on ? '♪' : '♪̸'}</span>
    </button>
  )
}
