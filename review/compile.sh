#!/bin/bash
# Builds review/REPORT.md from centres/*.md and drive/*.result, in review order (my share first, then the others reviewed).
cd /home/user/driving-simulator-vr/review
{
echo "# Scenario review: report"
echo; echo "Generated $(date -u +%FT%TZ). Read-only review, nothing fixed. Verdicts per challenge in each centre section."
echo; echo "Engine-wide: src/decision/beforeAfter.ts:25 keeps the first merged stage's rule when ids clash, so a serious 'horn at pedestrian' becomes feedback where the approach stage also has 'horn'."
echo; echo "| Centre | OK | Minor | Wrong | Drive checks |"; echo "|---|---|---|---|---|"
for c in $(cat order.txt) tolworth-london worksop stafford; do
  f=centres/$c.md; [ -f $f ] || { echo "| $c | pending | | | |"; continue; }
  cnt=$(grep -m1 '^COUNTS' $f | sed 's/COUNTS: //')
  ok=$(echo "$cnt" | sed -n 's/.*OK=\([0-9]*\).*/\1/p'); mi=$(echo "$cnt" | sed -n 's/.*Minor=\([0-9]*\).*/\1/p'); wr=$(echo "$cnt" | sed -n 's/.*Wrong=\([0-9]*\).*/\1/p')
  dr=""; for r in $(grep -E "^$c-[0-9]+$" listed.txt); do [ -f drive/$r.result ] && dr="$dr ${r##*-}:$(sed 's/.*Tests *//' drive/$r.result | tr -d ' ')" || dr="$dr ${r##*-}:pending"; done
  echo "| $c | $ok | $mi | $wr |$dr |"
done
for c in $(cat order.txt) tolworth-london worksop stafford; do [ -f centres/$c.md ] && { echo; echo "---"; echo; cat centres/$c.md; }; done
} > REPORT.md
