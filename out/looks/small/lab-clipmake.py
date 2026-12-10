# clipmake.py <out stem> <label A> <dir/tag A> <label B> <dir/tag B> [from to]: a pair clip (A left, B right) of the stage's road frames, the iPhone's own page at scale 1 shown at 2x (nearest), real speed (30 a second) then half speed, and a strip.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
stem, la, a, lb, b = sys.argv[1:6]; f0, f1 = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (56, 120)
box = tuple(int(v) for v in os.environ.get('BOX', '0,250,393,650').split(',')); Z = int(os.environ.get('ZOOM', '2'))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
def one(tag, f): 
    d, t = tag.rsplit('/', 1); return Image.open(f'{d}/{t}-f{f}.png').convert('RGB').crop(box)
w, h = (box[2] - box[0]) * Z, (box[3] - box[1]) * Z
tmp = f'/tmp/s110/clip/_{os.path.basename(stem)}'; os.makedirs(tmp, exist_ok=True)
STEP = int(os.environ.get('STEP', '1')); frames = list(range(f0, f1 + 1, STEP)); n = 0  # STEP=2: every second frame drawn, each shown twice as long
def cell(f, speed):
    im = Image.new('RGB', (2 * w + 12, h + 34), (16, 20, 28)); d = ImageDraw.Draw(im)
    for k, (lab, tag) in enumerate(((la, a), (lb, b))):
        im.paste(one(tag, f).resize((w, h), Image.NEAREST), (k * (w + 12), 34)); d.text((k * (w + 12) + 6, 6), f'{lab}  move frame {f}  {speed}', fill=(235, 235, 235), font=font)
    return im
for speed, rep in (('real speed', 1), ('half speed', 2)):
    for f in frames:
        im = cell(f, speed)
        for _ in range(rep * STEP): im.save(f'{tmp}/{n:04d}.png'); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{tmp}/%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', stem + '.mp4'], check=True)
# strip: every 4th frame, the ring's own box at 2x
sb = tuple(int(v) for v in os.environ.get('SBOX', '30,290,350,610').split(',')); lo, hi = (int(v) for v in os.environ.get('SPAN', '60,112').split(',')); pick = [f for f in frames if (f - f0) % 4 == 0 and lo <= f <= hi][:14]
sw, sh = (sb[2] - sb[0]), (sb[3] - sb[1]); strip = Image.new('RGB', (len(pick) * (sw + 4), 2 * (sh + 4) + 26), (16, 20, 28)); d = ImageDraw.Draw(strip)
for i, f in enumerate(pick):
    for k, tag in enumerate((a, b)):
        d0, t = tag.rsplit('/', 1); strip.paste(Image.open(f'{d0}/{t}-f{f}.png').convert('RGB').crop(sb), (i * (sw + 4), 26 + k * (sh + 4)))
    d.text((i * (sw + 4) + 4, 4), f'f{f}', fill=(235, 235, 235), font=font)
strip.save(stem + '-strip.png'); print(stem, n, 'frames', strip.size)
