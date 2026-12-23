import { useEffect, useRef, useState } from 'react'
import DeviceFrame from '../components/DeviceFrame.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import Lightbox from '../components/Lightbox.jsx'
import ProjectVisual from '../components/ProjectVisual.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { t } from '../lib/i18n.js'
import { resolveMedia } from '../lib/media.js'
import { useLang } from '../lib/LangContext.jsx'
import { getLenis } from '../lib/scroll.js'

const L = {
  role: { en: 'Role', vi: 'Vai trò', ja: '担当' },
  period: { en: 'Period', vi: 'Thời gian', ja: '期間' },
  problem: { en: 'Problem', vi: 'Vấn đề', ja: '課題' },
  approach: { en: 'Approach', vi: 'Cách làm', ja: '取り組み' },
  results: { en: 'Results', vi: 'Kết quả', ja: '成果' },
  stack: { en: 'Stack', vi: 'Công nghệ', ja: '使用技術' },
  close: { en: 'Close', vi: 'Đóng', ja: '閉じる' },
  demo: { en: 'Live demo', vi: 'Xem demo', ja: 'デモを見る' },
}
const ratio = (aspect) => { const [w, h] = aspect.split('/').map(Number); return w / h }
const real = (v) => v && v !== 'TODO'

// Full-screen project page that opens like train doors sliding apart.
export default function ProjectDetail({ project, onClose }) {
  const { lang } = useLang()
  const [box, setBox] = useState(null)
  const closeBtn = useRef(null)
  const film = useRef(null)
  const images = project.media?.images || []
  const reduced = useReducedMotion()

  const look = (i) => { film.current?.pause(); setBox(i) }
  // Something picked on the display table: the laptop plays the film, the rest opens in the album.
  const open = (id) => {
    if (id !== project.media.video) return look(images.indexOf(id))
    film.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    film.current?.play()?.catch(() => {})
  }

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
            ? <ProjectVisual project={project} reduced={reduced} lang={lang} film={film} onOpen={open} />
            : project.media?.screen
              ? <DeviceFrame kind="laptop"><MediaSlot id={project.media.screen} /></DeviceFrame>
              : <MediaSlot id={project.media?.video || project.media?.poster} />}
        </div>

        <div className="pd__facts">
          {project.role && <section><h3>{t(L.role, lang)}</h3><p>{t(project.role, lang)}</p></section>}
          <section><h3>{t(L.period, lang)}</h3><p>{real(project.period) ? project.period : '—'}</p></section>
          {project.problem && <section className="pd__wide"><h3>{t(L.problem, lang)}</h3><p>{t(project.problem, lang)}</p></section>}
          {project.approach && <section className="pd__wide"><h3>{t(L.approach, lang)}</h3><p>{t(project.approach, lang)}</p></section>}
          {project.results?.length > 0 && (
            <section className="pd__wide">
              <h3>{t(L.results, lang)}</h3>
              <ul>{project.results.map((r, i) => <li key={i}>{t(r, lang)}</li>)}</ul>
            </section>
          )}
          <section className="pd__wide">
            <h3>{t(L.stack, lang)}</h3>
            <p className="pd__chips">{(project.stack || []).map((s) => <span key={s}>{s}</span>)}</p>
          </section>
        </div>

        {images.length > 0 && (
          <div className="pd__gallery">
            {images.map((id, i) => {
              const m = resolveMedia(id)
              return (
                <button key={id} type="button" style={{ '--ar': ratio(m.aspect) }} onClick={() => look(i)} aria-label={t(m.alt, lang)}>
                  <MediaSlot id={id} compact />
                </button>
              )
            })}
          </div>
        )}
      </div>
      {box !== null && <Lightbox items={images} index={box} onClose={() => setBox(null)} />}
    </div>
  )
}
