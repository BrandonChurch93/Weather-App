# The wall of the glass along five lines, approved Desktop 01 against a still of the app (both 2816x1584).
# usage: python3 lab/glass/wall-profiles.py <still png> [chart jpg] [json of the picture's profiles]
# Each line runs from 12 px outside the outline to 60 px inside, one sample a pixel. The outline's own place is
# given for the picture and for the app apart (the two bodies differ by a few px), found by eye on the luma.
import sys, json
from PIL import Image
import numpy as np
REF = 'references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
LINES = [  # name, the picture's outline (x, y), the app's outline (x, y), inward step (dx, dy)
    ('top of the top lobe', (1258, 242), (1258, 240), (0, 1)),
    ("the sun's side", (897, 600), (895, 600), (1, 0)),
    ('the far side', (1791, 630), (1782, 625), (-1, 0)),  # each at its own widest row, so the line crosses the wall square on
    ('a seam between lobes', (1326, 385), (1326, 397), (0, 1)),
    ('the underside', (1400, 794), (1400, 757), (0, -1)),
]
S = list(range(-12, 61))
def profile(img, at, step):
    return [[int(v) for v in img[at[1] + s * step[1], at[0] + s * step[0]]] for s in S]
luma = lambda p: [round(0.299 * r + 0.587 * g + 0.114 * b) for r, g, b in p]
A = np.asarray(Image.open(REF).convert('RGB')).astype(int)
B = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
out = {}; tot = [0, 0, 0]
for name, pa, pb, step in LINES:
    a, b = profile(A, pa, step), profile(B, pb, step)
    la, lb = luma(a), luma(b)
    nl = sum(abs(x - y) <= 15 for x, y in zip(la, lb))
    nc = sum(all(abs(x[k] - y[k]) <= 15 for k in range(3)) for x, y in zip(a, b))
    tot[0] += nl; tot[1] += nc; tot[2] += len(S)
    out[name] = {'picture': a, 'app': b, 'pictureLuma': la, 'appLuma': lb}
    print('%-22s luma within 15: %2d of %d; colour within 15: %2d of %d' % (name, nl, len(S), nc, len(S)))
    print('   picture', ' '.join(str(v) for v in la)); print('   app    ', ' '.join(str(v) for v in lb))
print('all five: luma within 15: %d of %d; colour within 15: %d of %d' % (tot[0], tot[2], tot[1], tot[2]))
if len(sys.argv) > 3:
    json.dump({'samples': S, 'lines': {n: {'outlinePx': list(pa), 'inwardStep': list(st), 'rgb': out[n]['picture'], 'luma': out[n]['pictureLuma']} for n, pa, pb, st in LINES}}, open(sys.argv[3], 'w'))
if len(sys.argv) > 2:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(1, 5, figsize=(12, 3.0), dpi=100, sharey=True)
    for k, (name, *_r) in enumerate(LINES):
        ax[k].plot(S, out[name]['pictureLuma'], color='#222222', lw=1.6, label='picture')
        ax[k].plot(S, out[name]['appLuma'], color='#d2691e', lw=1.2, label='app')
        ax[k].axvline(0, color='#999999', lw=0.6); ax[k].set_title(name, fontsize=8); ax[k].set_ylim(0, 255); ax[k].tick_params(labelsize=7)
        ax[k].set_xlabel('px inward from the outline', fontsize=7)
    ax[0].set_ylabel('luma', fontsize=8); ax[0].legend(fontsize=7, loc='upper right')
    fig.tight_layout(); fig.savefig(sys.argv[2].replace('.jpg', '.png')); 
    Image.open(sys.argv[2].replace('.jpg', '.png')).convert('RGB').save(sys.argv[2], quality=85)
