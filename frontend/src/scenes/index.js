import { lazy } from 'react'

// Order = the train's route. S00 (ticket loader) is an overlay, not a section. Component null → a "scene under construction" placeholder.
export const SCENES = [
  { id: 's01', label: { en: 'Departure', vi: 'Khởi hành', ja: '出発' }, Component: lazy(() => import('./S01Window.jsx')) },
  { id: 's02', label: { en: 'Tà Xùa', vi: 'Tà Xùa', ja: 'タースア' }, Component: lazy(() => import('./S02Hero.jsx')) },
  { id: 's03', label: { en: 'Phenikaa Station', vi: 'Ga Phenikaa', ja: 'フェニカア駅' }, Component: lazy(() => import('./S03Station.jsx')) },
  { id: 's04', label: { en: 'Tunnel · Stack', vi: 'Hầm · Kỹ năng', ja: 'トンネル · スキル' }, Component: lazy(() => import('./S04Tunnel.jsx')) },
  { id: 's05', label: { en: 'Platform · Projects', vi: 'Sân ga · Dự án', ja: 'ホーム · プロジェクト' }, Component: lazy(() => import('./S05Platform.jsx')) },
  { id: 's06', label: { en: 'Awards', vi: 'Giải thưởng', ja: '受賞歴' }, Component: lazy(() => import('./S06Awards.jsx')) },
  { id: 's07', label: { en: 'Milestones', vi: 'Cột mốc', ja: 'あゆみ' }, Component: lazy(() => import('./S07Timeline.jsx')) },
  { id: 's08', label: { en: 'Travels', vi: 'Du lịch', ja: '旅' }, Component: lazy(() => import('./S08Travel.jsx')) },
  { id: 's09', label: { en: 'Last stop · Contact', vi: 'Ga cuối · Liên hệ', ja: '終点 · 連絡先' }, Component: lazy(() => import('./S09Terminal.jsx')) },
]

export const TUNNEL_SCENES = new Set(['s04', 's05'])
export { lazy }
