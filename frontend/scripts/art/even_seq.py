"""Turn a clip into a scroll sequence whose frames are evenly spaced in motion, not in time.

python scripts/art/even_seq.py <clip.mp4> <out dir> --count 120 [--end 9.3] [--width 1600] [--quality 74] [--focus x,y]
Also prints the per-frame zoom about the vanishing point, for the `zoom` field in media.json.
"""
import argparse, json, os, shutil
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('clip'); ap.add_argument('out')
ap.add_argument('--count', type=int, default=120); ap.add_argument('--end', type=float, default=1e9)
ap.add_argument('--width', type=int, default=1600); ap.add_argument('--quality', type=int, default=74)
ap.add_argument('--focus', default='.5,.5')
a = ap.parse_args()
cap = cv2.VideoCapture(a.clip); fps = cap.get(cv2.CAP_PROP_FPS); F = []
while len(F) / fps < a.end:
    ok, f = cap.read()
    if not ok: break
    F.append(f)
small = [cv2.GaussianBlur(cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA), (0, 0), 1).astype(np.float32) for f in F]
cx, cy = (float(v) for v in a.focus.split(','))
def zoom(im, s): return cv2.warpAffine(im, np.float32([[s, 0, cx * 320 * (1 - s)], [0, s, cy * 180 * (1 - s)]]), (320, 180), borderMode=cv2.BORDER_REPLICATE)
scales = np.arange(1, 1.1, .0025)
z = np.array([min(scales, key=lambda s: np.abs(zoom(p, s) - q).mean()) for p, q in zip(small, small[1:])])
z = np.convolve(np.pad(z, 4, 'edge'), np.ones(9) / 9, 'valid')
run = np.concatenate([[0], np.cumsum(np.log(z))])
at = np.interp(np.linspace(0, run[-1], a.count), run, np.arange(len(run)))
pick = np.unique(np.round(at).astype(int))  # where the clip rushes there is only one frame per step
shutil.rmtree(a.out, ignore_errors=True); os.makedirs(a.out)
def save(job):
    i, k = job
    f = F[k]; h = round(f.shape[0] * a.width / f.shape[1])
    f = cv2.resize(f, (a.width, h), interpolation=cv2.INTER_LANCZOS4)
    p = f'{a.out}/f{i:04d}.webp'; Image.fromarray(f[:, :, ::-1]).save(p, quality=a.quality, method=4)
    return os.path.getsize(p)
with ThreadPoolExecutor(6) as pool: size = sum(pool.map(save, enumerate(pick, 1)))
grow = np.exp(np.diff(run[pick]))
grow = np.convolve(np.pad(grow, 3, 'edge'), np.ones(7) / 7, 'valid')
print(f'{len(F)} -> {len(pick)} frames, {size / 1e6:.1f} MB')
print(json.dumps({'at': [cx, cy], 'every': 5, 'scale': [round(float(v), 4) for v in grow[::5]]}))
