#!/bin/bash
# The lead's measure of the program's size on a head. Usage: size34.sh <hash> <name>   (uses the quick check's worktree; never while a quick check runs)
cd /tmp/qc33 || exit 1
{
  echo START $(TZ=America/Boise date +%H:%M:%S) $1
  git fetch -q origin && git checkout -q --detach $1; echo CHECKOUT_EXIT $? $(git rev-parse --short=8 HEAD)
  nice -n 15 node tools/build.mjs > /tmp/size34-$2-build.log 2>&1; echo BUILD_EXIT $?
  nice -n 15 node tools/hostcheck.mjs > /tmp/size34-$2-host.log 2>&1; echo HOSTCHECK_EXIT $?
  rg -n "program:|over perf|finds|clean" /tmp/size34-$2-host.log | cut -c1-400 | head -8
  echo END $(TZ=America/Boise date +%H:%M:%S)
} > /tmp/size34-$2.log 2>&1
