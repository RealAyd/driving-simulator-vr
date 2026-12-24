# Carlisle decision route

**Evidence weak (52% on traced roads).** One "Decisions only" practice route (the build-all order, 22 December 2026,
row 150) from the Carlisle test centre, Port Road Business Park, Port Road, Carlisle CA2 7AF (gov.uk's Find a driving
test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/carlisle-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 15 recorded traces (Infirmary Street 15,
Church Street 13, Port Road 13, Bridge Street 12, Caldcotes 12, Port Road Business Park 12, Castle Way 10, Wigton Road
10; the page lists only these eight). Every road is *likely*, none *confirmed*. Older route lists for this centre
leave from an old site and are not used (named in the evidence file). fskdriving.co.uk could not be read from this
machine (22 December 2026); YouTube was not searched.

## Wigton Road and Newtown Road (scene `carlisle-route-1`, 3.1 km)

Out of Port Road Business Park, left along Caldcotes, right at the roundabout into Wigton Road, right up Balfour Road,
by Latrigg Road and Raffles Avenue to Newtown Road, right along it and Port Road, and left into the business park.
Departure 54.89681, -2.95312; return 54.89464, -2.95167 (Port Road Business Park, about 270 m short of the centre: the
planner's last junction is the turn into the park, and it runs on 80 m).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Caldcotes on to Wigton Road (54.89403, -2.94918) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Wigton Road (54.89248, -2.95126) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Wigton Road (54.89078, -2.95447) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (54.89075, -2.95450) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Wigton Road into Balfour Road (54.88891, -2.95905) | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Raffles Avenue (54.89164, -2.96358) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Raffles Avenue on to Newtown Road (54.89472, -2.96296) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Pedestrian crossing (lights): Newtown Road (54.89416, -2.95465) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: lights (1), signal crossings (2, 8), the pull-up and move-off pair (3, 4), a right turn across traffic
(5), a pedestrian stepping out (6), emerging right (7). **Not here: a roundabout, a mini-roundabout and emerging left
as challenges.** The Caldcotes roundabout is driven at challenge 1, but its entries are held by lights, so it is a
lights challenge; no mini-roundabout is near.

Leaving the business park (emerging left) and the Cumberland Infirmary lights on Newtown Road are driven with no
challenge: with them, only one challenge was at a known junction.

### Checker

`node tools/centres/check_route.mjs carlisle-1`: 3.1 km; **52%** on likely roads; 2 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=carlisle-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/carlisle/carlisle-route-1.png`.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: one kept-clear ring over the Balfour turn, and a wider and longer one on Raffles Avenue (a background car met the learner's face to face and neither could pass).
