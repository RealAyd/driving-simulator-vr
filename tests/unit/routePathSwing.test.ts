import {describe,expect,it} from 'vitest';
import type {Road,Vec2} from '../../src/contracts';
import {routeLanePath} from '../../src/test/routePath';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

// The lane path past parked cars and out of a right turn, on plain made-up streets (two 3 m lanes, the lane line
// 1.5 m left of the centre line): the swing out past a parked car is gentle enough that the assistance's bend braking
// leaves a car at 30 mph alone (it took each sharp swing for a bend and held the car at 15-20 mph), cars parked close
// together are passed in one swing, and out of a right turn the car is on its lane before easing out for a car parked
// further along.
const road=(id:string,centreline:Vec2[])=>({id,name:id,oneway:false,lanes:{count:2,width:3},centreline}) as unknown as Road;
/** A car parked on the left kerb of a road running north from z = 0 (its middle 2.1 m left of the centre line). */
const parkedNorth=(along:number)=>({x:-2.1,z:-along,heading:0,halfWidth:.9,halfLength:2.2});
const THIRTY=13.4;

/** The path's offset towards the crown from the lane line of the northbound road (metres) at `along`. */
const outAt=(path:Vec2[],along:number)=>{
  const i=path.findIndex(p=>-p.z>=along),a=path[i-1]!,b=path[i]!,t=(along+a.z)/(a.z-b.z);
  return a.x+(b.x-a.x)*t+1.5;
};
/** The bend braking for a car at `speed` on the path every metre from `from` to `to` (the most asked for). */
const mostBraking=(path:Vec2[],from:number,to:number,speed:number)=>{
  const assist=new SteeringAssist(path,LEARNER_CAR);
  let most=0;
  for(let s=from;s<to;s++){
    const p=assist.pointAt(s),q=assist.pointAt(s+1);
    assist.placedAt(s);
    most=Math.max(most,assist.brakeFor({position:{x:p.x,y:0,z:p.z},heading:Math.atan2(q.x-p.x,-(q.z-p.z))},speed));
  }
  return most;
};

describe('lane path past parked cars',()=>{
  const north=road('north',[{x:0,z:0},{x:0,z:-400}]);
  const leg={road:north,dir:1 as const,from:0,to:400};

  it('swings out past a parked car gently: no bend braking at 30 mph',()=>{
    const path=routeLanePath([leg],[parkedNorth(200)]);
    // Room to pass (the two half widths and a clear gap: 2.4 m from the parked car's middle).
    expect(outAt(path,200)).toBeGreaterThan(1.8-.01);
    expect(mostBraking(path,20,380,THIRTY)).toBe(0);
  });

  it('passes cars parked close together in one swing, not in and out between them, where oncoming traffic can get by',()=>{
    // (Two 3.6 m lanes, the lane line 1.8 m left of the centre line; cars parked 2.7 m left of it.)
    const wide={road:{...north,lanes:{count:2,width:3.6}} as Road,dir:1 as const,from:0,to:400};
    const parkedWide=(along:number)=>({...parkedNorth(along),x:-2.7});
    const path=routeLanePath([wide],[parkedWide(180),parkedWide(215)]);
    // (Room to pass: 2.4 m from each parked car's middle, 1.5 m out from this lane line.)
    for(let s=180;s<=215;s+=1)expect(outAt(path,s)+.3).toBeGreaterThan(1.5-.01);
    expect(mostBraking(path,20,380,THIRTY)).toBe(0);
  });

  it('on a narrow street, goes back in at the gap between them, where traffic coming the other way can get by',()=>{
    // (In one swing the car was over the centre line the whole way, face to face with oncoming traffic.)
    const path=routeLanePath([leg],[parkedNorth(180),parkedNorth(215)]);
    for(const s of [180,215])expect(outAt(path,s)).toBeGreaterThan(1.8-.01);
    expect(outAt(path,197.5)).toBeLessThan(outAt(path,180)-.3);
  });
});

describe('lane path out of a right turn',()=>{
  // North 100 m, then right (east) along a road with a car parked 30 m along on its left kerb.
  const north=road('north',[{x:0,z:0},{x:0,z:-100}]),east=road('east',[{x:0,z:-100},{x:200,z:-100}]);
  const legs=[{road:north,dir:1 as const,from:0,to:100},{road:east,dir:1 as const,from:0,to:200}];
  const zAt=(path:Vec2[],x:number)=>{const i=path.findIndex(p=>p.x>=x),a=path[i-1]!,b=path[i]!;return a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x)};

  it('joins the lane in line with it',()=>{
    const path=routeLanePath(legs,[]);
    // (Every piece of the path from 3 m into the road on: heading along the road.)
    for(let i=0;i<path.length-1;i++){
      const p=path[i]!,q=path[i+1]!;
      if(p.x<3||p.x>40)continue;
      expect(Math.abs(Math.atan2(q.z-p.z,q.x-p.x))).toBeLessThan(.12);
    }
  });

  it('settles on the lane before easing out for a car parked further along',()=>{
    const path=routeLanePath(legs,[{x:30,z:-102.1,heading:Math.PI/2,halfWidth:.9,halfLength:2.2}]);
    // The lane line here is 1.5 m left of the centre line (z = -101.5); out towards the crown is +z.
    for(const x of [6,8])expect(zAt(path,x)+101.5).toBeLessThan(.3);
    // Out with room to pass by the car.
    expect(zAt(path,35)+101.5).toBeGreaterThan(1.8-.01);
  });
});

describe('lane path off a mini-roundabout',()=>{
  // North to a mini-roundabout (its middle at z = -50), left onto a road west from its edge.
  const north=road('north',[{x:0,z:0},{x:0,z:-44}]),west=road('west',[{x:-6,z:-50},{x:-200,z:-50}]);
  const legs=[{road:north,dir:1 as const,from:0,to:44},{road:west,dir:1 as const,from:0,to:194}];
  const mini={position:{x:0,z:-50},radius:8,discDiameter:2};

  it('eases off the way round into the road out: no kink at the end of it',()=>{
    const path=routeLanePath(legs,[],[mini]);
    let sharpest=0;
    for(let i=1;i<path.length-1;i++){
      const a=path[i-1]!,b=path[i]!,c=path[i+1]!;
      // (From halfway round on: the way out.)
      if(b.x>-3||Math.hypot(b.x,b.z+50)>20)continue;
      const turn=Math.abs(Math.atan2((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x),(b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)));
      sharpest=Math.max(sharpest,turn);
    }
    // (Before: about 75 degrees at once where the way round met the road out.)
    expect(sharpest).toBeLessThan(.6);
  });
});

describe('lane path into a turn',()=>{
  // North 100 m, then right (east); a car parked on the left kerb 70 m along, just short of the junction.
  const north=road('north',[{x:0,z:0},{x:0,z:-100}]),east=road('east',[{x:0,z:-100},{x:200,z:-100}]);
  const legs=[{road:north,dir:1 as const,from:0,to:100},{road:east,dir:1 as const,from:0,to:200}];

  it('is back on its lane to wait at the turn, not out where traffic coming the other way passes',()=>{
    const path=routeLanePath(legs,[parkedNorth(70)]);
    // Out with room to pass by the car.
    expect(outAt(path,70)).toBeGreaterThan(1.8-.01);
    // (Before: still 0.7 m out at the junction, at 1 in 16 back in.)
    expect(outAt(path,94)).toBeLessThan(.3);
  });

  it('comes off the right-hand lane of a one-way road onto its lane on the road turned into',()=>{
    // North on a one-way road of two lanes (in its right-hand lane to turn right), then right along a two-way road.
    const oneway={...north,oneway:true} as Road;
    const path=routeLanePath([{road:oneway,dir:1 as const,from:0,to:100},legs[1]!],[]);
    // (The lane line of the road turned into: 1.5 m left of its middle, z = -101.5.)
    for(const x of [15,20,30]){
      const i=path.findIndex(p=>p.x>=x),a=path[i-1]!,b=path[i]!,z=a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x);
      expect(Math.abs(z+101.5),`${x} m along`).toBeLessThan(.3);
    }
  });
});
