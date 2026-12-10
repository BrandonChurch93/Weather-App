# clip3.py <out stem> <from> <to> <label> <dir/tag> [<label> <dir/tag> ...]: a clip of N builds side by side on the stage's road frames, the page at scale 1 shown at ZOOM (nearest), real speed (30 a second) then half speed, and a 1 to 1 strip of frames SPAN (every frame), one row a build.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
stem, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); cols = [(sys.argv[i], sys.argv[i + 1]) for i in range(4, len(sys.argv), 2)]
box = tuple(int(v) for v in os.environ.get('BOX', '0,250,393,650').split(',')); Z = int(os.environ.get('ZOOM', '2'))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
def one(tag, f):
    d, t = tag.rsplit('/', 1); return Image.open(f'{d}/{t}-f{f}.png').convert('RGB')
w, h = (box[2] - box[0]) * Z, (box[3] - box[1]) * Z
tmp = f'/tmp/s110/clip/_{os.path.basename(stem)}'; os.makedirs(tmp, exist_ok=True)
STEP = int(os.environ.get('STEP', '1')); frames = list(range(f0, f1 + 1, STEP)); n = 0
W = len(cols) * w + (len(cols) - 1) * 12; W += W % 2
for speed, rep in (('real speed', 1), ('half speed', 2)):
    for f in frames:
        im = Image.new('RGB', (W, h + 34 + (h + 34) % 2), (16, 20, 28)); d = ImageDraw.Draw(im)
        for k, (lab, tag) in enumerate(cols):
            im.paste(one(tag, f).crop(box).resize((w, h), Image.NEAREST), (k * (w + 12), 34)); d.text((k * (w + 12) + 6, 6), f'{lab}  move frame {f}  {speed}', fill=(235, 235, 235), font=font)
        for _ in range(rep * STEP): im.save(f'{tmp}/{n:04d}.png'); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{tmp}/%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', os.environ.get('CRF', '16'), stem + '.mp4'], check=True)
sb = tuple(int(v) for v in os.environ.get('SBOX', '30,290,350,610').split(',')); lo, hi = (int(v) for v in os.environ.get('SPAN', '88,98').split(',')); pick = [f for f in frames if lo <= f <= hi]
sw, sh = (sb[2] - sb[0]), (sb[3] - sb[1]); strip = Image.new('RGB', (len(pick) * (sw + 4), len(cols) * (sh + 4) + 26), (16, 20, 28)); d = ImageDraw.Draw(strip)
for i, f in enumerate(pick):
    for k, (lab, tag) in enumerate(cols):
        strip.paste(one(tag, f).crop(sb), (i * (sw + 4), 26 + k * (sh + 4))); d.text((i * (sw + 4) + 4, 30 + k * (sh + 4)), lab, fill=(255, 255, 0), font=font)
    d.text((i * (sw + 4) + 4, 4), f'f{f}', fill=(235, 235, 235), font=font)
strip.save(stem + '-strip.png'); print(stem, n, 'frames', strip.size)
