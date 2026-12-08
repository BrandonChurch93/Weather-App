# scripts/land/look-sets.py <folder outside the repo>: LOOK ONLY, never the app's. Sets of the land for the look of the phone's relief (the lead's ask B of Dec 6, 2026).
# (the country set plus the fine part in 8 bits at 8 m steps), each a whole land folder the look's build can read.
import json, os, numpy as np
from PIL import Image
import sys
SRC = 'public/land'
OUT = sys.argv[1]   # a folder outside the repo: each set is written to <OUT>/<set>/land
sheet = json.load(open(SRC + '/land.json'))
W, H = sheet['country']['width'], sheet['country']['height']
f = sheet['fine']; FW, FH, SW, SH = f['width'], f['height'], f['sliceWidth'], f['sliceHeight']
def read16(path):
    a = np.asarray(Image.open(path).convert('LA'), dtype=np.int32); return a[..., 0] * 256 + a[..., 1]
def two(stored):
    s = np.clip(np.rint(stored), 0, 65535).astype(np.uint16); return np.stack([(s >> 8).astype(np.uint8), (s & 255).astype(np.uint8)], axis=2)
country = read16(SRC + '/relief.png').astype(np.float32)
fine = np.zeros((FH, FW), np.float32)
for s in f['slices']:
    c, r = s['column'], s['row']; fine[r * SH:(r + 1) * SH, c * SW:(c + 1) * SW] = read16(os.path.join('scripts/land', s['file']))
lines = Image.open(SRC + '/lines.png').convert('RGB')
def put(name, stored, note):
    h, w = stored.shape; k = w / W; out = f'{OUT}/{name}/land'; os.makedirs(out, exist_ok=True)
    Image.fromarray(two(stored), 'LA').save(out + '/relief.png')
    lines.resize((w, h), Image.BILINEAR).save(out + '/lines.png')
    s = json.loads(json.dumps(sheet)); s['country']['width'], s['country']['height'] = w, h
    for key in ('coast', 'state', 'lake'): s['lines'][key]['perTexel'] = sheet['lines'][key]['perTexel'] / k
    s['look'] = note; json.dump(s, open(out + '/land.json', 'w'))
    print(name, w, h, 'k', round(k, 4), note)
# set2: the fine set at two thirds, by area.
w2, h2 = FW * 2 // 3, FH * 2 // 3
put('set2', np.asarray(Image.fromarray(fine, 'F').resize((w2, h2), Image.BOX), dtype=np.float32), 'the fine set at two thirds')
# set3: the country set read up to the fine set's size, plus the fine part in 8 bits at 8 m steps.
up = np.asarray(Image.fromarray(country, 'F').resize((FW, FH), Image.BILINEAR), dtype=np.float32)
part = fine - up; q = np.clip(np.rint(part / 8), -128, 127); back = np.where(fine > 0, up + q * 8, 0)
land = fine > 100
print('set3: the fine part over the land: beyond 8 bits', float((np.abs(part[land] / 8) > 127.5).mean()), 'rms error m', float(np.sqrt(((back - fine)[land] ** 2).mean())), 'worst m', float(np.abs((back - fine)[land]).max()))
put('set3', back, 'the country set plus the fine part in 8 bits at 8 m steps')
