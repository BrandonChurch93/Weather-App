#!/usr/bin/env python3
"""The sea's bands of a picture, measured from the horizon the picture itself shows.

Use:  python3 tools/sea_bands.py                      check: finds the approved close-up's horizon (row 1238) and
                                                      Desktop 01 Now's (row 984), exit 1 if it does not
      python3 tools/sea_bands.py <picture> [...]      for each picture: the horizon's row, the sea's L, a, b in four
                                                      bands under it (left and right), and the waves' measures

The horizon is never a constant here (kit/FAULTS.md 72: a wrong row put the "sea" bands in the picture's low sky).
It is read from the picture: in 24 column strips, the fall of L over 12 rows going down, each strip's share held
between 0 and 10 L, summed across the strips; the row of the largest sum between 30 and 90% of the height is the
horizon (one line across the whole width beats any local edge). Under 8 strips with a fall over 2 L there: failure.

The bands are shares of the frame's height under the horizon. Light: 0.4 to 2, 2 to 5, 5 to 10, 10 to 18%. Waves:
0.5 to 6, 6 to 12, 12 to 20%; for each, left (1 to 12% of the width) and right (90 to 99%): the standard deviation
of L less its mean over 65 px, the one-spacing share (per 16 px column, the share of the profile's power down the
rows in its strongest spacing, the peak and its two neighbours; even stripes read high) and that spacing in rows.
The run: how far across, in px, the waves stay like themselves (the first move across at which their likeness to
themselves falls under one half; long unbroken stripes read long, "160+" when it never falls within 160 px).

Two reads the eye agrees with (kit/FAULTS.md 72, iPhone: soft pink smears against crisp dark blue wavelets), given
for every wave band and box. Edge: the mean of the steepest tenth of the slopes of L (L per px, both ways), a crest's
edge; and that over the band's sd, which is how crisp the waves are whatever their depth (a smear reads low). Pink:
the share of pixels whose red is over their blue less PINK_MARGIN of 255, and the mean of red less blue.

A tall picture (iPhone: narrower than TALL_ASPECT of its height) has its horizon in the upper rows searched
(SEARCH_TALL: lower down the plates' row is a stronger line) and its own boxes that hold sea alone (TALL_BOXES):
beside the ring's foot left and right, and between the hours' words and the plates' row left and right.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from against import lab_of, load  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPROVED = os.path.join(ROOT, 'references', 'approved')
CHECKS = (
    (os.path.join(APPROVED, 'showcases', 'Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg'), 1238),
    (os.path.join(APPROVED, 'screens', 'desktop', 'Weather App - Desktop 01 Now - 2816x1584.png'), 984),
)
STRIPS = 24          # column strips across the width
FALL_ROWS = 12       # the fall of L is taken over this many rows
FALL_MOST = 10.0     # a strip's share of the sum is held under this many L
FALL_SEEN = 2.0      # a strip agrees when its own fall at the row is over this
AGREE_LEAST = 8      # strips that must agree
SEARCH = (0.3, 0.9)  # the rows searched, shares of the height
EDGE = (0.01, 0.99)  # the columns read, shares of the width
LEFT, RIGHT = (0.01, 0.12), (0.90, 0.99)
LIGHT_BANDS = ((0.004, 0.02), (0.02, 0.05), (0.05, 0.10), (0.10, 0.18))
WAVE_BANDS = ((0.005, 0.06), (0.06, 0.12), (0.12, 0.20))
MEAN_PX = 65         # the waves are L less its mean over this many pixels
COLUMN_PX = 16       # the width of one column of the one-spacing share
RUN_FALL = 0.5       # a stripe's run ends where the likeness of the waves to themselves moved across falls under this
RUN_STEP, RUN_MOST = 2, 160  # the moves across tried, in px
EDGE_SHARE = 0.10    # the steepest share of the slopes that is a crest's edge
PINK_MARGIN = 20     # a pixel is pink when its red is over its blue less this, of 255
TALL_ASPECT = 0.6    # a picture narrower than this share of its height is a tall one (iPhone)
SEARCH_TALL = (0.3, 0.7)  # the rows searched for a tall picture's horizon, shares of the height
# A tall picture's boxes of sea alone: name, the columns (shares of the width), the rows under the horizon (shares of the height).
TALL_BOXES = (
    ('foot left', (0.02, 0.20), (0.095, 0.130)),
    ('foot right', (0.72, 0.98), (0.100, 0.130)),
    ('low left', (0.02, 0.40), (0.140, 0.175)),
    ('low right', (0.60, 0.98), (0.140, 0.175)),
)


def horizon_row(lab):
    """The horizon's row and the count of strips that agree; raises ValueError when the picture shows none."""
    height, width = lab.shape[:2]
    search = SEARCH_TALL if width < TALL_ASPECT * height else SEARCH
    lo, hi = int(height * search[0]), int(height * search[1])
    falls = []
    for i in range(STRIPS):
        x0 = int(width * (EDGE[0] + (EDGE[1] - EDGE[0]) * i / STRIPS))
        x1 = int(width * (EDGE[0] + (EDGE[1] - EDGE[0]) * (i + 1) / STRIPS))
        col = lab[:, x0:x1, 0].mean(1)
        falls.append(np.clip(col[:-FALL_ROWS] - col[FALL_ROWS:], 0, FALL_MOST))
    falls = np.array(falls)
    row = lo + int(np.argmax(falls.sum(0)[lo:hi]))
    agree = int((falls[:, row] > FALL_SEEN).sum())
    if agree < AGREE_LEAST:
        raise ValueError('no horizon found: best row %d, %d of %d strips' % (row + FALL_ROWS // 2, agree, STRIPS))
    return row + FALL_ROWS // 2, agree


def box_mean(a, size):
    """The mean of a 2D array over a square of `size` pixels, edges held (two running sums)."""
    pad = size // 2
    p = np.pad(a, pad, mode='edge')
    c = np.cumsum(p, axis=0)
    p = (np.vstack([c[size - 1:size], c[size:] - c[:-size]])) / size
    c = np.cumsum(p, axis=1)
    return (np.hstack([c[:, size - 1:size], c[:, size:] - c[:, :-size]])) / size


def waves_line(c):
    """A box of the waves (L less its mean): the sd, the one-spacing share and its spacing, and the run."""
    shares, spacings = [], []
    for k in range(0, c.shape[1] - COLUMN_PX, COLUMN_PX):
        profile = c[:, k:k + COLUMN_PX].mean(1)
        power = np.abs(np.fft.rfft((profile - profile.mean()) * np.hanning(len(profile)))) ** 2
        power[0] = 0
        if power.sum() <= 0:
            continue
        j = int(np.argmax(power))
        shares.append(power[max(j - 1, 1):j + 2].sum() / power.sum())
        spacings.append(len(profile) / max(j, 1))
    own = float((c * c).mean())
    run = '%d+' % RUN_MOST
    for lag in range(RUN_STEP, min(RUN_MOST, c.shape[1] - 1) + 1, RUN_STEP):
        if own <= 0 or float((c[:, :-lag] * c[:, lag:]).mean()) / own < RUN_FALL:
            run = '%d' % lag
            break
    return ('sd %5.2f, one-spacing share %.2f at %2.0f rows, run %s px'
            % (c.std(), np.mean(shares) if shares else 0, np.median(spacings) if spacings else 0, run))


def eye_line(light, rgb):
    """A box of L and of the picture's own red, green, blue: the crest's edge and the pink."""
    down, across = np.gradient(light)
    slope = np.sort(np.hypot(down, across).ravel())
    edge = float(slope[int(len(slope) * (1 - EDGE_SHARE)):].mean())
    sd = float((light - box_mean(light, MEAN_PX)).std())
    red_less_blue = rgb[:, :, 0].astype(float) - rgb[:, :, 2].astype(float)
    return ('edge %5.2f L per px, %.3f of the sd; pink %5.1f%%, red less blue %6.1f'
            % (edge, edge / sd if sd > 0 else 0, 100 * float((red_less_blue > -PINK_MARGIN).mean()), red_less_blue.mean()))


def report(path):
    rgb = np.asarray(load(path))
    lab = lab_of(rgb)
    height, width = lab.shape[:2]
    row, agree = horizon_row(lab)
    print('%s\n  horizon row %d of %d (%d of %d strips)' % (path, row, height, agree, STRIPS))
    for a, b in LIGHT_BANDS:
        y0, y1 = row + int(a * height), min(row + int(b * height), height)
        if y1 <= y0:
            continue
        cells = [lab[y0:y1, int(width * x0):int(width * x1)].reshape(-1, 3).mean(0) for x0, x1 in (LEFT, RIGHT)]
        print('  light %4.1f to %4.1f%%: left L %5.1f a %5.1f b %5.1f | right L %5.1f a %5.1f b %5.1f'
              % (a * 100, b * 100, *cells[0], *cells[1]))
    waves = lab[:, :, 0] - box_mean(lab[:, :, 0], MEAN_PX)
    for a, b in WAVE_BANDS:
        y0, y1 = row + int(a * height), min(row + int(b * height), height)
        if y1 - y0 < 8:
            continue
        cols = [(int(width * x0), int(width * x1)) for x0, x1 in (LEFT, RIGHT)]
        out = [waves_line(waves[y0:y1, c0:c1]) for c0, c1 in cols]
        print('  waves %4.1f to %4.1f%%: left %s | right %s' % (a * 100, b * 100, out[0], out[1]))
        eye = [eye_line(lab[y0:y1, c0:c1, 0], rgb[y0:y1, c0:c1]) for c0, c1 in cols]
        print('    eye %4.1f to %4.1f%%: left %s | right %s' % (a * 100, b * 100, eye[0], eye[1]))
    if width < TALL_ASPECT * height:
        for name, (x0, x1), (a, b) in TALL_BOXES:
            y0, y1 = row + int(a * height), min(row + int(b * height), height)
            c0, c1 = int(width * x0), int(width * x1)
            if y1 - y0 < 8:
                continue
            print('  box %-10s rows %d to %d, columns %d to %d: %s' % (name, y0, y1, c0, c1, waves_line(waves[y0:y1, c0:c1])))
            print('    eye %-8s %s' % ('', eye_line(lab[y0:y1, c0:c1, 0], rgb[y0:y1, c0:c1])))

def check():
    bad = 0
    for path, want in CHECKS:
        try:
            row, agree = horizon_row(lab_of(np.asarray(load(path))))
        except ValueError as err:
            print('FAIL %s: %s' % (os.path.basename(path), err))
            bad += 1
            continue
        ok = row == want
        bad += 0 if ok else 1
        print('%s %s: horizon row %d, wanted %d (%d of %d strips)'
              % ('ok  ' if ok else 'FAIL', os.path.basename(path), row, want, agree, STRIPS))
    return bad


if __name__ == '__main__':
    if len(sys.argv) == 1:
        sys.exit(1 if check() else 0)
    for picture in sys.argv[1:]:
        try:
            report(picture)
        except ValueError as err:
            print('%s\n  %s' % (picture, err))
