import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MediaSlot from './MediaSlot.jsx'
import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

export default function Lightbox({ items, index = 0, onClose }) {
  const [i, setI] = useState(index)
  const { lang } = useLang()
  const closeBtn = useRef(null)
  const page = useRef(null)
  const m = resolveMedia(items[i])
  const n = items.length

  useEffect(() => {
    const prev = document.activeElement
    closeBtn.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') setI((v) => (v + 1) % n)
      else if (e.key === 'ArrowLeft') setI((v) => (v - 1 + n) % n)
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') page.current?.scrollBy?.({ top: e.key === 'ArrowDown' ? 160 : -160, behavior: 'smooth' })
      else if (e.key === 'Tab') {
        e.preventDefault()
        closeBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [n, onClose])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={t({ en: 'Photo album', vi: 'Album ảnh', ja: 'フォトアルバム' }, lang)} onClick={onClose}>
      <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.div key={items[i]} ref={page} data-lenis-prevent className={`lightbox__media ${m.scroll ? 'lightbox__media--read' : ''}`} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <MediaSlot id={items[i]} fit="contain" />
          </motion.div>
        </AnimatePresence>
        {!m.isPlaceholder && <p className="lightbox__cap">{t(m.alt, lang)}</p>}
        <div className="lightbox__bar">
          <button type="button" onClick={() => setI((v) => (v - 1 + n) % n)} aria-label={t({ en: 'Previous', vi: 'Ảnh trước', ja: '前の写真' }, lang)}>←</button>
          <span>{i + 1} / {n}</span>
          <button type="button" onClick={() => setI((v) => (v + 1) % n)} aria-label={t({ en: 'Next', vi: 'Ảnh sau', ja: '次の写真' }, lang)}>→</button>
          <button type="button" ref={closeBtn} onClick={onClose} aria-label={t({ en: 'Close', vi: 'Đóng', ja: '閉じる' }, lang)}>✕</button>
        </div>
      </div>
    </div>
  )
}
