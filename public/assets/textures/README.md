# Surface textures

CC0 photo textures for the roads, pavements, kerbs, verges, brick and roofs (src/world/photoTextures.ts). All are
public domain (CC0 1.0): no attribution is required; the authors are credited here anyway. Shipped with the app; nothing
is fetched from these sites at run time.

Made from the 1K JPEG downloads by `tools/assets/textures/prepare_textures.py`: colour maps brought to the colour of the
real thing in ordinary daylight (worn mid-grey tarmac, olive mown grass; brick and roof to light grey, tinted per house by vertex colour),
the kerb given block joints every 0.9 m, the asphalt's detail doubled; colour maps 1024 px, normal maps (OpenGL
convention) 512 px, all WebP.

| File | Source | Licence |
| --- | --- | --- |
| `asphalt.webp`, `asphalt-normal.webp` | Poly Haven, Asphalt 01 (Dario Barresi, Charlotte Baglioni): https://polyhaven.com/a/asphalt_01 | CC0 |
| `paving.webp`, `paving-normal.webp` | Poly Haven, Large Square Pattern 01 (Rob Tuytel): https://polyhaven.com/a/large_square_pattern_01 | CC0 |
| `kerb.webp`, `kerb-normal.webp` | Poly Haven, Granular Concrete (Dario Barresi, Michael Jenkins): https://polyhaven.com/a/granular_concrete | CC0 |
| `grass.webp`, `grass-normal.webp` | ambientCG, Grass 004: https://ambientcg.com/view?id=Grass004 | CC0 |
| `brick.webp`, `brick-normal.webp` | Poly Haven, Red Brick (Rob Tuytel): https://polyhaven.com/a/red_brick | CC0 |
| `roof.webp`, `roof-normal.webp` | Poly Haven, Grey Roof Tiles 02 (Rob Tuytel): https://polyhaven.com/a/grey_roof_tiles_02 | CC0 |

`trees.webp` (every tree's leaves and bark: four small boughs and a strip of bark on one sheet, src/world/trees.ts) is not
one of these: it is made by `tools/assets/textures/make_trees.py` from the pictures in EZ-Tree 1.1.0 (Daniel Greenheck,
https://github.com/dgreenheck/ez-tree), MIT licence, `ez-tree-licence.txt`.

Scale in the scene (metres per repeat of the photo): asphalt 2.08, paving 1.8 (three 600 mm slabs), kerb 1.8 (two
0.9 m blocks), grass 1.4, brick 1.35 by 1.5 (6 bricks by 20 courses, drawn at the procedural brick's 225 by 75 mm),
roof 1.5.
