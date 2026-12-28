#!/bin/bash
# Who is in the way at every "go" of a moving off, without the passer rule and with it: go.sh <part> <parts>, the sets of passer.txt, six patterns. Results in $OUT.
unset PART FORCE_COLOR; export NO_COLOR=1; O=${OUT:-/tmp/measure}; unset OUT; mkdir -p "$O"
P=$1 N=$2 TOOLS=1c57a87fc87d69efdd710ce2e2ab378306220ef4 DRIVE=fbcb4a22d79c573525ffd7486085aeb6f51d25a2
cp src/decision/runner.ts /tmp/with.ts
# The check is on the sets' own branch: its tools as they were on this base, and the drive that notes what they ask for.
git fetch -q --depth 1 origin $TOOLS $DRIVE && git checkout -q $TOOLS -- tools/centres && git checkout -q $DRIVE -- tests/unit/decisionDrive.ts || exit 1
sed 's#const TURN=.*/i,done#const TURN=/moving off/i,done#' tools/centres/sets/turns.mjs > tools/centres/sets/zz_moves.mjs
grep -q '/moving off/i' tools/centres/sets/zz_moves.mjs || exit 1
awk -v p="$P" -v n="$N" 'NR%n==p%n' tools/measure/passer.txt > /tmp/mine
bad=0
go(){ local w=(); for k in 1 2 3 4; do node tools/centres/sets/zz_moves.mjs $(cat /tmp/mine) --out "$O/go-$1-$P-$k.txt" --patterns app,1,2,4,7,14 --part $k/4 > "$O/go-$1-$P-$k.log" 2>&1 & w+=($!); done; for i in "${w[@]}"; do wait $i || bad=1; done; }
go with; git show "$BEFORE:src/decision/runner.ts" > src/decision/runner.ts; go before
grep -H FOUND "$O"/go-*.txt; grep -c DONE "$O"/go-*.txt
exit $bad
