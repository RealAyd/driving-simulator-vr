/** Vehicle models shipped in public/assets (see content/assets/register.json). Plain data: no engine imports. */
export interface CarModelSpec{
  id:string;
  /** Full model, relative to the page (moving road users), if shipped. */
  url?:string;
  /** Simplified model for static parked cars (about a quarter of the triangles, no normals: flat normals are rebuilt). */
  parkedUrl:string;
  /** The traffic model for phones (fewer triangles, a smaller texture), where there is one. */
  liteUrl?:string;
  /** Material that is the body paint, recoloured per car. */
  paintMaterial:string;
  /** A second body material painted the same (the compact hatchback's roof: left white, cars read as white). */
  roofMaterial?:string;
  /** Turn needed to face the simulator's forward (-Z); the model faces +Z. */
  yawOffset:number;
  /** Distance (model metres) the car travels in one loop of its wheel animation, if it has one. */
  wheelLoopMetres?:number;
  /**
   * Window openings with no glass (the buses' upper side windows): a dark tinted shell just inside the body is drawn
   * so they read as glass instead of showing the bare inside.
   */
  glassShell?:boolean;
  /**
   * The livery colour its baked-in red is drawn in (the buses': their vertex colours, converted from linear, came out
   * pink).
   */
  livery?:string;
  /** How wide it is drawn for its length (1: as the model is). */
  across?:number;
  /** Model size in its own units (metres): length, width (with mirrors) and height. */
  length:number;
  width:number;
  height:number;
  /** Length a parked copy is drawn at (metres), if not the model's own: parked cars are scaled to this. */
  parkedLength?:number;
}

/** A parked copy's size (metres): the model's size scaled to its parked length. Parked cars use it as their collision box. */
export function parkedSize(spec:CarModelSpec):{length:number;width:number;height:number;scale:number}{
  const scale=(spec.parkedLength??spec.length)/spec.length;
  return {length:spec.length*scale,width:spec.width*scale,height:spec.height*scale,scale};
}

export const CAR_MODELS={
  // Asset Batch B (owner's models): WheelSpin_2s turns the 0.32 m wheels four times, 8.04 m of travel. The models are
  // drawn larger than the cars they show; road users are scaled to their collision length, parked copies to parkedLength.
  'batch-b-compact-hatchback':{id:'batch-b-compact-hatchback',url:'assets/models/vehicles/batch-b-compact-hatchback.glb',parkedUrl:'assets/models/vehicles/batch-b-compact-hatchback-parked.glb',paintMaterial:'Body',roofMaterial:'Body.01',yawOffset:Math.PI,wheelLoopMetres:8.04,length:4.55,width:2.16,height:1.5,parkedLength:4},
  'batch-b-saloon':{id:'batch-b-saloon',url:'assets/models/vehicles/batch-b-saloon.glb',parkedUrl:'assets/models/vehicles/batch-b-saloon-parked.glb',paintMaterial:'Body',yawOffset:Math.PI,wheelLoopMetres:8.04,length:5.04,width:1.98,height:1.5,parkedLength:4.6},
  // Parked only (2026-10-20): the large saloon (uk_car_01) and the pickup (uk_car_07), for variety on drives.
  // Since 5 Dec 2026 both are drawn with the saloon's parked model: only heavily simplified copies of their own are in
  // the repository, and they read as crumpled blocks. Their sizes (and so every parked car's place and collision box)
  // are unchanged; their own models return when rebuilt from the owner's pack.
  'batch-b-large-saloon':{id:'batch-b-large-saloon',parkedUrl:'assets/models/vehicles/batch-b-saloon-parked.glb',paintMaterial:'Body',yawOffset:Math.PI,length:5.24,width:1.98,height:1.47,parkedLength:4.9},
  'batch-b-pickup':{id:'batch-b-pickup',parkedUrl:'assets/models/vehicles/batch-b-saloon-parked.glb',paintMaterial:'Body',yawOffset:Math.PI,length:5.69,width:2.26,height:1.87,parkedLength:5.3},
  // The new set (2026-10-23, tried with ?cars=new; tools/assets/build-v2-vehicles.mjs), CC-BY 4.0: Peugeot 208 low
  // poly by muha692, Generic passenger car pack by Comrade1280, Mercedes-Benz Sprinter 2006 by Max (Sketchfab).
  // Real sizes, facing −Z; the pack's wheels turn (one turn per clip). Bodies painted by the app (badges and
  // lettering removed with the paint).
  ...v2('peugeot-208',4.06,1.87,1.6,1.948),
  ...v2('compact',3.7,1.82,1.48,1.733),
  ...v2('coupe',4.39,1.96,1.32,1.959),
  ...v2('hatchback',4.1,1.8,1.4,1.953),
  ...v2('minivan',4.79,1.95,1.82,2.081),
  ...v2('offroad',4.5,2.24,1.75,2.567),
  ...v2('pickup',5.28,2.11,1.71,2.416),
  ...v2('sedan',4.7,2.09,1.43,2.062),
  ...v2('suv',4.69,2.11,1.74,2.407),
  ...v2('wagon',4.69,2.09,1.46,2.051),
  // Kenney Car Kit (CC0, www.kenney.nl), tried with ?cars=kenney (2026-10-26; tools/assets/build-kenney-cars.mjs):
  // stylised, one flat colour per face, stretched to real sizes; one static model for traffic and parked cars.
  ...kenney('saloon',4.5,1.82,1.45),...kenney('hatchback',4.05,1.78,1.42),...kenney('suv',4.55,1.86,1.68),
  ...kenney('estate',4.75,1.85,1.55),...kenney('people-carrier',4.75,1.88,1.75),...kenney('taxi',4.6,1.85,1.6),
  ...kenney('van',5.3,2.0,2.3),
  // Low Poly Car Pack, 20 vehicles (aq3d-models, CGTrader Royalty Free; bought 2026-10-26), tried with ?cars=pack20
  // (tools/assets/export-aq3d-cars.py, build-aq3d-cars.mjs): fictional everyday cars, real sizes, facing -Z; textured
  // for traffic, textures baked into the vertex colours for parked copies; the body painted by the app. Licensed, not
  // redistributable: built locally into public/assets/licensed/aq3d (git-ignored), never committed; a build without
  // them draws plain boxes for parked cars.
  ...aq('hatchback',4.16,2.07,1.38),...aq('hatchback-low',4.15,1.84,1.29),...aq('hatchback-sport',4.18,1.85,1.35),
  ...aq('hatchback-tall',4.18,2.03,1.53),...aq('hatchback-old',3.98,2.06,1.33),...aq('saloon',4.62,2.01,1.35),
  ...aq('saloon-modern',4.56,1.97,1.37),...aq('saloon-classic',5.05,2.27,1.49),...aq('suv',4.45,2.01,1.48),
  ...aq('estate-suv',4.84,2.2,1.65),...aq('crossover',4.64,2.1,1.63),...aq('people-carrier',5.24,2.4,1.89),
  ...aq('van',4.28,1.9,1.65),...aq('box-van',5.56,2.26,2.49),
  // Traffic Cars (Netminds, Unity Asset Store; bought 2026-12-13), tried with ?cars=traffic (tools/assets/build-traffic-cars.mjs):
  // everyday cars with a body painted by the app, wheels that turn, a tail lamp lens that lights as the car brakes, no
  // plates. Licensed, not redistributable: built locally into public/assets/licensed/trafficcars (git-ignored), never
  // committed; a build without them draws plain boxes for parked cars and simple shapes for traffic.
  ...tc('saloon','01',5.37,2.16,1.91,2.288,4.75),...tc('coupe','02',4.74,2.18,1.46,2.229,4.3),
  ...tc('city','05',3.61,1.76,1.44,1.839,3.6),...tc('pickup','06',5.94,2.38,1.91,2.554,5.4),
  ...tc('minivan','08',4.13,2.06,1.84,1.987,3.7),...tc('hatchback','10',4.11,2.14,1.48,2.012,4.25),
  ...tc('hatchback-2','12',4.56,2.16,1.63,2.257,4.0),...tc('smart','13',2.91,1.95,1.76,2.025,2.7),
  // (Parked only: traffic is drawn at one car's length.)
  'v2-sprinter-van':{id:'v2-sprinter-van',parkedUrl:'assets/models/vehicles/v2/v2-sprinter-van-parked.glb',paintMaterial:'(none)',yawOffset:0,length:5.92,width:2.24,height:2.48}
} as const satisfies Record<string,CarModelSpec>;

/** A car of the new set: its traffic and parked models. */
function v2<N extends string>(name:N,length:number,width:number,height:number,wheelLoopMetres?:number):Record<`v2-${N}`,CarModelSpec>{
  const id=`v2-${name}` as const;
  return {[id]:{id,url:`assets/models/vehicles/v2/${id}.glb`,parkedUrl:`assets/models/vehicles/v2/${id}-parked.glb`,paintMaterial:'Body',yawOffset:0,
    ...(wheelLoopMetres?{wheelLoopMetres}:{}),length,width,height}} as Record<`v2-${N}`,CarModelSpec>;
}

/** A Kenney Car Kit car: the same model for traffic and parked copies, in its own colours. */
function kenney<N extends string>(name:N,length:number,width:number,height:number):Record<`kenney-${N}`,CarModelSpec>{
  const id=`kenney-${name}` as const,url=`assets/models/vehicles/kenney/${id}.glb`;
  return {[id]:{id,url,parkedUrl:url,paintMaterial:'(none)',yawOffset:0,length,width,height}} as Record<`kenney-${N}`,CarModelSpec>;
}

/** A car of the 20-vehicle pack: its traffic and parked models. */
function aq<N extends string>(name:N,length:number,width:number,height:number):Record<`aq-${N}`,CarModelSpec>{
  const id=`aq-${name}` as const;
  return {[id]:{id,url:`assets/licensed/aq3d/${id}.glb`,parkedUrl:`assets/licensed/aq3d/${id}-parked.glb`,paintMaterial:'Body',yawOffset:0,length,width,height}} as Record<`aq-${N}`,CarModelSpec>;
}

/** A car of the Traffic Cars pack: its traffic and parked models (the model's own size; parked copies drawn at their real length). */
function tc<N extends string>(name:N,file:string,length:number,width:number,height:number,wheelLoopMetres:number,parkedLength:number):Record<`tc-${N}`,CarModelSpec>{
  const id=`tc-${name}` as const;
  return {[id]:{id,url:`assets/licensed/trafficcars/traffic-car-${file}.glb`,liteUrl:`assets/licensed/trafficcars/traffic-car-${file}-lite.glb`,parkedUrl:`assets/licensed/trafficcars/traffic-car-${file}-parked.glb`,paintMaterial:'Body',yawOffset:0,wheelLoopMetres,length,width,height,parkedLength}} as Record<`tc-${N}`,CarModelSpec>;
}

export type CarModelId=keyof typeof CAR_MODELS;

/**
 * A part of a vehicle model, from its material's name (and its mesh's: the earlier set's lamp clusters reuse the glass
 * and chrome materials for their lenses and surrounds). Each part is drawn in one clean shared look (PART_LOOK) rather
 * than its glTF colour, which, converted from linear, washed out: grey tyres, white rims, pale milky glass, an orange
 * exhaust, tail lamps hidden behind a pale glass cover.
 */
export type VehiclePart='glass'|'tyre'|'sidewall'|'rim'|'trim'|'metal'|'headlamp'|'taillamp';
export function vehiclePart(material:string,mesh:string):VehiclePart|null{
  if(material==='Red light'||material==='Back light')return 'taillamp';
  if(material==='Light')return 'headlamp';
  if(material==='Screens')return /rear light/i.test(mesh)?'taillamp':/fr?ont light/i.test(mesh)?'headlamp':'glass';
  if(material==='Tyre')return /wheel/i.test(mesh)?'tyre':'trim';
  if(/sidewall/i.test(material))return 'sidewall';
  if(material==='Wheels')return /light/i.test(mesh)?'metal':'rim';
  if(material==='Grill')return 'trim';
  if(material==='Exhaust')return 'metal';
  return null;
}
/** Each part's look (gamma-space colour; specular level and sharpness): dark glass with a sharp sheen, near-black
 * tyres, satin alloy rims, deep red tail lamps, clear bright head lamps. */
export const PART_LOOK:Record<VehiclePart,{colour:[number,number,number];specular:number;power:number}>={
  glass:{colour:[.045,.055,.065],specular:.75,power:110},
  tyre:{colour:[.055,.055,.06],specular:.04,power:16},
  sidewall:{colour:[.085,.085,.09],specular:.06,power:16},
  rim:{colour:[.5,.52,.54],specular:.55,power:48},
  trim:{colour:[.075,.078,.085],specular:.12,power:32},
  metal:{colour:[.42,.43,.45],specular:.5,power:64},
  headlamp:{colour:[.86,.88,.9],specular:.9,power:128},
  taillamp:{colour:[.5,.03,.03],specular:.7,power:96}
};
/** Material names given to the part looks (the night lamps and the parked-car bake find them by these). */
export const partMaterialName=(part:VehiclePart)=>`vehicle-part-${part}`;

/** A London bus's red. */
const BUS_RED='#c8150f';
/**
 * Red buses (asset Batch A, the owner's): the lightweight single- and double-decker. They face −Z (no turn), are
 * scaled to the bus's collision length, and their wheels-rolling clip (one turn in 2 s, 0.47 m wheels) turns the
 * wheels backwards for forward travel, hence the negative distance per loop. No paint material: they stay red.
 */
/** The models are 2.76 m wide over their wheel arches, 2.82 at the bus's length: drawn at the 2.55 m of a real bus and of its body in traffic (BUS_SIZE), so that one
 * that goes by the learner with a hand's width to spare looks so (the mirrors stand out, over a car's roof). */
export const BUS_BODY=2.76,BUS_ACROSS=.904;
export const BUS_MODELS={
  single:{id:'batch-a-bus-single-decker-red',url:'assets/models/vehicles/batch-a-bus-single-decker-red.glb',parkedUrl:'assets/models/vehicles/batch-a-bus-single-decker-red.glb',paintMaterial:'(none)',livery:BUS_RED,yawOffset:0,wheelLoopMetres:-2.953,glassShell:true,across:BUS_ACROSS,length:11.26,width:3.12,height:3.2},
  double:{id:'batch-a-bus-double-decker-red',url:'assets/models/vehicles/batch-a-bus-double-decker-red.glb',parkedUrl:'assets/models/vehicles/batch-a-bus-double-decker-red.glb',paintMaterial:'(none)',livery:BUS_RED,yawOffset:0,wheelLoopMetres:-2.953,glassShell:true,across:BUS_ACROSS,length:11.26,width:3.12,height:4.21}
} as const satisfies Record<string,CarModelSpec>;

/**
 * Which set of vehicles is drawn. 'current' (the default, 2026-10-26): the earlier set, the owner's pick of the
 * good-looking cars (hatchback, saloon, large saloon). 'mixed' (?cars=mixed): those with the new pack's Peugeot 208
 * and pickup, which read as one colour all over. 'new' (?cars=new): the whole new pack, kept for checking. Chosen
 * once at start (main.ts), before any street is laid out.
 */
export type VehicleSet='current'|'new'|'mixed'|'kenney'|'pack20'|'traffic';
let vehicleSet:VehicleSet='current';
export function useVehicleSet(set:VehicleSet):void{vehicleSet=set}
export function activeVehicleSet():VehicleSet{return vehicleSet}

const SETS:Record<VehicleSet,{road:CarModelId[];kerb:CarModelId[]}>={
  mixed:{road:['v2-peugeot-208','batch-b-compact-hatchback','batch-b-saloon','v2-pickup'],
    kerb:['v2-peugeot-208','batch-b-compact-hatchback','batch-b-compact-hatchback','batch-b-saloon','batch-b-saloon','batch-b-large-saloon','v2-pickup']},
  current:{road:['batch-b-compact-hatchback','batch-b-saloon'],
    kerb:['batch-b-compact-hatchback','batch-b-compact-hatchback','batch-b-saloon','batch-b-saloon','batch-b-large-saloon']},
  // The Kenney Car Kit (?cars=kenney): the owner's look at a stylised set; the van parked only.
  kenney:{road:['kenney-hatchback','kenney-saloon','kenney-suv','kenney-estate','kenney-people-carrier','kenney-taxi'],
    kerb:['kenney-hatchback','kenney-hatchback','kenney-saloon','kenney-saloon','kenney-suv','kenney-estate','kenney-people-carrier','kenney-van']},
  // The 20-vehicle pack (?cars=pack20): its everyday cars; the older ones, the vans and the box van parked only.
  pack20:{road:['aq-hatchback','aq-saloon','aq-hatchback-low','aq-suv','aq-hatchback-sport','aq-saloon-modern','aq-crossover','aq-hatchback-tall','aq-estate-suv','aq-people-carrier'],
    kerb:['aq-hatchback','aq-hatchback','aq-hatchback-low','aq-hatchback-sport','aq-hatchback-tall','aq-hatchback-old','aq-saloon','aq-saloon','aq-saloon-modern','aq-saloon-classic','aq-suv','aq-estate-suv','aq-crossover','aq-people-carrier','aq-van','aq-box-van']},
  // The Traffic Cars pack (?cars=traffic) with the owner's two Batch B picks: the learner's own car stays the Peugeot 208.
  // Traffic is drawn at one length, so only cars of about that length drive; the small city cars and the pickup park.
  traffic:{road:['tc-saloon','tc-hatchback','tc-hatchback-2','batch-b-compact-hatchback','tc-minivan','batch-b-saloon','tc-coupe'],
    kerb:['tc-hatchback','tc-hatchback','tc-hatchback-2','tc-hatchback-2','tc-saloon','tc-city','tc-smart','tc-minivan','batch-b-compact-hatchback','batch-b-saloon','tc-coupe','tc-pickup']},
  // Everyday cars most, the pickup and the van now and then.
  new:{road:['v2-peugeot-208','v2-hatchback','v2-sedan','v2-compact','v2-wagon','v2-suv','v2-minivan','v2-coupe','v2-offroad','v2-pickup'],
    kerb:['v2-peugeot-208','v2-peugeot-208','v2-hatchback','v2-hatchback','v2-sedan','v2-sedan','v2-compact','v2-wagon','v2-suv','v2-minivan','v2-coupe','v2-offroad','v2-pickup','v2-sprinter-van']}
};

/** The models used for other road users' cars (alternating). */
export function roadUserCarModels():CarModelSpec[]{return SETS[vehicleSet].road.map(id=>CAR_MODELS[id])}
/** The learner's own car (seen from behind the car): the Peugeot 208, the owner's choice, in every set; smooth-shaded,
 * with glass of its own and the Batch B hatchback's turning wheels (tools/assets/refine-learner-car.mjs). */
export const LEARNER_CAR:CarModelId='v2-peugeot-208';
export function learnerCarModel():CarModelSpec{return CAR_MODELS[LEARNER_CAR]}
/** Models for cars parked on house drives (drawn in proportion: some appear more than once). */
export function driveCarModels():readonly CarModelId[]{
  return vehicleSet==='traffic'
    ?['tc-hatchback','tc-hatchback-2','tc-saloon','tc-minivan','tc-city','tc-hatchback','tc-smart','batch-b-compact-hatchback','tc-coupe']
    :['batch-b-compact-hatchback','batch-b-compact-hatchback','batch-b-saloon','batch-b-large-saloon','batch-b-compact-hatchback','batch-b-saloon','batch-b-pickup'];
}
/** Models for cars parked at the kerb (drawn in proportion: some appear more than once). */
export function kerbCarModels():readonly CarModelId[]{return SETS[vehicleSet].kerb}
/** Parked models to load: every one of the earlier set's (hand-made places use them), and the new pack's that the set uses. */
export function parkedModelIds():CarModelId[]{
  const used=new Set<CarModelId>([...SETS[vehicleSet].road,...SETS[vehicleSet].kerb]);
  return (Object.keys(CAR_MODELS) as CarModelId[]).filter(id=>!(id.startsWith('v2-')||id.startsWith('kenney-')||id.startsWith('aq-')||id.startsWith('tc-'))||used.has(id));
}
/**
 * The CC BY 4.0 credit for the new pack's models in use, the learner's car included (shown while they are on screen): the Peugeot 208 by muha692, the passenger car pack by Comrade1280, the Sprinter by Max (Sketchfab).
 */
export function vehicleCredit():string{
  const used=new Set([LEARNER_CAR,...SETS[vehicleSet].road,...SETS[vehicleSet].kerb]);
  const authors=[...new Set([...used].filter(id=>id.startsWith('v2-')).map(id=>id==='v2-peugeot-208'?'muha692':id==='v2-sprinter-van'?'Max':'Comrade1280'))]
    .sort((a,b)=>['muha692','Comrade1280','Max'].indexOf(a)-['muha692','Comrade1280','Max'].indexOf(b));
  return authors.length?`cars: ${authors.join(', ')} (Sketchfab, CC BY 4.0)`:'';
}

/** @deprecated The current set's road-user models (tests); use roadUserCarModels(). */
export const ROAD_USER_CAR_MODELS:readonly CarModelSpec[]=SETS.current.road.map(id=>CAR_MODELS[id]);
export const CAR_MODEL:CarModelSpec=ROAD_USER_CAR_MODELS[0]!;

/** Paint colours for parked cars: everyday colours, none purple or yellow (those identify the exercise's road users),
 * none white, silver or pale grey (the owner's rule, 3 Dec 2026: under the daylight they read as unpainted), and none
 * near black (4 Dec 2026: the body lost its shape against its own ground shadow). */
export const PARKED_CAR_COLOURS=['#6b4226','#3f444b','#4d5f73','#2b4a80','#8e1f1f','#24476b','#2f4a3a','#1f4a47'] as const;
/** The learner's car, everywhere it is seen: the road, the driver's seat, the lesson pictures, the still pictures and
 * the mobile app. Any other blue car is clearly darker (tests/unit/learnerPaint.test.ts). */
export const LEARNER_PAINT='#2878d8';
/** A vehicle given no colour of its own. */
export const DEFAULT_PAINT='#3f444b';
/** The panel van's paint. */
export const VAN_PAINT='#1e4a7a';

/**
 * A plain panel van drawn from project-owned geometry (src/world/streetscapeMesh.ts):
 * no free model with a clear licence was found. Its body fills exactly its collision box.
 */
export const PANEL_VAN={id:'project-panel-van',length:5.3,width:2.0,height:2.3} as const;

/** The parked cars a phone draws: every second one of those in car parks, taken square by square and model by model, so that each
 * place keeps its half (and half of what it costs to draw) whatever is parked elsewhere. */
export function fewerParked<T extends {id:string;model:string;x:number;z:number}>(cars:readonly T[]):T[]{
  const squares=new Map<string,T[]>(),out=new Set<T>();
  for(const c of cars)if(c.id.startsWith('park-car')){
    const k=`${Math.floor(c.x/100)},${Math.floor(c.z/100)}`;
    (squares.get(k)??squares.set(k,[]).get(k)!).push(c);
  }
  for(const list of squares.values())list.sort((a,b)=>a.model<b.model?-1:a.model>b.model?1:0).forEach((c,i)=>{if(i%2===0)out.add(c)});
  return cars.filter(c=>!c.id.startsWith('park-car')||!out.has(c));
}
