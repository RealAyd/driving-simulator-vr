# How the Yeading (London) route was built

Route 1 (22 December 2026, the build-all order, row 101 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Cygnet Way, Willow Tree Lane, Yeading UB4 9BS; DVSA's position (6,289 tests) is inside the
site the map has as DVSA, whose way in leaves the Cygnet Way mini-roundabout and whose way out joins Cygnet Way beside
it. routepov.com has 13 recorded traces (Cygnet Way, The Parkway and Willow Tree Lane on all 13). One source for roads,
so every road is likely. `content/sources/pass2/yeading-london-evidence.json`.

## 2. Choose

Cygnet Way gives only on to Willow Tree Lane westbound, straight into the roundabout with The Parkway, so every drive
starts there. The loop stays on Willow Tree Lane: west to Yeading Fork, down it to Yeading Lane, north to the lights at
the end of Willow Tree Lane, and back east along the whole of it. The traced roads further out (Uxbridge Road, Ruislip
Road, The Broadway, Broadmead Road) are 1 to 1.5 km away, reached by The Parkway (a 40 and 50 mph dual carriageway) or
by Glencoe Road, a spur with no way back but itself: a loop out by them runs to 4 km and more. Not taken: Dunedin Way
and the Hobart Road estate north of Willow Tree Lane (Dunedin Way meets Yeading Lane only by a short unnamed link the
planner takes no turn on to).

## 3. Build

`python3 -I tools/centres/fetch_osm.py yl.osm 51.526474 -0.394421 430 3 --patches content/packs/yeading-london/osm-patches.json`,
then `node tools/scenes/build_scene.mjs yeading-london-route-1 "Yeading (London)" 51.526474 -0.394421 430 yl.osm 51.523869,-0.391216 51.524139,-0.391389 1021332298,172584808,1328353463`
on OpenStreetMap data fetched 22 December 2026. Three map fixes (`osm-patches.json`): the centre's way out, its way in
and the lane from the way in to its car park are named "Driving Test Centre" in our copy, so the planner can leave and
turn in.

## 4. Check and drive

See `ROUTES.md`.
