# D333: the kit record after D332 (the lead). Usage, from the main repo:
#   python3 /tmp/p163/kit167.py "<STAMP h:mm PM>" "Dec 7" <TREE> <ROOM> <SIZE> "<QC line>" [dry]
# Part 1 (this file's first half): kit/FAULTS.md rows 187 to 232, the tails, the counts line.
# Part 2: kit/PROGRESS.md record D333, the t[8] clause, rainbow's row; kit/spec/DATA.md 3.12's row.
import sys, re
sys.path.insert(0, '/tmp/p163')
STAMP, DAY, TREE, ROOM, SIZE, QC = sys.argv[1:7]
DRY = len(sys.argv) > 7 and sys.argv[7] == 'dry'
import d333_parse as P, d333_build as Bd, d333_table as T
C = P.sections('C-rows-notes.md', stop='# Not drafted as rows, with the reason')

def clean(s):
    for ch in ('\u2014', '\u2013'):
        assert ch not in s, (ch, s[max(0, s.index(ch) - 60):s.index(ch) + 60])
    x = s.replace('`!hold.ranOut`', '')
    assert '!' not in x, x[max(0, x.index('!') - 60):x.index('!') + 60]

# ---- N-now.md: '## A1' sections with '- Now: ...' bullets; '## Fault N' sections with plain bullets
def nnow():
    rows, tails, cur, kind = {}, {}, None, None
    for line in open('/tmp/d333-rows/N-now.md', encoding='utf8').read().split('\n'):
        m = re.match(r'^## ([AB]\d+)\s*$', line); f = re.match(r'^## Fault (\d+)\s*$', line)
        if m: cur, kind = m.group(1), 'r'; rows[cur] = []; continue
        if f: cur, kind = f.group(1), 't'; tails[cur] = []; continue
        if line.startswith('# ') or not line.strip() or cur is None: continue
        x = line[2:].strip() if line.startswith('- ') else line.strip()
        (rows if kind == 'r' else tails)[cur].append(x)
    return rows, tails
NROWS, NTAILS = nnow()
def now_of(i):
    b = [re.sub(r'^Now:\s*', '', x).strip() for x in NROWS.get(i, [])]
    b = [x for x in b if x and not re.match(r'^[Nn]othing later', x)]
    if not b: return ''
    x = ' '.join(Bd.dot(y[0].upper() + y[1:]) for y in b)
    return 'BY THE NOTES OF 1:29 TO 3:45 PM MT: ' + x

# ---- the lead's own later lines (after 3:47 PM MT), by draft id
LATER = {
 'C2': '',
 'C3': "LATER (the lead's notes, 4:11 to 4:24 PM MT): the tools' head `9e95ec7d` holds the ready helper (one wait with a limit of 120 s for a capture's page and 180 s for the film's, ending red with the door's own words; `tests/tools-ready.test.mjs`); its gate whole and green 3:04:16 to 4:10:33 PM MT, MEASURED by the tools; TAKE (44), tree 34 = `73af8933`, 4:24:10 PM MT; quick check 154 whole green with that test in it (node tests 41 of 41, MEASURED by the lead). MEND IN TREE 34; not walked on main.",
 'C10': "LATER (the lead's notes, 4:11 to 4:24 PM MT): the let-out list is mended in the tools' head `9e95ec7d` (22 names to 19: kind `heavy_rain`, screen `week` and `places` are back in the gate's set), gate whole and green, MEASURED by the tools; TAKE (44), tree 34 = `73af8933`, 4:24:10 PM MT. MEND IN TREE 34; ruling 3 (a stale list ends the run with exit 2) is the tools' commit `13466be3`, pushed (head `a35d4b7b`, merged with `225ad2c3`; its 30 node tests green, MEASURED by the tools, 4:42 PM MT); ruled 4:44 PM MT: it rides one gate with the weigh as two commits; not in the tree.",
 'C15': "LATER (4:11 to 4:26 PM MT): the tools' yes: with the dead text out, the one NOT_LINKED entry of `tools/compile.mjs` is struck (lines 62 to 65 on `9e95ec7d`, four lines, the tools' own count), so the count reads 91 of 91; it rides the world's head as a commit named `seam (tools)`. Not built yet.",
 'C6': "LATER (4:08 PM MT): the step's mend is GO in scratch after the inner materials' gate, ceiling 110 B together with `bowMarkMat`'s release (fault 231); nothing committed before the lead's word.",
 'C14': "LATER (4:08 PM MT): its release rides the step's mend (fault 223), GO in scratch after the inner materials' gate, ceiling 110 B for both.",
 'C8': "RULED 4:08 PM MT: the world's reading is accepted as STATED (the grain is drawn new each frame on purpose, `kit/07-QUALITY-BAR.md` line 219); the proof by the raw view is asked of the rain with gate 78's report; if the raw views of the loop's first and last frame are equal, this row is declined as no fault.",
}
LATER.update({
 'A1': "LATER (the frame's lines of 3:54, 4:09 and 4:31 PM MT, MEASURED by it): the small head's chain on `581ca061` has its lines 1 to 19 each at exit 0 (the whole suite 0 in 803 s; `every` 0 in 186 s, the live page answered 9.8 s after it was asked for); left `levelcells`, `everyworld` and the tree's own level probe; reckoned end about 5:50 PM MT (STATED). Not in the tree.",
 'A3': "LATER: MEND IN TREE 34: the water's gated head `02eadac6` (the knee; its whole compile set 3:51:48 to 4:23:57 PM MT: 16 pages, 660 programs linked, 0 failed, exit 1 by three let-out names alone, ruled green) is take (45), tree `da2f0ac3`, pushed 4:32:52 PM MT (591,744 B, 65 B more, MEASURED by the lead); by the water's measure 40 runs of type under 3 to 1 fall to none in twelve cases. Not walked on main.",
 'A5': "LATER: the let-out list is mended in take (44), tree `73af8933`, 4:24:10 PM MT (fault 227).",
 'A17': "LATER (the tools, 4:42 PM MT, MEASURED by it): the edited stand-ins' first draw PASSED on `9e95ec7d`'s build: exit 0, 28 lines, 0 px differ, 1,730.9 s against 1,239.8 s on `f662ec27` this morning, 69 s under its limit of 30 minutes; fourteen kinds' pages each about 25 s longer than this morning (the five night kinds 51.8 to 59.7 s for 25.1 to 34.8 s); the cause UNKNOWN; the growth find's walk began 4:42 PM MT (joins 28 to 31 and `a98bf4d9`). Ruled 4:44 PM MT: the limit is not raised; the walk names the cause first.",
 'A20': "LATER (the stage, 4:28 PM MT): way B is built as head `5cb127ca` on `agent/stage-ticks` (56 marks; 510 B by its lab build, MEASURED by it), in its gate since 4:27:46 PM MT; not in the tree.",
 'B1': "LATER: the longer bank's gate ended whole and green (`4a5843c5`, 3:33:37 to 4:02:00 PM MT, MEASURED by the vapour). Ruled 4:28 PM MT: the reduced-motion head is next (the word read from `frame.reducedMotion`), with the eyes' lines out (81 B back) as its own commit in it. Not built.",
 'B5': "LATER: (P)'s gated head `2b23f36e` (gate 70 whole green on the exact head, MEASURED by the small icons, 4:05 PM MT: `TEAR.times` 4, its own number over the family's count, `DROPS.cycles` untouched) is IN TREE 34 as take (43), `fce84dcb`, 4:15:38 PM MT (591,679 B, 56 B more, MEASURED by the lead); quick check 153 whole green 4:23:48 PM MT. (Q), the kit's fall seconds (+63 B MEASURED by it), RULED NO as drawn at 4:31 PM MT (under it the cloud stands bare at some frames); the hang way is ordered as one more scratch strip with three mends, ceiling 110 B. Not walked on main.",
 'B9': "LATER: ruled 4:31 PM MT for the lanes' hang strip (its mend 1): nothing is drawn under 3 device px; whether that reaches I13's fading rod is not said.",
 'B10': "LATER (the small icons' cell in scratch on `73af8933`, 4:42 PM MT, nothing committed; looked at whole by the lead): MEASURED by it, the block's mean and its R minus B: the picture (123, 121, 129) and -6; the tree (168, 157, 142) and +26; (a) the sun's share of the tube at 0.35 (145, 136, 127) and +18, at 0.6 +23; (b) the lean at 0.6 +21; five other pages equal by hash; (a) +28 B with 0.35, (b) +36 B with 0.6. By its eye and the lead's none of them is the picture's pale grey rim with a white point; (a) 0.35 is a duller cream wedge of the same shape. RULED 4:42 PM MT: way (a), way (b) dropped; 0.15 and 0 are drawn, and the larger at which R minus B is at most +8 with no yellow by eye is one commit in the hang strip's head (ceiling 30 B); else nothing is committed and the yellow stays a difference.",
 'B11': "LATER (the family, 4:18 and 4:38 PM MT): the ball's second gate runs on `7aaef3c4` (the mend `92bc8be3`, merged with tree 34 at `23534658`) since 4:15 PM MT, each line so far exit 0 (MEASURED by it); ends about 5:50 PM MT (STATED). Not in the tree.",
})
EXTRA_WHAT = {
 'C2': "SEEN BY THE LEAD on the land's sheet of 11:47 AM MT (`out/status/1207-1147-land-jars.jpg`, Desktop, iPad, iPhone and one jar at 1:1, approved 16 beside ours at frame 600): ours are tall clear shells with one thin bright outline and a flat tan card inside as the stand-in for the weather; each stands on a flat grey square slab. The picture's jars are lower and rounder with a thick lit rim, beads of water on the wall and mist at the foot, each over a round glass base with its image in the sea, and each holds its place's own sculpture (a rain cloud, a sun, a fog cloud, a storm cloud with a bolt, a crescent with stars). On iPhone ours shows one row of two jars where the picture has two rows of two.",
}
def where_time(i):
    return {"A": "AT D332'S TIME", "B": "AT THE NOTES' TIME (about 1:30 PM MT)", "C": "AT THE NOTES' TIME (about 3:45 PM MT)"}[i[0]]
E = "open. Entered at " + STAMP + " MT, " + DAY + " (D333)"
def sec_of(i): return (P.A if i[0] == 'A' else P.B if i[0] == 'B' else C)[i]
def word(x):
    x = x.replace('B-fault ', 'fault ')
    x = x.replace("by the writer", "by the rows' writer")
    x = x.replace("the order's word", "the word of the lead's order for these rows")
    x = x.replace('"approved 16" in the order of 3:45 PM MT; no line of the notes names it.', 'approved 16, the Places page (named by the lead; no line of the notes names it).')
    x = x.replace('("line 205" in the order of 3:45 PM MT; the notes give no line number)', "(`kit/03-METHOD.md` line 205, read by the lead on main: in haze the air within 20 degrees of the sun is at least 1.5 times as bright as the air opposite it, and smoke passes at least twice as much red as blue from the sun's disc)")
    x = x.replace('stand in the order for this row;', "stand in the lead's order for this row (by the lead's read on main: MOTION 9.3 is The moves, line 1122; METHOD line 304 is the counter of things made after the preloader, line 308 its tests `made-early` and `slice-short`);")
    assert 'in the order of' not in x and 'the order for this row' not in x, x[:80]
    return x
XR = dict(T.XREF)
for n, i, j, kind, level, owner in T.ROWS:
    XR.setdefault(i, n)
    if j: XR.setdefault(j, n)
T.XREF = XR
NEW = []
for n, i, j, kind, level, owner in T.ROWS:
    now = ' '.join(x for x in (now_of(i), LATER.get(i, '')) if x)
    r = Bd.row(n, sec_of(i), kind, level, owner, E, joined=(P.B[j] if j else None), extra_what=EXTRA_WHAT.get(i, ''), now=now, xref=T.XREF, where_time=where_time(i))
    r = re.sub(r'\s*See B-fault %d\.' % n, '', r)
    r = r.replace(' (see fault %d)' % n, '')
    r = r.replace('see B-fault %d' % n, 'it follows in this row').replace('B-fault ', 'fault ')
    pp = r.split(' | ')
    assert len(pp) == 9, (n, len(pp))
    ti = re.sub(r'\s*\((JOINED|the lead to confirm that it is entered)\)\s*$', '', sec_of(i)['title']).strip()
    for w in ('bowMarkMat', 'SLAB_TOP_LINE', 'texSubImage2D'):
        if w in ti and '`' + w + '`' not in ti: ti = ti.replace(w, '`' + w + '`')
    pp[3] = ti + ': ' + pp[3]
    r = ' | '.join(pp)
    r = word(' '.join(r.split()))
    clean(r); assert r.count(' | ') == 8 and r.endswith(' | none |'), (n, r.count(' | '))
    NEW.append(r)
if DRY:
    for r in NEW: print(r[:6], len(r), r.count('`') % 2)
    print('rows', len(NEW), 'chars', sum(len(r) for r in NEW))
if DRY:
    open('/tmp/p163/rows-dry.md', 'w', encoding='utf8').write('\n\n'.join(NEW))
    lv = {}
    for n, i, j, kind, level, owner in T.ROWS: lv[level] = lv.get(level, 0) + 1
    print('levels', lv)

# ---------- the tails ----------
def bul_text(bs):
    out = []
    for lab, txt in bs:
        x = ((lab + ': ') if lab else '') + txt
        x = x.strip()
        if not x: continue
        out.append(Bd.dot(x[0].upper() + x[1:]))
    return ' '.join(out)
TAILTXT = {}
for n, v in P.TA.items():
    TAILTXT.setdefault(int(n), []).append("D333, FROM D332'S TIME (written to the row at " + STAMP + " MT, " + DAY + "): " + Bd.refs(bul_text(v['bul']), T.XREF))
for n, v in P.TB.items():
    TAILTXT.setdefault(int(n), []).append("D333, FROM THE NOTES OF 12:25 TO 1:30 PM MT: " + Bd.refs(bul_text(v['bul']), T.XREF))
for n, bs in NTAILS.items():
    b = [x for x in bs if not re.match(r'^Nothing later', x) and x.strip() not in ('Open.',)]
    if not b: continue
    TAILTXT.setdefault(int(n), []).append("D333, BY THE NOTES OF 1:29 TO 3:45 PM MT: " + Bd.refs(' '.join(Bd.dot(x) for x in b), T.XREF))
TAILS = {n: ' ' + word(' '.join(' '.join(x).split())) for n, x in sorted(TAILTXT.items())}
for n, x in TAILS.items():
    clean(x); assert ' | ' not in x and x.endswith(('.', ')', '?')), (n, x[-40:])
if DRY:
    for n, x in TAILS.items(): print('tail', n, len(x), x.count('`') % 2, '|', x[:110])
    open('/tmp/p163/tails-dry.md', 'w', encoding='utf8').write('\n\n'.join('## %d\n%s' % (n, x) for n, x in TAILS.items()))

# ---------- kit/FAULTS.md ----------
FP = 'kit/FAULTS.md'
t = open(FP, encoding='utf8').read().split('\n')
def rowi(n):
    k = [q for q, l in enumerate(t) if l.startswith('| %d |' % n)]
    assert len(k) == 1, (n, k); return k[0]
def tail(n, text):
    k = rowi(n)
    assert t[k].count(' | ') == 8, (n, t[k].count(' | '))
    assert text.startswith(' ') and ' | ' not in text
    assert text[:60] not in t[k], n
    j = t[k].rfind(' | ')
    i = t[k].rfind(' | ', 0, j)
    t[k] = t[k][:i] + text + t[k][i:]
    assert t[k].count(' | ') == 8
k = rowi(186)
assert t[k + 1].strip() == '' and not any(l.startswith('| 187 |') for l in t)
for q, r in enumerate(NEW): t.insert(k + 1 + q, r)
for n, x in TAILS.items(): tail(n, x)
_it = sorted(set([int(r.split(' | ')[0].strip('| ')) for r in NEW if ('MEND IN TREE 34' in r or 'is IN TREE 34' in r)] + [218]))
assert _it == [189, 191, 192, 193, 198, 200, 202, 204, 205, 209, 211, 213, 214, 218, 220, 227], _it
INTREE = ', '.join(('%d (for the jars)' % n) if n == 218 else str(n) for n in _it[:-1]) + ' and %d' % _it[-1]
a = "186 faults entered; 176 open (50 severe, 58 major, 39 minor, 29 the lead's)"
assert t[18].count(a) == 1, t[18][:200]
lv = {}
for n, i, j, kind, level, owner in T.ROWS: lv[level] = lv.get(level, 0) + 1
assert lv == {'Minor': 16, 'Major': 25, "the lead's": 4, 'Severe': 1}, lv
t[18] = t[18].replace(a, "232 faults entered; 222 open (51 severe, 83 major, 55 minor, 33 the lead's)")
b = "so not counted, D332), none closed yet."
assert t[18].endswith(b), t[18][-80:]
t[18] = t[18][:-len(b)] + ("so not counted, D332; 187 to 232 entered from the lead's drafts of D332's finds and of the notes of 12:25 to 3:45 PM MT, Dec 7, with tails on 107, 139, 140, 144, 149, 154, 167, 173, 178, 180, 183 and 184; the mends in tree 34 on rows " + INTREE + " are not yet walked on main, so not counted, D333), none closed yet.")
clean(t[18][-420:])
if not DRY:
    open(FP, 'w', encoding='utf8').write('\n'.join(t))
print('faults ok', len(t), 'lines; rows', sum(1 for l in t if re.match(r'^\| \d+ \|', l)))
if len(sys.argv) > 8 and sys.argv[8] == 'faults-only':
    sys.exit(0)
