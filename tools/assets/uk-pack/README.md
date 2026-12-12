# Driving Practice UK asset handover (v0.1)

**Asset creation only.** No scene placements, behaviour changes, main/production modifications, or preview deployment.

These are original procedural, low-detail starter GLBs intended for Babylon.js review and adaptation. **They have not been rendered in the actual simulator or tested on an iPhone.**

Coordinate contract: metres, Y up, model forward -Z, pivot at ground centre. Each GLB has its own meshes and vertex colours; check colour/material import in Babylon before using. Use instances for repeats. Avoid discarding existing stronger procedural models.

**Critical limitation:** the rider, cyclist, pedestrians and buses are *static geometry*. Wheels/legs/doors do not have animated bones or GLTF animation clips. Building agent must attach existing movement/assessment systems or add animation, not treat these GLBs as ready-made autonomous hazards.

**Branding:** fascia surfaces and bus destination displays are blank. Add text using the existing sign renderer only after confirming business name/route. No copied logos, trade dress or endorsements.

**Evidence:** this pack is *asset definitions*, not a survey. Existing repo has OSM/NaPTAN and building data with provenance. Distinguish mapped vs estimated location placements and do not invent regulation signs/markings.

Builder integration: import selected GLBs through the existing Babylon model loader, normalize axes and sizing in an isolated gallery, preserve material colours, add collision bounds where needed, ensure scenery is non-assessed; any moving conflict must connect to the scenario actor and evidence systems. Dispose imported containers on location switch.

Run generation with `python build_uk_assets.py` with trimesh and numpy installed. The script is the editable procedural source for all GLBs.
