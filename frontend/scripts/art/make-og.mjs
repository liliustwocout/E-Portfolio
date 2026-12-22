// Builds public/og.jpg (1200×630), the picture shown when the link is shared: the Tà Xùa painting with the wordmark on its sky.
import sharp from 'sharp'

const W = 1200, H = 630
const layer = (n) => sharp(`public/media/img/G2/${n}-1920.webp`).resize(W, H, { fit: 'cover', position: 'top' }).toBuffer()
const name = await sharp('public/brand/wordmark.png').resize({ width: 640 }).toBuffer()
await sharp(await layer('sea'))
  .composite([{ input: await layer('mid') }, { input: await layer('fore') }, { input: name, left: (W - 640) / 2, top: 44 }])
  .jpeg({ quality: 86, mozjpeg: true }).toFile('public/og.jpg')
