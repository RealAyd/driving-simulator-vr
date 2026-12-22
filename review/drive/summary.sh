#!/bin/bash
# One line per finished route from index $1 of routes.txt on: result + first assertion of each failed check.
cd "$(dirname "$0")/../.."
for r in $(cat review/routes.txt); do f=review/drive/$r.done; [ -f $f ] || continue; grep -q skipped $f && continue
  if grep -q '6 passed' $f; then echo "$r 6/6"; else echo "$r $(head -1 $f | grep -o '[0-9] passed' | cut -c1)/6"; for n in 0 1 2 3 4 5; do grep -q FAIL review/drive/$r.$n.res 2>/dev/null && echo "   check $((n+1)): $(grep -m1 -E 'AssertionError|Error:' review/drive/$r.$n.log | cut -c1-230) | rerun: $(cut -c1-12 review/drive/$r.$n.rerun.res 2>/dev/null)"; done; fi; done
echo "in progress: $(ls -d review/drive/*.lock 2>/dev/null | xargs -r -n1 basename | tr '\n' ' ')"
