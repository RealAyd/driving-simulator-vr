# How the Banbury route was built

Route 1 (22 December 2026, the build-all order, row 58 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Wednesbury route.

## 1. The site, and the evidence (pass 2)

Pass 1 flagged the address: the free route lists start on West Bar Street, another page gave Beaumont Road, and DVSA's
postcode is OX16 9PA. DVSA's position (8,241 tests) is the Colin Sanders Innovation Centre on Mewburn Road; the map has
a "Driving Test Centre" point (operator DVSA) there; routepov.com gives that address and all 20 of its traces use
Mewburn Road. So the centre is on Mewburn Road, and the route lists are from the site before it. By
ROUTE_TEMPLATE_RULES section 2 the old lists are used for roads and junctions further out only; the traces are the
evidence for the way out and back. `content/sources/pass2/banbury-evidence.json`.

## 2. Choose

Mewburn Road is a loop off Queensway and Kingsway. Its west end meets Queensway, a dual carriageway: left only, away
from Woodgreen Avenue, and back only by turning round in the gap in the middle (a U-turn: built, driven 6 of 6, and
dropped for that). So the route goes out the other way, by Kingsway and Broughton Road (16 of 20 traces each), and
back by Queensway (19 of 20). Between them: Woodgreen Avenue (20 of 20) up to The Fairway roundabout, and back to
Woodgreen Avenue by Hilton Road, Park Road, Gillett Road and Deacon Way (Gillett Road and Deacon Way are in the old
lists). Tried and dropped: right out of the centre and round by Wesley Drive (the corner is too sharp for the car in
the scene); a loop west by Mascord Road and Bretch Hill (one known junction only); a short loop by Bath Road and
Gillett Road (2.3 km: too short for eight challenges 300 m apart).

## 3. Build

```
python3 -I tools/centres/fetch_osm.py banbury.osm 52.0606 -1.3440 1200 3
python3 -I tools/centres/patch_osm.py banbury.osm content/packs/banbury/osm-patches.json banbury-p.osm
node tools/scenes/build_scene.mjs banbury-route-1 "Banbury" 52.0590 -1.3505 700 banbury-p.osm 52.056979,-1.348790 52.056806,-1.348489 60114897
```

OpenStreetMap data fetched 22 December 2026 (round a point 400 m north-east of the centre; the file covers the scene).
Two map fixes (`osm-patches.json`), both to the unnamed spur from Mewburn Road to the car park: named "Driving Test
Centre", and made a service way (the centre's own way in, the one service way in the scene). The car park's own ways
are left out: with them background traffic took the spur for a through road and stood at its dead end. The route's
start is set in the route file (on the spur), not by the scene. Route map:
`content/sources/pass2/banbury/banbury-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 2.2 m out round it at the kerb; the pedestrian: straight across). At the roundabouts the quiet circles are the ring by the car's entry, the road user's approach just
before the ring, and its way off, clear of the other entries' give way lines. A car from Hilton Road would not plan
into The Fairway roundabout by its entry link, nor one from Broughton Road's west side into the other: the silver car
comes down Orchard Way, the grey car up Queensway. Every road user turns off the car's way within 80 m, but the white car of challenge 1: Mewburn Road has no side road before Kingsway (230 m), where it turns right as the car turns left (Skip ahead passes). Background
traffic is kept off the narrow stretches (Mewburn Road and Kingsway at the start, Park Road, Gillett Road's end, Deacon Way, Mewburn Road at the finish) by quiet circles
held from the challenge before; so is the end of Hilton Road, where the ways in and out of The Fairway roundabout meet at a point. See `ROUTES.md` for the
checks.
