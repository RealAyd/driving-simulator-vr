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
  'barnet-london':'Barnet (London)','birmingham-shirley':'Birmingham (Shirley)','sheffield-handsworth':'Sheffield (Handsworth)','rochdale-manchester':'Rochdale (Manchester)',
  coventry:'Coventry','southampton-maybush':'Southampton (Maybush)',middlesbrough:'Middlesbrough','blackburn-with-darwen':'Blackburn with Darwen','mill-hill-london':'Mill Hill (London)',
  lichfield:'Lichfield','birmingham-kings-heath':'Birmingham (Kings Heath)',
  'bury-st-edmunds':'Bury St Edmunds',wednesbury:'Wednesbury',banbury:'Banbury','wanstead-london':'Wanstead (London)',luton:'Luton','bury-manchester':'Bury (Manchester)',
  worthing:'Worthing',doncaster:'Doncaster',barnsley:'Barnsley',crawley:'Crawley','edinburgh-musselburgh':'Edinburgh (Musselburgh)','gateshead':'Gateshead',chester:'Chester',
  'chippenham':'Chippenham','wakefield':'Wakefield','bradford-heaton':'Bradford (Heaton)','leighton-buzzard-stanbridge-road':'Leighton Buzzard (Stanbridge Road)','edinburgh-currie':'Edinburgh (Currie)','southport-liverpool':'Southport (Liverpool)',rugby:'Rugby',
  york:'York','bradford-thornbury':'Bradford (Thornbury)','greenford-horsenden-lane':'Greenford (Horsenden Lane)','newport-gwent':'Newport (Gwent)','stoke-on-trent-newcastle-under-lyme':'Stoke-on-Trent (Newcastle-Under-Lyme)','speke-liverpool':'Speke (Liverpool)',taunton:'Taunton','bridgend':'Bridgend',
  'st-albans':'St Albans','bishops-stortford':'Bishops Stortford',darlington:'Darlington','glasgow-shieldhall':'Glasgow (Shieldhall)',airdrie:'Airdrie',nuneaton:'Nuneaton',cheltenham:'Cheltenham',
  blyth:'Blyth','southall-london':'Southall (London)','stoke-on-trent-cobridge':'Stoke-On-Trent (Cobridge)','oxford-cowley':'Oxford (Cowley)'
};

/** The centre a route id ("brentwood-2") is at, or null. */
export const routeCentre=(routeId:string)=>ROUTE_CENTRE[routeId.replace(/-\d+$/,'')]??null;
