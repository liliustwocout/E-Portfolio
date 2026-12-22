"""Split the side-on coast painting into sky, sea and track strips that loop (picture + its mirror).

python scripts/art/layer_coast.py <a1_coast.jpg> <out dir>
"""
import sys
import cv2
import numpy as np

src, out = sys.argv[1:3]
img = cv2.imread(src); H, W = img.shape[:2]
HORIZON, TRACK = 379, 574
lum = img.mean(2); b, g, r = (img[:, :, i].astype(int) for i in range(3))
land = ((lum < 188) & (b < g + 22)).astype(np.uint8)
land[:300] = 0; land[HORIZON:] = 1
land = cv2.morphologyEx(land, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab = cv2.connectedComponents(land); land = (lab == lab[HORIZON + 5, W // 2]).astype(np.uint8)
hide = cv2.dilate(land, np.ones((9, 9), np.uint8)); hide[HORIZON + 30:] = 1
# Behind the islands: the haze above the horizon, read from the free part of each row.
sky = img.astype(np.float32); free = (1 - hide).astype(np.float32)
for y in range(290, H):
    f = free[y] if free[y].sum() > 80 else None
    haze = (sky[y] * f[:, None]).sum(0) / f.sum() if f is not None else haze
    sky[y] = sky[y] * free[y][:, None] + haze * (1 - free[y][:, None])
soft = cv2.GaussianBlur(sky, (0, 0), 14); m = cv2.GaussianBlur(hide.astype(np.float32), (0, 0), 6)[..., None]
sky = (sky * (1 - m) + soft * m).astype(np.uint8)
edge = land.copy(); edge[:HORIZON] = cv2.erode(land, np.ones((3, 3), np.uint8))[:HORIZON]
a_sea = cv2.GaussianBlur(edge.astype(np.float32), (0, 0), .7)
yy = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
warm = cv2.GaussianBlur((r - b).astype(np.float32), (0, 0), 1.2)
a_track = np.clip((warm + 30) / 30, 0, 1) * np.clip((yy - 566) / 3, 0, 1); a_track[TRACK + 8:] = 1
def save(name, bgr, a, y0, y1):
    pic = bgr if a is None else np.dstack([bgr, (a * 255).astype(np.uint8)])
    pic = np.hstack([pic, pic[:, ::-1]])[y0:y1]
    cv2.imwrite(f'{out}/{name}.png', cv2.resize(pic, None, fx=1.5, fy=1.5, interpolation=cv2.INTER_LANCZOS4)); print(name, pic.shape)
save('coast-sky', sky, None, 0, 420)
save('coast-sea', img, a_sea, 300, 580)
save('coast-track', img, a_track, 560, H)
