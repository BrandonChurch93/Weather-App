#!/usr/bin/env python3
# lump-picture.py <still with the lump> <still without it> <out .ts>: bakes the picture of the Now sculpture's lump of vapour
# (LAB; kit/FAULTS.md row 610; the lead's D1451) for src/world/land/lump-picture.ts. The two stills are one build's frames
# either side of the half of Now to Places under rain on iPad 1194x834 at 1 (frame 120 holds the lump, frame 121 the bare sky).
# In the box x 160 to 400, y 340 to 500 the lump is where the two differ; at each corner of a grid 2 px apart the picture keeps
# how far the lump covers the sky there and how pale it is there, each as one of 64 steps. The place of the grid is told in the
# body's own measures (FITTED by a render of the lab against the first still: middle 105, 81 px of the crop; half width 98 px,
# half height 58 px).
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

BOX = (160, 340, 400, 500); MID = (105.0, 81.0); HALF = (98.0, 58.0); STEP = 2
CUT = 20          # a channel's difference over which a px is the lump's (the sky itself steps by about 13 at the half)
LAW = ((104.1, 0.4378), (104.5, 0.4320), (104.6, 0.4223))  # px = a * light^g a channel, FITTED by a render of the lab (916 corners wholly the lump's; off by 3.7 of 255, one standard deviation)
CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

def crop(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(float)[BOX[1]:BOX[3], BOX[0]:BOX[2]]

def main():
    lump, bare, out = crop(sys.argv[1]), crop(sys.argv[2]), sys.argv[3]
    there = np.abs(lump - bare).max(axis=2) > CUT
    there = nd.binary_fill_holes(nd.binary_closing(there, iterations=2))
    lab, n = nd.label(there)
    if n > 1:  # the lump is the largest piece; a wisp of sky that moved is not it
        sizes = nd.sum(there, lab, range(1, n + 1)); there = lab == 1 + int(np.argmax(sizes))
    cover = nd.gaussian_filter(there.astype(float), 0.8)
    light = np.stack([(nd.gaussian_filter(lump[..., c], 0.5) / LAW[c][0]) ** (1 / LAW[c][1]) for c in range(3)], axis=2)
    inside = light[there]
    dark, pale = np.percentile(inside, 0.3, axis=0), np.percentile(inside, 99.8, axis=0)
    tone = np.clip(((light - dark) / (pale - dark)).mean(axis=2), 0, 1)
    ys, xs = np.where(cover > 0.02)
    x0, x1, y0, y1 = xs.min() - STEP, xs.max() + STEP, ys.min() - STEP, ys.max() + STEP
    cols, rows = int(np.ceil((x1 - x0) / STEP)) + 1, int(np.ceil((y1 - y0) / STEP)) + 1
    H, W = cover.shape
    def at(a, i, j):
        x, y = x0 + i * STEP, y0 + j * STEP
        return float(a[y, x]) if 0 <= x < W and 0 <= y < H else 0.0
    cov = ''.join(CHARS[int(round(63 * (at(cover, i, j) if at(cover, i, j) > 0.02 else 0)))] for j in range(rows) for i in range(cols))
    ton = ''.join(CHARS[int(round(63 * at(tone, i, j)))] for j in range(rows) for i in range(cols))
    r3 = lambda v: [round(float(x), 3) for x in v]
    text = f"""// THE LUMP'S PICTURE (LAB; kit/FAULTS.md row 610; the lead's D1451): BAKED by scripts/land/lump-picture.py, not written by hand.
// The Now sculpture's lump of vapour as main 14579702 draws it at the half of Now to Places under rain (iPad 1194x834 at 1,
// frame 120, the box x 160 to 400, y 340 to 500). A grid of `cols` by `rows` corners, `step` apart, the first at `left`, `top`
// (all in the body's own measures: a box one wide and one high about its middle, y up); at each corner, row by row from the
// top, one letter of 64: `cover`, how far the lump hides the sky there; `tone`, how pale it is there between `dark` and `pale`
// (the valleys' drawer's light). {int(there.sum())} px of the box are the lump's.
export const LUMP_PICTURE = {{
  cols: {cols}, rows: {rows},
  left: {round((x0 - MID[0]) / (2 * HALF[0]), 5)}, top: {round((MID[1] - y0) / (2 * HALF[1]), 5)},
  step: [{round(STEP / (2 * HALF[0]), 5)}, {round(STEP / (2 * HALF[1]), 5)}] as readonly [number, number],
  dark: {r3(dark)} as readonly [number, number, number], pale: {r3(pale)} as readonly [number, number, number],
  letters: '{CHARS}',
  cover: '{cov}',
  tone: '{ton}',
}} as const;
"""
    open(out, 'w').write(text)
    print('cols', cols, 'rows', rows, 'px of the lump', int(there.sum()), 'dark', r3(dark), 'pale', r3(pale), 'first corner px', x0, y0, 'bytes', len(text))

main()
