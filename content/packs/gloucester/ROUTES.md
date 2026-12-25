# Gloucester decision route

**Evidence weak (54% on traced roads, 31 traces).** One "Decisions only" practice route (the build-all order, 22 December 2026, row 91) from the Gloucester test centre, Falcon Close, Green Farm Business Park, Quedgeley GL2 4LY (gov.uk's Find a driving test centre, read 22 December 2026: not moved). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/gloucester-evidence.json`. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 31 recorded traces (Bristol Road, Falcon Close and Merlin Drive 31 of 31, Cole Avenue 27). Every road is *likely*, none *confirmed*. Cole Avenue and the traced roads beyond it cannot be reached: the planner cannot drive the Bristol Road, Cole Avenue and Secunda Way junction.

**Eight, not seven.** The earlier scouting found room for seven. Starting on the centre's own road off Falcon Close, the lights on to Bristol Road are far enough on for eight to fit 300 m apart, so this route does not use the seven-challenge allowance.

## Bristol Road and Olympus Park (scene `gloucester-route-1`, 2.5 km)

Out of the centre's road, along Falcon Close, the third exit at the Merlin Drive roundabout, right at the lights on to Bristol Road, south to the Tesco roundabout, the first exit into Olympus Park, back north along it, straight over Bristol Road at the lights into Merlin Drive, and left at the roundabout into Falcon Close. Departure 51.83364, -2.27667; return 51.83371, -2.27663.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, right: Falcon Close at the Merlin Drive roundabout (51.83417, -2.27751) | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Traffic lights, right: Merlin Drive on to Bristol Road (51.83394, -2.27587) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Pull up on Bristol Road (51.83167, -2.27615) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.83165, -2.27615) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian crossing (lights): Bristol Road (51.82841, -2.27666) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Mini-roundabout, ahead: Olympus Park at the mini-roundabout (51.82838, -2.27513) | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Pedestrian stepping out: Olympus Park (51.83102, -2.27422) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, ahead: Olympus Park at Bristol Road (51.83367, -2.27512) | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

**The mix**: a roundabout (1), lights right and lights ahead (2, 8), the pull-up and move-off pair (3, 4), a signal crossing (5), a mini-roundabout (6), someone stepping out (7). **Not here: emerging left or right and an unsignalled right turn across traffic**: the loop has none.

Exits are counted on the real roads: at the Merlin Drive roundabout from Falcon Close (from the south), Merlin Drive west is the first, Sabre Close the second and Merlin Drive east the third. The Tesco roundabout is driven with no challenge, under 300 m after the crossing.

### Checker

`node tools/centres/check_route.mjs gloucester-1`: 2.5 km; **54%** on likely roads; at known junctions: 2 (2 and 8, both at the Merlin Drive and Bristol Road lights, from two arms); the review checks pass. One rule not met: 1 and 2 are 142 m apart, not 300. The direction for the Merlin Drive roundabout is said on Falcon Close, after its small roundabout and the right turn at its end, so that it cannot be taken for either.

### Drive

`ROUTES=gloucester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (run in four parts side by side with `-t`, each check once). **Listed.** No new examiner sentences.

Route map: `content/sources/pass2/gloucester/gloucester-route-1.png`.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
