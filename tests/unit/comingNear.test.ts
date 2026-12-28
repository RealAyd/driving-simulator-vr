import {describe,expect,it} from 'vitest';
import {comingNear,laneAhead,type Passer} from '../../src/decision/comingNear';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const line=(a:P,b:P,n:number):P[]=>Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}));
// Up to a line at z = -95, left round 6 m, and into the lane at z = -104, whose traffic comes from the right. The other lane, at -107.5, goes the other way.
const corner=Array.from({length:8},(_,i)=>{const a=(i+1)*Math.PI/16;return {x:-6+6*Math.cos(a),z:-98-6*Math.sin(a)}});
const left=[...line({x:0,z:0},{x:0,z:-98},98),...corner,...line({x:-7,z:-104},{x:-180,z:-104},173)],straight=line({x:0,z:0},{x:0,z:-300},300);
const along=(path:P[])=>{const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  return (d:number)=>{let i=1;while(i<path.length-1&&s[i]!<d)i++;const k=(d-s[i-1]!)/(s[i]!-s[i-1]!),a=path[i-1]!,b=path[i]!;return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}}};
const car={x:0,z:-95,heading:0},on=(path:P[])=>(d:number)=>along(path)(95+d);
const WEST=-Math.PI/2,EAST=Math.PI/2;
const one=(x:number,z:number,heading:number,speed:number,way:P[]):Passer=>({id:'traffic-1',x,z,heading,speed,halfLength:2.2,way});

describe('"go" is not asked with one of the everyday traffic coming near',()=>{
  const from=(x:number,speed:number,to=-40)=>one(x,-104,WEST,speed,line({x,z:-104},{x:to,z:-104},40));
  it('along the lane the car joins, within a few seconds',()=>{
    expect(comingNear(car,on(left),[from(35,8)])).not.toBeNull();
    expect(comingNear(car,on(left),[from(35,.5)]),'standing').toBeNull();
    expect(comingNear(car,on(left),[from(75,8)]),'far off').toBeNull();
    expect(comingNear(car,on(left),[from(60,14,20)]),'fast, its way known only so far').not.toBeNull();
    expect(comingNear(car,on(left),[from(-20,8)]),'gone by').toBeNull();
  });
  it('that turns off just before the car would be there (Farnborough 2, Aerospace Boulevard: never near its way, and there in every drive)',()=>{
    const off=one(35,-104,WEST,8,[...line({x:35,z:-104},{x:6,z:-104},15),{x:4,z:-102},{x:3.2,z:-98},...line({x:3.2,z:-96},{x:3.2,z:-60},18)]);
    expect(comingNear(car,on(left),[off])).not.toBeNull();
  });
  it('that turns off well before that, too: at the line nobody can know (Grantham Somerby 5, Gorse Rise: 31 to 49 m off at 27 mph, in 8 of 9 patterns)',()=>{
    const off=(x:number,speed:number)=>one(x,-104,WEST,speed,[...line({x,z:-104},{x:26,z:-104},10),{x:23.5,z:-106},{x:23,z:-109},...line({x:23,z:-111},{x:23,z:-140},15)]);
    expect(comingNear(car,on(left),[off(45,12)])).not.toBeNull();
    expect(comingNear(car,on(left),[off(90,12)]),'far off').toBeNull();
    expect(comingNear(car,on(left),[{...off(45,12),why:'behind traffic-2'},{...from(28,0),id:'traffic-2'}]),'behind one that stands').toBeNull();
  });
  it('whose tail is still across its nose as it turns into the road the car is to take (Cardigan 4, Park Avenue: a van), slowly too',()=>{
    const van=(speed:number,x=0,z=-98.5)=>({...one(x,z,-1.2,speed,line({x,z},{x:x-30,z:-104},15)),halfLength:2.6});
    expect(comingNear(car,on(left),[van(4.9)])).not.toBeNull();
    expect(comingNear(car,on(left),[van(.9)]),'rolling').not.toBeNull();
    expect(comingNear(car,on(left),[van(0)]),'standing: it waits for the car').toBeNull();
    expect(comingNear(car,on(left),[one(-14,-104,WEST,4.9,line({x:-14,z:-104},{x:-60,z:-104},22))]),'gone ahead').toBeNull();
  });
  it('that comes up beside it on a road alongside (Belvedere 2, Woolwich Road)',()=>{
    const beside=one(5,-88,-.2,8,[{x:5,z:-88},{x:3,z:-96},{x:-3,z:-103},{x:-9,z:-104},{x:-30,z:-104}]);
    expect(comingNear(car,on(left),[beside])).not.toBeNull();
  });
  it('that is crossing at its nose, wherever it goes (East Kilbride 1, the Mavor roundabout), and not one further off, or in the other lane going away',()=>{
    const across=(x:number,z:number)=>one(x,z,EAST,5,line({x,z},{x:x+40,z},20));
    expect(comingNear(car,on(straight),[across(-2,-105)])).not.toBeNull();
    expect(comingNear(car,on(left),[across(-2,-107.5)])).not.toBeNull();
    expect(comingNear(car,on(left),[across(12,-107.5)])).toBeNull();
    expect(comingNear(car,on(left),[across(-2,-118)])).toBeNull();
  });
  it('and not in the other lane of the road it turns off, though that lies "before" the lane it joins (Craigavon 1, Charlestown Road: every oncoming car counted)',()=>{
    // (On a road going north, about to turn left into one at z = -104; one comes the other way, at x = 3.5.)
    const oncoming=one(3.5,-135,Math.PI,8,line({x:3.5,z:-135},{x:3.5,z:-90},22));
    expect(comingNear(car,on(left),[oncoming])).toBeNull();
    expect(comingNear(car,on(left),[from(35,8)]),'one going along it still does').not.toBeNull();
  });
  it('nor in the other lane of the road it joins, going the other way (Girvan 1, Old Street; Sidcup 1, Maidstone Road)',()=>{
    // (Its way known as far as the junction, and taken to go on as the road bends: within a few metres of the lane joined.)
    expect(comingNear(car,on(left),[one(-45,-107.5,EAST,10,line({x:-45,z:-107.5},{x:-15,z:-107.5},15))])).toBeNull();
  });
  it('but one from there that turns right across that lane, into the road the car comes from: it goes first (Tolworth 4, Red Lion Road)',()=>{
    const bend=Array.from({length:6},(_,i)=>{const a=(i+1)*Math.PI/12;return {x:-2.5+6*Math.sin(a),z:-101.5-6*Math.cos(a)}});
    expect(comingNear(car,on(left),[one(-30,-107.5,EAST,8,[...line({x:-30,z:-107.5},{x:-2.5,z:-107.5},14),...bend,...line({x:3.5,z:-100},{x:3.5,z:-60},20)])])).not.toBeNull();
  });
  it('nor one queued behind a car that stands, as for the learner to go (Chippenham 1, Woodlands Road)',()=>{
    const queued={...from(30,6),id:'traffic-2',why:'behind traffic-1'},first=(speed:number)=>({...from(8,speed),way:[]});
    expect(comingNear(car,on(left),[first(0),queued])).toBeNull();
    expect(comingNear(car,on(left),[queued,first(3)]),'behind one on the move').toMatchObject({id:'traffic-2'});
  });
  it('and nobody waits for one behind the car, or driving on ahead of it',()=>{
    expect(comingNear(car,on(left),[one(0,-80,0,3,left.filter(p=>p.z<-80))])).toBeNull();
    expect(comingNear(car,on(straight),[one(0,-110,0,8,line({x:0,z:-110},{x:0,z:-160},25))])).toBeNull();
  });
  it('the lane joined is known back from where the car is in it; none straight on',()=>{
    const lane=laneAhead(0,on(left));
    expect(lane.length).toBeGreaterThan(3);
    for(const p of lane)expect(Math.abs(p.z+104)).toBeLessThan(1);
    expect(Math.max(...lane.map(p=>p.x))).toBeGreaterThan(3);
    expect(laneAhead(0,on(straight))).toEqual([]);
  });
});

describe('in a drive',()=>{
  const base=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=base.challenges.find(q=>q.id==='blue-peter-crossing')!,go=c.stages.at(-1)!,{when:_w,lights:_l,...place}=c.place[go.id]!;
  const route=(more:object={}):DecisionRoute=>({...base,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...c,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:{x:0,z:-95}}}},instructAt:{x:0,z:-20},endAt:{x:-60,z:-104},quiet:[],starts:[],...more}]});
  /** When "go" is asked, with one passing along the lane joined every `every` seconds, 8 m/s, from the car's 12th second on, `n` of them. */
  const asked=(n:number,every:number)=>{
    let v:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0,at=NaN;
    const cars=()=>Array.from({length:n},(_,i)=>({id:`traffic-${i}`,x:120-8*(t-every*i),z:-104,heading:WEST,speed:8,halfWidth:.9,halfLength:2.2,why:''})).filter(q=>q.x<120&&q.x>-100);
    const scene={car:()=>({x:v.position.x,z:v.position.z,heading:v.heading,speed:v.speed,steerAngle:v.steerAngle}),traffic:cars,trafficWay:(id:string)=>{const q=cars().find(q=>q.id===id);return q?line({x:q.x,z:-104},{x:q.x-45,z:-104},22):[]},
      actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},finished:()=>{},paused:(q:unknown)=>{if(q&&Number.isNaN(at))at=t}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route(),left,LEARNER_CAR,scene);
    runner.begin(null);
    for(;t<90&&Number.isNaN(at);t+=1/60){v=stepVehicle(v,runner.controls(),LEARNER_CAR,1/60);runner.update()}
    return {at,near:cars().some(q=>q.x>0&&q.x<35)};
  };
  it('"go" waits until it is by, and at the most so long',()=>{
    const free=asked(0,1).at,one_=asked(1,1),many=asked(40,2);
    expect(free).toBeGreaterThan(5);
    expect(one_.at).toBeGreaterThan(free);
    expect(one_.near).toBe(false);
    expect(many.at).toBeGreaterThan(free+9);
    // (Those right across its nose it waits for longer: ACROSS_WAIT, as before.)
    expect(many.at).toBeLessThan(free+26);
  });
  it('the traffic is told of the lane joined only where the question asks for it (laneClear)',()=>{
    const near=(more:object)=>{
      const scene={car:()=>({x:0,z:-60,heading:0,speed:8,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},finished:()=>{},paused:()=>{}} as unknown as RunnerScene;
      const runner=new DecisionRunner(route(more),left,LEARNER_CAR,scene);runner.begin(null);runner.update();
      return runner.waysAhead().some(q=>Math.hypot(q.x-4,q.z+104)<2);
    };
    expect(near({})).toBe(false);
    expect(near({laneClear:true})).toBe(true);
  });
});
