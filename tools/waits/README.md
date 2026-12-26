# Who Waits for Whom

The learner held by an everyday vehicle whose own reason is the learner: every such pair of over 8 s in a drive, with the time, the place, both poses, both reasons, how far the other backs, and how it ends. It only measures.

```sh
cp tools/waits/trace.test.ts.txt tests/unit/zzTouch.test.ts                                # do not commit these two
cp tests/unit/decisionDrive.ts tests/unit/zzDrive.ts && patch tests/unit/zzDrive.ts tools/waits/zzDrive.patch
ROUTE=larne-1 SEEDS=4 OUT=<folder> npx vitest run tests/unit/zzTouch.test.ts               # one drive, 1 to 5 minutes; also 14, skip, none
node tools/centres/narrow_roads.mjs larne-1 --json=<file>                                  # the parked cars, if wanted
python3 tools/waits/waiting_pairs.py <folder> --narrow=<file>
```

A pair is counted while the learner stands (under .15 m/s), held by the vehicle, and that one's reason names the learner, itself or through those it waits for. A gap of up to 2 s does not end it.

## Stopped Part Way (26 December 2026, on `aafb9af15`)

8 of 42 drives done. Not enough to say which shape is largest: 12 of the 19 pairs are one drive.

| Drive | Pairs | Seconds | Longest | Ends |
| --- | ---: | ---: | --- | --- |
| bodmin-2, pattern 14 | 2 | 27 | 17 s at (482, 692), bus traffic-1 | both go 2 |
| bodmin-2, pattern 2 | 0 | 0 |  |  |
| bodmin-2, pattern 4 | 0 | 0 |  |  |
| cambridge-brookmount-court-1, pattern 14 | 0 | 0 |  |  |
| cambridge-brookmount-court-1, pattern 4 | 13 | 235 | 44 s at (-227, -167), bus traffic-0 | taken away 3, both go 4, learner goes 2, still 4 |
| larne-1, pattern 14 | 0 | 0 |  |  |
| larne-1, pattern 2 | 3 | 41 | 18 s at (496, 67), bus traffic-1 | taken away 1, learner backs 2 |
| larne-1, pattern 4 | 1 | 40 | 40 s at (-232, 93), bus traffic-1 | taken away 1 |

Seen so far, to be checked with the rest:

- Nose to nose (within 20 degrees of facing) is 16 of the 19, 302 s of 344. In Cambridge Brookmount Court 1 it is one oncoming queue, a vehicle at a time.
- A vehicle whose reason is "learner (creeping past)" may stand still. In `traffic.ts` that reason is written over the one before it and only caps the speed, so what holds it may be something else. Read, not tested.

Still to drive, patterns 4 and 14: fraserburgh-1 (4), fraserburgh-1 (14), birmingham-kings-heath-1 (4), birmingham-kings-heath-1 (14), bradford-heaton-1 (4), bradford-heaton-1 (14), cardiff-llanishen-4 (4), cardiff-llanishen-4 (14), birmingham-garretts-green-4 (4), birmingham-garretts-green-4 (14), nuneaton-1 (4), nuneaton-1 (14), worksop-1 (4), worksop-1 (14), telford-1 (4), telford-1 (14), guildford-1 (4), guildford-1 (14), goodmayes-london-1 (4), goodmayes-london-1 (14), cardigan-1 (4), cardigan-1 (14), glasgow-baillieston-2 (4), glasgow-baillieston-2 (14), newry-1 (4), newry-1 (14), bridgend-1 (4), bridgend-1 (14), durham-2 (4), durham-2 (14), wanstead-london-1 (4), wanstead-london-1 (14), grantham-somerby-3 (4), grantham-somerby-3 (14).
