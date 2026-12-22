# Review progress (uncommitted, resume from here)
Started 2026-12-21. Not-live centres (22, 32 routes) computed vs 376488c routeCentres.ts.
Order: premium first (huddersfield, birmingham-kingstanding), then rest, then new routes at live centres.
## Done
- npm ci done. Drive runner: review/run-drives.sh (detached, logs review/drives/<id>.log, .done markers). Restart it with:
  setsid nohup review/run-drives.sh > review/drives-runner.log 2>&1 < /dev/null &
- Scenario review delegated to subagents per BRIEF.md; outputs review/centres/<centre>.md.
- farnborough-3 has a route file but is NOT in centre-routes.json/buttons: out of scope (note in report).
## Agent waves
Wave 1 (premium): A huddersfield+birmingham-kingstanding | B uxbridge-london+aberdeen-south-cove+aberdeen-north | C atherton-manchester+east-kilbride+greenock
Wave 1 launched (3 agents).
Wave 2 launched (4 agents): bolton+bredbury+avonmouth | burgess-hill+chingford+clacton+anniesland | goodmayes+guildford+horsforth+cannock-st | pinner+swindon+warwick. Wave 3 (new routes at live centres) not launched yet.
Wave 3 launched (4 agents): bodmin3/4+derby3+glasgowB2+stevenage2 | pembroke3/4+tolworth3/4+pontefract2 | wwickham3/4+burton2/3 | aylesbury3/4+belvedere3/4+bletchley3/4. If restarted: check which review/centres/*.md are complete and relaunch only missing.
- DONE+messaged: pinner-london (18/2/2), swindon (20/2/0), warwick-wedgenock-house (16/4/1)
- Parent: tolworth-london-3/4 scenario review SKIPPED (done by reviewer 1); only drive checks to report for them.
- DONE+messaged: goodmayes (14/3/1), guildford (16/3/1), horsforth (18/2/0), leicester-cannock-street (18/3/0), atherton (40/4/0), east-kilbride (15/3/2), greenock (14/7/1)
- DONE+messaged: aylesbury 3/4 (23/9/0), belvedere 3/4 (23/8/1), bletchley 3/4 (23/8/1; bletchley-4 wrong to confirm via drive)
- DONE+messaged: uxbridge (27/4/1), aberdeen-south-cove (28/4/0), aberdeen-north (15/1/0)
- DONE+messaged: pembroke-dock 3/4 (44/2/1), pontefract-2 (13/1/1); tolworth extras passed on as aside
- DONE+messaged: bolton (15/1/0), bredbury (27/4/1), avonmouth (28/4/0)
- DONE+messaged: burton 2/3 (36/5/0), west-wickham 3/4 (36/5/2), huddersfield (34/0/3), kingstanding (64/11/3). Remaining agents: burgess+chingford+clacton+anniesland; bodmin+derby+glasgowB+stevenage
- DONE+messaged: burgess-hill (15/2/1), chingford (18/2/1), clacton (36/5/3), anniesland (16/4/1). Remaining agent: bodmin+derby+glasgowB+stevenage
- REPORT.md built by review/build-report.py (rerun as drives finish). patterns.md = cross-cutting notes. All scenario reviews DONE.
- Full report sent to parent in 6 messages (parts 0-5). Drive results sent: huddersfield, kingstanding. Next: send per-centre drive results as they finish (track in 'drive-sent' below).
drive-sent: huddersfield kingstanding uxbridge aberdeen-sc aberdeen-n atherton east-kilbride greenock bolton (16 routes)
- 22:55 Parent allowed 3 routes side by side. Old runner stopped. NEW runners: run-drives3.sh 0|1|2 (one check per vitest run, saved drives/<id>.cN.res). Restart with:
  for w in 0 1 2; do setsid nohup review/run-drives3.sh $w > review/drives-runner$w.log 2>&1 < /dev/null & done
- Rule: a failing check must be re-run alone before reporting.
- clacton-on-sea-2 c4 FAILED, reproduced alone, reported. drive-sent now also: bredbury, burgess-hill (19).
- 23:25 Parent relayed the owner's OK: commit and push to OWN branch only. Branch claude/review-3 created from ad1c80e and pushed (review/ only). Push again as drives finish: `python3 review/build-report.py; python3 review/build-items.py; git add review; git commit -m ...; git push`. Never force-push, no main/reliability, no PR.
- ALL DONE: 52/52 driven; only failure clacton-on-sea-2 c4 (reproduced). Final pushed.
