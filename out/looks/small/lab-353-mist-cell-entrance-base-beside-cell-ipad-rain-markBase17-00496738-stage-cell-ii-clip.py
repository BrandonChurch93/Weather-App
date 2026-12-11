# clip.py <out stem>: row 353's joint lab cell (the lead's ruling of Dec 11, 2026, 8:29 AM MT, 5): the HOURS' part of the ring's entrance on the stage's road (1408 x 852, size=ipad, rain, Desktop to iPad, started at bar 33),
# 30 film frames to the beat, scale 1: one px of the page is one px of the clip, cut to the ring (460 px square of the capture's 540). EVERY film frame from 120 to LAST.
# Left: the LAB BASE (lab/markBase17 00496738, way B on by the knob; its move is 6 beats, ended at frame 180: after it the pane stands at its frame 180 and says so). Right: the JOINT CELL: the stage's "ii at 3 beats" (the move 7 beats, ended at 210) + the soft mist and the body from its middle.
# 60 a second: real pace at the live beat of 1 s (each frame twice), then half speed (each four times).
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
stem = sys.argv[1]; LAST = int(sys.argv[2]); B = '/tmp/s110/g353/'; D = '/tmp/s110/m353/'; C = (40, 40, 500, 500); w = h = 460
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
def still(pane, f):
    if pane == 'cell': return Image.open(D + 's3-cell-f%d.png' % f).convert('RGB').crop(C), ''
    g = min(f, 180); return Image.open(B + 's1-base-f%d.png' % g).convert('RGB').crop(C), ('; its move ended at 180: frame 180 stands' if f > 180 else '')
W2, H2 = 2 * w + 12, h + 48; n = 0
ff = subprocess.Popen(['nice', 'ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W2, H2), '-framerate', '60', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', stem + '.mp4'], stdin=subprocess.PIPE)
for pace, rep in (('real pace', 2), ('half speed', 4)):
    for f in range(120, LAST + 1):
        im = Image.new('RGB', (W2, H2), (16, 20, 28)); d = ImageDraw.Draw(im)
        for k, (pane, lab) in enumerate((('base', 'LAB BASE (markBase17 00496738, way B): hours 2 beats'), ('cell', 'MIST CELL: ii at 3 beats, blue grey breath, rim held back'))):
            s, note = still(pane, f); im.paste(s, (k * (w + 12), 48)); d.text((k * (w + 12) + 6, 4), lab, fill=(235, 235, 235), font=font); d.text((k * (w + 12) + 6, 24), 'frame %d, %s%s' % (f, pace, note), fill=(200, 210, 225), font=font)
        raw = im.tobytes()
        for _ in range(rep if f < LAST else 45): ff.stdin.write(raw); n += 1
ff.stdin.close(); assert ff.wait() == 0
# The strip: every 6th film frame, 120 to 210, the ring's 460 px box at half size, base above cell.
F = list(range(120, min(LAST, 210) + 1, 6)); q = 230
strip = Image.new('RGB', (len(F) * (q + 4) + 4, 2 * (q + 4) + 46), (16, 20, 28)); d = ImageDraw.Draw(strip)
d.text((4, 3), "Row 353, the MIST CELL (lab): the hours' part of the entrance, every 6th film frame (30 a beat), the ring's 460 px box at HALF size. Above: the lab base (hours 2 beats; after 180 its frame 180). Below: the MIST CELL: the stage's ii at 3 beats + the blue grey breath, the body from its middle, its rim's line held back.", fill=(235, 235, 235), font=font)
for k, f in enumerate(F):
    d.text((4 + k * (q + 4), 24), 'frame %d' % f, fill=(235, 235, 235), font=font)
    for r, pane in enumerate(('base', 'cell')): strip.paste(still(pane, f)[0].resize((q, q), Image.LANCZOS), (4 + k * (q + 4), 46 + r * (q + 4)))
strip.save(stem + '-strip.png'); print(stem, n, 'frames', '%.2f s' % (n / 60), strip.size)
