# clip.py <out stem>: row 353's lab cell "the hour grows from the tube": the ring's whole ENTRANCE on the stage's road (1408 x 852, size=ipad, rain, Desktop to iPad, started at bar 33),
# film frames 56 to 180 (30 to the beat), scale 1: one px of the page is one px of the clip, cut to the ring (460 px square of the capture's 540). Left: the lab base
# (lab/markBase17 00496738, way B on by the knob). Right: the cell. Frames 56 to 119 (the tube's part, no hour forming) were drawn every 4th or 8th frame, the base alone, and stand in BOTH panes,
# each held till the next drawn (the frame held is written on the clip); frames 175 to 180 (no mist growing) the base alone, in both panes. 60 a second: real pace at the live beat of 1 s (each frame twice), then half speed (each four times).
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
stem = sys.argv[1]; D = '/tmp/s110/g353/'; C = (40, 40, 500, 500); w = h = 460
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
def still(pane, f):
    p = D + 's1-%s-f%d.png' % (pane, f)
    if os.path.exists(p): return Image.open(p).convert('RGB').crop(C), ''
    g = f
    while not os.path.exists(D + 's1-base-f%d.png' % g): g -= 1
    return Image.open(D + 's1-base-f%d.png' % g).convert('RGB').crop(C), (('; the base\'s frame %d held' if pane == 'cell' else '; frame %d held') % g if g != f else '; the base\'s own' if pane == 'cell' else '')
tmp = D + '_clip'; os.makedirs(tmp, exist_ok=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
n = 0
for pace, rep in (('real pace', 2), ('half speed', 4)):
    for f in range(56, 181):
        im = Image.new('RGB', (2 * w + 12, h + 48), (16, 20, 28)); d = ImageDraw.Draw(im)
        for k, (pane, lab) in enumerate((('base', 'LAB BASE (markBase17 00496738, way B)'), ('cell', 'LAB CELL: the hour grows from the tube'))):
            s, note = still(pane, f); im.paste(s, (k * (w + 12), 48)); d.text((k * (w + 12) + 6, 4), lab, fill=(235, 235, 235), font=font); d.text((k * (w + 12) + 6, 24), 'frame %d of 180, %s%s' % (f, pace, note), fill=(200, 210, 225), font=font)
        for _ in range(rep if f < 180 else 45): im.save('%s/%05d.png' % (tmp, n)); n += 1
subprocess.run(['nice', 'ffmpeg', '-y', '-loglevel', 'error', '-framerate', '60', '-i', tmp + '/%05d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', stem + '.mp4'], check=True)
# The strip: every 4th film frame of the hours' part, 120 to 176, the whole ring at half size, base above cell.
F = list(range(120, 180, 4)); q = 230
strip = Image.new('RGB', (len(F) * (q + 4) + 4, 2 * (q + 4) + 46), (16, 20, 28)); d = ImageDraw.Draw(strip)
d.text((4, 3), "Row 353, LAB cell \"the hour grows from the tube\": the hours' part of the entrance, every 4th film frame (30 a beat), the ring's 460 px box at half size. Above: the lab base. Below: the cell.", fill=(235, 235, 235), font=font)
for k, f in enumerate(F):
    d.text((4 + k * (q + 4), 24), 'frame %d' % f, fill=(235, 235, 235), font=font)
    for r, pane in enumerate(('base', 'cell')): strip.paste(still(pane, f)[0].resize((q, q), Image.LANCZOS), (4 + k * (q + 4), 46 + r * (q + 4)))
strip.save(stem + '-strip.png'); print(stem, n, 'frames', '%.2f s' % (n / 60), strip.size)
