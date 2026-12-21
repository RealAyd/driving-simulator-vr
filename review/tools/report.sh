#!/bin/bash
# Rebuilds review/REPORT.md from review/centres/*.md, review/notes.md and the drive results.
cd "$(dirname "$0")/../.."
{
echo "# Independent review: decision routes, 24 centres (branch reliability/starting-up)"
echo
echo "Generated $(date -u +%Y-%m-%dT%H:%MZ). Nothing was changed in routes, engine or car code; nothing committed."
echo
echo "## Summary"
echo
echo "| Centre | Counts | Drive checks (6 per route) |"
echo "|---|---|---|"
for f in review/centres/*.md; do c=$(basename $f .md); counts=$(grep -m1 -o 'Counts:.*' $f | sed 's/Counts: //');
  dr=""; for r in $(tr ' ' '\n' < review/routes.txt | grep -E "^$c-[0-9]+$"); do s=$(cat review/drive/$r.done 2>/dev/null | sed 's/^ *//'); dr="$dr ${r##*-}: ${s:-pending};"; done
  echo "| $c | $counts | $dr |"; done
for c in worksop; do dr=""; for r in worksop-1 worksop-2; do s=$(cat review/drive/$r.done 2>/dev/null | sed 's/^ *//'); dr="$dr ${r##*-}: ${s:-pending};"; done; echo "| $c | (scenarios by reviewer 1) | $dr |"; done
echo
cat review/notes.md
echo
echo "## All Wrong items"
for f in review/centres/*.md; do awk '/^## Wrong items/{f=1;next} f&&/^- /' $f; done
echo
echo "## Drive check failures"
grep -L 'passed' review/drive/*.done 2>/dev/null | xargs -r grep -H . | grep -v skipped || true
echo
echo "# Per-centre detail"
for f in review/centres/*.md; do echo; cat $f; done
} > review/REPORT.md
