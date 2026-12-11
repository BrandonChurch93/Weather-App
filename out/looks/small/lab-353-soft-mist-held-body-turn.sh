#!/bin/bash
# turnmist3.sh <name>: row 353, my half, LAB ONLY: THE BODY OUT OF THE HEART OF THE BREATH, a held ladder. Base as turnmist.sh + my lab name for the forming body (`__labBody`).
# iPad, rain, AT REST, the mark off, all twelve hours held at the one stage, vapour 1. ONE page, five frames: glass 1/8, 1/4, 3/8, 1/2, 3/4.
# The mist: r13 (cover 0.75, radius 1.3, soft 0.6), going over the WHOLE of the glass (gone 1). The body: no cover of its own (inside 0), its glass clearing from its middle outward (the glass's own spread 1, measured by 1.3 half widths).
P='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1}'; B='{"spread":1,"radius":1.3,"inside":0}'; L=()
for a in g12=0.125 g25=0.25 g37=0.375 g50=0.5 g75=0.75; do l=${a%%=*}; g=${a#*=}; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[$g,1],"; done
  L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":$P,\"body\":$B}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
