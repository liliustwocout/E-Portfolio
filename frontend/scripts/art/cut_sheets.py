"""Cut the picture sheets of 22/12 (projects, events, milestone props, window, places) into site art.

python scripts/art/cut_sheets.py <captures dir> <out dir>
The captures dir holds overlapping tiles named <sheet>_<x>_<y>.jpg, x/y being the tile's offset in tile sizes.
"""
import glob, os, sys
import cv2
import numpy as np

src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)

def sheet(name, zoom):
    H, W = int(720 * zoom), int(1280 * zoom)
    page = np.zeros((H, W, 3), np.uint8)
    for f in sorted(glob.glob(f'{src}/{name}_*.jpg')):
        x, y = (float(v) for v in os.path.basename(f)[:-4].split('_')[-2:])
        t = cv2.imread(f); X, Y = int(x * 1280), int(y * 720)
        page[Y:Y + 720, X:X + 1280] = t
    return page

def star(img, cx, cy, r):
    """Paint over the generator's sparkle in the corner."""
    m = np.zeros(img.shape[:2], np.uint8)
    yy, xx = np.mgrid[:img.shape[0], :img.shape[1]]
    m[(np.sqrt(np.abs(xx - cx) / r) + np.sqrt(np.abs(yy - cy) / r)) < 1.1] = 255
    m[(np.abs(xx - cx) + np.abs(yy - cy)) < r * .55] = 255
    return cv2.inpaint(img, m, 5, cv2.INPAINT_TELEA)

def panels(page, cols, rows, names):
    white = (page.min(2) > 236)
    def runs(v, n):
        idx = np.where(v < .96)[0]; parts = np.split(idx, np.where(np.diff(idx) > 2)[0] + 1)
        parts = sorted((p for p in parts if len(p) > 60), key=lambda p: -len(p))[:n]
        return sorted((p[0], p[-1]) for p in parts)
    xs, ys = runs(white.mean(0), cols), runs(white.mean(1), rows)
    assert len(xs) == cols and len(ys) == rows, (xs, ys)
    cells = [page[y0 + 4:y1 - 3, x0 + 4:x1 - 3] for y0, y1 in ys for x0, x1 in xs]
    for n, c in zip(names, cells):
        cv2.imwrite(f'{out}/{n}.png', c); print(n, c.shape)

projects = sheet('projects', 1.5)
projects = star(projects, 640 + 1195, 360 + 634, 26)
panels(projects, 3, 3, ['billiard', 'estate', 'enose', 'mas', 'sign', 'devshare', 'quest', 'guoc', 'art'])
events = star(sheet('events', 1.5), 640 + 1195, 360 + 635, 32)
panels(events, 3, 2, ['class', 'team', 'demo-day', 'phenikaax', 'ai-studio', 'festival'])

props = sheet('props', 2)
b, g, r = cv2.split(props.astype(np.float32)); mag = np.minimum(r, b) - g
solid = (mag < 95).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(solid, np.ones((21, 21), np.uint8)))
row = lambda s: sum(s[1] + s[3] / 2 > y for y in (520, 960))
boxes = sorted((tuple(int(v) for v in s) for s in st[1:] if s[4] > 20000), key=lambda s: (row(s), s[0]))
x, y, w, h, _ = boxes[6]; x2, _, w2, h2, _ = boxes[7]  # the two medals are one prop
lab[(lab == lab[y + h // 2, x2 + w2 // 2])] = lab[y + h // 2, x + w // 2]
boxes[6:8] = [(x, y, x2 + w2 - x, max(h, h2), 0)]
names = ['school', 'label', 'medal', 'robot', 'daruma', 'cloud', 'medals', 'flask', 'globe', 'network', 'silver', 'house', 'gold', 'suitcase']
assert len(boxes) == len(names), boxes
for name, bx in zip(names, boxes):
    x, y, w, h = bx[:4]; c = props[y:y + h, x:x + w].astype(np.float32); c[lab[y:y + h, x:x + w] == 0] = (255, 0, 255)
    b, g, r = cv2.split(c); m = np.minimum(r, b) - g
    glow = False
    a = np.clip((230 - m) / 190, 0, 1) if glow else np.clip((150 - m) / 110, 0, 1)
    if not glow:
        s = (a > .5).astype(np.uint8)
        rim = s - cv2.erode(s, np.ones((3, 3), np.uint8), iterations=3) + (1 - s)
        a = np.minimum(a, cv2.GaussianBlur(cv2.erode(s, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8))
        sp = np.maximum(m, 0) * (rim > 0)
    else:
        sp = np.maximum(m, 0) * (a < .98)
    rgba = cv2.merge([b - sp, g, r - sp, a * 255]).clip(0, 255).astype(np.uint8)
    cv2.imwrite(f'{out}/{name}.png', rgba); print(name, w, h)

win = star(sheet('window', 2), 1280 + 1051, 720 + 491, 50).astype(np.float32)
b, g, r = cv2.split(win); key = g - np.maximum(r, b)
a = (1 - np.clip((key - 40) / 100, 0, 1)).astype(np.float32); a = cv2.erode(a, np.ones((3, 3)))
g2 = np.minimum(g, np.maximum(r, b) + 12 * (a > .9)).astype(np.float32)
cv2.imwrite(f'{out}/window.png', cv2.merge([b, g2, r, a * 255]).clip(0, 255).astype(np.uint8))
ys, xs = np.where(a < .1); print('pane', xs.min() / 2560, xs.max() / 2560, ys.min() / 1440, ys.max() / 1440)
for n in ('hagiang', 'tamdao', 'table'):
    p = f'{src}/{n}.jpg'
    if os.path.exists(p): cv2.imwrite(f'{out}/{n}.png', star(cv2.imread(p), 1155, 609, 26))
