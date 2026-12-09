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
"on all three sizes; no magenta seen); typecheck, test, build, determinism, showcase, places, frame-checks, "
"every-address, no-magenta each 0; live-move 0; the unit's sheet 0. Trailers: @@TRAILER@@."))
out.append(para("By the tools' seat on its own build of this tree's hash: @@COMPILE@@."))
out.append(para("Not run on this tree by the lead, and so not claimed here: the Desktop frame budget, still-clock, "
"the film's four proofs. The frame cost and the start time on a real card are UNKNOWN until a machine opens "
"?mode=probe."))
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
"way 4 for fault 313 and the list clouds' G3; the water's ripples on iPad and Sunny's sea (lab cells); the "
"family's row of stout rays (lab cells); the vapour's cell L1b; the world's lab row of the lobes' own arcs "
"and fault 318's two cells; the stage's week row seats. Open and not mended in this join: fault 289 (ruled "
"lines in rainbow's vapour: a comb under the inner arc and a stair along the body's upper edge); fault 301 "
"(seven programs linked after a live page has drawn); fault 310 (the Short layout lays its type over "
"Desktop's world); fault 311 (in a size change from iPad to Desktop the four readings travel through the "
"hours' rows); fault 312 (the week row's suns are smooth opaque balls where the picture has streaked fire in "
"clear glass); fault 313 (from partly cloudy night to full moon the arriving ball covers the leaving "
"crescent); fault 314 (Desktop Now at low on a live page crosses the kit's 350,000 triangles on 38 of 150 "
"frames); fault 315 (Dust's heap is a hard brown stand-in box); fault 317 (the bloom spreads a pale glow "
"left of the week row's suns); fault 318 (Thunderstorm's stroke on the Desktop close view raises the frame's "
"mean brightness by 14.02 in 100 where the kit allows 10, MEASURED by the tools on take 201); fault 319 (the "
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
