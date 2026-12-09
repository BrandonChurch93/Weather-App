import textwrap
heads=[l.rstrip('\n') for l in open('/tmp/join33.heads.txt',encoding='utf8') if l.strip()]
assert len(heads)==151, len(heads)
assert heads[0].startswith('79c1d2b8 ') and heads[-1].startswith('0769ea71 ')
subject=("Join 33: Tornado's funnel and spiral, Windy's and Dust's glass streams, the snow cap, Hot's haze and "
"Cold's sea smoke as first makings, every one of the 39 small icon codes made, the week row's suns with twelve "
"rays on an amber ball, This Week's pillars in their own dress with wisps, bubbles and rings at their feet, "
"Places' plates and the jars' insides, the Moon's ball on the kit's boxes with its stars as cut bodies, the "
"Map's clouds and storm cell as glass with its rain field and driven fall, a change of kind that carries both "
"skies and one sun at a time, night to full moon as one mover, Dust's and Smoke's far wall and brown sea, "
"the vapour's body with a lit and a shaded side and its long step mended, a size change that slides the "
"interface, wide frames laid out, the hours by the page's clock")
def para(t,indent=''):
    return '\n'.join(textwrap.wrap(t,width=100,subsequent_indent=indent,break_long_words=False,break_on_hyphens=False))
out=[subject,'']
out.append(para("The checked tree 0769ea71 (branch int21, pushed as lead/tree34) joined into main @@MAIN@@. "
"One hundred fifty-one commits on the tree's own line over the thirty-second join's tree d8cffe97, takes 57 "
"to 208 in the tree's order (no commit bears the number 114: that take was stopped before its merge), each "
"under the subject the lead wrote at its take (what was seen on the builder's sheets at that take, not on "
"this join's stills). Every head here is a step, not a pass: no unit is accepted by this join, and 26 of the "
"141 parts are still stand-ins."))
out.append('')
for h in heads:
    out.append(para('- '+h,'  '))
out.append('')
out.append(para("The whole check ran on this tree, Dec 9, 2026, 6:25:19 AM MT to @@END@@ AM MT (wt/int): the build "
"before the stills 0; the unit rainbow's four judged stills drawn at frame 240 (pixels Desktop e38e6bded650, "
"iPad a31d9904f291, iPhone fbff13503b47, the close-up f3b921f3e4c0 by the tool; 26 stand-ins told by each) "
"and looked at by the lead beside their approved pictures, one pair a sheet at reduced size (the big cloud "
"one cream and slate body in a clear shell of fewer and rounder lobes than the pictures' nest of glass lobes, "
"a faint warm line on its left rim where the pictures have a bright flare, thin sparse threads of rain with "
"specks for crowns where the close-up has a ridge of spray, the bow thinner and fainter than the pictures', "
"a level rose band low at the left where the pictures have lit rose cloud banks, the week row's plates thick "
"blue pucks for thin clear dishes with bright rims under opaque orange suns and matte clouds, the hour "
"ring's tube a thin pale band for the pictures' thick glass, the sea darker and smoother than the pictures "
"on all three sizes; no magenta seen; at frame 240 the stills catch FRI's and SUN's plates at the top of "
"the swell the kit asks of them, kit/spec/MOTION.md line 301, each plate rising and sinking 1.5 in 100 of "
"its width a seventh of a loop behind its neighbour, so those two stand higher than in the pictures by "
"the motion's own travel and not by their seats: the stage's reading with its ruler at frames 240 and 0, "
"STATED by it, not measured by the lead); typecheck, test, build, determinism, showcase, places, frame-checks, "
"every-address, no-magenta each 0; live-move 0; the unit's sheet 0. Trailers: @@TRAILER@@."))
out.append(para("By the tools' seat on its own build of this tree's hash: @@COMPILE@@."))
out.append(para("Not run on this tree by the lead, and so not claimed here: the Desktop frame budget, still-clock, "
"the film's four proofs. The frame cost and the start time on a real card are UNKNOWN until a machine opens "
"?mode=probe."))
out.append(para("RED on this tree, and said here: the kit's level probe (node tests/level-probe.mjs --cells "
"--routes=now) is not a line of the whole check; the tools' seat ran it once on its own build of this hash "
"(Dec 9, 6:28:26 to 7:03:14 AM MT, 2,088 s, nothing retried; MEASURED by it, not by the lead) and it ended "
"with exit 1 by one cell of nine: Desktop at the level low draws at most 352,490 triangles where the kit "
"allows 350,000 (frame 63, over by 2,490), with 122 draw calls of 140. The other eight cells read ok, at "
"most: Desktop high 516,474 of 900,000 and medium 497,498 of 600,000; iPad high 441,414 of 600,000, medium "
"333,516 of 400,000, low 162,144 of 250,000; iPhone high 254,646 of 350,000, medium 186,028 of 250,000, "
"low 106,348 of 150,000 (83 draw calls of 90). The tree was frozen before the reading; fault 314 is open "
"in this join and its cut (the big cloud's lighter mesh at Desktop low) is ordered for the next tree."))
out.append('')
out.append(para("The program is a production build of 609,452 B compressed against the kit's 614,400 B, 4,948 B of "
"room (MEASURED by the lead's host check on this tree at its last take; the world's and the sky's seats read "
"the same number on their own builds of it). Parts: 141 rows, 113 built, 26 stand-ins, 2 fallback (the "
"thirty-second join: 139, 98, 39, 2). tools/strict.mjs on this tree: 415 files of src/, 46 fragment shader "
"texts, most textures in one 4, 0 fail, 0 warn."))
out.append('')
out.append(para("Main moved by records only since the thirty-second join (d8cffe97 joined as daa23e9d, to @@MAIN@@)."))
out.append('')
out.append(para("Not in this join, each in its builder's gate or lab for the next tree: the sky's 21203d1c (Hot's "
"row bound by the sun's height, Dust's lean and its two rows; in its gate) and Fog's neutral row; the frame's "
"f311 (fault 311's form and its tests, b8405dff and c3c97155; cut, its gate not begun); the land's air in "
"Places' jars (in its gate; the fog's pool left out); the rain's Snow head and its jar row; the small icons' "
"way 4 for fault 313 (in its gate) and the list clouds' G3; the water's Sunny sea (a head in its gate) and "
"its ripples on iPad (lab cells); the family's row of stout rays (toward its gate); the vapour's hull marched "
"by six steps (in its gate; the ladder under the dome fainter, not ended); the world's lab row of the lobes' "
"own arcs, fault 318's two cells and its cut for fault 314; the stage's week row seats (in its gate). Open "
"and not mended in this join: fault 289 (ruled "
"lines in rainbow's vapour: a comb under the inner arc and a stair along the body's upper edge); fault 301 "
"(seven programs linked after a live page has drawn); fault 310 (the Short layout lays its type over "
"Desktop's world); fault 311 (in a size change from iPad to Desktop the four readings travel through the "
"hours' rows); fault 312 (the week row's suns are smooth opaque balls where the picture has streaked fire in "
"clear glass); fault 313 (from partly cloudy night to full moon the arriving ball covers the leaving "
"crescent); fault 314 (Desktop Now at low on a live page crosses the kit's 350,000 triangles on 38 of 150 "
"frames, and the kit's own probe is red on this tree at that cell, as said above); fault 315 (Dust's heap is a hard brown stand-in box); fault 317 (the bloom spreads a pale glow "
"left of the week row's suns); fault 318 (Thunderstorm's stroke on the Desktop close view raises the frame's "
"mean brightness by 11.23 in 100 at frame 1321 where the kit allows 10, MEASURED by the tools on its own build "
"of this tree at 7:07 AM MT, Dec 9, frames 1320 to 1322 reading 8.67, 11.23 and 9.58; take 201 read 14.02); fault 319 (the "
"Desktop hours list's sun at 12:00 holds 59 pixels at 250 or over); fog's type (red by the type judge, row "
"125). The cost of a frame on a live phone with the half-size cloud pass is UNKNOWN."))
out.append(para("The Phase 2 gate is recorded as passed on the thirtieth join (D280) and is not run again on this one."))
out.append('')
out.append('Co-authored-by: Perplexity <noreply@perplexity.ai>')
s='\n'.join(out)+'\n'
assert '\u2014' not in s and '\u2013' not in s and '!' not in s, 'dash or bang'
assert s.count('@@MAIN@@')==2 and s.count('@@END@@')==1 and s.count('@@TRAILER@@')==1 and s.count('@@COMPILE@@')==1
open('/tmp/join33.msg.tpl','w',encoding='utf8').write(s)
print('tpl ok',len(s.split('\n')),'lines',len(s),'chars; longest line',max(len(l) for l in s.split('\n')[1:]))
