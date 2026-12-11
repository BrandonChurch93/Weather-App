#!/bin/bash
# turnmist2.sh <name>: row 353, my half, LAB ONLY: THE HANDOVER from the mist to the glass, a held ladder. Base as turnmist.sh (lab/markBase17 00496738 + the stage's cell "ii at 3 beats" + my lab name `radius`).
# iPad, rain, AT REST, the mark off, all twelve hours held at the one stage, vapour 1. ONE page, five frames:
# b12, b25: the mist AS IT STANDS at glass 1/8 and 1/4; s12, s25, s50: the soft mist r13 (cover 0.75, radius 1.3, soft 0.6) at glass 1/8, 1/4 and 1/2 (where the mist has gone and the body stands alone).
P='{"cover":0.75,"radius":1.3,"soft":0.6}'
/tmp/s110/turn353d.sh "$1" 'b12=0.125,1' 'b25=0.25,1' "s12=0.125,1,$P" "s25=0.25,1,$P" "s50=0.5,1,$P"
