# How the Skegness route was built

Route 1 (23 December 2026, the build-all order, row 181 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives MKM Stadium, Skegness Town Football Club, Wainfleet Road, Skegness, PE25 2EL. The 29 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.5 km with 74% on them.
3. **Build.** `build_scene.mjs skegness-route-1 "Skegness" 53.148561 0.331038 750` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The way first planned used Mayfield Grove, a closed loop on the map the planner cannot come out of | A loop by Burgh Road and Lyndhurst Avenue instead |
| The start was outside the lane, and the car stood still | The start moved into the lane on Queens Road |
| A wheel on the kerb at Old Wainfleet Road | The line moved 0.4 m right there |
| With traffic (pattern 4), a car met the learner at the turn into Lyndhurst Avenue | A quiet circle there, kept on past the challenge before it |
