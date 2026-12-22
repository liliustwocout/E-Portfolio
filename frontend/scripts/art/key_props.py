"""Cut a row of props on flat magenta into separate square transparent PNGs.

python scripts/art/key_props.py <in.jpg> <outdir> name1 name2 ...   (names left to right)
Add --wide to keep the native size and shape instead (the loader's train).
"""
import os, sys
import cv2
import numpy as np

wide = '--wide' in sys.argv
src, out, *names = [a for a in sys.argv[1:] if a != '--wide']
os.makedirs(out, exist_ok=True)
img = cv2.imread(src)
img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
b, g, r = cv2.split(img)
mag = np.minimum(r, b) - g  # backdrop ≈ 255
alpha = np.clip((150 - mag) / 110, 0, 1)
# The drawn outline is antialiased into the backdrop: pull the edge in and strip the pink from a thin rim.
solid = (alpha > .5).astype(np.uint8)
rim = solid - cv2.erode(solid, np.ones((3, 3), np.uint8), iterations=4) + (1 - solid)
alpha = np.minimum(alpha, cv2.GaussianBlur(cv2.erode(solid, np.ones((3, 3), np.uint8), iterations=2).astype(np.float32), (0, 0), 1))
spill = np.maximum(mag, 0) * (rim > 0)
rgba = cv2.merge([b - spill, g, r - spill, alpha * 255]).clip(0, 255).astype(np.uint8)

# Objects = blobs, joined when their column ranges sit closer than the gaps between props.
cols = np.where((alpha > .5).sum(0) > 3)[0]
runs = np.split(cols, np.where(np.diff(cols) > 1)[0] + 1)
runs = [[c[0], c[-1]] for c in runs if c[-1] - c[0] > 6]
while len(runs) > len(names):
    i = min(range(len(runs) - 1), key=lambda k: runs[k + 1][0] - runs[k][1])
    runs[i:i + 2] = [[runs[i][0], runs[i + 1][1]]]
assert len(runs) == len(names), f'found {len(runs)} objects, wanted {len(names)}'
for (x0, x1), name in zip(runs, names):
    a = alpha[:, x0:x1 + 1]
    ys = np.where((a > .5).sum(1) > 3)[0]
    cut = rgba[ys[0]:ys[-1] + 1, x0:x1 + 1]
    if wide:
        cv2.imwrite(f'{out}/{name}.png', cut); print(name, cut.shape); continue
    h, w = cut.shape[:2]; n = int(max(h, w) * 1.04)
    sq = np.zeros((n, n, 4), np.uint8); y, x = n - h - int(n * .02), (n - w) // 2
    sq[y:y + h, x:x + w] = cut
    cv2.imwrite(f'{out}/{name}.png', cv2.resize(sq, (512, 512), interpolation=cv2.INTER_AREA)); print(name, w, h)
