#!/bin/bash
# turncover.sh <name>: the lead's ruling of Dec 11, 2:28 AM MT, 3: ONE lab cell, the cover alone with bright at 1.5 and the rim as it stands. Tree 37 (939550c6) + one lab knob (in no tree):
# CLEAR_CLOUD.ring.cover (settings.ts 376, read at index.ts 135) with .bright 1.5. iPad at rest, ONE page, four frames: c52 the cover as it stands (the check: the same page as cb1-v1, f6bda44ab9), c70, c85, c100.
SET_c52='{"cloud":{"bright":1.5}}' SET_c70='{"cloud":{"bright":1.5,"cover":0.7}}' SET_c85='{"cloud":{"bright":1.5,"cover":0.85}}' SET_c100='{"cloud":{"bright":1.5,"cover":1}}' SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" c52 c70 c85 c100
