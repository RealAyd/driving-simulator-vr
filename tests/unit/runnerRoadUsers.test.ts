import {describe,expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import type {PassingVehicleActorDef} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {makeRingLanes} from '../../src/world/roundaboutLanes';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{};
/** Drives a route along `path`, its road users as `actors` say they are, until a question of `stage` is asked. */
function drive(route:DecisionRoute,path:P[],actors:Record<string,unknown>,stage:string,seconds=60,traffic?:(t:number)=>object[],each?:(z:number)=>void,retire:(id:string,inView?:boolean)=>void=still,answer?:string[],waveOn:(id:string)=>void=still){
  const h=Math.atan2(path[1]!.x-path[0]!.x,-(path[1]!.z-path[0]!.z));
  let car:VehicleState={position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:h,speed:0,steerAngle:0},asked=false;
  let runner:DecisionRunner,t=0,go=false;
  const scene={...(traffic?{traffic:()=>traffic(t),retire,waveOn}:{}),car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:(id:string)=>actors[id],setSignal:still,say:still,freeze:still,finished:still,
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true;else if(answer&&q)go=true}} as unknown as RunnerScene;
  runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<seconds&&!asked;t+=1/60){
    // (Any other question: answered so.)
    if(go){go=false;runner.submit(answer!);runner.continue()}
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();each?.(car.position.z);
  }
  return {asked,z:car.position.z,t,speed:car.speed};
}
const line=(a:P,b:P,n:number):P[]=>Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}));

describe('road users a question is about',()=>{
  for(const [where,beyond] of [['Derby 2, Blue Peter Island',5.5],['Boston 1, Market Place',3.6]] as const)it(`someone walking across just beyond the line does not keep the car short of it (${where}: the question never came)`,()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[clear.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'island-pedestrian',at:at(-20),delay:0}]}]};
    const walker={started:true,present:true,travelled:3,path:[{x:4,z:-100-beyond},{x:-4,z:-100-beyond}],pose:{position:{x:1,y:0,z:-100-beyond},heading:0},setTiming:still,reset:still};
    expect(drive(route,line(at(0),at(-400),40),{'island-pedestrian':walker},clear.id)).toMatchObject({asked:true});
  });

  // Wanstead 1, pulling up and then moving off at the same kerb: the first question waited for an everyday cyclist to ride off, and
  // the cyclist the second is about was past the car by the time that was asked.
  it('has not gone by when the question before it, at the same stop, is asked: that one does not wait for everyday traffic to drive off',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const st=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[st.id]!,stop={...place,pause:{kind:'stop' as const,at:at(-100)}},one={...first,stages:[{...st,safe:'approach' as const}],instructAt:at(-20),endAt:at(-100),quiet:[{x:0,z:-120,radius:30}]};
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:[at(0),at(-400)]}],challenges:[
      {...one,id:'pull-up',place:{[st.id]:stop},starts:[]},
      {...one,id:'move-off',instructAt:at(-100),endAt:at(-150),place:{[st.id]:{...stop,when:{actor:'cyclist',at:at(-90)}}},starts:[{actor:'cyclist',at:at(-20),delay:0}]}]};
    const mark=90,cyclist={started:true,present:true,travelled:40,speed:6.5,pace:null as number|null,path:[at(0),at(-400)],pose:{position:{x:9,y:0,z:-40},heading:0},setTiming:still,reset:still};
    let speed=6.5,most=0;
    // (An everyday cyclist ahead of the car, slow to leave.)
    const r=drive(route,line(at(0),at(-400),40),{cyclist},st.id,24,()=>[{id:'traffic-1',x:0,z:-118,heading:0,speed:2,halfWidth:.3,halfLength:.9,why:''}],z=>{
      const want=cyclist.pace??6.5;speed+=Math.max(-1.5/60,Math.min(1.5/60,want-speed));cyclist.travelled+=z>-60?0:speed/60;if(z>-60)speed=6.5;most=Math.max(most,cyclist.travelled);
    });
    expect(r.asked).toBe(true);
    expect(r.z).toBeLessThan(-98);
    expect(most).toBeGreaterThan(mark/2);
    expect(most).toBeLessThan(mark);
  });


  /** A question at the line at z -100, "go" once the first of two has got to `mark` on its way across from the right, 4 m beyond the line. */
  function two(mark:number,second:{path:P[];at:(first:number)=>number|null;from:number;mark?:number}){
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...q}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z}),over=[{x:200,z:-104},{x:-200,z:-104}];
    const st=q.stages.at(-1)!,{when:__,lights:___,...place}=q.place[st.id]!,def=(id:string,path:P[])=>({id,name:id,colour:'#15803d',speed:10,path});
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[def('first',over),def('second',second.path)],challenges:[{...q,stages:second.mark===undefined?[st]:[st,{...st,id:'next'}],instructAt:at(-20),endAt:at(-150),quiet:[],
      place:{[st.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'first',at:{x:200-mark,z:-104}}},...(second.mark===undefined?{}:{next:{...place,pause:{kind:'stop' as const,at:at(-100)},when:{actor:'second',at:{x:second.path[0]!.x+second.mark,z:-107}}}})},starts:[{actor:'first',at:at(-20),delay:0},{actor:'second',at:at(-20),delay:0}]}]};
    const own=(path:P[],travelled:number)=>({started:true,present:true,travelled,speed:10,pace:null as number|null,path,pose:{position:{x:0,y:0,z:0},heading:0},setTiming:still,reset:still});
    const first=own(over,100),other=own(second.path,second.from);let least=Infinity;
    const step=(x:ReturnType<typeof own>)=>{const want=Math.min(10,x.pace??10);x.speed+=Math.max(-1.5/60,Math.min(2/60,want-x.speed));x.travelled+=x.speed/60};
    const place_=(x:ReturnType<typeof own>)=>{const [a,b]=x.path as [P,P],l=Math.hypot(b.x-a.x,b.z-a.z),k=x.travelled/l;x.pose.position={x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k}};
    place_(first);place_(other);
    const r=drive(route,line(at(0),at(-400),40),{first,second:other},st.id,60,undefined,()=>{
      step(first);const put=second.at(first.travelled);if(put===null)step(other);else other.travelled=put;
      place_(first);place_(other);least=Math.min(least,first.travelled-other.travelled);
    });
    return {...r,first,other,least};
  }
  // Brentwood 2, Kavanaghs Road: the learner late, the red car was held for it, the blue van behind it was not, and drove into the learner's car after "clear".
  it('the second of two coming one behind the other is held with the first, and stays as far behind it',()=>{
    const r=two(140,{path:[{x:200,z:-104},{x:-200,z:-104}],from:70,at:()=>null});
    expect(r.asked).toBe(true);
    expect(r.first.travelled).toBeLessThan(150);
    expect(r.least).toBeGreaterThan(28);
  });
  // Gillingham 1, leaving the test centre: the learner 10 s late, the car from the left had gone by, and all three questions were asked at once.
  it('nor does the one asked about next, from the other side, go by while the first is held',()=>{
    const r=two(140,{path:[{x:-200,z:-107},{x:200,z:-107}],from:60,at:()=>null,mark:140});
    expect(r.asked).toBe(true);
    expect(r.first.travelled).toBeLessThan(150);
    // (40 m to go to its point as the first had none: as far behind as at the start.)
    expect(140-r.other.travelled).toBeGreaterThan(35);
  });
  it('"clear" is not asked with another of the question\'s own a few seconds from the car\'s way',()=>{
    // (From the left, 2.5 s after the first has gone by.)
    const r=two(210,{path:[{x:-200,z:-104},{x:200,z:-104}],from:0,at:first=>first-35});
    expect(r.asked).toBe(true);
    const to=200-r.other.travelled;
    expect(to<-2||to>50,`${to.toFixed(0)} m from the car's way`).toBe(true);
  });

  // Brentwood 1, Queen's Road (the car's speed every half second, as traced but for half a second longer at the most): a cyclist ahead of it pulled on for a moment and slowed again,
  // the car with it. The oncoming car a question on the move is about hurried to keep up, could not slow as fast, and was 2.2 m past its point.
  it('has not hurried past its point when the car, behind everyday traffic, speeds up for a moment and slows again',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const st=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[st.id]!,MARK=86.35,SPEEDS=[3.06,3.12,3.56,4.69,5.72,6.4,4.2,3,3,3];
    const past=(speeds:readonly number[],from0:number)=>{
      const route:DecisionRoute={...from,start:{x:0,z:-100,headingDeg:0},actors:[{id:'grey-car',name:'grey car',colour:'#9ca3af',speed:8.83,path:[{x:3,z:-300},{x:3,z:0}]}],challenges:[
        {...first,id:'meeting',stages:[{...st,safe:'approach' as const}],instructAt:at(-101),endAt:at(-190),quiet:[],place:{[st.id]:{...place,pause:{kind:'moving' as const,at:at(-150)},when:{actor:'grey-car',at:{x:3,z:-300+MARK}}}},starts:[{actor:'grey-car',at:at(-101),delay:0}]}]};
      const grey={started:true,present:true,travelled:68.85,speed:.8,pace:null as number|null,path:[{x:3,z:-300},{x:3,z:0}],pose:{position:{x:3,y:0,z:-231.28},heading:Math.PI},setTiming:still,reset:still};
      const speedAt=(t:number)=>{const k=Math.min(speeds.length-1.001,t*2),i=Math.floor(k);return speeds[i]!+(speeds[i+1]!-speeds[i]!)*(k-i)};
      let z=from0,t=0,asked=false,own=.8;
      const runner=new DecisionRunner(route,line(at(0),at(-400),40),LEARNER_CAR,{car:()=>({x:0,z,heading:0,speed:speedAt(t),steerAngle:0}),actor:()=>grey,setSignal:still,say:still,freeze:still,finished:still,retire:still,waveOn:still,
        traffic:()=>[{id:'traffic-1',x:0,z:z-7,heading:0,speed:speedAt(t),halfWidth:.3,halfLength:.9,why:''}],paused:(q:object|null)=>{if(q)asked=true}} as unknown as RunnerScene);
      runner.begin(null);
      for(;t<15&&!asked;t+=1/60){
        runner.controls();runner.update();if(asked)break;
        z-=speedAt(t)/60;own+=Math.max(-1.5/60,Math.min(2.5/60,(grey.pace??8.83)-own));grey.travelled+=own/60;grey.pose.position.z=-300+grey.travelled;
      }
      expect(asked).toBe(true);
      return grey.travelled-MARK;
    };
    for(const z of [-131,-133]){
      expect(past(SPEEDS,z),`from ${z}`).toBeLessThan(2);
      expect(past(SPEEDS,z),`from ${z}`).toBeGreaterThan(-2);
    }
    // (Rolling up at one speed, it is there as the car is.)
    expect(Math.abs(past([3.06,3.06],-133))).toBeLessThan(1);
  });

  // Colchester 2, Fingringhoe Road: a bus came up 20 m behind at 12.9 m/s, and the car braked for it, from 10.7 to 2.8 m/s.
  describe('a bus coming up behind',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const stage=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[stage.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[stage],place:{[stage.id]:{...place,pause:{kind:'stop',at:at(-300)}}},instructAt:at(-20),endAt:at(-350),quiet:[],starts:[]}]};
    /** The car's slowest between 80 and 160 m along, the bus 20 m behind its middle all that way, `x` to the side. */
    const slowest=(path:P[],x:number,back=20)=>{
      let z=0,was=0,least=Infinity;
      drive(route,path,{},stage.id,40,()=>z<-80&&z>-160?[{id:'traffic-1',x,z:z+back,heading:0,speed:12.9,halfWidth:1.25,halfLength:5.5,why:''}]:[],now=>{was=z;z=now;if(z<-81&&z>-159)least=Math.min(least,(was-z)*60)});
      return least;
    };
    it('is not braked for',()=>{expect(slowest(line(at(0),at(-400),40),0)).toBeGreaterThan(9)});
    it('is waited for where the car is about to move out in front of it',()=>{
      const out=[...line(at(0),at(-100),10),...line({x:3.2,z:-115},{x:3.2,z:-400},28)];
      expect(slowest(out,3.2)).toBeLessThan(6);
    });
  });

  describe('everyday traffic standing on the way of one of the route\'s own, the learner behind that one, is asked to make way',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const stage=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[stage.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{...from.actors[0]!,id:'own-car',kind:'car',path:[at(-20),at(-300)]}],challenges:[{...first,stages:[stage],place:{[stage.id]:{...place,pause:{kind:'stop',at:at(-200)}}},instructAt:at(-150),endAt:at(-250),quiet:[],starts:[]}]};
    /** Who is asked, and when: one standing `d` metres in front of the route's own car, `x` to the side. */
    const asked=(d:number,x=0)=>{
      const own={started:true,present:true,speed:0,travelled:40,path:route.actors[0]!.path,pose:{position:{x:0,y:0,z:-60},heading:0},setTiming:still,reset:still};
      let now=0;const by:Array<{id:string;t:number}>=[];
      drive(route,line(at(0),at(-400),40),{'own-car':own},stage.id,60,t=>{now=t;return [{id:'traffic-1',x,z:-60-d,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why:'letting learner by'}]},undefined,id=>{by.push({id,t:now})});
      return by[0];
    };
    it('also a hand\'s width further off than it is looked for at first (Cardiff Llanishen 4, Parc Tŷ Glas: 12.06 m, and the learner\'s car stood there for good)',()=>{
      expect(asked(11.9)!.t).toBeLessThan(9);
      expect(asked(12.06)).toMatchObject({id:'traffic-1'});
      expect(asked(12.06)!.t).toBeLessThan(11);
    });
    it('and further off still after longer, but nobody off its way',()=>{
      expect(asked(25)!.t).toBeLessThan(25);
      expect(asked(25,8)).toBeUndefined();
    });
  });

  describe('the answer to go, with the road user it names gone by, comes',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,quiet=[{x:0,z:-120,radius:30}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'island-pedestrian',at:{x:-3,z:-106}}}},instructAt:at(-20),endAt:at(-150),quiet,starts:[{actor:'island-pedestrian',at:at(-20),delay:0}]}]};
    const gone={started:true,present:true,travelled:7,path:[{x:4,z:-106},{x:-4,z:-106}],pose:{position:{x:-3.5,y:0,z:-106},heading:-Math.PI/2},setTiming:still,reset:still};
    const asked=(traffic:(t:number)=>object[])=>drive(route,line(at(0),at(-400),40),{'island-pedestrian':gone},go.id,60,traffic);
    const car=(x:number,z:number,heading:number,speed:number)=>({id:'traffic-1',x,z,heading,speed,halfWidth:.9,halfLength:2.2,why:''});
    const none=asked(()=>[]);
    it('at once with everyday traffic driving away (Bletchley 1, Rickley Lane: 3 s for a car leaving, and the grey one was 20 m off by then)',()=>{
      expect(none.asked).toBe(true);
      expect(asked(()=>[car(0,-115,0,8)]).t).toBeLessThan(none.t+.1);
    });
    it('not with one coming towards the car, for a few seconds at most',()=>{
      const one=asked(()=>[car(3,-125,Math.PI,8)]);
      expect(one.asked).toBe(true);
      expect(one.t-none.t).toBeGreaterThan(5);
      expect(one.t-none.t).toBeLessThan(7);
    });
    it('at once with one coming that is still far off (Crawley 1, the Bellevue roundabout: 6 s for it, and the grey car was 41 m past its point)',()=>{
      expect(asked(()=>[car(3,-149,Math.PI,8)]).t).toBeLessThan(none.t+.1);
    });
    it('at once with a bus going by off the car\'s way, and not with one across it, tail and all (Chesterfield 1, Kingstanding 3: "go" 4 s late for a bus on the far lane)',()=>{
      const bus=(x:number,z:number,heading:number)=>({...car(x,z,heading,6),halfWidth:1.27,halfLength:5.5,goingBy:true});
      expect(asked(()=>[bus(5,-118,Math.PI)]).t).toBeLessThan(none.t+.1);
      // (Its middle 4.5 m past the car's way, going away from it, its tail still across.)
      expect(asked(()=>[bus(4.5,-110,Math.PI/2)]).t).toBeGreaterThan(none.t+5);
    });
    it('not with one about to come across, however many come one behind another (Aberdeen South 1, the Wellington Road roundabout)',()=>{
      const one=asked(t=>t<none.t+12?[car(12,-106,-Math.PI/2,6)]:[]);
      expect(one.asked).toBe(true);
      expect(one.t-none.t).toBeGreaterThan(11);
      expect(asked(()=>[car(12,-106,-Math.PI/2,6)]).asked,'nor for ever').toBe(true);
    });
    it('not with one facing the car out on its half of the road, though it stands (Brentwood 1, Warley Hill: "was clear", with a car out round a cyclist)',()=>{
      const one=asked(t=>t<none.t+9?[car(1.5,-118,Math.PI,.2)]:[]);
      expect(one.asked).toBe(true);
      expect(one.t-none.t).toBeGreaterThan(8.5);
      // On its own side it holds nothing up.
      expect(asked(()=>[car(2.9,-118,Math.PI,.2)]).t).toBeLessThan(none.t+.1);
    });
  });

  it('nobody stands in the way of the one the question waits for (Bradford Heaton 1, Scotchman Road: held up all the way, and the car 81 s at its line)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='isleworth-fleming-way-1')!,c=from.challenges[0]!,when=c.place['line']!.when!,def=from.actors.find(a=>a.id===when.actor)!;
    const sent:string[]=[],far=(q:P)=>Math.hypot(q.x-when.at.x,q.z-when.at.z),i=Math.floor(def.path.findIndex(q=>far(q)===Math.min(...def.path.map(far)))/2),on=def.path[i]!,next=def.path[i+1]!,l=Math.hypot(next.x-on.x,next.z-on.z),right={x:-(next.z-on.z)/l,z:(next.x-on.x)/l};
    const other=(id:string,q:P)=>({id,...q,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why:''});
    const all=[other('in-its-way',on),other('beside-it',{x:on.x+right.x*3.4,z:on.z+right.z*3.4})];
    const user={started:true,present:true,travelled:0,speed:0,path:def.path,pose:{position:{x:def.path[0]!.x,y:0,z:def.path[0]!.z},heading:0},setTiming:still,reset:still};
    const start={x:from.start.x,z:from.start.z},stop=c.place['line']!.pause.at;
    drive({...from,start:{...start,headingDeg:0},actors:from.actors.map(a=>a.id==='blue-car'?{...a,path:[{x:59.7,z:-457.7},...a.path]}:a),challenges:[c]},[...line(start,c.instructAt,6),...line(c.instructAt,stop,6).slice(1)],{[def.id]:user},'line',20,()=>all,undefined,(id,inView)=>{sent.push(id);expect(inView,'never gone in view').toBe(false)});
    expect(sent).toEqual(['in-its-way']);
    // (Not one in the car's mirrors, 45 m behind it: nobody sees it go.)
    const back=line(start,stop,6),h=Math.hypot(back[1]!.x-start.x,back[1]!.z-start.z),behind={x:start.x-(back[1]!.x-start.x)/h*45,z:start.z-(back[1]!.z-start.z)/h*45},seen:string[]=[];
    const m=def.path[i]!,k=Math.hypot(m.x-behind.x,m.z-behind.z),to={x:(m.x-behind.x)/k,z:(m.z-behind.z)/k};
    const near={...user,path:[...line(behind,m,40),...def.path.slice(i+1)],pose:{position:{x:behind.x,y:0,z:behind.z},heading:0}};
    drive({...from,start:{...start,headingDeg:0},challenges:[{...c,instructAt:start}]},[start,...line(start,stop,40).slice(1)],{[def.id]:near},'line',.5,()=>[other('in-the-mirror',{x:behind.x+to.x*8,z:behind.z+to.z*8})],undefined,id=>seen.push(id));
    expect(seen).toEqual([]);
  });

  it('nor does a queue come out across their road one after another, each with its nose in the way (Bradford Heaton 1: asked in view, it drove on and stopped there again)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='isleworth-fleming-way-1')!,c=from.challenges[0]!,when=c.place['line']!.when!,def=from.actors.find(a=>a.id===when.actor)!;
    const far=(q:P)=>Math.hypot(q.x-when.at.x,q.z-when.at.z),mark=def.path.findIndex(q=>far(q)===Math.min(...def.path.map(far))),i=Math.floor(mark/2),on=def.path[i]!,next=def.path[i+1]!,l=Math.hypot(next.x-on.x,next.z-on.z);
    const go={x:(next.x-on.x)/l,z:(next.z-on.z)/l},right={x:-go.z,z:go.x},start={x:from.start.x,z:from.start.z},stop=c.place['line']!.pause.at;
    // (The road user 12 m short of there; the everyday car to the side, facing its way.)
    let gone=0;for(let k=1;k<=i;k++)gone+=Math.hypot(def.path[k]!.x-def.path[k-1]!.x,def.path[k]!.z-def.path[k-1]!.z);
    const user={started:true,present:true,travelled:gone-12,speed:0,path:def.path,pose:{position:{x:on.x-go.x*12,y:0,z:on.z-go.z*12},heading:0},setTiming:still,reset:still};
    const sent=(side:number,why:string)=>{
      const ids:string[]=[];
      drive({...from,start:{...start,headingDeg:0},actors:from.actors.map(a=>a.id==='blue-car'?{...a,path:[{x:59.7,z:-457.7},...a.path]}:a),challenges:[c]},[...line(start,c.instructAt,6),...line(c.instructAt,stop,6).slice(1)],{[def.id]:user},'line',4,
        ()=>[{id:'traffic-4',x:on.x+right.x*side,z:on.z+right.z*side,heading:Math.atan2(-right.x,right.z),speed:0,halfWidth:.9,halfLength:2.2,why}],undefined,id=>ids.push(id));
      return ids.length>0;
    };
    expect(sent(3,`crossing ${def.id}`)).toBe(true);
    expect(sent(6,`crossing ${def.id}`),'waiting clear of its way').toBe(false);
    expect(sent(3,'lights'),'stood there for another reason').toBe(false);
  });

  it('one in sight coming to a circle kept clear is not waved on into it, though it is on the way of the one asked about (Chertsey 2, the Knoll Road roundabout)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:70,z:-100},{x:-20,z:-100}];
    const sent=(x:number)=>{
      const ids:string[]=[],route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
        challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'cyclist',at:{x:0,z:-100}}}},instructAt:at(-20),endAt:at(-150),quiet:[{x:0,z:-100,radius:20}],starts:[{actor:'cyclist',at:at(0),delay:0}]}]};
      const cyclist={started:true,present:true,travelled:0,speed:0,path,pose:{position:{x:70,y:0,z:-100},heading:-Math.PI/2},setTiming:still,reset:still};
      drive(route,line(at(0),at(-400),40),{cyclist},go.id,3,()=>[{id:'traffic-1',x,z:-100,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:'junction kept clear'}],undefined,id=>ids.push(id));
      return ids;
    };
    expect(sent(30)).toEqual([]);
    expect(sent(10),'in it already').toEqual(['traffic-1']);
    expect(sent(50),'well short of it').toEqual(['traffic-1']);
  });

  it('but those on the way of the one asked about go through, one after another, once it stands behind them and the car at its line (Belvedere 2, Brook Street; Grangemouth 1, Earl\'s Road)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:70,z:-100},{x:-20,z:-100}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'grey-car',name:'grey car',colour:'#555b63',speed:9,path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'grey-car',at:{x:0,z:-100}}}},instructAt:at(-20),endAt:at(-150),quiet:[{x:0,z:-100,radius:20}],starts:[{actor:'grey-car',at:at(0),delay:0}]}]};
    // (Each held at the edge of the circle until it is waved on; the next then comes up to it. One across the road is on nobody's way.)
    const waved=(speed:number)=>{
      const on:string[]=[];
      const grey={started:true,present:true,travelled:27,speed,path,pose:{position:{x:43,y:0,z:-100},heading:-Math.PI/2},setTiming:still,reset:still};
      const other=(id:string,x:number,why:string,z=-100)=>({id,x,z,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why});
      const traffic=()=>[...on.includes('head')?[other('second',30,'junction kept clear')]:[other('head',30,'junction kept clear'),other('second',36,'behind head')],other('beside',30,'junction kept clear',-105)];
      drive(route,line(at(0),at(-400),40),{'grey-car':grey},go.id,30,traffic,undefined,still,undefined,id=>{if(!on.includes(id))on.push(id)});
      return on;
    };
    expect(waved(0)).toEqual(['head','second']);
    expect(waved(5),'on its way still').toEqual([]);
  });

  it('someone on foot stays on the kerb while an everyday car is between them and the car (Chesterfield 1, Highfield Road: all three waited for good)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:6,z:-108},{x:-6,z:-108}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'walker',at:{x:0,z:-108}}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'walker',at:at(-60),delay:0}]}]};
    const walk=(x:number,z:number,until:number,moving=false,why='',started=true)=>{
      const c=route.challenges[0]!,asked:DecisionRoute=moving?{...route,challenges:[{...c,place:{[go.id]:{...c.place[go.id]!,pause:{kind:'moving',at:at(-80)}}}}]}:route;
      // (Reset as the drive begins too: setting off is with its delay given.)
      let timed=NaN,run=false;
      const walker={started,present:true,travelled:0,speed:0,pace:null as number|null,path,pose:{position:{x:6,y:0,z:-108},heading:-Math.PI/2},setTiming(delay:number){timed=delay},reset(){this.started=timed===0||started&&!run;run=true}};
      let was=0,early=0,off=false;
      const end=drive(asked,line(at(0),at(-400),40),{walker},go.id,60,now=>{if(walker.started)walker.travelled+=(walker.pace??1.4)*(now-was);was=now;if(now<until){early=walker.travelled;off=walker.started}return now<until?[{id:'traffic-1',x,z,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why}]:[]});
      return {early,off,asked:end.asked};
    };
    expect(walk(0,-101,30).early).toBeLessThan(1.5);
    expect(walk(0,-101,30).asked,'and once it is gone they come').toBe(true);
    expect(walk(0,-101,30,true).early,'asked about on the move').toBeLessThan(1.5);
    // (Not set off at all, if not yet: everyday traffic gives way to one at the kerb too. South Yardley 1, Pierce Avenue.)
    expect(walk(0,-85,30,false,'',false)).toMatchObject({off:false,asked:true});
    expect(walk(0,-85,30),'one there after they had').toMatchObject({off:false,asked:true});
    expect(walk(0,-85,30,false,'lights',false).off,'one waiting at red lights').toBe(true);
    expect(walk(2,-101,30).early,'one 2 m to the side of the way, as on a slip road').toBeLessThan(1.5);
    expect(walk(4,-101,30).early,'one in the other lane').toBeGreaterThan(4);
  });

  it('one whose moment is over stops behind the learner\'s car too, and goes by where there is room (Exeter 1, Hennock Road: a cyclist through its side at the lights)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    // (Riding `x` m to the side of the car's line, its moment behind it from the start; the car drives to its line and stops there.)
    const ride=(x:number)=>{
      const path=[{x,z:45},{x,z:-250}],car={x:0,z:0,speed:0,was:0};
      const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'rider',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
        challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'rider',at:{x,z:44.9}}}},instructAt:at(-20),endAt:at(-150),quiet:[],passed:true,starts:[{actor:'rider',at:at(-.1),delay:0}]}]};
      const rider=new PassingVehicle({...actorDefs(route)[0] as PassingVehicleActorDef,delaySeconds:1e9},()=>({pose:{position:{x:0,y:0,z:car.z},heading:0},halfWidth:.9,halfLength:2.15,speed:car.speed}));
      let was=0,least=Infinity;
      // (How far the front of the bicycle is behind the back of the car.)
      drive(route,line(at(0),at(-400),40),{rider},'none',45,now=>{rider.fixedUpdate(now-was);was=now;return []},z=>{car.speed=(car.z-z)*60;car.z=z;if(rider.started)least=Math.min(least,rider.pose.position.z-.9-(z+2.15))});
      return least;
    };
    expect(ride(-.6),'behind it at its line').toBeGreaterThan(.5);
    expect(ride(-2.2),'room to go by').toBeLessThan(-5);
  });

  it('one whose moment is over stops behind a car on its way, and not for one in the other lane (Chesterfield 1: into the back of one at red lights)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:40,z:-108},{x:-80,z:-108}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'blue',name:'blue car',colour:'#1e3a8a',speed:9,kind:'car',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'blue',at:{x:20,z:-108}}}},instructAt:at(-20),endAt:at(-150),quiet:[],passed:true,starts:[{actor:'blue',at:at(-20),delay:0}]}]};
    const pace=(travelled:number,x:number,z:number,speed=0)=>{
      const blue={started:true,present:true,travelled,speed:9,pace:null as number|null,path,pose:{position:{x:40-travelled,y:0,z:-108},heading:-Math.PI/2},setTiming:still,reset:still};
      drive(route,line(at(0),at(-400),40),{blue},'none',.1,()=>[{id:'traffic-1',x,z,heading:-Math.PI/2,speed,halfWidth:.9,halfLength:2.2,why:'lights'}]);
      return blue.pace??Infinity;
    };
    // (Its nose at x = -2.15: 5 m short of the other's back, then right behind it.)
    expect(pace(40,-9.4,-108)).toBeGreaterThan(2);
    expect(pace(40,-9.4,-108)).toBeLessThan(5);
    expect(pace(40,-5.4,-108)).toBeLessThan(.1);
    expect(pace(40,-5.4,-108,6),'one driving on').toBeGreaterThan(5);
    expect(pace(40,-9.4,-111.2),'in the other lane').toBe(Infinity);
    expect(pace(5,10,-108),'before its moment').not.toBeLessThan(.1);
  });

  describe('nobody of the everyday traffic is between the car and what a question on the move is about (Cambridge 1, Kings Hedges Road, the owner\'s drive: a bus on the crossing, the lights green for it, and "go on" marked as dangerous)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const place=(stage:string,pause:{kind:'moving'|'stop';at:P})=>{const {when:_w,lights:_l,...rest}=c.place[stage]!;return {...rest,pause}};
    const [near,line_]=[c.stages[0]!.id,c.stages.at(-1)!.id],stages=[c.stages[0]!,c.stages.at(-1)!];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...c,stages,place:{[near]:place(near,{kind:'moving',at:at(-100)}),[line_]:place(line_,{kind:'stop',at:at(-140)})},instructAt:at(-20),endAt:at(-200),quiet:[],starts:[]}]};
    /** The question's moment, and where the one in front is by then: it drives at 8 m/s, and slowly from z = -95 to -160. */
    const ask=(way:(t:number)=>number,x=0,asked:DecisionRoute=route)=>{
      let z=0;
      const r=drive(asked,line(at(0),at(-600),60),{},near,120,t=>[{id:'traffic-1',x,z:z=way(t),heading:0,speed:3,halfWidth:1.27,halfLength:5.5,why:''}],undefined,undefined,c.stages.at(-1)!.accepted[0] as string[]);
      return {...r,front:z};
    };
    const bus=(t:number)=>t<6?-47-8*t:t<28?-95-3*(t-6):-161-8*(t-28);
    it('it is through first: the car hangs back',()=>{
      const r=ask(bus);
      expect(r.asked).toBe(true);
      expect(r.front+5.5,'all of it past the line').toBeLessThan(-142);
      expect(r.z,'the car still on its way to the line').toBeGreaterThan(-125);
      expect(ask(bus,3.2).t,'one in the other lane is no matter').toBeLessThan(r.t-5);
    });
    it('through first too where they queue, and the question, about a car, does not wait (Brentwood 2, The Drive mini-roundabout)',()=>{
      const own={...from.actors[0]!,id:'own-car',kind:'car' as const,path:[at(-300),at(-150)]},first=route.challenges[0]!;
      const about:DecisionRoute={...route,actors:[own],challenges:[{...first,place:{...first.place,[near]:{...first.place[near]!,when:{actor:'own-car',at:at(-150)}}}}]};
      const r=ask(t=>t<6?-47-8*t:-95-2.4*(t-6),0,about);
      expect(r.asked).toBe(true);
      expect(r.front+5.5).toBeLessThan(-142);
      expect(r.z,'asked where it is written').toBeGreaterThan(-104);
    });
    /** The one in front goes on at `on` m/s, and stands at z = -130 for as long as the other is on the move, and near. The question's
     * point is `asks` metres on. */
    const crossed=(on:number,asks=100)=>{
      const own={...from.actors[0]!,id:'own-car',kind:'car' as const,speed:9,path:[{x:120,z:-150},{x:-60,z:-150}]},first=route.challenges[0]!;
      const about:DecisionRoute={...route,actors:[own],challenges:[{...first,place:{...first.place,[near]:{...first.place[near]!,pause:{kind:'moving',at:at(-asks)},when:{actor:'own-car',at:{x:12,z:-150}}}},starts:[{actor:'own-car',at:at(-20),delay:0}]}]};
      const def=actorDefs(about).find(d=>d.id==='own-car') as PassingVehicleActorDef,car=new PassingVehicle({...def,delaySeconds:1e9});
      let z=-60,was=0,stood=0,passed=NaN;
      const ahead=(t:number)=>{
        const dt=t-was;was=t;car.fixedUpdate(dt);
        const stops=z<-128&&z>-135&&car.started&&car.speed>.3&&car.pose.position.x<70,v=z>-120?8:on;
        if(stops)stood+=dt;else z-=v*dt;
        if(z<-153.5&&Number.isNaN(passed))passed=car.pose.position.x;
        return [{id:'traffic-1',x:0,z,heading:0,speed:stops?0:v,halfWidth:.9,halfLength:2.2,why:stops?'crossing own-car':''}];
      };
      const r=drive(about,line(at(0),at(-600),60),{'own-car':car},near,60,ahead,undefined,undefined,c.stages.at(-1)!.accepted[0] as string[]);
      return {...r,passed,stood,off:Math.abs(car.pose.position.x-12)};
    };
    it('one that stops for the car the question is about goes first: that one stands for it (Brentwood 1, the Crown Street mini-roundabout: each stood for the other, and the learner behind)',()=>{
      const r=crossed(8);
      expect(r.asked).toBe(true);
      expect(r.passed,'through before the other came').toBeGreaterThan(12);
      expect(r.off,'and that one at its place as the question comes').toBeLessThan(2);
      expect(r.stood).toBeLessThan(8);
    });
    it('and the question still comes on the move (Brentwood 1, Chatham Way and Wilson\'s Corner: that one set off too late, and the learner was asked standing at the line)',()=>{
      for(const on of [3,4,5]){
        const r=crossed(on,131);
        expect(r.asked,`${on} m/s`).toBe(true);
        expect(r.speed,`${on} m/s`).toBeGreaterThan(1.5);
        expect(r.off,`${on} m/s`).toBeLessThan(2);
      }
    });
    it('no matter where the car is asked to pull up',()=>{
      const pullUp:DecisionRoute={...route,challenges:[{...route.challenges[0]!,stages:[{...stages[0]!,safe:'approach'},stages[1]!]}]};
      expect(ask(bus,0,pullUp).t).toBeLessThan(ask(bus).t-5);
    });
    it('one that stands there for good does not keep the question from coming',()=>expect(ask(t=>Math.max(-47-8*t,-128)).asked).toBe(true));
    it('hung back for from the moment the car goes on in the scenario before',()=>{
      // (That one's question at z = -20, and its end at z = -95: from there on, 4.5 m/s is no longer slow enough.)
      const {when:_w,lights:_l,...first}=c.place[line_]!;
      const two:DecisionRoute={...route,challenges:[{...c,id:'before',stages:[{...c.stages.at(-1)!,id:'only'}],place:{only:{...first,pause:{kind:'stop',at:at(-20)}}},instructAt:at(-5),endAt:at(-95),quiet:[],starts:[]},route.challenges[0]!]};
      const r=ask(bus,0,two);
      expect(r.asked).toBe(true);
      expect(r.front+5.5).toBeLessThan(-142);
      expect(r.z).toBeGreaterThan(-115);
    });
  });

  describe('someone on foot asked about on the move',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='gillingham-2')!,c=from.challenges.find(q=>q.id==='twydall-zebra')!,first=c.stages[0]!,at=(z:number)=>({x:0,z}),path=[{x:4,z:-130},{x:-4,z:-130}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{...from.actors.find(a=>a.id==='zebra-pedestrian')!,path}],
      challenges:[{...c,stages:[first],place:{[first.id]:{...c.place[first.id]!,pause:{kind:'moving',at:at(-100)},when:{actor:'zebra-pedestrian',at:{x:1.6,z:-130}}}},instructAt:at(-20),endAt:at(-200),quiet:[],starts:[{actor:'zebra-pedestrian',at:at(-20),delay:0}]}]};
    const lead=(z:number,speed:number)=>({id:'traffic-1',x:0,z,heading:0,speed,halfWidth:.9,halfLength:2.2,why:''});
    /** Steps on by its pace, as PassingVehicle does; `held`: how far along its way it is as the question comes. */
    const walk=(traffic:(t:number,went:number)=>object[])=>{
      const def=actorDefs(route).find(d=>d.id==='zebra-pedestrian')!,walker=new PassingVehicle({...def,path} as PassingVehicleActorDef,null),far:number[]=[];
      const r=drive(route,line(at(0),at(-400),40),{'zebra-pedestrian':walker},first.id,60,t=>traffic(t,walker.travelled),()=>{if(walker.started)walker.fixedUpdate(1/60);far.push(walker.travelled)});
      return {...r,went:walker.travelled,far};
    };
    it('stands at their point with the car held up, not across and gone before it comes (Gillingham 2, the Twydall zebra: 6 m past it)',()=>{
      // (Off the kerb already as one stops across the car's way, for 20 s.)
      let from=Infinity;
      const r=walk((t,went)=>{if(went>1.55)from=Math.min(from,t);return t>=from&&t<from+20?[{...lead(-93,0),x:1.9}]:[]});
      expect(r.asked).toBe(true);
      expect(r.t).toBeGreaterThan(from+20);
      expect(Math.abs(r.went-2.4)).toBeLessThan(1);
    });
    it('lets everyday traffic ahead of the car go by from the kerb first',()=>{
      const by=(t:number)=>-30-9*t,r=walk(t=>by(t)>-160?[lead(by(t),9)]:[]),over=r.far[Math.floor(100/9*60)-6];
      expect(r.asked).toBe(true);
      expect(over,'as it comes to the crossing').toBeLessThan(1.5);
      expect(Math.abs(r.went-2.4)).toBeLessThan(1);
    });
    it('is there as the car still comes on, the line close behind the question\'s point and one in front only just through (Wolverhampton 1, the Rookery Road lights: whether to stop was asked of a car that had)',()=>{
      const last=c.stages.at(-1)!,{when:_w,lights:_l,...stands}=c.place[last.id]!;
      for(const line_ of [116,121])for(const gap of [15,20,25,30]){
        const over=[{x:8,z:-line_-6},{x:-8,z:-line_-6}],own=route.challenges[0]!;
        const lights:DecisionRoute={...route,actors:[{...route.actors[0]!,path:over}],challenges:[{...own,stages:[first,last],place:{[first.id]:{...own.place[first.id]!,when:{actor:'zebra-pedestrian',at:{x:.6,z:-line_-6}}},[last.id]:{...stands,pause:{kind:'stop',at:at(-line_)}}},endAt:at(-300)}]};
        const def=actorDefs(lights).find(d=>d.id==='zebra-pedestrian')!,walker=new PassingVehicle({...def,path:over} as PassingVehicleActorDef,null);
        const r=drive(lights,line(at(0),at(-600),60),{'zebra-pedestrian':walker},first.id,60,t=>[lead(-20-gap-8*t,8)],()=>{if(walker.started)walker.fixedUpdate(1/60)});
        const where=`the line at ${line_} m, one ${gap} m in front`;
        expect(r.asked,where).toBe(true);
        expect(r.speed,where).toBeGreaterThan(1.5);
        expect(Math.abs(walker.travelled-7.4),where).toBeLessThan(1.2);
      }
    });
  });

  it("everyday traffic is asked to make way for the question's own only once it has stood for that long, whatever it stood for before (Glasgow Anniesland 1, Southbrae Drive)",()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:70,z:-100},{x:-20,z:-100}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'cyclist',at:{x:-19,z:-100}}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'cyclist',at:at(0),delay:0}]}]};
    const sent=(crossing:number)=>{
      const ids:string[]=[],cyclist={started:true,present:true,travelled:30,speed:6,path,pose:{position:{x:40,y:0,z:-100},heading:-Math.PI/2},setTiming:still,reset:still};
      drive(route,line(at(0),at(-400),40),{cyclist},go.id,14,t=>[{id:'traffic-1',x:0,z:-160,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why:t<crossing?'junction kept clear':'crossing cyclist'}],undefined,id=>ids.push(id));
      return ids;
    };
    expect(sent(11)).toEqual([]);
    expect(sent(2)).toEqual(['traffic-1']);
  });

  it("the way of a question's road user is cleared before it sets off, where the learner does not see (East Kilbride 1, West Mains)",()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:160,z:-200},{x:-20,z:-200}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-190)},when:{actor:'cyclist',at:{x:0,z:-200}}}},instructAt:at(-20),endAt:at(-250),quiet:[{x:0,z:-200,radius:20}],starts:[{actor:'cyclist',at:at(-150),delay:0}]}]};
    // (Its challenge the next one, its first question an approach that names nobody. Chertsey 2, The Knoll.)
    const c=route.challenges[0]!,approach={...place,pause:{kind:'moving' as const,at:at(-170)}};
    const later:DecisionRoute={...route,challenges:[{...c,id:'before',stages:[go],place:{[go.id]:approach},endAt:at(-175),quiet:[],starts:[]},{...c,stages:[{...go,id:'approach'},go],place:{...c.place,approach}}]};
    const sent=(x:number,z:number,route_=route)=>{
      const ids:string[]=[],cyclist={started:false,present:false,travelled:0,speed:0,path,pose:{position:{x:160,y:0,z:-200},heading:-Math.PI/2},setTiming:still,reset:still};
      drive(route_,line(at(0),at(-400),40),{cyclist},go.id,3,()=>[{id:'traffic-1',x,z,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:'junction kept clear'}],undefined,(id,inView)=>{ids.push(id);expect(inView).toBe(false)});
      return ids;
    };
    expect(sent(30,-200)).toEqual(['traffic-1']);
    expect(sent(30,-206),'beside its way').toEqual([]);
    expect(sent(30,-200,later)).toEqual(['traffic-1']);
    // (Taken off, and come back to the same place by another way: again. Chertsey 2, The Knoll.)
    const ids:string[]=[],cyclist={started:false,present:false,travelled:0,speed:0,path,pose:{position:{x:160,y:0,z:-200},heading:-Math.PI/2},setTiming:still,reset:still};
    drive(route,line(at(0),at(-400),40),{cyclist},go.id,3,t=>[{id:'traffic-1',x:t>1&&t<2?90:30,z:t>1&&t<2?-300:-200,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:''}],undefined,id=>ids.push(id));
    expect(ids).toEqual(['traffic-1','traffic-1']);
  });

  it('one stood behind a queue has the head of it make way, though it creeps up on them (Guildford 1, Old Farm Road: both there for 375 s)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:70,z:-100},{x:-20,z:-100}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'cyclist',at:{x:0,z:-100}}}},instructAt:at(-20),endAt:at(-150),quiet:[{x:0,z:-100,radius:20}],starts:[{actor:'cyclist',at:at(0),delay:0}]}]};
    const asked=(why:string,creep:number,others?:object[])=>{
      const ids:string[]=[],cyclist={started:true,present:true,travelled:30,speed:0,path,pose:{position:{x:40,y:0,z:-100},heading:-Math.PI/2},setTiming:still,reset:still};
      const one=(id:string,x:number,because:string)=>({id,x,z:-100,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:because});
      drive(route,line(at(0),at(-400),40),{cyclist},go.id,12,()=>others??[one('next',33,'behind head'),one('head',26,why)],()=>{cyclist.speed=creep*10%1<.5?creep:0;cyclist.travelled+=creep/60},id=>ids.push(id));
      return ids;
    };
    expect(asked('junction kept clear',.02)).toEqual(['head']);
    expect(asked('lights',.02),'at red lights').toEqual(['next']);
    expect(asked('junction kept clear',2),'on the move').toEqual([]);
    // (Larne 1, Antiville Road: a bus stood 17 minutes with its tail across the way, its middle already past; the learner's car behind.)
    const bus={id:'bus',x:41,z:-96,heading:2.11,speed:0,halfWidth:1.28,halfLength:5.75,why:'kept off'},follower={id:'follower',x:46,z:-100,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:''};
    expect(asked('',0,[bus,follower]),'a bus with its tail across the way').toEqual(['bus']);
  });

  it("everyday traffic is told of the car's way through every circle in hand, however far on (East Kilbride 1, Markethill: one was let in 75 m ahead of the car, and met it there)",()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-150)}}},instructAt:at(-100),endAt:at(-260),quiet:[{x:0,z:-230,radius:20}],starts:[]}]};
    const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,line(at(0),at(-400),40),LEARNER_CAR,scene);
    runner.begin(null);runner.update();
    const ways=runner.waysAhead().map(q=>q.z);
    expect(ways.some(z=>z<-245)).toBe(true);
    expect(ways.some(z=>z<-205&&z>-215)).toBe(true);
    expect(ways.some(z=>z<-255),'past the last circle').toBe(false);
  });

  it("everyday traffic is told of the car's way as it is now, however long since anyone asked (Glasgow Anniesland 1, Ryvra Road: let into the junction on the way of 100 m before)",()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-600)}}},instructAt:at(-500),endAt:at(-650),quiet:[{x:0,z:-620,radius:20}],starts:[]}]};
    let z=0;
    const scene={car:()=>({x:0,z,heading:0,speed:10,steerAngle:0}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,line(at(0),at(-900),90),LEARNER_CAR,scene);
    runner.begin(null);runner.update();
    const from0=()=>Math.max(...runner.waysAhead().map(q=>q.z));
    expect(from0()).toBeCloseTo(0);
    for(;z>-400;z-=10/60)runner.update();
    expect(from0()).toBeLessThan(-390);
  });

  it('nor is anyone let on to the ring to the right of the car as "go" is asked: they are given way to there (Knaresborough 1, the A59 roundabout: asked 5 s late)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    // A ring 20 m across the middle of its carriageway, clockwise seen from above, its middle dead ahead.
    const round=Array.from({length:37},(_,i)=>{const a=i*Math.PI/18;return {x:20*Math.sin(a),z:-130-20*Math.cos(a)}}),ring=makeRingLanes([{centreline:round,lanes:{count:1,width:4}}],[]);
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-104)}}},instructAt:at(-20),endAt:at(-200),quiet:[{x:0,z:-130,radius:30}],starts:[]}]};
    // (Known from the start, with a question on the way there still to come: let on before that one, they were there at the line. East
    // Kilbride 1, Markethill.)
    const early:DecisionRoute={...route,challenges:[{...route.challenges[0]!,stages:[{...go,id:'approach'},go],place:{...route.challenges[0]!.place,approach:{...place,pause:{kind:'moving',at:at(-80)}}}}]};
    const ways=(junctions:object[],route_=route)=>{
      const scene={car:()=>({x:0,z:-60,heading:0,speed:8,steerAngle:0}),actor:()=>undefined,junctions:()=>junctions,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route_,line(at(0),at(-400),40),LEARNER_CAR,scene);
      runner.begin(null);runner.update();
      return runner.waysAhead();
    };
    const near=(p:P,all:ReadonlyArray<P>)=>all.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2);
    // (Coming down to the way in at the bottom of it from the right; and the same on the left, going away.)
    const right={x:20*Math.sin(Math.PI*.8),z:-130-20*Math.cos(Math.PI*.8)},left={x:-right.x,z:right.z},all=ways([{x:0,z:-130,radius:22,ring}]);
    expect(near(right,all)).toBe(true);
    expect(near(left,all)).toBe(false);
    expect(near(right,ways([]))).toBe(false);
    expect(near(right,ways([{x:0,z:-130,radius:22,ring}],early))).toBe(true);
  });

  it('one still to come round the roundabout stands at its own line while the learner is held up short of theirs, not out on the circle (Brentwood 3, Queen\'s Road)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,on=(deg:number)=>({x:20*Math.sin(deg*Math.PI/180),z:-130-20*Math.cos(deg*Math.PI/180)});
    const ring=makeRingLanes([{centreline:Array.from({length:37},(_,i)=>on(i*10)),lanes:{count:1,width:4}}],[]);
    // In from the right, and round towards where the learner's car is to go in.
    const path=[...line({x:90,z:-130},{x:22,z:-130},34),...Array.from({length:15},(_,i)=>on(90+i*5))],mark=on(150);
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'ring-car',name:'black car',colour:'#1f2328',speed:8,kind:'car',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-104)},when:{actor:'ring-car',at:mark}}},instructAt:at(-20),endAt:at(-200),quiet:[],starts:[{actor:'ring-car',at:at(-20),delay:0}]}]};
    const spot=(d:number)=>{for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);if(d<=l)return {x:a.x+(b.x-a.x)*d/l,z:a.z+(b.z-a.z)*d/l};d-=l}return path.at(-1)!};
    let z=-97,speed=8,rolls=0,ahead=false;
    const x={started:true,present:true,travelled:20,speed,pace:null as number|null,path,pose:{position:{x:0,y:0,z:0},heading:-Math.PI/2},setTiming:still,reset:still};
    const scene={car:()=>({x:0,z,heading:0,speed:rolls,steerAngle:0}),actor:()=>x,traffic:()=>ahead?[{id:'traffic-1',x:0,z:z-5.5,heading:0,speed:1,halfWidth:.9,halfLength:2.2,why:''}]:[],junctions:()=>[{x:0,z:-130,radius:22,ring}],setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,line(at(0),at(-400),40),LEARNER_CAR,scene);
    runner.begin(null);
    const run=(seconds:number)=>{for(let t=0;t<seconds;t+=1/60){z-=rolls/60;if(rolls)runner.controls();runner.update();speed+=Math.max(-3/60,Math.min(2/60,(x.pace??8)-speed));x.travelled+=speed/60;x.speed=speed;Object.assign(x.pose.position,spot(x.travelled))}};
    run(9);
    expect(speed,'standing').toBeLessThan(.1);
    expect(x.pose.position.x-2.15,'its nose, short of the circle').toBeGreaterThan(22);
    expect(x.pose.position.x,'at its line, not far back').toBeLessThan(29);
    // The learner's car at its line: it comes.
    z=-104;run(8);
    expect(x.pose.position.x,'on its way round').toBeLessThan(mark.x);
    // Rolling up behind an everyday car still to go in: it stands there too (Newry 1, Barrow 1).
    const far=(front:boolean)=>{z=-91;rolls=1;ahead=front;speed=8;x.travelled=30;x.speed=8;x.pace=null;runner.begin(null);run(9);return x.pose.position.x};
    expect(far(true)-2.15,'behind one').toBeGreaterThan(22);
    expect(far(false)-2.15,'nobody in front').toBeLessThan(22);
  });

  it('the road user of the next question does not set off while one at the same place is still to be asked (Stafford 2, Mahogany Drive: the cyclist 16 m past)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z}),path=[{x:3,z:0},{x:3,z:-200}];
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,stand={...place,pause:{kind:'stop' as const,at:at(-100)}},check={...go,id:'check'};
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],challenges:[
      {...first,id:'pull-up',stages:[go],place:{[go.id]:stand},instructAt:at(-20),endAt:at(-100),quiet:[{x:0,z:-120,radius:30}],starts:[]},
      {...first,id:'move-off',stages:[check],place:{check:{...stand,when:{actor:'cyclist',at:{x:3,z:-85}}}},instructAt:at(-99),endAt:at(-150),quiet:[],starts:[{actor:'cyclist',at:at(-99),delay:0}]}]};
    let steps=0,off=0;
    const cyclist={started:false,present:false,travelled:0,speed:0,path,pose:{position:{x:3,y:0,z:0},heading:0},setTiming:still,reset:()=>{off=steps}};
    // (One comes towards the car for as long as the first question waits for it.)
    const r=drive(route,line(at(0),at(-400),40),{cyclist},go.id,60,()=>[{id:'traffic-1',x:3,z:-125,heading:Math.PI,speed:8,halfWidth:.9,halfLength:2.2,why:''}],()=>{steps++});
    expect(r.asked).toBe(true);
    expect(r.t,'the first question waits for it').toBeGreaterThan(17);
    expect(off,'set going').toBe(0);
    // (On its way already, as the car behind at a pull-up is: the first question does not wait. Morden 2, Churston Drive.)
    const away=(started:boolean)=>drive(route,line(at(0),at(-400),40),{cyclist:{...cyclist,started,present:started,speed:started?6:0}},go.id,60,()=>[{id:'traffic-1',x:0,z:-122,heading:0,speed:5,halfWidth:.9,halfLength:2.2,why:''}]).t;
    expect(away(false)-away(true)).toBeGreaterThan(5);
  });

  it('one waiting short of a junction kept clear with the car stood behind it is waved on (Gillingham 2, Twydall Lane: each waited for the other, 25 s)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=c.stages.at(-1)!,{when:__,lights:___,...place}=c.place[go.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...c,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[{x:0,z:-110,radius:20}],starts:[]}]};
    const waved=(why:string)=>{
      const path=line(at(0),at(-400),40),all=[{id:'traffic-1',x:0,z:-40,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why}],ids:string[]=[];
      let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0};
      const runner=new DecisionRunner(route,path,LEARNER_CAR,{car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,traffic:()=>all,waveOn:(id:string)=>ids.push(id),retire:still,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene);
      runner.begin(null);
      for(let t=0;t<20;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
      return ids;
    };
    expect(waved('junction kept clear')).toEqual(['traffic-1']);
    expect(waved('zebra')).toEqual([]);
  });

  it('an everyday car stood in a circle to be kept clear goes before the learner can see it, and not after (Chelmsford 2, Waterhouse Lane)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=c.stages.at(-1)!,{when:__,lights:___,...place}=c.place[go.id]!;
    const to=(line:number):DecisionRoute=>({...from,start:{x:0,z:0,headingDeg:0},challenges:[{...c,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-line)}}},instructAt:at(-line/2),endAt:at(-line-50),quiet:[{x:0,z:-line-10,radius:30}],starts:[]}]});
    const other=(id:string,x:number,z:number)=>({id,x,z,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why:'lights'});
    const sent=(far:number,...all:object[])=>{const out=new Set<string>();drive(to(far),line(at(0),at(-400),40),{},go.id,12,()=>all,undefined,id=>out.add(id));return [...out]};
    expect(sent(200,other('in-it',3,-215),other('outside',3,-260),{...other('going-by',-3,-205),goingBy:true})).toEqual(['in-it']);
    expect(sent(80,other('in-sight',3,-95))).toEqual([]);
  });

  describe('an everyday car standing at its own red light or line, in the circle of a question (Chelmsford 2, Waterhouse Lane)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go={...c.stages.at(-1)!,explain:'Go: nothing more was coming.',rules:[]},{when:__,lights:___,...place}=c.place[go.id]!;
    const route=(more:object={},stage:object={}):DecisionRoute=>({...from,start:{x:0,z:0,headingDeg:0},challenges:[{...c,stages:[{...go,...stage}],place:{[go.id]:{...place,state:'At the line.',pause:{kind:'stop',at:at(-60)},...more}},instructAt:at(-20),endAt:at(-110),quiet:[{x:0,z:-80,radius:30}],starts:[]}]});
    const car=(more:object={})=>({id:'traffic-1',x:12,z:-80,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:'lights',...more});
    const walker={started:true,present:true,travelled:2,path:[{x:20,z:-80},{x:-20,z:-80}],pose:{position:{x:18,y:0,z:-80},heading:-Math.PI/2},setTiming:still,reset:still};
    /** Whether it is left out, asked once the question has come. */
    const leftOut=(all:object[],r=route(),actors={})=>{
      const path=line(at(0),at(-400),40),scene={car:()=>({x:0,z:-60,heading:0,speed:0,steerAngle:0}),actor:(id:string)=>(actors as Record<string,unknown>)[id],traffic:()=>all,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(r,path,LEARNER_CAR,scene);
      runner.begin(0);(runner as unknown as {assist:{placedAt(s:number):void}}).assist.placedAt(60);
      return runner.atOwnLine('traffic-1');
    };
    it('is right to see, and so is one in the queue behind it',()=>{
      for(const why of ['lights','giving way','junction busy'])expect(leftOut([car({why})]),why).toBe(true);
      expect(leftOut([car({x:19,why:'behind traffic-2'}),car({id:'traffic-2'})])).toBe(true);
    });
    it('is not left out moving, stood for another reason, or in a queue for one',()=>{
      expect(leftOut([car({speed:2})])).toBe(false);
      for(const why of ['','learner','crossing traffic-2','blocked by traffic-2'])expect(leftOut([car({why})]),why).toBe(false);
      expect(leftOut([car({x:19,why:'behind traffic-2'}),car({id:'traffic-2',why:'learner'})])).toBe(false);
      expect(leftOut([car({x:19,why:'behind traffic-2'}),car({id:'traffic-2',speed:3})])).toBe(false);
    });
    it("is not left out on the car's way, or on the way of the one asked about",()=>{
      expect(leftOut([car({x:1.5})])).toBe(false);
      const when=route({when:{actor:'island-pedestrian',at:{x:0,z:-80}}});
      expect(leftOut([car()],when,{'island-pedestrian':walker})).toBe(false);
      expect(leftOut([car({z:-90})],when,{'island-pedestrian':walker})).toBe(true);
    });
    it('is not left out where the words say that nobody is there',()=>{
      for(const explain of ['Go: no one else was waiting.','Go: the road was clear.','There was no one to give way to.'])expect(leftOut([car()],route({},{explain})),explain).toBe(false);
    });
    it('is left out in the next lane at the car\'s own lights, though the words say that no one else was waiting, and as they turn green (Hinckley 1, the Rugby Road crossing)',()=>{
      const words={explain:'Go: the pedestrian was across and no one else was waiting.'},at=(more:object={})=>car({x:3.4,z:-59,heading:0,...more}),own={...route({},words)};
      const lit:DecisionRoute={...own,challenges:own.challenges.map(q=>({...q,lights:{x:0,z:-63}}))};
      for(const more of [{},{why:'crossing island-pedestrian'},{why:'',speed:.4}])expect(leftOut([at(more)],lit),JSON.stringify(more)).toBe(true);
      expect(leftOut([at()],own),'no lights of the car\'s own').toBe(false);
      expect(leftOut([at({speed:3})],lit),'driving on').toBe(false);
      expect(leftOut([at({heading:Math.PI})],lit),'facing it').toBe(false);
      expect(leftOut([at({x:1.5})],lit),'in its way').toBe(false);
      expect(leftOut([at({z:-75})],lit),'over the line').toBe(false);
    });
    it('holds up no question, as one that is coming does',()=>{
      const time=(...all:object[])=>drive(route(),line(at(0),at(-400),40),{},go.id,60,()=>all).t,none=time();
      expect(time(car())).toBeLessThan(none+.1);
      expect(time(car({why:''}))).toBeGreaterThan(none+5);
    });
  });

  it('one coming up behind is not set down near the learner\'s car (Llantrisant 1: a cyclist from nowhere in the mirror, a car\'s length off)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[at(150),at(-300)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'cyclist',at:at(-90)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'cyclist',at:at(-60),delay:0}]}]};
    let put=NaN,car=0,back=NaN;
    const cyclist={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(on:number)=>{put=150-on;back=put-car}};
    drive(route,line(at(0),at(-400),40),{cyclist},go.id,30,undefined,z=>{car=z});
    expect(back,'metres behind the car as it is set down').toBeGreaterThan(39);
    expect(back).toBeLessThan(45);
    // (Nor as the car is still well short of the kerb: it drove off from the cyclist, and stood there 8 to 13 s for them on 85 routes.)
    expect(put+90,'metres it has to come').toBeLessThan(55);
  });

  for(const [where,starts] of [['set going on the way: Hendon 1, The Burroughs, 24 s at the kerb for the cyclist',-60],['set going at the kerb: Farnborough 1, Alexandra Road, 10 s',-99.5]] as const)it(`one coming up behind waits for an everyday car there to go by, rather than start a long way back (${where})`,()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[at(150),at(-300)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'cyclist',at:at(-90)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'cyclist',at:at(starts),delay:0}]}]};
    // An everyday car 60 m behind the learner's, which goes by as that pulls up, or stands there.
    const set=(goesBy:boolean,behind=60)=>{
      let put=NaN,near=NaN,ahead=NaN,follower=behind;
      const cyclist={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(on:number)=>{put=150-on;ahead=follower-put;near=Math.abs(ahead)}};
      drive(route,line(at(0),at(-400),40),{cyclist},go.id,40,()=>[{id:'traffic-1',x:0,z:follower,heading:0,speed:goesBy?10:0,halfWidth:.9,halfLength:2.2,why:''}],z=>{follower=z>-80||!goesBy?z+behind:follower-10/60});
      return {put,near,ahead};
    };
    const by=set(true),stands=set(false,55);
    expect(by.put+90,'metres it has to come').toBeLessThan(65);
    expect(by.near,'metres from the everyday car').toBeGreaterThan(30);
    expect(stands.put,'set down all the same').not.toBeNaN();
    // (One that stands, kept off the question, stays behind them: not back to the start of their way for it. Wellingborough 1, 27 s at the kerb.)
    expect(stands.put+90,'metres it has to come, one standing there').toBeLessThan(65);
    expect(stands.ahead,'metres in front of the one that stands').toBeGreaterThan(10);
  });

  it('one held for the learner\'s car in front of it, that car stood behind them short of its stop, goes on after a while (Chelmsford 1, Hamlet Road: 1,898 s)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:[at(-60),at(-400)]}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-150)},when:{actor:'cyclist',at:at(-110)}}},instructAt:at(-20),endAt:at(-200),quiet:[],starts:[{actor:'cyclist',at:at(-10),delay:0}]}]};
    const cyclist=new PassingVehicle({...actorDefs(route).find(d=>d.id==='cyclist') as PassingVehicleActorDef,delaySeconds:1e9});
    const r=drive(route,line(at(0),at(-400),40),{cyclist},go.id,90,undefined,()=>{cyclist.fixedUpdate(1/60)});
    expect(r.asked).toBe(true);
    expect(r.t).toBeLessThan(60);
  });

  it('one coming up behind stays behind the learner\'s car while that is held up on the way (Chelmsford 1, Hamlet Road: the cyclist rode through it, stood in front, and neither ever went on)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:[at(60),at(-220),{x:1.8,z:-260},{x:1.8,z:-400}]}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-250)},when:{actor:'cyclist',at:{x:.9,z:-240}}}},instructAt:at(-20),endAt:at(-300),quiet:[],starts:[{actor:'cyclist',at:at(-40),delay:0}]}]};
    const def=actorDefs(route).find(d=>d.id==='cyclist') as PassingVehicleActorDef;
    let car=0,was=0,nearest=Infinity,speed=0;
    const cyclist=new PassingVehicle({...def,delaySeconds:1e9},()=>({pose:{position:{x:0,y:0,z:car},heading:0},halfWidth:.9,halfLength:2.2,speed}));
    // An everyday car stands in the learner's way at z = -120 for 50 seconds.
    const r=drive(route,line(at(0),at(-400),40),{cyclist},go.id,150,t=>{const dt=t-was;was=t;cyclist.fixedUpdate(dt);return t<50?[{id:'traffic-1',x:0,z:-120,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why:'lights'}]:[]},z=>{
      speed=Math.abs(z-car)*60;car=z;
      if(cyclist.started&&z>-240)nearest=Math.min(nearest,cyclist.pose.position.z-z);
    });
    expect(nearest,'metres behind the middle of the car').toBeGreaterThan(2.5);
    expect(r.asked).toBe(true);
    expect(r.t).toBeLessThan(100);
  });

  it('an everyday car going by in the other lane does not put one further back; one in its own lane, or right beside it, does (Isleworth 2, leaving the test centre: 10 s at the line for a car that would have been there in 2)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z}),side=(x:number)=>({x,z:-100});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[side(250),side(-100)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'car',name:'car',colour:'#15803d',speed:9,kind:'car',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'car',at:side(12)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'car',at:at(-40),delay:0}]}]};
    // How far from its point it is set down, with an everyday car there: so far on from where it would be, so far to its right.
    const set=(car?:{on:number;right:number;heading:number},clear=0)=>{
      let put=NaN;
      const x={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(on:number)=>{put=238-on}};
      drive(route,line(at(0),at(-400),40),{car:x},go.id,30,()=>car?[{id:'traffic-1',x:12+clear-car.on,z:-100-car.right,heading:car.heading,speed:9,halfWidth:.9,halfLength:2.2,why:''}]:[]);
      return put;
    };
    const none=set(),west=-Math.PI/2,east=Math.PI/2;
    expect(none).toBeGreaterThan(30);
    expect(set({on:15,right:3,heading:east},none),'passing, 15 m on').toBeCloseTo(none,0);
    expect(set({on:-15,right:3,heading:east},none),'passed, 15 m back').toBeCloseTo(none,0);
    expect(set({on:5,right:3,heading:east},none)-none,'passing right beside it').toBeGreaterThan(3);
    expect(set({on:15,right:0,heading:west},none)-none,'ahead in its own lane').toBeGreaterThan(13);
    expect(set({on:15,right:0,heading:east},none)-none,'coming at it in its own lane').toBeGreaterThan(13);
    expect(set({on:15,right:3,heading:0},none)-none,'coming across').toBeGreaterThan(13);
  });

  it('a stream of everyday cars going by in the other lane does not keep one from setting off; one standing in its own lane does (Brentwood 2, London Road: the van close behind was 100 m back)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z}),side=(x:number)=>({x,z:-100});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[side(250),side(-100)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'van',name:'van',colour:'#15803d',speed:9,kind:'car',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-90)},when:{actor:'van',at:side(12)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'van',at:at(-40),delay:0}]}]};
    // Where the car is as it sets off, with an everyday car by the start of its way: so far to its right, heading so.
    const offAt=(car?:{right:number;heading:number})=>{
      let z=0,off=NaN;
      const x={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:()=>{off=z},startFrom:still};
      drive(route,line(at(0),at(-400),40),{van:x},go.id,30,()=>car?[{id:'traffic-1',x:250,z:-100-car.right,heading:car.heading,speed:9,halfWidth:.9,halfLength:2.2,why:''}]:[],q=>{z=q});
      return off;
    };
    const none=offAt();
    expect(none).toBeLessThan(-39);
    expect(offAt({right:3.5,heading:Math.PI/2}),'going by the other way').toBeCloseTo(none,0);
    expect(offAt({right:0,heading:-Math.PI/2}),'in its own lane').not.toBeCloseTo(none,0);
    expect(offAt({right:2.05,heading:Math.PI/2}),'going by with no room between them (Nuneaton 1: a bus)').not.toBeCloseTo(none,0);
  });

  it('one whose way begins beside the car sets off once the car has driven on (Upton 2, Ford Road: 7 m from it)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[at(-53),at(-400)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-200)},when:{actor:'cyclist',at:at(-190)}}},instructAt:at(-20),endAt:at(-250),quiet:[],starts:[{actor:'cyclist',at:at(-60),delay:0}]}]};
    let car=0,off=NaN;
    const cyclist={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:()=>{off=car},startFrom:still};
    drive(route,line(at(0),at(-400),40),{cyclist},go.id,30,undefined,z=>{car=z});
    expect(off,'where the car is as it sets off').toBeLessThan(-53-39);
    expect(off,'before the car is at its stop').toBeGreaterThan(-190);
  });

  it('someone on foot stands on the pavement long before they set off, in nobody\'s way (they came from nowhere, 75 m ahead of the car)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:6,z:-306},{x:-6,z:-306}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-300)},when:{actor:'walker',at:{x:-5,z:-306}}}},instructAt:at(-200),endAt:at(-350),quiet:[],starts:[{actor:'walker',at:at(-270),delay:0}]}]};
    const shown=(offRoad:boolean)=>{
      const walker=new PassingVehicle({...actorDefs(route).find(d=>d.id==='walker') as PassingVehicleActorDef,delaySeconds:1e9});walker.offRoad=offRoad;
      let seen=NaN,solid=false;
      drive(route,line(at(0),at(-500),50),{walker},go.id,30,undefined,z=>{if(z>-268){if(walker.seen&&Number.isNaN(seen))seen=z;solid||=walker.present}});
      return {seen,solid};
    };
    const on=shown(true);
    expect(on.seen).toBeLessThan(-40);
    expect(on.seen,'over 200 m off').toBeGreaterThan(-100);
    expect(on.solid,'there to be given way to').toBe(false);
    expect(shown(false).seen,'one whose way begins in the road').toBeNaN();
  });

  it('someone of a scenario still to come stands there once the car is near, however far it has still to drive: the road bends round to them (Chelmsford 4, Van Diemans Road; Canterbury 1, the last one, two scenarios on)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!;
    // Up one road, across, and back down another, 300 m off or `wide`: the person is by the end of it.
    const seenAt=(wide:number)=>{
      const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:wide+6,z:-106},{x:wide-6,z:-106}];
      const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
        challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:{x:wide,z:-112}},when:{actor:'walker',at:{x:wide-5,z:-106}}}},instructAt:{x:wide,z:-250},endAt:{x:wide,z:-60},quiet:[],starts:[{actor:'walker',at:{x:wide,z:-200},delay:0}]}]};
      // (Two others come first.)
      const last=route.challenges[0]!,before=(id:string,z:number)=>({...last,id,place:{[go.id]:{...place,pause:{kind:'stop' as const,at:{x:0,z:z-40}}}},instructAt:{x:0,z},endAt:{x:0,z:z-60},starts:[]});
      (route as {challenges:unknown}).challenges=[before('first',-300),before('second',-450),last];
      const walker=new PassingVehicle({...actorDefs(route).find(d=>d.id==='walker') as PassingVehicleActorDef,delaySeconds:1e9});walker.offRoad=true;
      let seen=NaN;
      drive(route,[...line({x:0,z:0},{x:0,z:-600},60),...line({x:10,z:-600},{x:wide,z:-600},12),...line({x:wide,z:-590},{x:wide,z:0},59)],{walker},go.id,20,undefined,z=>{if(walker.seen&&Number.isNaN(seen))seen=z});
      return seen;
    };
    expect(seenAt(90),'90 m off across the way').toBeGreaterThan(-5);
    expect(seenAt(300),'too far off to be seen yet').toBeNaN();
  });

  it('someone held at their point, and the car stopped a little short of its line for them: neither waits for the other for good (Chichester 2, the Oving Road lights)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='chichester-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='oving-lights')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{lights:__,...place}=first.place[clear.id]!,def=from.actors.find(a=>a.id==='oving-pedestrian')!;
    const path=[{x:4,z:-101},{x:-4,z:-101}],walker={started:true,present:true,travelled:3.6,pace:null as number|null,path,pose:{position:{x:.4,y:0,z:-101},heading:0},setTiming:still,reset:still};
    const route:DecisionRoute={...from,actors:[{...def,path}],start:{x:0,z:0,headingDeg:0},shifts:[],challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,when:{actor:def.id,at:{x:-.3,z:-101}},pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[]}]};
    let was=0;
    const walks=(now:number)=>{walker.travelled=Math.min(8,walker.travelled+def.speed*(walker.pace===null?1:walker.pace/def.speed)*(now-was));walker.pose.position.x=4-walker.travelled;was=now;return []};
    const run=drive(route,line(at(0),at(-400),40),{[def.id]:walker},clear.id,60,walks);
    expect(run.z).toBeGreaterThan(-98);
    expect(run.asked).toBe(true);
  });

  it('someone the car stands at its line for sets off, whatever queues beyond them (Castle Douglas 1, St Andrew Street: the car stood there for good)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:14,z:-107},{x:-4,z:-107}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'walker',at:{x:-2,z:-107}}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'walker',at:at(-20),delay:0}]}]};
    const walker=new PassingVehicle({...actorDefs(route)[0] as PassingVehicleActorDef,delaySeconds:1e9});let was=0;
    const queue=(now:number)=>{walker.fixedUpdate(now-was);was=now;return [{id:'traffic-1',x:0,z:-107.5,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why:''}]};
    const run=drive(route,line(at(0),at(-400),40),{walker},go.id,90,queue);
    expect(walker.started).toBe(true);
    expect(run.asked).toBe(true);
  });

  it('someone crossing the road the car comes back along sets off, whatever is on the way between (Kettering 1, Pytchley Road: the car stood at the crossing for good)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const ask=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[ask.id]!,path=[{x:10,z:-108},{x:-4,z:-108}];
    // (Out, round, and back the other way on the far side of the road, nearer to where they step out.)
    const way=[...line(at(0),at(-300),30),...line({x:7,z:-300},{x:7,z:0},30)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',waits:true,path}],
      challenges:[{...first,stages:[ask],place:{[ask.id]:{...place,pause:{kind:'moving',at:at(-80)},when:{actor:'walker',at:{x:6,z:-108}}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'walker',at:at(-60),delay:0}]}]};
    const drives=(z:number)=>{
      const walker=new PassingVehicle({...actorDefs(route)[0] as PassingVehicleActorDef,delaySeconds:1e9});let was=0;
      const run=drive(route,way,{walker},ask.id,30,now=>{walker.fixedUpdate(now-was);was=now;return [{id:'traffic-1',x:0,z,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why:''}]});
      return {started:walker.started,asked:run.asked};
    };
    expect(drives(-250),'one far beyond them').toEqual({started:true,asked:true});
    expect(drives(-100).started,'one between the car and them').toBe(false);
  });

  it.each([['with one standing off the junction for the car, in time for it','junction kept clear',true],['with one in the way, once the car stands at the line','',false]])('so do they where the first question about them is one on the move: %s (Knaresborough 1, York Road: 2,000 s at the lights)',(_how,why,inTime)=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,before={...first.stages[0]!,id:'before'},{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:14,z:-107},{x:-4,z:-107}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
      challenges:[{...first,stages:[before,go],place:{before:{...place,pause:{kind:'moving',at:at(-60)},when:{actor:'walker',at:{x:-1,z:-107}}},[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'walker',at:{x:-2,z:-107}}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'walker',at:at(-20),delay:0}]}]};
    const walker=new PassingVehicle({...actorDefs(route)[0] as PassingVehicleActorDef,delaySeconds:1e9});let was=0;
    const queue=(now:number)=>{walker.fixedUpdate(now-was);was=now;return [{id:'traffic-1',x:0,z:-107.5,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why}]};
    let setOff=NaN;
    drive(route,line(at(0),at(-400),40),{walker},'before',90,queue,z=>{if(walker.started&&Number.isNaN(setOff))setOff=z});
    if(inTime)expect(setOff).toBeGreaterThan(-60);else expect(setOff).toBeLessThan(-95);
  });

  it('the second car waited for at a line comes when the first has gone by (Isleworth 1, Fleming Way: both came at once)',()=>{
    // (As it was there: both set off as the learner does, the blue car from the far end of the road. It now waits for the learner to come to the line, nearer by.)
    const from=ALL_ROUTES.find(r=>r.id==='isleworth-fleming-way-1')!,is=from.challenges[0]!,c={...is,starts:is.starts.map(s=>({...s,at:is.instructAt,delay:s.actor==='blue-car'?0:s.delay}))},due:Record<string,number>={};
    const user=(id:string,mark:P)=>{
      const now=from.actors.find(a=>a.id===id)!,def=id==='blue-car'?{...now,path:[{x:59.7,z:-457.7},...now.path]}:now;
      let to=0,best=Infinity,s=0;
      def.path.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-def.path[i-1]!.x,p.z-def.path[i-1]!.z);const d=Math.hypot(p.x-mark.x,p.z-mark.z);if(d<best){best=d;to=s}});
      return {started:false,present:true,travelled:0,path:def.path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(at:number)=>{due[id]=(to-at)/def.speed}};
    };
    const start={x:from.start.x,z:from.start.z},stop=c.place['line']!.pause.at;
    drive({...from,start:{...start,headingDeg:0},actors:from.actors.map(a=>a.id==='blue-car'?{...a,path:[{x:59.7,z:-457.7},...a.path]}:a),challenges:[c]},[...line(start,c.instructAt,6),...line(c.instructAt,stop,6).slice(1)],
      {'worton-car':user('worton-car',c.place['line']!.when!.at),'blue-car':user('blue-car',c.place['left']!.when!.at)},'line',25);
    const delay=(id:string)=>c.starts.find(s=>s.actor===id)!.delay;
    expect(due['blue-car']!+delay('blue-car')-due['worton-car']!-delay('worton-car')).toBeGreaterThan(4);
  });
});
