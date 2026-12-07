#!/bin/bash
# The lead's quick check of tree 34's head. Usage: qc34n.sh <hash> <name> ["extra test files"]
cd /tmp/qc33 || exit 1
{
  echo START $(TZ=America/Boise date +%H:%M:%S) $1
  git fetch -q origin && git checkout -q --detach $1; echo CHECKOUT_EXIT $? $(git rev-parse --short=8 HEAD)
  nice -n 15 npx tsc --noEmit -p . > /tmp/q34-$2-tsc.log 2>&1; echo TSC_EXIT $?
  FILES=$(ls tests/*.test.ts | rg "lightning|near|stand-ins|family|sky|shade|glass|closeup-share|parts|land|map-relief|world-pipeline|bolt|ink|frame|screens|contract" | tr '\n' ' ')
  FILES=$(echo $FILES $3 | tr ' ' '\n' | sort -u | tr '\n' ' ')
  echo FILES $(echo $FILES | wc -w) EXTRA $(echo $3 | wc -w)
  nice -n 15 npx vitest run $FILES > /tmp/q34-$2-test.log 2>&1; echo VITEST_EXIT $?
  rg "Test Files|Tests |FAIL" /tmp/q34-$2-test.log | sed 's/\x1b\[[0-9;]*m//g' | head -12
  echo END $(TZ=America/Boise date +%H:%M:%S)
} > /tmp/q34-$2.log 2>&1
