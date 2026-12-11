#!/bin/bash
# turnjoint.sh <name>: my pick carried as lab only by the lead's word of Dec 11, 8:16 AM MT (3): the ring's cloud's JOINT cell. Tree 37 (939550c6) + one lab knob (in no tree):
# CLEAR_CLOUD.ring.bright, .cover and .rim together (settings.ts 376, read at index.ts 135). iPad at rest, ONE page, five frames:
# k the check (bright 1.5, cover 1.0, rim 30: the same page as cov1-c100, 8acbb731e3); j45 bright 0.45, cover 1.0, rim 6; j20 bright 0.2, cover 1.0, rim 6; j0 bright 0, cover 1.0, rim 6; s0 bright 0, cover 0.52, rim 6.
SET_k='{"cloud":{"bright":1.5,"cover":1}}' SET_j45='{"cloud":{"bright":0.45,"cover":1,"rim":6}}' SET_j20='{"cloud":{"bright":0.2,"cover":1,"rim":6}}' SET_j0='{"cloud":{"bright":0,"cover":1,"rim":6}}' SET_s0='{"cloud":{"bright":0,"rim":6}}' SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" k j45 j20 j0 s0
