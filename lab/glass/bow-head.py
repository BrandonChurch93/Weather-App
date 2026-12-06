#!/usr/bin/env python3
# python3 lab/glass/bow-head.py <folder of lab/glass/bow-proof.mjs with cases cue2,wait, the whole drawing, glow on>
# The size of the bow's head on the whole drawing (the lead's ruling of Dec 5, 2026, 6:22 PM MT on MOTION 3.6, "a point
# of white-gold light", "about 1.5 times the band's width"). The head's rise is the frame's luminance over the same
# frame with the bow waiting (the ground beside it). Its peak is taken within the head's reach of the lit end; its
# width is that of the pixels at or over half that peak that hang together with it: their reach ACROSS the circle
# (along the radius) and ALONG it (along the middle line at the lit end). The ruling: across is HEAD_BAND_WIDTHS band widths within
# WITHIN either way, and along is not longer than the band is wide. The colour at the peak and at the half-peak ring
# is printed, for "the core white, the fall-off gold".
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ni

HEAD_BAND_WIDTHS = 1.5  # across the circle, in band widths
WITHIN = 0.25           # either way
ALONG_AT_MOST = 1.0     # along the circle, in band widths

folder = Path(sys.argv[1])
record = json.loads((folder / 'record.json').read_text())
read = lambda name: np.asarray(Image.open(folder / name).convert('RGB')).astype(float)
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
for frame in sorted(int(k.split('-')[1]) for k in record if k.startswith('cue2-')):
    bow = record[f'cue2-{frame}'].get('bow')
    if not bow or not (0 < bow['lit'] < 1) or not (folder / f'wait-{frame:03d}.png').exists(): continue
    cue, wait = read(f'cue2-{frame:03d}.png'), read(f'wait-{frame:03d}.png')
    size = record[f'cue2-{frame}'].get('renderSize') or [cue.shape[1], cue.shape[0]]
    k = cue.shape[1] / size[0]
    band = 2 * bow['bandHalfPx'] * k
    middle = np.array(bow['middlePx']) * k; front = np.array(bow['frontPx']) * k
    i = int(np.argmin(np.hypot(*(middle - front).T))); a, b = middle[max(i - 1, 0)], middle[min(i + 1, len(middle) - 1)]
    along = (b - a) / np.hypot(*(b - a)); across = np.array([-along[1], along[0]])
    rise = ni.gaussian_filter(lum(cue) - lum(wait), 0.7)
    reach = int(2 * band)
    x0, y0 = int(front[0]), int(front[1])
    box = rise[max(y0 - reach, 0):y0 + reach, max(x0 - reach, 0):x0 + reach]
    py, px = np.unravel_index(int(np.argmax(box)), box.shape); peak_at = np.array([max(x0 - reach, 0) + px, max(y0 - reach, 0) + py], float)
    peak = float(box.max()); half = peak / 2
    # the head at half its peak: the pixels at or over it that hang together with the peak, inside the box
    lab, _ = ni.label(box >= half); ys, xs = np.nonzero(lab == lab[py, px])
    rel = np.c_[xs + max(x0 - reach, 0), ys + max(y0 - reach, 0)] - front
    pa, pl = rel @ across, rel @ along
    wa, wl, l0, l1 = pa.max() - pa.min() + 1, pl.max() - pl.min() + 1, pl.min(), pl.max()
    edge_px = np.argsort(np.abs(pa))[-8:]
    ring = [cue[ys[i] + max(y0 - reach, 0), xs[i] + max(x0 - reach, 0)] for i in edge_px]
    ok = abs(wa / band - HEAD_BAND_WIDTHS) <= WITHIN and wl / band <= ALONG_AT_MOST
    print(f'frame {frame}: band {band:.1f} px; the head\'s peak {peak:.0f} of 255 over the ground, {np.hypot(*(peak_at - front)):.1f} px from the lit end; '
          f'at half its peak ACROSS the circle {wa:.1f} px = {wa / band:.2f} band widths (asked {HEAD_BAND_WIDTHS} within {WITHIN}), ALONG it {wl:.1f} px = {wl / band:.2f} '
          f'(asked at most {ALONG_AT_MOST}, {l0:+.0f} behind to {l1:+.0f} ahead); colour at the peak {cue[int(peak_at[1]), int(peak_at[0])].astype(int).tolist()}, '
          f'at half peak {np.mean(ring, axis=0).round().astype(int).tolist()}: {"as ruled" if ok else "NOT as ruled"}')
