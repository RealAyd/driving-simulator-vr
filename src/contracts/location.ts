import {z} from 'zod';
import {addMappedCrossings,joinMappedCrossings} from './mappedCrossings';
import {addMappedLights} from './mappedLights';

/**
 * Location definition (the physical environment). Scenarios and assessment
 * reference ids defined here but never live in this file.
 */
const point=z.object({x:z.number(),z:z.number()}).strict();

export const Fidelity=z.enum(['representative','geographically-inspired','reviewed-location']);

export const RoadSchema=z.object({
  id:z.string().min(1),
  /** Street name shown in feedback; several road pieces may share it. */
  name:z.string().optional(),
  /** Speed limit in mph where a reference gives one (shown in the location label; never used for scoring). */
  speedLimitMph:z.number().int().min(5).max(70).optional(),
  /** Where the speed limit comes from (for example an OpenStreetMap way's maxspeed tag). */
  speedLimitSource:z.string().optional(),
  /** One-way roads carry traffic only along the centreline direction. */
  oneway:z.boolean().default(false),
  /**
   * How traffic leaving this road at each end is controlled, where the map says (a STOP sign, or a give way sign).
   * Where it says nothing, a side road meeting another has give way lines (the usual UK marking).
   */
  ends:z.object({start:z.enum(['stop','give-way']).optional(),end:z.enum(['stop','give-way']).optional()}).strict().optional(),
  /**
   * No splitter island made up where it meets a roundabout (the map has none, and one placed by rule leaves no room
   * to turn past it): at either end ('none'), or only at its start or its end. A centre's map fix, our own tag
   * `driving_practice:splitter=no` (or `no:start`, `no:end`: tools/centres/README.md).
   */
  splitter:z.enum(['none','none-at-start','none-at-end']).optional(),
  /**
   * Level: 0 on the ground, above on a bridge (1, 2…), below in a tunnel (−1…). Roads at different levels only meet
   * where one ends and the next begins (the ends of a bridge); one passing over another is not a junction.
   */
  level:z.number().int().min(-3).max(3).default(0),
  /**
   * Where it crosses a road at another level it passes under or over it out of sight, and that road stays as it is (a
   * route drives it): roadBridges.ts.
   */
  passes:z.boolean().optional(),
  /** Polyline along the road centre, in local metres. At least two points. */
  centreline:z.array(point).min(2),
  /** Running lanes; UK two-way roads have one each way. */
  lanes:z.object({count:z.number().int().min(1).max(6),width:z.number().min(2.5).max(4.5)}).strict(),
  /** Road surface height in metres. Flat sections only in schema v1. */
  surfaceHeight:z.number().default(0),
  pavementWidth:z.number().min(0).max(6).default(2),
  /**
   * Where the pavement is wider than `pavementWidth` (a town centre's wide
   * pavements up to the shop fronts): widths left and right of the travel
   * direction at stations along the road, interpolated between stations and
   * held beyond the first and last. Derived from map data, not surveyed.
   */
  pavementProfile:z.array(z.object({along:z.number(),left:z.number().min(0).max(16),right:z.number().min(0).max(16),
    /** Half the width of the central reservation on the right (dualCarriageway.ts sets it; never in the data). */
    reservation:z.number().min(0).optional()}).strict()).optional(),
  kerbHeight:z.number().min(0).max(0.25).default(0.12),
  markings:z.object({
    centre:z.enum(['none','dashed','hazard','solid']).default('dashed'),
    /** Centre markings start this far along the road (map data says the road before it has no lane markings). */
    centreFrom:z.number().min(0).default(0),
    edges:z.boolean().default(false)
  }).strict().default({centre:'dashed',centreFrom:0,edges:false})
}).strict();

export const BlockSchema=z.object({
  id:z.string().min(1),
  kind:z.enum(['building','wall','hedge','parked-vehicle']),
  /** Parked vehicles: the car model shown (src/assets/models.ts CAR_MODELS); its size must match `size`. */
  vehicleModel:z.string().optional(),
  position:point,
  /** Clockwise from north, degrees. */
  headingDeg:z.number().default(0),
  size:z.object({width:z.number().positive(),depth:z.number().positive(),height:z.number().positive()}).strict(),
  /** Blocks driver sight lines (true) or is decorative only. */
  occludes:z.boolean().default(true),
  /** How it is drawn: a plain box, or a stone obelisk on a plinth (a memorial) filling the same box. */
  shape:z.enum(['box','obelisk']).default('box'),
  /** Optional display colour, #rrggbb. */
  colour:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional()
}).strict();

export const CrossingSchema=z.object({
  id:z.string().min(1),
  roadId:z.string(),
  /** Signal crossings are drawn with stop lines and studs; their lights are not simulated yet. */
  kind:z.enum(['zebra','signal']),
  /** Distance of the crossing centre along the road centreline, metres. */
  along:z.number(),
  /** Width of the striped area measured along the road. */
  width:z.number().min(2).max(10).default(4),
  /** Distance from the stripes to each give-way line. */
  giveWayOffset:z.number().min(0).max(3).default(1),
  /**
   * Zebra zig-zag markings: marks (about 2 m each) on each approach that the crossing's own piece of road has room for;
   * 0 draws none. Eight are painted, on over the map's splits, fewer where a line, a crossing or an island comes first; a crossing
   * with lights of its own has them too (world/junctionControls.ts zigzagsOf).
   */
  zigzagMarks:z.number().int().min(0).max(18).default(0),
  /** false: no stop lines of its own; the lights it belongs to have theirs (world/signalLines.ts). */
  line:z.boolean().optional(),
  /** On the way out of a junction with lights: no stop is made up for it there (mappedCrossings.ts). */
  out:z.literal(true).optional()
}).strict();

/**
 * A junction where road ends meet. Roads stop at `radius` from the centre;
 * the junction surface, painted disc and give-way lines fill the space.
 */
export const JunctionSchema=z.object({
  id:z.string().regex(/^[a-z0-9-]+$/),
  kind:z.enum(['mini-roundabout']),
  position:point,
  /** Clear area around the centre, metres. */
  radius:z.number().min(3).max(20),
  /** Painted central disc that traffic passes around (clockwise in the UK). */
  discDiameter:z.number().min(1).max(5).default(3),
  /** Roads whose centrelines end here and carry traffic into the junction (give-way lines). */
  entries:z.array(z.string()).default([])
}).strict();

/**
 * Traffic lights: a set of signals that run together (a junction, or a signal-controlled crossing), with a stop
 * line on each approach. `dir` is the way along the road that traffic stopping at the line travels (1: the
 * centreline's own direction). Stops made from a signal crossing use the crossing's own stop lines (`line`: false);
 * stops from mapped junction signals draw theirs.
 */
export const SignalStopSchema=z.object({
  roadId:z.string(),
  along:z.number(),
  dir:z.union([z.literal(1),z.literal(-1)]),
  line:z.boolean().default(true),
  /** Where the map has it, and others on the same way in, when they were made one (world/signalLines.ts);
   * empty: the map has none. */
  mapped:z.array(z.object({roadId:z.string(),along:z.number()}).strict()).optional()
}).strict();
export const SignalGroupSchema=z.object({
  id:z.string().regex(/^[a-z0-9-]+$/),
  kind:z.enum(['junction','crossing']),
  position:point,
  stops:z.array(SignalStopSchema).min(1),
  /** Signal crossings (ids) that are part of this set. */
  crossings:z.array(z.string()).default([]),
  /** Lights in mid-road where the map has no crossing: where its studs are (world/signalLines.ts). */
  studs:z.array(z.object({roadId:z.string(),along:z.number(),width:z.number()}).strict()).optional(),
  source:z.string().optional()
}).strict();

/** Kinds of business a sign is styled for (anything else that is a shop: 'shop'). */
export const BUSINESS_KINDS=['supermarket','convenience','pharmacy','pub','cafe','restaurant','takeaway','bank','post-office',
  'hairdresser','bookmaker','charity','estate-agent','fuel','shop'] as const;
export type BusinessKind=typeof BUSINESS_KINDS[number];

/**
 * Building outline (from map data) drawn with brick or render walls, windows
 * on each storey, a flat roof and, where a business is mapped, shopfronts on
 * the ground floor facing the road (src/world/townscape.ts).
 */
export const BuildingSchema=z.object({
  id:z.string().min(1),
  footprint:z.array(point).min(3),
  height:z.number().min(2).max(200),
  /** Storeys (from map data where given, otherwise estimated: see heightSource). */
  levels:z.number().int().min(1).max(60).optional(),
  /** Where the height comes from: map data (building:levels) or our estimate from the building's use. */
  heightSource:z.enum(['map-levels','reference-estimated','estimated']).default('estimated'),
  /** What the building is used for (map data): shops get shopfronts; car parks open decks; others windows. */
  use:z.enum(['shop','residential','office','civic','church','school','parking','utility','structure','other']).default('other'),
  /** What a 'structure' is: a round brick stack, a round tank or silo, a column, or plain stone walls (a castle's tower, a
   * gatehouse, a monument). Drawn with no house's doors or windows. */
  structure:z.enum(['chimney','tank','silo','column','masonry']).optional(),
  /** How tall its tower or spire is (metres), where that is known: a church. */
  towerHeight:z.number().min(5).max(200).optional(),
  /** Optional name from map data: drawn as plain lettering on a shop's fascia (signage.ts), and shown in review documents. */
  name:z.string().optional(),
  /** What kind of business is here (map data: shop=* / amenity=*): the style of its sign (signage.ts). */
  business:z.enum(BUSINESS_KINDS).optional(),
  /** The chain it belongs to (map data: brand=*), when the map gives one: its sign colours (brandSigns.ts). */
  brand:z.string().optional(),
  /**
   * 'map': the outline is from map data (OpenStreetMap). 'reference': from a
   * licensed reference where the map has none (machine-detected outlines,
   * documented with the location). 'approximate': our placeholder where the
   * street is built up but neither has an outline (position, size and use
   * are not from any survey).
   */
  source:z.enum(['map','reference','approximate']).default('map'),
  /** Why an approximate building is there (a mapped business or address point, or a gap in a built-up frontage). */
  evidence:z.string().optional(),
  /** Roof drawn: flat behind a parapet, or pitched (a gable along the longer side; four-sided outlines only). */
  roof:z.enum(['flat','pitched']).default('flat'),
  /** 'low': a background building (far from the modelled roads) drawn with walls and roof only, no windows. */
  detail:z.enum(['full','low']).default('full'),
  colour:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional()
}).strict();

/**
 * A ground area (tools/centres/real/ground.py): a surface car park, a yard, paving (a square, in front of shops), a park,
 * a playing field, farmland, a wood, water (map data; the rest is grass); a garden
 * around houses and an access route (footway, service road) are drawn from
 * map data and our estimate (see the location's description). A street is
 * the carriageway of a mapped road not driven in the exercise (surface only). 'verge': grass laid over a yard along its road (yards.ts).
 */
export const AreaSchema=z.object({
  kind:z.enum(['grass','parking','garden','green','access','street','paved','yard','pitch','field','meadow','wood','sand','water','verge']),
  polygon:z.array(point).min(3),
  /** The first corner of the area it carries on, so that it is coloured as that one (pavedGaps.ts). */
  like:point.optional()
}).strict();

/** Street furniture placed from map data: a bus stop pole where one is mapped, a petrol station's forecourt. */
export const FurnitureSchema=z.object({
  kind:z.enum(['bus-stop','fuel-station']),
  position:point,
  /** Compass direction the flag faces (towards the road), degrees. */
  facingDeg:z.number().default(0),
  source:z.string().optional(),
  /** Stop name and indicator from the reference (for example "High Street", "Stop C"), drawn on the flag. */
  name:z.string().optional(),
  indicator:z.string().optional(),
  /** A shelter is mapped at this stop. */
  shelter:z.boolean().default(false),
  /** A petrol station's chain (map data: brand=*). */
  brand:z.string().optional()
}).strict();

/**
 * A scenery model placed by asset id (src/assets/models.ts). Optional at run
 * time: licensed models may be absent, and then the location looks as before.
 */
export const PlacedModelSchema=z.object({
  id:z.string().min(1),
  asset:z.string().min(1),
  position:point,
  /** Compass direction the model's front faces, degrees. */
  facingDeg:z.number(),
  /** Block whose simple box is hidden when the model is shown (its collision stays). */
  replacesBlock:z.string().optional()
}).strict();

/**
 * A marked parking bay (a car park): a rectangle `width` across and `depth` deep, with white lines down both sides and
 * across the back. `headingDeg` (clockwise from north) points from the bay's open end, on the aisle, to its back.
 * The bay parking drills use them (src/test/manoeuvres.ts); a car parked in one is a `parked-vehicle` block.
 */
export const BaySchema=z.object({
  id:z.string().min(1),
  /** The middle of the bay. */
  position:point,
  headingDeg:z.number(),
  width:z.number().min(2).max(4).default(2.4),
  depth:z.number().min(4).max(7).default(4.8),
  /** A blue badge bay (wider margins painted, the wheelchair sign on the ground). */
  kind:z.enum(['standard','disabled']).default('standard'),
  /** The bay the drills use first, when it is free. */
  practice:z.boolean().default(false)
}).strict();

export const HouseStyle=z.enum(['terrace','semi','semi-bay','detached']);
export const HousePalette=z.enum(['red-brick','brown-brick','buff-brick','render-cream','render-white']);

/**
 * A row of houses along one side of a road, generated from a few reusable
 * variants (src/world/streetscape.ts). Styles and palettes repeat in the
 * order given, so a street reads as planned rather than random.
 */
export const FrontageSchema=z.object({
  side:z.enum(['left','right']),
  /** Distances along the road centreline, metres. */
  from:z.number(),
  to:z.number(),
  styles:z.array(HouseStyle).min(1),
  palettes:z.array(HousePalette).min(1),
  /** Front garden depth from the back of the pavement to the house front. */
  setback:z.number().min(1.5).max(15).default(6),
  backGarden:z.number().min(4).max(30).default(14)
}).strict();

export const StreetscapeSchema=z.object({
  roadId:z.string(),
  /** Seed for door colours, boundaries, bins and cars on drives. */
  seed:z.number().int().default(1),
  frontages:z.array(FrontageSchema).min(1),
  /** Street lights alternate sides at this spacing (0 = none). */
  lampSpacing:z.number().min(0).default(32),
  /** Road gullies in the gutter on both sides at this spacing (0 = none). */
  drainSpacing:z.number().min(0).default(24),
  /** Share of drives with a car on them. */
  carsOnDrives:z.number().min(0).max(1).default(.45),
  /** Kerbside spots where a car is parked (e.g. the learner's start): no drive or dropped kerb within 4 m. */
  noDrivesAt:z.array(point).default([])
}).strict();

/**
 * A stretch of motorway (src/motorway, tools/scenes/build_motorway.mjs): a place that has one is driven along it, from one
 * junction's slip road on to the next one's slip road off. It is not among `roads`: those are the streets.
 */
export const MotorwaySchema=z.object({
  /** Its number, as on its signs ("M5"). */
  ref:z.string(),
  speedLimitMph:z.number().int().min(20).max(70),
  /** The middle of the carriageway driven, the way it is driven, and of the other one, the way that one is. */
  driven:z.array(point).min(2),other:z.array(point).min(2),
  lanes:z.number().int().min(2).max(4),
  laneWidth:z.number().min(3).max(4),
  /** The hard shoulder's width (metres). */
  shoulder:z.number().min(2).max(4),
  /** The slip roads, from the junction on and off to the junction; what the signs say of where it leads. */
  on:z.object({ref:z.string(),line:z.array(point).min(2)}).strict(),
  off:z.object({ref:z.string(),line:z.array(point).min(2),to:z.array(z.string()),roads:z.array(z.string())}).strict(),
  /** Roads over it: where, which way, and how wide. */
  bridges:z.array(z.object({x:z.number(),z:z.number(),headingDeg:z.number(),width:z.number()}).strict()).default([])
}).strict();

/**
 * A country lane driven from one end to the other (Guided practice, Country roads): single track, no pavement or kerb, a
 * bank with a hedge on it on both sides (world/lanes). Only the scenes made for those lessons have one; nothing of it
 * is done anywhere else. Distances are metres along `way`; left and right are the learner's.
 */
const laneSide=z.enum(['left','right']);
export const LaneSchema=z.object({
  /** The roads driven, in order, each along its centreline (1) or against it (-1). */
  way:z.array(z.object({roadId:z.string(),dir:z.union([z.literal(1),z.literal(-1)])}).strict()).min(1),
  /** Where the lane is wider: passing places, and the lay-bys the drive begins and ends in. `at`: the middle. */
  places:z.array(z.object({id:z.string().regex(/^[a-z0-9-]+$/),kind:z.enum(['passing','start','end']).default('passing'),at:z.number(),side:laneSide,
    length:z.number().min(8).max(40),depth:z.number().min(1.5).max(4)}).strict()),
  /** Ways into fields and farms, gaps in the bank. `open`: no gate across it. */
  gates:z.array(z.object({at:z.number(),side:laneSide,width:z.number().min(3).max(10),open:z.boolean().default(false)}).strict()).default([]),
  /** Mud off the fields on the road. */
  mud:z.array(z.object({at:z.number(),length:z.number().min(3).max(60)}).strict()).default([]),
  /** Who is met on the way, each once the learner is as far as `when` (actors/laneUsers.ts). */
  users:z.array(z.discriminatedUnion('kind',[
    /** One coming the other way. `backs`: it can back up (not with a trailer, but when nothing else is left). */
    z.object({kind:z.literal('oncoming'),id:z.string(),body:z.enum(['car','van','tractor']),when:z.number(),from:z.number(),mph:z.number().min(5).max(40),backs:z.boolean().default(true)}).strict(),
    /** One going the learner's way, slower: out of the gate at `from` if there is one there, off the road at `to`. */
    z.object({kind:z.literal('ahead'),id:z.string(),body:z.enum(['cyclist','tractor']),when:z.number(),from:z.number(),mph:z.number().min(3).max(25),to:z.number()}).strict(),
    /** Someone on foot on the learner's side, facing the traffic (Highway Code rule 2). */
    z.object({kind:z.literal('walker'),id:z.string(),when:z.number(),from:z.number(),to:z.number()}).strict()
  ])).default([])
}).strict();

export const LocationSchema=z.object({
  /** v2 adds junctions, one-way roads, building outlines and trees. */
  schemaVersion:z.union([z.literal(1),z.literal(2)]),
  id:z.string().regex(/^[a-z0-9-]+$/),
  name:z.string().min(1),
  /** Town shown in the location label (real places only; omitted for representative streets). */
  placeName:z.string().optional(),
  fidelity:Fidelity,
  drivingSide:z.enum(['left','right']),
  description:z.string().default(''),
  sources:z.array(z.object({
    title:z.string(),
    licence:z.string(),
    url:z.string().url().optional(),
    notes:z.string().optional()
  }).strict()),
  reviewStatus:z.enum(['unreviewed','in-review','approved']),
  roads:z.array(RoadSchema).min(1),
  blocks:z.array(BlockSchema).default([]),
  crossings:z.array(CrossingSchema).default([]),
  junctions:z.array(JunctionSchema).default([]),
  signals:z.array(SignalGroupSchema).default([]),
  buildings:z.array(BuildingSchema).default([]),
  /** Trees (`h`: how tall, metres, where it has been measured). */
  trees:z.array(point.extend({h:z.number().min(1).max(60).optional()}).strict()).default([]),
  /** Woods away from the roads, as clumps of trees this wide (`r`) and tall (`h`), metres. */
  woods:z.array(point.extend({r:z.number().min(2).max(20),h:z.number().min(2).max(60)}).strict()).default([]),
  /** Small things that stand beside the roads (map data). `facingDeg`: towards the road. */
  items:z.array(point.extend({kind:z.enum(['post-box','bench','bin','bollard','cycle-stand','pole']),facingDeg:z.number()}).strict()).default([]),
  /** Hedges, garden walls and fences beside the roads. */
  boundaries:z.array(z.object({kind:z.enum(['hedge','wall','fence']),height:z.number().min(.3).max(4),line:z.array(point).min(2)}).strict()).default([]),
  /** Ground between roads and buildings: grass (residential verges) or paving (a town centre). */
  ground:z.enum(['grass','paved']).default('grass'),
  areas:z.array(AreaSchema).default([]),
  furniture:z.array(FurnitureSchema).default([]),
  /** Street lights along every road at this spacing, in town layouts without a streetscape (0 = none). */
  townLampSpacing:z.number().min(0).default(0),
  /**
   * Cars parked at the kerb on residential streets (two-way, no centre line), as the share of the places where
   * parking is allowed (0 = none). Generated areas only: the assessed exercises place their parked cars themselves.
   */
  streetParking:z.number().min(0).max(1).default(0),
  /** Where no car is parked at the kerb, and no post, lamp or sign stands: it would be in the way of a decision route's car
   * or road users. */
  kerbClear:z.array(z.object({x:z.number(),z:z.number(),to:z.object({x:z.number(),z:z.number()}).optional()})).optional(),
  /** Roadworks a set has on its road (world/roadworks): the side driven at `headingDeg` closed from `x`, `z` on. */
  works:z.array(z.object({x:z.number(),z:z.number(),headingDeg:z.number(),length:z.number(),lights:z.literal(true).optional()})).optional(),
  /** Where a route's scenarios are (`at`): people gather round them, clear of the ways its own people walk (crowd.ts);
   * and nothing solid stands on those, nor where its cars go (`driven`: routeWays.ts). `seen`: what is to be seen at its questions,
   * as lines from the learner's car (townscape.ts). */
  gather:z.object({at:z.array(point),clear:z.array(z.array(point)),driven:z.array(z.array(point)),seen:z.array(z.tuple([point,point])).optional(),
    /** More people on the pavements ahead at its questions (crowd.ts). */
    busy:z.boolean().optional()}).optional(),
  /** Road ends whose give way line a route's scenarios settle where the map does not (decision/giveWay.ts): the roads it gives
   * way to (`to`; none: it is the main road, and has no line). */
  giveWay:z.array(z.object({road:z.string(),atEnd:z.boolean(),to:z.array(z.string())})).optional(),
  /** Turns the map says are banned (content/bannedTurns, world/bannedTurns.ts): each a junction and the ways on from there, in turn. No everyday car makes
   * one, and no free drive or mock test is sent round one; a set's way is its own. */
  bannedTurns:z.array(z.array(z.string()).min(2)).optional(),
  models:z.array(PlacedModelSchema).default([]),
  bays:z.array(BaySchema).default([]),
  motorway:MotorwaySchema.optional(),
  streetscape:StreetscapeSchema.optional(),
  lane:LaneSchema.optional(),
  spawn:z.object({position:point,headingDeg:z.number(),roadId:z.string()}).strict()
}).strict().superRefine((location,ctx)=>{
  const roadIds=new Set(location.roads.map(r=>r.id));
  if(roadIds.size!==location.roads.length)ctx.addIssue({code:'custom',message:'Road ids must be unique'});
  if(!roadIds.has(location.spawn.roadId))ctx.addIssue({code:'custom',message:`Spawn road "${location.spawn.roadId}" does not exist`});
  for(const crossing of location.crossings)
    if(!roadIds.has(crossing.roadId))ctx.addIssue({code:'custom',message:`Crossing "${crossing.id}" is on missing road "${crossing.roadId}"`});
  const blockIds=new Set(location.blocks.map(b=>b.id));
  for(const model of location.models)
    if(model.replacesBlock&&!blockIds.has(model.replacesBlock))ctx.addIssue({code:'custom',message:`Model "${model.id}" replaces missing block "${model.replacesBlock}"`});
  if(location.streetscape&&!roadIds.has(location.streetscape.roadId))ctx.addIssue({code:'custom',message:`Streetscape road "${location.streetscape.roadId}" does not exist`});
  for(const group of location.signals)for(const stop of group.stops)
    if(!roadIds.has(stop.roadId))ctx.addIssue({code:'custom',message:`Signals "${group.id}" stop on missing road "${stop.roadId}"`});
  for(const junction of location.junctions)for(const entry of junction.entries)
    if(!roadIds.has(entry))ctx.addIssue({code:'custom',message:`Junction "${junction.id}" lists missing road "${entry}"`});
});

export type Location=z.infer<typeof LocationSchema>;
export type Lane=z.infer<typeof LaneSchema>;
export type LanePlace=Lane['places'][number];
export type LaneUserDef=Lane['users'][number];
export type Road=z.infer<typeof RoadSchema>;
export type Block=z.infer<typeof BlockSchema>;
export type Bay=z.infer<typeof BaySchema>;
export type Crossing=z.infer<typeof CrossingSchema>;
export type Junction=z.infer<typeof JunctionSchema>;
export type SignalGroup=z.infer<typeof SignalGroupSchema>;
export type SignalStop=z.infer<typeof SignalStopSchema>;
export type Building=z.infer<typeof BuildingSchema>;
export type PlacedModel=z.infer<typeof PlacedModelSchema>;
export type Streetscape=z.infer<typeof StreetscapeSchema>;
export type Frontage=z.infer<typeof FrontageSchema>;

export function parseLocation(data:unknown):Location{
  const result=LocationSchema.safeParse(data);
  if(!result.success){
    throw new Error('Invalid location file:\n'+result.error.issues
      .map(i=>`  ${i.path.join('.')||'(root)'}: ${i.message}`).join('\n'));
  }
  return joinMappedCrossings(addMappedLights(addMappedCrossings(result.data)));
}
