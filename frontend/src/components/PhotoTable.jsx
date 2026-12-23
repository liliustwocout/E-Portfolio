import { useEffect, useRef, useState } from 'react'
import Lightbox from './Lightbox.jsx'
import MediaSlot from './MediaSlot.jsx'
import useNarrow from '../hooks/useNarrow.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useSceneProgress from '../hooks/useSceneProgress.js'
import { resolveMedia } from '../lib/media.js'
import { addRests, rangeProgress } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const C = {
  title: { en: 'Events & experiences', vi: 'Sự kiện & trải nghiệm', ja: 'イベントと経験' },
  hint: { en: 'Slide the photos around, tap one to look closer', vi: 'Kéo ảnh đi chỗ khác, bấm để xem gần', ja: '写真は動かせます。タップすると大きく見られます' },
}
const PHOTOS = [
  { id: 'P4.ai20k.class', name: { en: 'AI20K class', vi: 'Lớp học AI20K', ja: 'AI20Kの授業' }, note: { en: 'VinUniversity, 2026', vi: 'VinUniversity, 2026', ja: 'VinUniversity、2026年' } },
  { id: 'P4.ai20k.team', name: { en: 'Building with the team', vi: 'Làm sản phẩm cùng nhóm', ja: 'チームで開発' }, note: { en: 'AI20K Build Phase', vi: 'AI20K Build Phase', ja: 'AI20K Build Phase' } },
  { id: 'P4.internship.vinrobotics', name: { en: 'Intern VinRobotics', vi: 'Intern VinRobotics', ja: 'VinRoboticsでインターン' }, note: { en: 'Robotics, Vingroup', vi: 'Robotics, Vingroup', ja: 'ロボティクス、Vingroup' } },
  { id: 'P4.internship.phenikaax', name: { en: 'Intern at PhenikaaX', vi: 'Thực tập ở PhenikaaX', ja: 'PhenikaaXでインターン' }, note: { en: 'May – Jun 2025', vi: '05 – 06/2025', ja: '2025年5月〜6月' } },
  { id: 'P4.internship.ai-studio', name: { en: 'Intern at AI-Studio', vi: 'Thực tập ở AI-Studio', ja: 'AI-Studioでインターン' }, note: { en: 'Aug 2023 – Jul 2024', vi: '08/2023 – 07/2024', ja: '2023年8月〜2024年7月' } },
  { id: 'P8.experience-1' }, { id: 'P8.experience-2' }, { id: 'P8.experience-3' },
]
// Where each photo comes to rest: [x %, y %, tilt].
const WIDE = [[23, 37, -6], [50, 34, 3], [77.5, 38, 6], [36, 72, 5], [64, 73, -4], [12, 72, 8], [88, 72, -7], [50, 55, -2]]
const TALL = [[27, 29, -4], [73, 32, 4], [27, 55, 3], [73, 58, -4], [40, 82, -2], [78, 84, 5], [18, 74, -8], [50, 42, 2]]

export const OPEN = 0.85 // scroll spent folding the table out, in screen heights
const openStart = () => 'top top'
const openEnd = () => `top+=${OPEN * window.innerHeight} top`
const dealStart = () => `top+=${OPEN * window.innerHeight} top`

// The folding table under the carriage window: it swings up into view, then photos land on it one by one.
export default function PhotoTable() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const narrow = useNarrow('(max-width: 767px)')
  const open = useSceneProgress(wrap, { start: openStart, end: openEnd })
  const deal = useSceneProgress(wrap, { start: dealStart })
  // Never left half unfolded.
  useEffect(() => addRests(() => {
    const top = wrap.current.getBoundingClientRect().top + window.scrollY
    return [[top, top + OPEN * window.innerHeight]]
  }), [])
  const [moved, setMoved] = useState({}) // id → [dx, dy] in px
  const [order, setOrder] = useState([])
  const [box, setBox] = useState(null)
  const photos = PHOTOS.filter((p) => !resolveMedia(p.id).isPlaceholder)
  const spots = narrow ? TALL : WIDE
  const fold = reduced ? 1 : open

  const grab = (e, id, i) => {
    if (e.button) return
    const from = moved[id] || [0, 0], x = e.clientX, y = e.clientY
    let far = false
    setOrder((o) => [...o.filter((k) => k !== id), id])
    const move = (ev) => {
      if (!far && Math.hypot(ev.clientX - x, ev.clientY - y) < 6) return
      far = true
      setMoved((m) => ({ ...m, [id]: [from[0] + ev.clientX - x, from[1] + ev.clientY - y] }))
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      if (!far && ev.type === 'pointerup') setBox(i)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }

  return (
    <section ref={wrap} className={`exp ${reduced ? 'exp--still' : ''}`} data-testid="experiences" aria-labelledby="exp-t">
      <div className="exp__stage stage" style={{ '--fold': fold.toFixed(4), visibility: fold > 0 ? 'visible' : 'hidden' }}>
        <div className="exp__table">
          <div className="exp__wood" aria-hidden="true"><MediaSlot id="G17.table" /></div>
          <header className="exp__head">
            <h2 id="exp-t" className="title-display exp__title">{t(C.title, lang)}</h2>
            <p className="exp__hint">{t(C.hint, lang)}</p>
          </header>
          <ul className="exp__photos">
            {photos.map((ph, i) => {
              const [x, y, tilt] = spots[i], q = reduced ? 1 : rangeProgress(deal, 0.02 + i * 0.13, 0.17 + i * 0.13)
              const land = 1 - (1 - q) ** 3, [dx, dy] = moved[ph.id] || [0, 0], side = i % 2 ? 1 : -1
              return (
                <li key={ph.id} style={{ left: `${x}%`, top: `${y}%`, zIndex: 1 + i + (order.indexOf(ph.id) + 1) * 10, visibility: q > 0 ? 'visible' : 'hidden', '--lift': (1 - land).toFixed(3),
                  transform: `translate(-50%, -50%) translate3d(${(dx + side * (1 - land) * 260).toFixed(1)}px, ${(dy + (1 - land) * 420).toFixed(1)}px, 0) rotate(${(tilt + side * (1 - land) * 46).toFixed(2)}deg) scale(${(1 + (1 - land) * 0.7).toFixed(3)})` }}>
                  <button type="button" className="snap" onPointerDown={(e) => grab(e, ph.id, i)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBox(i) } }}>
                    <span className="snap__pic"><MediaSlot id={ph.id} compact /></span>
                    {ph.name && <span className="snap__name">{t(ph.name, lang)}</span>}
                    {ph.note && <span className="snap__note">{t(ph.note, lang)}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      {box !== null && <Lightbox items={photos.map((x) => x.id)} index={box} onClose={() => setBox(null)} />}
    </section>
  )
}
