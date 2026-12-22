# How the Bridgend route was built

Route 1 (22 December 2026, the build-all order, row 83 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Speke (Liverpool), Bradford (Thornbury) and Newport
(Gwent) routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Crown Building, Angel Street, Bridgend CF31 4AD (read 22 December 2026). DVSA's position
(6,938 tests) is beside Stryd y Dwr, the short service road that runs west from the lights where Angel Street meets
Water Street (Stryd y Dwr is the map's name for it: Water Street in Welsh). routepov.com gives the same address; all
15 of its traces start and finish on Stryd y Dwr, within 10 m of DVSA's position. One source (15 recorded traces), so
every road is likely. `content/sources/pass2/bridgend-evidence.json`.

All 15 traces were opened and their points matched to the map's roads round the centre, to see which roads and which
parts of them the tests use; only road names and counts were kept. Every trace leaves through the Stryd y Dwr lights
and north up Angel Street. 13 cross the A473 at the Park Street lights; 6 use Park Street's whole length west to
Bryntirion Hill (5 going out, 1 coming back). 5 join the A473 south from Angel Street. 10 come back through the town
centre's one-way streets (Tremains Road, Brackla Street, Nolton Street, The Rhiw, Queen Street, Water Street) to the
same lights; the other 5 come back by Park Street and Angel Street. No trace uses Angel Street south of Stryd y Dwr.

## 2. Choose

The brief for this batch asks for a simple loop that keeps clear of dual-carriageway turns and big signalled
junctions where the evidence allows. East and south of the centre every traced road is one of those (the A473 dual
carriageway, Langenau Strasse, the Cowbridge Road and Tremains Road lights) or a one-way street that can only be
driven back to the centre. So the route goes west: left out of Stryd y Dwr at the lights, up Angel Street, straight
over the A473 at the Park Street lights, and along Park Street to its west end; round the streets north of Park
Street (Heol Y Nant, Bradfield Road, Westfield Avenue, West Road, St. Leonard's Road); back on to Park Street by St.
Leonard's Road, east along it, over the A473 again, down Angel Street and right at the lights into Stryd y Dwr.

Tried on paper and dropped:

- The loop south of Park Street (Glan-y-Parc, Parkfields Road, Park Court Road, back by Angel Street south): about 40%
  on traced roads, and Angel Street south of Stryd y Dwr is on no trace although it carries the traced road's name.
- Park Street, Heol Y Nant, West Road and St. Leonard's Road without Bradfield Road and Westfield Avenue: 2.2 km, one
  challenge short of eight at 300 m apart.
- The town centre loop the traces come back by (A473, Langenau Strasse, Cowbridge Road, Coychurch Road, Tremains
  Road, Brackla Street, Nolton Street, The Rhiw): nearly all traced, but it is a dual carriageway and five sets of
  lights, and close to the common part of several traces. For a later route, once the engine drives it.

The drive starts on Stryd y Dwr beside the Crown Building (51.50516, -3.58033), 43 m from the stop line of the
lights, and ends on Stryd y Dwr past where it starts.

## 3. Build

`python3 -I tools/centres/fetch_osm.py bridgend.osm 51.5053 -3.5760 1500 3`, then
`node tools/scenes/build_scene.mjs bridgend-route-1 "Bridgend" 51.50608 -3.58573 520 bridgend.osm 51.505160,-3.580325 51.505203,-3.579721 26729881`
on OpenStreetMap data fetched 22 December 2026. No map fixes (no `osm-patches.json`): Stryd y Dwr is a service road
on the map, so its way is named to the scene builder (the last argument), which otherwise leaves service roads out.

The road users' paths: the cars' run along the lanes of Park Street and Angel Street (1.6 to 1.7 m left of the
middle); the pedestrians' go straight across (the mouth of Westfield Avenue; Park Street); the cyclist's is the car's
own lane eased out 2.1 m round it at the kerb.

One shift besides the pull-up's: the car is kept 0.9 m right round the tight left corner from West Road into St.
Leonard's Road (the first drive had its inside wheels over the pavement there).

## 4. Check and drive

See `ROUTES.md`.
