"""Cuts the painted clouds of S02 out of flat magenta, soft edges included.

python scripts/art/key_clouds.py <dir with sheet_l/r.jpg, bank_l/r.jpg> <out dir>
Each picture was captured in two overlapping halves, 64 px apart.
"""
import sys
import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1:3]
BG = np.array([255, 0, 255], np.float32)


def key(name):
    l, r = (np.array(Image.open(f'{src}/{name}_{s}.jpg').convert('RGB')).astype(np.float32) for s in 'lr')
    c = np.hstack([l[:, :700], r[:, 636:]])
    c[585:655, 1190:1262][np.minimum(c[585:655, 1190:1262, 0], c[585:655, 1190:1262, 2]) - c[585:655, 1190:1262, 1] > 60] = BG  # corner logo
    mag = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]
    a = 1 - np.clip((mag - 14) / (236 - 14), 0, 1)
    a[a < .035] = 0
    f = (c - (1 - a[..., None]) * BG) / np.maximum(a[..., None], .05)
    # Edge pixels are mixed with the backdrop: take their colour from the solid cloud beside them instead.
    solid = cv2.erode((a > .97).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32)
    near = np.zeros_like(f); reach = np.zeros_like(a)
    for sigma, w in ((3, 1), (9, .02), (30, .0004)):
        near += w * cv2.GaussianBlur(f * solid[..., None], (0, 0), sigma); reach += w * cv2.GaussianBlur(solid, (0, 0), sigma)
    near = (near + 1e-7 * np.array([240, 233, 230])) / (reach + 1e-7)[..., None]
    f = f * solid[..., None] + near * (1 - solid[..., None])
    spill = np.clip(np.minimum(f[..., 0], f[..., 2]) - f[..., 1], 0, None)
    f[..., 1] += spill * .75; f[..., 0] -= spill * .25; f[..., 2] -= spill * .25
    f = np.clip(f + (f.mean(2, keepdims=True) - f) * .35, 0, 255)
    a = np.clip((a - .1) / .85, 0, 1)
    if name == 'bank':  # it runs up to the picture's border: let it thin out there
        far = lambda n: np.minimum(np.arange(n), np.arange(n)[::-1])
        soft = lambda v, k0, k1: np.clip((v - k0) / (k1 - k0), 0, 1) ** 1.5
        a = a * soft(far(a.shape[1]), 45, 190)[None] * soft(np.arange(a.shape[0])[::-1], 85, 190)[:, None]
    return np.dstack([f, a * 255]).clip(0, 255)


def save(rgba, name, width):
    ys, xs = np.where(rgba[..., 3] > 6)
    c = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32)
    al = c[..., 3:] / 255
    pre = cv2.resize(np.dstack([c[..., :3] * al, al * 255]), (width, round(width * c.shape[0] / c.shape[1])), interpolation=cv2.INTER_CUBIC).clip(0, 255)
    al = pre[..., 3:] / 255
    im = Image.fromarray(np.dstack([(pre[..., :3] / np.maximum(al, .004)).clip(0, 255), pre[..., 3]]).astype(np.uint8))
    im.save(f'{out}/{name}.webp', quality=82, alpha_quality=85, method=4)
    print(name, im.size)
    return im


sheet = key('sheet')
cut = {'cloud-a': (0, 525, 0, 350, 900), 'cloud-b': (530, 900, 0, 350, 760), 'wisp-a': (900, 1344, 90, 270, 760), 'cloud-c': (0, 525, 380, 720, 900), 'cloud-d': (530, 903, 380, 720, 760), 'wisp-b': (903, 1344, 450, 600, 760)}
made = [save(sheet[y0:y1, x0:x1], n, w) for n, (x0, x1, y0, y1, w) in cut.items()] + [save(key('bank'), 'bank', 1920)]
if len(sys.argv) > 3:
    t = Image.new('RGBA', (1600, 1100), (40, 90, 70, 255)); x = y = 0
    for im in made[:6]:
        im = im.resize((520, round(520 * im.height / im.width))); t.alpha_composite(im, (x, y)); x += 535
        if x > 1500: x = 0; y += 260
    im = made[6].resize((1000, round(1000 * made[6].height / 1920))); t.alpha_composite(im, (200, 540)); t.convert('RGB').save(sys.argv[3])
