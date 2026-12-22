#!/bin/bash
# Summarise one centre's drive checks: per route result, and the first assertion of each failing check.
cd /home/user/driving-simulator-vr/review; c=$1
for r in $(grep -E "^$c-[0-9]+$" listed.txt); do echo "$r: $(cat drive/$r.result 2>/dev/null || echo pending)"
  for n in 1 2 3 4 5 6; do f=drive/checks/${r}__$n.res; [ -f $f ] || continue; grep -q "^exit=0" $f || { echo "  check$n: $(cat $f | cut -c1-160)"; sed 's/\x1b\[[0-9;]*m//g' drive/checks/${r}__$n.log | grep -E "AssertionError|Error:" | head -1 | cut -c1-260; }; done; done
