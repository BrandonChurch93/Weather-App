#!/bin/bash
# turnmc1.sh <name>: row 353's MIST CELL (the lead's GO of Dec 11, 10:22 AM MT), LAB ONLY, turn A: THE BREATH'S LIGHT. iPad, rain, AT REST, the mark off, all twelve hours HELD at glass 0, vapour 1.
# ONE page, five frames: k the soft mist as it stands (the family's vapour light whole); then the family's sun's share and fill times: a 0, 1; b 1, 0.5; c 0.5, 0.5; d 0, 0.5.
B='{"spread":1,"radius":1.3,"inside":0}'; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[0,1],"; done; L=()
for a in k=1,1 a=0,1 b=1,0.5 c=0.5,0.5 d=0,0.5; do l=${a%%=*}; v=${a#*=}; L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":{\"cover\":0.75,\"radius\":1.3,\"soft\":0.6,\"gone\":1,\"from\":1.25,\"sun\":${v%,*},\"fill\":${v#*,}},\"body\":$B}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
#!/bin/bash
# turnmc2.sh <name>: row 353's MIST CELL, LAB ONLY, turn A2: THE BREATH'S LIGHT, the blue. iPad, rain, AT REST, the mark off, all twelve hours HELD at glass 0, vapour 1. ONE page, five frames:
# e cover 0.6, fill 0.7; f cover 0.5, fill 1 (the ground's own blue through a thinner breath); g fill 0 with the horizon's share 0.25; h fill 0 with the horizon's 0.5; i fill 0.25 with the sea's share 6.
B='{"spread":1,"radius":1.3,"inside":0}'; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[0,1],"; done; L=()
for a in 'e="cover":0.6,"fill":0.7' 'f="cover":0.5,"fill":1' 'g="cover":0.75,"fill":0,"hor":0.25' 'h="cover":0.75,"fill":0,"hor":0.5' 'i="cover":0.75,"fill":0.25,"sea":6'; do l=${a%%=*}; v=${a#*=}; L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":{\"radius\":1.3,\"soft\":0.6,\"gone\":1,\"from\":1.25,$v},\"body\":$B}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
#!/bin/bash
# turnmc3.sh <name>: row 353's MIST CELL, LAB ONLY, turn A3: THE BREATH'S LIGHT, the horizon's blue with less of the zenith's white. iPad, rain, AT REST, the mark off, all twelve hours HELD at glass 0, vapour 1. ONE page, five frames, cover 0.75:
# j fill 0.5, horizon 4; l fill 0.35, horizon 3; m fill 0.35, horizon 6; n fill 0.2, horizon 6; o fill 0.2, horizon 10.
B='{"spread":1,"radius":1.3,"inside":0}'; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[0,1],"; done; L=()
for a in 'j="fill":0.5,"hor":4' 'l="fill":0.35,"hor":3' 'm="fill":0.35,"hor":6' 'n="fill":0.2,"hor":6' 'o="fill":0.2,"hor":10'; do l=${a%%=*}; v=${a#*=}; L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":{\"cover\":0.75,\"radius\":1.3,\"soft\":0.6,\"gone\":1,\"from\":1.25,$v},\"body\":$B}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
#!/bin/bash
# turnmc4.sh <name>: row 353's MIST CELL, LAB ONLY, turn B: THE RIM'S LINE HELD BACK. iPad, rain, AT REST, the mark off, all twelve hours HELD at glass 3/8, vapour 1 (the stage where the line led). The breath: turn A3's m (fill 0.35, horizon 6).
# ONE page, five frames: the forming body's line at 1 (r100: as it stands, no rim name), 0.5, 0.25, 0.1 and 0.02 of its own (rimBy 99: the share held at this stage).
P='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25,"fill":0.35,"hor":6}'; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[0.375,1],"; done; L=()
for a in r100= 'r50=,"rimFrom":0.5,"rimBy":99' 'r25=,"rimFrom":0.25,"rimBy":99' 'r10=,"rimFrom":0.1,"rimBy":99' 'r02=,"rimFrom":0.02,"rimBy":99'; do l=${a%%=*}; v=${a#*=}; L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":$P,\"body\":{\"spread\":1,\"radius\":1.3,\"inside\":0$v}}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
#!/bin/bash
# turnmc5.sh <name>: row 353's MIST CELL, LAB ONLY, turn C: THE CELL'S LADDER. iPad, rain, AT REST, the mark off, all twelve hours HELD at each stage.
# The cell: the breath fill 0.35 of the family's with the horizon's share 6 (cover 0.75, radius 1.3, soft 0.6, gathering from 1.25, going over the whole of the glass); the body from its middle (spread 1, radius 1.3, no cover of its own), its rim's line from 0.05 of its own by the square of the glass.
# ONE page, seven frames: vapour 1/2 and 1 at glass 0 (v50, v100), then glass 1/8, 1/4, 3/8, 1/2, 3/4 at vapour 1 (g12, g25, g37, g50, g75).
P='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25,"fill":0.35,"hor":6}'; B='{"spread":1,"radius":1.3,"inside":0,"rimFrom":0.05,"rimBy":2}'; L=()
for a in v50=0,0.5 v100=0,1 g12=0.125,1 g25=0.25,1 g37=0.375,1 g50=0.5,1 g75=0.75,1; do l=${a%%=*}; g=${a#*=}; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[$g],"; done
  L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":$P,\"body\":$B}"; done
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"
