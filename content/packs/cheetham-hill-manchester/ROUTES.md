# Cheetham Hill (Manchester) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 29) from the Cheetham Hill (Manchester) test centre,
Alderglen Road, Cheetham, Manchester M8 0AL (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/cheetham-hill-manchester-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (routepov.com). Roads used most: Elizabeth Street 15 of 15, Cheetham Hill Road 11, Queens Road 10, Waterloo Road 8, Hulme Hall Lane 6, Fairfield Street, Oldham Road and Whitworth Street 5. So every road is *likely*, none *confirmed*.

## Elizabeth Street and Cheetham Hill Road (scene `cheetham-hill-manchester-route-1`, 2.7 km) — unlisted

South-east down Elizabeth Street, east along Queens Road, left at the lights up Cheetham Hill Road, left into Beckenham Road, left down Waterloo Road, left into Alderglen Road and back by Thorngate Road to Elizabeth Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Zebra crossing: Elizabeth Street | A pedestrian crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Traffic lights, left: Queens Road, left at the lights on to Cheetham Hill Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Signal crossing: Cheetham Hill Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 4 | Pull up on Cheetham Hill Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging left: Beckenham Road | A car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Waterloo Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Alderglen Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

### Checker

`node tools/centres/check_route.mjs cheetham-hill-manchester-1`: 2.7 km; **80%** on likely roads (Cheetham Hill Road 922 m, Waterloo Road 596 m, Elizabeth Street 344 m, Queens Road 285 m, Alderglen Road 239 m, Beckenham Road 159 m, Thorngate Road 87 m, Bellott Street 9 m); 2 of 8 at known junctions;
spacing met. All rules met.

### Drive

`ROUTES=cheetham-hill-manchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **5 of 6**. **Unlisted** (no button).

- With Skip ahead pressed, a background car is inside the Cheetham Hill Road signal crossing's quiet circle (about 275, -271) when its pause comes: a queue at the crossing. The right-answers drive and both traffic patterns pass.
- Tried (21 December 2026): the crossing's quiet circle moved 4 m south on to the crossing and cut to 16 m, so the car standing on the near side (about 275, -271, 17 m from the old centre) is outside it. That cleared the Skip ahead pause there, but traffic pattern 14 then never finished (the car stood 2,194 s at the pull-up, held by a road user) and with Skip ahead the white car on Waterloo Road was 3.2 m from its mark: 4 of 6, so it was put back. The circle's size changes where background traffic is let through and so the whole run after it; a fix needs the runner to tell a car queued on the near side from one in the crossing (engine).

Fixed on the way: the white car's path down Waterloo Road started further back (planned paths from further north turned into Beckenham Road), and a quiet circle at the Cheetham Hill Road and Beckenham Road corner until the car is through (a car giving way there met it in traffic pattern 4).
