# How the Newport (Gwent) route was built

Route 1 (22 December 2026, the build-all order, row 79 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bradford (Thornbury) and York routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Stephenson Street, off Corporation Rd, Liswerry, Newport NP19 4XH (read 22 December
2026). DVSA's position (7,106 tests) is at the corner of Stephenson Street and Corporation Road; routepov.com gives the
same address, and the three traces opened start and end at Unit 1, Stephenson Street Industrial Estate. One source (24
recorded traces), so every road is likely. `content/sources/pass2/newport-gwent-evidence.json`.

## 2. Choose

Corporation Road and Spytty Road are on every trace. Spytty Road is the A48 dual carriageway, met at the big lights
700 m north of the centre; the other roads named (Usk Way, Chepstow Road, Cardiff Road, Docks Way) lie beyond it. The
brief for this batch asks for a simple loop that keeps clear of dual-carriageway turns and big signalled junctions
where the evidence allows, so the route stays south of the lights: out of Stephenson Street, north up Corporation
Road, round the Lysaght Avenue estate (the one place to turn round without a manoeuvre), back down Corporation Road
and right into Stephenson Street.

The other loop tried on paper (Oxwich Road, Caswell Way and Traston Road, the industrial roads east of Corporation
Road) put under half the length on traced roads, with or without the estate; so it was left out.

The drive starts on Stephenson Street beside the test centre, 150 m west of Corporation Road, and ends on Stephenson
Street 80 m in from Corporation Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py newport-gwent.osm 51.5720 -2.9700 1400 3`, then
`node tools/scenes/build_scene.mjs newport-gwent-route-1 "Newport (Gwent)" 51.57294 -2.97107 450 newport-gwent.osm 51.56980,-2.97179 51.56980,-2.97107`
on OpenStreetMap data fetched 22 December 2026. No map fixes.

The road users' paths: the cars' run along Corporation Road's northbound lane (1.6 m left of its middle); the
pedestrians' go straight across (the zebra; Lysaght Avenue); the cyclist's is the car's own lane eased out 2.1 m
round it at the kerb.

## 4. Check and drive

See `ROUTES.md`.
