#!/usr/bin/env node
// Builds the raw-assets/ folder tree and CHECKLIST.md from src/content/media.json.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const GROUP_TITLES = {
  P1: 'P1 · Chân dung', P2: 'P2 · Giải thưởng', P3: 'P3 · Chứng chỉ', P4: 'P4 · Sự kiện',
  P5: 'P5 · Dự án', P6: 'P6 · Cột mốc', P7: 'P7 · Du lịch (Tà Xùa, Hà Giang, Tam Đảo)',
  P8: 'P8 · Trải nghiệm', P9: 'P9 · CV',
}

export function makeRawAssets(slots, root) {
  const personal = slots.filter((s) => s.group.startsWith('P'))
  for (const s of personal) if (s.folder) fs.mkdirSync(path.join(root, s.folder), { recursive: true })
  fs.mkdirSync(path.join(root, 'gen'), { recursive: true })
  const lines = [
    '# Checklist tư liệu',
    '',
    'Sinh tự động từ `frontend/src/content/media.json` — đừng sửa tay, chạy lại `node scripts/make-raw-assets.mjs`.',
    'Bỏ file vào đúng thư mục, xuất bằng `npm run media:img` / `media:loop`, rồi điền `src` cho ô tương ứng trong media.json.',
    '',
  ]
  for (const [group, title] of Object.entries(GROUP_TITLES)) {
    const items = personal.filter((s) => s.group === group)
    if (!items.length) continue
    lines.push(`## ${title}`, '')
    for (const s of items) {
      const done = s.src ? 'x' : ' '
      lines.push(`- [${done}] \`${s.id}\` — ${s.need.vi}  `, `  ${s.spec.split(' · ')[0]} → \`raw-assets/${s.folder}/\``)
    }
    lines.push('')
  }
  fs.writeFileSync(path.join(root, 'CHECKLIST.md'), lines.join('\n'))
  return personal.length
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isCli) {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const i = process.argv.indexOf('--root')
  const root = path.resolve(i > -1 ? process.argv[i + 1] : path.join(here, '..', '..', 'raw-assets'))
  const media = JSON.parse(fs.readFileSync(path.join(here, '..', 'src', 'content', 'media.json'), 'utf8'))
  const n = makeRawAssets(media.slots, root)
  console.log(`raw-assets: ${n} personal slots → ${root}`)
}
