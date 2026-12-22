#!/bin/bash
# Re-runs every failed check that has no .rerun.res yet, one after another (a fourth core; workers keep 3).
cd "$(dirname "$0")/../.."
P=( "decision rules every route keeps" "plans a way through the route" "drives the right answers to a pass" "background traffic \(pattern 4\)" "background traffic \(pattern 14\)" "with Skip ahead pressed" )
while :; do
  todo=""
  for f in $(grep -l FAIL review/drive/*.[0-5].res 2>/dev/null); do b=${f%.res}; [ -f $b.rerun.res ] || { todo=$b; break; }; done
  [ -z "$todo" ] && { [ -f review/drive/ALL.done ] && exit 0; pgrep -f review/drive/worker.sh >/dev/null || exit 0; sleep 60; continue; }
  r=$(basename $todo); n=${r##*.}; r=${r%.*}
  ROUTES=$r timeout 2700 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 -t "${P[$n]}" > $todo.rerun.log 2>&1; rc=$?
  if grep -qE 'Tests +1 passed' $todo.rerun.log && [ $rc -eq 0 ]; then echo PASS > $todo.rerun.res; else echo "FAIL rc=$rc: $(grep -m1 -E 'AssertionError|Error:' $todo.rerun.log | cut -c1-200)" > $todo.rerun.res; fi
done
