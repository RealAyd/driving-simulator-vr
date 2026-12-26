#!/bin/bash
# One machine's share of the arrivals measure and the drives: run.sh <part> <parts>. Results in $OUT.
export OUT=${OUT:-/tmp/measure}; mkdir -p "$OUT/drives" "$OUT/without"
cp tools/measure/arrivals.ts.txt tests/unit/zz_arr.test.ts
awk -v p="$1" -v n="$2" 'NR%n==p%n' tools/measure/sets.txt > /tmp/mine
drive(){ # <folder> <set> <name> <test>
  STOOD=$OUT/stood-$1-$2-$3.jsonl ROUTES=$2 timeout 2400 npx vitest run --config tools/measure/vitest.config.ts tests/unit/decisionDrive.centre.test.ts -t "$4" > "$OUT/$1/$2-$3.txt" 2>&1
  grep -qE 'Tests +1 passed' "$OUT/$1/$2-$3.txt" && echo "PASS $2 $3" || echo "FAIL $2 $3"
}
one(){
  case $2 in
    a*) TRAFFIC=30 SEED=${2#a} ARRIVALS=$1 OUT=$OUT/arrivals-$1-${2#a}.jsonl timeout 2400 npx vitest run tests/unit/zz_arr.test.ts > "$OUT/arrivals-$1-${2#a}.txt" 2>&1; grep -qE '1 passed' "$OUT/arrivals-$1-${2#a}.txt" && echo "PASS $1 $2" || echo "FAIL $1 $2";;
    p4) drive "${3:-drives}" "$1" p4 'traffic .pattern 4.';;
    p14) drive "${3:-drives}" "$1" p14 'traffic .pattern 14';;
    skip) drive "${3:-drives}" "$1" skip 'Skip ahead';;
  esac
}
export -f one drive
while read -r r; do for k in a4 a14 p4 p14 skip; do echo "$r $k"; done; done < /tmp/mine | xargs -P 4 -L 1 bash -c 'one "$0" "$1"' | tee "$OUT/with-$1.log"
# Those that failed, once more without the change under test.
git apply -R tools/measure/part1.patch
grep '^FAIL' "$OUT/with-$1.log" | awk '$3!~/^a/{print $2,$3}' | xargs -r -P 4 -L 1 bash -c 'one "$0" "$1" without' | tee "$OUT/without-$1.log"
# (Only what the figures need: of the drives that passed nothing is kept.)
awk '/^PASS/{print $2"-"$3}' "$OUT/with-$1.log" | while read -r f; do rm -f "$OUT/drives/$f.txt"; done
rm -f "$OUT"/arrivals-*.txt
