# One set, one pattern of traffic: with the rule, and without it where it was asked.
top=$PWD
for w in with without; do
  (cd "$top/$w" && R=$1 S=$2 OUT="$top/results/$w.jsonl" npx vitest run tests/unit/zz-cmp.test.ts --testTimeout=5400000 > "$top/results/logs/$w-$1-$2.log" 2>&1) || true
  if grep "\"id\":\"$1\",\"S\":$2," "$top/results/$w.jsonl" | grep -q '"slips":0,'; then rm -f "$top/results/logs/$w-$1-$2.log"; exit 0; fi
done
