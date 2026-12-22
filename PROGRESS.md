# Engine fault: the car and background traffic between challenges

> **Every drive result below up to 4584e22f was with the wrong parked cars.** The app uses its "traffic" car set
> (`useVehicleSet('traffic')`, `src/app/main.ts`); the drives did not set it, so the parked cars stood elsewhere. Fixed in
> `tests/unit/decisionDrive.ts` (from 5329ad8e on claude/release-corrections-1). The causes and fixes stand (each has a
> unit test), but no route counts as passing until it is driven again. First: Paisley 1 and the nine regressions.

Branch `claude/engine-traffic-between-challenges`. Results so far (updated as checks finish).

## Causes (all in `src/actors/traffic.ts`, the traffic's side of the yielding)

1. Turning off the main road (brentwood-2 London Road, brentwood-4 Warley Gap): the car swings round in the middle
   of the road, across the lane the learner car comes down, and looked for the learner car only within 10 m (left
   turn) or on its own mapped stretch of road (right turn).
2. A junction without lines (chadderton-1, Lees Street crossroads): taken as the learner car's only from 10 m off,
   braked for from 7 m: traffic stopped in the middle of it.
3. On a bend (worksop-2 Lady Walk): the oncoming learner car is off the straight strip traffic checks before pulling
   out round a parked car.
4. Edging by the standing car (worksop-2 Kingfisher Walk): allowed with 0.03 to 0.1 m to spare.

## Change

- `Traffic` option `learnerWay` (the runner's `plannedWay()`: the car's planned way, 60 m ahead). Traffic holds back
  from a turn off its road, or a junction without lines, the car is due through within 4 s.
- Oncoming learner car measured across the road where it is (bends).
- Edging by the standing car keeps 0.3 m.
- Tucked in to the kerb for the oncoming car, a parked car ahead is still waited behind (worksop-2 Lady Walk, second
  case: traffic-14 crept up to it, then swung out).

## Baseline (commit 1a91586), reproduced

| route | check | result |
|---|---|---|
| brentwood-2 | pattern 14 | fail: 0.00 m, traffic-17 at 252.7 s |
| brentwood-4 | pattern 14 | fail: 0.00 m, traffic-27 at 307.3 s |
| worksop-2 | pattern 14 | fail: 0.00 m, traffic-10 at 363.6 s |
| worksop-2 | pattern 4 | fail: 0.17 m, traffic-13 at 456.6 s |
| chadderton-1 | pattern 14 | fail: 0.02 m, traffic-15 at 181.8 s |

## With the change

| route | check | result |
|---|---|---|
| brentwood-2 | pattern 14 | pass |
| brentwood-4 | pattern 14 | pass |
| worksop-2 | pattern 14 | pass |
| worksop-2 | pattern 4 | pass |
| chadderton-1 | pattern 14 | pass |

(Single checks. The four routes' full 6 of 6 and the regression round follow.)

## Round 1 (commit 460fb53), stopped part way: what it found

- The four reported routes: 6 of 6 each.
- brentwood-1, brentwood-3, chelmsford-1, chelmsford-4: 6 of 6.
- chelmsford-2 (4 fail, `primrose-emerge/line` rainsford-car 2.43 m from its point) and hendon-london-1 (4 fail,
  `gpw-oncoming` 1.97 m from the car): fail the same way on the base commit, with no traffic at all. Not from this change.
- hendon-london-2: 3 with-traffic checks fail (ring-car at the Grahame Park Way roundabout). Base: pattern 14 passes;
  pattern 4 and Skip ahead being compared.
- tolworth-london-1: pattern 4 and Skip ahead failed (both pass on base). Causes found and fixed (below).
- chelmsford-3: pattern 4 (traffic in a quiet circle) and Skip ahead (0.24 m edging past) failed. Base: Skip ahead
  passes. Being worked on.

## Second step (after round 1)

- The hold is narrower: not from inside a junction kept clear (a challenge's own), and not while the car will be well
  gone before the traffic gets there.
- Edging by the standing car keeps 0.45 m (0.3 came out at 0.24 with the car a little askew).
- Runner: a later challenge's road user at the same stop (moving off from where the car pulled up) waits short of its
  point until its own challenge is in hand (tolworth-london-1 Skip ahead: the cyclist was past its point when the
  pull-up's pause, waiting for traffic to clear, was over).
- Runner: with no time of arrival to pace it by (the car standing short of its point, held by traffic), a challenge's
  road user comes up no faster than it can stop short of its point (hendon-london-2 patterns 14 and Skip ahead: the
  ring-car slid 8.4 m past its point while the car waited to go on to the Grahame Park Way roundabout; the same
  failure is on the base commit in pattern 4).

Single checks on this code (probes): brentwood-2 p14, brentwood-4 p14, worksop-2 p14 and p4, chadderton-1 p14,
tolworth-london-1 p4 and Skip ahead, chelmsford-3 p4 and Skip ahead, hendon-london-2 p14 and Skip ahead: all pass.

Not fixed: hendon-london-2 pattern 4 (fails on the base commit too, there with the ring-car 8.4 m off). Now: the car,
turning left into Caversham Road at 671.6 s, sweeps its front corner within 0.03 m of traffic-19 waiting at that
road's give way line (the runner checks its planned line, which is clear; its body mid-turn is a little off it), and
traffic-27 touches the ring-car at 582 s.

## Third step (after round 2)

The cases reported for step 1 (a background car inside a challenge's quiet circle at the pause) come from the base
commit; traced there, three causes, all in `src/actors/traffic.ts`:

1. A car "leading the learner" is let into a junction kept clear. It was judged by the two headings alone, so a car on
   another road pointing the same way was let in (stafford-2, broad-eye-roundabout). Now: on the car's planned way,
   going along it (`plannedWay` gives 150 m of it).
2. A car that really leads went most of the way round the roundabout (the soonest exits are closed to traffic near a
   quiet circle), so it came back towards the car as it stopped at the line (chertsey-london-2, hull-1, durham-2). Now
   it takes the exit it comes to soonest.
3. A car backing up to make room backed into the circle (cardiff-llanishen-3). Now it stops short of it, as going
   forwards.

Step 3, the car held too long (`src/decision/runner.ts`): with several background cars in its way, only the first in the
list was counted as holding it, so with others going by by turns the one really stuck with it was never waved on
(durham-2 pattern 14, 90 s). Now each car it stands for is counted by itself.

Unit tests for these: `tests/unit/trafficDecision.test.ts` (each fails without its rule).

Also on this branch: a car coming to a junction stops short of where the learner car swings out of it
(birmingham-south-yardley-1); a car backing up stops short of a road user behind it, and none is put down on traffic
(stafford-2).

Paisley 1 (49a503f merged with this branch, locally, for a waiting learner): **6 passed of 6 on commit 450fcf8**. What it
took, beyond the above: every kind of wait for the car named (a car "kept off" it was never waved on) and waits one after
another counted together; a car edges by the standing car with 0.45 m to spare (another check held it to 0.7 m); a car
nose to nose with a scenario's road user turns off out of the learner's sight; a scenario's cyclist or car waits behind
the car held up on its path.

Listed cases of steps 1 to 4 on 450fcf8: running. durham-2 was 5 of 6 (pattern 4 stood 47.9 s at St John's Road: a car
turning right and the learner car each waited for the other). A car that has waited 5 s to turn right now goes when what
faces it stands still too (323d3b3): durham-2 pattern 4 passes. Paisley 1 and all of durham-2 to run again on it.
Also passing on 450fcf8: aberdeen-south-cove-2 pattern 4, chichester-2 pattern 4.

The nine checks that pass on base 1a915868 and failed on 6e944ac:

| check | result |
|---|---|
| stafford-2 p14, belvedere-london-3 p14, durham-3 Skip ahead, salisbury-1 p14, derby-alvaston-1 p4, bristol-avonmouth-2 p14 | pass on 450fcf8 |
| colchester-2 p4, salisbury-1 p4 | failed on 450fcf8, pass on e9ffa57 (a leader goes straight on through a mini-roundabout) |
| bristol-avonmouth-2 p4 | 0.10 m on 450fcf8; fixed in fc30a76 (a car waved on keeps 0.3 m), drive to run |

Since e9ffa57: traffic beside the car leads too (df16f42, for aberdeen-south-cove-2 p14), fc30a76, and traffic "kept off" a
scenario's road user a while turns off (890e8a6). Being driven on 890e8a6: Paisley 1, durham-2, bristol-avonmouth-2 p4,
aberdeen-south-cove-2 p4 and p14 here; the regression round by the test session.
On 450fcf8 also: chichester-2 p4 and p14, enfield-innova-3 p14 pass; chertsey-london-2 p4 and Skip ahead have clean
traffic (only the known pavement contact fails).

Since 890e8a6 (Paisley 1 6 of 6 on it), on 2248d6e: colchester-2 p4, salisbury-1 p14, stafford-2 p14 pass. rotherham-1 p14
(another session's route) finishes and passes with aee3c83. Fixes made since, drives still to confirm:

- clacton-on-sea-2 (0.23 m) and leeds-old-fire-station-1 p4 (a bus and the car touch), found by the test session on
  890e8a6: 34cd0f3.
- bristol-avonmouth-2 p4: 0.238 m on 2248d6e, the learner car backing towards the car beside it: a wider margin backing.
- aberdeen-south-cove-2 p14: the bus is fixed (2248d6e). wellington-roundabout-ahead (the fault of step 4): the runner asked
  the grey car for its full 9 m/s until 21 m from its point, as traffic held the car 1.3 m short of its line, and stopping
  takes 27 m. It now slows as soon as traffic holds the car (b50c730): logged stopping 0.4 m short of its point. The full
  drive is still to run.

clacton-on-sea-2 p14 and Skip ahead pass on the base commit, and the bus contact at Leeds is not on it: both came from this
branch.

Full drives on b2dbd6f (the learner car also checks where its body will really go): clacton-on-sea-2 p4, p14 and Skip
ahead, leeds-old-fire-station-1 p4, aberdeen-south-cove-2 p14, norris-green-liverpool-1 p4, salisbury-1 p4: all pass.
Running: bristol-avonmouth-2 p4, hendon-london-2 p4, enfield-innova-4 p4, Paisley 1 (all six).

On a236bcd8: tsc and build clean, 7696 unit and server tests pass (10 skipped: the drives that run only when asked for).
bristol-avonmouth-2 p4 passes (b2dbd6f), so all nine regressions pass, on several commits. Paisley 1: 6 of 6 on b2dbd6f.
kirkcaldy-1 (claude/build-rows-125-128 with these engine files): p4, p14 and Skip ahead pass.

On the live routes (these engine files on claude/release-corrections-1, 85905f93, by diff, no conflict; local only until its
push is approved): hendon-london-2 p4, birmingham-garretts-green-4 p14 and Skip ahead, gillingham-3 p4, brentwood-3 p4 pass.
Running: enfield-innova-4 p4, grantham-somerby-1 p4, grantham-somerby-4 p14.

Route data, not for this branch: knaresborough-2 (its planned line doubles back at the York Road junction, second pass);
swindon-2's pavement contact (on the base commit too).

Last round: the 142 live routes and paisley-1, on claude/release-corrections-1's final commit with these engine files:
patterns 4, 14, Skip ahead and one plain drive each, the routes that failed before first. Not started: it waits for that
commit.

## Checks with the right parked cars (claude/release-corrections-1 at 29ab4f70 plus these engine files)

The parked cars that stood in the way of authored road users are fixed centrally there (`src/decision/kerbClear`).

Passed, one check each: birmingham-garretts-green-4 p14, salisbury-1 p4 and p14, colchester-2 p4, durham-3 Skip ahead,
derby-alvaston-1 p4, brentwood-3 p4, gillingham-3 p4, clacton-on-sea-2 p14, norris-green-liverpool-1 p4,
aberdeen-south-cove-2 p14, leicester-wigston-1 p4, chichester-2 p14 (engine 482d0c42); stafford-2 p4, p14 and Skip ahead
(6be3038a); hendon-london-2 p4, grantham-somerby-1 p4, leeds-old-fire-station-1 p4 (7af3d61a).

Found and fixed on that setup, each with a rule test that fails without it:

- Someone on foot walked past their point while traffic held the car up (stafford-2 p14).
- Traffic crept on, a little at a time, into the way of a road user it had stopped for (hendon-london-2 p4).
- A road user held up late slid past its point: it brakes harder when it has to (grantham-somerby-1 p4).
- The learner's car ran on when its body was about to touch: it brakes firmly (leeds-old-fire-station-1 p4).
- Traffic was held at the end of its turn, in the way of a road user coming round behind it (tottenham-1 p4).
- Traffic drove on into a challenge once the wider circle of the car's next junction came round it (aberdeen-north-1 p4).
- A road user stood for good behind the back end of a bus (grantham-somerby-4 p14, the drive never finished).

The last three pass too (1a492b0b), and hendon-london-2 p4 again on that code.

birmingham-garretts-green-2 p4 never finished with the engine: the learner's car stood at its stop waiting for the cyclist, and
the cyclist was kept behind the car. Fixed (cb794489, with a rule test). It passes on claude/release-corrections-1 at 3c4548e8
(which moves the car in to the kerb), as does birmingham-garretts-green-4 p4. On 29ab4f70 it finishes but the cyclist passes
0.80 m from the car, with and without the engine.

The final corrections commit is still to come, so the last round has not started. paisley-1 is on hold and left out of it.

Not new:

- birmingham-garretts-green-3 p4: a car standing in the Cooks Lane lights at the moment. 29ab4f70 alone has the same fault at
  the same place, and also touches the learner's car (0.00 m) and the pavement.
- belvedere-london-2 p4: cuts a corner over the pavement with and without the engine (route data). A 45 s stand there on
  6be3038a did not come back on 1a492b0b (the car drives through); what held it then was not traced.

Round 2 (final code) follows.

## Results (full 6 drive checks a route)

Round 2, on the final code (commit 026e5cb). Unit and server tests 7668 passed; tsc and build clean.

The four routes reported:

| route | result |
|---|---|
| brentwood-2 | 6 passed of 6 |
| brentwood-4 | 6 passed of 6 |
| worksop-2 | 6 passed of 6 |
| chadderton-1 | 6 passed of 6 |

Regression round (other routes, 3 at a time):

| route | result |
|---|---|
| brentwood-1 | 6 passed of 6 |
| brentwood-3 | 6 passed of 6 |
| chelmsford-1 | 6 passed of 6 |
| chelmsford-2 | 4 ⎯⎯⎯⎯⎯⎯⎯ |
| chelmsford-3 | 6 passed of 6 |
| chelmsford-4 | 6 passed of 6 |
| hendon-london-1 | 4 ⎯⎯⎯⎯⎯⎯⎯ |
| hendon-london-2 | 1 ⎯⎯⎯⎯⎯⎯⎯ |
| tolworth-london-1 | 6 passed of 6 |
| durham-3 | 1 ⎯⎯⎯⎯⎯⎯⎯ |
| gillingham-3 | 1 ⎯⎯⎯⎯⎯⎯⎯ |
| belvedere-london-3 | 1 ⎯⎯⎯⎯⎯⎯⎯ |
| tilbury-1 | 6 passed of 6 |
| stafford-2 | 1 ⎯⎯⎯⎯⎯⎯⎯ |
| bodmin-1 | 3 ⎯⎯⎯⎯⎯⎯⎯ |
| colchester-2 | 2 ⎯⎯⎯⎯⎯⎯⎯ |
| glasgow-baillieston-1 | 6 passed of 6 |
| worksop-1 | 6 passed of 6 |
| chadderton-2 | 4 ⎯⎯⎯⎯⎯⎯⎯ |
| salisbury-1 | 2 ⎯⎯⎯⎯⎯⎯⎯ |
| sheffield-middlewood-road-1 | 4 ⎯⎯⎯⎯⎯⎯⎯ |
| morden-london-1 | 6 passed of 6 |
| bristol-avonmouth-2 | running |
| cardiff-llanishen-1 | running |
| aylesbury-1 | running |
| derby-alvaston-1 | queued |
| pembroke-dock-1 | queued |
| hull-1 | queued |
| preston-1 | queued |
| leeds-old-fire-station-1 | queued |
| enfield-innova-1 | queued |
| bredbury-manchester-1 | queued |
| grantham-somerby-2 | queued |
