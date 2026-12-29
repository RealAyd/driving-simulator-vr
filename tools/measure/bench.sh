#!/bin/bash
# The bench: bench.sh <part> <parts>. The sets of bench.txt on patterns nobody mended for or looked at ($SEEDS), once with each version named in $VERSIONS. Which ones, and at which commits: measure.yml. W: without; a half driven before is not driven again (its rows are in that run).
# (A: pavements' cars that come round again with 34 road users, and the lights rule) Each version is a commit in the variable of that name: the same base without, and with one rule. A row for each drive in $OUT/rows-<version>-<part>.jsonl (bench.py). Its parts: measure.yml.
# (Every version is driven and judged by the same checks, those of $CHECKS, the pair's base: one branch had stricter ones, and three greens came out red.)
# (TRAFFIC_<version>: how many everyday road users it is driven with, 30 where not said.)
unset PART FORCE_COLOR; export NO_COLOR=1 O=${OUT:-/tmp/measure} N=$1; unset OUT; HERE=$PWD; mkdir -p "$O/logs"
for v in $VERSIONS; do [[ $v == [ON] ]] && { echo "$v is taken: another letter for a version"; exit 1; }; git worktree add -q --detach "/tmp/$v" "${!v}" && ln -s "$HERE/node_modules" "/tmp/$v/node_modules" && (cd "/tmp/$v" && git checkout -q "$CHECKS" -- tests/unit/decisionDrive.ts tests/unit/decisionDrive.centre.test.ts && python3 "$HERE/tools/measure/bench.py" tests/unit/decisionDrive.centre.test.ts tests/unit/bench.test.ts) || exit 1; done
one(){ cd "/tmp/$1" || exit 1; t="TRAFFIC_$1"; ROUTES=$2 ROWS="$O/rows-$1-$N.jsonl" TRAFFIC="${!t:-30}" timeout 5400 npx vitest run tests/unit/bench.test.ts -t 'traffic .pattern' > "$O/logs/$1-$2.txt" 2>&1; grep -qE 'Tests +3 passed' "$O/logs/$1-$2.txt" && echo "done $*" || echo "BROKE $*"; }
export -f one
while read -r r; do for v in $VERSIONS; do echo "$v $r"; done; done < tools/measure/bench.txt | awk -v p="$1" -v n="$2" -v k="$(wc -w <<< "$VERSIONS")" 'int((NR-1)/k)%n==p%n' | xargs -P 4 -L 1 bash -c 'one "$0" "$1"' | tee "$O/log-$1.txt"
grep -h '"why":"[^"]' "$O"/rows-*.jsonl | cut -c1-300
! grep -q BROKE "$O/log-$1.txt"
