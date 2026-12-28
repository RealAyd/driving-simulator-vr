#!/bin/bash
# Two versions of the app side by side: pair.sh <part> <parts>. $A (the passer rule by itself) and $B (the parked-car rule on it), each in a checkout of its own.
# First the sets of first.txt on $A, p4, p14 and Skip, and its traffic and runner tests; then the sets of passer.txt and first.txt on both, p4 and p14.
# Each drive says how long the longest stand was; the questions' times are in asked-*.jsonl. Results in $OUT.
unset PART FORCE_COLOR; export NO_COLOR=1 O=${OUT:-/tmp/measure}; unset OUT
P=$1 N=$2 HERE=$PWD; mkdir -p "$O"
for v in A B; do git worktree add -q --detach "/tmp/$v" "${!v}" && ln -s "$HERE/node_modules" "/tmp/$v/node_modules" || exit 1; mkdir -p "$O/$v"; done
drive(){ # <version> <set> <how>
  case $3 in p4) t='traffic .pattern 4.';; p14) t='traffic .pattern 14';; skip) t='Skip ahead';; esac
  local f="$O/$1/$2-$3"; [ -s "$f.txt" ] && return; cd "/tmp/$1" || exit 1
  ROUTES=$2 ASKED="$f.jsonl" timeout 2400 npx vitest run tests/unit/decisionDrive.centre.test.ts -t "$t" > "$f.txt" 2>&1
  grep -qE 'Tests +1 passed' "$f.txt" && r=PASS || r=FAIL
  echo "$r $1 $2 $3 $(grep -oE 'stand [0-9.]+' "$f.txt" | head -1)" | tee -a "$O/log-$P.txt"
}
export -f drive
mine(){ awk -v p="$P" -v n="$N" 'NR%n==p%n' | xargs -r -P 4 -L 1 bash -c 'drive "$0" "$1" "$2"'; }
while read -r r; do for h in p4 p14 skip; do echo "A $r $h"; done; done < tools/measure/first.txt | mine
(cd /tmp/A && npx vitest run tests/unit/traffic tests/unit/runner tests/unit/decision.test.ts --shard="$P/$N" > "$O/unit-$P.txt" 2>&1); tail -5 "$O/unit-$P.txt"
sort -u tools/measure/passer.txt tools/measure/first.txt | while read -r r; do for h in p4 p14; do echo "A $r $h"; echo "B $r $h"; done; done | mine
sort "$O/log-$P.txt"
