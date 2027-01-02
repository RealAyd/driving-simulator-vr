import {headingFromDirection,type Block,type Location,type Road,type Vec2} from '../../contracts';
import {insidePolygon,onRoad,pointAtAlong,roadHalfWidth} from '../roadGeometry';
import {laneWay,type LaneWay} from './way';

/**
 * The banks beside a country lane: an earth bank from the edge of the tarmac with a hedge grown on it, on both sides, as the
 * lanes of Cornwall and Devon have them. Ours, not the map's: it says where the lane goes, and here and there that there is
 * a hedge; how high and how close they stand is as such lanes are. They stop at other roads, at ways into fields, and at
 * houses. Pure data: drawn by banksMesh.ts, and solid (`bankColliders`).
 */

/** From the tarmac to the foot of the bank (metres): a strip of grass and grit. */
export const VERGE=.22;
/** A piece of bank every so far (metres). */
const STEP=1.5;
/** Banks are made this far along the side roads, and this far past the ends of the way. */
const SIDE_ROADS=130;
/** Kept this clear of other roads, and of houses (metres). */
const CLEAR_ROAD=.15,CLEAR_HOUSE=1.2;
/** Shorter than this is no bank (metres). */
const LEAST=4;
/** The bank's height, and the top of the hedge on it, above the road (metres). */
const BANK=1.05,HEDGE=2.55;

/** A piece of bank seen from the lane: its foot, away from the lane, how high the bank is there and the hedge on it. */
export interface BankPoint{at:Vec2;out:Vec2;bank:number;top:number;/** Metres along the run. */along:number}
/** A bank with no gap in it, its foot from one end to the other; the lane is on its `right` going along it, or its left. */
export interface BankRun{points:BankPoint[];side:1|-1}

const wave=(s:number,seed:number)=>Math.sin(s*.113+seed)*.5+Math.sin(s*.047+seed*2.3)*.35+Math.sin(s*.31+seed*.7)*.15;
/** Every road with no pavement: in a place with a lane, the lanes. */
export const isLane=(road:Road)=>road.pavementWidth===0&&road.lanes.count===1;

const known=new WeakMap<Location,BankRun[]>();
export function laneBanks(location:Location):readonly BankRun[]{
  const way=laneWay(location);
  if(!way)return [];
  let runs=known.get(location);
  if(!runs)known.set(location,runs=plan(location,way));
  return runs;
}

function plan(location:Location,way:LaneWay):BankRun[]{
  const out:BankRun[]=[];
  const houses=location.buildings.map(b=>{const xs=b.footprint.map(p=>p.x),zs=b.footprint.map(p=>p.z);return {b,x0:Math.min(...xs)-CLEAR_HOUSE,x1:Math.max(...xs)+CLEAR_HOUSE,z0:Math.min(...zs)-CLEAR_HOUSE,z1:Math.max(...zs)+CLEAR_HOUSE}});
  const inHouse=(p:Vec2)=>houses.some(h=>p.x>h.x0&&p.x<h.x1&&p.z>h.z0&&p.z<h.z1)||houses.some(h=>insidePolygon(p,h.b.footprint));
  const free=(p:Vec2,o:Vec2)=>[0,.9,1.8].every(d=>{const q={x:p.x+o.x*d,z:p.z+o.z*d};return !inHouse(q)})
    &&[0,.7,1.4,2.1].every(d=>!onRoad(location,p.x+o.x*(d+CLEAR_ROAD),p.z+o.z*(d+CLEAR_ROAD)));
  /** One side of a road, or of the way: cut where something else is. */
  const side=(length:number,sign:1|-1,seed:number,at:(s:number)=>{p:Vec2;right:Vec2;edge:number}|null)=>{
    let run:BankPoint[]=[];
    const end=()=>{if(run.length>1&&run.at(-1)!.along-run[0]!.along>=LEAST)out.push({points:run.map(p=>({...p,along:p.along})),side:sign});run=[]};
    const n=Math.max(1,Math.round(length/STEP));
    for(let k=0;k<=n;k++){
      const s=length*k/n,q=at(s);
      if(!q){end();continue}
      const o={x:q.right.x*sign,z:q.right.z*sign},p={x:q.p.x+o.x*(q.edge+VERGE),z:q.p.z+o.z*(q.edge+VERGE)};
      if(!free(p,o)){end();continue}
      run.push({at:p,out:o,along:s,bank:BANK+wave(s,seed)*.22,top:HEDGE+wave(s*1.7,seed+4)*.4});
    }
    end();
  };
  const gated=(s:number,sd:'left'|'right')=>location.lane!.gates.some(g=>g.side===sd&&Math.abs(s-g.at)<g.width/2);
  for(const sign of [-1,1] as const){
    const sd=sign<0?'left':'right';
    side(way.length,sign,sign*3.1,s=>{if(gated(s,sd))return null;const d=way.direction(s);return {p:way.point(s),right:{x:-d.z,z:d.x},edge:way.edge(s,sd)}});
  }
  location.roads.forEach((road,i)=>{
    if(way.roads.has(road.id)||!isLane(road))return;
    const length=road.centreline.reduce((n,p,k,l)=>k?n+Math.hypot(p.x-l[k-1]!.x,p.z-l[k-1]!.z):0,0),half=roadHalfWidth(road);
    for(const sign of [-1,1] as const)side(length,sign,i*1.7+sign,s=>{
      const p=pointAtAlong(road,s);
      if(!near(way,p))return null;
      const a=pointAtAlong(road,Math.max(0,s-1.5)),b=pointAtAlong(road,Math.min(length,s+1.5)),l=Math.hypot(b.x-a.x,b.z-a.z)||1;
      return {p,right:{x:-(b.z-a.z)/l,z:(b.x-a.x)/l},edge:half};
    });
  });
  return out;
}
/** Whether a place is within SIDE_ROADS of the way. */
function near(way:LaneWay,p:Vec2):boolean{return way.points.some(q=>Math.abs(q.x-p.x)<SIDE_ROADS&&Math.abs(q.z-p.z)<SIDE_ROADS)}

/** How far into the bank a car comes before it is stopped (metres): it brushes the grass first. */
const SOFT=.12,THICK=1;
/** The banks as boxes the car cannot go through, and the gates. */
export function bankColliders(location:Location):Block[]{
  const out:Block[]=[];
  for(const [r,run] of laneBanks(location).entries())for(let i=0;i+1<run.points.length;i++){
    const a=run.points[i]!,b=run.points[i+1]!,l=Math.hypot(b.at.x-a.at.x,b.at.z-a.at.z);
    if(l<.05)continue;
    const d={x:(b.at.x-a.at.x)/l,z:(b.at.z-a.at.z)/l},o={x:-d.z*run.side,z:d.x*run.side},m=SOFT+THICK/2;
    // (One thing from end to end: along it is one touch, not one for each piece.)
    out.push({id:`lane-bank-${r}`,kind:'hedge',position:{x:(a.at.x+b.at.x)/2+o.x*m,z:(a.at.z+b.at.z)/2+o.z*m},headingDeg:headingFromDirection(d)*180/Math.PI,
      size:{width:THICK,depth:l,height:(a.top+b.top)/2},occludes:true,shape:'box'});
  }
  for(const [k,g] of laneGates(location).entries())if(!g.open)
    out.push({id:`lane-gate-${k}`,kind:'wall',position:{x:(g.a.x+g.b.x)/2,z:(g.a.z+g.b.z)/2},headingDeg:headingFromDirection({x:g.b.x-g.a.x,z:g.b.z-g.a.z})*180/Math.PI,
      size:{width:.15,depth:Math.hypot(g.b.x-g.a.x,g.b.z-g.a.z),height:1.2},occludes:false,shape:'box'});
  return out;
}

/** A field gate stands this far back from the tarmac (metres). */
export const GATE_BACK=3.1;
export interface LaneGate{a:Vec2;b:Vec2;/** Away from the lane. */out:Vec2;open:boolean}
export function laneGates(location:Location):LaneGate[]{
  const way=laneWay(location);
  if(!way)return [];
  return location.lane!.gates.map(g=>{
    const sign=g.side==='left'?-1:1,at=(s:number)=>way.point(s,sign*(way.edge(s,g.side)+GATE_BACK)),d=way.direction(g.at);
    return {a:at(g.at-g.width/2),b:at(g.at+g.width/2),out:{x:-d.z*sign,z:d.x*sign},open:g.open};
  });
}
