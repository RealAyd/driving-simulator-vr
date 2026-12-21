# East Kilbride decision route

One "Decisions only" practice route (a Premium request, 21 December 2026) from the East Kilbride test centre, Legion
Scotland, 7 Bosfield Place, East Mains, East Kilbride G74 4DY (both listings read; DVSA's postcode in our list is G74 3EU,
about 1 km south-east; gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/east-kilbride-evidence.json`, December 2026.
Practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Not offered yet.** Route 1 is built but not listed in `src/decision/routes/index.ts` and has no button: its drive test
passes 3 of 6 (below). Route 2 is not built.

**The site.** OpenStreetMap has the building as "East Kilbride British Legion", 7 Bosfield Place. The car park round it
(no name on the map: named "Driving Test Centre" in our copy, `osm-patches.json`) leaves on to Bosfield Place, a short
cul-de-sac off Old Coach Road. The route starts and finishes in it.

**Evidence: thin.** Two usable free sources, both centre pages, none first-hand and no route list: both give the address
on Bosfield Place (drivingtesttips.biz, intensivelessons.co.uk); drivingtesttips.biz says most tests use the A725 dual
carriageway and its large multi-lane roundabouts. Confirmed: Bosfield Place. Likely: the A725 (750 m east, outside this
route) and Bosfield Place at Old Coach Road. Route sellers were not used.

**Shortfall (the owner's rule for Premium requests: built anyway, noted here).** Only 7% of the route is on roads the
sources name (Bosfield Place); the bar is 50%. The rest is chosen from the map: East Kilbride's roundabouts on East Mains
Road (the B783), Old Coach Road, West Mains Road and Main Street. 2 of 8 challenges are at known junctions.

## Old Coach Road and East Mains Road (scene `east-kilbride-route-1`, 2.9 km)

Out of the car park, left from Bosfield Place on to Old Coach Road, left (the first exit) at the Mavor Roundabout, west
along East Mains Road, left (the first exit) at the Markethill Roundabout, East Mains Road south (pulling up and moving
off), left (the first exit) at its roundabout with West Mains Road, West Mains Road and Kittoch Street, left on to Main
Street, north to Old Coach Road, and left into Bosfield Place and the car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Bosfield Place on to Old Coach Road | An orange car from the right, in the lane the car turns into | Mirrors, signal left; look right, give way; look right, left, right, go |
| 2 | Roundabout, turn left (first exit): the Mavor Roundabout, Old Coach Road to East Mains Road | A blue car coming round from East Mains Road east | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Roundabout, turn left (first exit): the Markethill Roundabout, East Mains Road south | A black car coming round from Markethill Road | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on East Mains Road, south of the Markethill Roundabout | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, turn left (first exit): East Mains Road on to West Mains Road | A red car coming round from West Mains Road west | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Emerging left: Kittoch Street on to Main Street | A grey car coming up Main Street from the right | Mirrors, signal left; look right, give way; look right, left, right, go |
| 8 | Turning left into Bosfield Place from Old Coach Road | Someone walking across its mouth | Mirrors, signal left; wait; check and the left mirror, go |

**The mix** (rule 4): three roundabouts (2, 3, 6), emerging left (1, 7), the pull-up and move-off pair (4, 5) and a left
turn past a pedestrian (8). **Not here:** traffic lights, a mini-roundabout, emerging right, a right turn and a
pedestrian crossing: none on this loop that the engine drives as depicted (the area's lights are on the A725 and in the
town centre); a second route would add them.

The small roundabout of East Mains Road and West Mains Road leaves the car little room between its entry splitter island
and the signs at the kerb, as does Old Coach Road's entry to the Mavor Roundabout: the car's way is kept to the left of
both islands (`shifts`).

### Checker

`node tools/centres/check_route.mjs east-kilbride-1` (run while listed): 2.9 km; **7%** on confirmed or likely roads
(Bosfield Place 197 m; NOT MET, above); **2 of 8 at known junctions** (1, 8); spacing met (closest 303 m, the pull-up
and move-off pair aside); the mix lacks lights, a mini-roundabout, emerging right, a right turn and a crossing (above).

### Drive test: 3 of 6 (not offered)

`ROUTES=east-kilbride-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`, 21 December 2026:

- Authoring rules and the planned way clear of parked cars: pass.
- Driven with the right answers: pass.
- With background traffic, patterns 4 and 14, and with Skip ahead: **fail**. At the Mavor Roundabout (challenge 2) the
  blue car is 6 to 8 m past its mark when the scene stops on the approach: with traffic, the car comes later and the blue
  car, already on the small roundabout, has gone on round. Earlier runs also hit the splitter bollards at the Mavor and
  West Mains Road entries (now fixed with `shifts`) and stood behind traffic at the corner into Kittoch Street (now a
  quiet area of challenge 7).

To offer it: time the blue car from further back on East Mains Road east (or set it going later), rerun the six drives,
then list it in `src/decision/routes/index.ts` with a button in `sim/index.html` and its entry in
`src/decision/routeEvidence.json`.
