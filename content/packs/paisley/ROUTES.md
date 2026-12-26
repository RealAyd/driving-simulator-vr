# Paisley decision route

One "Decisions only" practice route (built 21 to 25 December 2026) from the Paisley test centre, West Avenue,
St James Business Centre (Linwood Industrial Estate), Paisley PA1 2FB (DVSA's postcode and position; the centre pages
read give the older address in the same business park, St James Business Centre, Linwood Road, PA3 3AT; gov.uk's centre
finder could not be opened from this machine: *to recheck there*). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/paisley-evidence.json`, December 2026. Practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Not released: waits for the owner.** Listed in this version's `src/decision/routes/index.ts` with its button; it passes all six
drives (below). Route 2 is not built.

**The site.** The test centre's way in (no name on the map: named "Driving Test Centre" in our copy, `osm-patches.json`)
leaves West Avenue on its west side, about 100 m from West Avenue's roundabout on Linwood Road (the A761). The route
starts and finishes on it.

**Evidence: thin.** Two centre pages (drivingtesttips.biz, intensivelessons.co.uk) give the older address on Linwood
Road; a route list (drivingtesttips.biz, copied word for word by intensivelessons.co.uk, counted once) is from an older
centre in the town, so it counts only for roads further out: it drives Linwood Road through three roundabouts.
Confirmed: Linwood Road. Likely: its roundabouts at West Avenue and at Burnbrae Drive. Route sellers were not used.

**Shortfall (built anyway, noted here).** Only 9% of the route is on roads the
sources name (Linwood Road); the bar is 50%. 2 of 8 challenges are at known junctions (both at the Burnbrae Drive
roundabout).

## Linwood Road and Griffin Avenue (scene `paisley-route-1`, 2.8 km)

Left out of the test centre on to West Avenue, round its roundabout on to Linwood Road east, right (the third exit) at
the Burnbrae Drive roundabout, Burnbrae Drive and round Hillhead Drive (pulling up and moving off), back up Burnbrae
Drive and ahead (the second exit) at the same roundabout on to Saturn Avenue, left (the first exit) at the Griffin
Avenue roundabout, Griffin Avenue north-west, left (the first exit) at the Pegasus Avenue roundabout, Pegasus Avenue
south, round West Avenue's roundabout, and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left on to West Avenue | An orange car from the right, in the lane the car turns into | Mirrors, signal left; look right, give way; look right, left, right, go |
| 2 | Roundabout, turn right (third exit): Linwood Road to Burnbrae Drive | A red car coming round from Burnbrae Drive | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Hillhead Drive | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, ahead (second exit): Burnbrae Drive to Saturn Avenue | A black car coming round from Linwood Road east | Interior mirror, no signal; look right, give way; look right again, go |
| 6 | Roundabout, turn left (first exit): Saturn Avenue to Griffin Avenue | A green car coming round from Griffin Avenue south-east | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Roundabout, turn left (first exit): Griffin Avenue to Pegasus Avenue | A white car coming round from Pegasus Avenue north | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Right turn across oncoming traffic: West Avenue into the test centre | A grey car coming the other way | Mirrors, signal right; wait; check the way in, go |

**The mix** (rule 4): four roundabouts (2, 5, 6, 7), emerging left (1), a right turn (8) and the pull-up and move-off
pair (3, 4). **Not here:** traffic lights, a mini-roundabout, emerging right and a pedestrian crossing: the business
park's lights are at the A737 interchange (the Linclive Roundabout, signal-controlled), and its two mini-roundabouts are
on service roads the planner does not take.

The car's way is kept to the left of the splitter island where West Avenue meets its roundabout, and wide of the kerb at
the corner from Burnbrae Drive to Hillhead Drive (`shifts`).

### Checker

`node tools/centres/check_route.mjs paisley-1` (run while listed): 2.8 km; **9%** on confirmed or likely roads (Linwood
Road 251 m; NOT MET, above); **2 of 8 at known junctions** (2, 5); spacing met (closest 301 m, the pull-up and move-off
pair aside); the mix lacks lights, a mini-roundabout, emerging right and a crossing (above).

### Drive test: 6 of 6, 25 December 2026

`ROUTES=paisley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=paisley-1 ... decisionDrive.alone.test.ts`: all pass, on
`dfa44634` and on `d21ce8a1`. What was mended, all in the route's own data:

- Off the roundabout into West Avenue the car cut the corner, its middle on the kerb's edge. It swings wide first now (`shifts`): between
  the kerb and the splitter island's bollard, 3.9 m apart.
- On four corners (Burnbrae Drive, and three on Hillhead Drive) it could stand nose to nose with another car for minutes: they are kept clear
  of traffic as it comes.
- The green car at the Griffin Avenue roundabout started behind a queue and was up to 85 s late: it starts nearer, where traffic is kept clear.
- The car pulled up opposite the mouth of Rootes Place (Highway Code, rule 243): now 25 m past it.
- At five of the junctions the road user asked about was out of the picture: each has its own camera now, looked at on a computer
  (1180 x 664) and a phone (844 x 390).
