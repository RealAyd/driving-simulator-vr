#!/bin/bash
# The long waits: waits.sh <commit> [<commit>] drives the sets of waits.txt in the learners' own traffic and says how long the learner stands at each place, side by side.
# CAUSE='meets-one|crosses-one|round-a-queue': only those. JOBS=3: how many at once. ROWS_IN=<folder>: where the rows are kept; a set driven there already is not driven again.
unset PART FORCE_COLOR OUT ROOT; export NO_COLOR=1; cd "$(git rev-parse --show-toplevel)" || exit 1
export HERE=$PWD O=${ROWS_IN:-/tmp/waits}; mkdir -p "$O/logs"; files=()
P="$O/places.txt"; grep -vE '^#' tools/measure/waits.txt | awk -v c="^(${CAUSE:-.*})$" '$2~c' > "$P"
one(){ grep -qs "\"set\":\"$2\"" "$O/$1.jsonl" && exit; cd "$O/tree-$1" || exit 1; ROUTES=$2 ROWS="$O/$1.jsonl" npx vitest run --maxWorkers=1 --testTimeout=3600000 tests/unit/waits.test.ts -t 'traffic .pattern' > "$O/logs/$1-$2.txt" 2>&1; grep -qs "\"set\":\"$2\"" "$O/$1.jsonl" && echo "done $*" || echo "BROKE $*"; }
export -f one
for c in "$@"; do
  v=$(git rev-parse --short=9 "$c^{commit}") || exit 1; touch "$O/$v.jsonl"
  [ -d "$O/tree-$v" ] || { git worktree add -q --detach "$O/tree-$v" "$v" && ln -s "$HERE/node_modules" "$O/tree-$v/node_modules"; } || exit 1
  python3 tools/measure/waits.py make "$O/tree-$v/tests/unit/decisionDrive.centre.test.ts" "$O/tree-$v/tests/unit/waits.test.ts" || exit 1
  cut -d' ' -f1 "$P" | sort -u | sed "s/^/$v /"
done | xargs -P "${JOBS:-3}" -L 1 bash -c 'one "$0" "$1"'
for c in "$@"; do files+=("$O/$(git rev-parse --short=9 "$c^{commit}").jsonl"); done
python3 tools/measure/waits.py show "$P" "${files[@]}"
