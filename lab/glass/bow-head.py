#!/usr/bin/env python3
# python3 lab/glass/bow-head.py <folder of lab/glass/bow-proof.mjs with cases cue2,wait, the whole drawing, glow on>
# The size of the bow's head on the whole drawing (the lead's ruling of Dec 5, 2026, 7:33 PM MT on MOTION 3.6: "the
# head is white-gold and about 1.5 times the band's width", "a light in the rain, never a flash of the frame"). The
# head's rise is the frame's luminance over the same frame with the bow waiting (the ground beside it). Its peak is
# taken near the lit end. Its width ACROSS the circle (along the radius) is read at one TENTH of that peak and at
# HALF of it: the reach of the pixels at or over the level that hang together with the peak, within the head's own
# length along the circle (so the band behind it is not counted as head). The ruling: at a tenth of the peak it is
# HEAD_BAND_WIDTHS band widths within WITHIN either way; at half the peak HALF_FROM to HALF_TO; no rim: at the end of
# its reach across the circle (info's headReachPx, to either side of the lit end) the rise is under END_AT_MOST of the
# peak. ALONG the circle the head at half its peak is not longer than the band is wide. Where the water's line cuts
# the head (the last frames before the landing) the tenth-peak width is also given with the water's side left out:
# twice the reach on the side away from the bow's end. The colours at the peak and at the half peak are printed.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ni

HEAD_BAND_WIDTHS = 1.5  # across the circle at a tenth of the peak, in band widths
WITHIN = 0.15           # either way
HALF_FROM, HALF_TO = 0.7, 1.0  # across the circle at half the peak, in band widths
END_AT_MOST = 0.02      # the rise at the end of the reach, as a share of the peak
ALONG_AT_MOST = 1.0     # along the circle at half the peak, in band widths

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
    peak = float(box.max())
    ox, oy = max(x0 - reach, 0), max(y0 - reach, 0)
    def region(level):
        lab, _ = ni.label(box >= level); ys, xs = np.nonzero(lab == lab[py, px])
        rel = np.c_[xs + ox, ys + oy] - front
        return rel @ across, rel @ along, ys, xs
    pa, pl, ys, xs = region(peak / 2)
    wa, wl, l0, l1 = pa.max() - pa.min() + 1, pl.max() - pl.min() + 1, pl.min(), pl.max()
    ring = [cue[ys[i] + oy, xs[i] + ox] for i in np.argsort(np.abs(pa))[-8:]]
    ta, tl, _, _ = region(peak / 10)
    own = (tl >= l0) & (tl <= l1)         # the head's own length along the circle: the band behind it is not head
    wt = ta[own].max() - ta[own].min() + 1
    end = np.array(bow['endPx']) * k
    away_side = -1.0 if (end - front) @ across > 0 else 1.0   # the side of the head away from the bow's end (the water)
    dry = 2 * (away_side * ta[own]).max() + 1
    head_reach = bow['headReachPx'] * k
    at_end = max(rise[int(round(p[1])), int(round(p[0]))] for p in (front + across * head_reach, front - across * head_reach)
                 if 0 <= int(round(p[1])) < rise.shape[0] and 0 <= int(round(p[0])) < rise.shape[1])
    ok = abs(wt / band - HEAD_BAND_WIDTHS) <= WITHIN and HALF_FROM <= wa / band <= HALF_TO and at_end / peak < END_AT_MOST and wl / band <= ALONG_AT_MOST
    print(f'frame {frame}: band {band:.1f} px; the head\'s peak {peak:.0f} of 255 over the ground, {np.hypot(*(peak_at - front)):.1f} px from the lit end; '
          f'ACROSS the circle at a tenth of its peak {wt:.1f} px = {wt / band:.2f} band widths (asked {HEAD_BAND_WIDTHS} within {WITHIN}; with the water\'s side left out {dry / band:.2f}), '
          f'at half its peak {wa:.1f} px = {wa / band:.2f} (asked {HALF_FROM} to {HALF_TO}), at the end of its reach ({2 * head_reach / band:.2f} band widths) {100 * at_end / peak:.1f} % of the peak '
          f'(asked under {100 * END_AT_MOST:.0f} %); ALONG it at half peak {wl:.1f} px = {wl / band:.2f} '
          f'(at most {ALONG_AT_MOST}, {l0:+.0f} behind to {l1:+.0f} ahead); colour at the peak {cue[int(peak_at[1]), int(peak_at[0])].astype(int).tolist()}, '
          f'at half peak {np.mean(ring, axis=0).round().astype(int).tolist()}: {"as ruled" if ok else "NOT as ruled"}')
