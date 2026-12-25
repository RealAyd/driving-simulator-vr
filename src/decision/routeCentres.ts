/**
 * Which test centre each Scenarios route is at (its route id without the number), by the centre's name in
 * content/centres: the Drive tab lists a chosen centre's own routes first.
 */
export const ROUTE_CENTRE:Readonly<Record<string,string>>={
  brentwood:'Brentwood (London)',chelmsford:'Chelmsford (Hanbury Road)',salisbury:'Salisbury',
  'morden-london':'Morden (London)','sheffield-middlewood-road':'Sheffield (Middlewood Road)',gillingham:'Gillingham',
  'hendon-london':'Hendon (London)','isleworth-fleming-way':'Isleworth (Fleming Way)',loughborough:'Loughborough',
  'grantham-somerby':'Grantham (Somerby)','birmingham-garretts-green':'Birmingham (Garretts Green)',chesterfield:'Chesterfield',
  'enfield-innova':'Enfield (Innova Business Park)','pembroke-dock':'Pembroke Dock',tottenham:'Tottenham',
  'birmingham-south-yardley':'Birmingham (South Yardley)','wood-green-london':'Wood Green (London)',kettering:'Kettering',
  'cardiff-llanishen':'Cardiff (Llanishen)',upton:'Upton',bletchley:'Bletchley','chertsey-london':'Chertsey (London)',
  northampton:'Northampton',preston:'Preston','west-wickham-london':'West Wickham (London)',
  'derby-alvaston':'Derby (Alvaston)',durham:'Durham','herne-bay':'Herne Bay',pontefract:'Pontefract','sidcup-london':'Sidcup (London)','belvedere-london':'Belvedere (London)',
  bodmin:'Bodmin',colchester:'Colchester','leeds-old-fire-station':'Leeds (The Old Fire Station)',warrington:'Warrington',worksop:'Worksop',stafford:'Stafford',
  'tolworth-london':'Tolworth (London)',chadderton:'Chadderton','leicester-wigston':'Leicester (Wigston)','burton-on-trent':'Burton on Trent',stevenage:'Stevenage','glasgow-baillieston':'Glasgow (Baillieston)',hull:'Hull',bedford:'Bedford',aylesbury:'Aylesbury',
  farnborough:'Farnborough','st-helens-liverpool':'St Helens (Liverpool)',chichester:'Chichester','kings-lynn':'Kings Lynn',
  tilbury:'Tilbury',wolverhampton:'Wolverhampton',
  knaresborough:'Knaresborough','norris-green-liverpool':'Norris Green (Liverpool)','birmingham-kingstanding':'Birmingham (Kingstanding)',
  'bristol-avonmouth':'Bristol (Avonmouth)','bredbury-manchester':'Bredbury (Manchester)',
  'clacton-on-sea':'Clacton-on-Sea',swindon:'Swindon',guildford:'Guildford','goodmayes-london':'Goodmayes (London)',
  huddersfield:'Huddersfield','uxbridge-london':'Uxbridge (London)','aberdeen-south-cove':'Aberdeen South (Cove)','aberdeen-north':'Aberdeen North','atherton-manchester':'Atherton (Manchester)',greenock:'Greenock',
  'east-kilbride':'East Kilbride',
  'bradford-heaton':'Bradford (Heaton)','bradford-thornbury':'Bradford (Thornbury)','greenford-horsenden-lane':'Greenford (Horsenden Lane)','southampton-maybush':'Southampton (Maybush)','borehamwood-london':'Borehamwood (London)','glasgow-anniesland':'Glasgow (Anniesland)','leicester-cannock-street':'Leicester (Cannock Street)','pinner-london':'Pinner (London)',
  'lanark':'Lanark',
  'sevenoaks':'Sevenoaks',
  'stoke-on-trent-cobridge':'Stoke-On-Trent (Cobridge)',
  'stoke-on-trent-newcastle-under-lyme':'Stoke-on-Trent (Newcastle-Under-Lyme)',
  'southall-london':'Southall (London)',
  'wanstead-london':'Wanstead (London)',
  'mill-hill-london':'Mill Hill (London)',
  'coventry':'Coventry',
  'dudley':'Dudley',
  'reading':'Reading',
  'nottingham-colwick':'Nottingham (Colwick)',
  'norwich-peachman-way':'Norwich (Peachman Way)',
  'sheffield-handsworth':'Sheffield (Handsworth)','oxford-cowley':'Oxford (Cowley)','rotherham':'Rotherham','erith-london':'Erith (London)','lowestoft-mobbs-way':'Lowestoft(Mobbs Way)','macclesfield':'Macclesfield','grangemouth':'Grangemouth','halifax':'Halifax','letchworth':'Letchworth','kirkcaldy':'Kirkcaldy','shrewsbury':'Shrewsbury','weston-super-mare':'Weston-super-Mare','widnes':'Widnes','basingstoke':'Basingstoke','northwich':'Northwich','hastings-ore':'Hastings (Ore)','inverness-longman-drive':'Inverness (Longman Drive)','dumfries':'Dumfries','scarborough':'Scarborough','bridlington':'Bridlington',
  'paisley':'Paisley'
};

/** The centre a route id ("brentwood-2") is at, or null. */
export const routeCentre=(routeId:string)=>ROUTE_CENTRE[routeId.replace(/-\d+$/,'')]??null;
