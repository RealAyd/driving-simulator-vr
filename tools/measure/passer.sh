#!/bin/bash
# One machine's share of the proof of the passer rule (setDownAt, passersRoom): passer.sh <part> <parts>. Results in $OUT. The sets of passer.txt driven four ways;
# what fails, once more on the code before it (runner.ts of $BEFORE); who is in the way at every "go" of a moving off, with and without; a share of the whole unit suite.
unset PART FORCE_COLOR; export NO_COLOR=1 OUT=${OUT:-/tmp/measure}; mkdir -p "$OUT/drives" "$OUT/before"
P=$1 N=$2
drive(){ # <set> <how> <folder>
  case $2 in p4) t='traffic .pattern 4.';; p14) t='traffic .pattern 14';; skip) t='Skip ahead';; plain) t='nothing hit';; esac
  ROUTES=$1 timeout 2400 npx vitest run tests/unit/decisionDrive.centre.test.ts -t "$t" > "$OUT/$3/$1-$2.txt" 2>&1
  grep -qE 'Tests +1 passed' "$OUT/$3/$1-$2.txt" && echo "PASS $1 $2" || echo "FAIL $1 $2"
}
export -f drive
while read -r r; do for h in plain p4 p14 skip; do echo "$r $h"; done; done < tools/measure/passer.txt | awk -v p="$P" -v n="$N" 'NR%n==p%n' | xargs -P 4 -L 1 bash -c 'drive "$0" "$1" drives' | tee "$OUT/with-$P.log"
npx vitest run --shard="$P/$N" > "$OUT/unit-$P.txt" 2>&1; tail -5 "$OUT/unit-$P.txt"
cp src/decision/runner.ts /tmp/with.ts
git show "$BEFORE:src/decision/runner.ts" > src/decision/runner.ts
grep ^FAIL "$OUT/with-$P.log" | cut -d' ' -f2- | xargs -r -P 4 -L 1 bash -c 'drive "$0" "$1" before' | tee "$OUT/before-$P.log"
# The "go" check is on the sets' own branch: its tools, and the drive that notes what they ask for.
git fetch -q --depth 1 origin claude/ten-sets && git checkout -q FETCH_HEAD -- tools/centres tests/unit/decisionDrive.ts
sed 's#const TURN=.*/i,done#const TURN=/moving off/i,done#' tools/centres/sets/turns.mjs > tools/centres/sets/zz_moves.mjs
grep -q '/moving off/i' tools/centres/sets/zz_moves.mjs || exit 1
awk -v p="$P" -v n="$N" 'NR%n==p%n' tools/measure/passer.txt > /tmp/mine
go(){ for k in 1 2 3 4; do node tools/centres/sets/zz_moves.mjs $(cat /tmp/mine) --out "$OUT/go-$1-$P-$k.txt" --patterns app,1,2,4,7,14 --part $k/4 > "$OUT/go-$1-$P-$k.log" 2>&1 & done; wait; }
go before; cp /tmp/with.ts src/decision/runner.ts; go with
grep -h FOUND "$OUT"/go-*.txt; grep -c DONE "$OUT"/go-*.txt
grep -q ^PASS "$OUT/with-$P.log"
