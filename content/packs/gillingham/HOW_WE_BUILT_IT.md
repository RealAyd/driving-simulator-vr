# How the Gillingham routes were built

From the template rules (`../ROUTE_TEMPLATE_RULES.md`) and the evidence plan (`../EVIDENCE_PLAN.md`), by the steps in
`tools/centres/README.md`, as the Morden pilot (`../morden-london/HOW_WE_BUILT_IT.md`). Judgement first: the evidence
pointed to roads; the route was chosen for what they teach and for what the engine can drive as depicted.

## 1. Find the centre as it is now

Unit 1, Astra Park, Courteney Road, ME8 0EZ (the owner confirmed the postcode on 15 November 2026; gov.uk could not be
reached). OpenStreetMap has no "test centre" point, but a building with postcode ME8 0EZ sits at the evidence file's
position, with a motorcycle training area (`amenity=driver_training`) beside it, and a service road (way 31241841)
from Courteney Road along its north side. That way was added to the scene by its id; the route starts on it,
facing Courteney Road.

## 2. Read the evidence, then choose

`content/sources/pass2/gillingham-evidence.json`: 6 confirmed and 30 likely roads. The route lists (s1 to s3, one
author and a copy) are from before the centre moved from Campus Way, so they count once and never for how routes leave
and return: Courteney Road and the Bowaters roundabout rest on the map and the two current area pages (s4, s5). Road
names were taken from the lists; neither route follows one.

What the map and the engine changed:

- **The roads round the centre.** Courteney Road is the only way out: north to the roundabout by Tesco and the Bowaters
  roundabout (signal-controlled, five arms), or south to Hoath Lane. Everything the evidence names near the centre is
  beyond Bowaters, so the route goes through it, and comes back the same way.
- **Two directions from Bowaters.** West: Sovereign Boulevard (the A2), Ito Way (the A289) and Featherby Road, all on
  the lists. North and east: Twydall Lane, Beechings Way, Pump Lane and London Road, all on the lists. Each route takes
  one, so they leave in different directions. Both were built and driven in November; with the owner's decision then of
  one route per centre the west one was kept (seven of the nine kinds in the mix, 78% on evidence roads) and the
  north-east one deleted. With two routes per centre (the owner's decision, 8 December 2026) the north-east one came
  back from the repository's history as route 2, its road users renamed by colour as every route's were (no white or
  silver cars), its text as Scenarios, and retuned for traffic (section 5). It has two mini-roundabouts, a zebra and
  emerging right; route 1 has the emerging left and the right turn across oncoming traffic it lacks.
- **Left out on judgement:** Hoath Way (confirmed), a 50 mph dual carriageway with no junction to decide at between
  Bowaters and Hoath Lane; the Hempstead Valley roundabouts (confirmed) 2.7 km south and Gillingham town (Canterbury
  Street, the Nelson Road junction, confirmed) 3 km north-west, each too far to share a scene with the centre and still
  give eight challenges near it.
- **Featherby Road from the north.** From the A2 westbound it is a right turn across the eastbound carriageway with no
  gap; from Beechings Way it is a right turn through the central reservation (a real right turn across oncoming
  traffic), and at its south end a left turn on to the A2 at 40 mph (emerging left). Route 1 takes it that way.
- **Emerging, which way.** Featherby Road on to Sovereign Boulevard is a left turn, the test centre's way out on to
  Courteney Road and Pump Lane on to London Road right turns (checked by heading along the planned line).

## 3. Build the scenes

One scene per route: `gillingham-route-1` 2.4 km square, north-west of the centre (51.372446, 0.574838);
`gillingham-route-2` 2.3 km square, north-east (51.370200, 0.585913). The OpenStreetMap
download: 16 tiles, merged, then four fixes (`osm-patches.json`, explained in `ROUTES.md`): the Beechings Way central reservation gap's east
end moved 5 m west, Courteney Road (two ways) read as a main road, and the ring of the roundabout by Tesco read as
four lanes wide.

```
python3 -I tools/centres/fetch_osm.py gillingham.osm 51.37110 0.57872 1600 4 --patches content/packs/gillingham/osm-patches.json
node tools/scenes/build_scene.mjs gillingham-route-1 "Gillingham" 51.372446 0.574838 1200 gillingham.osm 51.365064,0.579944 51.365088,0.579513 31241841
node tools/scenes/build_scene.mjs gillingham-route-2 "Gillingham" 51.370200 0.585913 1150 gillingham.osm 51.365064,0.579944 51.365088,0.579513 31241841
```

## 4. Plan the line, probe it, script the road users

As Morden: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
mini-roundabouts, give way ends and the parked cars along it by metres, and each road user's path generated on the
scene's roads. Where the planner turned a road user off before the point it had to reach (into the test centre's way
out, into Featherby Road), its path is the road's centreline offset into the left lane instead. The pull-ups are where no car is parked
on either kerb for 30 m behind and 40 m ahead (Featherby Road between Chilham Road and Elmfield; Pump Lane, with none
parked).

## 5. Drive it headless

`CENTRE=gillingham npx vitest run tests/unit/decisionDrive.centre.test.ts`: both routes with the right answers,
without traffic, with 30 background road users in two patterns (4 and 14), and with Skip ahead. Tuning on the way:

| Found | Fix |
|---|---|
| A road user's planned path turned into the test centre's way out, or into Featherby Road | The road's centreline, offset into the lane |
| The brown car on Beechings Way was past its point when the car came to the moving pause (the car slowed round the Cornwallis Roundabout) | Started later (as the car leaves the roundabout), and faster |
| Waiting to turn into Featherby Road, the car stood on the central reservation | The gap's way moved in the map data (step 3) |
| Off the carriageway, and touching a lamp post or the splitter island's bollard, at the roundabout by Tesco | The ring read as four lanes wide (step 3): the way on drives cleanly. The way off towards the centre does not, with any shift tried: the route ends just short of the roundabout (a shared engine change, in the build report) |
| With traffic, a car queued at the Will Adams Roundabout kept the car short of its line while the black car went by | The black car set going once the car is at the line, its path cut to start near |
| With traffic, a car waiting to come out of The Chase on to Featherby Road and the car each waited for the other | The ends of The Chase and Hanway kept clear while the emerge on to the A2 is in hand |
| With traffic, the blue car of challenge 1, gone on round the roundabout by Tesco, met a car at the Tesco way in | Its path ended at the roundabout |
| With traffic (pattern 14), a car turning into The Chase touched the car on Featherby Road | The emerge's direction given earlier (220 m before the end of the road), so the ends of The Chase and Hanway are kept clear from further back |
| With traffic, the blue van following the car to its pull-up was already past its point when the car stopped | Its point moved 4 m on (still behind the car, about to pass) |
| With traffic, the car easing round a car parked on Courteney Road on the way back met a car coming the other way | Courteney Road read as a main road (step 3): no kerb parking |
| Route 2, with traffic (pattern 14), a car going round the Goudhurst Road mini-roundabout was on it as the car came up | The direction given 65 m earlier on Goudhurst Road, so traffic is kept off the mini-roundabout from further back |
| Route 2, with traffic (pattern 14), moving off on Pump Lane, a car coming the other way turned into Begonia Avenue behind the grey car and stood across the car's lane | The mouth of Begonia Avenue kept quiet from the move-off until the car is past it |

Results are in the build report.

## Route 3 (December 2026)

**Choosing it.** The sources found for routes 3 and 4 (`ROUTES.md`) name three junctions in reach: the Bowaters
roundabout, the Hoath Way roundabout and the Will Adams Roundabout. Routes 1 and 2 leave Hoath Way alone, so route 3 takes
it south from the Bowaters roundabout to the Hoath Way roundabout and on to Hempstead (Driving Ambition's "Hoath Way
Roundabouts Gillingham Test Centre to Hempstead"), with each roundabout twice, out and back, from different arms. Why
there is no route 4: `ROUTES.md`.

**The scene.** A new download (51.3640, 0.5800, half 2000 m, with the centre's fixes) and a scene 2.5 km square south of
the centre, holding the Bowaters roundabout at its north edge and Hempstead Valley Drive at its south:

```
python3 -I tools/centres/fetch_osm.py gi.osm 51.3640 0.5800 2000 5 --patches content/packs/gillingham/osm-patches.json
node tools/scenes/build_scene.mjs gillingham-route-3 "Gillingham" 51.35817 0.57784 1230 gi.osm 51.365064,0.579944 51.365088,0.579513 31241841
```

**Plan, probe, script, drive.** As routes 1 and 2. Found on the way:

| Found | Fix |
|---|---|
| Challenge 1 was not counted at the Bowaters roundabout: every point the checker reads lay more than 60 m from the ring's centre | Its end point put on the ring, past the Hoath Way exit |
| The pauses of challenges 2 to 6 came at the wrong places: challenge 2's end point had been taken on the way back up Hoath Way, so the route's points were placed on the return pass | The end point taken on the way down |
| The Bowaters roundabout's stop lines on the ring lie on the car's way off it after each challenge | The whole set held green once the pedestrian is across (`lightsAll`) |
| The pull-up on Hempstead Valley Drive, where no cars are parked | Pulled in 0.5 m to the kerb (`shifts`) |
| Pattern 4: the car touched the bollards of the splitter islands where Hempstead Road bends into Pine Grove, going by traffic there | That bend kept clear of traffic from the mini-roundabout on (`quietUntil` and quiet circles on challenge 3) |
| Pattern 14: on Hempstead Road on the way back, too narrow there to pass, the car met a car coming down and stood 73 s while it backed off | Hempstead Road up to the Hoath Way roundabout kept clear of traffic while challenge 7 is in hand (quiet circles) |

`CENTRE=gillingham ROUTES=gillingham-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 pass.

## Route 4 (December 2026)

**Choosing it.** Under the owner's bar of 12 December (50% on named roads, 2 named junctions, a varied mix) the east side
opens up: London Road east to Rainham and Maidstone Road (17 of 37 recorded tests) are named roads, and the loop comes
back to the Bowaters roundabout by Woodside, Hoath Lane and the Hoath Way roundabout. Asked to go all the way round the
Hoath Way roundabout back to Hoath Lane, the plan found no way (points on the ring, between its arms, at its centre), so
the loop leaves it by Hoath Way north (route 3's way home, see `ROUTES.md`).

**The scene.** The route 3 download, and a scene 1.9 km square east of the centre:

```
node tools/scenes/build_scene.mjs gillingham-route-4 "Gillingham" 51.36041 0.592079 960 gi.osm 51.365064,0.579944 51.365088,0.579513 31241841
```

**Plan, probe, script, drive.** As routes 1 to 3; the Bowaters roundabout's challenge ends on the ring (as route 3's) so
the checker counts it. Found on the way:

| Found | Fix |
|---|---|
| All the way round the Hoath Way roundabout and back to Hoath Lane: no way in the plan | Off it by Hoath Way north (third exit) instead, route 3's way home |
| The Bowaters roundabout challenge's end was off the ring, so the checker did not count the known junction | Its end placed on the ring (as route 3's) |

**Drives.** All 6 pass at the first run (13 December 2026, 13 minutes); see `ROUTES.md`.

## Still to do

Played in the app and every paused picture screenshotted and checked (camera angles are first choices), then staging
and the owner's drive. Shared changes before the route goes in the app: a button in `sim/index.html`, and the
sources (s1 to s6) listed in `public/legal/credits.html`. Every direction is one the pilots already use, so no new voice
clips are needed.
