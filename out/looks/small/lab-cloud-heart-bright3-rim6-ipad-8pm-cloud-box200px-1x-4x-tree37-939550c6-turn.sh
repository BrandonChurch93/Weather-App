#!/bin/bash
# turnheart.sh <name>: the lead's ruling of Dec 11, 8:31:53 AM MT, lab only: ONE small dark heart in the ring's cloud, my own dress. Tree 37 (939550c6) + one lab knob (in no tree),
# at bright 3 (the lead's dose of 2:28 AM; tree 37's own is 7.6), cover 0.52 (tree 37's), rim 6. iPad at rest, ONE page, five frames:
# k the check (bright 3, rim 6: the rim's turn's page 6d051dbf33); ab the glass's own colour grey, absorb 1.4 a span (the foil: dark by the glass's thickness, no place of its own);
# h50, h75 the heart taking 0.5 and 0.75 of the vapour's light at the body's own middle, falling to half over 0.1 of the width; w75 0.75 over 0.16.
B='"bright":3,"rim":6'
SET_k="{\"cloud\":{$B}}" SET_ab="{\"cloud\":{$B,\"absorb\":[1.4,1.4,1.4]}}" SET_h50="{\"cloud\":{$B,\"heart\":[0.5,0.1]}}" SET_h75="{\"cloud\":{$B,\"heart\":[0.75,0.1]}}" SET_w75="{\"cloud\":{$B,\"heart\":[0.75,0.16]}}" SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" k ab h50 h75 w75
