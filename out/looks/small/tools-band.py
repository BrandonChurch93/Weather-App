# band.py <png...>: the ring's bright px by the band the lead named (luma 200 or over, 180 to 235 px from (597, 370), above y 300); luma Rec. 709 of the 8-bit still.
import sys, numpy as np
from PIL import Image
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); h, w, _ = a.shape
    y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - 597, y - 370)
    band = (d >= 180) & (d <= 235) & (y < 300)
    luma = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    print(p.split('/')[-1], 'size', w, h, 'band px', int(band.sum()), 'bright', int((band & (luma >= 200)).sum()), 'over 150', int((band & (luma >= 150)).sum()), 'mean luma', round(float(luma[band].mean()), 2))
