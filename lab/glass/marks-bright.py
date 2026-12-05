# python3 lab/glass/marks-bright.py <still png> x0 y0 x1 y1 [rise]
# Small bright marks in a box (the rain's long marks, the stars): a mark's pixels are those whose luma stands more
# than `rise` (8 bit, 6 by default) over the box's own soft ground (a median over 31 px); printed are their count and
# the mean rise over the ground of their brightest tenth. Run on two stills of one frame the count is taken from the
# FIRST still's pixels when a second png is given as the last argument (so a mark that fades is still counted).
# A lab tool: nothing of it is in src.
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
png = sys.argv[1]; x0, y0, x1, y1 = [int(v) for v in sys.argv[2:6]]
rise = float(sys.argv[6]) if len(sys.argv) > 6 and not sys.argv[6].endswith('.png') else 6.0
other = sys.argv[-1] if sys.argv[-1].endswith('.png') and len(sys.argv) > 6 else None
def lum(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
    return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
L = lum(png); up = L - nd.median_filter(L, 31)
marks = up > rise
v = np.sort(up[marks])[::-1]; top = v[:max(1, len(v) // 10)]
print(f'{png.split("/")[-1]}: {int(marks.sum())} px of marks; brightest tenth ({len(top)} px) stands {top.mean():.2f} over the ground, the brightest {v[0]:.1f}')
if other:
    L2 = lum(other); up2 = L2 - nd.median_filter(L2, 31)
    idx = np.argsort(up[marks])[::-1][:len(top)]; t2 = up2[marks][idx]
    print(f'{other.split("/")[-1]}: the same {len(top)} px stand {t2.mean():.2f} over the ground ({100 * (t2.mean() / top.mean() - 1):+.1f} %)')
