"""Split the approved G2 hero painting into parallax layers (sky, far, clouds, mid, fore).

Colour + geometry segmentation, tuned for G2 v1 (ridge above a sea of clouds):
  land   = saturated green/yellow-green connected to the bottom edge  → mid
  fore   = land in the bottom band, soft wavy top edge                → fore
  clouds = bright, low-saturation pixels below the horizon            → clouds
  far    = everything below the horizon that is not land              → far (clouds included, inpainted behind land)
  sky    = whole picture with land+clouds inpainted                   → sky (back plate, never shows holes)
python scripts/art/layer_hero.py <in.jpg> <out_dir> [--scale 2] [--debug]
"""
import argparse, os
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--scale', type=float, default=2.0)
ap.add_argument('--horizon', type=float, default=0.30, help='fraction of height where far ranges start')
ap.add_argument('--fore', type=float, default=0.84, help='fraction of height where the foreground band starts')
ap.add_argument('--debug', action='store_true')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)

img = cv2.imread(a.src)
img = cv2.resize(img, None, fx=a.scale, fy=a.scale, interpolation=cv2.INTER_LANCZOS4)
# light unsharp to keep painterly edges crisp after upscaling
img = cv2.addWeighted(img, 1.35, cv2.GaussianBlur(img, (0, 0), 2.0), -0.35, 0)
H, W = img.shape[:2]
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
h, s, v = [c.astype(np.int32) for c in cv2.split(hsv)]
yy = np.repeat(np.arange(H)[:, None], W, 1)

# --- land: green/yellow-green, saturated, connected to the bottom edge
# anything below the horizon that is neither cloud (bright, grey-white) nor sky blue
cloudish = (s < 75) & (v > 150)
skyish = (h >= 95) & (h <= 125) & (s >= 40) & (v > 150) & (yy < H * 0.36)
glow = ((h < 18) | (h > 140)) & (yy < H * 0.40)  # sunrise band at the horizon
land = (~cloudish & ~skyish & ~glow & (yy > H * a.horizon)).astype(np.uint8)
land = cv2.morphologyEx(land, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
land = cv2.morphologyEx(land, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
n, lab, stats, _ = cv2.connectedComponentsWithStats(land, 8)
keep = np.zeros_like(land)
for i in range(1, n):
    x, y, w, hh, area = stats[i]
    if y + hh >= H - 2 and area > 0.01 * W * H:
        keep[lab == i] = 1
# fill holes (paths, flowers, rocks inside the ridge)
inv = (1 - keep).astype(np.uint8)
n2, lab2, st2, _ = cv2.connectedComponentsWithStats(inv, 4)
for i in range(1, n2):
    x, y, w, hh, area = st2[i]
    if area < 0.008 * W * H and y > 0 and x > 0 and x + w < W:
        keep[lab2 == i] = 1
# back peak: its hazy, shaded left face reads as cloud — close it into the land there only
box = np.zeros_like(keep); box[int(H * .38):int(H * .53), int(W * .44):int(W * .64)] = 1
closed = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (81, 81)))
keep = keep | (closed & box)
land_mask = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.2)

# --- clouds: bright & desaturated below the horizon, outside land
cloud = ((s < 60) & (v > 170) & (yy > H * a.horizon)).astype(np.uint8)
cloud = cv2.morphologyEx(cloud, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
cloud_mask = cv2.GaussianBlur(cloud.astype(np.float32), (0, 0), 4) * (1 - land_mask)

# --- fore: bottom band of land with a soft, wavy top edge (never a straight seam)
xs = np.arange(W)
wave = H * a.fore + 0.02 * H * np.sin(xs / W * 9.0) + 0.012 * H * np.sin(xs / W * 23.0 + 1.3)
band = np.clip((yy - wave[None, :]) / (0.03 * H), 0, 1)
fore_mask = land_mask * band

# --- far: below horizon, not land (a soft top edge)
hz = np.clip((yy - H * (a.horizon - 0.04)) / (0.06 * H), 0, 1)
far_mask = hz * (1 - land_mask)

def inpaint(base, mask, r=9):
    m = (cv2.dilate((mask > 0.05).astype(np.uint8), np.ones((15, 15), np.uint8)) * 255)
    small = cv2.resize(base, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    ms = cv2.resize(m, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, ms, r, cv2.INPAINT_TELEA)
    filled = cv2.resize(filled, (W, H), interpolation=cv2.INTER_CUBIC)
    filled = cv2.GaussianBlur(filled, (0, 0), 3)
    k = (m > 0)[..., None]
    return np.where(k, filled, base)

sky_plate = inpaint(img, np.maximum(land_mask, (yy > H * 0.6).astype(np.float32) * 0))  # land removed
far_plate = sky_plate  # far shares the cleaned plate (land removed)
mid_plate = img        # mid keeps its own pixels; fore covers its lower band

def save(name, rgb, alpha):
    out = np.dstack([rgb, np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(a.out, f'{name}.png'), out)

save('sky', sky_plate, np.ones((H, W), np.float32))
save('far', far_plate, far_mask)
save('clouds', sky_plate, cloud_mask)
save('mid', mid_plate, land_mask)
save('fore', img, fore_mask)
if a.debug:
    dbg = img.copy()
    dbg[land_mask > 0.5] = (dbg[land_mask > 0.5] * 0.5 + np.array([0, 0, 255]) * 0.5).astype(np.uint8)
    dbg[fore_mask > 0.5] = (dbg[fore_mask > 0.5] * 0.5 + np.array([255, 0, 0]) * 0.5).astype(np.uint8)
    dbg[cloud_mask > 0.5] = (dbg[cloud_mask > 0.5] * 0.5 + np.array([0, 255, 255]) * 0.5).astype(np.uint8)
    cv2.imwrite(os.path.join(a.out, '_debug.jpg'), cv2.resize(dbg, (W // 2, H // 2)))
print(f'{W}x{H} -> {a.out}')
