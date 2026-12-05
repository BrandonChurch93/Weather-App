# python3 lab/glass/bow-compare.py a.png b.png [more pairs...]
# Largest difference of 255 between two frames, how many pixels differ at all and by more than 8, and the box they lie in.
import sys
import numpy as np
from PIL import Image

for a, b in zip(sys.argv[1::2], sys.argv[2::2]):
    x = np.asarray(Image.open(a).convert('RGB')).astype(int)
    y = np.asarray(Image.open(b).convert('RGB')).astype(int)
    d = np.abs(x - y).max(axis=2)
    any_, big = d > 0, d > 8
    box = ''
    if any_.any():
        rows, cols = np.where(any_)
        box = f', box x {cols.min()}..{cols.max()} y {rows.min()}..{rows.max()} of {d.shape[1]}x{d.shape[0]}'
    gain = (y - x).sum(axis=2)
    print(f'{a.split("/")[-1]} vs {b.split("/")[-1]}: max {d.max()}, differ {int(any_.sum())}, over 8: {int(big.sum())}{box}, brighter in b {int((gain > 0).sum())}, darker in b {int((gain < 0).sum())}')
