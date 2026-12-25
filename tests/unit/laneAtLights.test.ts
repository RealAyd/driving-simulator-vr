import {describe,expect,it} from 'vitest';
import type {Location,Vec2} from '../../src/contracts';
import {loadScene} from './decisionDrive';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import {inLaneAtLights} from '../../src/decision/laneAtLights';
import {decisionPath} from '../../src/decision/plan';
import {roadHalfWidth,surfaceAt} from '../../src/world/roadGeometry';
import {TrafficSignals} from '../../src/world/trafficSignals';

/** How far right of the middle of its lane the way is where it goes over each line on a road of two lanes or more its way, and by how much
 * the car (1.75 m wide) is then over the line between two lanes. */
function lanesAt(place:Location,path:Vec2[]){
  const out:Array<{id:string;off:number;over:number}>=[];
  for(const st of new TrafficSignals(place).stops){
    const lanes=st.road.oneway?st.road.lanes.count:Math.floor(st.road.lanes.count/2),half=roadHalfWidth(st.road),width=st.road.lanes.width;
    if(lanes<2)continue;
    const fx=Math.sin(st.heading),fz=-Math.cos(st.heading),on=(p:Vec2)=>(p.x-st.x)*fx+(p.z-st.z)*fz;
    for(let i=1;i<path.length;i++){
      const a=path[i-1]!,b=path[i]!,u=on(a),v=on(b);
      if(u>=0||v<0||((b.x-a.x)*fx+(b.z-a.z)*fz)/(Math.hypot(b.x-a.x,b.z-a.z)||1)<.95)continue;
      const t=-u/(v-u),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,left=(x-st.x)*fz-(z-st.z)*fx;
      if(Math.abs(left)>half)continue;
      const lane=Math.min(lanes-1,Math.max(0,Math.floor((half-left)/width))),off=half-left-(lane+.5)*width;
      out.push({id:st.id,off,over:(off<0&&lane===0)||(off>0&&lane===lanes-1)?0:Math.max(0,Math.abs(off)+.875-width/2)});
    }
  }
  return out;
}

/** A one-way road of three lanes of 3.5 m north (−z), lights across it at z=−100. */
const road={id:'road',name:'Test Road',oneway:true,level:0,surfaceHeight:0,speedLimitMph:30,lanes:{count:3,width:3.5},centreline:[{x:0,z:0},{x:0,z:-300}]};
const place={roads:[road],crossings:[],junctions:[],signals:[{id:'lights',kind:'junction',stops:[{roadId:'road',along:100,dir:1,line:true}],crossings:[]}]} as unknown as Location;
/** Straight along the road, `left` of its middle (metres). */
const straight=(left:number):Vec2[]=>Array.from({length:91},(_,i)=>({x:-left,z:-i*3}));
const at=(path:Vec2[],z:number)=>-path.reduce((a,b)=>Math.abs(b.z-z)<Math.abs(a.z-z)?b:a).x;

describe('the lane the car waits in at the lights (the owner, 25 December 2026: "in the middle of crossing over the side lane")',()=>{
  it('across the line between two lanes, it moves over into one by the line, and back',()=>{
    const path=inLaneAtLights(place,straight(2)); // (.25 m left of the line between the left-hand lane and the middle one)
    expect(at(path,-99)).toBeCloseTo(3.5,1);
    expect(at(path,-93)).toBeCloseTo(3.5,1);
    expect(at(path,-30)).toBe(2);
    expect(at(path,-150)).toBe(2);
    // (No swerve: under 1 in 6.)
    for(let i=1;i<path.length;i++)expect(Math.abs(path[i]!.x-path[i-1]!.x)).toBeLessThan(3/6);
  });
  it('in the middle of its lane as it is, nothing moves',()=>{
    const way=straight(3.4);
    expect(inLaneAtLights(place,way)).toBe(way);
  });
  it('turning right next, it takes the right-hand one of the two',()=>{
    const way=[...straight(1.75).slice(0,39),...[1,2,3,4,5].map(k=>({x:-1.75+k*3,z:-116}))];
    expect(at(inLaneAtLights(place,way),-99)).toBeCloseTo(0,1);
  });
  it('not into something parked in that lane; past a post before it, it moves over later',()=>{
    const car={x:-4.2,z:-94,heading:0,halfWidth:.9,halfLength:2.2},post={x:-4.3,z:-80,heading:0,halfWidth:.7,halfLength:.7};
    expect(at(inLaneAtLights(place,straight(2),[car]),-99)).toBe(2);
    const path=inLaneAtLights(place,straight(2),[post]);
    expect(at(path,-99)).toBeCloseTo(3.5,1);
    expect(at(path,-81)).toBeLessThan(at(inLaneAtLights(place,straight(2)),-81)-.2);
  });

  it('on a road that begins just before its line, and bends there, it does not jump sideways',()=>{
    // (The road from z=-94, first 20 degrees to the right, then north; the lights 6.5 m along it. The way comes from the south-west.)
    const short={...road,id:'short',centreline:[{x:-2,z:-94},{x:0,z:-99.5},{x:0,z:-300}]};
    const there={...place,roads:[short],signals:[{id:'lights',kind:'junction',stops:[{roadId:'short',along:6.5,dir:1,line:true}],crossings:[]}]} as unknown as Location;
    const way=[...Array.from({length:31},(_,i)=>({x:-14.5+i*.36,z:-64-i})),...Array.from({length:80},(_,i)=>({x:-3.5+Math.min(1.8,i*.36),z:-95-i}))];
    const path=inLaneAtLights(there,way);
    expect(at(path,-100)).toBeCloseTo(3.5,1);
    const right=(i:number)=>path[i]!.x-way[i]!.x;
    for(let i=1;i<path.length;i++)expect(Math.abs(right(i)-right(i-1))/Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z)).toBeLessThan(.2);
  });

  // (The A10 at White Hart Lane is a few metres after a right turn into it, Ewell Road after a hairpin; York Road and Farnborough Road were
  // driven between two lanes, and are narrower just past the line; Nottingham Road is left by a sharp turn just past it.)
  it.each(['tottenham-1','leeds-old-fire-station-2','farnborough-2','tolworth-london-1','loughborough-1'])('%s: at no line does the car stand over the line between two lanes, and no corner of it leaves the road for that',async id=>{
    const route=DECISION_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,lines=lanesAt(place,path);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.filter(l=>l.over>0).map(l=>`${l.id} ${l.off.toFixed(2)}`)).toEqual([]);
    const kept=place.signals;
    place.signals=[];
    const was=decisionPath(place,route,keepClear)!;
    place.signals=kept;
    const off=(way:Vec2[],i:number)=>{
      const a=way[Math.max(0,i-1)]!,b=way[Math.min(way.length-1,i+1)]!,p=way[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,x=(b.x-a.x)/l,z=(b.z-a.z)/l;
      return [[1.4,.85],[1.4,-.85],[-1.4,.85],[-1.4,-.85]].filter(([f,r])=>surfaceAt(place,p.x+x*f!-z*r!,p.z+z*f!+x*r!)?.kind!=='carriageway').length;
    };
    expect(path.length).toBe(was.length);
    expect(path.filter((p,i)=>Math.hypot(p.x-was[i]!.x,p.z-was[i]!.z)>.02&&off(path,i)>off(was,i)).map(p=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`)).toEqual([]);
  },120_000);
});
