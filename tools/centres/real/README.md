# The real place: buildings, businesses and ground from the open map

OpenStreetMap has every road we need, but in many towns few buildings. The area builder (`tools/centres/build_centre.mjs`)
then lined the streets with typical terraced houses that are not there. These tools put the real ones in.

| Step | Command |
|---|---|
| 1. Fetch the map round every area (about 10 minutes, 700 MB, outside the repository) | `extract.py <work>` (needs duckdb and shapely, see its first lines) |
| 2. Put the real buildings in | `buildings.py --db <work>/uk.duckdb public/scenes/<scene>.json.gz …` (`--dry` only counts) |

| 3. Say again which roads pass under or over a route (needed only where the scene was built afresh) | `BRIDGES=<route ids> npx vitest run tests/unit/roadBridges.test.ts` |

Step 2 changes only `location.buildings` (and takes out trees that would stand in one). It works on the file as the area
builder made it, and refuses one it has already done.

## Where it comes from

[Overture Maps](https://overturemaps.org), release 2026-12-16.0. Its buildings join OpenStreetMap (© OpenStreetMap
contributors, ODbL) with Microsoft's building outlines, drawn by machine from aerial pictures (ODbL). Its places are under
CDLA Permissive 2.0. The app's credit line names OpenStreetMap, Overture Maps Foundation and Microsoft.

## After running it

- `npx vitest run tests/unit/roundabouts.test.ts`: a building inside a roundabout stops it being one.
- Drive the routes in those areas again: a building must not hide a road user a question is about.
- Look at it: `tools/home-pictures/shoot.cjs`, or the dev server.
