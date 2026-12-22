"""Turn a one-ink stamp on white into a transparent stamp in a single ink colour.
usage: stamp_alpha.py <in.jpg> <out.png> [--ink C8402F] [--size 512]"""
import argparse
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--ink', default='C8402F'); ap.add_argument('--size', type=int, default=512)
a = ap.parse_args()

rgb = np.asarray(Image.open(a.src).convert('RGB')).astype(float)
ink = np.array([int(a.ink[i:i + 2], 16) for i in (0, 2, 4)], float)
# Coverage from the channels where ink and paper differ most (G, B): 0 = paper, 1 = full ink.
cover = ((255 - rgb[..., 1:]) / (255 - ink[1:])).mean(-1)
alpha = np.clip((cover - 0.12) / 0.7, 0, 1)
ys, xs = np.where(alpha > 0.3)
cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
r = max(np.ptp(xs), np.ptp(ys)) / 2 * 1.02
im = Image.fromarray(np.dstack([np.broadcast_to(ink, rgb.shape), alpha * 255]).round().astype('uint8'), 'RGBA')
im.crop(tuple(int(round(v)) for v in (cx - r, cy - r, cx + r, cy + r))).resize((a.size, a.size), Image.LANCZOS).save(a.out)
print(a.out, 'coverage', round(float((alpha > 0.5).mean()), 3))
