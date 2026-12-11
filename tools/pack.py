#!/usr/bin/env python3
"""npm run pack -- <unit>: a reviewer's pack, a folder a fresh critic can judge from files alone.

  npm run pack -- <unit> [--pairs-a-sheet 2]

Made from what `npm run unit -- <unit>` drew (run that first). It draws nothing itself.

  out/work/packs/<unit>/
    README.md            what the files are and how they are named
    LISTING.txt          every file with its bytes and its sha256
    judge/stills/<n>-<id>/whole-A.png, whole-B.png        the view whole, no edge over 1568 px
    judge/stills/<n>-<id>/full-tile-r<r>c<c>-A.png, -B.png  the same view at full size, on a fixed grid
    judge/stills/<n>-<id>/full-<region>-A.png, -B.png     the regions the unit's rows name, at full size
    judge/pairs/pairs-NN.jpg                              A left, B right, at one size
    judge/motion/motion-NN.jpg                            the clip as frames in a row, a sheet a part
    notes/unit-rows.md   the unit's rows of kit/02-SUBJECT.md, The units
    notes/unit-sheet.md  kit/sheets/<unit>.md
    notes/faults.md      the faults carried (kit/FAULTS.md)
    notes/standins.md    the count of stand-ins
  out/work/packs/<unit>.key.json     which of A and B is ours: kept OUT of the folder until the reviews are in
  out/work/packs/<unit>.records/     the records of the pack's pictures (they name their sources, so they stay out too)

`judge/` is what a critic who must not know which picture is whose is handed (kit/shared/quality-bar.md,
rule 30; kit/07-QUALITY-BAR.md, Packs): of each view one picture is ours and one is the approved picture,
A or B by a fixed draw from the config's seed, the unit and the still, both written new as plain PNG with
nothing of the source file's own record. `notes/` is for a critic who is to know the unit. Nothing in the
folder names a maker: a line of a copied kit file that does is left out and counted, and the pack fails
if any byte of it still holds such a name.
"""
import hashlib, json, os, re, shutil, sys
sys.dont_write_bytecode = True  # these scripts import one another; no __pycache__ is left in tools/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from PIL import Image
from pictures import drawable, READ_EDGE, ROOT, WORK, config, fit, frame_record, load, rel, save_png, sha_file, source, unit_pair, unit_record, write_record
from crops import AGAINST_WHOLE, grid_regions, region_pair
from sheet import pair_sheets, unit_motion

# A line of a copied text that holds one of these is left out of the pack.
NAMES = re.compile(r'perplexity|anthropic|openai|claude|chatgpt|\bgpt\b|gemini|copilot|\bA\.?I\.?\b|\bLLM\b|language model|\bagents?\b|\bbot\b|sandbox', re.I)
# No byte of the pack may hold one of these.
FORBIDDEN = [b'perplexity', b'anthropic', b'openai', b'chatgpt']


def clean_text(text):
    kept, dropped = [], 0
    for line in text.split('\n'):
        if NAMES.search(line):
            dropped += 1
            kept.append('[a line is left out of this copy]')
        else:
            kept.append(line)
    return '\n'.join(kept), dropped


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text if text.endswith('\n') else text + '\n')


def unit_rows(unit, cfg):
    """The section The units of kit/02-SUBJECT.md, with of its table only the head and the unit's own row."""
    text = open(os.path.join(ROOT, 'kit', '02-SUBJECT.md'), encoding='utf-8').read()
    start = text.index('## The units')
    end = text.index('\n## ', start + 5)
    lines = text[start:end].split('\n')
    group = next(entry['group'] for entry in cfg['units'] if entry['id'] == unit)
    rows = [i for i, line in enumerate(lines) if line.startswith('| ') and not line.startswith('| Unit ') and not line.startswith('| ---')]
    own = [i for i in rows if f'`{unit}`' in lines[i].split('|')[1]]
    if not own and group == 'showcase':
        own = [i for i in rows if lines[i].startswith('| The other 24 kinds')]
    if not own:
        raise SystemExit(f'kit/02-SUBJECT.md, The units, has no row for {unit}.')
    return '\n'.join(line for i, line in enumerate(lines) if i not in rows or i in own)


def faults_of(unit):
    path = os.path.join(ROOT, 'kit', 'FAULTS.md')
    if not os.path.exists(path):
        return f'# Faults carried: `{unit}`\n\nNone is carried. The fault list (`kit/FAULTS.md`) does not exist yet: no judged round has written one.\n', 0
    lines = open(path, encoding='utf-8').read().split('\n')
    out, on, depth, count = [], False, 0, 0
    for line in lines:
        head = re.match(r'^(#+) ', line)
        if head:
            if on and len(head.group(1)) <= depth:
                on = False
            if not on and re.search(rf'\b{re.escape(unit)}\b', line):
                on, depth = True, len(head.group(1))
        if on or (not head and re.search(rf'`{re.escape(unit)}`', line)):
            out.append(line)
            count += 1 if re.match(r'^\s*(\||-|\d+\.)', line) else 0
    if not out:
        return f'# Faults carried: `{unit}`\n\nNone is carried: `kit/FAULTS.md` holds no line for this unit.\n', 0
    return f'# Faults carried: `{unit}`\n\nThe lines of `kit/FAULTS.md` for this unit, as they stand.\n\n' + '\n'.join(out) + '\n', count


def standins_of(unit, held):
    parts = json.load(open(os.path.join(ROOT, 'parts', 'PARTS.json'), encoding='utf-8'))['parts']
    own = [part for part in parts if part.get('unit') == unit]
    stand = [part for part in own if part['state'] == 'stand-in']
    # A part not made (the state `not-made`) is its own number beside the stand-ins: a unit with one is not whole.
    not_made = [part for part in own if part['state'] == 'not-made']
    frames = []
    for row in drawable(held['stills'], say=False):
        record = frame_record(os.path.join(ROOT, row['file'])) or {}
        frames.append((row['id'], record.get('standIns'), record.get('standInNames') or []))
    counts = sorted({n for _, n, _ in frames if n is not None})
    text = [f'# Stand-ins: `{unit}`', '',
            f'- Parts of this unit in the parts register (`parts/PARTS.json`): {len(own)}, of which stand-ins: **{len(stand)}**, not made: **{len(not_made)}**.',
            f'- Stand-ins in the whole register, as each judged frame itself reports: {", ".join(str(n) for n in counts) if counts else "not reported"} (of {len(parts)} parts in all; this counts every unit, not this one alone).',
            '- A stand-in anywhere in a unit holds its score at 4 or less (the quality bar, rule 35).', '']
    if stand:
        text += ['| Stand-in | What the register says of it |', '| --- | --- |'] + [f'| `{part["name"]}` | {str(part.get("says", "")).replace("|", "/")} |' for part in stand]
    if not_made:
        text += ['', '| Not made | What the register says of it |', '| --- | --- |'] + [f'| `{part["name"]}` | {str(part.get("says", "")).replace("|", "/")} |' for part in not_made]
    return '\n'.join(text) + '\n', len(stand), counts


def main():
    args = [word for word in sys.argv[1:]]
    per = 2
    if '--pairs-a-sheet' in args:
        at = args.index('--pairs-a-sheet')
        per = int(args[at + 1])
        del args[at:at + 2]
    if len(args) != 1 or args[0].startswith('-'):
        raise SystemExit('Usage: npm run pack -- <unit> [--pairs-a-sheet 2]')
    unit = args[0]
    cfg = config()
    held = unit_record(unit)
    if held['owed']:
        raise SystemExit(f'`npm run unit -- {unit}` still owes {len(held["owed"])} frames ({", ".join(held["owed"][:6])}). Run it until it ends 0.')
    packs = os.path.join(WORK, 'packs')
    out = os.path.join(packs, unit)
    records = os.path.join(packs, f'{unit}.records')
    for folder in (out, records):
        if os.path.exists(folder):
            shutil.rmtree(folder)
    judge = os.path.join(out, 'judge')
    key = {'unit': unit, 'says': 'Which of A and B is ours. Keep this file from every reviewer until the reviews are in.', 'stills': {}}
    made = []
    sheet_pairs = []
    lines = []
    said = []
    against = []
    for n, row in enumerate(held['stills'], start=1):
        # A view the page cannot draw as its row asks is not in the pack; a view outside the unit's clip is, and both are said.
        if row.get('notDrawable'):
            said.append(f'- View {n}, {row["shows"]}: **not drawn**. {row["notDrawable"]}')
            print(f'  {row["id"]}: NOT DRAWABLE, not in the pack')
            continue
        if row.get('outsideClip'):
            said.append(f'- View {n}, {row["shows"]}: this still is not a frame of the clip below: {row["outsideClip"]}.')
        ours, approved, _ = unit_pair(unit, row['id'])
        how = 'camera match' if row['compare'] == 'camera' else 'look comparison, not a camera match' if row['compare'] == 'look' else 'no approved picture at this view: judged alone'
        folder = os.path.join(judge, 'stills', f'{n}-{row["id"]}')
        draw = hashlib.sha256(f'{cfg["seed"]}:{unit}:{row["id"]}'.encode()).digest()[0] % 2
        letters = {'ours': 'AB'[draw], 'approved': 'AB'[1 - draw]} if approved else {'ours': 'A'}
        key['stills'][row['id']] = {'A': 'ours' if letters['ours'] == 'A' else 'approved', 'B': ('ours' if letters['ours'] == 'B' else 'approved') if approved else None, 'compare': row['compare'], 'key': row.get('key')}
        entry = {'still': row['id'], 'shows': row['shows'], 'compare': row['compare'], 'ours': source(ours), 'approved': source(approved) if approved else None, 'files': []}
        sizes = {}
        held_pictures = {who: load(path) if path else None for who, path in (('ours', ours), ('approved', approved))}
        for who, path in (('ours', ours), ('approved', approved)):
            if not path:
                continue
            im = held_pictures[who]
            sizes[who] = im.size
            letter = letters[who]
            file = os.path.join(folder, f'whole-{letter}.png')
            save_png(fit(im, READ_EDGE, READ_EDGE), file)
            entry['files'].append({'file': rel(file), 'of': who})
            for region in grid_regions(im.size) + list(row.get('regions', [])):
                # A region against the whole (tools/crops.py): ours magnified by a whole number with its pixels kept, the approved picture whole.
                _, crop, times = region_pair(region, held_pictures['ours'], held_pictures['approved'])[who]
                file = os.path.join(folder, f'full-{region["name"]}-{letter}.png')
                save_png(crop, file)
                entry['files'].append({'file': rel(file), 'of': who, 'share': region['box']})
                if region.get('against') == AGAINST_WHOLE and approved and who == 'ours':
                    against.append(f'- `judge/stills/{n}-{row["id"]}/full-{region["name"]}-A.png`, `-B.png`: one of the two is the region `{region["name"]}` of its view magnified {times} times with its pixels kept and nothing smoothed (the region is {crop.size[0] // times} by {crop.size[1] // times} px of a view {im.size[0]} by {im.size[1]} px); the other is its picture whole at its own pixels. Judge the look and allow for the size.')
        made.append(entry)
        if approved:
            a, b = (ours, approved) if letters['ours'] == 'A' else (approved, ours)
            sheet_pairs.append((a, b, '', '', f'{n}-{row["id"]}: A left, B right. {row["shows"]} ({how})'))
        size_words = ', '.join(f'{w}x{h}' for w, h in sorted(set(sizes.values())))
        lines.append(f'| `judge/stills/{n}-{row["id"]}/` | {row["shows"]} | {how} | {size_words} px |')
    pair_files = pair_sheets(sheet_pairs, 'pairs', os.path.join(judge, 'pairs'), captions=False, per=per, records=records) if sheet_pairs else []
    motion_files = unit_motion(unit, 'motion', os.path.join(judge, 'motion'), records=records) if held['clip'] else []

    notes = os.path.join(out, 'notes')
    dropped = {}
    rows_text, dropped['notes/unit-rows.md'] = clean_text(f'# The unit\'s rows: `{unit}`\n\nFrom `kit/02-SUBJECT.md`, The units. Of the table only this unit\'s row is copied.\n\n' + unit_rows(unit, cfg))
    write_text(os.path.join(notes, 'unit-rows.md'), rows_text)
    sheet_path = os.path.join(ROOT, 'kit', 'sheets', f'{unit}.md')
    if os.path.exists(sheet_path):
        sheet_text, dropped['notes/unit-sheet.md'] = clean_text(open(sheet_path, encoding='utf-8').read())
    else:
        sheet_text, dropped['notes/unit-sheet.md'] = f'# Unit sheet: `{unit}`\n\nNot written yet: `kit/sheets/{unit}.md` does not exist.\n', 0
    write_text(os.path.join(notes, 'unit-sheet.md'), sheet_text)
    faults_text, fault_lines = faults_of(unit)
    faults_text, dropped['notes/faults.md'] = clean_text(faults_text)
    write_text(os.path.join(notes, 'faults.md'), faults_text)
    stand_text, stand_count, frame_counts = standins_of(unit, held)
    stand_text, dropped['notes/standins.md'] = clean_text(stand_text)
    write_text(os.path.join(notes, 'standins.md'), stand_text)

    clip = held['clip']
    readme = [
        f'# Reviewer\'s pack: `{unit}`', '',
        'Everything needed to judge this unit is in this folder. Judge from these files alone.', '',
        '## `judge/`: the pictures', '',
        'Each view is given as two pictures, **A** and **B**. One is the built frame and one is the approved picture of that view. Which is which is not told, and it is not the same letter from view to view.', '',
        '| Folder | The view | How the two stand to each other | Full size |', '| --- | --- | --- | --- |', *lines, '',
        '- A **camera match**: the two are the same view from the same camera and may be compared place by place.',
        '- A **look comparison, not a camera match**: the approved picture stands at another camera. Compare the look (glass, light, weather, water, sky), never the framing.',
        f'- `whole-A.png`, `whole-B.png`: the view whole, scaled so that no edge is over {READ_EDGE} px. For composition only: do not judge fine detail from them.',
        '- `full-tile-r<row>c<column>-A.png`, `-B.png`: the same view at full size, cut on a fixed grid with nothing scaled. Judge detail from these.',
        '- `full-<name>-A.png`, `-B.png`: a named region at full size, the same share of the frame from both.',
        *against,
        f'- `judge/pairs/pairs-NN.jpg`: A on the left and B on the right at one size, {per} views to a sheet at most.', '',
        '## `judge/motion/`: the clip as frames', '',
        (f'The unit\'s clip is {clip["frames"]} frames at {held["fps"]} frames a second ({clip["frames"] / held["fps"]:.2f} s): {clip["shows"]}. It is given as sheets of frames in a row, a sheet for each part of the clip ({", ".join(part["name"] + " " + str(part["frames"]) + " frames" for part in clip["parts"])}), evenly spaced, each with its frame number and its time in the clip. The motion was not watched as video: it is judged from these sheets. No approved picture shows motion, so there is nothing beside them.' if clip else 'The unit\'s rows give no clip.'), '',
        '## `notes/`: what is written of the unit', '',
        '- `notes/unit-rows.md`: what the unit covers, its approved pictures, its four fixed stills and its clip.',
        '- `notes/unit-sheet.md`: the unit\'s sheet, every fact of the plan about this unit with where it is written.',
        f'- `notes/faults.md`: the faults carried from earlier rounds ({fault_lines} lines).',
        f'- `notes/standins.md`: the count of stand-ins. In this unit: {stand_count}.', '',
        '`LISTING.txt` lists every file with its size and hash.',
    ]
    for part in (clip['parts'] if clip else []):
        if part.get('notDrawable') or clip.get('notDrawable'):
            said.append(f'- Clip part {part["name"]}: **not drawn**, no sheet. {part.get("notDrawable") or clip.get("notDrawable")}')
    if said:
        said_text, dropped['README.md'] = clean_text('\n'.join(said))
        readme += ['', '## What is not here, and what stands apart', '', said_text]
    if held['rows'].get('provisional'):
        readme += ['', '**These frames were drawn from provisional rows** (frame numbers and views not yet the judged ones). The pack is a trial of the pack, not a judged round.']
    write_text(os.path.join(out, 'README.md'), '\n'.join(readme))

    # The listing, and the proof that no byte names a maker.
    listing, found, total = [], [], 0
    for folder, _, names in sorted(os.walk(out)):
        for name in sorted(names):
            path = os.path.join(folder, name)
            data = open(path, 'rb').read()
            low = data.lower()
            found += [f'{os.path.relpath(path, out)}: {word.decode()}' for word in FORBIDDEN if word in low]
            total += len(data)
            listing.append(f'{hashlib.sha256(data).hexdigest()}  {len(data):>9}  {os.path.relpath(path, out)}')
    write_text(os.path.join(out, 'LISTING.txt'), '\n'.join(listing))
    key_path = os.path.join(packs, f'{unit}.key.json')
    write_record(key_path, 'pack.py', {
        **key, 'pack': rel(out), 'files': len(listing) + 1, 'bytes': total, 'rows': held['rows'], 'distHash': held['distHash'],
        'standInsInUnit': stand_count, 'standInsFramesReport': frame_counts, 'faultLines': fault_lines, 'linesLeftOut': dropped,
        'pairSheets': [rel(p) for p in pair_files], 'motionSheets': [rel(p) for p in motion_files], 'stills': key['stills'], 'made': made,
    })
    print(f'{rel(out)}: {len(listing) + 1} files, {total / 1e6:.1f} MB; {len(held["stills"])} views, {len(pair_files)} pair sheets, {len(motion_files)} motion sheets; stand-ins in the unit {stand_count}; fault lines {fault_lines}; lines left out of copied text {sum(dropped.values())}')
    print(f'{rel(key_path)}: the key, kept out of the folder')
    if found:
        print('A maker is named in the pack:\n  ' + '\n  '.join(found), file=sys.stderr)
        sys.exit(1)
    print('no byte of the pack holds a maker\'s name')


if __name__ == '__main__':
    main()
