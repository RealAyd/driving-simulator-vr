#!/usr/bin/env bash
# drives-1's round.sh (claude/drives-1, tools/rounds) with one check more: how near a question's own road users come to the learner's car,
# box to box (.5 m or less: RED, `own`; someone on foot by the car standing: .2 m). For a version that has not that check itself: near.patch is laid into its checkout.
# Every set of a list driven on one version, with the checks of its own decisionDrive.centre.test.ts: a line for each drive in
# <folder>/drives.txt, and more of it (each stand of 3 s, each question, cars gone, cars into parked ones) in <folder>/rows.jsonl.
#   cd <a clone of this repository>; bash tools/rounds/round.sh <commit> <list> <folder> [how many at once: 3]
# <list>: a set on each line. <folder>: made if it is not there; started again with the same one, it goes on where it stopped.
# It works in a checkout of its own in <folder>/tree. KINDS="p4 p14 skip own" (own: the app's own traffic) unless said otherwise.
# The bench rules are judged on, patterns nobody mended a set for: KINDS="p52 p61 p77" with tools/rounds/blind-55.txt
# (for the version after 71a370c54: "p88 p97 p103"). table.py sets two of them side by side.
# The last round: KINDS="own" with own-<session>.txt, the sets on offer in four parts of the same length (p4, p14 and Skip: tools/final-pass).
# (Results stay on the machine: this repository is public, and tables of drives go by message.)
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
commit=$1 list=$(realpath "$2"); mkdir -p "$3/logs"; out=$(realpath "$3"); at=${4:-3}
echo "$commit" | grep -Eq '^[0-9a-f]{40}$' || { echo "the commit with all its 40 characters, please"; exit 2; }
repo=$(git rev-parse --show-toplevel)
if [ ! -e "$out/tree/.git" ]; then
  git -C "$repo" cat-file -e "$commit^{commit}" 2>/dev/null || git -C "$repo" fetch -q origin "$commit"
  git -C "$repo" worktree add -q --detach "$out/tree" "$commit"
fi
test "$(git -C "$out/tree" rev-parse HEAD)" = "$commit" || { echo "$out was begun on another version: take a new folder"; exit 2; }
if [ ! -e "$out/tree/node_modules" ]; then
  # (The packages already here, where they are the same.)
  if [ -d "$repo/node_modules" ] && cmp -s "$repo/package-lock.json" "$out/tree/package-lock.json"; then ln -s "$repo/node_modules" "$out/tree/node_modules"; else (cd "$out/tree" && npm ci --silent); fi
fi
# (Kept from another version, vitest's modules miss the set files that are new.)
[ -e "$out/drives.txt" ] || (cd "$out/tree" && npx vitest --clearCache > /dev/null 2>&1) || true
python3 "$here/checks.py" "$out/tree"
touch "$out/drives.txt"
# (What could not be driven is tried again.)
sed -i "/^NOT /d" "$out/drives.txt"
while read -r set _; do for k in ${KINDS:-p4 p14 skip own}; do [ -z "$set" ] || grep -Eq "^(ok|RED) +$set $k [|]" "$out/drives.txt" || echo "$set $k"; done; done < "$list" > "$out/todo"
echo "$(wc -l < "$out/todo") drives to do, $at at once"
export out
xargs -r -P"$at" -L1 bash -c '
  was=$SECONDS; cd "$out/tree"
  ROUND_SET=$0 ROUND_KIND=$1 ROUND_OUT="$out/logs/$0-$1.line" npx vitest run tests/unit/zz-round.test.ts --testTimeout=5400000 > "$out/logs/$0-$1.log" 2>&1 || true
  if [ -s "$out/logs/$0-$1.line" ]; then line="$(cat "$out/logs/$0-$1.line")"; cat "$out/logs/$0-$1.line.json" >> "$out/rows.jsonl"; rm -f "$out/logs/$0-$1.line" "$out/logs/$0-$1.line.json" "$out/logs/$0-$1.log"; else line="NOT $0 $1 | NOT DRIVEN: $(grep -m1 -E "Error" "$out/logs/$0-$1.log" | cut -c1-200)"; fi
  echo "$line | took $((SECONDS-was)) s" | tee -a "$out/drives.txt"' < "$out/todo"
echo "$(wc -l < "$out/drives.txt") drives, $(grep -c "^RED" "$out/drives.txt" || true) red, $(grep -c "^NOT" "$out/drives.txt" || true) not driven; $out/drives.txt"
