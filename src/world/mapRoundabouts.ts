/**
 * Where the shape of a ring of one-way roads alone says the wrong thing (roundabouts.ts), what the map says: the
 * numbers of its ways (OpenStreetMap), which end the ids of our roads.
 */

/** Tagged as a roundabout there (junction=roundabout, or circular), but long or egg-shaped, with a building on the
 * island, no bigger than a mini, or with a road straight through the middle. (Left out: loops at the end of one road,
 * as Pinkerton Road's in Basingstoke; and Stevenage's Lytton Way and High Street, round streets of houses and shops.) */
export const ROUNDABOUT_WAYS:ReadonlySet<string>=new Set([
  '106565604','106565611','183787008','183787019','183787020','1428896376', // Bradford, Toller Lane
  '794409875','794409876', // Brentwood, Queens Road
  '5015475','697214219','697214220','697214221','697214222','701335522','701348201','701348202','701348203','1097398910','1104366427', // Chadderton, Greengate
  '4236716','228960037','645054933','645054934', // Enfield, Innova Park
  '21077416','1298597087','1298597088','1298597089','1298597090','1298597091','1298597092','1298597093','1298597094', // Haddington, A199
  '221316646','299751651','299751655','299751682', // Hinckley, B4109
  '4250645','640892113','640892137','640892150', // Lichfield, The Friary
  '23585571','942818402','942818404','942818405','942818406','942818408','942818656','942818657','942818658','942818659', // Middlesbrough, Cargo Fleet Lane
  '54813200','437501032','969523778', // Monmouth, St James' Square
  '25051050','25051052','28299988','530762173','530762174','530762175','829825796','829825800','1582357238','1582357239', // Nelson, Reedyford
  '156485052', // Penzance, Treweath Road
  '4048700', // Portsmouth
  '374609675', // Rhyl
  '156358614', // Skegness, Scarbrough Avenue
  '30799324','38757150','38757188','528450810','946998741', // Warrington, Smith Drive
  '865782572', // Yeovil
]);

/** Round, but no roundabout there: one-way streets that happen to close. */
export const STREET_WAYS:ReadonlySet<string>=new Set([
  '1443730568','1443730569','1443730570','1443730571','1443731806','1443731807', // Wellingborough: two dual carriageways crossing
  '77894881','171460246','180578844','193029942','206446388', // Weston-super-Mare, Beach Road and Marine Parade
]);

/** Whether a road of ours is one of those ways (its id ends in the way's number, then -0, -1… for each part of a split one). */
export const isWay=(id:string,ways:ReadonlySet<string>)=>ways.has(/-(\d{4,})(?:-\d{1,3})?$/.exec(id)?.[1]??'');
