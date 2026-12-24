# How the Worthing route was built

Route 1 (22 December 2026, the build-all order, row 66 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chester and Gateshead routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is at Field Place, off The Boulevard (7,766 tests, BN13 1NP); routepov.com gives DVSA Art Room, Field
Place, The Boulevard, and all 16 of its traces (updated 17 August 2026) use Field Place and Shaftesbury Avenue. No sign
of a move. One source, so every road is likely. `content/sources/pass2/worthing-evidence.json`.

## 2. Choose

Field Place opens on to the Strand Parade Roundabout. The traced roads close by make one loop: Shaftesbury Avenue south
to the Goring Road lights, Goring Road east to the George V Avenue roundabout, and back by George V Avenue and Trent Road
(not traced) to Shaftesbury Avenue. West Parade, Marine Parade and Eirene Road (the seafront) are 1.5 km and more out.
A longer way back by The Boulevard, Nelson Road and Drake Avenue was tried and dropped: the planner would not turn left
from The Boulevard into Nelson Road, and Nelson Road is mapped with one lane.

The loop is 2.5 km, so eight challenges 300 m apart leave no room for the right turn out of Trent Road as a challenge:
the car makes it unasked.

## 3. Build

`node tools/scenes/build_scene.mjs worthing-route-1 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`,
4 x 4 tiles round 50.82008, -0.40943, half 1300). No map fixes. The car's line is moved sideways in three places
(`shifts` in the route file), each because the planned lane ran over something the scene builds:

- Field Place's way out: the scene puts the roundabout island's bollard on the link itself (the link doubles back
  beside Bolsover Road's way in), and the planned lane crossed the island. Moved 1.6 m left past it.
- The George V Avenue roundabout: the planned lane clipped the splitter bollards on Goring Road (on the way in) and on
  George V Avenue (on the way out). Moved 0.8 m left on the way in; 0.75 m right on the ring, then 0.75 m left at the
  exit.
- George V Avenue, 17 m past the roundabout: a car the scene parks at the kerb stands in the lane. Moved 1.3 m right
  past it.

These are worked round in the route, not in the engine. The engine's lane through a roundabout with splitter islands is
the same fault that keeps other rows unlisted (Featherstone, Peterborough, Ipswich); see the report.

## 4. Check and drive

See `ROUTES.md`.
