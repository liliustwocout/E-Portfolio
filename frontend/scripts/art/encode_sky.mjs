// node scripts/art/encode_sky.mjs <png dir> <G2 dir>
import sharp from 'sharp'

const [from, to] = process.argv.slice(2)
await Promise.all([1280, 1920, 2688].flatMap((w) => [
  sharp(`${from}/sky-${w}.png`).avif({ quality: 55 }).toFile(`${to}/sky-${w}.avif`),
  sharp(`${from}/sky-${w}.png`).webp({ quality: 82 }).toFile(`${to}/sky-${w}.webp`),
]))
