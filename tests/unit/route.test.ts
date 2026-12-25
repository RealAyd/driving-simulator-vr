import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {RoadNetwork} from '../../src/test/route';
import goodmayesJson from '../../content/locations/goodmayes.json';

const goodmayes=parseLocation(goodmayesJson);

describe('Mock test routes',()=>{
  const net=new RoadNetwork(goodmayes);
  const sp=goodmayes.spawn;
  const start=net.locate(sp.position.x,sp.position.z,sp.headingDeg*Math.PI/180)!;
  it('start on the road the learner is on, the way the car faces',()=>{
    expect(start.road.name).toBe('Ashgrove Road');
  });
  it.each([1,2,3,4,5])('seed %i: about 2.5–3.5 km with 8 or more directions, each to a road joining at that point',seed=>{
    const route=net.plan(start,2800,seed);
    expect(route.length).toBeGreaterThan(2400);
    expect(route.steps.length).toBeGreaterThanOrEqual(8);
    for(const [i,s] of route.steps.entries()){
      expect(s.say).toMatch(/^(Then )?((T|t)ake the|(A|a)t the (end of the road|junction|roundabout|traffic lights))/);
      // The next road passes (or starts) within a few metres of the manoeuvre.
      const d=Math.min(...s.to.road.centreline.map(p=>Math.hypot(p.x-s.at.x,p.z-s.at.z)));
      expect(d,`${s.say} → ${s.to.road.name}`).toBeLessThan(25);
      if(i>0)expect(s.distance).toBeGreaterThan(route.steps[i-1]!.distance);
    }
  });
});

describe('"At the traffic lights"',()=>{
  // A main road west to east with a set of lights on it 40 m on, and a side road 12 m short of them; and a crossroads at the lights.
  const place=()=>{
    const l=structuredClone(goodmayes),like=l.roads.find(r=>!r.oneway&&r.lanes.count===2)!;
    const road=(id:string,line:Array<[number,number]>)=>{const r={...structuredClone(like),id,name:id,level:0,centreline:line.map(([x,z])=>({x,z}))};delete r.ends;delete r.pavementProfile;return r};
    Object.assign(l,{roads:[road('west',[[-400,0],[0,0]]),road('east',[[0,0],[400,0]]),road('north',[[0,0],[0,-400]]),road('south',[[0,400],[0,0]]),road('side',[[-24,0],[-24,300]])],junctions:[],crossings:[],
      signals:[{id:'s',kind:'junction',position:{x:0,z:0},stops:[{roadId:'west',along:388,dir:1,line:true},{roadId:'south',along:388,dir:1,line:true}]}]});
    return l;
  };
  const kinds=(from:{x:number;z:number;h:number})=>{
    const net=new RoadNetwork(place()),at=net.locate(from.x,from.z,from.h)!,out=new Map<string,Set<string>>();
    for(let seed=1;seed<=30;seed++)for(const s of net.plan(at,500,seed).steps.slice(0,1))(out.get(s.to.road.id)??out.set(s.to.road.id,new Set()).get(s.to.road.id)!).add(s.say);
    return out;
  };
  it('is said where the lights face the way in, not of a side road just before their line',()=>{
    const west=kinds({x:-200,z:-1.5,h:Math.PI/2});
    expect([...west.get('north')??[]]).toEqual(['At the traffic lights, turn left.']);
    expect([...west.get('side')??['Take the next road on the right.']]).toEqual(['Take the next road on the right.']);
  });
  it('nor where a road comes to the junction with no lights of its own',()=>{
    for(const [,said] of kinds({x:200,z:1.5,h:-Math.PI/2}))for(const t of said)expect(t).not.toMatch(/traffic lights/);
  });
});
