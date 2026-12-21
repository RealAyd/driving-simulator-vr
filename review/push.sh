#!/bin/bash
# Rebuild REPORT.md, commit review/ and push to claude/review-1 (own branch only; never force).
cd /home/user/driving-simulator-vr/review && ./compile.sh && cd .. && git add review && git diff --cached --quiet && exit 0
git commit -q -m "Review: drive check results ($(date -u +%FT%TZ))

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011sityeR6aUsjv8mv4Mp7K6"
for i in 1 2 3 4; do git push -u origin claude/review-1 && exit 0; sleep $((2**i)); done; exit 1
