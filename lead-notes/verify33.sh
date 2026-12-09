#!/bin/bash
# The lead's whole check of the integration tree. Usage: verify.sh [quick|test]
# Every step takes the machine's one lock (/tmp/heavy.lock), shared with the agent on this machine.
cd /home/user/workspace/wt/int || exit 1
mkdir -p out/work
L="flock /tmp/heavy.lock"
{
  echo START $(TZ=America/Boise date +%H:%M:%S) $(git rev-parse --short HEAD)
  if [ "$1" != "test" ]; then
    $L npm run typecheck > out/work/verify-tc.log 2>&1; echo TYPECHECK_EXIT $?
  fi
  $L npm run test > out/work/verify-test.log 2>&1; echo TEST_EXIT $?
  if [ "$1" != "test" ]; then
    $L npm run build > out/work/verify-build.log 2>&1; echo BUILD_EXIT $?
    $L npm run determinism > out/work/verify-det.log 2>&1; echo DETERMINISM_EXIT $?
    $L node tools/showcase.mjs > out/work/verify-showcase.log 2>&1; echo SHOWCASE_EXIT $?
    $L node tools/places.mjs > out/work/verify-places.log 2>&1; echo PLACES_EXIT $?
    if [ "$1" != "quick" ]; then
      $L node tests/frame-checks.mjs > out/work/verify-frame-checks.log 2>&1; echo FRAME_CHECKS_EXIT $?
      $L node tests/every-address.mjs > out/work/verify-every-address.log 2>&1; echo EVERY_ADDRESS_EXIT $?
      $L node tests/no-magenta.mjs > out/work/verify-no-magenta.log 2>&1; echo NO_MAGENTA_EXIT $?
    fi
  fi
  echo END $(TZ=America/Boise date +%H:%M:%S)
} > out/work/verify.log 2>&1
