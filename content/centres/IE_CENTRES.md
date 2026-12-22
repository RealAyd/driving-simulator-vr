# Irish test centres (`ie-test-centres.json`)

57 centres where the RSA runs car (category B) driving tests, as of November 2026. Each has `name`, `lat`, `lon`,
`located` (`centre`: the premises on the map; `street`: its street or business park only), `postcode` (its Eircode),
`address`, `county` and `country: "ie"`. No pass rates and no test counts.

The app does not offer them: `LIVE_CENTRE_COUNTRIES` in `src/ui/areaSearch.ts` is `['gb']`. Switching Ireland on is
the owner's decision.

## Where the list comes from

rsa.ie refuses automated requests (HTTP 403), so the RSA's own page was not read. The full research record, with a
source and a note for each centre, is `content/sources/ie-centres/centres-2026-12-22.json`.

- Names, addresses and Eircodes: a third-party copy of the RSA's directory dated 8 October 2026
  (l-plate.ie/test-centres), checked against two older copies.
- Which centres run car tests: the CSO's table ROA30 (the RSA's monthly figures). The 57 here are the centres with
  car tests in both October and November 2026. Only the names were used, no figures.
- Positions: OpenStreetMap (© OpenStreetMap contributors, ODbL).

## Check before Ireland is switched on

- Read the list against rsa.ie by hand (names, addresses, Eircodes).
- Eircodes where the copies disagree: Ennis, Limerick (Woodview), Tullamore, Thurles. Seen in one copy only:
  Mitchelstown, Leixlip, Drogheda - Southgate, Carlow Talbot Hotel, Mulhuddart Maple House.
- Positions at street level only (18, `located: "street"`); the weakest are Mulhuddart, Carlow, Killarney and
  Mulhuddart Maple House (its address is cut short at the source).
- Positions matched by a building's name, not its address: Longford, Athlone, Roscommon, Killester.
- Left out: Portlaoise (Government Offices) and Birr (County Arms Hotel), listed but with no tests in either month;
  Cork (Ballincollig) and Tralee (HGV's), heavy vehicles only; Raheny (closed September 2026, said to be temporary);
  Charlestown (closed 2025).
