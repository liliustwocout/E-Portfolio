import { useEffect, useRef, useState } from 'react'
import MediaSlot from '../components/MediaSlot.jsx'
import Lightbox from '../components/Lightbox.jsx'
import ProjectVisual from '../components/ProjectVisual.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'
import { getLenis } from '../lib/scroll.js'

const L = {
  role: { en: 'Role', vi: 'Vai trò' },
  period: { en: 'Period', vi: 'Thời gian' },
  problem: { en: 'Problem', vi: 'Vấn đề' },
  approach: { en: 'Approach', vi: 'Cách làm' },
  results: { en: 'Results', vi: 'Kết quả' },
  stack: { en: 'Stack', vi: 'Công nghệ' },
  close: { en: 'Close', vi: 'Đóng' },
  demo: { en: 'Live demo', vi: 'Xem demo' },
}
const real = (v) => v && v !== 'TODO'

// Full-screen project page that opens like train doors sliding apart.
export default function ProjectDetail({ project, onClose }) {
  const { lang } = useLang()
  const [box, setBox] = useState(null)
  const closeBtn = useRef(null)
  const images = project.media?.images || []
  const reduced = useReducedMotion()

  // Freeze the page behind the sheet (Lenis + native scroll).
  useEffect(() => {
    getLenis()?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => { getLenis()?.start(); document.documentElement.style.overflow = '' }
  }, [])

  useEffect(() => {
    const prev = document.activeElement
    closeBtn.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape' && box === null) onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose, box])

  return (
    <div className="pd" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="pd-title">
      <span className="pd__door pd__door--l" aria-hidden="true" />
      <span className="pd__door pd__door--r" aria-hidden="true" />
      <div className="pd__sheet">
        <button ref={closeBtn} type="button" className="pd__close" onClick={onClose} aria-label={t(L.close, lang)}>✕</button>
        <header className="pd__head">
          {project.badge && <p className="pd__badge">{t(project.badge, lang)}</p>}
          <h2 id="pd-title" className="pd__title title-display">{t(project.title, lang)}</h2>
          <p className="pd__tagline">{t(project.tagline, lang)}</p>
          <div className="pd__links">
            {real(project.links?.github) && <a className="btn btn--dark" href={project.links.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {real(project.links?.demo) && <a className="btn btn--primary" href={project.links.demo} target="_blank" rel="noreferrer">{t(L.demo, lang)} ↗</a>}
          </div>
        </header>

        <div className="pd__media">
          {project.featured
            ? <ProjectVisual project={project} reduced={reduced} lang={lang} />
            : <MediaSlot id={project.media?.video || project.media?.poster} />}
        </div>

        <div className="pd__facts">
          <section><h3>{t(L.role, lang)}</h3><p>{t(project.role, lang)}</p></section>
          <section><h3>{t(L.period, lang)}</h3><p>{real(project.period) ? project.period : '—'}</p></section>
          <section className="pd__wide"><h3>{t(L.problem, lang)}</h3><p>{t(project.problem, lang)}</p></section>
          <section className="pd__wide"><h3>{t(L.approach, lang)}</h3><p>{t(project.approach, lang)}</p></section>
          <section className="pd__wide">
            <h3>{t(L.results, lang)}</h3>
            <ul>{(project.results || []).map((r, i) => <li key={i}>{t(r, lang)}</li>)}</ul>
          </section>
          <section className="pd__wide">
            <h3>{t(L.stack, lang)}</h3>
            <p className="pd__chips">{(project.stack || []).map((s) => <span key={s}>{s}</span>)}</p>
          </section>
        </div>

        {images.length > 0 && (
          <div className="pd__gallery">
            {images.map((id, i) => (
              <button key={id} type="button" onClick={() => setBox(i)} aria-label={`${t(project.title, lang)} ${i + 1}`}>
                <MediaSlot id={id} compact />
              </button>
            ))}
          </div>
        )}
      </div>
      {box !== null && <Lightbox items={images} index={box} onClose={() => setBox(null)} />}
    </div>
  )
}
