# Checks still needed: the 16 new routes on claude/build-seven-challenges

22 December 2026. All drives here use the app's own parked cars, the settled start and `kerbClear.json`
(`claude/release-corrections-1`, ff2a24fc). `tests/unit/decisionDrive.ts` is that commit's, less its `canStand` line:
this branch's runner does not have it yet. Put the line back when the branches are joined.

| Route | Six drive checks | Still needed |
|---|---|---|
| irvine-1, maidstone-1, gloucester-1, borehamwood-london-1, chorley-1, hamilton-1, eastbourne-1, dundee-1, hornchurch-london-1, scunthorpe-1 | 6 of 6 | none here |
| nelson-1, camborne-1, yeading-london-1, newton-abbot-1, blackpool-1 | 6 of 6 | the alone check again (it passed before their last changes to quiet areas or line) |
| lincoln-1 | **5 of 6** | a fix, then all six and the alone check: in one traffic run a background car is in the quiet area at (-522, 92) when the Kingsley Road pedestrian challenge pauses. Giving the direction 35 m earlier did not cure it |

**All 16, once the branches are joined:** the six checks and the alone check again, as the release branch's runner is newer
than the one these were driven with.

**Loughton (`loughton-london-1`), unlisted:** not driven with the app's cars; it was 5 of 6 with the earlier set
(Chigwell Lane lights, traffic pattern 4).

`ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts` is the six;
`ALONE=<id> npx vitest run tests/unit/decisionDrive.alone.test.ts` is the alone check.
