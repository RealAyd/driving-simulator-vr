# Licensed housing packs: licences and records

Two bought or licensed packs supply the houses and street kit. Both may be used commercially inside the product; neither may be redistributed as assets. The converted files are committed under `public/assets/licensed/` only because both repositories are private; they must never go to a public repository. Machine-readable entries: `content/assets/register.json`.

## 1. UK Terraced Houses (Rik4000, GameDev Market)

| | |
|---|---|
| Register id | `low-poly-terraced-houses` |
| Seller | Rik4000, on GameDev Market |
| Licence | GameDev Market Pro Licence |
| Licence terms | https://www.gamedevmarket.net/terms-conditions |
| Terms as stated by the owner (2026-12-14) | Commercial use, modification and integration permitted. No recurring royalties. Standalone redistribution, or allowing users to extract and reuse the original assets, is prohibited. Browser-based delivery must comply with the asset protection requirements. |
| Kept here | The pack's Readme (contact address removed): `content/assets/licences/UK-TERRACED-HOUSES-Readme.txt` |
| Not kept here yet | A saved copy of the GameDev Market terms (the page refused an automated fetch on 2026-12-14) and the purchase receipt. The owner holds both; add them to `content/assets/licences/` (order number and date only, no payment details). |
| Download record | Archive received from the owner 2026-12-14 (a RAR archive named `.zip`), 56,345,761 bytes, SHA-256 `c896876b00313f83b489f71d3609f0ad2ed774a215c76c3a41f9e850d65b22e1`. The archive is not stored in the repository. |
| What ships | Six house shapes and twelve finishes (`public/assets/licensed/terraces/`): the pack's FBX converted to GLB, its 1024 px diffuse maps as WebP at the same size (512 px for a phone). Normal maps are not used. Build: `tools/assets/build-terraces.mjs`. |

### Extraction restriction: status

The licence forbids letting users extract and reuse the original assets, so the app does not serve them as plain files:

- The converted shapes and pictures ship only inside two sealed packs (`terraces.pack`, and `terraces-lite.pack` for a phone), made by `tools/assets/seal-pack.mjs`. A pack is one scrambled file: it is not a GLB or an image, has no readable file names, and cannot be opened by a 3D or image program. The app opens it in memory (`src/assets/sealedPack.ts`). A unit test fails if any plain model or picture is in the folder.
- What ships is already a derivative: the house and its mirror image merged, re-scaled and re-centred, with no material or object names; the pack's FBX files, normal maps and unused houses are not shipped at all.
- The original archive is not in the repository or on any server.

Limits, stated plainly: the scrambling is not encryption (the app must be able to open the pack, so a determined person with developer tools could still capture what the browser draws, as with any web 3D). It is a reasonable technical measure against casual download and reuse.

**Before a production deploy:** the owner (or whoever holds the account) should read the asset protection wording in the GameDev Market terms and confirm this measure meets it. The terms page could not be read by the build agent (it refused an automated fetch), so that confirmation has not been made here.

## 2. London Street Starter (Assets for three.js)

| | |
|---|---|
| Register id | `a3js-london-street-starter` |
| Seller | Adapt Progress Evolve Limited (Assets for three.js); models by JSTOV |
| Licence | Assets for three.js Model Licence, version 2 (1 October 2026) |
| Licence page | https://assetsforthreejs.com/licence/ |
| Terms | Commercial websites, games, simulators and VR permitted. Shipping inside a finished product is permitted, including a public website that downloads the model files to display them. Modification permitted. Perpetual, worldwide, no royalties. Resale or redistribution of the model files as assets is prohibited; no use to train systems that generate 3D models. |
| Kept here | The licence text from the download: `content/assets/licences/ASSETS-FOR-THREEJS-MODEL-LICENCE-v2.txt`. The licence page as read on 2026-12-14: `content/assets/licences/ASSETS-FOR-THREEJS-licence-page-2026-12-14.txt`. |
| Download record | First copy received from the owner 2026-10-17. Later copy (with the corner pub, bench, market stall, swing and seesaw) received 2026-12-14: `london-street-starter.zip`, 10,190,965 bytes, SHA-256 `a2149681bfd4f80dc3cedc792c1b7f1066f5107fc3a05274a685372c1a61a0b3`. A free download: there is no purchase receipt. The archive is not stored in the repository. |
| What ships | Eleven models (`public/assets/licensed/london-starter/`), with the pack's own tiling pictures (brick, stone, slate, timber; 96 px as supplied) on the surfaces that have them. A phone loads the pack's low detail copies, coloured without the pictures. Normal maps are not used. Build: `tools/assets/build-london-starter.mjs`. |

Browser delivery of these models is explicitly permitted, so they are served as ordinary files.
