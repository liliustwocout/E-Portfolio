// Builds every logo and icon file from the drawing below: node scripts/art/make-brand.mjs
// The mark: a Đ whose crossbar is a train running between the sky and the paddies.
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const C = { sky: '#8fd3ff', leaf: '#4cb86b', sun: '#fff3c4', ink: '#1f2a37', train: '#ff8a4c', paper: '#fff9ee' }
const LETTER = 'M20 8H31A24 24 0 0 1 31 56H20Q18 56 18 54V10Q18 8 20 8Z'
const HOLE = 'M27 17.5H31A14.5 14.5 0 0 1 31 46.5H27Z'
const train = `<path d="M6 27.5H34Q40 27.5 42 36.5H6Q5 36.5 5 35.5V28.5Q5 27.5 6 27.5Z" fill="${C.train}"/>`
  + [8.5, 15.5, 22.5, 29.5].map((x) => `<rect x="${x}" y="29.8" width="4.6" height="3.4" rx="1" fill="${C.paper}"/>`).join('')
const field = `<path d="M-20 45Q12 33 36 41T84 38V84H-20Z" fill="${C.leaf}"/>`
const sun = `<circle cx="36" cy="23.6" r="3.4" fill="${C.sun}"/>`
const letter = `<path fill-rule="evenodd" d="${LETTER}${HOLE}" fill="${C.ink}"/>`
const svg = (inner, box = '0 0 64 64') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>\n`

const scene = `<rect x="-20" y="-20" width="104" height="104" fill="${C.sky}"/>${field}${sun}${letter}${train}`
const tile = svg(`<clipPath id="t"><rect width="64" height="64" rx="15"/></clipPath><g clip-path="url(#t)">${scene}</g>`)
const square = svg(scene) // phones round the corners themselves
const maskable = svg(scene, '-11 -11 86 86') // everything that matters stays inside the safe circle
const mark = svg(`<clipPath id="h"><path d="${HOLE}"/></clipPath><g clip-path="url(#h)"><path d="${HOLE}" fill="${C.sky}"/>${field}${sun}</g>${letter}${train}`, '3 6 54 52')
// 16–32 px: edges sit on whole pixels, no windows on the train.
const small = svg(`<rect width="64" height="64" rx="13" fill="${C.sky}"/><path d="M0 40H64V51Q64 64 51 64H13Q0 64 0 51Z" fill="${C.leaf}"/><path fill-rule="evenodd" d="M16 8H34A24 24 0 0 1 34 56H16ZM28 20V44H34A12 12 0 0 0 34 20Z" fill="${C.ink}"/><path d="M4 28H36Q40 28 42 36H4Z" fill="${C.train}"/>`)

const png = (src, size) => sharp(Buffer.from(src), { density: 72 * Math.max(1, size / 64) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()

// An .ico is a small table of contents followed by PNG files.
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let at = head.length
  images.forEach(({ size, data }, i) => {
    const o = 6 + 16 * i
    head.writeUInt8(size, o)
    head.writeUInt8(size, o + 1)
    head.writeUInt16LE(1, o + 4)
    head.writeUInt16LE(32, o + 6)
    head.writeUInt32LE(data.length, o + 8)
    head.writeUInt32LE(at, o + 12)
    at += data.length
  })
  return Buffer.concat([head, ...images.map((x) => x.data)])
}

await mkdir('public/brand', { recursive: true })
const files = {
  'favicon.svg': small,
  'favicon.ico': ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(small, size) })))),
  'apple-touch-icon.png': await png(square, 180),
  'brand/icon-192.png': await png(tile, 192),
  'brand/icon-512.png': await png(tile, 512),
  'brand/icon-maskable-512.png': await png(maskable, 512),
  'brand/logo.svg': tile,
  'brand/mark.svg': mark,
  'site.webmanifest': JSON.stringify({
    name: 'Lê Phạm Thành Đạt', short_name: 'Thành Đạt', start_url: '/', display: 'browser',
    background_color: C.sky, theme_color: C.sky,
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2) + '\n',
}
for (const [name, data] of Object.entries(files)) {
  await writeFile(`public/${name}`, data)
  console.log(name, Buffer.byteLength(data))
}
