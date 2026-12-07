import sys
STAMP, DAY, TREE, ROOM, SIZE = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
QC = sys.argv[6]   # the quick checks' line, written by the lead from the logs
def rd(p): return ' '.join(open(p, encoding='utf8').read().split())
RUN3 = rd('/tmp/d332-run3.txt')     # the third run's result, one clause
CUT3 = rd('/tmp/d332-cut3.txt')     # the 8:40 cut, one or more sentences
STAT = rd('/tmp/d332-st.txt')       # the statuses after one hundred twenty-eight, one sentence, or empty
LAST = rd('/tmp/d332-last.txt')
TAKES2 = rd('/tmp/d332-takes2.txt')   # takes 15 to 27
PARTL = rd('/tmp/d332-l.txt')         # part (l), what stands at the record's time
import json
TAILS = json.load(open('/tmp/d332-tails.json', encoding='utf8'))
QCS = rd('/tmp/d332-qc.txt')        # the quality check as sent, one or more sentences     # the last status's name in words, e.g. "one hundred twenty-nine"

def clean(s):
    assert '\u2014' not in s and '\u2013' not in s and '!' not in s.replace('`!hold.ranOut`', ''), s[:60]

# ---------- kit/FAULTS.md ----------
P = 'kit/FAULTS.md'
t = open(P, encoding='utf8').read().split('\n')
def row(n):
    k = [q for q, l in enumerate(t) if l.startswith('| %d |' % n)]
    assert len(k) == 1, (n, k); return k[0]
def tail(n, text):
    k = row(n)
    assert t[k].count(' | ') == 8, (n, t[k].count(' | '))
    assert text.startswith(' ') and text.endswith('.')
    clean(text); assert ' | ' not in text
    assert text[:40] not in t[k], n
    j = t[k].rfind(' | ')
    i = t[k].rfind(' | ', 0, j)
    t[k] = t[k][:i] + text + t[k][i:]
    assert t[k].count(' | ') == 8 and t[k].endswith(' | none |')

tail(174, ''' MEND IN TREE 34 (the sky's gated head `bd00ebf1`, taken in the second cut as part of `a3090d58`, 7:13 AM MT, Dec 7; D332 e): the seam and the line in `src/world/shared/shade.ts` and `src/world/sky/shaders.ts`, minus 2 B on its own tree and plus 4 B on the cut's, MEASURED by the sky; the seam alone moves nothing (eight stills equal by hash), the line moves iPhone Rain 1.35% of the pixels by 31 levels at most, iPhone Cloudy 0.72%, Desktop Rain 2.91%, iPad Rain 1.50%, and rainbow's four stills are equal. Seen by the lead on its sheets: the pale box behind the sculpture on iPhone under Rain and Cloudy and the pale bar on iPad under Rain are gone; on iPhone under Cloudy the sky over the line left of the ring stays a little paler. Not walked on main, so the fault stays open. The judge's cases of this fault are at noon (the kind at 12:00, `tests/standin-type.mjs` line 47), said by the sky at 7:14 AM MT.''')

tail(178, ''' LOOK 178 HALF (1) RULED NO (the stage's lab on `a3090d58`, never committed; its two sheets of 13 kinds on Desktop and iPhone of 7:35 AM MT, Dec 7, looked at whole by the lead; D332 e): the 13 kinds' bodies tilted at the Map's seat drawn in the over pass as the land's clouds are. The black shell goes and with it the outline: the suns' rays thin pale hairs, the thermometer's tube gone, the small cloud before the crescent a ghost, the state lines through the crescents, the crystal and the star, the crystal a pale lace on pale land on Desktop; better the suns' discs, full moon's rim and the crescents' backs. MEASURED by the stage: the seat lines alone plus 423 B (look-only as written), with the over pass plus 505 B, so half (1) is plus 82 B; triangles and calls the same row for row. Not built. Half (2), the mirror and the glint in the over pass, is asked of the world as a price and a look after its gate.''')

k = row(182)
assert t[k + 1].strip() == '' and not any(l.startswith('| 183 |') for l in t)
E = "open. Entered at " + STAMP + " MT, Dec 7 (D332 d)"
r183 = ("| 183 | the sky's judge, in the sky's mails of 6:30 and 6:56 AM MT, Dec 7 (MEASURED by its judge on its head `bd00ebf1` and on the tree before it alike; the judge's day is the kind at 12:00, `tests/standin-type.mjs` line 47, said by the sky at 7:14 AM MT)"
        " | iPad Now under `cloudy` and under `rain` at noon, the hour ring's words at the left on the pale sky; at rainbow's own hour iPad Now has 70 runs of type and none under 3 to 1, the lowest 4.65 (MEASURED by the sky's copy of the judge, in no head)"
        " | Words of the hour ring stand under 3 to 1 against the sky behind them: under Cloudy 5 words, the lowest \"8 PM\" at 1.78 to 1; under Rain 9 words, the lowest \"8 PM\" at 2.10 to 1. The counts are the same before and after the mend of fault 174."
        " | type; Type that cannot be read over the weather"
        " | Major"
        " | " + E + "; found 6:30 AM MT. Whose it is stays UNKNOWN: the sky's pale field at the left or the type's ground (the shade behind type, fault 125's family). The sky's look (ii) B for iPad's low left, ruled at 7:14 AM MT (one number by layout, not over 60 B), is its next head, with the kind's own hour in the judge as its own commit; the counts are read again on that head."
        " | sky, frame | none |")
r184 = ("| 184 | the stage's builder, on its live strips of 6:24 and 6:34 AM MT, Dec 7 (iPad and iPhone, `?kind=rain` and `?kind=snow`, tree `f4d2885b`; MEASURED by it at 1:1; both sheets looked at whole by the lead)"
        " | the move from Now to the Map and back under `rain` and under `snow`, on a live page on iPad and iPhone; Desktop not looked at"
        " | The fall neither eases with the move nor follows it. Under rain it is cut by the land's far edge with a level foot: whole to the share 0.30, a fringe at 0.36, gone at 0.48; on the way back a fringe at 0.62 and whole by 0.88. Under snow the flakes are drawn over the land in upright strings through the middle of the move, where the rain is hidden behind the land's far edge. At the Map's rest neither kind shows a fall."
        " | motion; a part that neither eases nor follows its move"
        " | Major"
        " | " + E + "; found 6:24 and 6:34 AM MT and sent to the rain's builder at once. The rain's eased share is its head after the cost head (`boxed` with the Map's patch); not built yet."
        " | rain | none |")
r185 = ("| 185 | the water's builder, in its counts of 7:31 AM MT, Dec 7 (MEASURED by it, one run each, on a live iPhone page of the cut tree `a3090d58`; counted first by it on an earlier tree, where it read 153 calls against 140 at high and 111 calls against 90 and 154,666 triangles against 150,000 at low); the hour ring's split by the small icons' builder at 8:00 AM MT (MEASURED by it)"
        " | iPhone Now on a live page under `kind=rain` at the low level; at the high level the page is under the table on both (337,750 triangles and 125 calls against 350,000 and 140)"
        " | At `low` the page draws 157,226 triangles and 98 calls against the table's 150,000 and 90, over by 7,226 and 8. By row at low: glass 59,200 triangles; rain 43,072 and 26 calls; hour ring 19,972 and 15 calls (tube 2,704, core 3,268, NOW mark 224, 12 hours at 1,148 each: the family's cloud 500 and three tears at 216); platforms 18,816 and 14 calls; water 11,200 and 5 calls; a row read as small icons, 4,924 and 12 calls, which is not the small icons' drawer by its own readout (0 calls) and whose drawer is asked of the water."
        " | cost; over the budget table"
        " | Major"
        " | " + E + "). RULED at 7:22 AM MT: the frost in iPhone's ring ball no for now (six programs more). RULED at 7:59 AM MT on the small icons' numbers: the ring's tears at the low level from 216 to 80 triangles each (minus 4,896 on the 12 hours) as a look first and then its own commit, not over 150 B; the hours' cloud by the family's `cloudDetail` 4 to 3 (minus 2,160) on the same sheet; the glints and the tube's sides no for now. The calls: nothing ordered; twelve hours as one draw would be a change in the glass. Not mended."
        " | small icons, rain, world; the rest the lead's to place | none |").replace("(D332 d)). RULED", "(D332 d). RULED")
r186 = ("| 186 | the lead, in the whole check of the thirty-second join's tree `f11b8066` (`tests/live-move.mjs` in the join's worktree, three runs between 7:37 and 8:05 AM MT, Dec 7, the second and third alone under the lock; MEASURED by the lead); the cause read from the code by the stage's builder at 8:00 AM MT (STATED by it; its sums checked by the lead against the logs)"
        " | the Map opened alone on a live page (`#/map`) whose land's file comes late, on a page slow enough that the third frame's tick comes over 8 s after the second's (the lead's machine, a frame every 5 to 7.6 s on the software card); on a real card UNKNOWN"
        " | The opening does not hold for the land. The hold begins and ends within 5 to 10 ms with no tick, and the frames shown next have the blue open on a sea whose land's file has not come (1 of 7 frames with the file 1.5 s late, 3 of 8 with it 12 s late). The cause: the live opening is 8 beats of 1 s counted from the second frame's tick on the picture's clock, which runs with the wall; a frame that takes longer reads past the opening's end, which switches the opening off for good (`src/capture/drawn.ts` line 500); the hold's redraw of the frame before is then the bare Map, lacks the land too, and `src/app/main.tsx` line 936 ends the hold. Where the third tick came 5.19 s after the second the hold held. The land stands whole once its file has come. ALSO THE CHECK'S OWN: `tests/live-move.mjs` line 396 reads only `!hold.ranOut`, so \"the hold ended on the land\" prints ok for a hold ended by `end()`; and the 12000 case's line \"from then it shows the sea without the land until the land has come\" fails on a page this slow, where the hold held 7.93 s and the file was in before the next frame shown."
        " | a screen broken on a live path, on a slow page; it holds the thirty-second join"
        " | Major"
        " | " + E + ", c). The live move ended with 66 ok and 3 failed (run 1, 7:37:15 to 7:44:38 AM MT), with 5 failed (run 2, 7:49:21 to 7:56:55 AM MT) and " + RUN3 + ". RULED at 8:01 AM MT: the thirty-second join is held; the mend is the frame's, one small head on `a3090d58` of three commits: a red unit line first (the tick's lines lifted into a function, `tests/frame-hold.test.ts`), then a tick carries the picture's clock at most N beats past the frame shown last while the hold watches (N = 2, named in `src/app/settings.ts`), then `openingHold()` says how the hold ended and line 396 reads that word, with the 12000 case's line made true on a slow page. The frame said yes at 8:03 AM MT. The proof is the live move whole with every line 0 on the lead's machine; then its gate, tree 34 and the next whole check."
        " | frame | none |").replace("(D332 d), c)", "(D332 c, d)")
for r in (r183, r184, r185, r186):
    clean(r); assert r.count(' | ') == 8 and r.endswith(' | none |'), (r[:8], r.count(' | '))
t.insert(k + 1, r183); t.insert(k + 2, r184); t.insert(k + 3, r185); t.insert(k + 4, r186)
for n in ('184', '185', '186', '154'):
    tail(int(n), ' ' + TAILS[n])
a = "182 faults entered; 172 open (50 severe, 54 major, 39 minor, 29 the lead's)"
assert t[18].count(a) == 1, t[18][:200]
t[18] = t[18].replace(a, "186 faults entered; 176 open (50 severe, 58 major, 39 minor, 29 the lead's)")
b = "D325), none closed yet."
assert t[18].endswith(b), t[18][-80:]
t[18] = t[18][:-len(b)] + "D325; 177 to 182 entered, D326 to D331; 183 to 186 entered; the mends of 174, 184 and 186 are in tree 34, seen by the lead on their builders' stills or measured by their builders, and not yet walked on main, so not counted, D332), none closed yet."
open(P, 'w', encoding='utf8').write('\n'.join(t))
print('faults ok')

# ---------- kit/PROGRESS.md: record D332 ----------
P = 'kit/PROGRESS.md'
t = open(P, encoding='utf8').read().split('\n')
assert not any(l.startswith('- D332,') for l in t)
k = [q for q, l in enumerate(t) if l.startswith('- D331,')]
assert len(k) == 1; k = k[0]
assert t[k + 1].strip() == '', t[k + 1][:80]
import re
notes = [(l[2:] if l.startswith('- ') else l) for l in open('/tmp/d332-notes.txt', encoding='utf8').read().split('\n') if l.startswith('- ') or re.match(r'^\d{1,2}:\d{2}', l)]
log = ' '.join('[%d] %s' % (n + 1, l.strip()) for n, l in enumerate(notes))
parts = [
 "- D332, " + DAY + ", 2026, " + STAMP + " MT, statuses one hundred twenty-two to " + LAST + ", tree 34 taken from `c3dd9607` to `" + TREE + "` in cuts and single takes of gated heads, the thirty-second join's whole check and its hold on the live move (fault 186), faults 183 to 186 entered, the look sample shown beside its pictures with a clip of one loop, the quality check's six sheets drawn on `f11b8066`, rainbow's last looks ruled, what stops when the quality clock runs out, the quality check sent to Brandon when it did (j), and what stands at the record's time (l, placed first). Each builder's number is STATED by it unless marked.",
 PARTL.replace('{STAMP}', STAMP).replace('{TREE}', TREE).replace('{SIZE}', SIZE).replace('{ROOM}', ROOM),
 '''(a) STATUSES. One hundred twenty-two went out at about 6:13 AM MT (the clock tool's stamp 6:08 AM MT; 33 h 12 min used; nine pictures; main `46783376`), one hundred twenty-three with the stamp 6:32 AM MT (33 h 36 min; six pictures; main `b4279751`), one hundred twenty-four with the stamp 6:45 AM MT (33 h 50 min; seven pictures; main `60c6b0d6`), one hundred twenty-five with the stamp 6:59 AM MT (34 h 03 min; the frame's sheets 3 to 6 as four pictures; main `3e116629`), one hundred twenty-six at 7:26 AM MT (the stamp 7:20 AM MT; 34 h 25 min; the look sample beside its pictures, thirteen stills and the loop's MP4; main `94c92da2`), one hundred twenty-seven at about 7:38 AM MT (the stamp 7:34 AM MT; 34 h 38 min; main `d87f9f79`) and one hundred twenty-eight at about 8:00 AM MT (the stamp 7:57 AM MT; 35 h 02 min used, 0 h 58 min left; three pictures; main `9b1154bc`).''' + (' ' + STAT if STAT else '') + ''' Project 4 of 10, `rainbow` 6 (a stand-in number), the lowest unit `sunny` 4.''',
 '''(b) TAKES INTO TREE 34, each a gated head with 0 bad trailers and a clean merge, `strict` 0 fail and 0 warn after it, all ten builders mailed. (1) 5:57 to 5:59 AM MT: the sky's `b18486cb` as `df568e03` (minus 278 B) and the vapour's `0c829d92` as `a726f20d` (minus 217 B). (2) 6:05 AM MT: the small icons' `71a88264` as `beb24124` and the family's `04fcf518` as `18a887cb` (609,779 B). (3) 6:11 AM MT: the rain's `6c9c156b` as `f4d2885b` (609,845 B). (4) THE 6:20 CUT: the world's `d64d1b98` as `f11b8066` (609,863 B, room 4,537 B; `fire.rayLine` by dress, `glitterGeo` behind the preloader). (5) THE SECOND CUT, 7:12:45 to 7:13:19 AM MT, `f11b8066` to `a3090d58` by seven gated heads: the land's `b53013c9` (way A, `rimFrom` 0.1, minus 1,499 B by its own number), the family's `3918dc0f` (the row's sun), the world's `3ee3b617` (look C with Sunny's entry), the sky's `bd00ebf1` (fault 174), the water's `39a0e87a` (the cost head with the crown), the small icons' `5ed30ddd`, the vapour's `ac0c4589` (the dip out and R4): 609,021 B of 614,400 B, room 5,379 B, 138 parts (89 built, 47 stand-ins, 2 fallback), all MEASURED by the lead. ''' + CUT3 + ' ' + TAKES2 + ''' Quick checks one hundred twelve to ''' + QC,
 '''(c) THE THIRTY-SECOND JOIN IS HELD. The whole check of `f11b8066` ran in the join's worktree from 6:26:42 AM MT: verify's nine lines all 0 (ended 7:37:15 AM MT), the unit sheet 0 (7:47:10 AM MT), but `tests/live-move.mjs` ended with 66 ok and 3 failed in run 1 (7:37:15 to 7:44:38 AM MT), with 5 failed in run 2 alone under the lock (7:49:21 to 7:56:55 AM MT) and ''' + RUN3 + ''' (all MEASURED by the lead). Every failing line is in the two cases new since join 31, the Map opened alone with the land's file late by 1.5 s and by 12 s. The cause, read from the code by the stage at 8:00 AM MT: on a page whose third tick comes over 8 s after its second the opening of 8 beats ends inside one frame, the hold's redraw lacks the land too, and `src/app/main.tsx` line 936 ends the hold at its first look; the check's line 396 cannot tell that end from an end on the land. Main stays at the thirty-first join (`54777995`) and the deployed files are the thirty-first join's. RULED at 8:01 AM MT: no join until every line of a live move run on the lead's machine is 0; the mend is the frame's (a red unit line, the clamp of N = 2 beats, the check's word), yes from the frame at 8:03 AM MT, a push by 8:35 AM MT STATED.''',
 '''(d) FOUR FAULTS ENTERED (186 entered; 176 open: 50 severe, 58 major, 39 minor, 29 the lead's; 10 declined). FAULT 183, major, whose UNKNOWN (sky, frame): on iPad Now at noon the hour ring's words at the left stand under 3 to 1 under Cloudy (5 words, the lowest 1.78) and under Rain (9 words, the lowest 2.10), MEASURED by the sky's judge; at rainbow's own hour none. FAULT 184, major, the rain's: the falls neither ease nor follow the move to the Map (rain cut by the land's far edge with a level foot, snow over the land in upright strings, none at the Map's rest). FAULT 185, major: iPhone Now live under rain at the low level draws 157,226 triangles and 98 calls against the table's 150,000 and 90, MEASURED by the water on `a3090d58`; the ring's tears at low ruled yes as a look first. FAULT 186, major, the frame's: (c) above.''',
 '''(e) TAILS: fault 174 (the sky's mend `bd00ebf1` in tree 34; the pale box and the pale bar gone by the lead's eye; not walked on main, so open) and fault 178 (look 178 half (1) ruled no; half (2) asked of the world). In the units' table `rainbow` carries 12 severe faults open (64, 65, 67, 68, 69, 70, 72, 73, 75, 117, 176, 181) where it read 9.''',
 '''(f) THE LOOK SAMPLE AND THE QUALITY CHECK'S SHEETS. Rainbow's four judged stills on `f11b8066` were drawn 6:27 to 6:30 AM MT in the join's worktree and shown beside `desktop-01`, `ipad-01`, `iphone-01` and `showcase-rainbow` in status one hundred twenty-six with the stage's clip of one loop (`Weather App - Look Sample - Rainbow Loop - 960x540.mp4`, 600 frames in 2,987 s, frames 120 and 600 equal pixel for pixel, MEASURED by it). The frame drew the 41 units' first judged stills on `f11b8066` between 6:33 and 6:56 AM MT as six sheets, ours left of approved, two pairs to a row, each looked at whole by the lead twice; `street` and `stage` have no approved picture. By the register on tree 34, 14 units besides `rainbow` have every part of their own built and are owed a First look (sunny, partly_cloudy, cloudy, rain, showers, heavy_rain, thunderstorm, snow, stars, full_moon, northern_lights, map, storm, glyphs); 26 hold stand-ins or have no part in the register. The quality check's message went out at 8:56 AM MT, when the clock tool said the hours were used up (j), with the six sheets, Preview 04's two files and the loop; it says that the thirty-second join is held.''',
 '''(g) THE RULINGS THAT STAND (each in the log below at its time). THE VAPOUR: R4 in the tree; the dome three ways no; the arcs' cause is the march's own steps and the 48-step way is NO (6,017 ms against 5,436 ms, contour lines and a stair on the thick body), so the comb stays a difference and the recipe goes to `RECIPE.md` after its gate; its head `cbb31acd` for the 8:40 cut. THE WATER: the crowns' images (streaks) `950e4867` yes on conditions, all met by 7:58 AM MT; Sunny's trial D `796c7838` yes as its own commit; the sea's level lab no; the dark ridge stands as a difference. THE SKY: fault 174's head in the tree; look (ii) B for iPad's low left as one small head, not over 60 B, with the kind's own hour in the judge. THE WORLD: look C and Sunny's hard line yes; its head `183e9346` (A the doors' target, B `frame.worldMs`, `ringGeo`) in gate from 7:39:45 AM MT; half (2) of look 178 as a price and a look. THE FAMILY: gate 32 green on `9e9720a1` (the 42 B stand-in out, Sunny's hard line as its own commit, minus 38 B). THE LAND: the bell 1.2 to 2.4 green on `aeebdf80`; the notch stays a difference. THE SMALL ICONS: the ring's whole sun green on `e55e61fe` (gate 64, plus 291 B, no difference in frame time over 8 pairs); the frost in iPhone's ball no for now; the door's name mend yes as its own commit; fault 185's A and B as a look. THE RAIN: (c)'s mix of marks yes; gate 74 green on `4b3a8388`. THE STAGE: look 178 half (1) no; the 14 units' 56 still rows drawn on `f11b8066` for the First looks. THE FRAME: `fhead2c` at `bd064ccd` in gate 2; the hold's mend first.''',
 '''(h) THE ROOM: ''' + ROOM + ''' B of 614,400 B (the program ''' + SIZE + ''' B, MEASURED by the lead on `''' + TREE + '''`).''',
 '''(i) WHAT STOPS AT THE CLOCK'S END, told to the builders: a gate begun before the end runs to its end and a green head is taken; no new clocked round on `rainbow` begins after it until Brandon's word; the build team's work, first making, cost, type, layout, data, faults' mends and floor rounds carry on with statuses; no final render and no BUILD COMPLETE; the wake-up stays set. His answers: "Keep working on quality" with hours (12 where he names none) or "Good, move on" (then "Accepted by Brandon at <score>, <date>" beside every unit). NEXT: the frame's hold head proved on the lead's machine, its gate, tree 34 and the next whole check, then the thirty-second join and the deploy; the First looks of the 14 units on the stage's still rows; Preview 05 on the joined tree by the film's builder.''',
 '''(j) ''' + QCS,
 '''(k) THE LOG OF 5:57 TO ''' + STAMP + ''' MT, in order, each line as the lead wrote it at its time; where a later line differs, the later stands: ''' + log,
]
rec = ' '.join(parts)
clean(rec); assert '\n' not in rec
t.insert(k + 1, rec)
a = "(READ D314 TO D331 TOO: they are later than this line, D331 written "
assert t[8].count(a) == 1
i = t[8].index(a); e = "tree 34 is at `c3dd9607`.)"; j = t[8].index(e, i)
t[8] = t[8][:i] + "(READ D314 TO D332 TOO: they are later than this line, D332 written " + STAMP + " MT, " + DAY + ", and stand where they differ; tree 34 is at `" + TREE + "`; THE THIRTY-SECOND JOIN IS NOT MADE YET: fault 186's mend is in tree 34 and the whole check begins when the frame's small head `6bfb4f4f` is in the tree with a green quick check (D332 l, to be read first); main stays at the thirty-first.)" + t[8][j + len(e):]
u = "(a stand-in number, not a pass: 9 severe faults open)"
q = [n for n, l in enumerate(t) if l.startswith('| `rainbow` |')]
assert len(q) == 1 and t[q[0]].count(u) == 1, q
t[q[0]] = t[q[0]].replace(u, "(a stand-in number, not a pass: 12 severe faults open)")
open(P, 'w', encoding='utf8').write('\n'.join(t))
print('record ok', len(rec)); print(t[8][t[8].index('(READ D314'):][:260])
