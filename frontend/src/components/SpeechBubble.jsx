import { useLayoutEffect, useRef } from 'react'
import { bubbleShift } from '../lib/passengers.js'
import { scrollToId } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'

const GO = { en: 'Go to this stop', vi: 'Tới ga này', ja: 'この駅へ行く' }

// What a passenger says, over its own head. Slides sideways when it would leave the screen; the tail stays on the speaker.
export default function SpeechBubble({ who, lang, reduced, mid, top }) {
  const el = useRef(null)
  useLayoutEffect(() => {
    const place = () => {
      const box = el.current.parentElement.getBoundingClientRect()
      const shift = bubbleShift(box.left + box.width * mid, el.current.offsetWidth, document.documentElement.clientWidth)
      el.current.style.setProperty('--shift', `${shift}px`)
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [who, lang, mid])
  return (
    <div ref={el} className="bubble" role="status" style={{ left: `${mid * 100}%`, bottom: `${(1 - top) * 100}%` }}>
      <h3 className="title-display">{t(who.title, lang)}</h3>
      <p>{t(who.say, lang)}</p>
      <button type="button" onClick={() => scrollToId(who.to, { reducedMotion: reduced })}>{t(GO, lang)}</button>
      <svg className="bubble__tail" viewBox="0 0 34 26" aria-hidden="true"><path d="M3 0C5 9 8 17 15 24 18 17 24 8 31 0" /></svg>
    </div>
  )
}
