#!/usr/bin/env python3
"""npm run status: the status pictures (kit/05-ARCHITECTURE.md, The helper commands).

  npm run status -- beside --new <file> --approved <file> --what "<words>" --slug <slug> [--standin]
      One picture: the newest work beside (or over) the approved picture it is built from, each with a
      one-line caption. The longest edge is work.statusScreenshots.longestEdgePx. The layout that keeps
      the two pictures largest is chosen: stacked for wide frames, side by side for tall ones.
  npm run status -- one --new <file> --what "<words>" --slug <slug> [--standin]
      One picture alone, scaled, with its caption.
  npm run status -- row --new <file> <file> ... --what "<words>" --slug <slug> [--standin]
      Several pictures in one row at one height (for example the three sizes), under one caption.

Writes out/status/<MMDD-HHMM>-<slug>.jpg (Mountain Time) and prints its path, size and bytes.
The caption sits on a strip outside the picture, so no pixel of either picture is covered.
"""
import argparse, json, os, sys, subprocess
from datetime import datetime
from zoneinfo import ZoneInfo
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf-8'))
EDGE = int(CFG['work']['statusScreenshots']['longestEdgePx'])
CAP = 30   # caption strip, px
GAP = 6    # between the two pictures, px
BG = (12, 14, 20)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def load(path):
    im = Image.open(path)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        flat = Image.new('RGB', im.size, (0, 0, 0))
        flat.paste(im, mask=im.split()[-1])
        return flat
    return im.convert('RGB')


def caption(draw, x, y, w, head, words, colour):
    fb, fr = font(FONT_B, 14), font(FONT, 14)
    draw.rectangle([x, y, x + w - 1, y + CAP - 1], fill=BG)
    draw.text((x + 10, y + 7), head, font=fb, fill=colour)
    hx = x + 10 + draw.textlength(head, font=fb) + 8
    room = x + w - 10 - hx
    while words and draw.textlength(words, font=fr) > room:
        words = words[:-2].rstrip() + '\u2026' if len(words) > 2 else ''
    draw.text((hx, y + 7), words, font=fr, fill=(214, 220, 232))


def fit(size, w=None, h=None):
    sw, sh = size
    if w is not None:
        return w, max(1, round(sh * w / sw))
    return max(1, round(sw * h / sh)), h


def main():
    p = argparse.ArgumentParser()
    p.add_argument('cmd', choices=['beside', 'one', 'row'])
    p.add_argument('--new', required=True, nargs='+')
    p.add_argument('--approved')
    p.add_argument('--what', required=True)
    p.add_argument('--slug', required=True)
    p.add_argument('--standin', action='store_true')
    a = p.parse_args()

    news = [load(f) for f in a.new]
    new = news[0]
    head_new = 'NEW, STAND-IN:' if a.standin else 'NEW:'
    col_new = (255, 196, 96) if a.standin else (140, 220, 160)

    if a.cmd == 'row':
        aspect_sum = sum(im.size[0] / im.size[1] for im in news)
        h = min(EDGE - CAP, int((EDGE - GAP * (len(news) - 1)) / aspect_sum))
        widths = [round(im.size[0] * h / im.size[1]) for im in news]
        total = sum(widths) + GAP * (len(news) - 1)
        sheet = Image.new('RGB', (total, h + CAP), BG)
        x = 0
        for im, w in zip(news, widths):
            sheet.paste(im.resize((w, h), Image.LANCZOS), (x, CAP))
            x += w + GAP
        caption(ImageDraw.Draw(sheet), 0, 0, total, head_new, a.what, col_new)
    elif a.cmd == 'one':
        w, h = fit(new.size, w=EDGE)
        if h + CAP > EDGE:
            w, h = fit(new.size, h=EDGE - CAP)
        sheet = Image.new('RGB', (w, h + CAP), BG)
        sheet.paste(new.resize((w, h), Image.LANCZOS), (0, CAP))
        caption(ImageDraw.Draw(sheet), 0, 0, w, head_new, a.what, col_new)
    else:
        if not a.approved:
            sys.exit('beside needs --approved')
        app = load(a.approved)
        name = os.path.basename(a.approved)
        for cut in ('Weather App - ',):
            name = name.replace(cut, '')
        name = os.path.splitext(name)[0]
        # Stacked: both at one width W; total height must fit EDGE.
        ratio_sum = new.size[1] / new.size[0] + app.size[1] / app.size[0]
        w_stack = min(EDGE, int((EDGE - 2 * CAP - GAP) / ratio_sum))
        # Side by side: both at one height H; total width must fit EDGE.
        aspect_sum = new.size[0] / new.size[1] + app.size[0] / app.size[1]
        h_side = min(EDGE - CAP, int((EDGE - GAP) / aspect_sum))
        w_side_new = round(new.size[0] * h_side / new.size[1])
        if w_stack >= w_side_new:
            wn, hn = fit(new.size, w=w_stack)
            wa, ha = fit(app.size, w=w_stack)
            sheet = Image.new('RGB', (w_stack, hn + ha + 2 * CAP + GAP), BG)
            d = ImageDraw.Draw(sheet)
            caption(d, 0, 0, w_stack, head_new, a.what, col_new)
            sheet.paste(new.resize((wn, hn), Image.LANCZOS), (0, CAP))
            y = CAP + hn + GAP
            caption(d, 0, y, w_stack, 'APPROVED:', name, (150, 190, 255))
            sheet.paste(app.resize((wa, ha), Image.LANCZOS), (0, y + CAP))
        else:
            wn, hn = fit(new.size, h=h_side)
            wa, ha = fit(app.size, h=h_side)
            sheet = Image.new('RGB', (wn + wa + GAP, h_side + CAP), BG)
            d = ImageDraw.Draw(sheet)
            caption(d, 0, 0, wn, head_new, a.what, col_new)
            sheet.paste(new.resize((wn, hn), Image.LANCZOS), (0, CAP))
            caption(d, wn + GAP, 0, wa, 'APPROVED:', name, (150, 190, 255))
            sheet.paste(app.resize((wa, ha), Image.LANCZOS), (wn + GAP, CAP))

    assert max(sheet.size) <= EDGE, sheet.size
    stamp = datetime.now(ZoneInfo('America/Boise')).strftime('%m%d-%H%M')
    out_dir = os.path.join(ROOT, 'out', 'status')
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, f'{stamp}-{a.slug}.jpg')
    sheet.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
    print(f'{os.path.relpath(out, ROOT)}  {sheet.size[0]}x{sheet.size[1]}  {os.path.getsize(out):,} bytes')


if __name__ == '__main__':
    main()
