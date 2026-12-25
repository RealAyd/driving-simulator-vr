/**
 * Reusable, location-independent British high-street shopfront variants.
 * Deterministic from a stable building ID: reloading or changing scenarios never
 * changes the fixed street. No brand is inferred from a colour or frontage.
 * All dimensions are metres and are clamped to the available mapped wall.
 */
export interface ShopfrontVariant {
  readonly id: 'uk-shopfront-compact'|'uk-shopfront-glazed'|'uk-shopfront-traditional';
  readonly doorSide: 'left'|'right';
  readonly recess: number;
  readonly stallHeight: number;
  readonly mullionSpacing: number;
  readonly canopy: boolean;
}
function hash(value:string):number {
  let n=2166136261;
  for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),16777619);
  return n>>>0;
}
export function shopfrontVariant(buildingId:string,unitIndex:number,unitWidth:number):ShopfrontVariant {
  const h=hash(`${buildingId}:${unitIndex}`);
  const traditional=h%3===0;
  const glazed=h%3===1;
  return {
    id:traditional?'uk-shopfront-traditional':glazed?'uk-shopfront-glazed':'uk-shopfront-compact',
    doorSide:(h>>>3)%2?'left':'right',
    recess:unitWidth>=3.4?(traditional?.28:.18):.08,
    stallHeight:glazed?.25:traditional?.65:.45,
    mullionSpacing:glazed?1.85:traditional?1.15:1.5,
    canopy:traditional&&unitWidth>=4.2
  };
}

/** What a shop window shows: goods on shelves, a clothes rail, a café or takeaway counter, a pub bar, an office; mirrors and
 * chairs, flowers and fruit in crates, small things on plinths, screens on stands, a sofa and lamps, a bank's plain front with its
 * cash machine, or tyres and oil. The last three say nothing of the business: blinds, posters, a plain window with a plant. */
export const SHOP_DISPLAYS=['shelves','rail','cafe','pub','office','salon','produce','gifts','screens','furniture','bank','garage','blinds','posters','plain'] as const;
export type ShopDisplay=typeof SHOP_DISPLAYS[number];

const DISPLAY_BY_NAME:Array<[RegExp,ShopDisplay]>=[
  [/\b(halifax|santander|hsbc|lloyds bank|lloyds|barclays|natwest|nationwide|tsb|rbs|royal bank|bank of|building society|metro bank|virgin money)\b|\bbank\b(?! house)/i,'bank'],
  // (A garage's name is its own, whatever else is in it: "Station Garage Tea Lane".)
  [/(\bgarage\b|\btyres?\b|kwik.?fit|euromaster|formula one auto|auto ?(centre|care|parts|repair)|\bautos?\b|\bmotors?\b|motorcycles?|\bmot\b|car (parts|sales|wash|care)|body ?shop repair|arnold clark|halfords|\b(ford|audi|bmw|toyota|nissan|kia|volkswagen|vauxhall|renault|peugeot|hyundai|mercedes-benz|land rover|skoda|honda)\b)/i,'garage'],
  [/\b(arms|swan|merchant|tavern|inn|pub|bar)\b/i,'pub'],
  [/(greggs|kfc|mcdonald|nando|cr[eê]perie|peking|kitchen|caf[eé]|coffee|costa|starbucks|pizza|grill|\btea\b|tea ?room|bakery|bakers|restaurant|chicken|subway|figo|yaya|sandwich|kebab|fish bar|tandoori|bistro|diner)/i,'cafe'],
  [/(\bhair|barber|salon|nails?\b|beauty|tanning|tattoo|\bspa\b)/i,'salon'],
  [/(betfred|coral|ladbrokes|william hill|letting|estate agent|solicitor|insurance|surgery|dental|dentist|clinic|travel|\btui\b|recruitment|accountan|funeral|undertaker|your move|connells|jobcentre|hearing|\bbingo\b|enterprise rent|\boffices?\b|storage|physio|osteopath|medical|\bvets?\b|veterinary)/i,'office'],
  [/(sue ryder|cancer research|hospice|oxfam|british heart|barnardo|charity|clothing|fashion|boutique|shoes?\b|menswear|dry clean|laund(ry|erette)|\bnext\b$|tk ?maxx|matalan|marks (&|and) spencer|new look|primark|peacocks|sports|clarks|trespass|fat face|river island|bonmarch|woollen|mountain warehouse|bridal|outdoors?\b|white stuff|tailor|wardrobe)/i,'rail'],
  [/(florist|flowers?\b|blooms|greengrocer|fruit|butcher|deli\b|farm shop)/i,'produce'],
  [/(jewell|gifts?\b|\bcards?\b|toys?\b|books?\b|bookshop|gallery|antique|crafts?\b|florals|waterstones|the works|clintons|entertainer|smyths|warhammer|pandora|h\.? ?samuel|claire'?s|pawnbrokers|arts?\b)/i,'gifts'],
  [/(vodafone|\bee\b|\bo2\b|phone|mobile|computer|electrical|optic|specsavers|vision express|games?\b|cex\b|vape|vpz|currys|\bcef\b|three\.|cash converters|music|photo|snappy snaps|spielmann)/i,'screens'],
  [/(boots|superdrug|iceland|tesco|sainsbury|co-?op\b|\baldi\b|\blidl\b|\basda\b|morrisons|\bspar\b|londis|nisa|premier|robert dyas|wilko|b&m|poundland|bargains|savers|screwfix|hardware|\bdiy\b|farmfoods|b&q|toolstation|wickes|holland (&|and) barrett|poundstretcher|the range|argos|travis perkins|jewson|wholesale|costco|suppl(y|ies)|merchants?\b|ryman|whsmith|timpson|food\b|jollyes|stores?\b|market\b|news|pharmacy|chemist|\bpets?\b)/i,'shelves'],
  [/(furniture|carpets?|beds?\b|bedroom|interiors|blinds|curtains|flooring|kitchens|bathrooms|\btiles?\b|lighting|howdens|magnet|\bdfs\b|\bscs\b|dreams|dunelm|joinery|dulux|decorat|glass\b)/i,'furniture']
];
/** What each kind of business the map gives shows, where its name does not say. */
const DISPLAY_BY_TRADE:Readonly<Record<string,ShopDisplay>>={supermarket:'shelves',convenience:'shelves',pharmacy:'shelves',pub:'pub',cafe:'cafe',restaurant:'cafe',takeaway:'cafe',bank:'bank','post-office':'bank',
  hairdresser:'salon',bookmaker:'office',charity:'rail','estate-agent':'office',fuel:'shelves'};
/** What a shop nobody knows the business of has in its window: nothing that could be wrong for it. */
const ANY:readonly ShopDisplay[]=['blinds','posters','plain'];

/** What a business's window shows, from its name (a pub, a hairdresser, a bank) or else its trade; null: neither says. */
export function knownDisplay(name:string|undefined,business?:string):ShopDisplay|null{
  // (The map's own word for a place to eat, drink or have your hair cut: "The Old Bank" is a pub, "The Garage" a café.)
  if(business&&/^(pub|cafe|restaurant|takeaway|hairdresser)$/.test(business))return DISPLAY_BY_TRADE[business]!;
  // (A name that only says part of it, "Kitchens" before "kitchen": the more exact first.)
  if(name&&/kitchens|bathrooms/i.test(name))return 'furniture';
  if(name)for(const [re,kind] of DISPLAY_BY_NAME)if(re.test(name))return kind;
  return business?DISPLAY_BY_TRADE[business]??null:null;
}
/**
 * The window display for a shop unit: what the business shows, or, where nothing says, one of several by the building.
 */
export function shopDisplay(name:string|undefined,buildingId:string,unitIndex:number,business?:string):ShopDisplay{
  return knownDisplay(name,business)??ANY[(hash(`${buildingId}:display`)+unitIndex)%ANY.length]!;
}

/** How one unit's window looks: what it shows, which way round, and in what light. */
export interface ShopWindow{display:ShopDisplay;flip:boolean;light:number}
export const SHOP_LIGHTS:ReadonlyArray<readonly [number,number,number]>=[[1,1,1],[1,.93,.84],[.86,.95,1.02],[1.06,1.02,.95]];
/**
 * The windows of a shop's units, unlike the shops' beside it (`beside`: their windows): a shop whose business nobody knows
 * shows something they do not, and two of one trade show it another way round or in another light.
 */
export function shopWindows(shop:{id:string;name?:string|undefined;business?:string|undefined;units:number},beside:readonly ShopWindow[]):ShopWindow[]{
  const known=knownDisplay(shop.name,shop.business),out:ShopWindow[]=[],h=hash(`${shop.id}:window`),any=ANY;
  for(let k=0;k<shop.units;k++){
    const near=[...beside,...out.slice(-1)];
    // (Units of one business show the same things; unknown ones are each a shop of their own, as far as the street allows.)
    let display=known;
    for(let i=0;!display;i++){const d=any[(h+k+i)%any.length]!;if(i>=any.length||!near.some(n=>n.display===d))display=d}
    let look=(h>>>4)+k;
    for(let i=0;i<8&&near.some(n=>n.display===display&&n.flip===!!(look&1)&&n.light===(look>>1)%SHOP_LIGHTS.length);i++)look++;
    out.push({display,flip:!!(look&1),light:(look>>1)%SHOP_LIGHTS.length});
  }
  return out;
}
