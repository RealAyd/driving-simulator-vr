#!/bin/bash
# 3 lanes; one check per vitest run; result per check in drive/checks/<route>__<n>.res. Resumable.
# A failed check is re-run once alone (same -t), both outcomes kept.
cd /home/user/driving-simulator-vr
D=review/drive/checks; mkdir -p $D
PAT=("" "challenges, the decision rules" "plans a way through" "drives the right answers" "background traffic \\(pattern 4\\)" "background traffic \\(pattern 14\\)" "Skip ahead")
# clear stale claims from an interrupted run
for c in $D/*.claim; do [ -e "$c" ] || continue; b=${c%.claim}; [ -f $b.res ] || rmdir "$c"; done
run1(){ # route n -> prints "pass|fail|skip <summary>"
  local r=$1 n=$2 log=$D/${1}__$2.log
  ROUTES=$r timeout 3000 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 -t "${PAT[$n]}" > $log 2>&1; local code=$?
  local s=$(sed 's/\x1b\[[0-9;]*m//g' $log | grep -E "Tests +[0-9]" | tail -1 | sed 's/^ *//')
  echo "exit=$code $s"
}
lane(){
  for r in $(cat review/order-routes.txt); do for n in 1 2 3 4 5 6; do
    b=$D/${r}__$n; [ -f $b.res ] && continue
    mkdir $b.claim 2>/dev/null || continue
    out=$(run1 $r $n)
    if ! echo "$out" | grep -q "exit=0"; then cp $D/${r}__$n.log $D/${r}__$n.first.log; out2=$(run1 $r $n); out="FIRST: $out | RERUN ALONE: $out2"; fi
    echo "$out" > $b.res
    echo "$(date -u +%FT%TZ) lane$1 $r check$n $out" >> review/drive/runner.log
    # route complete?
    if [ $(ls $D/${r}__?.res 2>/dev/null | wc -l) -eq 6 ]; then
      f=$(grep -L "^exit=0" $D/${r}__?.res | wc -l); echo "checks: $((6-f)) passed, $f not clean" > review/drive/$r.result
      echo "$(date -u +%FT%TZ) done $r $((6-f))/6 clean" >> review/drive/runner.log
    fi
  done; done
}
lane 1 & sleep 20; lane 2 & sleep 20; lane 3 & wait
echo "$(date -u +%FT%TZ) ALL DONE" >> review/drive/runner.log
