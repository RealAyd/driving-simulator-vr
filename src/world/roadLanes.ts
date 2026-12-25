import type {Location,Road} from '../contracts';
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
const known=new WeakMap<Road,Each>();

/** Gives the place's roads their lanes each way (once, as it opens). */
export function giveLanes(location:Location,map:RoadLanes|null):void{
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
    known.set(road,{ahead:a,back:z,arrows:{ahead:list(ahead,a),back:list(back,z)}});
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
  return known.get(road)??(road.oneway?{ahead:n,back:0}:{ahead:Math.floor(n/2),back:Math.floor(n/2)});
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

/** The lanes whose arrows lead that way; none where the map has no arrows there. */
export function arrowLanes(road:Road,dir:1|-1,move:Move):number[]{
  const {arrows}=lanesEach(road),list=arrows?dir>0?arrows.ahead:arrows.back:[],letter=move==='ahead'?'t':move[0]!;
  return list.flatMap((a,i)=>a.includes(letter)?[i+1]:[]);
}

/** The lane for a way on: the map's arrow for it, else the left-hand one for left and ahead and the right-hand one for right
 * (Highway Code rules 179 to 186). Of several with the same arrow the one furthest left. */
export function laneToTake(road:Road,dir:1|-1,move:Move):number{
  return arrowLanes(road,dir,move)[0]??(move==='right'?Math.max(1,lanesOn(road,dir)):1);
}
