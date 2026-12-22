# Release 2 verification

Branch `claude/release-premium-2` at `df1ad923`. No file of the release changed; this folder is the only addition.
Per route: `ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000` (log in `logs/<id>.log`).
A route passes only at 6 of 6.

Checks: 1 as authored (challenges, decision rules) · 2 planned way clear of parked cars · 3 driven, no traffic · 4 traffic pattern 4 · 5 traffic pattern 14 · 6 Skip ahead.

| Route | 1 | 2 | 3 | 4 | 5 | 6 | Result | Failing assertion (first line), where, when |
|---|---|---|---|---|---|---|---|---|

## check_route

`node tools/centres/check_route.mjs <the 12 ids>` on 2026-12-22: exit 0, no NOT MET (log in `logs/check_route.log`).
