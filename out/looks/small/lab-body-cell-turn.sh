#!/bin/bash
# turnbody.sh <name>: the lead's ruling of Dec 11, 1:37 AM MT, 2: ONE lab cell, "the rod's pale body with the dark on its high side". Tree 37 (939550c6) + my lab band
# (src/world/small/labbody.ts and its hook, in no tree). iPad at rest, ONE page, four frames: e0 the band off (tree 37 as it stands), e1, e2, e3 the cell at three doses of the body's light.
SET_e0='{}' SET_e1='{"body":{"k":0.03}}' SET_e2='{"body":{"k":0.08}}' SET_e3='{"body":{"k":0.2}}' SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" e0 e1 e2 e3
