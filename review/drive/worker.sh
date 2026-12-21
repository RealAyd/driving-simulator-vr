#!/bin/bash
# One of several workers: takes the next unlocked route, runs its 6 checks one per vitest run, saves each result.
cd "$(dirname "$0")/../.."
P=( "decision rules every route keeps" "plans a way through the route" "drives the right answers to a pass" "background traffic \(pattern 4\)" "background traffic \(pattern 14\)" "with Skip ahead pressed" )
for r in $(cat review/routes.txt); do
  [ -f review/drive/$r.done ] && continue
  mkdir review/drive/$r.lock 2>/dev/null || continue
  for n in 0 1 2 3 4 5; do
    [ -f review/drive/$r.$n.res ] && continue
    ROUTES=$r timeout 2700 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 -t "${P[$n]}" > review/drive/$r.$n.log 2>&1
    rc=$?
    if grep -qE 'Tests +1 passed' review/drive/$r.$n.log && [ $rc -eq 0 ]; then echo PASS > review/drive/$r.$n.res; else echo "FAIL rc=$rc: ${P[$n]}" > review/drive/$r.$n.res; fi
  done
  p=$(cat review/drive/$r.?.res | grep -c PASS)
  { echo "Tests $p passed (6)"; grep -h FAIL review/drive/$r.?.res; } > review/drive/$r.done
  rmdir review/drive/$r.lock
done
