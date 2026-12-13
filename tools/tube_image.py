#!/usr/bin/env python3
"""Tonight's tube and its image on the sea, measured on a still of the Tonight page (fault row 582, rulings D1143 and D1169).

Use:  python3 tools/tube_image.py cell <page.png> <utqiagvik|denver> <desktop|ipad|iphone> [ratio]
          the kept boxes for that place and layout (CSS px, times the ratio); prints the tube's and the image's
          band, crest and p99, and PASS when the image is at or under the tube in all three, else OVER.
      python3 tools/tube_image.py band <page.png> <tube y0> <tube y1> <image y0> <image y1> <window> [x0 x1]
          the same measure on boxes given in the picture's own px.
      python3 tools/tube_image.py wide <page.png> <y0> <y1> <pink x0> <pink x1> <blue x0> <blue x1>
          the widths of the image's pink and blue stretches, in the picture's own px.

band:  in each column the brightest window's mean luma (the window about the tube's own thickness, 30 CSS px, the
       same for both boxes), then the median over the columns.
crest: the median over the columns of each column's brightest px.  p99: the box's 99th percentile of luma.
wide:  signal = red less blue (pink stretch), blue less red (blue stretch), 8-bit, smoothed over 5 rows; in each
       column the count of rows at or over half way from the column's median to its peak; columns whose peak
       stands under 12 over the median are left out; the median of the counts.

The boxes (CSS px: tube y0 y1, image y0 y1, x0 x1), read off by eye on gridded stills of the page:
  Utqiagvik, live (the tube lies flat): Desktop 515 595 596 670, all columns; iPad 495 565 566 700, all;
      iPhone 500 596 598 775, all.
  Denver, time=20:00, 21:00, 23:00 (the tube's low reach, clear of the hour icons and of their images):
      Desktop 515 592 596 665, x 450 to 850; iPad 490 562 566 645, x 400 to 760; iPhone 525 592 600 725, x 80 to 250.
A still is the Tonight page at rest (frame 120 or the live page after it settles), at the layout's CSS size times
the ratio: Desktop 1408x792, iPad 1194x834, iPhone 393x852.
"""
import sys
import numpy as np
from PIL import Image

BOXES = {
    ('utqiagvik', 'desktop'): (515, 595, 596, 670, 0, 1408), ('utqiagvik', 'ipad'): (495, 565, 566, 700, 0, 1194),
    ('utqiagvik', 'iphone'): (500, 596, 598, 775, 0, 393),
    ('denver', 'desktop'): (515, 592, 596, 665, 450, 850), ('denver', 'ipad'): (490, 562, 566, 645, 400, 760),
    ('denver', 'iphone'): (525, 592, 600, 725, 80, 250),
}
WINDOW = 30


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(float)


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def measure(box, window):
    c = np.cumsum(np.vstack([np.zeros((1, box.shape[1])), box]), axis=0)
    w = (c[window:] - c[:-window]) / window
    return (np.median(w.max(axis=0)), np.median(box.max(axis=0)), np.percentile(box, 99))


def band(path, t0, t1, i0, i1, window, x0=None, x1=None):
    L = luma(rgb(path))
    x0, x1 = (0, L.shape[1]) if x0 is None else (x0, x1)
    tm, im = measure(L[t0:t1, x0:x1], window), measure(L[i0:i1, x0:x1], window)
    ok = all(i <= t for i, t in zip(im, tm))
    print('tube band %.0f crest %.0f p99 %.0f | image band %.0f crest %.0f p99 %.0f | %s' % (tm + im + ('PASS' if ok else 'OVER',)))
    return ok


def wide(path, y0, y1, p0, p1, b0, b1):
    a = rgb(path)

    def width(S):
        k = np.ones(5) / 5
        S = np.apply_along_axis(lambda col: np.convolve(col, k, 'same'), 0, S)
        base, peak = np.median(S, axis=0), S.max(axis=0)
        keep = (peak - base) >= 12
        w = (S >= base + 0.5 * (peak - base)).sum(axis=0)[keep]
        return (np.median(w) if w.size else 0, int(keep.sum()), S.shape[1])

    P, B = a[y0:y1, p0:p1], a[y0:y1, b0:b1]
    print('pink width %d px (%d of %d columns) | blue width %d px (%d of %d columns)' % (width(P[..., 0] - P[..., 2]) + width(B[..., 2] - B[..., 0])))


def main(argv):
    if len(argv) >= 5 and argv[1] == 'cell':
        r = int(argv[5]) if len(argv) > 5 else 1
        t0, t1, i0, i1, x0, x1 = (v * r for v in BOXES[(argv[3], argv[4])])
        return 0 if band(argv[2], t0, t1, i0, i1, WINDOW * r, x0, x1) else 1
    if len(argv) >= 8 and argv[1] == 'band':
        n = [int(v) for v in argv[3:]]
        return 0 if band(argv[2], *n) else 1
    if len(argv) == 9 and argv[1] == 'wide':
        wide(argv[2], *[int(v) for v in argv[3:]])
        return 0
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv))
