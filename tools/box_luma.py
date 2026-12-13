#!/usr/bin/env python3
"""The light of named boxes of one picture, so a figure quoted in a mail can be run again by the judge.

Use:  python3 tools/box_luma.py <picture> <name>=<x0>,<y0>,<x1>,<y1> [<name>=... more boxes]
      Boxes in the picture's own px. For each box: the median and the mean luma (Rec. 709, 8-bit), the 99th
      percentile, and the median red, green and blue. With two boxes or more, each box's median luma over the
      first box's is printed too.

First use (fault row 532, the Smoke sun's road on the sea; these stand in the place of the figures of
Dec 13, 7:32 AM MT, which were read with no kept tool): the sun's body, its road, and the sea beside the road at
the road's own rows.
  approved, references/approved/showcase/... Smoke, 2816x1584:  body=1260,500,1620,840 road=1240,1300,1580,1584
      beside=680,1300,1020,1584
  ours, Now, Desktop at ratio 2, 2816x1584:  body=1120,285,1560,725 road=1120,955,1560,1100 beside=560,955,1000,1100
"""
import sys
import numpy as np
from PIL import Image


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 2
    a = np.asarray(Image.open(argv[1]).convert('RGB')).astype(float)
    L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    first = None
    for spec in argv[2:]:
        name, numbers = spec.split('=')
        x0, y0, x1, y1 = (int(v) for v in numbers.split(','))
        box, colour = L[y0:y1, x0:x1], a[y0:y1, x0:x1].reshape(-1, 3)
        med = float(np.median(box))
        first = med if first is None else first
        r, g, b = np.median(colour, axis=0)
        print('%s %d,%d,%d,%d: luma median %.0f mean %.0f p99 %.0f | median R G B %.0f %.0f %.0f | over the first box %.2f' % (name, x0, y0, x1, y1, med, box.mean(), np.percentile(box, 99), r, g, b, med / max(first, 1e-9)))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
