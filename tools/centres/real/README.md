# The real place: buildings, businesses, ground and trees from open maps

OpenStreetMap has every road we need, but in many towns few buildings. The area builder (`tools/centres/build_centre.mjs`)
then lined the streets with typical terraced houses that are not there. These tools put the real ones in.

| Step | Command |
|---|---|
| 1. Fetch the map round every area (about 10 minutes, 700 MB, outside the repository) | `extract.py <work>` (needs duckdb and shapely, see its first lines) |
| 2. Put the real buildings in | `buildings.py --db <work>/uk.duckdb public/scenes/<scene>.json.gz …` (`--dry` only counts) |
| 3. Where step 2 left typical houses (its report: `approximate`), Great Britain only | `gaps.py --db <copy of uk.duckdb> --os <folder> <built files>`, then step 2 again on the first files with that copy and `--complete` |
| 4. Say what the ground is: car parks, yards, squares, playing fields, woods, fields, water; and the small things beside a road | `ground.py --db <work>/uk.duckdb <files>` |
| 5. Put the trees, woods, hedges, walls and fences in | `greens.py --work <work> <files>` (also needs rasterio, scipy; keeps the tree heights it fetches in `<work>/canopy`) |
| 6. Give a place by the sea its sea, beaches and harbour walls, in a file of its own (`public/sea/`; 1 second a place, `src/world/sea.ts` draws it). Again after any change to its roads | `sea.py --db <work>/uk.duckdb <files>` |
| 7. Say again which roads pass under or over a route (needed only where the scene was built afresh) | `BRIDGES=<route ids> npx vitest run tests/unit/roadBridges.test.ts` |

In this order. Each of 2 to 5 works on the file as the one before it made it, and refuses one it has already done. Step 2 changes only
`location.buildings` (and takes out trees that would stand in one); step 4 `areas` and `items`; step 5 `trees`, `woods` and
`boundaries`. Steps 2, 4 and 5 take 2 to 20 seconds a place: run three parts of the list at once.

What a building is (a church, a chimney, a castle's tower) the area builder reads from the map's tags by itself. For places
made before it did, `landmarks.py` lists them by id in `content/landmarks.json`, and the app puts them right as a place opens
(`src/world/rightBuildings.ts`, which also takes out doubles, lowers houses a slip made into towers, and lays a petrol
station's forecourt). Run it again only after adding old files. `castles.py` adds, to the same file, the walls of a castle the
map has only as lines.

## Where it comes from

- [Overture Maps](https://overturemaps.org), release 2026-12-16.0. Its buildings join OpenStreetMap (© OpenStreetMap
  contributors, ODbL) with Microsoft's building outlines, drawn by machine from aerial pictures (ODbL). Its places are
  under CDLA Permissive 2.0.
- [OS OpenMap Local](https://osdatahub.os.uk/downloads/open/OpenMapLocal) (Open Government Licence v3.0) for the gaps.
- [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta and World Resources
  Institute, 2024 (CC BY 4.0; source imagery © 2016 Maxar): where the trees stand and how tall they are.

Each place lists what it used in `location.sources`; the credits page (`public/legal/credits.html`) names them all.

## After running it

- `npx vitest run tests/unit/roundabouts.test.ts`: more than a hut inside a roundabout stops it being one.
- Parked cars in the way of each route, worked out again (`tools/centres/finish/README.md`, step 3), and its other vehicles' ways (step 6).
- Drive the routes in those areas again: a building must not hide a road user a question is about.

Hedges, trees, lamps and sign posts keep out of the way of a route's own people and cars by themselves (`src/world/routeWays.ts`),
and someone whose walk ends inside a shop stops at its wall (`src/actors/ownWays.ts`).
- Look at it: `tools/home-pictures/shoot.cjs`, or the dev server.
