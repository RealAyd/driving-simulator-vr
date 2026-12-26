import {colourOf,type ColourName} from './colourNames';
import type {Road,Vec2} from '../contracts';

/**
 * The working vehicles among the everyday traffic: vans, lorries, and now and then a police car, an ambulance or a fire
 * engine (driven as anyone is, their blue lights off). What each is, how big, how common, and where the big ones go.
 * Plain data and sums, no engine imports: the traffic (traffic.ts), the camera (framing) and the drawing
 * (assets/workVehicles.ts) all read it here.
 */
export type WorkKind='van'|'lorry'|'police'|'ambulance'|'fire-engine';
export type WorkId='van-small'|'van-medium'|'van-large'|'lorry-box'|'lorry-rigid'|'lorry-tipper'|'lorry-refuse'|'police-car'|'ambulance'|'fire-engine';

export interface WorkVehicle{
  kind:WorkKind;
  /** Its body (metres; the mirrors fold): what is solid, given way to and passed. */
  halfLength:number;halfWidth:number;height:number;
  /** From its middle to each axle (metres): a long one is lined up between the two. */
  axle:number;
  /** How hard it pulls away (m/s²; a car 1.6). */
  pull:number;
  /** Of a hundred of the everyday vehicles, how many are this. */
  share:number;
}
/** One in eight a van, one in twenty-five a lorry, one in forty an emergency vehicle. */
export const WORK:Record<WorkId,WorkVehicle>={
  'van-small':{kind:'van',halfLength:2.25,halfWidth:.92,height:1.86,axle:1.38,pull:1.5,share:4.5},
  'van-medium':{kind:'van',halfLength:2.6,halfWidth:.98,height:2.02,axle:1.6,pull:1.4,share:4.5},
  'van-large':{kind:'van',halfLength:2.95,halfWidth:1.02,height:2.62,axle:1.82,pull:1.25,share:3.5},
  'lorry-box':{kind:'lorry',halfLength:3.95,halfWidth:1.2,height:3.4,axle:2.1,pull:.9,share:1.6},
  'lorry-rigid':{kind:'lorry',halfLength:4.9,halfWidth:1.25,height:3.8,axle:2.75,pull:.75,share:1.1},
  'lorry-tipper':{kind:'lorry',halfLength:4.1,halfWidth:1.25,height:3.05,axle:2.1,pull:.8,share:.7},
  'lorry-refuse':{kind:'lorry',halfLength:4.65,halfWidth:1.25,height:3.45,axle:2.3,pull:.75,share:.6},
  'police-car':{kind:'police',halfLength:2.3,halfWidth:.95,height:1.6,axle:1.35,pull:1.6,share:1.2},
  ambulance:{kind:'ambulance',halfLength:3.2,halfWidth:1.1,height:2.85,axle:1.95,pull:1.2,share:.8},
  'fire-engine':{kind:'fire-engine',halfLength:4,halfWidth:1.25,height:3.25,axle:2.1,pull:.9,share:.5}
};
export const WORK_IDS=Object.keys(WORK) as WorkId[];

/** Driven as a bus is: lined up between its axles, wide round a corner, kept to the through roads. */
export const isLong=(kind:string)=>kind==='bus'||isBig(kind);
/** The long ones but buses: kept to wide roads, and out of the way of a question. */
export const isBig=(kind:string)=>kind==='lorry'||kind==='ambulance'||kind==='fire-engine';
/** One taller than this (metres) hides what is behind it from a car's seat and from the camera over the car. */
export const TALL=2.2;
export const isTall=(as:WorkId|undefined)=>!!as&&WORK[as].height>TALL;

/** The one of about a car's size that goes in its place on a decision test's streets: a small van for any van, a police car
 * (`police` false: none). */
export const carSized=(as:WorkId|undefined,police=true):WorkId|undefined=>as&&(WORK[as].kind==='van'?'van-small':as==='police-car'&&police?as:undefined);
/** What works on a set's streets (Traffic's options): no police car, which is white, where one of the set's own is called by white or silver. */
export const setWork=(set:{id:string;actors:readonly{name:string}[]}):{work:string;asCars:true;police:boolean}=>
  ({work:set.id,asCars:true,police:!set.actors.some(a=>/^(white|silver)$/.test(colourOf(a.name)??''))});

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return (h^h>>>13)>>>0};
/**
 * What each of `count` everyday vehicles is (undefined: a car), the same every time for a `key`. Spread evenly, not thrown
 * like dice: any run of twenty-six has its three vans and its lorry, and which they are differs from key to key.
 */
export function workMix(key:string,count:number):Array<WorkId|undefined>{
  const start=hash(key)/4294967296,out:Array<WorkId|undefined>=[];
  for(let i=0;i<count;i++){
    let u=(start+i*.6180339887498949)%1*100;
    out.push(WORK_IDS.find(id=>(u-=WORK[id].share)<0));
  }
  return out;
}

/** A van's paint, and the lettering on its sides (a line of the picture in assets/workVehicles.ts; undefined: plain). */
export interface VanLook{colour:string;sign?:number;says:readonly ColourName[]}
export const VAN_LOOKS:readonly VanLook[]=[
  {colour:'#eceeee',says:['white','silver']},
  {colour:'#eceeee',sign:0,says:['white','silver']},
  {colour:'#1f4688',says:['blue']},
  {colour:'#eceeee',says:['white','silver']},
  {colour:'#1d5a3a',sign:1,says:['green']},
  {colour:'#a3201d',says:['red']},
  {colour:'#eceeee',sign:2,says:['white','silver']},
  {colour:'#1f4688',sign:3,says:['blue']},
  {colour:'#a3201d',sign:4,says:['red']},
  {colour:'#1d5a3a',says:['green']}
];
/** A lorry's looks, likewise: its cab, and its box where it has one. */
export const LORRY_LOOKS:readonly {cab:string;box:string;sign?:number}[]=[
  {cab:'#eceeee',box:'#e6e8e8'},{cab:'#1f4688',box:'#e6e8e8',sign:5},{cab:'#a3201d',box:'#a3201d'},{cab:'#1d5a3a',box:'#e6e8e8',sign:6},{cab:'#eceeee',box:'#1f4688'}];

/** The look of the `i`th vehicle: none of `named`, the colours a question in hand calls somebody by ("the white van"). */
export function vanLook(i:number,named:readonly ColourName[]=[]):number{
  const n=VAN_LOOKS.length,first=i*7%n;
  for(let k=0;k<n;k++){const j=(first+k)%n;if(!VAN_LOOKS[j]!.says.some(s=>named.includes(s)))return j}
  return first;
}
/** The look whose paint this is (one with no lettering first), for a van called by a colour of its own. */
export function vanLookFor(colour:string):number{
  const name=colourOf(colour),i=VAN_LOOKS.findIndex(l=>l.sign===undefined&&name!==null&&l.says.includes(name));
  return i<0?0:i;
}

/** Wide enough for a lorry (metres of lane): a road with a centre line, or a carriageway of its own. Never a close or a
 * residential street: those have no centre line, and a one-way one's lane is 3 m. */
export const bigRoad=(road:Road)=>road.lanes.width>=3&&road.markings.centre!=='none'||!!road.oneway&&road.lanes.width>=3.2;

/** A big one keeps off the learner's own way this far ahead (metres): it would lead the learner to a question, and hide it. */
export const KEEP_AHEAD=320;
/** The points of a way from `s` metres along it, for the next `reach`, about every `step`, with the way it runs there. */
export function wayFrom(path:readonly Vec2[],s:number,reach:number,step=8):Array<Vec2&{dx:number;dz:number}>{
  const out:Array<Vec2&{dx:number;dz:number}>=[];
  let at=0,want=s;
  for(let i=1;i<path.length&&want<=s+reach;i++){
    const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    for(;l>0&&want<=at+l&&want<=s+reach;want+=step){const t=(want-at)/l;out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l})}
    at+=l;
  }
  return out;
}
