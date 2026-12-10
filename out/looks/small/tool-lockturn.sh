#!/bin/bash
# lockturn.sh <name> <pages> <command...>: ONE lock turn (the lead's ruling of Dec 10, 11:29 AM MT).
# The command's printed lines go to /tmp/s110/logs/<name>.log AS THEY ARE PRINTED (the file is the command's own stdout and
# stderr, no pipe), so a turn that is cut keeps every line it had. A turn is planned at 35 s a page with one page of spare:
# (pages + 1) * 35 s must fit 170 s, or the turn is refused before the lock is asked. The command is ended by `timeout`
# (its own child, a pid this script started) at 165 s after the lock is taken.
name=$1; pages=$2; shift 2
need=$(( (pages + 1) * 35 ))
L=/tmp/s110/logs/$name.log
[ "$need" -le 170 ] || { echo "REFUSED $name: $pages pages and one spare at 35 s is $need s, over 170 s" | tee -a "$L"; exit 3; }
cd /tmp/wt-join || exit 2
exec 9>"${LOCK:-/tmp/heavy.lock}"; flock 9
echo "== $name: lock taken $(TZ=America/Denver date +%H:%M:%S) MT; $pages pages planned, $need s with the spare; free $(df -B1 / | tail -1 | awk '{print $4}') B" >> "$L"
timeout -k 4 165 "$@" 9>&- >> "$L" 2>&1 & c=$!
# A cut from outside (TERM, INT) is passed on to the command, a pid this script started, so nothing of the turn is left running.
trap 'kill $c 2>/dev/null' TERM INT
wait $c; rc=$?; [ $rc -gt 128 ] && { wait $c; rc=$?; }
echo "== $name: ended $(TZ=America/Denver date +%H:%M:%S) MT, exit $rc$([ $rc -eq 124 ] && echo ' (CUT)')" >> "$L"
exit $rc
