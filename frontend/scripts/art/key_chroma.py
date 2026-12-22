"""Key out chroma-green (#00FF00) window panes → transparent PNG, and report each pane's box in %.

python scripts/art/key_chroma.py <in.jpg> <out.png> [--scale 2]
"""
import argparse, json
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--scale', type=float, default=1.0)
a = ap.parse_args()

img = cv2.imread(a.src)
if a.scale != 1:
    img = cv2.resize(img, None, fx=a.scale, fy=a.scale, interpolation=cv2.INTER_LANCZOS4)
b, g, r = [c.astype(np.float32) for c in cv2.split(img)]
# Greenness: how far G exceeds the larger of R and B. Pure key ≈ 255, normal art < 40.
green = g - np.maximum(r, b)
alpha = np.clip((140 - green) / (140 - 60), 0, 1)  # ≥140 → transparent, ≤60 → opaque
key = (alpha < 0.5).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(key, 8)
H, W = key.shape
min_area = 0.004 * W * H
panes = [s for s in stats[1:] if s[4] > min_area]
clean = np.zeros_like(key)
for i, s in enumerate(stats[1:], 1):
    if s[4] > min_area:
        clean[lab == i] = 1
# Fill small holes inside panes, keep the soft edge from alpha.
clean = cv2.morphologyEx(clean, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
near = cv2.dilate(clean, np.ones((7, 7), np.uint8)).astype(bool)
alpha = np.where(clean.astype(bool), 0, np.where(near, alpha, 1))
# Despill: pull leftover green on pane edges down to max(R,B).
spill = near & (g > np.maximum(r, b))
g2 = np.where(spill, np.maximum(r, b), g)
out = cv2.merge([b, g2, r, alpha * 255]).clip(0, 255).astype(np.uint8)
cv2.imwrite(a.dst, out)
boxes = sorted(({'left': round(100 * x / W, 2), 'top': round(100 * y / H, 2), 'width': round(100 * w / W, 2), 'height': round(100 * h / H, 2)}
                for x, y, w, h, _ in panes), key=lambda d: d['left'])
print(json.dumps({'size': [W, H], 'panes': boxes}))
