"""Split the G3 station painting into parallax layers: sky (plate), station (all land), fore.

  sky     = blue sky + clouds connected to the top edge; the plate has the land inpainted
  station = everything that is not sky (paddies, hills, platform, poles, wires)
  fore    = land in the bottom band with a soft wavy top edge (sits over `station`)
python scripts/art/layer_station.py <in.jpg> <out_dir> [--scale 2] [--fore 0.86] [--debug]
"""
import argparse, os
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--scale', type=float, default=2.0)
ap.add_argument('--fore', type=float, default=0.86)
ap.add_argument('--debug', action='store_true')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)

img = cv2.imread(a.src)
img = cv2.resize(img, None, fx=a.scale, fy=a.scale, interpolation=cv2.INTER_LANCZOS4)
img = cv2.addWeighted(img, 1.35, cv2.GaussianBlur(img, (0, 0), 2.0), -0.35, 0)
H, W = img.shape[:2]
h, s, v = [c.astype(np.int32) for c in cv2.split(cv2.cvtColor(img, cv2.COLOR_BGR2HSV))]
b, g, r = [c.astype(np.int32) for c in cv2.split(img)]

blue = (h >= 97) & (h <= 125) & (s > 35) & (b > g) & (v > 150)
cloud = (v > 185) & (s < 55)
skyish = cv2.morphologyEx((blue | cloud).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
# Skyline: each column is sky from the top until the first solid run of land (≥ RUN px).
# Thin wires never stop a column; hills and roofs do. Poles and lamp arms stop columns early,
# so the skyline is then closed in 1-D (max then min over CLOSE px) to drop narrow upward spikes.
RUN = int(10 * a.scale / 2)
CLOSE = int(150 * a.scale) | 1
run = np.zeros(W, np.int32); skyline = np.full(W, H, np.int32)
for y in range(H):
    run = np.where(skyish[y] == 0, run + 1, 0)
    hit = (run >= RUN) & (skyline == H)
    skyline[hit] = y - RUN + 1
f = skyline.astype(np.float32)[None, :]
k = np.ones((1, CLOSE), np.uint8)
f = cv2.erode(cv2.dilate(f, k), k)[0].astype(np.int32)
yy0 = np.arange(H)[:, None]
# sky = sky-coloured pixels above the smoothed skyline (poles, wires, roofs stay land by colour)
sky = ((yy0 < f[None, :]) & (skyish == 1)).astype(np.uint8)
sky = cv2.morphologyEx(sky, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
# cloud-edge specks above the skyline: small land blobs that touch nothing → sky
above = ((yy0 < f[None, :]) & (sky == 0)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(above, connectivity=8)
small = np.zeros(n, bool); small[1:] = st[1:, cv2.CC_STAT_AREA] < int(600 * a.scale ** 2 / 4)
sky[small[lab]] = 1
land = 1 - sky
land_a = cv2.GaussianBlur(land.astype(np.float32), (0, 0), 1.2)

yy = np.arange(H)[:, None].astype(np.float32); xx = np.arange(W)[None, :].astype(np.float32)
edge = H * a.fore + np.sin(xx / W * 9.0) * H * 0.012 + np.sin(xx / W * 23.0 + 1.3) * H * 0.006
fore_a = land_a * np.clip((yy - edge) / (H * 0.02), 0, 1)

def inpaint(base, mask, rad=9):
    m = cv2.dilate((mask > 0.05).astype(np.uint8), np.ones((15, 15), np.uint8)) * 255
    small = cv2.resize(base, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    ms = cv2.resize(m, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    filled = cv2.resize(cv2.inpaint(small, ms, rad, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
    filled = cv2.GaussianBlur(filled, (0, 0), 3)
    return np.where((m > 0)[..., None], filled, base)

def save(name, rgb, alpha):
    cv2.imwrite(os.path.join(a.out, f'{name}.png'), np.dstack([rgb, np.clip(alpha * 255, 0, 255).astype(np.uint8)]))

save('sky', inpaint(img, land_a), np.ones((H, W), np.float32))
save('station', img, land_a)
save('fore', img, fore_a)
if a.debug:
    dbg = img.copy(); dbg[land > 0] = (dbg[land > 0] * 0.5 + np.array([0, 0, 255]) * 0.5).astype(np.uint8)
    dbg[fore_a > 0.5] = (dbg[fore_a > 0.5] * 0.5 + np.array([255, 0, 0]) * 0.5).astype(np.uint8)
    cv2.imwrite(os.path.join(a.out, '_debug.jpg'), cv2.resize(dbg, (W // 2, H // 2)))
print('ok', W, H, 'sky%', round(float(sky.mean()) * 100, 1))
