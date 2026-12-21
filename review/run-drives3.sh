#!/bin/bash
# Worker $1 of 3: runs its share of routes (index mod 3), one check per vitest run; each check saved, so a restart
# loses at most the check in progress. Route summary in drives/<id>.log + .done when all 6 are saved. Resume-safe.
cd /home/user/driving-simulator-vr
W=$1; i=0
CHECKS=("1|challenges, the decision rules" "2|plans a way" "3|drives the right answers" "4|background traffic \\(pattern 4\\)" "5|background traffic \\(pattern 14\\)" "6|Skip ahead")
for r in $(cat review/routes-order.txt); do
  i=$((i+1)); [ $((i%3)) -ne $W ] && continue
  [ -f review/drives/$r.done ] && continue
  for c in "${CHECKS[@]}"; do
    k=${c%%|*}; pat=${c#*|}; out=review/drives/$r.c$k
    [ -f $out.res ] && continue
    ROUTES=$r npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 -t "$pat" > $out.log 2>&1
    ec=$?; t=$(grep -E '^\s+Tests ' $out.log | xargs); echo "exit=$ec $t" > $out.res
  done
  p=$(grep -l "1 passed" review/drives/$r.c?.res | wc -l)
  { echo "per-check (one vitest run each):"; for k in 1 2 3 4 5 6; do echo "c$k: $(cat review/drives/$r.c$k.res)"; done; echo "      Tests  $p passed (6)"; } > review/drives/$r.log
  touch review/drives/$r.done
done
