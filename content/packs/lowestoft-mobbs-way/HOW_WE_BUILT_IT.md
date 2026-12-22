# How the Lowestoft (Mobbs Way) route was built

Route 1 (22 December 2026, the build-all order, row 127 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre lists Lowestoft (Mobbs Way) at Unit 3 Oakland House Business Centre, Mobbs Way,
Oulton Broad, Lowestoft NR32 3AL (read 22 December 2026); DVSA's position (4,921 tests) is on Mobbs Way, and
routepov.com gives the same address. One source, so every road is likely.
`content/sources/pass2/lowestoft-mobbs-way-evidence.json`.

## 2. Choose

Mobbs Way and Gorleston Road (every trace) with Oulton Road and Millennium Way (6 of 9) to the east. Gloucester Avenue,
Somerleyton Road and Pound Farm Drive join them, none of them traced. 3.4 km. See ROUTES.md, "Why this loop".

## 3. Build

`python3 -I tools/centres/fetch_osm.py low.osm 52.48694 1.71489 1100 3 --patches content/packs/lowestoft-mobbs-way/osm-patches.json`,
then `node tools/scenes/build_scene.mjs lowestoft-mobbs-way-route-1 "Lowestoft (Mobbs Way)" 52.48694 1.71489 1100 low.osm 52.48707,1.714846 52.48733,1.7161 688365167`
on OpenStreetMap data fetched 22 December 2026. One map fix: the business centre's way in is named "Driving Test Centre".

## 4. Check and drive

See `ROUTES.md`.
