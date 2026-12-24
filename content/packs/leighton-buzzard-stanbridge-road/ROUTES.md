# Leighton Buzzard (Stanbridge Road) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 71) from the Leighton Buzzard
(Stanbridge Road) test centre, Leighton Road, Stanbridge, Leighton Buzzard LU7 4QG (gov.uk's centre finder, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/leighton-buzzard-stanbridge-road-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence, thin.** One source names roads: routepov.com's 5 recorded traces (Leighton Road 5, Billington Road and
Stanbridge Road 4, Station Road 3, Hockliffe Road and Totternhoe Road 2, Briggington Way and Eaton Bray Road 1). So
every road is *likely*, none *confirmed*, and five traces is few: to rebuild when more are published.

## Leighton Road and Stanbridge Road (scene `leighton-buzzard-stanbridge-road-route-1`, 2.9 km)

Along Commerce Way, right on to Leighton Road, over the roundabout and through the mini-roundabout along Stanbridge
Road, over the second roundabout to the Lywood Road mini-roundabout, left down Lywood Road, left into Weston Avenue and
round it back up to Lywood Road, right to the mini-roundabout, right along Stanbridge Road the way it came, and along
Leighton Road to Commerce Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Commerce Way on to Leighton Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Leighton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pedestrian stepping out: Stanbridge Road, west-bound | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Lywood Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Weston Avenue on to Lywood Road | A grey car from the right, off the mini-roundabout | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: Stanbridge Road, east-bound | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pull up on Leighton Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging right (1, 5), pedestrians stepping out (2, 3, 4, 6), the pull-up and move-off pair (7, 8). **Not
here: lights, a roundabout or mini-roundabout challenge, emerging left, a right turn across traffic and a pedestrian
crossing.** The two Stanbridge Road roundabouts, its two mini-roundabouts and its signalled crossing are driven with no
challenge at them: those scenarios are not in this batch's tools. The checker prints challenges 3 and 6 as
"roundabout" because they are within reach of a ring: they are pedestrian challenges. A second route (Billington Road,
Hockliffe Road) should carry the roundabouts and the lights.

**Out and back.** The traced roads here make no loop the planner can close above the evidence bar (Fraserfields Way
and Hockliffe Road: about 46%), so the route goes out and back along Leighton Road and Stanbridge Road, turning round
by Lywood Road and Weston Avenue. No U-turn.

### Checker

`node tools/centres/check_route.mjs leighton-buzzard-stanbridge-road-1`: 2.9 km; **67%** on likely roads (Stanbridge
Road 1059 m, Leighton Road 850 m); 2 of 8 at known junctions (2 and 7, within 60 m of the Leighton Road and Stanbridge
Road roundabout); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=leighton-buzzard-stanbridge-road-1 npx vitest run tests/unit/decisionDrive.centre.test.ts
--testTimeout=2400000`: **6 of 6** (the fifth run). **Listed.**

Fixed on the way (in the route, `shifts`: the car's line moved sideways for a few metres; no engine change):

- The start was on the pavement at the dead end of Commerce Way: put on the planned way's first point.
- On the sharp left bend of Weston Avenue the planned line ran over the pavement: moved 0.75 m towards the crown.
- At the Leighton Road and Stanbridge Road roundabout and the roundabout west of it the planned line passed within a
  car's half width of three splitter-island bollards, and over the pavement leaving for Leighton Road: moved 0.35 to
  1 m clear at each. **For the engine: the roundabout lane path here is too close to the splitter islands.**
- The triangle was tried the other way round (a right turn from Weston Avenue into Lywood Road as a challenge): the
  oncoming car, out round the cars parked there, came within 1.2 m of the learner waiting to turn. Dropped.
- The pull-up was first on Stanbridge Road 60 m before the western roundabout: background traffic off the roundabout
  sat in its quiet circle. Moved to Leighton Road.
- Background traffic touched the scripted car coming round the Lywood Road mini-roundabout: the mini and its
  approaches added to challenge 5's quiet circles.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the pull-up and move-off moved 6 m on, clear of the bus stop.
