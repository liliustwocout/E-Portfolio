"""Makes the moving cloud sea of S02: one opaque plate (sky + far ranges, the ridge painted out) and the mask of what may flow.

python scripts/art/cloud_flow.py <G2 dir> <mask preview.png>
-> <G2 dir>/sea-1920.webp, <G2 dir>/sea-flow.webp (R = how much a point flows)
"""
import sys
import cv2
import numpy as np
from PIL import Image

d, preview = sys.argv[1:3]
W, H = 1920, 1080
load = lambda n: np.array(Image.open(f'{d}/{n}-2688.webp').convert('RGBA').resize((W, H), Image.LANCZOS)).astype(np.float32)
sky, far, mid = load('sky'), load('far'), load('mid')
a = far[..., 3:] / 255
plate = sky[..., :3] * (1 - a) + far[..., :3] * a
# Behind the ridge the plate is only a blur. Close to its outline, continue the clouds from outside instead,
# so nothing dull shows when the ridge shifts or the clouds flow past it.
hole = ((a[..., 0] < .9) & (np.arange(H)[:, None] > H * .34)).astype(np.uint8)
hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
small = cv2.resize(plate.clip(0, 255).astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
fill = cv2.inpaint(small, cv2.resize(hole, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA)
near = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2)[..., None]
plate = plate * (1 - near) + cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC) * near

p = cv2.GaussianBlur(plate, (0, 0), 2)
r, g, b = p[..., 0], p[..., 1], p[..., 2]
light = p.mean(2)
rock = np.clip((g - r - 1) / 8, 0, 1) * np.clip((g - b + 6) / 10, 0, 1)  # green or grey-green
cloud = np.clip((light - 138) / 26, 0, 1) * (1 - rock)
y = np.arange(H)[:, None] / H
cloud = cloud * np.clip((y - .385) / .06, 0, 1)
# Shadowed folds inside the bank flow with it; small islands of rock are kept still by closing first, then opening.
m = cv2.morphologyEx((cloud > .4).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
m = np.maximum(m, hole * (y > .42)).astype(np.float32)
m = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)), (0, 0), 9)
m = np.maximum(m, np.clip((.31 - y) / .05, 0, 1) * np.ones((1, W)))  # the clouds high in the sky drift too
Image.fromarray(plate.clip(0, 255).astype(np.uint8)).save(f'{d}/sea-1920.webp', quality=88, method=5)
Image.fromarray((m * 255).astype(np.uint8)).resize((480, 270), Image.LANCZOS).save(f'{d}/sea-flow.webp', quality=90)
show = plate * (.35 + .65 * m[..., None])
Image.fromarray(np.vstack([plate, show]).clip(0, 255).astype(np.uint8)).resize((960, 1080)).save(preview)
