"""How much a forward-moving clip grows per frame, for in-between frames in ImageSequenceCanvas.

python scripts/art/fit_zoom.py <clip.mp4> [--step 2]
Fits, per kept frame, the scale about a fixed vanishing point that best maps it onto the next one, then
checks the predicted midpoint against the real frame that was skipped.
"""
import argparse
import cv2
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('clip'); ap.add_argument('--step', type=int, default=2)
a = ap.parse_args()
cap = cv2.VideoCapture(a.clip); F = []
while True:
    ok, f = cap.read()
    if not ok: break
    F.append(cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA).astype(np.float32))
H, W = F[0].shape[:2]
def zoom(im, s, c): return cv2.warpAffine(im, np.float32([[s, 0, c[0] * W * (1 - s)], [0, s, c[1] * H * (1 - s)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
err = lambda x, y: float(np.abs(x - y).mean())
K = list(range(0, len(F) - a.step, a.step))
scales = np.arange(1, 1.13, .005)
def fit(c, ks): return [min(scales, key=lambda s: err(zoom(F[k], s, c), F[k + a.step])) for k in ks]
def total(c, ks): return np.mean([min(err(zoom(F[k], s, c), F[k + a.step]) for s in scales[::2]) for k in ks])
probe = K[len(K) // 4::12]
c = min(((x, y) for x in (.46, .48, .5, .52, .54) for y in (.5, .53, .56, .59, .62)), key=lambda c: total(c, probe))
s = np.array(fit(c, K)); s = np.convolve(np.pad(s, 3, 'edge'), np.ones(7) / 7, 'valid')
rows = []
for k, z in zip(K, s):
    A, B, M = F[k], F[k + a.step], F[k + a.step // 2]
    rows.append((err(A, M), err((A + B) / 2, M), err((zoom(A, z ** .5, c) + zoom(B, z ** -.5, c)) / 2, M)))
print('vanishing point', c); print('scale per frame', np.round(s[::10], 3).tolist())
print('error vs the real in-between: hold %.2f  crossfade %.2f  zoom+crossfade %.2f' % tuple(np.mean(rows, 0)))
np.set_printoptions(linewidth=200); print(np.round(np.array(rows)[::12], 1).T)
