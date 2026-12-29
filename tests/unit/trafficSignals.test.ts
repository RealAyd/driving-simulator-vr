import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals,type Aspect} from '../../src/world/trafficSignals';
import {Traffic} from '../../src/actors/traffic';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {EventLog} from '../../src/app/eventLog';
import {layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';
import {GRANTHAM_ROUTE_2} from '../../src/decision/routes/granthamRoute2';
import {loadScene} from './decisionDrive';
import {openFreeDrive} from './freeDrivePlace';
import {centreMap} from '../../src/generator/centreMaps';

const goodmayes=parseLocation(goodmayesJson);

describe('traffic lights (Goodmayes, from the map)',()=>{
  it('four sets: the Green Lane / Goodmayes Lane / Goodmayes Road and High Road / Barley Lane junctions, two crossings',()=>{
    expect(goodmayes.signals.map(g=>g.kind).sort()).toEqual(['crossing','crossing','junction','junction']);
    const green=goodmayes.signals.find(g=>g.kind==='junction'&&g.stops.some(s=>s.roadId.startsWith('green-lane')))!;
    expect(new Set(green.stops.map(s=>s.roadId.replace(/-\d+$/,''))).size).toBeGreaterThanOrEqual(3);
  });

  it('each light runs red → red and amber → green → amber → red; directions that cross are never green together',()=>{
    const signals=new TrafficSignals(goodmayes);
    const seen=new Map<string,Aspect[]>();
    for(let t=0;t<240;t+=.1){
      signals.fixedUpdate(.1);
      for(const s of signals.stops){const l=seen.get(s.id)??[];if(l.at(-1)!==s.state)l.push(s.state);seen.set(s.id,l)}
      // Within a set, two stops on green at once face along the same line (or exactly opposite).
      const green=signals.stops.filter(s=>s.state==='green');
      for(const a of green)for(const b of green)if(a.group===b.group){
        const d=Math.abs(Math.sin(a.heading-b.heading));
        expect(d,`${a.id} and ${b.id}`).toBeLessThan(.6);
      }
    }
    const order=['red','red-amber','green','amber'];
    for(const [id,states] of seen){
      expect(states.length,id).toBeGreaterThan(4);
      for(let i=1;i<states.length;i++)expect(order.indexOf(states[i]!),`${id}: ${states.join(' ')}`).toBe((order.indexOf(states[i-1]!)+1)%4);
    }
  });

  it.each([3,5,7,11,13])('background traffic stops at red (seed %i)',seed=>{
    const signals=new TrafficSignals(goodmayes);
    const sp=goodmayes.spawn.position;
    const learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:0},speed:0};
    const layout=layoutTownscape(goodmayes)!;
    const traffic=new Traffic(goodmayes,{count:16,parked:layout.cars.map(c=>({x:c.x,z:c.z})),learner:()=>learner,seed,signals:()=>signals.stops});
    let overRed=0,waitedAtRed=0;
    const front=new Map<string,number>();
    const travelled=traffic.cars.map(()=>0);
    for(let t=0;t<240;t+=1/30){
      signals.fixedUpdate(1/30);traffic.fixedUpdate(1/30);
      traffic.cars.forEach((c,i)=>{if(c.visible)travelled[i]!+=c.speed/30});
      for(const c of traffic.cars.filter(c=>c.visible))for(const st of signals.stops){
        if(Math.cos(st.heading-c.pose.heading)<.9)continue;
        const hx=Math.sin(st.heading),hz=-Math.cos(st.heading);
        const dx=c.pose.position.x-st.lane.x,dz=c.pose.position.z-st.lane.z;
        if(Math.abs(dx*hz-dz*hx)>1.8)continue;
        const f=dx*hx+dz*hz+c.halfLength,key=`${c.id}/${st.id}`,was=front.get(key);
        // Crossing the line while it shows red (the light changed to red from amber well before).
        // (Not a car reappearing elsewhere: a jump of metres in one step.)
        if(was!==undefined&&was<0&&f>=0&&f-was<1&&st.state==='red')overRed++;
        if(f<0&&f>-6&&c.speed<.2&&st.state!=='green')waitedAtRed++;
        front.set(key,f);
      }
    }
    expect(overRed).toBe(0);
    expect(waitedAtRed).toBeGreaterThan(0);
    // And it keeps moving: most cars covered good distances (no gridlock at the lights).
    expect(travelled.filter(d=>d>150).length).toBeGreaterThanOrEqual(10);
  },60_000);

  it('held for a question, a set shows it; other sets hold green for road users on their way, never a red one held',()=>{
    const signals=new TrafficSignals(goodmayes),groups=[...new Set(signals.stops.map(s=>s.group))],of=(g:string)=>signals.stops.filter(s=>s.group===g);
    const [mine,theirs]=groups.filter(g=>new Set(of(g).map(s=>Math.round(s.heading*2)%3)).size>0) as [string,string];
    const own=of(mine)[0]!,other=of(theirs)[0]!;
    // (The held set first, whatever is asked for others: here a stop of the held set, on another arm, as well.)
    signals.hold(own.lane,'red',[other.lane,of(mine).at(-1)!.lane]);
    // (Amber and all red before it, as at any lights: a few seconds.)
    for(let t=0;t<8;t+=.5)signals.fixedUpdate(.5);
    for(let t=0;t<120;t+=.5){
      signals.fixedUpdate(.5);
      expect(of(mine).map(s=>s.state).every(s=>s==='red')).toBe(true);
      expect(other.state).toBe('green');
    }
    signals.hold(null);
    const seen=new Set<string>();for(let t=0;t<120;t+=.5){signals.fixedUpdate(.5);seen.add(other.state)}
    expect(seen.has('red')).toBe(true);
  });

  it('held or let go at any moment, every light goes on through amber (3 s) and red and amber (2 s), and ways that cross are never open together',()=>{
    const signals=new TrafficSignals(goodmayes),order=['red','red-amber','green','amber'],last=new Map<string,{state:Aspect;since:number}>();
    const lane=signals.stops.map(s=>s.lane),DT=1/60;let changes=0,seed=7;
    const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    for(let t=0,next=0;t<900;t+=DT){
      // (Taken in hand, changed over and let go again at odd moments, as a drive does.)
      if(t>=next){next=t+1+random()*14;const at=lane[Math.floor(random()*lane.length)]!,k=random();signals.hold(k<.25?null:at,k<.6?'green':'red')}
      signals.fixedUpdate(DT);
      for(const s of signals.stops){
        const was=last.get(s.id);
        if(!was){last.set(s.id,{state:s.state,since:-1});continue}
        if(was.state===s.state)continue;
        expect(order.indexOf(s.state),`${s.id} at ${t.toFixed(1)} s: ${was.state} to ${s.state}`).toBe((order.indexOf(was.state)+1)%4);
        if(was.since>=0&&(was.state==='amber'||was.state==='red-amber'))expect(t-was.since,`${s.id}: ${was.state}`).toBeCloseTo(was.state==='amber'?3:2,1);
        last.set(s.id,{state:s.state,since:t});changes++;
      }
      for(const a of signals.stops)for(const b of signals.stops)if(a.group===b.group&&a.state==='green'&&b.state!=='red')expect(Math.abs(Math.sin(a.heading-b.heading)),`${a.id} and ${b.id} at ${t.toFixed(1)} s`).toBeLessThan(.6);
    }
    expect(changes).toBeGreaterThan(200);
  });

  it('held red from green, it is amber that very step and red 3 s later; asked for at once, it is red at once',()=>{
    const signals=new TrafficSignals(goodmayes),own=signals.stops[0]!;
    signals.hold(own.lane,'green',[],true);expect(own.state).toBe('green');
    signals.hold(own.lane,'red');expect(own.state).toBe('amber');
    for(let i=0;i<179;i++)signals.fixedUpdate(1/60);
    expect(own.state).toBe('amber');
    signals.fixedUpdate(1/60);signals.fixedUpdate(1/60);expect(own.state).toBe('red');
    signals.hold(own.lane,'green',[],true);signals.hold(own.lane,'red',[],true);expect(own.state).toBe('red');
  });

  it('held green for the car waiting to turn right, a set is green for the car it waits for too, though their roads are not in line (Grantham 2)',async()=>{
    const signals=new TrafficSignals((await loadScene(GRANTHAM_ROUTE_2)).place),at=(x:number,z:number)=>signals.stops.reduce((a,b)=>Math.hypot(a.lane.x-x,a.lane.z-z)<Math.hypot(b.lane.x-x,b.lane.z-z)?a:b);
    const own=at(-514.6,-32.5),on=(name:string)=>signals.stops.find(s=>s.group===own.group&&s.road.name===name)!,facing=on('Springfield Road'),side=on('South Parade');
    const wait=()=>{for(let t=0;t<8;t+=.1)signals.fixedUpdate(.1)};
    signals.hold(own.lane,'green',[facing.lane,side.lane]);wait();
    expect([own.state,facing.state,side.state,on('London Road').state]).toEqual(['green','green','red','red']);
    signals.hold(own.lane,'green',[]);wait();
    expect([own.state,facing.state]).toEqual(['green','red']);
    signals.hold(own.lane,'red',[facing.lane]);wait();
    expect([own.state,facing.state]).toEqual(['red','red']);
  });

  it('a road user already over its stop line as the light turns red goes on; one short of it stops there',()=>{
    const go=(line:number)=>{
      const car=new PassingVehicle({id:'c',kind:'passing-vehicle',body:'car',path:[{x:0,z:0},{x:0,z:-100}],speed:8,delaySeconds:0,repeat:false,colour:'#888888',yieldsToLearner:false});
      const light={lane:{x:0,z:-line},heading:0,state:'green'};
      car.signals=()=>[light];
      while(car.travelled<30)car.fixedUpdate(.05);
      light.state='red';
      for(let t=0;t<12;t+=.05)car.fixedUpdate(.05);
      return car.travelled;
    };
    // (Its middle at 30 m: the line under it, and one 25 m ahead.)
    expect(go(29.5)).toBeGreaterThan(95);
    expect(go(55)).toBeGreaterThan(48);expect(go(55)).toBeLessThan(54);
  });

  it('the mock test marks crossing the stop line at red as serious, and not at green',()=>{
    for(const light of ['red','green'] as const){
      let time=0;
      const events=new EventLog(()=>time);
      const signals=new TrafficSignals(goodmayes);
      const st=signals.stops.find(s=>s.line)!;
      st.state=light;
      const hx=Math.sin(st.heading),hz=-Math.cos(st.heading);
      const car={x:st.lane.x-hx*20,z:st.lane.z-hz*20};
      const assessor=new MockTestAssessor({location:goodmayes,events,now:()=>time,
        learner:()=>({pose:{position:{x:car.x,y:0,z:car.z},heading:st.heading},speed:6,indicator:'off',surface:'carriageway'}),
        traffic:()=>[],parked:[],signals:()=>[st]});
      for(let i=0;i<150;i++){time+=1/30;car.x+=hx*.2;car.z+=hz*.2;assessor.fixedUpdate(1/30)}
      const f=assessor.current.filter(x=>x.ruleId==='traffic-lights');
      expect(f.map(x=>x.severity),light).toEqual(light==='red'?['serious']:[]);
    }
  });
});

describe('two lines on one way in, close together',()=>{
  // Northwards, the first line 18 m before the second, where a road crosses: `bend` (metres) is how far the road goes off to the side between them.
  const lights=(bend:number)=>{
    const like=goodmayes.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!,road=(id:string,centreline:Array<{x:number;z:number}>)=>({...structuredClone(like),id,name:id,oneway:false,ends:undefined,lanes:{...like.lanes,count:2,width:3},centreline});
    const place={...structuredClone(goodmayes),buildings:[],junctions:[],crossings:[],furniture:[],parkedCars:[],areas:[],
      roads:[road('main',[{x:0,z:100},{x:0,z:9},{x:bend,z:-9},{x:bend*6,z:-100}]),road('side',[{x:-100,z:-30},{x:100,z:-30}])],
      signals:[{id:'set',kind:'junction',position:{x:0,z:-20},crossings:[],source:'test',stops:[{roadId:'main',along:88,dir:1,line:true},{roadId:'main',along:106,dir:1,line:true},{roadId:'side',along:80,dir:1,line:true}]}]} as unknown as typeof goodmayes;
    const signals=new TrafficSignals(place),[first,next,side]=signals.stops as [typeof signals.stops[number],typeof signals.stops[number],typeof signals.stops[number]];
    return {signals,first,next,side};
  };
  it.each([0,14])('the second is never red with the first green, and changes once the first is red (the road %i m to the side between them)',bend=>{
    const {signals,first,next,side}=lights(bend);let greens=0,after=0;
    for(let t=0;t<200;t+=.1){
      const was=next.state;signals.fixedUpdate(.1);
      if(first.state==='green'){greens++;expect(next.state,`${t.toFixed(1)} s`).toBe('green')}
      if(was==='green'&&next.state==='amber'){after++;expect(first.state,`${t.toFixed(1)} s`).toBe('red')}
      if(side.state==='green')expect([first.state,next.state]).toEqual(['red','red']);
    }
    expect(greens).toBeGreaterThan(100);expect(after).toBeGreaterThan(1);
  });
  // Ashford, Canterbury Road: one-way beyond a corner of 41°. The second stayed red, 48 s, for the learner let over the first.
  it.each([[false,true],[true,false]])('round a corner between two roads too, where no other leads there (another: %s)',(another,together)=>{
    const like=goodmayes.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!,road=(id:string,centreline:Array<{x:number;z:number}>,oneway=false)=>({...structuredClone(like),id,name:id,oneway,ends:undefined,lanes:{...like.lanes,count:2,width:3},centreline});
    const place={...structuredClone(goodmayes),buildings:[],junctions:[],crossings:[],furniture:[],parkedCars:[],areas:[],
      roads:[road('main',[{x:0,z:100},{x:0,z:0}]),road('on',[{x:0,z:0},{x:66,z:-75}],true),...another?[road('other',[{x:-100,z:0},{x:0,z:0}],true)]:[]],
      signals:[{id:'set',kind:'junction',position:{x:0,z:-5},crossings:[],source:'test',stops:[{roadId:'main',along:92,dir:1,line:true},{roadId:'on',along:11,dir:1,line:true}]}]} as unknown as typeof goodmayes;
    const signals=new TrafficSignals(place),[first,next]=signals.stops as [typeof signals.stops[number],typeof signals.stops[number]];let apart=0,greens=0;
    for(let t=0;t<200;t+=.1){signals.fixedUpdate(.1);if(first.state==='green'){greens++;if(next.state!=='green')apart++}}
    expect(greens).toBeGreaterThan(100);expect(apart===0).toBe(together);
  });
  it('held green for the learner at the first, the second is green as long',()=>{
    const {signals,first,next}=lights(14);signals.hold(first.lane,'green');
    for(let t=0;t<60;t+=.1){signals.fixedUpdate(.1);if(t>20)expect([first.state,next.state]).toEqual(['green','green'])}
    // (Changed to red for a question: one that goes over the first at amber is over the second too.)
    signals.hold(first.lane,'red');let red=0;
    for(let t=0;t<12;t+=.1){signals.fixedUpdate(.1);if(first.state==='amber')expect(next.state).toBe('green');if(first.state==='red'&&!red)red=t}
    expect(red).toBeGreaterThan(2);expect(next.state).toBe('red');
  });
});

describe('crossings of two streets near one another, in one set',()=>{
  const place=async(centre:string)=>(await openFreeDrive(centre,centreMap(centre))).place;
  it('are red together, and no longer than any other crossing (Bishop\'s Stortford, Station Road and Anchor Street)',async()=>{
    const signals=new TrafficSignals(await place('Bishops Stortford')),two=signals.stops.filter(s=>s.group==='lights-1719290709'),red=[0,0];
    expect(two.map(s=>s.road.name)).toEqual(['Station Road','Anchor Street']);
    for(let t=0;t<240;t+=.1){signals.fixedUpdate(.1);two.forEach((s,i)=>{if(s.state==='red')red[i]!+=.1});expect(two[0]!.state).toBe(two[1]!.state)}
    // (11 s in 38, not 45 in 67.)
    for(const r of red)expect(r/240).toBeLessThan(.35);
  },60_000);
  it('but a junction the map calls a crossing still lets one way go at a time (Southampton, Romsey Road)',async()=>{
    const signals=new TrafficSignals(await place('Southampton (Maybush)')),set=signals.stops.filter(s=>s.group==='signals-0');
    const romsey=set.find(s=>s.road.name==='Romsey Road')!,rownhams=set.find(s=>s.road.name==='Rownhams Road')!;
    for(let t=0;t<120;t+=.1){signals.fixedUpdate(.1);expect(romsey.state!=='red'&&rownhams.state!=='red').toBe(false)}
  },60_000);
});
