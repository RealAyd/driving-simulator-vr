import {describe,expect,it} from 'vitest';
import type {Pose,Vec2} from '../../src/contracts';
import {EventLog} from '../../src/app/eventLog';
import {Traffic} from '../../src/actors/traffic';
import {giveWayLines,standsAtLine} from '../../src/assessment/giveWayLines';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {Examiner,planMock} from '../../src/test/examiner';
import {Manoeuvre,kerbPosition} from '../../src/test/manoeuvres';
import {atRedLight} from '../../src/test/pullUp';
import {RoadNetwork,type Route,type RoadPos} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {crossedBefore,junctionMouths} from '../../src/world/junctionControls';
import {pointAtAlong,sampleRoad} from '../../src/world/roadGeometry';
import {ahead,project,ringLanes} from '../../src/world/roundaboutLanes';
import {RoadPaint} from '../../src/world/roadPaint';
import {forAnotherRoad} from '../../src/world/trafficSignals';
import {openFreeDrive,type FreeDrivePlace} from './freeDrivePlace';

/**
 * What a careful driver's whole mock test found, at the places it found it (every centre: tests/stress/mockTests.test.ts): the
 * way it is planned, where things are asked for, and what is marked.
 */
const places=new Map<string,Promise<FreeDrivePlace>>(),open=(c:string)=>{let p=places.get(c);if(!p)places.set(c,p=openFreeDrive(c));return p};
const rad=(d:number)=>d*Math.PI/180;
const startOf=(fd:FreeDrivePlace)=>fd.net.locate(fd.start.position.x,fd.start.position.z,fd.start.heading)!;

describe('the way of a mock test',()=>{
  it('goes on where roads lead on: at Featherstone, Upton and Canterbury a whole test, not the 200 to 600 m to the first dead end',async()=>{
    for(const c of ['Featherstone','Upton','Canterbury']){
      const fd=await open(c);
      for(const seed of [1,4])expect(planMock(fd.net,startOf(fd),3000,seed).length,`${c} ${seed}`).toBeGreaterThan(2300);
    }
  },60_000);
  it('goes by a short slip road where the streets alone are too short, told which side it bears to, and never back by one (Wakefield, Albert Drive; Stoke, Newcastle Road; Chadderton, Broadway)',async()=>{
    const link=(id:string)=>/-link-/.test(id),taken:string[]=[];
    for(const c of ['Wakefield','Stoke-on-Trent (Newcastle-Under-Lyme)','Chadderton']){
      const fd=await open(c);
      for(let seed=1;seed<=6;seed++){
        const r=planMock(fd.net,startOf(fd),3000,seed),way=r.legs,to=(l:Route['legs'][number],at:number)=>{const d=pointAtAlong(l.road,at).direction;return Math.atan2(d.x*l.dir,-d.z*l.dir)};
        for(const [i,l] of way.entries()){
          if(!link(l.road.id)||fd.net.length(l.road)>=40||i===0||!way[i+1])continue;
          taken.push(`${c} ${l.road.id}`);
          const was=way[i-1]!,then=way[i+1]!,by=to(then,then.from+then.dir*Math.min(10,Math.abs(then.to-then.from)))-to(was,was.to);
          expect(Math.abs(Math.atan2(Math.sin(by),Math.cos(by))),`${c} ${seed}: ${l.road.id}`).toBeLessThan(2);
        }
        if(c==='Wakefield'){
          // (No left turn at the end of Albert Drive: the slip road before it is the way.)
          expect(r.length).toBeGreaterThan(planMock(Object.assign(new RoadNetwork(fd.place),{withLinks:()=>null}),startOf(fd),3000,seed).length);
          const at=r.steps.findIndex(s=>s.to.road.id==='trunk-link-1312314668');
          expect(r.steps.slice(at,at+2).map(s=>s.say)).toEqual(['Bear left.','At the traffic lights, turn left.']);
        }
      }
    }
    expect(taken.filter(t=>t.startsWith('Wakefield')).length).toBeGreaterThan(5);
  },60_000);
  it('does not end with a turn into a road of a few metres (Bishops Stortford, Marlborough Close; Mallusk; Aylesbury)',async()=>{
    for(const c of ['Bishops Stortford','Mallusk','Aylesbury']){
      const fd=await open(c);
      for(const seed of [1,4]){
        const r=planMock(fd.net,startOf(fd),3000,seed),after=r.legs.reduce((n,l)=>n+Math.abs(l.to-l.from),0)-r.steps.at(-1)!.distance;
        expect(after,`${c} ${seed}`).toBeGreaterThanOrEqual(20);
      }
    }
  },60_000);
  it('does not go off a roundabout right beside the way on to it (Norwich, Green Lane North; Derby, Alvaston)',async()=>{
    // (No room to go on to the ring and off it again: the car went round and round, never past it.)
    for(const c of ['Norwich (Peachman Way)','Derby (Alvaston)']){
      const fd=await open(c);
      for(let seed=1;seed<=4;seed++)for(const s of planMock(fd.net,startOf(fd),3000,seed).steps){
        const j=fd.net.location.junctions.find(j=>Math.hypot(j.position.x-s.at.x,j.position.z-s.at.z)<.5),ring=j&&ringLanes(j);
        if(!ring||s.kind!=='roundabout')continue;
        const end=(p:Pick<RoadPos,'road'|'dir'>,first:boolean)=>p.dir>0===first?p.road.centreline[0]!:p.road.centreline.at(-1)!;
        expect(ahead(ring,project(ring,end(s.from,false)).along,project(ring,end(s.to,true)).along),`${c} ${seed}: ${s.say}`).toBeGreaterThan(8);
      }
    }
  },60_000);
  it('ends where there is road enough to be asked to pull up, and to do it',async()=>{
    for(const c of ['Upton','Canterbury']){
      const fd=await open(c),r=planMock(fd.net,startOf(fd),3000,1);
      expect(r.legs.reduce((n,l)=>n+Math.abs(l.to-l.from),0)-r.steps.at(-1)!.distance,c).toBeGreaterThan(170);
    }
  },60_000);
  it('has no hairpin made of two turnings one straight after the other (Bletchley, Rickley Lane; Bury St Edmunds, Ipswich Court)',async()=>{
    for(const c of ['Bletchley','Bury St Edmunds']){
      const fd=await open(c);
      for(const seed of [1,4,7,12])expect(hairpins(planMock(fd.net,startOf(fd),3000,seed)),`${c} ${seed}`).toEqual([]);
    }
  },60_000);
});
/** Legs under 9 m between two turns the same way that together are over 150 degrees. */
function hairpins(r:Route):string[]{
  const out:string[]=[],dir=(l:Route['legs'][number],at:number)=>{const d=pointAtAlong(l.road,at).direction;return Math.atan2(d.x*l.dir,-d.z*l.dir)},by=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  for(let i=1;i+1<r.legs.length;i++){
    const [a,b,c]=[r.legs[i-1]!,r.legs[i]!,r.legs[i+1]!];
    if(Math.abs(b.to-b.from)>=9||r.steps.some(s=>s.kind==='roundabout'&&Math.hypot(s.at.x-pointAtAlong(b.road,b.from).x,s.at.z-pointAtAlong(b.road,b.from).z)<40))continue;
    const t=by(dir(a,a.to),dir(b,b.from+b.dir*.1)),u=by(dir(b,b.to-b.dir*.1),dir(c,c.from+c.dir*.1));
    if(Math.sign(t)===Math.sign(u)&&Math.abs(t+u)>2.7)out.push(`${b.road.id} ${(t+u).toFixed(2)}`);
  }
  return out;
}

describe('what the examiner says and asks for',()=>{
  it('at a roundabout, the exit the road out really is: the first, where it is beside the way in on its left (Bristol Kingswood)',async()=>{
    const fd=await open('Bristol (Kingswood)'),s=planMock(fd.net,startOf(fd),3000,1).steps.find(s=>s.kind==='roundabout')!;
    expect([s.exit,s.turn]).toEqual([1,'left']);
  },60_000);
  it('pulling up on the right: not where another road goes straight over (Blyth), nor round a bend (Bedford), nor all at once at speed',async()=>{
    const blyth=await open('Blyth'),bedford=await open('Bedford');
    expect(Manoeuvre.canAsk('pull-up-right',blyth.place,[],{x:-96.8,z:240.2,heading:rad(332),speed:5})).toBe(false);
    expect(Manoeuvre.canAsk('pull-up-right',bedford.place,[],{x:43.4,z:-141.5,heading:rad(348),speed:5.9})).toBe(false);
    // On a street with room for it, the way over to the right begins 2.5 s on at the least.
    const fd=await open('Alnwick'),said:Vec2[][]=[],l={x:-97.2,z:112.7,heading:rad(102),speed:12,indicator:'off' as const};
    const m=new Manoeuvre('pull-up-right',{location:fd.place,parked:[],now:()=>0,looks:()=>[],traffic:()=>[],learner:()=>l,say:()=>{},setPath:f=>{if(f)said.push(f)}});
    m.update(.03);
    const k=(p:Vec2)=>kerbPosition(fd.place,p.x,p.z,l.heading)!,own=k(said[0]![0]!).right;
    for(const p of said[0]!)if(Math.hypot(p.x-l.x,p.z-l.z)<28)expect(k(p).right).toBeGreaterThan(own-.3);
  },60_000);
  it('waiting at a red light or at a give way line is not pulling up',async()=>{
    const fd=await open('Bridgend'),stop=fd.signals()!.stops[0]!,h=stop.heading,at=(back:number)=>({x:stop.lane.x-Math.sin(h)*back,z:stop.lane.z+Math.cos(h)*back});
    for(const [state,is] of [['red',true],['amber',true],['green',false]] as const)expect(atRedLight([{...stop,state}],at(4).x,at(4).z,h)).toBe(is);
    expect(atRedLight([{...stop,state:'red'}],at(-6).x,at(-6).z,h)).toBe(false);
    const line=giveWayLines(fd.place).find(l=>l.kind==='side-road')!,car=(back:number)=>({x:line.at.x-line.dir.x*(back+2.1),z:line.at.z-line.dir.z*(back+2.1),heading:Math.atan2(line.dir.x,-line.dir.z)});
    expect([standsAtLine(fd.place,car(1)),standsAtLine(fd.place,car(9))]).toEqual([true,false]);
  },60_000);
  it('a fork taken as asked is not a wrong turn while the two roads still run side by side (Ayr, Heathfield Road); and told a new way, a test goes on for what is left of it',async()=>{
    const fd=await open('Ayr'),events=new EventLog(()=>0),car={x:0,z:0,heading:0,speed:8},targets:number[]=[];
    const to=fd.place.roads.find(r=>r.id==='tertiary-358885533')!,from=fd.net.location.roads.find(r=>r.id==='heathfield-road-30152018')!,long=fd.net.length(to);
    const n=pointAtAlong(to,long),split=sampleRoad(from,n.x,n.z).along,put=(road:typeof to,along:number,left:number)=>{const p=pointAtAlong(road,along),d={x:-p.direction.x,z:-p.direction.z};Object.assign(car,{x:p.x+d.z*left,z:p.z-d.x*left,heading:Math.atan2(d.x,-d.z)})};
    // (The way done is 1,500 m on in the first plan and 500 m on in the next.)
    const examiner=new Examiner(fd.net,()=>car,{target:3000,seed:1,say:()=>{},events,onComplete:()=>{},planner:(_,target)=>{
      targets.push(target);const distance=targets.length===1?1500:500;
      return {length:distance,legs:[{road:from,dir:-1,from:split+distance,to:split},{road:to,dir:-1,from:long,to:0}],
        steps:[{say:'Bear right.',turn:'ahead',at:{x:n.x,z:n.z},to:{road:to,dir:-1},from:{road:from,dir:-1},distance,kind:'side',crossroads:false}]};
    }});
    put(from,split+60,1.8);examiner.reset();
    const fork=()=>{for(let s=60;s>0;s-=.25){put(from,split+s,1.8);examiner.fixedUpdate(1/32)}for(let s=0;s<long-2;s+=.25){put(to,long-s,1.8);examiner.fixedUpdate(1/32)}};
    const newWay=()=>{const e=examiner as unknown as {phase:string;redirect(s:unknown):void};e.phase='driving';e.redirect({to:{road:to}})};
    fork();
    expect(events.events.filter(e=>e.type==='examiner.redirected')).toEqual([]);
    put(from,split+60,1.8);newWay();fork();newWay();
    expect(targets).toEqual([3000,1500,1000]);
  },60_000);
});

describe('steering help and marking',()=>{
  it('told a new way at the right-hand kerb, it joins the way the car faces, not where it comes back the other way (Alnwick, Prudhoe Street)',async()=>{
    const fd=await open('Alnwick'),k=fd.net.locate(-73.7,116.3,rad(92))!,far=k.along+k.dir*90;
    const path=[...routeLanePath([{road:k.road,dir:k.dir,from:k.along,to:far}],[]),...routeLanePath([{road:k.road,dir:k.dir===1?-1:1,from:far,to:k.along-k.dir*40}],[])];
    const pose:Pose={position:{x:-73.7,y:0,z:116.3},heading:rad(92)},assist=new SteeringAssist(path,LEARNER_CAR);
    assist.setPath(path,pose);
    expect(assist.progress(pose.position.x,pose.position.z)).toBeLessThan(20);
    // Nor a lap later, where the beginning goes out past a car parked in front and the next time round does not.
    const f={x:Math.sin(pose.heading),z:-Math.cos(pose.heading)},at=(on:number,right:number):Vec2=>({x:-73.7+f.x*on-f.z*right,z:116.3+f.z*on+f.x*right});
    const lap=[at(0,3),at(30,3),at(60,3),at(60,-60),at(-60,-60),at(-60,0),at(0,0),at(60,0)];
    assist.setPath(lap,pose);
    expect(assist.progress(pose.position.x,pose.position.z)).toBeLessThan(20);
  },60_000);
  it('looks before a long wait still count for the turn it was asked for with; and the signal for pulling up is not one left on',async()=>{
    const fd=await open('Alnwick');
    let time=0;const events=new EventLog(()=>time),car={x:0,z:0,heading:0,speed:0,indicator:'off' as 'off'|'left'|'right'};
    const marks=new MockTestAssessor({location:fd.place,events,now:()=>time,traffic:()=>[],parked:[],learner:()=>({pose:{position:{x:car.x,y:0,z:car.z},heading:car.heading},speed:car.speed,indicator:car.indicator,surface:'carriageway'})});
    marks.reset();
    const step=planMock(fd.net,startOf(fd),3000,1).steps.find(s=>s.turn!=='ahead'&&s.kind!=='roundabout')!,side=step.turn as 'left'|'right';
    const d=pointAtAlong(step.from.road,sampleRoad(step.from.road,step.at.x,step.at.z).along).direction,f={x:d.x*step.from.dir,z:d.z*step.from.dir};
    const put=(back:number,speed:number)=>{Object.assign(car,{x:step.at.x-f.x*back,z:step.at.z-f.z*back,heading:Math.atan2(f.x,-f.z),speed})},run=(s:number)=>{for(let t=0;t<s;t+=.1){time+=.1;marks.fixedUpdate(.1)}};
    put(60,8);marks.direction(step);run(1);
    events.emit('observation.dwell',{target:'interior'});run(.4);events.emit('observation.dwell',{target:`${side}-door`});run(.6);car.indicator=side;run(1);
    // Held at the line behind others for a minute.
    put(8,0);run(60);put(4,3);run(.5);
    const n=pointAtAlong(step.to.road,sampleRoad(step.to.road,step.at.x,step.at.z).along),h=Math.atan2(n.direction.x*step.to.dir,-n.direction.z*step.to.dir);
    Object.assign(car,{x:n.x,z:n.z,heading:h});run(1);
    marks.done(step,true);
    expect(marks.current.filter(q=>/^mirrors|^signals/.test(q.ruleId)).map(q=>q.explanation)).toEqual([]);
  },60_000);
  it('two turns a few metres apart: the second has no time for mirrors and a signal of its own; a few seconds on, it has',async()=>{
    const fd=await open('Alnwick'),marked=(gap:number)=>{
      let time=0;const events=new EventLog(()=>time),car={x:0,z:0,heading:0,speed:4};
      const marks=new MockTestAssessor({location:fd.place,events,now:()=>time,traffic:()=>[],parked:[],learner:()=>({pose:{position:{x:car.x,y:0,z:car.z},heading:car.heading},speed:car.speed,indicator:'off',surface:'carriageway'})});
      marks.reset();
      const step=planMock(fd.net,startOf(fd),3000,1).steps.find(s=>s.turn!=='ahead'&&s.kind!=='roundabout')!,p=(r:typeof step.to,back:number)=>{const at=sampleRoad(r.road,step.at.x,step.at.z).along,q=pointAtAlong(r.road,at-r.dir*back);Object.assign(car,{x:q.x,z:q.z,heading:Math.atan2(q.direction.x*r.dir,-q.direction.z*r.dir)})};
      p(step.from,gap>2?25:3);marks.direction(step);
      for(let t=0;t<gap;t+=.1){time+=.1;marks.fixedUpdate(.1)}
      p(step.to,-6);time+=.1;marks.fixedUpdate(.1);marks.done(step,true);
      return marks.current.filter(q=>/^mirrors|^signals/.test(q.ruleId)).length;
    };
    expect(marked(.8)).toBe(0);expect(marked(8)).toBe(2);
  },60_000);
  it('only its own road\'s light counts for a car, not the one beside it for a lane that turns off (Bridgend, Langenau Strasse)',async()=>{
    const stops=(await open('Bridgend')).signals()!.stops,own=stops.find(s=>s.id==='signals-5-3')!,beside=stops.find(s=>s.id==='signals-5-4')!;
    expect([forAnotherRoad(own,stops,own.road,own.dir),forAnotherRoad(beside,stops,own.road,own.dir),forAnotherRoad(beside,stops,beside.road,beside.dir)]).toEqual([false,true,false]);
  },60_000);
});

describe('everyday traffic in the way of a mock test',()=>{
  const traffic=(fd:FreeDrivePlace,learner:{pose:Pose;speed:number},seed=1)=>new Traffic(fd.place,{count:10,buses:0,cycles:0,busStops:fd.busStops,parked:fd.kerb,learner:()=>learner,signals:()=>[],oncoming:false,careful:false,seed});
  it('has a way on at the end of a road the map ends a few metres past the last way out (Bishop\'s Stortford, Southmill Road)',async()=>{
    const fd=await open('Bishops Stortford'),t=traffic(fd,{pose:fd.start,speed:0}) as unknown as {waysOn(leg:unknown,kind:string):unknown[];probe(road:unknown,dir:number):unknown};
    expect(t.waysOn(t.probe(fd.place.roads.find(r=>r.id==='southmill-road-22950036'),1),'car').length).toBeGreaterThan(0);
  },60_000);
});

describe('give way lines',()=>{
  it('are on the smaller road where the map splits the main road at a crossroads (West Wickham, Rose Walk over Glebe Way)',async()=>{
    const m=junctionMouths((await open('West Wickham (London)')).place),near=m.filter(m=>{const p=pointAtAlong(m.road,m.lineAlong);return Math.hypot(p.x-38,p.z+1)<7});
    expect(near.map(m=>m.id).sort()).toEqual(['mouth-rose-walk-544183179-end','mouth-rose-walk-544183179-past-1-start']);
  },60_000);
  it('are painted once where two pieces of road come to one place, and marked once (Buxton, Burlington Road)',async()=>{
    const l=(await open('Buxton')).place,ids=['mouth-burlington-road-5536426-start','mouth-burlington-road-328468831-start'];
    expect(new RoadPaint(l).markings.filter(m=>ids.some(id=>m.id===`${id}-line`))).toHaveLength(1);
    expect(giveWayLines(l).filter(x=>ids.includes(x.id))).toHaveLength(1);
  },60_000);
  it('are never out in the middle, after another road it goes over (every line of six centres)',async()=>{
    for(const c of ['West Wickham (London)','Morden (London)','Preston','Worthing','Bridgend','Blyth']){
      const l=(await open(c)).place;
      for(const m of junctionMouths(l))if(m.edge?.length!==0)expect(crossedBefore(l,m.road,m.atEnd,m.lineAlong,[m.main,m.main2]),`${c} ${m.id}`).toBeNull();
    }
  },120_000);
});

