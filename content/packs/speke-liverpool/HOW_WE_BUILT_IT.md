# How the Speke (Liverpool) route was built

Route 1 (22 December 2026, the build-all order, row 81 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Newport (Gwent), Bradford (Thornbury) and York routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Unit 3 Dakota Business Park, Skyhawk Avenue, Speke, Liverpool L19 2QR (read 22 December
2026). DVSA's position (6,986 tests) is on Skyhawk Avenue, 60 m in from Banks Road; routepov.com gives the same
address and says all 15 of its traces start and finish at the centre. One source (15 recorded traces), so every road
is likely. `content/sources/pass2/speke-liverpool-evidence.json`.

## 2. Choose

Banks Road and Speke Road are on every trace. Speke Road is the A561 dual carriageway, met at the big lights 170 m
north-east of Skyhawk Avenue; the other roads named (Speke Hall Avenue, Dunlop Road, Woolton Road, Speke Hall Road)
lie beyond it. The brief for this batch asks for a simple loop that keeps clear of dual-carriageway turns and big
signalled junctions where the evidence allows, so the route goes the other way: out of Skyhawk Avenue, south-west and
west along Banks Road to the Banks Lane mini-roundabout, round the streets south of Banks Road (Banks Lane, Windfield
Road, York Street, Window Lane), back on to Banks Road 440 m north-west of the mini-roundabout, and east along Banks
Road to Skyhawk Avenue.

The shorter loop tried on paper (Windfield Road, York Street and Brunswick Street) was 1.6 km: too short for eight
challenges 300 m apart, and its way back on to Banks Road is 90 m from the mini-roundabout.

The drive starts on Skyhawk Avenue beside the test centre, 95 m from Banks Road, and ends on Skyhawk Avenue 80 m in
from Banks Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py speke.osm 53.3489 -2.8780 1500 3 --patches content/packs/speke-liverpool/osm-patches.json`, then
`node tools/scenes/build_scene.mjs speke-liverpool-route-1 "Speke (Liverpool)" 53.34870 -2.89061 560 speke.osm 53.34881,-2.88461 53.34926,-2.88526`
on OpenStreetMap data fetched 22 December 2026. One map fix (`osm-patches.json`): Skyhawk Avenue is tagged access=no
(it is behind the business park's gate), which the scene builder leaves out; the tag is dropped in our copy so the car
can start and finish on it.

The road users' paths: the cars' run along Banks Road's lanes (1.6 m left of its middle); the grey car's is a planned
way up Banks Lane and round the mini-roundabout; the pedestrians' go straight across (the mouth of York Street; York
Street); the cyclist's is the car's own lane eased out 2.1 m round it at the kerb.

## 4. Check and drive

See `ROUTES.md`.
