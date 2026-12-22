"""Remove the visible Gemini sparkle from a clip generated for this site (reverse alpha blend).

python scripts/art/clean_clip_logo.py <in.mp4> <out.mp4> [--box x,y,w,h] [--alpha alpha.npz] [--save-alpha alpha.npz]

The sparkle is a fixed overlay: marked = a*L + (1-a)*orig. `orig` under it is guessed by inpainting
each frame, then a and L are fitted per pixel over all frames, so moving scenery averages out.
Does not touch SynthID, the invisible watermark. AI origin is stated in public/media/CREDITS.md.
"""
import argparse, subprocess
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--box', default='1126,566,68,68')
ap.add_argument('--alpha'); ap.add_argument('--save-alpha')
a = ap.parse_args()
x, y, w, h = map(int, a.box.split(','))

cap = cv2.VideoCapture(a.src)
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
H, W = frames[0].shape[:2]
roi = np.stack([f[y:y + h, x:x + w] for f in frames]).astype(np.float32)

if a.alpha:
    alpha = np.load(a.alpha)['alpha']
else:
    # Diamond-ish support, generous: everything the star can cover.
    yy, xx = np.mgrid[:h, :w]
    u, v = np.abs(xx - w / 2) / 27, np.abs(yy - h / 2) / 27
    support = ((np.sqrt(u) + np.sqrt(v)) < 1.12).astype(np.uint8) * 255
    support = cv2.dilate(support, np.ones((3, 3), np.uint8))
    guess = np.stack([cv2.inpaint(f[y:y + h, x:x + w], support, 5, cv2.INPAINT_TELEA) for f in frames]).astype(np.float32)
    m = roi.mean(-1).reshape(len(frames), -1); g = guess.mean(-1).reshape(len(frames), -1)
    # L is white (255): m - g = a (255 - g)  → least squares for a, per pixel.
    d = 255 - g
    alpha = ((m - g) * d).sum(0) / (d * d).sum(0)
    alpha = np.clip(alpha, 0, .95).reshape(h, w) * (support > 0)
    # The star is symmetric: average its 8 mirror images to cancel leftover scenery.
    sym = [alpha, alpha[::-1], alpha[:, ::-1], alpha[::-1, ::-1]]
    sym += [s.T for s in sym] if h == w else []
    alpha = np.median(sym, 0).astype(np.float32)
    alpha[alpha < .02] = 0
print(f'{len(frames)} frames, alpha max {alpha.max():.3f}, covered px {(alpha > .02).sum()}')
if a.save_alpha: np.savez(a.save_alpha, alpha=alpha)

A = alpha[None, ..., None]
fixed = np.clip((roi - A * 255) / (1 - A), 0, 255)
edge = cv2.dilate((np.abs(cv2.Laplacian(alpha, cv2.CV_32F, ksize=3)) > .12).astype(np.uint8), np.ones((2, 2), np.uint8)) * 255

enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                        '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', '-pix_fmt', 'yuv420p', a.dst], stdin=subprocess.PIPE)
for i, f in enumerate(frames):
    p = fixed[i].round().astype(np.uint8)
    f[y:y + h, x:x + w] = cv2.inpaint(p, edge, 2, cv2.INPAINT_TELEA)
    enc.stdin.write(f.tobytes())
enc.stdin.close(); enc.wait()
