#!/usr/bin/env python3
"""The glare by radius and the glitter road of a close view, the approved picture and ours by one rule.

Use:  python3 tools/glare.py                         check: reads the approved Showcase Hot and Showcase Sunny and
                                                     holds their known rings and roads (CHECKS); exit 1 if one moved
      python3 tools/glare.py <still> --fire X,Y --shell L,R,T,B --horizon ROW [--against hot|sunny] [--json FILE]
                                                     the still's rings and road; with --against, the approved picture's
                                                     first, and the still read again inside the picture's road box

THE RINGS. About the FIRE'S middle (--fire, px of the still), rings a quarter of the shell's radius wide, from 1.0
radius out; the radius is a quarter of the shell's width plus its height (--shell: its left, right, top and bottom px,
by hand or by a ball's box). Four quarters by angle: right, up, left, down, each 90 degrees. For each ring and quarter
the median red, green and blue and their luma (Rec. 709). Left out of every ring: the shell's own disc grown 6 px, and
every row from 20 px above the horizon (--horizon) down, which is the road's. A quarter's rings stop where its own
axis meets the frame's edge (past that a ring is only a corner); a ring's quarter under 1,500 px is not given. Rays
and a thermometer are not masked: each is under half of a ring's quarter, so the median does not see them.
Per quarter: the first ring; the plain sky (the mean of its last two rings); the radius from which every ring stays
within 5 levels of the plain sky (NEVER: the glare runs out of the frame); the radius where the excess is halved.

THE ROAD. In two bands of rows (10 to 40 px under the horizon; the frame's foot), the light over the sides' median
level plus 15 (the sides: the frame's outer strips), averaged down the band; the road's width is the span that holds
the middle 90 in 100 of that light within 1,100 px of the fire's column. Under half a level a px of such light:
NO ROAD. In a road box (the picture's own widths at the horizon and the foot, joined by straight sides): the mean
luma, the mean colour and the share of px over 240.

Lengths are for a frame 2,816 px wide and scale with the still's width. Nothing is written but --json's file.
Needs: Python 3, numpy, Pillow.
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOWCASES = os.path.join(ROOT, 'references', 'approved', 'showcases')
W709 = np.array([0.2126, 0.7152, 0.0722])
QUARTERS = ('right', 'up', 'left', 'down')
RING = 0.25          # a ring's width, of the shell's radius
RING_LEAST = 1500    # px a ring's quarter must hold (at 2,816 wide)
SHELL_GROW = 6       # px the shell's disc is grown by before it is left out
ABOVE_HORIZON = 20   # rows above the horizon left to the road
PLAIN_WITHIN = 5.0   # levels: a ring is plain sky within this of the last two rings' mean
SIDES = ((60, 500), (2316, 2756))   # the sides' strips, px at 2,816 wide
ROAD_OVER = 15.0     # the road's light is what stands this far over the sides
ROAD_REACH = 1100    # px either side of the fire's column, at 2,816 wide
ROAD_LEAST = 0.5     # levels a px: under this there is no road
ROAD_TOP = (10, 40)  # rows under the horizon
ROAD_FOOT = (1540, 1576)  # rows of the foot, at 1,584 high
BRIGHT = 240         # luma over this is the road's white
# The approved pictures' places (px of the picture): the fire's middle and the shell's box by hand, the horizon's row.
PICTURES = {
    'hot': dict(file='Weather App - Showcase Hot - 2816x1584.*', fire=(1441.5, 647.0), shell=(1049, 1766, 282, 995), horizon=1310),
    'sunny': dict(file='Weather App - Showcase Sunny - 2816x1584.*', fire=(1421.5, 784.0), shell=(1081, 1720, 455, 1094), horizon=1310),
}
# What the check holds: each quarter's first ring (luma, within 1 level) and the road's two widths (within 3 px),
# the road box's mean luma (within 1) and its share over 240 in 100 (within 0.5).
CHECKS = {
    'hot': dict(first=dict(right=184.4, up=196.2, left=237.7, down=222.2), top=(618, 1906), foot=(593, 2161), mean=217.0, bright=32.7),
    'sunny': dict(first=dict(right=115.2, up=93.9, left=132.5, down=161.7), top=(956, 1646), foot=(1024, 1852), mean=146.9, bright=6.5),
}


def picture_of(kind):
    found = sorted(glob.glob(os.path.join(SHOWCASES, PICTURES[kind]['file'])))
    if not found:
        raise SystemExit(f'glare: the approved Showcase picture of {kind} is not in {SHOWCASES}')
    return found[0]


def pixels(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(float)


def rings(a, fire, shell, horizon):
    """Per quarter, rows of (ring's inner radius in R, px, luma, red, green, blue) of the medians."""
    high, wide = a.shape[:2]
    k = wide / 2816
    left, right, top, bottom = shell
    radius = ((right - left + 1) + (bottom - top + 1)) / 4
    cx, cy = fire
    sx, sy = (left + right) / 2, (top + bottom) / 2
    yy, xx = np.mgrid[0:high, 0:wide]
    d = np.hypot(xx - cx, yy - cy) / radius
    ang = np.degrees(np.arctan2(-(yy - cy), xx - cx))
    ok = (((xx - sx) / ((right - left + 1) / 2 + SHELL_GROW * k)) ** 2 + ((yy - sy) / ((bottom - top + 1) / 2 + SHELL_GROW * k)) ** 2) > 1
    ok &= yy < horizon - ABOVE_HORIZON * k
    quarter = {'right': np.abs(ang) < 45, 'up': (ang >= 45) & (ang < 135), 'left': np.abs(ang) >= 135, 'down': (ang <= -45) & (ang > -135)}
    reach = {'right': (wide - cx) / radius, 'left': cx / radius, 'up': cy / radius, 'down': (horizon - ABOVE_HORIZON * k - cy) / radius}
    out = {'radius': radius, 'reach': reach, 'quarters': {}}
    for name in QUARTERS:
        rows = []
        for i in range(0, 60):
            lo = 1 + RING * i
            if lo + RING > reach[name]:
                break
            m = ok & quarter[name] & (d >= lo) & (d < lo + RING)
            n = int(m.sum())
            if n < RING_LEAST * k * k:
                continue
            med = np.median(a[m], axis=0)
            rows.append((lo, n, float(med @ W709), *[float(v) for v in med]))
        out['quarters'][name] = rows
    return out


def fall(rows):
    """(plain sky, first ring, the radius from which all is within PLAIN_WITHIN of plain or None, the radius where the excess is halved or None)."""
    if len(rows) < 2:
        return None
    plain = float(np.mean([r[2] for r in rows[-2:]]))
    first = rows[0][2]
    excess = first - plain
    within = next((r[0] for i, r in enumerate(rows) if all(abs(q[2] - plain) <= PLAIN_WITHIN for q in rows[i:])), None)
    half = next((r[0] for r in rows if (r[2] - plain) <= excess / 2), None) if excess > PLAIN_WITHIN else None
    return plain, first, within, half


def road(a, fire, horizon):
    """The road's span in the band under the horizon and in the foot: dicts of sides, light, left, right, rows."""
    luma = a @ W709
    high, wide = luma.shape
    k, kv = wide / 2816, high / 1584
    cx = fire[0]

    def width(y0, y1):
        band = luma[y0:y1]
        base = float(np.median(np.concatenate([band[:, int(l * k):int(r * k)] for l, r in SIDES], axis=1)))
        lo, hi = max(0, int(cx - ROAD_REACH * k)), min(wide, int(cx + ROAD_REACH * k))
        over = np.clip(band[:, lo:hi] - (base + ROAD_OVER), 0, None).mean(axis=0)
        light = float(over.mean())
        if light < ROAD_LEAST:
            return dict(rows=(y0, y1 - 1), sides=base, light=light, left=None, right=None)
        run = np.cumsum(over) / over.sum()
        return dict(rows=(y0, y1 - 1), sides=base, light=light, left=lo + int(np.searchsorted(run, 0.05)), right=lo + int(np.searchsorted(run, 0.95)))

    top = width(int(horizon + ROAD_TOP[0] * k), int(horizon + ROAD_TOP[1] * k))
    foot = width(int(ROAD_FOOT[0] * kv), int(ROAD_FOOT[1] * kv))
    return top, foot


def in_box(a, horizon, box):
    """Mean luma, mean colour, the share over BRIGHT and the px inside a road box: ((left, right) at the top band's first row, (left, right) at the foot)."""
    high, wide = a.shape[:2]
    k, kv = wide / 2816, high / 1584
    y0, y1 = int(horizon + ROAD_TOP[0] * k), int(ROAD_FOOT[1] * kv)
    (l0, r0), (l1, r1) = box
    px = []
    for y in range(y0, y1):
        t = (y - y0) / (y1 - 1 - y0)
        px.append(a[y, max(0, int(round(l0 + (l1 - l0) * t))):int(round(r0 + (r1 - r0) * t)) + 1])
    px = np.concatenate(px)
    luma = px @ W709
    return float(luma.mean()), [float(v) for v in px.mean(axis=0)], float((luma > BRIGHT).mean()), len(px)


def box_of(top, foot):
    return ((top['left'], top['right']), (foot['left'], foot['right'])) if top['left'] is not None and foot['left'] is not None else None


def read(path, fire, shell, horizon):
    a = pixels(path)
    ringed = rings(a, fire, shell, horizon)
    top, foot = road(a, fire, horizon)
    return a, dict(file=os.path.basename(path), size=[a.shape[1], a.shape[0]], fire=list(fire), shell=list(shell), horizon=horizon, radius=ringed['radius'],
                   reach=ringed['reach'], quarters=ringed['quarters'], falls={q: fall(ringed['quarters'][q]) for q in QUARTERS}, road=dict(top=top, foot=foot))


def say(title, got, boxes, a):
    """The table's lines for one still; boxes: (words, road box) pairs it is read inside."""
    lines = ['', '%s (%s); the fire\'s middle %.1f, %.1f; the shell\'s radius %.1f px; horizon row %d' % (title, got['file'], *got['fire'], got['radius'], got['horizon'])]
    for q in QUARTERS:
        rows = got['quarters'][q]
        lines.append('  %-5s (the quarter ends at %.2f R) %s' % (q, got['reach'][q], '; '.join('%.2f: %3.0f (%3.0f, %3.0f, %3.0f)' % (r[0], r[2], r[3], r[4], r[5]) for r in rows) or 'no ring holds enough px'))
        f = got['falls'][q]
        if f:
            lines.append('        first ring %.1f, plain sky (the last two rings) %.1f, excess %.1f; within %g levels of plain from %s; excess halved by %s' % (
                f[1], f[0], f[1] - f[0], PLAIN_WITHIN, ('%.2f R' % f[2]) if f[2] is not None else 'NEVER', ('%.2f R' % f[3]) if f[3] is not None else 'no excess over %g levels' % PLAIN_WITHIN))
    wide = got['size'][0]
    for words, r in (('at the horizon', got['road']['top']), ('at the foot', got['road']['foot'])):
        if r['left'] is None:
            lines.append('  ROAD %s (rows %d-%d): NO ROAD (light over the sides\' %.1f + %g: %.2f level a px)' % (words, *r['rows'], r['sides'], ROAD_OVER, r['light']))
        else:
            span = r['right'] - r['left'] + 1
            lines.append('  ROAD %s (rows %d-%d): x %d to %d = %d px (%.3f of the frame); sides %.1f; light over them %.1f levels a px' % (words, *r['rows'], r['left'], r['right'], span, span / wide, r['sides'], r['light']))
    got['boxes'] = {}
    for words, box in boxes:
        if box is None:
            continue
        m = in_box(a, got['horizon'], box)
        got['boxes'][words] = dict(box=box, mean=m[0], colour=m[1], bright=m[2], px=m[3])
        lines.append('  IN %s (x %d-%d at the horizon to x %d-%d at the foot): mean luma %.1f, colour (%.0f, %.0f, %.0f), over %d: %.1f in 100 of %d px' % (words, *box[0], *box[1], m[0], *m[1], BRIGHT, 100 * m[2], m[3]))
    return lines


def picture(kind):
    p = PICTURES[kind]
    a, got = read(picture_of(kind), p['fire'], p['shell'], p['horizon'])
    box = box_of(got['road']['top'], got['road']['foot'])
    lines = say('THE APPROVED PICTURE, Showcase %s' % kind.capitalize(), got, [("THE PICTURE'S ROAD BOX", box)], a)
    return got, box, lines


def check():
    held, lines = 0, []
    for kind, want in CHECKS.items():
        got, box, _ = picture(kind)
        rows = []
        for q in QUARTERS:
            first = got['quarters'][q][0][2] if got['quarters'][q] else None
            rows.append(('the first ring %s' % q, first, want['first'][q], 1.0))
        for words, key in (('at the horizon', 'top'), ('at the foot', 'foot')):
            r = got['road'][key]
            rows.append(('the road\'s left %s' % words, r['left'], want[key][0], 3))
            rows.append(('the road\'s right %s' % words, r['right'], want[key][1], 3))
        inside = got['boxes'].get("THE PICTURE'S ROAD BOX")
        rows.append(('the road box\'s mean luma', inside and inside['mean'], want['mean'], 1.0))
        rows.append(('the road box\'s share over %d, in 100' % BRIGHT, inside and 100 * inside['bright'], want['bright'], 0.5))
        for words, have, known, grain in rows:
            ok = have is not None and abs(have - known) <= grain
            held += ok
            lines.append('%s  Showcase %s, %s: %s, known %s (within %s)' % ('ok ' if ok else 'RED', kind.capitalize(), words, 'NOT READ' if have is None else '%.1f' % have, known, grain))
    total = len(lines)
    print('\n'.join(lines))
    print('glare check: %d of %d held' % (held, total))
    return 0 if held == total else 1


def numbers(text, count, name):
    try:
        parts = [float(v) for v in text.split(',')]
    except ValueError:
        parts = []
    if len(parts) != count:
        print(f'glare: {name} takes {count} numbers with commas between, not "{text}"', file=sys.stderr)
        raise SystemExit(2)
    return parts


def main(argv):
    if not argv:
        return check()
    if argv[0] in ('-h', '--help'):
        print(__doc__)
        return 0
    still, given, i = None, {}, 0
    while i < len(argv):
        word = argv[i]
        if word in ('--fire', '--shell', '--horizon', '--against', '--json'):
            if i + 1 >= len(argv):
                print(f'glare: {word} takes a value', file=sys.stderr)
                return 2
            given[word[2:]] = argv[i + 1]
            i += 2
        elif word.startswith('--'):
            print(f'glare: no such word as {word}', file=sys.stderr)
            return 2
        elif still is None:
            still = word
            i += 1
        else:
            print('glare: one still a run', file=sys.stderr)
            return 2
    missing = [w for w in ('fire', 'shell', 'horizon') if w not in given]
    if still is None or missing:
        print('glare: a still needs --fire X,Y --shell L,R,T,B --horizon ROW' + (' (missing: %s)' % ', '.join(missing) if missing else ' and its file'), file=sys.stderr)
        return 2
    if not os.path.isfile(still):
        print(f'glare: no file {still}', file=sys.stderr)
        return 2
    against = given.get('against')
    if against is not None and against not in PICTURES:
        print('glare: --against takes one of: ' + ', '.join(PICTURES), file=sys.stderr)
        return 2
    fire, shell, horizon = numbers(given['fire'], 2, '--fire'), numbers(given['shell'], 4, '--shell'), numbers(given['horizon'], 1, '--horizon')[0]
    out, lines, boxes = {}, [], []
    if against:
        out['picture'], box, said = picture(against)
        lines += said
        boxes.append(("THE PICTURE'S ROAD BOX", box))
    a, got = read(still, fire, shell, int(horizon))
    if a.shape[0] < horizon + ROAD_TOP[1] * a.shape[1] / 2816:
        print('glare: the horizon is not inside the still', file=sys.stderr)
        return 2
    boxes.append(("THE STILL'S OWN ROAD BOX", box_of(got['road']['top'], got['road']['foot'])))
    lines += say('THE STILL', got, boxes, a)
    out['still'] = got
    print('\n'.join(lines))
    if 'json' in given:
        with open(given['json'], 'w') as f:
            json.dump(out, f)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
