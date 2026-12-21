#!/bin/bash
# Rebuilds the report and commits + pushes review/ to claude/review-2 (own branch only; never force).
cd "$(dirname "$0")/../.."
[ "$(git branch --show-current)" = claude/review-2 ] || { echo "not on claude/review-2"; exit 1; }
review/tools/report.sh; git add review
git diff --cached --quiet && { echo nothing to commit; exit 0; }
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "Review: drive check results so far

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011sitybKuTouPLKUszdCZ94"
for i in 1 2 3 4; do git push -u origin claude/review-2 2>&1 | tail -1 && break; sleep $((i*4)); done
