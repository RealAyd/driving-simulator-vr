#!/bin/bash
# review/results.sh: each route's drive result from review/logs (6/6, n/6 with the failing tests, or running / not run).
cd /home/user/driving-simulator-vr
for id in $(cat review/queue.txt review/queue2.txt review/queue3.txt review/queue4.txt | awk '!s[$0]++') tolworth-london-4 pembroke-dock-4 uxbridge-london-2 west-wickham-london-3 west-wickham-london-4; do
  f=review/logs/$id.log
  if [ ! -f $f ]; then echo "$id: not run"; elif ! grep -q "^EXIT" $f; then echo "$id: running"; else
    t=$(grep -E "^ +Tests " $f | tail -1); p=$(echo "$t" | grep -o "[0-9]* passed" | grep -o "[0-9]*"); echo "$id: ${p:-0}/6 $(grep -E "^ FAIL " $f | sed 's/.*> //' | tr '\n' ';')"; fi
done
