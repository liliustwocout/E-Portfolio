"""Straighten the photos of the certificates and cover their private fields.

usage: python scripts/art/certificates.py <jlpt|toeic|innoworks> <photo> <out.webp>
Covers are solid, never a blur (a blur can be undone).
"""
import sys

import cv2
import numpy as np
from PIL import Image

CERTS = {
    # size of the result; corners of the sheet in the photo (top left, top right, bottom right, bottom left); cover colour (BGR); covered boxes
    'jlpt': ((1000, 1414), [[28, 0], [1070, 48], [1058, 1500], [14, 1498]], (74, 96, 122), [
        (284, 546, 408, 582),  # date of birth
        (40, 1436, 168, 1468), (820, 1432, 1004, 1466),  # certificate and registration numbers
    ]),
    'toeic': ((1600, 850), [[0, 0], [1602, 0], [1602, 851], [0, 851]], (62, 112, 158), [
        (66, 250, 304, 556),  # portrait
        (334, 230, 600, 266),  # name
        (334, 344, 540, 380), (704, 344, 848, 377),  # ID number, date of birth
        (338, 497, 500, 531), (704, 494, 848, 529),  # test date, valid until
        (1455, 742, 1562, 774),  # form number
    ]),
    'innoworks': ((1400, 990), [[17, 649], [1092, 701], [1106, 1447], [1, 1447]], None, []),
}

(W, H), sheet, cover, private = CERTS[sys.argv[1]]
photo = cv2.cvtColor(np.array(Image.open(sys.argv[2]).convert('RGB')), cv2.COLOR_RGB2BGR)
for x0, y0, x1, y1 in private:
    cv2.rectangle(photo, (x0, y0), (x1, y1), cover, -1)
to = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
flat = cv2.warpPerspective(photo, cv2.getPerspectiveTransform(np.float32(sheet), to), (W, H), flags=cv2.INTER_CUBIC)
Image.fromarray(cv2.cvtColor(flat, cv2.COLOR_BGR2RGB)).save(sys.argv[3], quality=86, method=6)
