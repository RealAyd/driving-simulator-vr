#!/bin/bash
# One machine's share of the measure: run.sh <part> <parts>. Results in $OUT. The arrivals of every set (sets.txt, traffic 4 and 14), the
# drives of again.txt, and those of ring.txt once more with ring.patch.
# (PART is the arrivals test's own setting too; coloured output would hide "1 passed".)
unset PART FORCE_COLOR; export NO_COLOR=1
D=tools/measure; export OUT=${OUT:-/tmp/measure}; mkdir -p "$OUT/drives" "$OUT/ring"
cp $D/arrivals.ts.txt tests/unit/zz_arr.test.ts
mine(){ awk -v p="$1" -v n="$2" 'NR%n==p%n' "$3"; }
drive(){ # <folder> <set> <name> <test>
  STOOD=$OUT/stood-$1-$2-$3.jsonl ROUTES=$2 timeout 2400 npx vitest run --config tools/measure/vitest.config.ts tests/unit/decisionDrive.centre.test.ts -t "$4" > "$OUT/$1/$2-$3.txt" 2>&1
  grep -qE 'Tests +1 passed' "$OUT/$1/$2-$3.txt" && echo "PASS $2 $3" || echo "FAIL $2 $3"
}
one(){
  case $2 in
    a*) TRAFFIC=30 SEED=${2#a} ARRIVALS=$1 OUT=$OUT/arrivals-$1-${2#a}.jsonl timeout 2400 npx vitest run tests/unit/zz_arr.test.ts > "$OUT/drives/$1-$2.txt" 2>&1; grep -qE 'Tests +1 passed' "$OUT/drives/$1-$2.txt" && echo "PASS $1 $2" || echo "FAIL $1 $2";;
    p4) drive "$3" "$1" p4 'traffic .pattern 4.';;
    p14) drive "$3" "$1" p14 'traffic .pattern 14';;
    skip) drive "$3" "$1" skip 'Skip ahead';;
  esac
}
export -f one drive
all(){ xargs -r -P 4 -L 1 bash -c 'one "$0" "$1" '"$1"; }
{ mine "$1" "$2" $D/sets.txt | while read -r r; do echo "$r a4"; echo "$r a14"; done; mine "$1" "$2" $D/again.txt; } | all drives | tee "$OUT/with-$1.log"
awk '/^PASS/&&$3~/^a/{print $2"-"$3}' "$OUT/with-$1.log" | while read -r f; do rm -f "$OUT/drives/$f.txt"; done
git apply $D/ring.patch && mine "$1" "$2" $D/ring.txt | all ring | tee "$OUT/ring-$1.log"
# Nothing measured is a failure, not a quiet success.
grep -q ^PASS "$OUT/with-$1.log"
