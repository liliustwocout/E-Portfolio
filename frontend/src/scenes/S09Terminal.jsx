import { useRef, useState } from 'react'
import Fireflies from '../components/Fireflies.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import NightSky from '../components/NightSky.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useSceneProgress from '../hooks/useSceneProgress.js'
import { content } from '../content/index.js'
import { resolveMedia } from '../lib/media.js'
import { rangeProgress } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const C = {
  title: { en: 'Last stop', vi: 'Ga cuối', ja: '終点' },
  next: { en: 'Your company could be the next station.', vi: 'Ga kế tiếp có thể là công ty của bạn.', ja: '次の駅は、御社かもしれません。' },
  ticket: { en: 'Return ticket', vi: 'Vé khứ hồi', ja: '往復乗車券' },
  from: { en: 'From', vi: 'Từ', ja: '発' }, to: { en: 'To', vi: 'Đến', ja: '着' }, you: { en: 'YOUR TEAM', vi: 'ĐỘI CỦA BẠN', ja: 'あなたのチーム' },
  copy: { en: 'Copy email', vi: 'Copy email', ja: 'メールをコピー' },
  copied: { en: 'Copied', vi: 'Đã copy', ja: 'コピーしました' },
  cv: { en: 'Download CV', vi: 'Tải CV', ja: '履歴書をダウンロード' },
  cvSoon: { en: 'CV coming soon', vi: 'CV sắp có', ja: '近日公開' },
  write: { en: 'Write to me', vi: 'Viết cho mình', ja: 'メールを送る' },
  sky: { en: 'Tap the sky for a shooting star', vi: 'Chạm vào bầu trời để thả sao băng', ja: '空をタップすると流れ星が見られます' },
  thanks: { en: 'Thanks for riding along.', vi: 'Cảm ơn bạn đã đi cùng chuyến tàu.', ja: 'ご乗車ありがとうございました。' },
}

// The day ends as you scroll: dusk turns to night, lamps come on, stars fall, and the ticket is handed over.
export default function S09Terminal() {
  const wrap = useRef(null)
  const reduced = useReducedMotion()
  const p = useSceneProgress(wrap)
  const night = reduced ? 0 : rangeProgress(p, 0.08, 0.72)
  const { lang } = useLang()
  const { profile } = content
  const { email, linkedin, github } = profile.links
  const [copied, setCopied] = useState(false)
  const cv = resolveMedia(profile.cv)
  const art = (id) => !resolveMedia(id).isPlaceholder

  const copy = async () => {
    try { await navigator.clipboard?.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 2200) } catch { /* clipboard blocked: the mailto link still works */ }
  }

  return (
    <div ref={wrap} className={`s09${art('G8.sky') ? ' s09--art' : ''} ${night > 0.5 ? 'is-night' : ''}`} style={{ '--night': night.toFixed(3) }}>
      <div className="s09__stage stage">
        <div className="s09__bg" aria-hidden="true">
          {/* G8 is one painted plate (sky, sea, train, lighthouse); the beam is pinned to its lamp. */}
          {art('G8.sky') ? (
            <div className="s09__plate">
              <MediaSlot id="G8.sky" />
              {art('G8.night') && <MediaSlot id="G8.night" className="s09__night" />}
              <span className="s09__lamps"><i /><i /><i /></span>
              <span className="s09__beam" />
            </div>
          ) : (
            <><span className="s09__dusk" /><span className="s09__sea" /><span className="s09__beam" /><span className="s09__tower" /></>
          )}
        </div>
        <NightSky night={night} target={wrap} />
        <Fireflies count={55} className="s09__flies" />
      </div>
      <div className="s09__inner">
        <h2 className="title-display s09__title">{t(C.title, lang)}</h2>
        <p className="s09__next">{t(C.next, lang)}</p>

        <article className="rticket" aria-label={t(C.ticket, lang)}>
          <header className="rticket__head"><span>{t(C.ticket, lang)}</span>{lang === 'ja' ? <span lang="en">Return ticket</span> : <span lang="ja">往復乗車券</span>}</header>
          <div className="rticket__route">
            <div><small>{t(C.from, lang)}</small><b>{t(profile.name, lang).toUpperCase()}</b></div>
            <span className="rticket__arrow" aria-hidden="true">⇄</span>
            <div><small>{t(C.to, lang)}</small><b>{t(C.you, lang)}</b></div>
          </div>
          <ul className="rticket__links">
            <li><a href={`mailto:${email}`}>✉ {email}</a>
              <button type="button" className="rticket__copy" onClick={copy}>{t(C.copy, lang)}</button></li>
            <li><a href={linkedin} target="_blank" rel="noreferrer">in · LinkedIn ↗</a></li>
            <li><a href={github} target="_blank" rel="noreferrer">⌥ GitHub ↗</a></li>
          </ul>
          <div className="rticket__actions">
            <a className="btn btn--primary" href={`mailto:${email}?subject=${encodeURIComponent(t({ en: 'Hi Đạt', vi: 'Chào Đạt', ja: 'Đạtさん、はじめまして' }, lang))}`}>{t(C.write, lang)}</a>
            {cv.isPlaceholder
              ? <a className="btn btn--ghost is-disabled" aria-disabled="true" role="link" title={t(C.cvSoon, lang)}>{t(C.cv, lang)} · {t(C.cvSoon, lang)}</a>
              : <a className="btn btn--ghost" href={cv.src} download>{t(C.cv, lang)}</a>}
          </div>
          <p className="rticket__status" role="status" aria-live="polite">{copied ? `✓ ${t(C.copied, lang)}` : ''}</p>
          <span className="rticket__punch" aria-hidden="true" />
        </article>
        <p className="s09__thanks">{t(C.thanks, lang)}</p>
        {!reduced && <p className="s09__sky">{t(C.sky, lang)}</p>}
        <footer className="s09__foot">© {new Date().getFullYear()} {t(profile.name, lang)} · {t(profile.location, lang)}</footer>
      </div>
    </div>
  )
}
