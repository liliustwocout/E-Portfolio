// Builds public/og.jpg (1200×630): hero G2 layers + name on the sky.
// Pass --font <path to GreatVibes-Regular.ttf> to use the script face; otherwise a system sans is used.
import sharp from 'sharp'
const L = (n) => `public/media/img/G2/${n}-1920.webp`
const W = 1200, H = 630
const layer = async (n) => ({ input: await sharp(L(n)).resize(W, H, { fit: 'cover', position: 'top' }).toBuffer() })
const fi = process.argv.indexOf('--font')
const fontFile = fi > 0 ? process.argv[fi + 1] : null
const nameFace = fontFile ? `@font-face{font-family:GV;src:url('file:///${fontFile.replace(/\\/g, '/')}')}` : ''
const nameCss = fontFile ? "font-family:GV;font-size:128px" : "font-family:'Segoe UI',sans-serif;font-weight:700;font-size:84px"
const text = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <style>${nameFace}.n{${nameCss};fill:#1f2a37}.r{font-family:'Segoe UI',sans-serif;font-weight:700;font-size:24px;fill:#1f2a37;letter-spacing:4px}</style>
  <text class="n" x="600" y="${fontFile ? 128 : 104}" text-anchor="middle">Thành Đạt</text>
  <text class="r" x="600" y="${fontFile ? 172 : 148}" text-anchor="middle">AI &amp; SOFTWARE ENGINEER</text>
</svg>`)
const base = sharp(L('sky')).resize(W, H, { fit: 'cover', position: 'top' })
const comps = [await layer('far'), await layer('clouds'), await layer('mid'), await layer('fore'), { input: text }]
await base.composite(comps).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og.jpg')
console.log('public/og.jpg')
