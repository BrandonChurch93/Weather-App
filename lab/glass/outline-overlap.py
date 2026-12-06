#!/usr/bin/env python3
# python3 lab/glass/outline-overlap.py <mask.png> [<mask.png> ...]
# The large cloud's outline against the approved picture's (the First look's fault 65). A mask is a still drawn with
# diag=layer-glass (node lab/glass/arc-still.mjs out=<mask.png> frame=240 size=desktop diag=layer-glass ui=0): what is
# not black is the glass. The approved outline is a trace BY EYE of the approved close-up (references/approved/
# showcases, Rain With a Rainbow), 42 points, in that picture's pixels; it is a reading, not a measurement of glass.
# Both silhouettes are fitted to one width and set on one left edge and one lowest point, then read:
#   overlap: the shared area over the joined area (1: the same shape);
#   wide: width over height;
#   crevices: the area of the notches between lobes narrower than 5 % of the width, over the silhouette's area
#     (closing by a square of CLOSE cells; 0: an outline with no narrow notch).
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GRID = 800           # the fitted width, cells
CLOSE = 20           # cells (2.5 % of the width): a crevice narrower than twice this is closed and counted
LIT = 30             # sum of the three channels over which a mask's pixel is glass
BELOW_ROW = 1100     # rows of a desktop mask under this are the small bodies' and the water's, left out
TRACE_CROP = (500, 60, 1.5)  # the trace was read off a crop: left, top, scale back to the picture's pixels
TRACE = [(205, 440), (215, 380), (245, 325), (290, 295), (340, 283), (372, 272), (385, 225), (410, 160), (460, 105),
         (520, 80), (575, 75), (630, 85), (690, 120), (730, 165), (748, 198), (790, 172), (830, 170), (880, 185),
         (920, 220), (945, 270), (948, 318), (990, 325), (1040, 350), (1075, 395), (1090, 440), (1080, 500),
         (1050, 545), (1000, 570), (940, 572), (900, 590), (840, 603), (760, 600), (680, 598), (600, 590), (520, 575),
         (440, 560), (380, 560), (320, 562), (260, 540), (220, 495)]


def fitted(mask):
    ys, xs = np.where(mask)
    x0, x1, y1 = xs.min(), xs.max(), ys.max()
    scale = GRID / (x1 - x0 + 1)
    height = int(GRID * 0.9)
    out = Image.fromarray((mask[:, x0:x1 + 1] * 255).astype(np.uint8)).resize((GRID, max(1, round(mask.shape[0] * scale))), Image.BILINEAR)
    arr = np.array(out) > 127
    low = round((y1 + 1) * scale)
    canvas = np.zeros((height, GRID), bool)
    take = min(height, low)
    canvas[height - take:, :] = arr[low - take:low, :]
    return canvas


def read(shape):
    ys, xs = np.where(shape)
    im = Image.fromarray((shape * 255).astype(np.uint8))
    pad = Image.new('L', (im.width + 4 * CLOSE, im.height + 4 * CLOSE), 0)
    pad.paste(im, (2 * CLOSE, 2 * CLOSE))
    closed = np.array(pad.filter(ImageFilter.MaxFilter(2 * CLOSE + 1)).filter(ImageFilter.MinFilter(2 * CLOSE + 1))) > 127
    return (xs.max() - xs.min() + 1) / (ys.max() - ys.min() + 1), (closed.sum() - shape.sum()) / shape.sum()


def approved():
    left, top, scale = TRACE_CROP
    pts = [(left + x * scale, top + y * scale) for x, y in TRACE]
    im = Image.new('L', (2816, 1584), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    return fitted(np.array(im) > 127)


if __name__ == '__main__':
    ref = approved()
    wide, crevices = read(ref)
    print(f'approved (trace by eye): wide {wide:.2f}, crevices {crevices * 100:.2f} %')
    for path in sys.argv[1:]:
        m = np.array(Image.open(path).convert('RGB')).astype(int).sum(2) > LIT
        m[BELOW_ROW:] = False
        shape = fitted(m)
        wide, crevices = read(shape)
        overlap = (shape & ref).sum() / (shape | ref).sum()
        print(f'{path}: overlap {overlap:.3f}, wide {wide:.2f}, crevices {crevices * 100:.2f} %')
