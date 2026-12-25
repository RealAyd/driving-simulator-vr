# Crieff decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 241) from the Crieff test centre, Crieff Fire Station, Broich Road, Crieff, PH7 3SB
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/crieff-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Broich Road 10, East High Street 8, High Street 8, Highlandman Loan 8, Box Road 7, Burrell Street 6, Perth Road 5, King Street 4. An older published route list (intensivelessons.co.uk, undated) names 19 roads, used for their names only. In all 4 roads are *confirmed* (two sources) and 18 *likely* (one).

**Start and finish.** On Broich Road, 200 m from the test centre, heading out of the town; the drive ends back on it. Start 56.36772, -3.84430; end 56.36876, -3.84650.

## Box Road and High Street (scene `crieff-route-1`, 3.4 km)

Out along Broich Road, left up Box Road and on across the mini-roundabout, left along Broich Terrace and Commissioner Street, right into King Street, right along Addison Terrace, left up Church Street, left along High Street, James Square and West High Street, on by Lodge Street and Burrell Square, left down Burrell Street, and left into Broich Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Broich Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Broich Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Mini-roundabout, ahead: Box Road at Hebridean Gardens | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Left turn: Box Road into Broich Terrace | Someone crossing the side road | Mirrors, signal left; wait; look left, left mirror, go |
| 6 | Right turn: Commissioner Street into King Street | Someone crossing the side road | Mirrors, signal right; wait; look right, go |
| 7 | Emerging left: Church Street on to High Street | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Pedestrian crossing (lights): Burrell Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: the pull-up and move-off pair (1, 2), a pedestrian stepping out (3), a mini-roundabout (4), a left turn (5) and a right turn (6) with someone crossing the side road, emerging left (7), and a signal crossing (8). The map does not say who gives way at the crossroads of 5 and 6, so nothing asked there depends on it. **Not here:** traffic lights at a junction and a large roundabout (the town has neither) and a right turn across oncoming traffic (none on this loop).

**Known junctions** (5 of 8): Box Road mini-roundabout (4); Box Road at Broich Terrace (5); Commissioner Street at King Street (6); Church Street at High Street (7); Burrell Street crossing (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.36623, -3.83969; 2 56.36622, -3.83965; 3 56.36466, -3.83450; 4 56.36692, -3.83352; 5 56.36953, -3.83504; 6 56.37167, -3.84281; 7 56.37257, -3.83849; 8 56.37221, -3.84570.

### Checker

`node tools/centres/check_route.mjs crieff-1`: 3.4 km; **94%** on confirmed or likely roads (64% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 303 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Broich Road 826 m, Box Road 604 m, Burrell Street 523 m, Broich Terrace 350 m, Commissioner Street 215 m, Addison Terrace 198 m, Church Street 141 m, High Street 131 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
