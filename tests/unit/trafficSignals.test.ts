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
    for(let t=0;t<120;t+=.5){
      signals.fixedUpdate(.5);
      expect(of(mine).map(s=>s.state).every(s=>s==='red')).toBe(true);
      expect(other.state).toBe('green');
    }
    signals.hold(null);
    const seen=new Set<string>();for(let t=0;t<120;t+=.5){signals.fixedUpdate(.5);seen.add(other.state)}
    expect(seen.has('red')).toBe(true);
  });

  it('held green for the car waiting to turn right, a set is green for the car it waits for too, though their roads are not in line (Grantham 2)',async()=>{
    const signals=new TrafficSignals((await loadScene(GRANTHAM_ROUTE_2)).place),at=(x:number,z:number)=>signals.stops.reduce((a,b)=>Math.hypot(a.lane.x-x,a.lane.z-z)<Math.hypot(b.lane.x-x,b.lane.z-z)?a:b);
    const own=at(-514.6,-32.5),on=(name:string)=>signals.stops.find(s=>s.group===own.group&&s.road.name===name)!,facing=on('Springfield Road'),side=on('South Parade');
    signals.hold(own.lane,'green',[facing.lane,side.lane]);
    expect([own.state,facing.state,side.state,on('London Road').state]).toEqual(['green','green','red','red']);
    signals.hold(own.lane,'green',[]);
    expect([own.state,facing.state]).toEqual(['green','red']);
    signals.hold(own.lane,'red',[facing.lane]);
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
