import type {DecisionRoute} from '../route';
import {centreKey,fromWritten,toTenths,type WrittenSet} from '../sets/build';
import type {SetStatus} from '../sets/index';
import {withOwnerRules} from '../ownerRules';
import {withStillCrossing} from '../stillCrossing';
import {BRENTWOOD_ROUTE_1} from './brentwoodRoute1';
import {BRENTWOOD_ROUTE_2} from './brentwoodRoute2';
import {BRENTWOOD_ROUTE_3} from './brentwoodRoute3';
import {BRENTWOOD_ROUTE_4} from './brentwoodRoute4';
import {CHELMSFORD_ROUTE_1} from './chelmsfordRoute1';
import {CHELMSFORD_ROUTE_2} from './chelmsfordRoute2';
import {CHELMSFORD_ROUTE_3} from './chelmsfordRoute3';
import {CHELMSFORD_ROUTE_4} from './chelmsfordRoute4';
import {SALISBURY_ROUTE_1} from './salisburyRoute1';
import {SALISBURY_ROUTE_2} from './salisburyRoute2';
import {MORDEN_ROUTE_1} from './mordenRoute1';
import {MORDEN_ROUTE_2} from './mordenRoute2';
import {SHEFFIELD_MIDDLEWOOD_ROUTE_1} from './sheffieldMiddlewoodRoute1';
import {SHEFFIELD_MIDDLEWOOD_ROUTE_2} from './sheffieldMiddlewoodRoute2';
import {HENDON_ROUTE_1} from './hendonRoute1';
import {HENDON_ROUTE_2} from './hendonRoute2';
import {ISLEWORTH_ROUTE_1} from './isleworthRoute1';
import {ISLEWORTH_ROUTE_2} from './isleworthRoute2';
import {LOUGHBOROUGH_ROUTE_1} from './loughboroughRoute1';
import {LOUGHBOROUGH_ROUTE_2} from './loughboroughRoute2';
import {GILLINGHAM_ROUTE_1} from './gillinghamRoute1';
import {GILLINGHAM_ROUTE_2} from './gillinghamRoute2';
import {GILLINGHAM_ROUTE_3} from './gillinghamRoute3';
import {GILLINGHAM_ROUTE_4} from './gillinghamRoute4';
import {GRANTHAM_ROUTE_1} from './granthamRoute1';
import {GRANTHAM_ROUTE_2} from './granthamRoute2';
import {GRANTHAM_ROUTE_3} from './granthamRoute3';
import {GRANTHAM_ROUTE_4} from './granthamRoute4';
import {TOTTENHAM_ROUTE_1} from './tottenhamRoute1';
import {TOTTENHAM_ROUTE_2} from './tottenhamRoute2';
import {ENFIELD_ROUTE_1} from './enfieldRoute1';
import {ENFIELD_ROUTE_2} from './enfieldRoute2';
import {ENFIELD_ROUTE_3} from './enfieldRoute3';
import {ENFIELD_ROUTE_4} from './enfieldRoute4';
import {CHESTERFIELD_ROUTE_1} from './chesterfieldRoute1';
import {CHESTERFIELD_ROUTE_2} from './chesterfieldRoute2';
import {GARRETTS_GREEN_ROUTE_1} from './garrettsGreenRoute1';
import {GARRETTS_GREEN_ROUTE_2} from './garrettsGreenRoute2';
import {GARRETTS_GREEN_ROUTE_3} from './garrettsGreenRoute3';
import {GARRETTS_GREEN_ROUTE_4} from './garrettsGreenRoute4';
import {PEMBROKE_DOCK_ROUTE_1} from './pembrokeDockRoute1';
import {PEMBROKE_DOCK_ROUTE_2} from './pembrokeDockRoute2';
import {PEMBROKE_DOCK_ROUTE_3} from './pembrokeDockRoute3';
import {PEMBROKE_DOCK_ROUTE_4} from './pembrokeDockRoute4';
import {SOUTH_YARDLEY_ROUTE_1} from './southYardleyRoute1';
import {SOUTH_YARDLEY_ROUTE_2} from './southYardleyRoute2';
import {WOOD_GREEN_ROUTE_1} from './woodGreenRoute1';
import {WOOD_GREEN_ROUTE_2} from './woodGreenRoute2';
import {KETTERING_ROUTE_1} from './ketteringRoute1';
import {KETTERING_ROUTE_2} from './ketteringRoute2';
import {CARDIFF_LLANISHEN_ROUTE_1} from './cardiffLlanishenRoute1';
import {CARDIFF_LLANISHEN_ROUTE_2} from './cardiffLlanishenRoute2';
import {CARDIFF_LLANISHEN_ROUTE_3} from './cardiffLlanishenRoute3';
import {CARDIFF_LLANISHEN_ROUTE_4} from './cardiffLlanishenRoute4';
import {UPTON_ROUTE_1} from './uptonRoute1';
import {UPTON_ROUTE_2} from './uptonRoute2';
import {BLETCHLEY_ROUTE_1} from './bletchleyRoute1';
import {BLETCHLEY_ROUTE_2} from './bletchleyRoute2';
import {CHERTSEY_ROUTE_1} from './chertseyRoute1';
import {CHERTSEY_ROUTE_2} from './chertseyRoute2';
import {NORTHAMPTON_ROUTE_1} from './northamptonRoute1';
import {NORTHAMPTON_ROUTE_2} from './northamptonRoute2';
import {PRESTON_ROUTE_1} from './prestonRoute1';
import {PRESTON_ROUTE_2} from './prestonRoute2';
import {WEST_WICKHAM_ROUTE_1} from './westWickhamRoute1';
import {WEST_WICKHAM_ROUTE_2} from './westWickhamRoute2';
import {WEST_WICKHAM_ROUTE_3} from './westWickhamRoute3';
import {WEST_WICKHAM_ROUTE_4} from './westWickhamRoute4';
import {DERBY_ALVASTON_ROUTE_1} from './derbyAlvastonRoute1';
import {DERBY_ALVASTON_ROUTE_2} from './derbyAlvastonRoute2';
import {DERBY_ALVASTON_ROUTE_3} from './derbyAlvastonRoute3';
import {DURHAM_ROUTE_1} from './durhamRoute1';
import {DURHAM_ROUTE_2} from './durhamRoute2';
import {DURHAM_ROUTE_3} from './durhamRoute3';
import {HERNE_BAY_ROUTE_1} from './herneBayRoute1';
import {HERNE_BAY_ROUTE_2} from './herneBayRoute2';
import {PONTEFRACT_ROUTE_1} from './pontefractRoute1';
import {PONTEFRACT_ROUTE_2} from './pontefractRoute2';
import {SIDCUP_ROUTE_1} from './sidcupRoute1';
import {SIDCUP_ROUTE_2} from './sidcupRoute2';
import {BODMIN_ROUTE_1} from './bodminRoute1';
import {BODMIN_ROUTE_2} from './bodminRoute2';
import {BODMIN_ROUTE_3} from './bodminRoute3';
import {BODMIN_ROUTE_4} from './bodminRoute4';
import {COLCHESTER_ROUTE_1} from './colchesterRoute1';
import {COLCHESTER_ROUTE_2} from './colchesterRoute2';
import {LEEDS_OLD_FIRE_STATION_ROUTE_1} from './leedsOldFireStationRoute1';
import {LEEDS_OLD_FIRE_STATION_ROUTE_2} from './leedsOldFireStationRoute2';
import {WARRINGTON_ROUTE_1} from './warringtonRoute1';
import {WARRINGTON_ROUTE_2} from './warringtonRoute2';
import {BELVEDERE_ROUTE_1} from './belvedereRoute1';
import {BELVEDERE_ROUTE_2} from './belvedereRoute2';
import {WORKSOP_ROUTE_1} from './worksopRoute1';
import {WORKSOP_ROUTE_2} from './worksopRoute2';
import {STAFFORD_ROUTE_1} from './staffordRoute1';
import {STAFFORD_ROUTE_2} from './staffordRoute2';
import {TOLWORTH_ROUTE_1} from './tolworthRoute1';
import {TOLWORTH_ROUTE_2} from './tolworthRoute2';
import {TOLWORTH_ROUTE_3} from './tolworthRoute3';
import {TOLWORTH_ROUTE_4} from './tolworthRoute4';
import {CHADDERTON_ROUTE_1} from './chaddertonRoute1';
import {CHADDERTON_ROUTE_2} from './chaddertonRoute2';
import {BRISTOL_AVONMOUTH_ROUTE_1} from './bristolAvonmouthRoute1';
import {BRISTOL_AVONMOUTH_ROUTE_2} from './bristolAvonmouthRoute2';
import {BREDBURY_ROUTE_1} from './bredburyRoute1';
import {BREDBURY_ROUTE_2} from './bredburyRoute2';
import {LEICESTER_WIGSTON_ROUTE_1} from './leicesterWigstonRoute1';
import {LEICESTER_WIGSTON_ROUTE_2} from './leicesterWigstonRoute2';
import {BURTON_ON_TRENT_ROUTE_1} from './burtonOnTrentRoute1';
import {BURTON_ON_TRENT_ROUTE_2} from './burtonOnTrentRoute2';
import {STEVENAGE_ROUTE_1} from './stevenageRoute1';
import {STEVENAGE_ROUTE_2} from './stevenageRoute2';
import {GLASGOW_BAILLIESTON_ROUTE_1} from './glasgowBailliestonRoute1';
import {GLASGOW_BAILLIESTON_ROUTE_2} from './glasgowBailliestonRoute2';
import {HULL_ROUTE_1} from './hullRoute1';
import {HULL_ROUTE_2} from './hullRoute2';
import {BEDFORD_ROUTE_1} from './bedfordRoute1';
import {BEDFORD_ROUTE_2} from './bedfordRoute2';
import {AYLESBURY_ROUTE_1} from './aylesburyRoute1';
import {AYLESBURY_ROUTE_2} from './aylesburyRoute2';
import {FARNBOROUGH_ROUTE_1} from './farnboroughRoute1';
import {FARNBOROUGH_ROUTE_2} from './farnboroughRoute2';
import {ST_HELENS_ROUTE_1} from './stHelensRoute1';
import {ST_HELENS_ROUTE_2} from './stHelensRoute2';
import {CHICHESTER_ROUTE_1} from './chichesterRoute1';
import {CHICHESTER_ROUTE_2} from './chichesterRoute2';
import {KINGS_LYNN_ROUTE_1} from './kingsLynnRoute1';
import {KINGS_LYNN_ROUTE_2} from './kingsLynnRoute2';
import {TILBURY_ROUTE_1} from './tilburyRoute1';
import {TILBURY_ROUTE_2} from './tilburyRoute2';
import {WOLVERHAMPTON_ROUTE_1} from './wolverhamptonRoute1';
import {WOLVERHAMPTON_ROUTE_2} from './wolverhamptonRoute2';
import {KNARESBOROUGH_ROUTE_1} from './knaresboroughRoute1';
import {KNARESBOROUGH_ROUTE_2} from './knaresboroughRoute2';
import {NORRIS_GREEN_ROUTE_1} from './norrisGreenRoute1';
import {NORRIS_GREEN_ROUTE_2} from './norrisGreenRoute2';
import {CLACTON_ROUTE_1} from './clactonRoute1';
import {CLACTON_ROUTE_2} from './clactonRoute2';
import {SWINDON_ROUTE_1} from './swindonRoute1';
import {SWINDON_ROUTE_2} from './swindonRoute2';
import {BIRMINGHAM_KINGSTANDING_ROUTE_1} from './birminghamKingstandingRoute1';
import {BIRMINGHAM_KINGSTANDING_ROUTE_2} from './birminghamKingstandingRoute2';
import {BIRMINGHAM_KINGSTANDING_ROUTE_3} from './birminghamKingstandingRoute3';
import {BIRMINGHAM_KINGSTANDING_ROUTE_4} from './birminghamKingstandingRoute4';
import {GUILDFORD_ROUTE_1} from './guildfordRoute1';
import {GOODMAYES_ROUTE_1} from './goodmayesRoute1';
import {HUDDERSFIELD_ROUTE_1} from './huddersfieldRoute1';
import {HUDDERSFIELD_ROUTE_2} from './huddersfieldRoute2';
import {UXBRIDGE_ROUTE_1} from './uxbridgeRoute1';
import {ATHERTON_ROUTE_1} from './athertonRoute1';
import {ATHERTON_ROUTE_2} from './athertonRoute2';
import {UXBRIDGE_ROUTE_2} from './uxbridgeRoute2';
import {ABERDEEN_SOUTH_COVE_ROUTE_1} from './aberdeenSouthCoveRoute1';
import {ABERDEEN_SOUTH_COVE_ROUTE_2} from './aberdeenSouthCoveRoute2';
import {ABERDEEN_NORTH_ROUTE_1} from './aberdeenNorthRoute1';
import {EAST_KILBRIDE_ROUTE_1} from './eastKilbrideRoute1';
import {GREENOCK_ROUTE_1} from './greenockRoute1';
import {BRADFORD_HEATON_ROUTE_1} from './bradfordHeatonRoute1';
import {BRADFORD_THORNBURY_ROUTE_1} from './bradfordThornburyRoute1';
import {GREENFORD_HORSENDEN_LANE_ROUTE_1} from './greenfordHorsendenLaneRoute1';
import {SOUTHAMPTON_MAYBUSH_ROUTE_1} from './southamptonMaybushRoute1';
import {BOREHAMWOOD_LONDON_ROUTE_1} from './borehamwoodLondonRoute1';
import {GLASGOW_ANNIESLAND_ROUTE_1} from './glasgowAnnieslandRoute1';
import {LEICESTER_CANNOCK_STREET_ROUTE_1} from './leicesterCannockStreetRoute1';
import {PINNER_ROUTE_1} from './pinnerRoute1';
import {SHEFFIELD_HANDSWORTH_ROUTE_1} from './sheffieldHandsworthRoute1';
import {OXFORD_COWLEY_ROUTE_1} from './oxfordCowleyRoute1';
import {ROTHERHAM_ROUTE_1} from './rotherhamRoute1';
import {ERITH_LONDON_ROUTE_1} from './erithLondonRoute1';
import {LOWESTOFT_MOBBS_WAY_ROUTE_1} from './lowestoftMobbsWayRoute1';
import {MACCLESFIELD_ROUTE_1} from './macclesfieldRoute1';
import {GRANGEMOUTH_ROUTE_1} from './grangemouthRoute1';
import {HALIFAX_ROUTE_1} from './halifaxRoute1';
import {LETCHWORTH_ROUTE_1} from './letchworthRoute1';
import {KIRKCALDY_ROUTE_1} from './kirkcaldyRoute1';
import {SHREWSBURY_ROUTE_1} from './shrewsburyRoute1';
import {WESTON_SUPER_MARE_ROUTE_1} from './westonSuperMareRoute1';
import {WIDNES_ROUTE_1} from './widnesRoute1';
import {BASINGSTOKE_ROUTE_1} from './basingstokeRoute1';
import {NORTHWICH_ROUTE_1} from './northwichRoute1';
import {HASTINGS_ORE_ROUTE_1} from './hastingsOreRoute1';
import {INVERNESS_LONGMAN_DRIVE_ROUTE_1} from './invernessLongmanDriveRoute1';
import {DUMFRIES_ROUTE_1} from './dumfriesRoute1';
import {SCARBOROUGH_ROUTE_1} from './scarboroughRoute1';
import {BRIDLINGTON_ROUTE_1} from './bridlingtonRoute1';
import {COVENTRY_ROUTE_1} from './coventryRoute1';
import {DUDLEY_ROUTE_1} from './dudleyRoute1';
import {READING_ROUTE_1} from './readingRoute1';
import {NOTTINGHAM_COLWICK_ROUTE_1} from './nottinghamColwickRoute1';
import {NORWICH_PEACHMAN_WAY_ROUTE_1} from './norwichPeachmanWayRoute1';
import {SOUTHALL_LONDON_ROUTE_1} from './southallLondonRoute1';
import {WANSTEAD_ROUTE_1} from './wansteadRoute1';
import {MILL_HILL_LONDON_ROUTE_1} from './millHillLondonRoute1';
import {FEATHERSTONE_ROUTE_1} from './featherstoneRoute1';
import {CAMBRIDGE_BROOKMOUNT_COURT_ROUTE_1} from './cambridgeBrookmountCourtRoute1';
import {CHINGFORD_LONDON_ROUTE_1} from './chingfordLondonRoute1';
import {HORSFORTH_ROUTE_1} from './horsforthRoute1';
import {BOLTON_MANCHESTER_ROUTE_1} from './boltonManchesterRoute1';
import {PORTSMOUTH_ROUTE_1} from './portsmouthRoute1';
import {BURGESS_HILL_ROUTE_1} from './burgessHillRoute1';
import {PETERBOROUGH_ROUTE_1} from './peterboroughRoute1';
import {WARWICK_WEDGENOCK_HOUSE_ROUTE_1} from './warwickWedgenockHouseRoute1';
import {BROMLEY_LONDON_ROUTE_1} from './bromleyLondonRoute1';
import {CHEETHAM_HILL_MANCHESTER_ROUTE_1} from './cheethamHillManchesterRoute1';
import {IPSWICH_ROUTE_1} from './ipswichRoute1';
import {WORCESTER_ROUTE_1} from './worcesterRoute1';
import {ROCHDALE_MANCHESTER_ROUTE_1} from './rochdaleManchesterRoute1';
import {BARNET_LONDON_ROUTE_1} from './barnetLondonRoute1';
import {BIRMINGHAM_SHIRLEY_ROUTE_1} from './birminghamShirleyRoute1';
import {MIDDLESBROUGH_ROUTE_1} from './middlesbroughRoute1';
import {BLACKBURN_WITH_DARWEN_ROUTE_1} from './blackburnWithDarwenRoute1';
import {LICHFIELD_ROUTE_1} from './lichfieldRoute1';
import {BIRMINGHAM_KINGS_HEATH_ROUTE_1} from './birminghamKingsHeathRoute1';
import {BURY_ST_EDMUNDS_ROUTE_1} from './buryStEdmundsRoute1';
import {WEDNESBURY_ROUTE_1} from './wednesburyRoute1';
import {LUTON_ROUTE_1} from './lutonRoute1';
import {BANBURY_ROUTE_1} from './banburyRoute1';
import {BURY_MANCHESTER_ROUTE_1} from './buryManchesterRoute1';
import {GOSFORTH_ROUTE_1} from './gosforthRoute1';
import {SALE_ROUTE_1} from './saleRoute1';
import {PLYMOUTH_ROUTE_1} from './plymouthRoute1';
import {WATFORD_ROUTE_1} from './watfordRoute1';
import {ABERYSTWYTH_PARK_AVENUE_ROUTE_1} from './aberystwythParkAvenueRoute1';
import {SLOUGH_LONDON_ROUTE_1} from './sloughLondonRoute1';
import {BRISTOL_KINGSWOOD_ROUTE_1} from './bristolKingswoodRoute1';
import {LEE_ON_THE_SOLENT_ROUTE_1} from './leeOnTheSolentRoute1';
import {SWANSEA_ROUTE_1} from './swanseaRoute1';
import {NOTTINGHAM_CHILWELL_ROUTE_1} from './nottinghamChilwellRoute1';
import {LANARK_ROUTE_1} from './lanarkRoute1';
import {BIRMINGHAM_COCKS_MOORS_WOODS_ROUTE_1} from './birminghamCocksMoorsWoodsRoute1';
import {LEEDS_COLTON_MILL_ROUTE_1} from './leedsColtonMillRoute1';
import {MEDWAY_AMBLEY_ROAD_ROUTE_1} from './medwayAmbleyRoadRoute1';
import {ASHFORD_LONDON_MIDDLESEX_ROUTE_1} from './ashfordLondonMiddlesexRoute1';
import {PITLOCHRY_ROUTE_1} from './pitlochryRoute1';
import {ROTHESAY_ROUTE_1} from './rothesayRoute1';
import {BRODICK_ISLE_OF_ARRAN_ROUTE_1} from './brodickIsleOfArranRoute1';
import {ISLAY_ISLAND_ROUTE_1} from './islayIslandRoute1';
import {ISLE_OF_SKYE_BROADFORD_ROUTE_1} from './isleOfSkyeBroadfordRoute1';
import {LAIRG_ROUTE_1} from './lairgRoute1';
import {BALLACHULISH_ROUTE_1} from './ballachulishRoute1';
import {GATESHEAD_ROUTE_1} from './gatesheadRoute1';
import {CHESTER_ROUTE_1} from './chesterRoute1';
import {CRAWLEY_ROUTE_1} from './crawleyRoute1';
import {DONCASTER_ROUTE_1} from './doncasterRoute1';
import {EDINBURGH_MUSSELBURGH_ROUTE_1} from './edinburghMusselburghRoute1';
import {WORTHING_ROUTE_1} from './worthingRoute1';
import {BARNSLEY_ROUTE_1} from './barnsleyRoute1';
import {WAKEFIELD_ROUTE_1} from './wakefieldRoute1';
import {CHIPPENHAM_ROUTE_1} from './chippenhamRoute1';
import {LEIGHTON_BUZZARD_STANBRIDGE_ROAD_ROUTE_1} from './leightonBuzzardStanbridgeRoadRoute1';
import {EDINBURGH_CURRIE_ROUTE_1} from './edinburghCurrieRoute1';
import {SOUTHPORT_LIVERPOOL_ROUTE_1} from './southportLiverpoolRoute1';
import {RUGBY_ROUTE_1} from './rugbyRoute1';
import {YORK_ROUTE_1} from './yorkRoute1';
import {NEWPORT_GWENT_ROUTE_1} from './newportGwentRoute1';
import {STOKE_ON_TRENT_NEWCASTLE_UNDER_LYME_ROUTE_1} from './stokeOnTrentNewcastleUnderLymeRoute1';
import {SPEKE_LIVERPOOL_ROUTE_1} from './spekeLiverpoolRoute1';
import {TAUNTON_ROUTE_1} from './tauntonRoute1';
import {BRIDGEND_ROUTE_1} from './bridgendRoute1';
import {ST_ALBANS_ROUTE_1} from './stAlbansRoute1';
import {DARLINGTON_ROUTE_1} from './darlingtonRoute1';
import {BISHOPS_STORTFORD_ROUTE_1} from './bishopsStortfordRoute1';
import {GLASGOW_SHIELDHALL_ROUTE_1} from './glasgowShieldhallRoute1';
import {AIRDRIE_ROUTE_1} from './airdrieRoute1';
import {NUNEATON_ROUTE_1} from './nuneatonRoute1';
import {CHELTENHAM_ROUTE_1} from './cheltenhamRoute1';
import {BLYTH_ROUTE_1} from './blythRoute1';
import {STOKE_ON_TRENT_COBRIDGE_ROUTE_1} from './stokeOnTrentCobridgeRoute1';
import {GLOUCESTER_ROUTE_1} from './gloucesterRoute1';
import {NELSON_ROUTE_1} from './nelsonRoute1';
import {LINCOLN_ROUTE_1} from './lincolnRoute1';
import {MAIDSTONE_ROUTE_1} from './maidstoneRoute1';
import {HORNCHURCH_LONDON_ROUTE_1} from './hornchurchLondonRoute1';
import {YEADING_LONDON_ROUTE_1} from './yeadingLondonRoute1';
import {BLACKPOOL_ROUTE_1} from './blackpoolRoute1';
import {NEWTON_ABBOT_ROUTE_1} from './newtonAbbotRoute1';
import {LOUGHTON_LONDON_ROUTE_1} from './loughtonLondonRoute1';
import {CAMBORNE_ROUTE_1} from './camborneRoute1';
import {DUNDEE_ROUTE_1} from './dundeeRoute1';
import {SCUNTHORPE_ROUTE_1} from './scunthorpeRoute1';
import {EASTBOURNE_ROUTE_1} from './eastbourneRoute1';
import {HAMILTON_ROUTE_1} from './hamiltonRoute1';
import {IRVINE_ROUTE_1} from './irvineRoute1';
import {CHORLEY_ROUTE_1} from './chorleyRoute1';
import {GRIMSBY_COLDWATER_ROUTE_1} from './grimsbyColdwaterRoute1';
import {YEOVIL_ROUTE_1} from './yeovilRoute1';
import {HARTLEPOOL_ROUTE_1} from './hartlepoolRoute1';
import {TELFORD_ROUTE_1} from './telfordRoute1';
import {WEST_DIDSBURY_ROUTE_1} from './westDidsburyRoute1';
import {PERTH_ARRAN_ROAD_ROUTE_1} from './perthArranRoadRoute1';
import {TROWBRIDGE_ROUTE_1} from './trowbridgeRoute1';
import {MELTON_MOWBRAY_ROUTE_1} from './meltonMowbrayRoute1';
import {NORTHALLERTON_ROUTE_1} from './northallertonRoute1';
import {GALASHIELS_ROUTE_1} from './galashielsRoute1';
import {ELGIN_ROUTE_1} from './elginRoute1';
import {CREWE_ROUTE_1} from './creweRoute1';
import {HECKMONDWIKE_ROUTE_1} from './heckmondwikeRoute1';
import {DORCHESTER_ROUTE_1} from './dorchesterRoute1';
import {LIVINGSTON_ROUTE_1} from './livingstonRoute1';
import {BOSTON_ROUTE_1} from './bostonRoute1';
import {DUNFERMLINE_VINE_ROUTE_1} from './dunfermlineVineRoute1';
import {FOLKESTONE_ROUTE_1} from './folkestoneRoute1';
import {STIRLING_ROUTE_1} from './stirlingRoute1';
import {WREXHAM_ROUTE_1} from './wrexhamRoute1';
import {HIGH_WYCOMBE_ROUTE_1} from './highWycombeRoute1';
import {NEWPORT_ISLE_OF_WIGHT_ROUTE_1} from './newportIsleOfWightRoute1';
import {STEETON_ROUTE_1} from './steetonRoute1';
import {WINCHESTER_ROUTE_1} from './winchesterRoute1';
import {HEYSHAM_ROUTE_1} from './heyshamRoute1';
import {MERTHYR_TYDFIL_ROUTE_1} from './merthyrTydfilRoute1';
import {CARLISLE_ROUTE_1} from './carlisleRoute1';
import {BARNSTAPLE_ROUTE_1} from './barnstapleRoute1';
import {LUDLOW_ROUTE_1} from './ludlowRoute1';
import {SKIPTON_ROUTE_1} from './skiptonRoute1';
import {TUNBRIDGE_WELLS_ROUTE_1} from './tunbridgeWellsRoute1';
import {BASILDON_ROUTE_1} from './basildonRoute1';
import {SOUTHEND_ON_SEA_ROUTE_1} from './southendOnSeaRoute1';
import {REDDITCH_ROUTE_1} from './redditchRoute1';
import {ABERGAVENNY_ROUTE_1} from './abergavennyRoute1';
import {BISHOPBRIGGS_ROUTE_1} from './bishopbriggsRoute1';
import {EXETER_ROUTE_1} from './exeterRoute1';
import {POOLE_ROUTE_1} from './pooleRoute1';
import {LLANTRISANT_ROUTE_1} from './llantrisantRoute1';
import {SEVENOAKS_ROUTE_1} from './sevenoaksRoute1';
import {SUNDERLAND_ROUTE_1} from './sunderlandRoute1';
import {ASHFIELD_ROUTE_1} from './ashfieldRoute1';
import {REDHILL_AERODROME_ROUTE_1} from './redhillAerodromeRoute1';
import {DOWNPATRICK_ROUTE_1} from './downpatrickRoute1';
import {NEWRY_ROUTE_1} from './newryRoute1';
import {BALLYMENA_ROUTE_1} from './ballymenaRoute1';
import {BELFAST_ROUTE_1} from './belfastRoute1';
import {NEWTOWNARDS_ROUTE_1} from './newtownardsRoute1';
import {LARNE_ROUTE_1} from './larneRoute1';
import {ENNISKILLEN_ROUTE_1} from './enniskillenRoute1';
import {OMAGH_ROUTE_1} from './omaghRoute1';
import {CRAIGAVON_ROUTE_1} from './craigavonRoute1';
import {COOKSTOWN_ROUTE_1} from './cookstownRoute1';
import {ARMAGH_ROUTE_1} from './armaghRoute1';
import {ASHFORD_KENT_ROUTE_1} from './ashfordKentRoute1';
import {HINCKLEY_ROUTE_1} from './hinckleyRoute1';
import {BUXTON_ROUTE_1} from './buxtonRoute1';
import {HEREFORD_ROUTE_1} from './herefordRoute1';
import {RHYL_ROUTE_1} from './rhylRoute1';
import {CANTERBURY_ROUTE_1} from './canterburyRoute1';
import {KENDAL_OXENHOLME_ROAD_ROUTE_1} from './kendalOxenholmeRoadRoute1';
import {SKEGNESS_ROUTE_1} from './skegnessRoute1';
import {AYR_ROUTE_1} from './ayrRoute1';
import {NEWTOWN_ROUTE_1} from './newtownRoute1';
import {OSWESTRY_ROUTE_1} from './oswestryRoute1';
import {BARROW_IN_FURNESS_ROUTE_1} from './barrowInFurnessRoute1';
import {HADDINGTON_ROUTE_1} from './haddingtonRoute1';
import {CARMARTHEN_ROUTE_1} from './carmarthenRoute1';
import {DUMBARTON_ROUTE_1} from './dumbartonRoute1';
import {BANGOR_ROUTE_1} from './bangorRoute1';
import {LLANELLI_ROUTE_1} from './llanelliRoute1';
import {BRECON_ROUTE_1} from './breconRoute1';
import {PWLLHELI_ROUTE_1} from './pwllheliRoute1';
import {CUMNOCK_ROUTE_1} from './cumnockRoute1';
import {WELLINGBOROUGH_ROUTE_1} from './wellingboroughRoute1';
import {BALA_ROUTE_1} from './balaRoute1';
import {PENZANCE_ROUTE_1} from './penzanceRoute1';
import {CARDIGAN_ROUTE_1} from './cardiganRoute1';
import {CASTLE_DOUGLAS_ROUTE_1} from './castleDouglasRoute1';
import {MONMOUTH_ROUTE_1} from './monmouthRoute1';
import {WALLASEY_ROUTE_1} from './wallaseyRoute1';
import {FRASERBURGH_ROUTE_1} from './fraserburghRoute1';
import {HEXHAM_ROUTE_1} from './hexhamRoute1';
import {ALNESS_ROUTE_1} from './alnessRoute1';
import {PEEBLES_ROUTE_1} from './peeblesRoute1';
import {MALTON_ROUTE_1} from './maltonRoute1';
import {LOUTH_ROUTE_1} from './louthRoute1';
import {MONTROSE_ROUTE_1} from './montroseRoute1';
import {BERWICK_ON_TWEED_ROUTE_1} from './berwickOnTweedRoute1';
import {WHITBY_ROUTE_1} from './whitbyRoute1';
import {PETERHEAD_ROUTE_1} from './peterheadRoute1';
import {ALNWICK_ROUTE_1} from './alnwickRoute1';
import {INVERURIE_ROUTE_1} from './inverurieRoute1';
import {LERWICK_ROUTE_1} from './lerwickRoute1';
import {HAWICK_ROUTE_1} from './hawickRoute1';
import {KELSO_ROUTE_1} from './kelsoRoute1';
import {STORNOWAY_ROUTE_1} from './stornowayRoute1';
import {FORFAR_ROUTE_1} from './forfarRoute1';
import {ORKNEY_ROUTE_1} from './orkneyRoute1';
import {FORT_WILLIAM_ROUTE_1} from './fortWilliamRoute1';
import {ARBROATH_ROUTE_1} from './arbroathRoute1';
import {OBAN_ROUTE_1} from './obanRoute1';
import {BUCKIE_ROUTE_1} from './buckieRoute1';
import {BANFF_ROUTE_1} from './banffRoute1';
import {GIRVAN_ROUTE_1} from './girvanRoute1';
import {WICK_ROUTE_1} from './wickRoute1';
import {HUNTLY_ROUTE_1} from './huntlyRoute1';
import {STRANRAER_ROUTE_1} from './stranraerRoute1';
import {NEWTON_STEWART_ROUTE_1} from './newtonStewartRoute1';
import {DUNOON_ROUTE_1} from './dunoonRoute1';
import {GRANTOWN_ON_SPEY_ROUTE_1} from './grantownOnSpeyRoute1';
import {THURSO_ROUTE_1} from './thursoRoute1';
import {BALLATER_ROUTE_1} from './ballaterRoute1';
import {LOCHGILPHEAD_ROUTE_1} from './lochgilpheadRoute1';
import {CALLANDER_ROUTE_1} from './callanderRoute1';
import {ISLE_OF_SKYE_PORTREE_ROUTE_1} from './isleOfSkyePortreeRoute1';
import {DUNS_ROUTE_1} from './dunsRoute1';
import {KINGUSSIE_ROUTE_1} from './kingussieRoute1';
import {CRIEFF_ROUTE_1} from './crieffRoute1';
import {CAMPBELTOWN_ROUTE_1} from './campbeltownRoute1';
import {GOLSPIE_ROUTE_1} from './golspieRoute1';
import {INVERARAY_ROUTE_1} from './inverarayRoute1';
import {MALLAIG_ROUTE_1} from './mallaigRoute1';
import {ULLAPOOL_ROUTE_1} from './ullapoolRoute1';
import {ABERFELDY_ROUTE_1} from './aberfeldyRoute1';
import {ISLES_OF_SCILLY_ROUTE_1} from './islesOfScillyRoute1';
import {BARRA_ROUTE_1} from './barraRoute1';
import {BARRY_ROUTE_1} from './barryRoute1';
import {PAISLEY_ROUTE_1} from './paisleyRoute1';

/** The routes as written, before the owner's rules (tools that read what was authored). */
export const AUTHORED_ROUTES:readonly DecisionRoute[]=[BRENTWOOD_ROUTE_1,BRENTWOOD_ROUTE_2,BRENTWOOD_ROUTE_3,BRENTWOOD_ROUTE_4,
  CHELMSFORD_ROUTE_1,CHELMSFORD_ROUTE_2,CHELMSFORD_ROUTE_3,CHELMSFORD_ROUTE_4,
  SALISBURY_ROUTE_1,SALISBURY_ROUTE_2,
  MORDEN_ROUTE_1,MORDEN_ROUTE_2,
  SHEFFIELD_MIDDLEWOOD_ROUTE_1,SHEFFIELD_MIDDLEWOOD_ROUTE_2,
  LOUGHBOROUGH_ROUTE_1,LOUGHBOROUGH_ROUTE_2,
  ISLEWORTH_ROUTE_1,ISLEWORTH_ROUTE_2,
  GILLINGHAM_ROUTE_1,GILLINGHAM_ROUTE_2,GILLINGHAM_ROUTE_3,GILLINGHAM_ROUTE_4,
  HENDON_ROUTE_1,HENDON_ROUTE_2,
  GRANTHAM_ROUTE_1,GRANTHAM_ROUTE_2,GRANTHAM_ROUTE_3,GRANTHAM_ROUTE_4,
  CHESTERFIELD_ROUTE_1,CHESTERFIELD_ROUTE_2,
  ENFIELD_ROUTE_1,ENFIELD_ROUTE_2,ENFIELD_ROUTE_3,ENFIELD_ROUTE_4,
  GARRETTS_GREEN_ROUTE_1,GARRETTS_GREEN_ROUTE_2,GARRETTS_GREEN_ROUTE_3,GARRETTS_GREEN_ROUTE_4,
  TOTTENHAM_ROUTE_1,TOTTENHAM_ROUTE_2,
  PEMBROKE_DOCK_ROUTE_1,PEMBROKE_DOCK_ROUTE_2,PEMBROKE_DOCK_ROUTE_3,PEMBROKE_DOCK_ROUTE_4,
  SOUTH_YARDLEY_ROUTE_1,SOUTH_YARDLEY_ROUTE_2,
  WOOD_GREEN_ROUTE_1,WOOD_GREEN_ROUTE_2,
  KETTERING_ROUTE_1,KETTERING_ROUTE_2,
  CARDIFF_LLANISHEN_ROUTE_1,CARDIFF_LLANISHEN_ROUTE_2,CARDIFF_LLANISHEN_ROUTE_3,CARDIFF_LLANISHEN_ROUTE_4,
  UPTON_ROUTE_1,UPTON_ROUTE_2,
  BLETCHLEY_ROUTE_1,BLETCHLEY_ROUTE_2,
  CHERTSEY_ROUTE_1,CHERTSEY_ROUTE_2,
  NORTHAMPTON_ROUTE_1,NORTHAMPTON_ROUTE_2,
  PRESTON_ROUTE_1,PRESTON_ROUTE_2,
  WEST_WICKHAM_ROUTE_1,WEST_WICKHAM_ROUTE_2,WEST_WICKHAM_ROUTE_3,WEST_WICKHAM_ROUTE_4,
  DERBY_ALVASTON_ROUTE_1,DERBY_ALVASTON_ROUTE_2,DERBY_ALVASTON_ROUTE_3,
  DURHAM_ROUTE_1,DURHAM_ROUTE_2,DURHAM_ROUTE_3,
  HERNE_BAY_ROUTE_1,HERNE_BAY_ROUTE_2,
  PONTEFRACT_ROUTE_1,PONTEFRACT_ROUTE_2,
  SIDCUP_ROUTE_1,SIDCUP_ROUTE_2,
  BODMIN_ROUTE_1,BODMIN_ROUTE_2,BODMIN_ROUTE_3,BODMIN_ROUTE_4,
  COLCHESTER_ROUTE_1,COLCHESTER_ROUTE_2,
  LEEDS_OLD_FIRE_STATION_ROUTE_1,LEEDS_OLD_FIRE_STATION_ROUTE_2,
  WARRINGTON_ROUTE_1,WARRINGTON_ROUTE_2,
  BELVEDERE_ROUTE_1,BELVEDERE_ROUTE_2,
  WORKSOP_ROUTE_1,WORKSOP_ROUTE_2,
  STAFFORD_ROUTE_1,STAFFORD_ROUTE_2,
  TOLWORTH_ROUTE_1,TOLWORTH_ROUTE_2,TOLWORTH_ROUTE_3,TOLWORTH_ROUTE_4,
  CHADDERTON_ROUTE_1,CHADDERTON_ROUTE_2,
  BRISTOL_AVONMOUTH_ROUTE_1,BRISTOL_AVONMOUTH_ROUTE_2,
  BREDBURY_ROUTE_1,BREDBURY_ROUTE_2,
  LEICESTER_WIGSTON_ROUTE_1,LEICESTER_WIGSTON_ROUTE_2,
  BURTON_ON_TRENT_ROUTE_1,BURTON_ON_TRENT_ROUTE_2,STEVENAGE_ROUTE_1,STEVENAGE_ROUTE_2,GLASGOW_BAILLIESTON_ROUTE_1,GLASGOW_BAILLIESTON_ROUTE_2,
  HULL_ROUTE_1,HULL_ROUTE_2,
  BEDFORD_ROUTE_1,BEDFORD_ROUTE_2,
  AYLESBURY_ROUTE_1,AYLESBURY_ROUTE_2,
  FARNBOROUGH_ROUTE_1,FARNBOROUGH_ROUTE_2,ST_HELENS_ROUTE_1,ST_HELENS_ROUTE_2,
  CHICHESTER_ROUTE_1,CHICHESTER_ROUTE_2,
  KINGS_LYNN_ROUTE_1,KINGS_LYNN_ROUTE_2,
  TILBURY_ROUTE_1,TILBURY_ROUTE_2,
  WOLVERHAMPTON_ROUTE_1,WOLVERHAMPTON_ROUTE_2,
  KNARESBOROUGH_ROUTE_1,KNARESBOROUGH_ROUTE_2,
  NORRIS_GREEN_ROUTE_1,NORRIS_GREEN_ROUTE_2,
  BIRMINGHAM_KINGSTANDING_ROUTE_1,BIRMINGHAM_KINGSTANDING_ROUTE_2,BIRMINGHAM_KINGSTANDING_ROUTE_3,BIRMINGHAM_KINGSTANDING_ROUTE_4,
  CLACTON_ROUTE_1,CLACTON_ROUTE_2,
  SWINDON_ROUTE_1,SWINDON_ROUTE_2,
  GUILDFORD_ROUTE_1,GOODMAYES_ROUTE_1,
  PAISLEY_ROUTE_1,
  BALLACHULISH_ROUTE_1,
  LAIRG_ROUTE_1,
  ISLE_OF_SKYE_BROADFORD_ROUTE_1,
  ISLAY_ISLAND_ROUTE_1,
  BRODICK_ISLE_OF_ARRAN_ROUTE_1,
  ROTHESAY_ROUTE_1,
  PITLOCHRY_ROUTE_1,
  ASHFORD_LONDON_MIDDLESEX_ROUTE_1,
  MEDWAY_AMBLEY_ROAD_ROUTE_1,
  LEEDS_COLTON_MILL_ROUTE_1,
  BIRMINGHAM_COCKS_MOORS_WOODS_ROUTE_1,
  LANARK_ROUTE_1,
  NOTTINGHAM_CHILWELL_ROUTE_1,
  SWANSEA_ROUTE_1,
  LEE_ON_THE_SOLENT_ROUTE_1,
  BRISTOL_KINGSWOOD_ROUTE_1,
  SLOUGH_LONDON_ROUTE_1,
  ABERYSTWYTH_PARK_AVENUE_ROUTE_1,
  WATFORD_ROUTE_1,
  GOSFORTH_ROUTE_1,SALE_ROUTE_1,
  PLYMOUTH_ROUTE_1,
  DARLINGTON_ROUTE_1,BISHOPS_STORTFORD_ROUTE_1,GLASGOW_SHIELDHALL_ROUTE_1,AIRDRIE_ROUTE_1,NUNEATON_ROUTE_1,
  STOKE_ON_TRENT_NEWCASTLE_UNDER_LYME_ROUTE_1,SPEKE_LIVERPOOL_ROUTE_1,TAUNTON_ROUTE_1,BRIDGEND_ROUTE_1,ST_ALBANS_ROUTE_1,
  EDINBURGH_CURRIE_ROUTE_1,SOUTHPORT_LIVERPOOL_ROUTE_1,RUGBY_ROUTE_1,YORK_ROUTE_1,NEWPORT_GWENT_ROUTE_1,
  WORTHING_ROUTE_1,BARNSLEY_ROUTE_1,WAKEFIELD_ROUTE_1,CHIPPENHAM_ROUTE_1,LEIGHTON_BUZZARD_STANBRIDGE_ROAD_ROUTE_1,
  GATESHEAD_ROUTE_1,CHESTER_ROUTE_1,CRAWLEY_ROUTE_1,DONCASTER_ROUTE_1,EDINBURGH_MUSSELBURGH_ROUTE_1,
  CHORLEY_ROUTE_1,GRIMSBY_COLDWATER_ROUTE_1,YEOVIL_ROUTE_1,HARTLEPOOL_ROUTE_1,TELFORD_ROUTE_1,
  DUNDEE_ROUTE_1,SCUNTHORPE_ROUTE_1,EASTBOURNE_ROUTE_1,HAMILTON_ROUTE_1,IRVINE_ROUTE_1,
  YEADING_LONDON_ROUTE_1,BLACKPOOL_ROUTE_1,NEWTON_ABBOT_ROUTE_1,LOUGHTON_LONDON_ROUTE_1,CAMBORNE_ROUTE_1,
  GLOUCESTER_ROUTE_1,NELSON_ROUTE_1,LINCOLN_ROUTE_1,MAIDSTONE_ROUTE_1,HORNCHURCH_LONDON_ROUTE_1,
  CHELTENHAM_ROUTE_1,BLYTH_ROUTE_1,STOKE_ON_TRENT_COBRIDGE_ROUTE_1,
  HEYSHAM_ROUTE_1,MERTHYR_TYDFIL_ROUTE_1,CARLISLE_ROUTE_1,BARNSTAPLE_ROUTE_1,LUDLOW_ROUTE_1,SKIPTON_ROUTE_1,
  WREXHAM_ROUTE_1,HIGH_WYCOMBE_ROUTE_1,NEWPORT_ISLE_OF_WIGHT_ROUTE_1,STEETON_ROUTE_1,WINCHESTER_ROUTE_1,
  LIVINGSTON_ROUTE_1,BOSTON_ROUTE_1,DUNFERMLINE_VINE_ROUTE_1,FOLKESTONE_ROUTE_1,STIRLING_ROUTE_1,
  GALASHIELS_ROUTE_1,ELGIN_ROUTE_1,CREWE_ROUTE_1,HECKMONDWIKE_ROUTE_1,DORCHESTER_ROUTE_1,
  WEST_DIDSBURY_ROUTE_1,PERTH_ARRAN_ROAD_ROUTE_1,TROWBRIDGE_ROUTE_1,MELTON_MOWBRAY_ROUTE_1,NORTHALLERTON_ROUTE_1,
  ARMAGH_ROUTE_1,COOKSTOWN_ROUTE_1,CRAIGAVON_ROUTE_1,OMAGH_ROUTE_1,ENNISKILLEN_ROUTE_1,LARNE_ROUTE_1,NEWTOWNARDS_ROUTE_1,BELFAST_ROUTE_1,BALLYMENA_ROUTE_1,NEWRY_ROUTE_1,DOWNPATRICK_ROUTE_1,REDHILL_AERODROME_ROUTE_1,ASHFIELD_ROUTE_1,SUNDERLAND_ROUTE_1,SEVENOAKS_ROUTE_1,LLANTRISANT_ROUTE_1,POOLE_ROUTE_1,EXETER_ROUTE_1,BISHOPBRIGGS_ROUTE_1,
  TUNBRIDGE_WELLS_ROUTE_1,BASILDON_ROUTE_1,SOUTHEND_ON_SEA_ROUTE_1,REDDITCH_ROUTE_1,ABERGAVENNY_ROUTE_1,
  FEATHERSTONE_ROUTE_1,CAMBRIDGE_BROOKMOUNT_COURT_ROUTE_1,CHINGFORD_LONDON_ROUTE_1,HORSFORTH_ROUTE_1,BOLTON_MANCHESTER_ROUTE_1,PORTSMOUTH_ROUTE_1,BURGESS_HILL_ROUTE_1,PETERBOROUGH_ROUTE_1,WARWICK_WEDGENOCK_HOUSE_ROUTE_1,BROMLEY_LONDON_ROUTE_1,CHEETHAM_HILL_MANCHESTER_ROUTE_1,IPSWICH_ROUTE_1,WORCESTER_ROUTE_1,ROCHDALE_MANCHESTER_ROUTE_1,BARNET_LONDON_ROUTE_1,BIRMINGHAM_SHIRLEY_ROUTE_1,MIDDLESBROUGH_ROUTE_1,BLACKBURN_WITH_DARWEN_ROUTE_1,LICHFIELD_ROUTE_1,BIRMINGHAM_KINGS_HEATH_ROUTE_1,BURY_ST_EDMUNDS_ROUTE_1,WEDNESBURY_ROUTE_1,LUTON_ROUTE_1,BANBURY_ROUTE_1,BURY_MANCHESTER_ROUTE_1,
  SOUTHALL_LONDON_ROUTE_1,WANSTEAD_ROUTE_1,MILL_HILL_LONDON_ROUTE_1,
  COVENTRY_ROUTE_1,DUDLEY_ROUTE_1,READING_ROUTE_1,NOTTINGHAM_COLWICK_ROUTE_1,NORWICH_PEACHMAN_WAY_ROUTE_1,
  SHEFFIELD_HANDSWORTH_ROUTE_1,OXFORD_COWLEY_ROUTE_1,ROTHERHAM_ROUTE_1,ERITH_LONDON_ROUTE_1,LOWESTOFT_MOBBS_WAY_ROUTE_1,MACCLESFIELD_ROUTE_1,GRANGEMOUTH_ROUTE_1,HALIFAX_ROUTE_1,LETCHWORTH_ROUTE_1,KIRKCALDY_ROUTE_1,SHREWSBURY_ROUTE_1,WESTON_SUPER_MARE_ROUTE_1,WIDNES_ROUTE_1,BASINGSTOKE_ROUTE_1,NORTHWICH_ROUTE_1,HASTINGS_ORE_ROUTE_1,INVERNESS_LONGMAN_DRIVE_ROUTE_1,DUMFRIES_ROUTE_1,SCARBOROUGH_ROUTE_1,BRIDLINGTON_ROUTE_1,
  BRADFORD_HEATON_ROUTE_1,BRADFORD_THORNBURY_ROUTE_1,GREENFORD_HORSENDEN_LANE_ROUTE_1,SOUTHAMPTON_MAYBUSH_ROUTE_1,BOREHAMWOOD_LONDON_ROUTE_1,GLASGOW_ANNIESLAND_ROUTE_1,LEICESTER_CANNOCK_STREET_ROUTE_1,PINNER_ROUTE_1,
  HUDDERSFIELD_ROUTE_1,HUDDERSFIELD_ROUTE_2,
  UXBRIDGE_ROUTE_1,UXBRIDGE_ROUTE_2,
  ABERDEEN_SOUTH_COVE_ROUTE_1,ABERDEEN_SOUTH_COVE_ROUTE_2,
  ABERDEEN_NORTH_ROUTE_1,
  ATHERTON_ROUTE_1,ATHERTON_ROUTE_2,
  GREENOCK_ROUTE_1,EAST_KILBRIDE_ROUTE_1,
  ASHFORD_KENT_ROUTE_1,
  HINCKLEY_ROUTE_1,
  BUXTON_ROUTE_1,
  HEREFORD_ROUTE_1,
  RHYL_ROUTE_1,
  CANTERBURY_ROUTE_1,
  KENDAL_OXENHOLME_ROAD_ROUTE_1,
  SKEGNESS_ROUTE_1,
  AYR_ROUTE_1,
  NEWTOWN_ROUTE_1,
  OSWESTRY_ROUTE_1,
  BARROW_IN_FURNESS_ROUTE_1,
  HADDINGTON_ROUTE_1,
  CARMARTHEN_ROUTE_1,
  DUMBARTON_ROUTE_1,
  BANGOR_ROUTE_1,
  LLANELLI_ROUTE_1,
  BRECON_ROUTE_1,
  PWLLHELI_ROUTE_1,
  CUMNOCK_ROUTE_1,
  WELLINGBOROUGH_ROUTE_1,
  BALA_ROUTE_1,
  PENZANCE_ROUTE_1,
  CARDIGAN_ROUTE_1,
  CASTLE_DOUGLAS_ROUTE_1,
  MONMOUTH_ROUTE_1,
  WALLASEY_ROUTE_1,
  FRASERBURGH_ROUTE_1,
  HEXHAM_ROUTE_1,
  ALNESS_ROUTE_1,
  PEEBLES_ROUTE_1,
  MALTON_ROUTE_1,
  LOUTH_ROUTE_1,
  MONTROSE_ROUTE_1,
  BERWICK_ON_TWEED_ROUTE_1,
  WHITBY_ROUTE_1,
  PETERHEAD_ROUTE_1,
  ALNWICK_ROUTE_1,
  INVERURIE_ROUTE_1,
  LERWICK_ROUTE_1,
  HAWICK_ROUTE_1,
  KELSO_ROUTE_1,
  STORNOWAY_ROUTE_1,
  FORFAR_ROUTE_1,
  ORKNEY_ROUTE_1,
  FORT_WILLIAM_ROUTE_1,
  ARBROATH_ROUTE_1,
  OBAN_ROUTE_1,
  BUCKIE_ROUTE_1,
  BANFF_ROUTE_1,
  GIRVAN_ROUTE_1,
  WICK_ROUTE_1,
  HUNTLY_ROUTE_1,
  STRANRAER_ROUTE_1,
  NEWTON_STEWART_ROUTE_1,
  DUNOON_ROUTE_1,
  GRANTOWN_ON_SPEY_ROUTE_1,
  THURSO_ROUTE_1,
  BALLATER_ROUTE_1,
  LOCHGILPHEAD_ROUTE_1,
  CALLANDER_ROUTE_1,
  ISLE_OF_SKYE_PORTREE_ROUTE_1,
  DUNS_ROUTE_1,
  KINGUSSIE_ROUTE_1,
  CRIEFF_ROUTE_1,
  CAMPBELTOWN_ROUTE_1,
  GOLSPIE_ROUTE_1,
  INVERARAY_ROUTE_1,
  MALLAIG_ROUTE_1,
  ULLAPOOL_ROUTE_1,
  ABERFELDY_ROUTE_1,
  ISLES_OF_SCILLY_ROUTE_1,
  BARRA_ROUTE_1,
  BARRY_ROUTE_1];
/**
 * Built, but held back until the owner decides: little or nothing recorded says tests there use these roads, or it is
 * not ready. No button, link, centre page or search opens one. To offer one, take it out of here and give it its button
 * (content/sets/list.json).
 */
export const HELD_ROUTES:ReadonlySet<string>=new Set([
  'aberfeldy-1',
  'ashford-london-middlesex-1',
  'ballachulish-1',
  'barry-1',
  'blyth-1',
  'brodick-isle-of-arran-1',
  'buckie-1',
  'dunoon-1',
  'fort-william-1',
  'grantown-on-spey-1',
  'hawick-1',
  'huntly-1',
  'inveraray-1',
  'islay-island-1',
  'isle-of-skye-broadford-1',
  'isles-of-scilly-1',
  'kingussie-1',
  'lairg-1',
  'mallaig-1',
  'medway-ambley-road-1',
  'stranraer-1',
  'wick-1'
]);
/** In the app with no button in Scenarios: a link, and the centre's own list, open them. */
export const UNLISTED_ROUTES:ReadonlySet<string>=new Set(['aberdeen-south-cove-2','bredbury-manchester-2','bristol-avonmouth-2','pontefract-2','sheffield-middlewood-road-2','west-wickham-london-4']);
/** The same, but taken out of use: still told to the Driving Practice app (centre_routes.mjs), as retired. */
export const RETIRED_ROUTES:ReadonlySet<string>=new Set(['enfield-innova-4']);

/** The routes with the owner's rules, every position as written. */
export const RULED_ROUTES:readonly DecisionRoute[]=AUTHORED_ROUTES.map(withOwnerRules);
const RULED=new Map(RULED_ROUTES.map(r=>[r.id,r]));
/** The sets written as data (content/sets, tools/routes/README.md), after the TypeScript ones. */
const WRITTEN:readonly WrittenSet[]=Object.values(import.meta.glob<WrittenSet>('../../../content/sets/*-*[0-9].json',{eager:true,import:'default'}))
  .sort((a,b)=>centreKey(a.id)<centreKey(b.id)?-1:centreKey(a.id)>centreKey(b.id)?1:Number(a.id.match(/\d+$/))-Number(b.id.match(/\d+$/)));
for(const s of WRITTEN)if(RULED.has(s.id))throw new Error(`${s.id}: both a TypeScript route and a file in content/sets`);

/** Not on offer, and why (undefined: on offer). */
export const setStatus=(id:string):SetStatus|undefined=>WRITTEN.find(s=>s.id===id)?.status
  ??(HELD_ROUTES.has(id)?'held':RETIRED_ROUTES.has(id)?'retired':UNLISTED_ROUTES.has(id)?'unlisted':undefined);

/**
 * Every route built, the held ones too, as the app has them (positions to 0.1 m). For the tests and the tools: the app
 * reads its routes from public/routes (src/decision/sets), built from these.
 */
export const ALL_ROUTES:readonly DecisionRoute[]=atRed().map(withStillCrossing);
/** The sets written as data after the others of their centre, as the app's index has them (src/decision/sets/index.json). */
function byCentre(routes:readonly DecisionRoute[],written:readonly DecisionRoute[]):DecisionRoute[]{
  const more=new Map<string,DecisionRoute[]>(),last=new Map<string,number>();
  for(const r of written){const k=centreKey(r.id);more.set(k,[...more.get(k)??[],r])}
  routes.forEach((r,i)=>last.set(centreKey(r.id),i));
  return [...routes.flatMap((r,i)=>last.get(centreKey(r.id))===i?[r,...more.get(centreKey(r.id))??[]]:[r]),...written.filter(r=>!last.has(centreKey(r.id)))];
}
/** The same with every crossing at red (tools/centres/still_crossing.mjs). */
export function atRed():DecisionRoute[]{return byCentre(RULED_ROUTES.map(toTenths),WRITTEN.map(s=>fromWritten(s,id=>RULED.get(id))))}
/** Every route before the owner's rules (tools/centres/pull_up_junctions.mjs). */
export const asAuthored=():DecisionRoute[]=>[...AUTHORED_ROUTES,...WRITTEN.map(s=>fromWritten(s,id=>RULED.get(id),r=>r))];
/** The decision mock test routes a learner can open. */
export const DECISION_ROUTES:readonly DecisionRoute[]=ALL_ROUTES.filter(r=>setStatus(r.id)!=='held');
