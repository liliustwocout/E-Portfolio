"""Key the magenta backdrop out of the G6 lantern string → cropped transparent PNG (x2).

python scripts/art/key_lanterns.py <in.jpg> <out.png>
"""
import sys
import cv2
import numpy as np

img = cv2.imread(sys.argv[1])
img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
b, g, r = cv2.split(img)
mag = np.minimum(r, b) - g  # backdrop ≈ 255, lanterns/rope ≤ ~20
alpha = np.clip((150 - mag) / (150 - 30), 0, 1)
spill = np.maximum(mag, 0)  # pull magenta fringe and glow back to neutral
r2, b2 = r - spill * .85, b - spill * .85
alpha[mag > 150] = 0
out = cv2.merge([b2, g, r2, alpha * 255]).clip(0, 255).astype(np.uint8)
ys = np.where((alpha > .5).any(1))[0]
out = out[max(ys[0] - 6, 0):ys[-1] + 7]
cv2.imwrite(sys.argv[2], out)
print(out.shape)
