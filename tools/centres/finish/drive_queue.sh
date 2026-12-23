# Drives from a queue, one worker. Start up to 3 (4 cores) in the background, from the repository's root:
#   Q=/tmp/finish/tq.txt OUT=/tmp/finish bash tools/centres/finish/drive_queue.sh
# Queue lines: <route id>|<part of the test's name>: "to a pass", "pattern 4", "pattern 14", "kip ahead". Results: $OUT/results.txt.
Q=${Q:-/tmp/finish/tq.txt}; OUT=${OUT:-/tmp/finish}; mkdir -p "$OUT/logs"
while :; do x=$(flock "$Q.lock" sh -c "head -1 '$Q'; sed -i 1d '$Q'"); [ -z "$x" ] && break; r=${x%%|*}; t=${x#*|}; n=$(echo "$t" | tr -dc 'a-z0-9'); L=$OUT/logs/$r-$n.log; b=$(date +%s)
ROUTES=$r npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=5400000 -t "$t" > "$L" 2>&1; echo "$r $n exit $? $(( $(date +%s)-b ))s $(sed 's/\x1b\[[0-9;]*m//g' "$L" | grep -A9 AssertionError | grep -E 'Assertion|^\+ +"' | head -3 | tr '\n' ' ' | cut -c1-300)" >> "$OUT/results.txt"; done; echo done
