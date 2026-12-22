"""Cuts the S01 passengers out of their magenta frame sheets into one alpha sprite strip per move.
raw/<name>_<n>.jpg (grids of video frames) -> public/media/img/P1/<name>-{idle,act}.webp + src/content/passengers.json
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT, META = sys.argv[1:4]
COLS = 6
# grid of a sheet, frames of the greeting, painting-space box of the seated figure (1344 px wide painting)
WHO = {
    'shiba': dict(grid=(5, 256, 329), act=(0, 24), n=30, at=(174, 322, 613)),
    'fox': dict(grid=(4, 320, 306), act=(0, 30), n=32, at=(391, 544, 615)),
    'cat': dict(grid=(5, 256, 329), act=(2, 24), n=30, at=(622, 751, 614)),
    'robot': dict(grid=(4, 320, 340), act=(1, 32), n=32, at=(811, 974, 652)),
    'penguin': dict(grid=(5, 256, 329), act=(0, 30), n=30, at=(1035, 1176, 609)),
}
SCALE = {'shiba': 340 / 256, 'cat': 340 / 256, 'penguin': 340 / 256, 'fox': 450 / 320, 'robot': 470 / 320}  # video px per cell px
GROUP = {'shiba': 1.18, 'cat': 1.18, 'penguin': 1.18, 'fox': 1.25, 'robot': 1.25}
FIX = {4: 0, 5: 1, 8: 2, 9: 3, 15: 4, 16: 5, 27: 6, 28: 7, 3: 8, 10: 9, 14: 10, 17: 11, 22: 12, 23: 13, 29: 14}  # robot frames taken again with more room on the left (30 video px)


def key(rgb):
    c = rgb.astype(float)
    bg = np.array([250, 14, 234.0])
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]
    a = 1 - np.clip((m - 22) / (185 - 22), 0, 1)
    lab, n = nd.label(a > .28)
    if n:
        ids = range(1, n + 1)
        size, mean = nd.sum(a > .28, lab, ids), nd.mean(a, lab, ids)
        big = int(np.argmax(size)) + 1
        keep = [i for i in ids if i == big or (size[i - 1] > 45 and mean[i - 1] > .55)]
        a = a * nd.binary_dilation(np.isin(lab, keep), iterations=2)
    f = np.where(a[..., None] > .02, (c - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .02), 0)
    f = np.clip(f, 0, 255)
    spill = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]  # what is left of the magenta on the outline
    edge = (a < .97)[..., None]
    f = np.where(edge, f - np.clip(spill, 0, None)[..., None] * [1, 0, 1], f)
    return np.dstack([np.clip(f, 0, 255), a * 255]).astype('uint8')


def cells(path, grid):
    cols, w, h = grid
    im = np.array(Image.open(path).convert('RGB'))
    return [im[r * h:(r + 1) * h - 1, c * w:(c + 1) * w] for r in range(2) for c in range(cols)]


os.makedirs(OUT, exist_ok=True)
meta = {}
for name, d in WHO.items():
    cols, w, h = d['grid']
    raw = [c for i in range(20) if os.path.exists(f'{SRC}/{name}_{i}.jpg') for c in cells(f'{SRC}/{name}_{i}.jpg', d['grid'])]
    pad = 0
    if name == 'robot':
        pad = 21  # 30 video px
        fix = cells(f'{SRC}/robotfix_0.jpg', d['grid']) + cells(f'{SRC}/robotfix_1.jpg', d['grid'])
        wide = lambda c, l, r: np.dstack([np.pad(c[..., k], ((0, 0), (l, r)), constant_values=v) for k, v in enumerate((250, 14, 234))])
        raw = [wide(c, pad, 0) if i not in FIX else wide(fix[FIX[i]], 0, pad) for i, c in enumerate(raw)]
        w += pad
    fr = [key(c) for c in raw]
    act, idle = fr[d['act'][0]:d['act'][1]], fr[d['n']:]
    ys, xs = np.where(fr[0][..., 3] > 128)
    u = SCALE[name] / .952 / GROUP[name] * .585  # painting px per cell px
    x0, x1, base = d['at']
    left = (x0 + x1) / 2 - (xs.min() + xs.max()) / 2 * u
    H = h - 1
    for move, fs in (('idle', idle), ('act', act)):
        rows = -(-len(fs) // COLS)
        s = Image.new('RGBA', (COLS * w, rows * H))
        for i, f in enumerate(fs):
            s.paste(Image.fromarray(f), (i % COLS * w, i // COLS * H))
        s.save(f'{OUT}/{name}-{move}.webp', quality=72, alpha_quality=80, method=4)
    Image.fromarray(fr[0]).save(f'{OUT}/{name}.webp', quality=86, method=6)
    meta[name] = dict(w=w, h=H, cols=COLS, idle=len(idle), act=len(act),
                      left=round(left / 13.44, 2), width=round(w * u / 13.44, 2), foot=round((H - ys.max()) / H, 4), base=round(base / 7.56, 2),
                      mid=round((xs.min() + xs.max()) / 2 / w, 3))
    print(name, meta[name], [os.path.getsize(f'{OUT}/{name}-{m}.webp') // 1024 for m in ('idle', 'act')])
json.dump(meta, open(META, 'w'), indent=1)
