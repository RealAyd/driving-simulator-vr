import type {Location,Road} from '../contracts';
import {onewayStreets} from './onewayStreets';
import {roadHalfWidth} from './roadGeometry';

/**
 * The lanes of a road, each way: how many, where each is, and what its arrow says. The map's own where it says
 * (content/roadLanes.json: tools/centres/lane_tags.py); otherwise half of them each way. The scene files have only how many
 * there are in all: on a road of three the line between the two ways is not in the middle.
 */
export type Move='left'|'ahead'|'right';

/** By the number of the map's way: "2,1;l|tr;": lanes the way the road is drawn, lanes back, and the arrows of each. */
export type RoadLanes=Readonly<Record<string,string>>;
/** The file, fetched only when a real place opens. */
export const loadRoadLanes=():Promise<RoadLanes|null>=>import('../../content/roadLanes.json').then(m=>m.default as RoadLanes,()=>null);

export interface Each{ahead:number;back:number;arrows?:{ahead:string[];back:string[]}}
/** Kept on the road itself (by a symbol: a copy of the road made to run on over the next piece keeps it). */
const EACH=Symbol('lanes each way');
type Known=Road&{[EACH]?:Each};

/** Gives the place's roads their lanes each way, those the map has as one-way first made so (once, as it opens). */
export function giveLanes(location:Location,map:RoadLanes|null):void{
  onewayStreets(location);
  if(map)for(const road of location.roads){
    const said=map[/-(\d{4,})(?:-[^-]*)?$/.exec(road.id)?.[1]??''];
    if(!said)continue;
    const [count='',ahead='',back='']=said.split(';'),[f=0,b=0]=count.split(',').map(Number),n=road.lanes.count;
    // (The map may have changed since the scene was made.)
    if(!f||(b===0)!==road.oneway||(!road.oneway&&n<3))continue;
    // (More lanes than are drawn, four at the most: fewer the way that has more.)
    let a=f,z=b;while(a+z>n&&a+z>1)if(a>=z)a--;else z--;
    if(a+z<n)continue;
    const list=(s:string,lanes:number)=>s?fitted(s.split('|'),lanes):[];
    (road as Known)[EACH]={ahead:a,back:z,arrows:{ahead:list(ahead,a),back:list(back,z)}};
  }
}
/** The arrows of more lanes than are drawn: those in the middle go; of fewer, none are known. */
function fitted(arrows:string[],lanes:number):string[]{
  if(arrows.length<lanes)return [];
  const out=[...arrows];
  while(out.length>lanes)out.splice(Math.floor(out.length/2),1);
  return out;
}

/** How many lanes go each way (one between the two ways, where the map does not say whose it is: neither's). */
export function lanesEach(road:Road):Each{
  const n=road.lanes.count;
  return (road as Known)[EACH]??(road.oneway?{ahead:n,back:0}:{ahead:Math.floor(n/2),back:Math.floor(n/2)});
}
export const lanesOn=(road:Road,dir:1|-1):number=>dir>0?lanesEach(road).ahead:lanesEach(road).back;

/** Where the line between the two ways is: metres left of the road's middle, the way the road is drawn. */
export function dividerOf(road:Road):number{
  const {ahead,back}=lanesEach(road);
  return road.oneway?-roadHalfWidth(road):(back-ahead)*road.lanes.width/2;
}

/** The middle of a lane (1: the left-hand one), metres left of the road's middle as it is driven, `dir` along it. */
export function laneMiddle(road:Road,dir:1|-1,lane:number):number{
  // (A lane and a half each way, where the map does not say: the middle of that.)
  const {ahead,back}=lanesEach(road),n=dir>0?ahead:back,spare=road.oneway?0:road.lanes.count-ahead-back;
  if(spare>0&&n===1)return roadHalfWidth(road)/2;
  return roadHalfWidth(road)-(Math.max(1,Math.min(Math.max(1,n),lane))-.5)*road.lanes.width;
}

/** The middle of the lane to keep to, metres left of the road's middle as it is driven: the left-hand one (half of its own half, on a
 * narrow road with one lane mapped for both ways). */
export const leftLane=(road:Road,dir:1|-1):number=>road.oneway||road.lanes.count>2?laneMiddle(road,dir,1):road.lanes.width*road.lanes.count/4;

/** The lanes whose arrows lead that way; none where the map has no arrows there. */
export function arrowLanes(road:Road,dir:1|-1,move:Move):number[]{
  const {arrows}=lanesEach(road),list=arrows?dir>0?arrows.ahead:arrows.back:[],letter=move==='ahead'?'t':move[0]!;
  return list.flatMap((a,i)=>a.includes(letter)?[i+1]:[]);
}

/** The lanes right for a way on: those the map's arrows give it, else the left-hand one for left and ahead and the right-hand
 * one for right (Highway Code rules 179 to 186). `points`: which way it leaves, where that is not what decides (the first exit
 * of a roundabout is taken from the left, though it may lead straight on: the arrow then points ahead). */
export function lanesFor(road:Road,dir:1|-1,move:Move,points:Move=move):number[]{
  const by=arrowLanes(road,dir,points),also=by.length?by:arrowLanes(road,dir,move);
  return also.length?also:[move==='right'?Math.max(1,lanesOn(road,dir)):1];
}

/** Which way out of a roundabout leads, by how much of the way round it is (0 to 1): by the way the roads point where they meet
 * it, splayed as they are, one in five was taken for another (told against the titles of 366 scenarios; by this, one in thirteen). */
export const roundPoints=(round:number):Move=>round<.26?'left':round<.53?'ahead':'right';
/** The same for its lane: the first exit is taken from the left whichever way it points. */
export const roundMove=(exit:number,round:number):Move=>exit<=1?'left':roundPoints(round);

/** Where each road has a line across it (metres along it), by the way driven: at lights, crossings and give way lines. */
export type LinesOf=(road:Road,dir:1|-1)=>readonly number[];
