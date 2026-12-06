#!/usr/bin/env python3
# python3 lab/glass/bow-launch.py <folder of lab/glass/bow-proof.mjs with cases cue2,wait> [glass=<layer-glass still>]
# The launch of bow.shoot read from drawn frames (kit/spec/MOTION.md section 11). A pixel of the bow is LIT when the
# frame with the bow differs from the same frame with the bow waiting by more than LIT_OVER of 255 in a channel.
# For each frame: the count of lit pixels; at the launch frame the distance of the nearest and the farthest lit
# pixel from where the middle line passes behind the edge of the glass (the place the pipeline found, info().bow);
# and how many lit pixels lie outside the band the test allows. By the lead's ruling of Dec 5, 2026, 5:51 PM MT the
# count leaves out the glass's own image of the bow (pixels inside the glass's silhouette, when glass= is given) and
# the water's (rows under the bow's end), the head's pixels may stand HEAD_REACH_BAND_WIDTHS band widths wide on the circle (the reach of its bell, the ruling of 7:33 PM MT)
# plus MARGIN_PX, and the band behind the head the band plus MARGIN_PX.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

LIT_OVER = 8          # of 255, in any channel
MARGIN_PX = 2         # section 11: every lit pixel within 2 px of the band (CSS px; a still's own px times its ratio)
HEAD_REACH_BAND_WIDTHS = 2.2  # the head's own bell may reach this far across the circle (3.6's 1.5 is its width at a tenth of its peak)
GLASS_OVER = 6        # of 255: a pixel of the layer-glass still brighter than this is glass
GLASS_GROW_PX = 1     # the silhouette is taken this much wider: the outline's own pixels are part glass, and darker than GLASS_OVER

folder = Path(sys.argv[1])
more = dict(a.split('=') for a in sys.argv[2:])
record = json.loads((folder / 'record.json').read_text())
read = lambda name: np.asarray(Image.open(folder / name).convert('RGB')).astype(int)
glass = None
if 'glass' in more:
    glass = np.asarray(Image.open(more['glass']).convert('RGB')).max(axis=2) > GLASS_OVER
    grown = glass.copy()
    for dy in range(-GLASS_GROW_PX, GLASS_GROW_PX + 1):
        for dx in range(-GLASS_GROW_PX, GLASS_GROW_PX + 1):
            grown |= np.roll(np.roll(glass, dy, axis=0), dx, axis=1)
    glass = grown
frames = sorted(int(k.split('-')[1]) for k in record if k.startswith('cue2-'))
before = None
for frame in frames:
    cue, wait = read(f'cue2-{frame:03d}.png'), read(f'wait-{frame:03d}.png')
    lit = np.abs(cue - wait).max(axis=2) > LIT_OVER
    bow = record[f'cue2-{frame}'].get('bow')
    size = record[f'cue2-{frame}'].get('renderSize') or [cue.shape[1], cue.shape[0]]
    k = cue.shape[1] / size[0]            # still px per drawn px
    css = cue.shape[1] / float(more.get('cssWidth', cue.shape[1] / 2))  # still px per CSS px
    mean = cue.mean() / 255
    line = f'frame {frame}: lit {int(lit.sum())} px, mean {mean:.4f}'
    if before is not None: line += f' ({100 * (mean / before - 1):+.2f} % on the frame before the launch)'
    else: before = mean
    if not bow or not lit.any():
        print(line); continue
    middle = np.array(bow['middlePx']) * k
    edge, front, end = (np.array(bow[n]) * k for n in ('edgePx', 'frontPx', 'endPx'))
    ys, xs = np.nonzero(lit)
    own = np.ones(len(xs), bool)
    if glass is not None: own &= ~glass[ys, xs]
    own &= ys + 0.5 <= end[1]             # the water's image stands under the bow's end
    px = np.c_[xs + 0.5, ys + 0.5][own]
    line += f', the bow\'s own {len(px)} px (lit {bow["lit"]:.4f})'
    if len(px):
        # distance from the middle line (a polyline of the drawn circle) and from the lit end
        seg_a, seg_b = middle[:-1], middle[1:]
        d = np.full(len(px), 1e9)
        for a, b in zip(seg_a, seg_b):
            ab = b - a; t = np.clip(((px - a) @ ab) / (ab @ ab), 0, 1)
            d = np.minimum(d, np.hypot(*(px - (a + t[:, None] * ab)).T))
        to_front = np.hypot(*(px - front).T)
        head_reach = bow['headReachPx'] * k   # the head's own bell: half of HEAD_REACH_BAND_WIDTHS band widths
        is_head = to_front <= head_reach + MARGIN_PX * css
        allowed = np.where(is_head, HEAD_REACH_BAND_WIDTHS * bow['bandHalfPx'] * k, bow['bandHalfPx'] * k) + MARGIN_PX * css
        out = d > allowed
        line += f', outside the band allowed {int(out.sum())} px (worst {float((d - allowed).max()):+.1f} px)'
        if bow['lit'] == 0:
            to_edge = np.hypot(*(px - edge).T)
            line += f'; from the launch\'s place {edge.round(1).tolist()}: nearest {to_edge.min():.2f} px, farthest {to_edge.max():.2f} px (still px; {css:.0f} to a CSS px)'
    print(line)
