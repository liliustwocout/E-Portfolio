"""Split the W1 countryside painting into three seamless strips for the train windows.

python scripts/art/layer_window.py <in.jpg> <outdir>
sky  : everything, land painted over with haze (drifts slowly)
mid  : hills, farmhouses, far paddies
near : the closest rice rows (rushes past)
Each strip is painting + its mirror, so it repeats without a seam.
"""
import os, sys
import cv2
import numpy as np

TOP, NEAR, SCALE = 60, 634, 1.4
src = cv2.imread(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
H, W = src.shape[:2]
f = src.astype(np.float32); b, g, r = cv2.split(f); lum = f.mean(2)
land = (((g > b + 6) & (lum < 215)) | (lum < 150)).astype(np.uint8)
land[:395] = 0; land[505:] = 1
land = cv2.morphologyEx(land, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
sky_y = np.argmax(land, axis=0)  # first land row per column
mask = (np.arange(H)[:, None] >= sky_y[None]).astype(np.uint8)
# Paint the land over with the haze colour at the foot of the clouds, smoothed sideways.
fat = cv2.dilate(mask, np.ones((9, 9), np.uint8))
haze = np.median(f[418:428], axis=(0, 1))
row = cv2.GaussianBlur(np.where(fat[424][:, None] > 0, haze, f[424])[None].astype(np.float32), (0, 0), 90)[0]
sky = np.where(fat[..., None] > 0, row[None], f).astype(np.float32)
blur = cv2.GaussianBlur(sky, (0, 0), 22); m = cv2.GaussianBlur(fat.astype(np.float32), (0, 0), 7)[..., None]
sky = blur * m + sky * (1 - m)

def save(name, img, alpha=None, y0=TOP):
    if alpha is not None: img = np.dstack([img, cv2.GaussianBlur(alpha.astype(np.float32), (0, 0), .8) * 255])
    img = img[y0:]
    img = np.hstack([img, img[:, ::-1]])
    img = cv2.resize(img, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(f'{out}/{name}.png', img.clip(0, 255).astype(np.uint8)); print(name, img.shape)

save('sky', sky); save('mid', f, mask)
near = np.zeros((H, W), np.uint8)
edge = NEAR + (3 * np.sin(np.arange(W) / 9) + 3 * np.sin(np.arange(W) / 23)).astype(int)
near[np.arange(H)[:, None] >= edge[None]] = 1
save('near', f, near)
