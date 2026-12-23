import { useRef } from 'react'
import HangingPortrait from '../components/HangingPortrait.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import StatTag from '../components/StatTag.jsx'
import useNarrow from '../hooks/useNarrow.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useSceneProgress from '../hooks/useSceneProgress.js'
import { content } from '../content/index.js'
import { rangeProgress } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const COPY = {
  board: { en: 'About me', vi: 'Về mình', ja: '自己紹介' },
  next: { en: 'Next stop: the tunnel', vi: 'Ga tiếp theo: đường hầm', ja: '次は、トンネル' },
  hint: { en: 'Pull it, or tap to turn it over', vi: 'Kéo thử, hoặc bấm để lật', ja: '引っぱる、またはタップで裏返す' },
  back: { en: 'Computer vision, LLM agents and robots.', vi: 'Mê thị giác máy tính, LLM agent và robot.', ja: 'コンピュータビジョン、LLMエージェント、ロボットに夢中です。' },
  title: { en: 'Phenikaa Station', vi: 'Ga Phenikaa', ja: 'フェニカア駅' },
}

// Fades and slides a block in as `p` runs through its range.
const enter = (p, [x, y]) => ({ opacity: p, transform: `translate3d(${(1 - p) * x}px, ${(1 - p) * y}px, 0)` })
// Everything clears the platform before the tunnel opens: `at` = when it starts to go, [x, y, turn] = where to (vw, vh, deg).
const leave = (p, at, [x, y, turn]) => {
  const k = rangeProgress(p, at, at + 0.11) ** 2
  return { opacity: 1 - k, transform: `translate3d(${k * x}vw, ${k * y}vh, 0) rotate(${k * turn}deg)`, visibility: k === 1 ? 'hidden' : 'visible' }
}

// The arriving train is the backdrop, scrubbed by the scroll: it pulls in while the board is read.
export default function S03Station() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const { profile } = content
  const reduced = useReducedMotion()
  const narrow = useNarrow()
  const p = useSceneProgress(wrap)
  // Phones and reduced motion: the text scrolls past a fixed backdrop instead of being staged.
  const flow = narrow || reduced
  const show = (from, to, shift, at, way) => (flow ? undefined : p < at ? enter(rangeProgress(p, from, to), shift) : leave(p, at, way))

  return (
    <div ref={wrap} className={`s03 ${flow ? 's03--flow' : ''}`}>
      <div className="s03__stage stage">
        <div className="s03__bg">
          <MediaSlot id="V2.arrive" progress={rangeProgress(p, 0.02, 0.88)} focus={narrow ? 0.7 : 0.5} />
        </div>
      </div>
      <div className="s03__inner">
        <header className="s03__head" style={show(-0.1, 0, [0, 0], 0.88, [0, -34, 0])}>
          <h2 className="s03__title title-display">{t(COPY.title, lang)}</h2>
          <div className="station-sign" role="img" aria-label="フェニカア駅 · PHENIKAA">
            <span className="station-sign__jp" lang="ja">フェニカア駅</span>
            <span className="station-sign__en">PHENIKAA</span>
            <span className="station-sign__arrows"><span>← {t({ en: 'Ta Xua', vi: 'Tà Xùa', ja: 'タースア' }, lang)}</span><span>{t({ en: 'Tunnel', vi: 'Đường hầm', ja: 'トンネル' }, lang)} →</span></span>
          </div>
        </header>
        <article className="board" style={show(0.1, 0.24, [0, 70], 0.84, [-56, 8, -9])}>
          <h3 className="board__title">{t(COPY.board, lang)}</h3>
          <p className="board__about">{t(profile.about, lang)}</p>
          <div className="board__stats">
            {profile.stats.map((s) => (
              <StatTag key={t(s.label, 'en')} value={s.value} decimals={s.decimals || 0} prefix={s.prefix || ''} suffix={s.suffix || ''} label={t(s.label, lang)} />
            ))}
          </div>
        </article>
        <div className="s03__photo" style={show(0.28, 0.42, [60, -30], 0.86, [6, -95, 8])}>
          <HangingPortrait slot={profile.portrait} name={profile.heroTitle} sub={t(profile.location, lang)} hint={t(COPY.hint, lang)}
            back={<>
              <strong>{t(profile.name, lang)}</strong>
              <span>{t(profile.role, lang)}</span>
              <span>{t(COPY.back, lang)}</span>
            </>} />
          <p className="s03__hint">{t(COPY.hint, lang)}</p>
        </div>
        <p className="s03__next" style={show(0.6, 0.7, [0, 20], 0.87, [40, 0, 0])}>{t(COPY.next, lang)} →</p>
      </div>
    </div>
  )
}
