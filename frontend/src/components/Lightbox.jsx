import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MediaSlot from './MediaSlot.jsx'
import { useLang } from '../lib/LangContext.jsx'

export default function Lightbox({ items, index = 0, onClose }) {
  const [i, setI] = useState(index)
  const { lang } = useLang()
  const closeBtn = useRef(null)
  const n = items.length

  useEffect(() => {
    const prev = document.activeElement
    closeBtn.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') setI((v) => (v + 1) % n)
      else if (e.key === 'ArrowLeft') setI((v) => (v - 1 + n) % n)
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
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={lang === 'vi' ? 'Album ảnh' : 'Photo album'} onClick={onClose}>
      <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.div key={items[i]} className="lightbox__media" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <MediaSlot id={items[i]} fit="contain" />
          </motion.div>
        </AnimatePresence>
        <div className="lightbox__bar">
          <button type="button" onClick={() => setI((v) => (v - 1 + n) % n)} aria-label={lang === 'vi' ? 'Ảnh trước' : 'Previous'}>←</button>
          <span>{i + 1} / {n}</span>
          <button type="button" onClick={() => setI((v) => (v + 1) % n)} aria-label={lang === 'vi' ? 'Ảnh sau' : 'Next'}>→</button>
          <button type="button" ref={closeBtn} onClick={onClose} aria-label={lang === 'vi' ? 'Đóng' : 'Close'}>✕</button>
        </div>
      </div>
    </div>
  )
}
