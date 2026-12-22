# New routes: drives still needed before release

Every drive on this branch so far used parked cars laid out a little differently from the app. The correction is ff2a24fc on `claude/release-corrections-1` (`src/world/settleSpawn.ts`, used by `src/app/main.ts` and `tests/unit/decisionDrive.ts`). It is not on this branch. So no result below is final.

## For every listed route

1. Bring in ff2a24fc and what it needs.
2. `KERB=<id> npx vitest run tests/unit/kerbClear.test.ts`, to see which parked cars each route now needs taken away (`src/decision/kerbClear.json`).
3. The plain drive: `ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 -t "eight|twelve|plans a way|to a pass"`.
4. The alone check: `ALONE=<id> npx vitest run tests/unit/decisionDrive.alone.test.ts`.

## Known failures

- nuneaton-1, pattern 14: a car turning at (-463, 323) stops in the learner's way at 99.7 s. Not fixed.
- southport-liverpool-1, pattern 4: a car stands in the learner's way at the turn by (707, 470), 152 s. Not fixed. Pattern 14 passes.
- darlington-1, pattern 14: failed by the parked car on Harris Street. A quiet area was added since; it passed in a trial drive, but the test itself has not been run again.

## Not run

- **Plain and alone since their last change:** darlington-1 (quiet area), rochdale-manchester-1 and sheffield-handsworth-1 (lights point). The older runs passed.
- **Pattern 4:** rochdale-manchester-1, sheffield-handsworth-1.
- **Pattern 14:** bradford-thornbury-1, rochdale-manchester-1, sheffield-handsworth-1, st-albans-1, stoke-on-trent-cobridge-1, stoke-on-trent-newcastle-under-lyme-1, taunton-1, wanstead-london-1, wednesbury-1.
- **Skip ahead:** all 28 routes in this round of traffic checks (none run on the app's own parked cars).

## Keeping a tight spot clear

Traffic failures here were nearly all background traffic met where there is no room to pass. The fix used is a `quiet` circle on that spot, in the challenge already in hand there, or `quietUntil` on the one before it. No line, kerb or wording is moved for it.
