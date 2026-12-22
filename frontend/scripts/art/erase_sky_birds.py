"""Paint out the still birds in the hero sky (they are drawn live by Birds.jsx now).

python scripts/art/erase_sky_birds.py <G2 dir> <backup dir> <out dir for png>
Works from the untouched webp copies in the backup dir; encode_sky.mjs then writes webp + avif.
"""
import os, shutil, sys
import cv2
import numpy as np
from PIL import Image

folder, keep, out = sys.argv[1:4]
for d in (keep, out): os.makedirs(d, exist_ok=True)
for w in (1280, 1920, 2688):
    for ext in ('webp', 'avif'):
        if not os.path.exists(f'{keep}/sky-{w}.{ext}'): shutil.copy2(f'{folder}/sky-{w}.{ext}', keep)
    i = np.array(Image.open(f'{keep}/sky-{w}.webp').convert('RGB')); H, W = i.shape[:2]; k = W / 1920
    g = cv2.cvtColor(i, cv2.COLOR_RGB2GRAY); d = int(23 * k) | 1
    bh = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d)))
    y0, y1, x0, x1 = (int(v * k) for v in (190, 330, 700, 1005))  # where the flock is, on the 1920 plate
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = bh[y0:y1, x0:x1] > 5
    m = cv2.dilate(m, np.ones((int(7 * k) | 1,) * 2, np.uint8))
    Image.fromarray(cv2.inpaint(i, m, 5 * k, cv2.INPAINT_TELEA)).save(f'{out}/sky-{w}.png')
    print(w, W, H, int(m.sum()))
