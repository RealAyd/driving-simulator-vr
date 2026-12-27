import {parseLocation} from '../../src/contracts';
import {PLAN_REACH} from '../../src/decision/plan';
import {RoadNetwork} from '../../src/test/route';
import {pointAtAlong} from '../../src/world/roadGeometry';

/** The drawing's side: a way is fitted to whole steps of a square this big, so nothing in it says where on Earth it is. */
export const SIDE=200;
type Point=[number,number];

/** The fewest of the points that keep the line within `slack` of where it was. */
export function thinned(line:readonly Point[],slack:number):Point[]{
  const keep=new Set([0,line.length-1]),todo:Array<[number,number]>=[[0,line.length-1]];
  while(todo.length){
    const [a,b]=todo.pop()!,[ax,ay]=line[a]!,[bx,by]=line[b]!,l2=(bx-ax)**2+(by-ay)**2||1e-9;
    let far=slack,at=-1;
    for(let i=a+1;i<b;i++){
      const [x,y]=line[i]!,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l2)),d=Math.hypot(ax+t*(bx-ax)-x,ay+t*(by-ay)-y);
      if(d>far){far=d;at=i}
    }
    if(at>=0){keep.add(at);todo.push([a,at],[at,b])}
  }
  return [...keep].sort((a,b)=>a-b).map(i=>line[i]!);
}

/** A line of metres (east, south) as its drawing: [x, y, x, y, …], north up, in the middle of the square. */
export function fitted(line:readonly Point[]):number[]{
  const xs=line.map(p=>p[0]),ys=line.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const k=SIDE/Math.max(x1-x0,y1-y0,1e-9);
  return thinned(line.map(([x,y]):Point=>[SIDE/2+(x-(x0+x1)/2)*k,SIDE/2+(y-(y0+y1)/2)*k]),1).flatMap(p=>p.map(Math.round));
}

/** The roads a set drives, as its drawing (src/ui/routeIllustration.ts); null when its points cannot be reached in their order. */
export function shapeOf(scene:{location:unknown},set:{start:number[];through?:number[][]}):number[]|null{
  const net=new RoadNetwork(parseLocation(scene.location)),[x,z,heading]=set.start as [number,number,number];
  const start=net.locate(x,z,heading*Math.PI/180);
  const way=start&&net.planThrough(start,(set.through??[]).map(([x,z])=>({x:x!,z:z!})),20,PLAN_REACH);
  if(!way)return null;
  return fitted(way.legs.flatMap(l=>{
    const n=Math.max(1,Math.ceil(Math.abs(l.to-l.from)/8));
    return Array.from({length:n+1},(_,i):Point=>{const p=pointAtAlong(l.road,l.from+(l.to-l.from)*i/n);return [p.x,p.z]});
  }));
}
