#!/usr/bin/env bash
# The first question of a set (leaving the test centre) with the learner late: its car held still for 0, 5, 10, 15 and 20 s from when the first of the
# question's own road users sets off, in the app's own traffic. How near each of them comes, and how far each is from its points as each stage is asked.
#   bash tools/late/late.sh <commit> <folder> <set> [<set> ...]      (a few minutes a set, two at once; it works in a checkout of its own in <folder>/tree)
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); commit=$1; mkdir -p "$2"; out=$(realpath "$2"); shift 2
repo=$(git -C "$here" rev-parse --show-toplevel)
[ -e "$out/tree" ] && git -C "$repo" worktree remove --force "$out/tree"
git -C "$repo" worktree add -q --detach "$out/tree" "$commit"; ln -s "$repo/node_modules" "$out/tree/node_modules"
python3 "$here/late.py" write "$out/tree"; rm -f "$out/late.jsonl"; export out
printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'cd "$out/tree" && ROUND_SET={} LATE_OUT="$out/late.jsonl" npx vitest run tests/unit/zz-late.test.ts --testTimeout=3000000 > "$out/{}.log" 2>&1 || { echo "NOT DRIVEN: {} ($out/{}.log)"; grep -m2 Error "$out/{}.log"; }' || true
python3 "$here/late.py" show "$out/late.jsonl"
git -C "$repo" worktree remove --force "$out/tree"
