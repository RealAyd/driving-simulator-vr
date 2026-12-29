import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

/** Drives a straight road north with its one scenario 600 m on, past red lights that no scenario is about. */
function past(lines:{z:number;group:string}[]){
  const from=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,{lights:_,...first}=from.challenges[0]!,far={x:0,z:-600};
  const place=Object.fromEntries(Object.entries(first.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:far}}]));
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,place,instructAt:far,endAt:{x:0,z:-650},quiet:[],starts:[]}]};
  const stops=lines.map((l,i)=>({id:`${l.group}-${i}`,group:l.group,lane:{x:0,z:l.z},heading:0,state:'red'}));
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0};
  const still=()=>{},red:number[]=[];
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,signals:()=>stops,
    // (As the app's lights: the whole set of the line held, the others as they were.)
    holdLights:(at:{x:number;z:number}|null)=>{const g=stops.find(s=>at&&s.lane.z===at.z)?.group;for(const s of stops)s.state=s.group===g?'green':'red'}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<90&&car.position.z>-300;t+=1/60){
    const nose=car.position.z-2.15;
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);
    for(const s of stops)if(s.state==='red'&&nose>s.lane.z&&car.position.z-2.15<=s.lane.z)red.push(s.lane.z);
    runner.update();
  }
  return {red,z:car.position.z};
}

describe('red lights the car has stood at a while, that change for it',()=>{
  it('stay green past a second line of the same set just beyond the first (Loughborough 1, King Street: it turned red in front of the car)',()=>{
    const r=past([{z:-100,group:'a'},{z:-105,group:'a'}]);
    expect(r.red).toEqual([]);
    expect(r.z).toBeLessThan(-250);
  });
  it('are let go once past: another set further on is stopped for',()=>{
    const r=past([{z:-100,group:'a'},{z:-160,group:'b'}]);
    expect(r.red).toEqual([]);
    expect(r.z).toBeLessThan(-250);
  });
});

/** Drives up to a scenario on a straight road north, 200 m on, with one other vehicle there; answers its first question. What the
 * lights and that vehicle were as each question came. */
function asked(route:DecisionRoute,other:(car:VehicleState,t:number)=>{x:number;z:number;heading:number;speed:number;halfWidth?:number;halfLength?:number},actor?:(t:number)=>unknown){
  const stop={id:'a-0',group:'a',lane:{x:0,z:-200},heading:0,state:'red'},still=()=>{};
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0,frozen=false;
  const seen:{stage:string;lights:string;other:{x:number;z:number}}[]=[];
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>actor?.(t),setSignal:still,say:still,freeze:(f:boolean)=>{frozen=f},finished:still,
    signals:()=>[stop],traffic:()=>[{id:'traffic-1',...other(car,t)}],
    paused:(p:{stage:{id:string}}|null)=>{if(p)seen.push({stage:p.stage.id,lights:stop.state,other:other(car,t)})},
    holdLights:(at:unknown,aspect:string)=>{if(at)stop.state=aspect}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
  runner.begin(null);
  for(let i=0;i<90*60&&!seen.length;i++){
    if(!frozen){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);t+=1/60}
    runner.update();
  }
  return seen;
}

describe('what the question says is what is there',()=>{
  const from=ALL_ROUTES.find(r=>r.id==='barnet-london-1')!,at=(z:number)=>({x:0,z});
  it('the lights are red when it says so, though something ahead of the car is still short of them (Barnet 1, Station Road: a bus)',()=>{
    const c=from.challenges.find(x=>x.id==='station-road-lights')!,place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:at(v.pause.kind==='moving'?-165:-197)}}]));
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,lights:at(-200),place,instructAt:at(-90),endAt:at(-260),quiet:[],starts:[]}]};
    const seen=asked(route,car=>({x:0,z:Math.min(-60,car.position.z-20),heading:0,speed:8}));
    expect(seen.map(s=>[s.stage,s.lights])).toEqual([['approach','red']]);
  });
  it('nothing is still crossing in front of the car when it says that all has gone by (Bury St Edmunds 1, Tayfen roundabout: a cyclist)',()=>{
    const c=from.challenges.find(x=>x.id==='potters-lane-right')!,last=c.stages.find(x=>x.id==='clear')!,far={x:-100,z:-205};
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,stages:[last],place:{clear:{...c.place['clear']!,pause:{kind:'stop',at:at(-197)},when:{actor:'potters-car',at:far}}},instructAt:at(-90),endAt:at(-260),quiet:[{x:0,z:-205,radius:20}],starts:[]}]};
    const gone={x:-120,z:-205,heading:-Math.PI/2,speed:9,started:true,travelled:220,present:true,path:[{x:100,z:-205},{x:-200,z:-205}]};
    // (Comes across as the car stops at its line, and has gone 3 s later.)
    let since=0;
    const seen=asked(route,(car,t)=>{since||=car.position.z<-195&&car.speed<.1?t:0;return {x:since?10-(t-since)*8:10,z:-205,heading:-Math.PI/2,speed:4}},()=>gone);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.other.x).toBeLessThan(-10);
  });
  it('nor is any of a bus still on the junction, which takes longer to go round it (Hornchurch 1, Abbs Cross Lane)',()=>{
    const abbs=ALL_ROUTES.find(r=>r.id==='hornchurch-london-1')!,c=abbs.challenges.find(x=>x.id==='abbs-cross-lights')!,last=c.stages.find(x=>x.id==='clear')!;
    // (As there: the junction 26 m beyond the line, 24 m round.)
    const q=c.quiet[0]!,line=c.place['clear']!.pause.at,off=Math.hypot(q.x-line.x,q.z-line.z),middle=-197-off;
    const route:DecisionRoute={...abbs,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,lights:at(-200),stages:[last],place:{clear:{...c.place['clear']!,pause:{kind:'stop',at:at(-197)}}},instructAt:at(-90),endAt:at(-260),quiet:[{...at(middle),radius:q.radius}],starts:[]}]};
    // (Comes on to it as the car stops, and goes round at 4.5 m/s.)
    let since=0;
    const seen=asked(route,(car,t)=>{since||=car.position.z<-195&&car.speed<.1?t:0;return {x:since?q.radius-(t-since)*4.5:q.radius,z:middle,heading:-Math.PI/2,speed:4.5,halfWidth:1.275,halfLength:5.75}});
    expect(seen).toHaveLength(1);
    expect(seen[0]!.other.x).toBeLessThan(-q.radius-5.7);
  });
  it('a bus only passing holds up no question about one that has gone by (Brentwood 1, leaving the test centre: the red car was 54 m on)',()=>{
    const c=from.challenges.find(x=>x.id==='potters-lane-right')!,last=c.stages.find(x=>x.id==='clear')!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,stages:[last],place:{clear:{...c.place['clear']!,pause:{kind:'stop',at:at(-197)},when:{actor:'potters-car',at:{x:-100,z:-205}}}},instructAt:at(-90),endAt:at(-260),quiet:[{x:0,z:-215,radius:30}],starts:[]}]};
    const gone={x:-120,z:-205,heading:-Math.PI/2,speed:9,started:true,travelled:220,present:true,path:[{x:100,z:-205},{x:-200,z:-205}]};
    let since=0;
    // (Going off to the right, across no way of the car's.)
    const seen=asked(route,(car,t)=>{since||=car.position.z<-195&&car.speed<.1?t:0;return {x:12+(since?(t-since)*4:0),z:-215,heading:Math.PI/2,speed:4,halfWidth:1.275,halfLength:5.75}},()=>gone);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.other.x).toBeLessThan(13);
  });
  it('nor is one about to, though the junction was not kept clear of it (Aberdeen South 1, the Wellington Road roundabout: an orange car)',()=>{
    const c=from.challenges.find(x=>x.id==='potters-lane-right')!,last=c.stages.find(x=>x.id==='clear')!,far={x:-100,z:-205};
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,stages:[last],place:{clear:{...c.place['clear']!,pause:{kind:'stop',at:at(-197)},when:{actor:'potters-car',at:far}}},instructAt:at(-90),endAt:at(-260),quiet:[],starts:[]}]};
    const gone={x:-120,z:-205,heading:-Math.PI/2,speed:9,started:true,travelled:220,present:true,path:[{x:100,z:-205},{x:-200,z:-205}]};
    let since=0;
    const seen=asked(route,(car,t)=>{since||=car.position.z<-195&&car.speed<.1?t:0;return {x:since?25-(t-since)*8:25,z:-205,heading:-Math.PI/2,speed:8}},()=>gone);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.other.x).toBeLessThan(0);
  });
  it.each([[-203,'Upton 2, Arrowe Park Road'],[-201.1,'nearer still: Tottenham 2, the A10 crossing']] as const)('comes, with someone crossing close beyond the line, at %s, who is held until the car is there (%s)',(z,_where)=>{
    const upton=ALL_ROUTES.find(r=>r.id==='upton-2')!,c=upton.challenges.find(x=>x.id==='arrowe-crossing')!,line=c.stages.find(x=>x.id==='line')??c.stages.at(-1)!;
    const who={...upton.actors.find(a=>a.id==='crossing-pedestrian')!,path:[{x:6,z},{x:-6,z}]};
    const route:DecisionRoute={...upton,start:{x:0,z:0,headingDeg:0},actors:[who],shifts:[],challenges:[{...c,lights:at(-200),stages:[line],place:{[line.id]:{...c.place[line.id]!,lights:undefined,pause:{kind:'stop',at:at(-197)},when:{actor:who.id,at:at(z)}}},instructAt:at(-90),endAt:at(-260),quiet:[],starts:[{actor:who.id,at:at(-90),delay:0}]}]} as unknown as DecisionRoute;
    // (In the car's way from the start, and on across once let go.)
    let gone=5.5,last=0;
    const walker={started:true,present:true,pace:null as number|null,path:who.path,setTiming:()=>{},reset:()=>{},get travelled(){return gone},pose:{position:{x:.5,z}}};
    const seen=asked(route,()=>({x:400,z:400,heading:0,speed:0}),t=>{gone+=(t-last)*(walker.pace??1.3);last=t;return walker});
    expect(seen.map(x=>x.stage)).toEqual([line.id]);
  });
  it('the car it waits for behind red lights, itself stopped at red across from it, is let through: they do not both stand there for good (Knaresborough 1, the Grimbald Bridge lights)',()=>{
    const bridge=ALL_ROUTES.find(r=>r.id==='knaresborough-1')!,c=bridge.challenges.find(x=>x.id==='grimbald-bridge-lights')!,last=c.stages.at(-1)!,path=[{x:3,z:-260},{x:3,z:-100}];
    const def={...bridge.actors.find(a=>a.id==='bridge-car')!,path},line={x:3,z:-209},own=at(-200);
    const route:DecisionRoute={...bridge,start:{x:0,z:0,headingDeg:0},actors:[def],shifts:[],challenges:[{...c,lights:own,stages:[last],place:{[last.id]:{...c.place[last.id]!,pause:{kind:'stop',at:at(-197)},when:{actor:def.id,at:{x:3,z:-180}}}},instructAt:at(-90),endAt:at(-260),quiet:[],starts:[]}]};
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},gone=47,asked=false,green:'own'|'theirs'|null=null;
    const theirs={started:true,present:true,pace:null as number|null,path,setTiming:()=>{},reset:()=>{},get travelled(){return gone},get speed(){return gone<51&&green!=='theirs'?0:def.speed},get pose(){return {position:{x:3,y:0,z:-260+gone},heading:Math.PI}}};
    const runner=new DecisionRunner(route,Array.from({length:41},(_,i)=>at(-10*i)),LEARNER_CAR,{car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:0}),actor:()=>theirs,
      signals:()=>[{lane:own,heading:0,group:'bridge',state:green==='own'?'green':'red'},{lane:line,heading:Math.PI,group:'bridge',state:green==='theirs'?'green':'red'}],
      holdLights:(p:{x:number;z:number}|null,aspect:string)=>{green=!p||aspect==='red'?null:p.z===own.z?'own':'theirs'},
      setSignal:()=>{},say:()=>{},freeze:()=>{},finished:()=>{},paused:(q:unknown)=>{if(q)asked=true}} as unknown as RunnerScene);
    runner.begin(null);
    for(let t=0;t<90&&!asked;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();gone+=theirs.speed/60;if(car.speed>.1)expect(green).not.toBe('theirs')}
    expect(asked).toBe(true);
    expect(gone).toBeGreaterThan(75);
  });
});

describe('a question that says the lights are green comes once they are',()=>{
  /** The scenario on a straight road north, its lights 200 m on; someone sets off over the road beyond them, at red only, as the car is `from`
   * metres on its way. What the lights showed as the first question that says they are green came, and how far they had walked. */
  const greenAsked=(id:string,name:string,stage:string,from:number)=>{
    const set=ALL_ROUTES.find(r=>r.id===id)!,{turn:_,...c}=set.challenges.find(x=>x.id===name)!,at=(z:number)=>({x:0,z}),asked=c.place[stage]!,who=asked.when!.actor;
    const place={[stage]:{...asked,pause:{...asked.pause,at:at(asked.pause.kind==='moving'?-185:-197)},when:{actor:who,at:{x:3.8,z:-212}}}};
    const route:DecisionRoute={...set,start:{x:0,z:0,headingDeg:0},actors:set.actors.filter(a=>a.id===who),shifts:[],
      challenges:[{...c,stages:c.stages.filter(x=>x.id===stage),place,lights:at(-200),instructAt:at(-90),endAt:at(-260),quiet:[],starts:[]}]};
    const stop={id:'a-0',group:'a',lane:at(-200),heading:0,state:'red'},still=()=>{};
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},want='red',changing=0,walked=0;
    const actor=()=>({pose:{position:{x:5-walked,y:0,z:-212},heading:-Math.PI/2},x:5-walked,z:-212,speed:walked>0?1.3:0,started:walked>0,present:true,travelled:walked,path:[{x:5,z:-212},{x:-5,z:-212}],crossesAtLights:walked<.5,setTiming:still,reset:still});
    const seen:{lights:string;walked:number;speed:number}[]=[];
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor,setSignal:still,say:still,freeze:still,finished:still,signals:()=>[stop],traffic:()=>[],
      paused:(p:unknown)=>{if(p)seen.push({lights:stop.state,walked,speed:car.speed})},
      holdLights:(to:unknown,aspect:string)=>{if(to)want=aspect}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
    runner.begin(null);
    for(let i=0;i<90*60&&!seen.length;i++){
      // (As lights do: red and amber for 2 s before green.)
      if(want==='red'){stop.state='red';changing=0}else if(stop.state!=='green'){changing+=1/60;stop.state=changing>=2?'green':'red-amber'}
      if(walked>0||-car.position.z>=from&&stop.state==='red')walked+=1.3/60;
      car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);
      runner.update();
    }
    return seen;
  };
  it('stopped at the line, someone having just stepped out at red (Wood Green 2, Bounds Green Road: red and amber)',()=>{
    const [q]=greenAsked('wood-green-london-2','bounds-green-lights','approach',196);
    expect(q?.lights).toBe('green');
    expect(q!.walked).toBeLessThan(4);
  });
  it('and on the way up to them, the car still on the move (Grantham 2, Wharf Road)',()=>{
    const [q]=greenAsked('grantham-somerby-2','wharf-road-lights','approach',176);
    expect(q?.lights).toBe('green');
    expect(q!.speed).toBeGreaterThan(1.5);
  });
});

describe('a question that says the lights are red comes once they are',()=>{
  it('with one ahead, a little to the side, kept on green a while still short of the line (Brentwood 2, Brook Street: amber)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='brentwood-2')!,{turn:_,...c}=from.challenges.find(x=>x.id==='brook-street-lights')!,at=(z:number)=>({x:0,z});
    const place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:at(v.pause.kind==='moving'?-175:-197)}}]));
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,lights:at(-200),place,instructAt:at(-90),endAt:at(-260),quiet:[],starts:[]}]};
    const stop={id:'a-0',group:'a',lane:at(-200),heading:0,state:'green'},still=()=>{},seen:{lights:string;z:number}[]=[];
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},want='green',changing=0,ahead=-188,since=0;
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,signals:()=>[stop],
      traffic:()=>[{id:'traffic-1',x:2,z:ahead,heading:0,speed:since>2?6:0}],paused:(p:unknown)=>{if(p)seen.push({lights:stop.state,z:car.position.z})},
      holdLights:(to:unknown,aspect:string)=>{if(to)want=aspect}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
    runner.begin(null);
    for(let i=0;i<90*60&&!seen.length;i++){
      // (As lights do: amber for 3 s before red.)
      if(want!=='red'){stop.state='green';changing=0}else if(stop.state!=='red'){changing+=1/60;stop.state=changing>=3?'red':'amber'}
      // (The one ahead stands short of the line, and goes 2 s after the car has come to the question's place.)
      if(car.position.z<-175)since+=1/60;
      if(since>2)ahead-=6/60;
      car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);
      runner.update();
    }
    expect(seen.map(q=>q.lights)).toEqual(['red']);
    expect(seen[0]!.z-2.15).toBeGreaterThan(-200);
  });
});
