# Peterborough decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 25) from the Peterborough test centre,
Second Drove, Fengate, Peterborough PE1 5XA (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/peterborough-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces, all starting on Second Drove (Fengate 15,
Boongate and Newark Road 14, Bishop's Road, Boongate Roundabout, Lincoln Road and Padholme Road East 13, Bourges
Boulevard 12). So every road is *likely*, none *confirmed*.

## Fengate, Bishop's Road and Boongate (scene `peterborough-route-1`, 3.9 km) — unlisted

West along Fengate and Bishop's Road, right at the Vineyard Road mini-roundabout, up St. John's Street to the
Crawthorne Road roundabout, east along Boongate through the Boongate Roundabout to the Newark Road roundabout, down
Fengate and right at its lights back along Fengate.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Fengate, by the Bishop's Road mini-roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Signal crossing: Bishop's Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 3 | Mini-roundabout, right: Bishop's Road into Vineyard Road | A black car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on St. John's Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Boongate | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Boongate, by the Newark Road roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, right: Fengate | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: pedestrians stepping out (1, 6, 7), a signal crossing (2), a mini-roundabout (3), the pull-up and move-off
pair (4, 5), lights (8). **Not here: a roundabout challenge, emerging left or right and a right turn across traffic.**

### Checker

`node tools/centres/check_route.mjs peterborough-1`: 3.9 km; **73%** on likely roads; 3 of 8 at known junctions (1, 7,
8); spacing met. All rules met.

### Drive

`ROUTES=peterborough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **3 of 6** (the plan check, the Skip
ahead drive and one more pass). **Unlisted** (no button).

- Roundabout lane path: at the Boongate Roundabout (under Frank Perkins Parkway) the car's planned way round hits the
  splitter island's nose (about 442.8, -507.0), in the right-answers drive and both traffic patterns.
- In traffic pattern 4 a background car creeps past 0.25 m from the car waiting at the Crawthorne Road roundabout (the
  limit is over 0.25 m); a quiet circle there may be needed once the roundabout is fixed.

Notes: Star Road does not join Boongate in OpenStreetMap (it crosses it with no shared point), so the loop goes round
by St. John's Street; driven the other way the planner stops just past the Fengate and Bishop's Road mini-roundabout.
