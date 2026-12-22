# Engine fault: the car and background traffic between challenges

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

## Results (full 6 drive checks a route)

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
| chelmsford-2 | running |
| chelmsford-3 | running |
| chelmsford-4 | running |
| hendon-london-1 | queued |
| hendon-london-2 | queued |
| tolworth-london-1 | queued |
| durham-3 | queued |
| gillingham-3 | queued |
| belvedere-london-3 | queued |
| tilbury-1 | queued |
| stafford-2 | queued |
| bodmin-1 | queued |
| colchester-2 | queued |
| glasgow-baillieston-1 | queued |
| worksop-1 | queued |
| chadderton-2 | queued |
| salisbury-1 | queued |
| sheffield-middlewood-road-1 | queued |
| morden-london-1 | queued |
| bristol-avonmouth-2 | queued |
| cardiff-llanishen-1 | queued |
| aylesbury-1 | queued |
| derby-alvaston-1 | queued |
| pembroke-dock-1 | queued |
| hull-1 | queued |
| preston-1 | queued |
| leeds-old-fire-station-1 | queued |
| enfield-innova-1 | queued |
| bredbury-manchester-1 | queued |
| grantham-somerby-2 | queued |
