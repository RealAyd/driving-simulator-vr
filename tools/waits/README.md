# Who Waits for Whom

The learner held by an everyday vehicle whose own reason is the learner: every such pair of over 8 s in a drive, with the time, the place, both poses, both reasons, how far the other backs, and how it ends. It only measures.

```sh
cp tools/waits/trace.test.ts.txt tests/unit/zzTouch.test.ts                                # do not commit these two
cp tests/unit/decisionDrive.ts tests/unit/zzDrive.ts && patch tests/unit/zzDrive.ts tools/waits/zzDrive.patch
ROUTE=larne-1 SEEDS=4 OUT=<folder> npx vitest run tests/unit/zzTouch.test.ts               # one drive, 1 to 5 minutes; also 14, skip, none
node tools/centres/narrow_roads.mjs larne-1 --json=<file>                                  # the parked cars, if wanted
python3 tools/waits/waiting_pairs.py <folder> --narrow=<file>                              # writes <folder>/pairs.json
cp tools/waits/shape.test.ts.txt tests/unit/zzShape.test.ts                                # road, junction and parked cars at each
PAIRS=<folder>/pairs.json npx vitest run tests/unit/zzShape.test.ts
python3 tools/waits/shapes.py <folder> --list                                              # the table, and every pair
```

A pair is counted while the learner stands (under .15 m/s), held by the vehicle, and that one's reason names the learner, itself or through those it waits for. A gap of up to 2 s does not end it.

## 27 December 2026: 42 Drives, 20 Sets

On `aafb9af15` and `5fb05fa7b`, whose traffic is the same: patterns 4 and 14, and Larne 1 and Bodmin 2 in pattern 2 too. 22 drives had no such pair.

| Shape | Pairs | Seconds | Longest | Drives | Sets | Long vehicles | Taken away | Learner had .25 m or more |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| face to face, parked car within 8 m | 12 | 233 | 44 | 7 | 6 | 7 | 3 | 1 |
| face to face at a junction (within 12 m) | 12 | 193 | 44 | 10 | 8 | 7 | 1 | 6 |
| face to face, open street | 12 | 182 | 40 | 4 | 4 | 6 | 2 | 10 |
| corner: turned across one another | 10 | 164 | 36 | 6 | 6 | 5 | 1 | 5 |
| through others | 2 | 39 | 22 | 2 | 2 | 0 | 1 | 1 |
| All | 48 | 812 | 44 | 20 | 16 | 25 | 8 | 23 |

- 13 of the pairs (235 s) are one drive, Cambridge Brookmount Court 1 in pattern 4: a queue met one by one.
- Long vehicles (11.6 m) are 25 of the 48, and 492 s of the 812.
- The learner goes past one standing only with .55 m between them, .9 m if it faces the learner (`TRAFFIC_MARGIN`, `ONCOMING_ROOM` and the quarter metre in `runner.ts`). Between those and .25 m each stands for the other. The last column is worked out from the way each took later, not driven.
- One "learner (creeping past)" at 0 m/s: the learner itself is in its way (a gap of 2.5 m or less, target 0); the reason is written over "learner".

- corner: turned across one another: nuneaton-1 p14, 229 s, 36 s, (-36, -81), Vernons Lane, traffic-0 (bus), room for the learner -0.01, for it 2.29, it goes by
- corner: turned across one another: nuneaton-1 p14, 520 s, 21 s, (564, -147), Earls Road, traffic-25 (car), room for the learner -0.01, for it -0.01, learner backs
- corner: turned across one another: larne-1 p2, 217 s, 18 s, (496, 67), Pound Street, traffic-1 (bus), room for the learner -0.01, for it None, taken away
- corner: turned across one another: worksop-1 p14, 566 s, 18 s, (1142, 738), Sandy Lane, traffic-1 (bus), room for the learner -0.01, for it -0.01, learner goes
- corner: turned across one another: newry-1 p14, 386 s, 15 s, (-751, 525), Talbot Street, traffic-19 (car), room for the learner 0.59, for it -0.01, learner backs
- corner: turned across one another: bridgend-1 p4, 219 s, 14 s, (-435, -126), Bradfield Road, traffic-6 (car), room for the learner 0.59, for it -0.01, learner goes
- corner: turned across one another: larne-1 p2, 541 s, 14 s, (-514, 270), Donaghy's Lane, traffic-11 (car), room for the learner 0.31, for it 0.05, learner backs
- corner: turned across one another: glasgow-baillieston-2 p4, 354 s, 10 s, (-74, -449), Westerhouse Road, traffic-1 (bus), room for the learner -0.01, for it 0.53, learner backs
- corner: turned across one another: newry-1 p14, 406 s, 10 s, (-751, 525), Talbot Street, traffic-19 (car), room for the learner 0.59, for it -0.01, learner backs
- corner: turned across one another: nuneaton-1 p14, 278 s, 8 s, (-27, -80), Beaumont Road, traffic-0 (bus), room for the learner 0.5, for it -0.01, learner goes
- face to face at a junction (within 12 m): fraserburgh-1 p4, 114 s, 44 s, (-99, -159), Broad Street, traffic-1 (bus), room for the learner 0.36, for it None, taken away
- face to face at a junction (within 12 m): wanstead-london-1 p14, 504 s, 30 s, (-441, 649), Hollybush Hill, traffic-7 (car), room for the learner -0.01, for it 0.13, learner backs
- face to face at a junction (within 12 m): durham-2 p4, 432 s, 19 s, (931, 1453), no name, traffic-24 (car), room for the learner 0.25, for it None, still
- face to face at a junction (within 12 m): cardigan-1 p14, 490 s, 18 s, (-54, 4), Pendre, traffic-0 (bus), room for the learner 0.13, for it -0.01, learner goes
- face to face at a junction (within 12 m): glasgow-baillieston-2 p4, 336 s, 14 s, (-76, -450), Westerhouse Road, traffic-1 (bus), room for the learner 0.04, for it -0.01, learner backs
- face to face at a junction (within 12 m): bradford-heaton-1 p4, 182 s, 13 s, (-353, -58), Scotchman Road, traffic-27 (car), room for the learner 0.51, for it 3.05, learner goes
- face to face at a junction (within 12 m): durham-2 p4, 417 s, 13 s, (931, 1453), no name, traffic-24 (car), room for the learner 0.25, for it None, still
- face to face at a junction (within 12 m): larne-1 p2, 334 s, 9 s, (162, -264), Lower Cairncastle Road, traffic-22 (car), room for the learner -0.01, for it 0.29, learner backs
- face to face at a junction (within 12 m): nuneaton-1 p14, 544 s, 9 s, (563, -146), Manor Court Road, traffic-0 (bus), room for the learner 0.22, for it None, learner backs
- face to face at a junction (within 12 m): wanstead-london-1 p4, 528 s, 8 s, (-440, 644), Hollybush Hill, traffic-0 (bus), room for the learner 1.0, for it -0.01, both go
- face to face at a junction (within 12 m): durham-2 p14, 1058 s, 8 s, (-736, 79), St. John's Road, traffic-0 (bus), room for the learner 0.28, for it 0.58, both go
- face to face at a junction (within 12 m): wanstead-london-1 p4, 506 s, 8 s, (-441, 652), Hollybush Hill, traffic-0 (bus), room for the learner -0.01, for it 5.3, both go
- face to face, open street: larne-1 p4, 455 s, 40 s, (-232, 93), Antiville Road, traffic-1 (bus), room for the learner -0.01, for it None, taken away
- face to face, open street: cambridge-brookmount-court-1 p4, 399 s, 30 s, (-200, -104), Cambridge Science Park, traffic-1 (bus), room for the learner 0.27, for it None, both go
- face to face, open street: cambridge-brookmount-court-1 p4, 349 s, 16 s, (-161, -83), Cambridge Science Park, traffic-1 (bus), room for the learner 0.4, for it None, both go
- face to face, open street: nuneaton-1 p4, 310 s, 16 s, (155, 95), Beaumont Road, traffic-14 (car), room for the learner 0.43, for it 0.58, learner backs
- face to face, open street: cambridge-brookmount-court-1 p4, 552 s, 14 s, (-225, -150), Cambridge Science Park, traffic-15 (car), room for the learner 0.26, for it None, still
- face to face, open street: cambridge-brookmount-court-1 p4, 506 s, 10 s, (-224, -148), Cambridge Science Park, traffic-21 (car), room for the learner 0.29, for it None, still
- face to face, open street: cambridge-brookmount-court-1 p4, 536 s, 10 s, (-224, -148), Cambridge Science Park, traffic-21 (car), room for the learner 0.29, for it None, taken away
- face to face, open street: guildford-1 p4, 55 s, 10 s, (91, -252), Moorfield Road, traffic-0 (bus), room for the learner 0.33, for it 0.08, learner goes
- face to face, open street: cambridge-brookmount-court-1 p4, 370 s, 10 s, (-171, -87), Cambridge Science Park, traffic-1 (bus), room for the learner 0.9, for it None, both go
- face to face, open street: cambridge-brookmount-court-1 p4, 432 s, 10 s, (-207, -111), Cambridge Science Park, traffic-1 (bus), room for the learner -0.01, for it None, both go
- face to face, open street: cambridge-brookmount-court-1 p4, 520 s, 8 s, (-224, -148), Cambridge Science Park, traffic-21 (car), room for the learner 0.29, for it None, still
- face to face, open street: cambridge-brookmount-court-1 p4, 573 s, 8 s, (-225, -150), Cambridge Science Park, traffic-15 (car), room for the learner 0.26, for it None, still
- face to face, parked car within 8 m: cambridge-brookmount-court-1 p4, 620 s, 44 s, (-227, -167), Cambridge Science Park, traffic-0 (bus), room for the learner -0.01, for it None, taken away
- face to face, parked car within 8 m: cambridge-brookmount-court-1 p4, 461 s, 42 s, (-222, -142), Cambridge Science Park, traffic-1 (bus), room for the learner -0.01, for it None, taken away
- face to face, parked car within 8 m: cambridge-brookmount-court-1 p4, 596 s, 21 s, (-227, -164), Cambridge Science Park, traffic-0 (bus), room for the learner -0.01, for it None, learner goes
- face to face, parked car within 8 m: newry-1 p14, 261 s, 18 s, (-157, -36), Crieve Road, traffic-0 (bus), room for the learner -0.01, for it -0.01, learner goes
- face to face, parked car within 8 m: telford-1 p4, 192 s, 18 s, (314, -158), Hortonwood 30, traffic-0 (bus), room for the learner 0.19, for it -0.01, learner backs
- face to face, parked car within 8 m: bodmin-2 p14, 193 s, 17 s, (482, 692), Carminow Road, traffic-1 (bus), room for the learner -0.01, for it 3.43, both go
- face to face, parked car within 8 m: birmingham-kings-heath-1 p14, 105 s, 17 s, (309, 20), Henlow Road, traffic-1 (bus), room for the learner -0.01, for it -0.01, learner backs
- face to face, parked car within 8 m: nuneaton-1 p4, 342 s, 14 s, (188, 110), Countess Road, traffic-6 (car), room for the learner -0.01, for it 6.3, learner goes
- face to face, parked car within 8 m: cambridge-brookmount-court-1 p4, 667 s, 12 s, (-228, -175), Cambridge Science Park, traffic-25 (car), room for the learner 0.34, for it -0.01, learner goes
- face to face, parked car within 8 m: telford-1 p4, 242 s, 12 s, (394, -187), Hortonwood 30, traffic-7 (car), room for the learner -0.01, for it -0.01, learner goes
- face to face, parked car within 8 m: bodmin-2 p14, 144 s, 10 s, (396, 736), Carminow Road, traffic-23 (car), room for the learner -0.01, for it None, both go
- face to face, parked car within 8 m: nuneaton-1 p14, 399 s, 8 s, (156, 95), Beaumont Road, traffic-24 (car), room for the learner -0.01, for it None, taken away
- through others: birmingham-kings-heath-1 p14, 124 s, 22 s, (310, 24), Henlow Road, traffic-2 (cycle), room for the learner 0.68, for it None, taken away
- through others: bradford-heaton-1 p4, 64 s, 17 s, (-341, -58), Scotchman Road, traffic-18 (car), room for the learner -0.01, for it None, still
