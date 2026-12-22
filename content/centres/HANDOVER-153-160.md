# Handover: rows 153 to 160

Nothing is built for these rows. The addresses and traces were read on 22 December 2026. Start with `tools/centres/draft/README.md`; `content/packs/steeton/` is a finished example.

One source names roads for each centre: routepov.com's recorded test traces (its page lists only the eight most used roads). fskdriving.co.uk could not be reached. Older route lists (drivingtesttips.biz, intensivelessons.co.uk) described old sites for most of rows 145 to 152: check where a list starts before counting a road from it.

| Row | Centre | Address on gov.uk | DVSA's position | Traces | Most used roads (traces) |
|---|---|---|---|---|---|
| 153 | Ashford (Kent) | International House, Dover Place, TN23 1HU | 51.14465, 0.87623 | 10 | Magazine Road, Station Approach, Station Road, Wellesley Road 10; Avenue Jacques Faucheux, Canterbury Road, Chart Road, Hythe Road 9 |
| 154 | Hinckley | 33 Brookside, LE10 2TG | 52.53385, -1.3702 | 15 | Brookside 15; Rugby Road 15; Burbage Road 10; Coventry Road, Hinckley Road, Leicester Road 8; Watling Street 7; Mansion Street 6 |
| 155 | Buxton | The Dairy, 7 Green Lane, SK17 9DS | 53.25296, -1.91526 | 16 | Green Lane 16; London Road 14; Ashbourne Road 12; Bakewell Road, Macclesfield Road, West Road 10; Burlow Road, Duke's Drive 8 |
| 156 | Llanelli | Toft Place, Llanerch, SA15 3SB | 51.68608, -4.15509 | 30 | Corporation Avenue 24; Toft Place, Trostre Roundabout 21; West End 19; Farmers Row, Old Castle Road, Pembrey Road, Traeth Ffordd 18 |
| 157 | Bangor | Llandegai Industrial Estate, Llandygai, LL57 4YH | 53.21798, -4.11153 | 19 | Ffordd Llandegai 18; Lon Glan Mor / Beach Road 15; High Street 13; Garth Road 12; Ffordd Deiniol, Ffordd Hendrewen 11; Ffordd Caernarfon, Lôn Glan Môr 10 |
| 158 | Hereford | 1 Faraday Road, Westfield Trading Estate, HR4 9NS | 52.06651, -2.72936 | 25 | Faraday Road, Grandstand Road 25; Roman Road 20; Aylestone Hill 18; Blue School Street, Commercial Road 17; Newmarket Street, Newtown Road 16 |
| 159 | Canterbury | 25 New Dover Road, CT1 3AS | 51.275, 1.08808 | 30 | New Dover Road 30; St. George's Place 25; Rhodaus Town 22; Pin Hill, Upper Bridge Street 20; Rheims Way 19; Broad Street, Military Road 16 |
| 160 | Rhyl | Victoria Road, LL18 2EL | 53.31487, -3.48565 | 15 | Grange Road 15; Vale Road 15; Victoria Road 15; Dyserth Road, Trellewelyn Road 14; Brighton Road, Cefndy Road, Ffordd Las 13 |

**Ashford.** The site is International House, Dover Place. The source is an MSA GB notice of 15 November 2025 (https://www.goroadie.com/associations/msagb/posts/677): the move was due on 17 November 2025. gov.uk gives this address but still says the centre "is moving to a new address": put "gov.uk still to update" in its ROUTES.md. Traces recorded before the move would start from the old site (Civic Centre, Tannery Lane).

**Maps.** Downloaded to a temporary folder, so they are gone with that session. Fetch again (about a minute a centre):
`python3 -I tools/centres/fetch_osm.py <scratch>/<slug>.osm <lat> <lon> 2000 3`.

**Centre roads.** Overpass was overloaded. `centre_roads.py` can take 10 minutes a centre or give up; allow for it.
