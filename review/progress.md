# Review progress (reviewer for 27 centres; uncommitted, do not commit)
- Routes list: review/routes.txt (59 button routes; sheffield-middlewood-road-2 has no button).
- Drive checks: `setsid nohup review/drive/run.sh > review/drive/runner.log 2>&1 &` (resumable; per-route log + .done in review/drive/). Restart it after a reboot if not running (`pgrep -f review/drive/run.sh`). Needs node_modules (npm ci).
- Scenario review: per centre in review/centres/<centre>.md, then summary into review/REPORT.md, then send_message to session_015af959rJn3V8bArv4CGJ7V.
## Centres done (reviewed + messaged)
- leicester-wigston (scenarios; messaged; drive pending)
- kings-lynn (scenarios; verified 2 Wrong; messaged; drive pending)
- leeds-old-fire-station, loughborough (scenarios; messaged; drive pending)
- knaresborough (scenarios; 1 Wrong verified; messaged; drive pending)
- kettering (scenarios; 1 Wrong verified; messaged; k-1 drive 6/6; k-2 drive pending)
- morden-london (scenarios; 1 Wrong verified; messaged; drive pending)
- pontefract (scenarios; 1 Wrong verified; messaged; drive pending). Also launched: sheffield, sidcup
- norris-green-liverpool (scenarios; 0 Wrong; messaged; drive pending). Also launched: st-helens, stevenage
- preston (1 Wrong verified in scene data), northampton (0 Wrong): messaged; drive pending. Also launched: tilbury, tottenham
- pembroke-dock (2 Wrong verified; messaged; drive pending). Also launched: upton, warrington
- sheffield-middlewood-road (0 Wrong; messaged; drive pending). Also launched: west-wickham-london
- salisbury (0 Wrong; messaged; drive pending). Also launched: wolverhampton, wood-green-london (all centres now launched)
- sidcup-london (1 Wrong verified; messaged; drive pending)
- tottenham (2 Wrong verified; messaged; drive pending)
- stevenage (0 Wrong; messaged; drive pending). kettering-2 drive 6/6 reported.
- upton (1 Wrong verified; messaged; drive pending)
- warrington (1 Wrong verified + 1 borderline pull-up; messaged; drive pending). Still in flight: st-helens, tilbury, west-wickham, wolverhampton, wood-green
- st-helens-liverpool (3 Wrong verified), tilbury (0 Wrong): messaged; drive pending. Tool: review/tools/ring2.py counts roundabout exits. Still in flight: west-wickham, wolverhampton, wood-green
- wolverhampton (1 Wrong verified; messaged; drive pending)
- wood-green-london (2 Wrong verified + 1 borderline; messaged; drive pending). Only west-wickham-london still in flight. Then: write review/REPORT.md from review/centres/*.md + drive results.
- west-wickham-london (5 Wrong verified; messaged). ALL 24 scenario reviews done + messaged. Remaining: REPORT.md, then drive results per centre as they finish (message parent).
- In flight at this point: norris-green, northampton, pembroke-dock, pontefract, preston, salisbury. Not started: sheffield-middlewood-road(1 only), sidcup-london, st-helens-liverpool, stevenage, tilbury, tottenham, upton, warrington, west-wickham-london(4), wolverhampton, wood-green-london
## Scenario review method
- Dumps: review/tools/out/<route>.txt (regen: `RID=<ids,comma> npx vitest run --config review/tools/vitest.config.mts`).
- One subagent per centre with review/BRIEF.md -> review/centres/<centre>.md. After a restart: relaunch for centres whose file is missing or lacks "## Wrong items".
- Coordinates: x east, z south.
- Batch 1 launched (kettering..loughborough).
## Scope change (parent session, 21 Dec 21:16Z)
- Skip stafford entirely. tolworth-london: scenarios and drives done by reviewer 1; skip. worksop: skip scenario review, run drive checks only (worksop-1, worksop-2).
- So scenario reviews needed: 24 centres (all except stafford, tolworth-london, worksop).
- REPORT.md: rebuild with review/tools/report.sh (uses review/notes.md).
- Drive results reported to parent so far: kettering. A check-in is scheduled (send_later) about every 45 min to restart the runner if needed and report finished centres.
- Full Minor+Wrong text (review/minor-wrong.md, with file:line) sent to parent in 3 messages. Nothing more to send except drive results.
- 21:58 restart after reboot: runner relaunched (was on kings-lynn-1).
- 22:31 runner changed to one check per vitest run (-t), results in review/drive/<route>.<n>.res; `review/drive/check.sh` restarts it if dead and lists results. Use check.sh at every check-in.
- 22:55 asked parent whether 3 routes in parallel is OK (ETA 15-30 h serial). Until answered: one at a time. kings-lynn-1 checks 1-3 PASS.
- 23:32 kings-lynn-1: checks 1-4 PASS (durations 2s, 24s, 939s, 1506s); long route. Now waiting via a harness background wait (wakes when next .done appears) + send_later fallback 00:48Z. Unknown whether the container keeps running while the session is idle: compare uptime at the next wake.
- 23:35 Parent: 3 routes side by side approved; owner now allows commits/pushes to own branch only -> branch claude/review-2 created and pushed (review/ only; never main, never reliability/starting-up, no PR, no force-push). Push again as drive results come in: `review/tools/report.sh && git add review && git commit && git push`.
- Runner is now review/drive/worker.sh x3 with <route>.lock dirs; check.sh restarts 3 workers if none is running. Re-run any FAIL alone (delete its .res and .done, then run worker) before reporting it.
- 23:41 knaresborough-1 6/6. kings-lynn-1 check 5 (pattern 14) FAIL: gayton-roundabout/approach gayton-car 2.85 m from its depicted point (tolerance 2 m); ran alone, so real; report with kings-lynn when both routes are done. Background wait wakes after 4 more routes.
- 00:25 failures appear (see check.sh). review/drive/rerun.sh re-runs each failed check on the 4th core -> <route>.<n>.rerun.res; check.sh keeps it alive and lists reruns. Report a failure only with its rerun result.
- 00:48 check-in: machine up 2h18 (background wait seems to keep it alive). leicester-wigston-2 6/6. No rerun results yet. Next fallback check-in 02:49Z. Reported to parent so far: kettering only.
- 01:27 interim drive report sent to parent (kettering, knaresborough, leeds, leicester-wigston done; kings-lynn-1 check 6 and loughborough-1 running; loughborough-2 5/6, kings-lynn-2 3/6). Reruns reproduce exactly (deterministic). leicester-wigston-1.4 = traffic-17 at (786,71) in a quiet zone or met (trafficRight).
- 02:05 update 2 sent to parent: kings-lynn, loughborough, morden, norris-green, northampton drive results (and earlier ones). kings-lynn-1 closed by hand (check 6 log passed; orphan from the hand-over). Third worker restarted. Not yet reported: pembroke-dock onwards.
- 02:45 update 3 sent to parent: pembroke-dock, pontefract, preston, salisbury. Use review/drive/summary.sh for result lines. Not yet reported: sheffield onwards.
- 02:56 container restarted; check.sh restarted 3 workers; background wait re-created. Finished but not yet reported to parent: sheffield-1 2/6, sidcup-1 6/6, sidcup-2 5/6, stevenage-1 6/6 (see summary.sh).
- 03:41 update 4 sent to parent: sheffield, sidcup, st-helens, stevenage, tilbury, tottenham, upton. Not yet reported: warrington onwards (12 routes).

- 04:52Z drive update 5 sent to parent (warrington, west-wickham, wolverhampton, wood-green; 31 reruns all identical). Remaining: worksop-1, worksop-2 + reruns for tottenham-2, upton-1, warrington-2, west-wickham-2, wood-green-1. Then final message with totals + final push.

- 04:58Z ALL 53 routes done; drive update 6 (worksop + totals) sent. Only reruns left (upton-1 4-6, warrington-2, west-wickham-2, wood-green-1, worksop-1/2): send one last line when done, final push.

- 05:36Z all 46 reruns done, all identical. Final message sent to parent. REVIEW COMPLETE; nothing left to run.
