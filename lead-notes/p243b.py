import sys
now=sys.argv[1]
hm=now[:5].lstrip('0')
# ---------- FAULTS 314
p='kit/FAULTS.md'
L=open(p,encoding='utf-8').read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith('| 314 |')]
assert len(i)==1
r=L[i[0]]
old=(' The cut is for the next tree, unless the kit\'s own probe is red on the frozen hash. | to be ruled after the tools\' three Desktop runs (candidates: the small icons at low, the platforms, the world\'s lighter glass mesh at low on Desktop as on iPhone) | none |')
assert r.endswith(old), r[-300:]
new=(' The cut is for the next tree, unless the kit\'s own probe is red on the frozen hash. THE KIT\'S OWN PROBE IS RED ON THE FROZEN TIP `0769ea71` (the tools\' mail of 6:46 AM MT, Dec 9; MEASURED by it, not by the lead): '
 '`node tests/level-probe.mjs --cells --routes=now`, the Desktop low cell: at most 352,490 triangles of 350,000 (frame 63), over by 2,490; 122 draw calls of 140 (frame 61), inside; 85 frames read, 3 past the opening. '
 'Desktop high (at most 516,474 of 900,000) and Desktop medium (497,498 of 600,000) read ok; the probe\'s other cells and its exit were not in at '+hm+' AM. '
 'WHAT IT MEANS FOR JOIN 33 (ruled by the lead at '+hm+' AM MT, Dec 9): the probe is not one of the whole check\'s lines (the chain\'s own header names what it does not run, as at join 32), and tree 34 was frozen at 6:25 AM before this reading; '
 'unfreezing it for a cut would cost a new gate, a new quick check and a new whole check of about 1 h 53 min and would put the one join left inside the clock at risk. So the join goes on if its whole check is green, '
 'this red cell is SAID in the join\'s message and in the status, and the fault is open in join 33. THE CUT is ordered at once for tree 35 (it freezes 9:00 AM; a head gated green and reported by 8:50 AM): '
 'the big cloud\'s lighter glass mesh at Desktop low as it already stands at iPhone low (numbers only); bars: no change seen at 1 to 1 in the outline, the rim line or the lobes\' creases; '
 'Desktop low at most 340,000 triangles at the worst frame of 90 by the same probe; medium and high equal by hash; under 60 B as sent. If it is not gated green in time, or the mesh shows facets at Desktop size, the fault stays open, is said, and the cut goes to the small icons at low '
 '| the world (ruled '+hm+' AM MT, Dec 9); the tools measure | the world: one lab pair on Desktop Now at low after its lab row A\'s sheet; then its head |')
L[i[0]]=r[:-len(old)]+new
assert len(L[i[0]].split(' | '))==9, len(L[i[0]].split(' | '))
open(p,'w',encoding='utf-8').write('\n'.join(L))
# ---------- PROGRESS
p='kit/PROGRESS.md'
L=open(p,encoding='utf-8').read().split('\n')
s=L[8]
key='RECORDS IN THIS COMMIT: `kit/FAULTS.md`: FAULT 319 entered'
assert s.count(key)==1
add=("MAIL 6:43 TO 6:49 AM (added at "+hm+" AM, clock read "+now+"): "
"FAMILY 6:44: its eye's pick is t_1 (the end at 0.42) on Desktop and t_2 on iPhone; i_1 (foot 0.048) on iPad, where the head carries 0.42 too and iPad at 0.42 is UNSEEN until the gate's own still. Its cuts, picture|cell: Desktop t_1 15.3|15.0, 14.8|14.5, 13.8|13.8, 12.2|12.5, 10.2|12.0, 7.8|10.5 (the outer two 1.8 and 2.7 wide: failed by the letter); iPad i_1 all six within 1.0; reach Desktop 90.8|90.4, iPad 67.8|68.2, iPhone 53.5|54.0. The head's lines, written on `89f6ef4a` and not committed: `ROW_SPIKE = { rayNeck: 1, rayBelly: 0.05, rayTipShare: 0.42 }` spread into `SUN.rowAlone`'s three layouts with `rayFootShare` 0.043, 0.048, 0.047; one optional field `rayNeck` in `SunShape`; two lines of `sunRaysMesh` read it; no shader text, no test line. SEEN by the lead on t1_desktop.jpg and i1_ipad.jpg (t2_iphone.jpg not opened): t_1's ends are blunter than p_3's and nearer the picture, i_1 stands on the rim with no gap; wrong in both: the ball an opaque orange ball, the rays flat grey for clear rose glass. ANSWERED 6:48: the pick stands; iPad at 0.42 is read at 3x beside the picture before the gate begins and keeps 0.3 if it reads worse; gate begun by 7:50. Its first look at TODAY's cloud at frame 600 finds it 2 to 5 px high, not 14 (the stage's 14 px was read at frame 240); it sends both frames after its gate has begun. "
"SMALL ICONS 6:45: way 4's head is pushed as `43be4bd7` (the frozen tip merged into `agent/small-look`); the pair on `0769ea71`: +382 B as sent (609,834), 17 B over its 365 B ceiling, said by it under the bytes rule; `dresses` (7 B) STAYS (its own test reads it at tests/small-night-dresses.test.ts line 38; its 6:21 word corrected by it), only the tap `smallReadout` came out; by hash so far: Desktop and iPhone frames 60 and 90 equal, the five standing night bodies on Desktop at frame 600 equal; the gate about 48 min, then G3. "
"RAIN 6:44: the Snow head `8a999a64` on `agent/rain-cost` (not pushed); gate 102 began 06:39:56 (about 7:35); scratch pair +286 B as sent (under 300); one pin moved by the lead's ruling (tests/rain-snow.test.ts, the arm's least width 0.08 to 0.07); f5 and f6 drawn, f6 worse by its eye; it ended two of its own lab chains by PID. "
"TOOLS 6:46: THE KIT'S OWN PROBE IS RED ON THE FROZEN TIP AT DESKTOP LOW (`node tests/level-probe.mjs --cells --routes=now`): at most 352,490 triangles of 350,000 (frame 63), over by 2,490; 122 draw calls of 140; 2 cells ok, 1 FAIL, the probe runs on. Its chain is re-ordered as ruled (after the probe and the close view's frames: the whole compile, sheet 6, sheet 4, sheet 5, two live stills, warm-door, five live pages, no-magenta). RULED 6:48 (fault 314's row carries it whole): the probe is not one of the whole check's lines, the tree was frozen before the reading, so JOIN 33 GOES ON IF ITS WHOLE CHECK IS GREEN and the red cell is SAID in its message (a sentence to add to `/tmp/join33.gen.py` with the stage's sentence on the swell); THE CUT is ordered from the WORLD for tree 35: the big cloud's lighter glass mesh at Desktop low as at iPhone low, after lab row A's sheet; bars: no change seen at 1 to 1, at most 340,000 triangles at the worst frame of 90, medium and high equal by hash, under 60 B; gated green and reported by 8:50 or it stays open and is said. "
"VAPOUR 6:47: L1c at six steps of the hull, first read (MEASURED by it): under the dome 1,168 teeth for the head's 1,688 (L1b 987); edge box 55 and 55; no new line on the seam, dome and middle crops by its eye; +52 B as sent (609,504); the ladder is fainter by 31 in 100, NOT ended; seconds and motion not read yet. It asked ONE read with 16 steps for 6. LEAVE GIVEN 6:49: 16 is the head only if it has fewer teeth than 1,168, keeps the edge box at 55, adds no line, stays under 120 B, reads under 2 in 100 of a frame's seconds over the head and holds the motion bar; else 6; no third count; the gate at once, begun not later than 7:40; fault 289 stays open with its numbers. Its crops `c_dome.jpg`, `c_seam.jpg`, `c_mid.jpg` (under `/home/user/.perplexity/attachments/d559286f04df47aa80938568a9b7b3d0/`) are NOT YET LOOKED AT by the lead. ")
s=s.replace(key, add+key)
s=s.replace("fault 311's row carries the head as it stands. Decisions: D384","fault 311's row carries the head as it stands; fault 314's row carries the kit's probe's red cell on the frozen tip and the cut's order. Decisions: D384")
L[8]=s
open(p,'w',encoding='utf-8').write('\n'.join(L))
print('patched b', hm, now)
