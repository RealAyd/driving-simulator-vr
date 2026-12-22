# Release 2 verification

Branch `claude/release-premium-2` at `df1ad923`. No file of the release changed; this folder is the only addition.
Per route: `ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000` (log in `logs/<id>.log`).
A route passes only at 6 of 6.

Commit: every drive and `check_route` ran on `df1ad92`. The release branch later moved to `7b7d474` (two commits: `src/decision/routes/westWickhamRoute4.ts`, the hidden route, and one list entry in `tests/unit/decision.test.ts`); `git diff df1ad92 7b7d474` touches neither the 12 routes nor the drive test, so the checkout stayed on `df1ad92` for all runs.

Checks: 1 as authored (challenges, decision rules) · 2 planned way clear of parked cars · 3 driven, no traffic · 4 traffic pattern 4 · 5 traffic pattern 14 · 6 Skip ahead.

| Route | 1 | 2 | 3 | 4 | 5 | 6 | Result | Failing assertion (first line), where, when |
|---|---|---|---|---|---|---|---|---|
| aberdeen-south-cove-1 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (04:48–04:53 UTC) |
| aberdeen-south-cove-2 | pass | pass | pass | **fail** | pass | pass | **fail 5/6** | Pattern 4: `AssertionError: wellington-roundabout-ahead/approach: south-ring-car at (-364.7, 598.0): expected 10.233842130229 to be less than 2` (drivenRight, the actor the pause waits for is 10.2 m from its point). Run 04:48–04:56 UTC with two other routes. Re-run of that check alone (`-t`, nothing else running, 05:14–05:16 UTC, `logs/aberdeen-south-cove-2.rerun-pattern4.log`): **fail**, the same assertion with the same figures, so not timing |
| birmingham-kingstanding-2 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (04:48–04:52 UTC) |
| bodmin-4 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (04:56–05:13 UTC) |
| huddersfield-2 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (04:56–05:01 UTC) |
| pembroke-dock-3 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (04:56–05:02 UTC) |
| pembroke-dock-4 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:17–05:32 UTC) |
| stevenage-2 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:17–05:22 UTC) |
| tolworth-london-3 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:17–05:30 UTC) |
| tolworth-london-4 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:32–05:47 UTC) |
| uxbridge-london-2 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:32–05:37 UTC) |
| west-wickham-london-3 | pass | pass | pass | pass | pass | pass | **pass 6/6** | (05:32–05:47 UTC) |

**Total: 11 of 12 routes pass at 6 of 6. 1 fails: aberdeen-south-cove-2 (5 of 6, traffic pattern 4, failed twice with the same figures).** west-wickham-london-4 (hidden) was not run.

## check_route

`node tools/centres/check_route.mjs <the 12 ids>` on 2026-12-22: exit 0, no NOT MET (log in `logs/check_route.log`).
