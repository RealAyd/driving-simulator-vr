import {describe,expect,it} from 'vitest';
import {degToRad,parseLocation,parseScenario,type FollowingVehicleActorDef,type PassingVehicleActorDef,type PedestrianActorDef} from '../../src/contracts';
import {Bus,BUS_SIZE} from '../../src/actors/bus';
import {FollowingVehicle} from '../../src/actors/followingVehicle';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {Pedestrian} from '../../src/actors/pedestrian';
import {EventLog} from '../../src/app/eventLog';
import {Assessor} from '../../src/assessment/assessor';
import {RouteSummary} from '../../src/assessment/routeSummary';
import {ScenarioRunner} from '../../src/scenarios/scenarioRunner';
import {ZoneTracker} from '../../src/scenarios/zones';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {pointToBox} from '../../src/world/collisions';
import {StaticObstacles} from '../../src/world/obstacles';
import {surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {layoutSignage} from '../../src/world/signage';
import {layoutStreetscape} from '../../src/world/streetscape';
import {layoutTownscape} from '../../src/world/townscape';
import streetJson from '../../content/locations/representative-residential-straight.json';
import kingsRoadJson from '../../content/locations/brentwood-kings-road-zebra.json';
import brentwoodJson from '../../content/locations/brentwood-paired-mini-roundabouts.json';
import zebraJson from '../../content/scenarios/crossing-restricted-view.json';
import kingsRoadZebraJson from '../../content/scenarios/brentwood-kings-road-zebra.json';
import guidedJson from '../../content/scenarios/brentwood-guided-traversal.json';

/** The short exercises of the Learn tab, driven to their end as the app runs them (main.ts buildExercise), by a careful driver and by
 * one who makes the mistake they are about. (Moving off has its own: movingOff.test.ts.) */
function drive(locationRaw:unknown,scenarioRaw:unknown,o:{careful:boolean;top?:number}){
  const place=parseLocation(locationRaw),scenario=parseScenario(scenarioRaw);prepareRoundabouts(place);
  const layout=layoutStreetscape(place)??layoutTownscape(place),signs=layoutSignage(place,layout),obstacles=new StaticObstacles([...place.blocks,...(layout?.colliders??[]),...signs.colliders]);
  let time=0,yaw=0,indicator:'off'|'left'|'right'='off';const events=new EventLog(()=>time),path=scenario.assistPath!,assist=new SteeringAssist(path,LEARNER_CAR);
  const at=scenario.start?.position??place.spawn.position;
  let car:VehicleState={position:{x:at.x,y:0,z:at.z},heading:degToRad(scenario.start?.headingDeg??place.spawn.headingDeg),speed:0,steerAngle:0};
  const pose=()=>({position:{x:car.position.x,y:0,z:car.position.z},heading:car.heading}),half={halfWidth:.9,halfLength:2.1};
  const pedDef=scenario.actors.find((a):a is PedestrianActorDef=>a.kind==='pedestrian'),followerDef=scenario.actors.find((a):a is FollowingVehicleActorDef=>a.kind==='following-vehicle');
  const pedestrian=pedDef?new Pedestrian(pedDef,events,(p,r)=>pointToBox(p.x,p.z,pose(),half.halfWidth,half.halfLength)<r):null;
  const follower=followerDef?new FollowingVehicle(followerDef,pose,()=>Math.max(0,car.speed)):null,me=()=>({pose:pose(),...half,speed:car.speed});
  const passers=scenario.actors.filter((a):a is PassingVehicleActorDef=>a.kind==='passing-vehicle').map(d=>new PassingVehicle(d,me,events)),buses=scenario.buses.map(d=>new Bus(d,place,me));
  const zones=new ZoneTracker(place,scenario.zones,()=>({x:car.position.x,z:car.position.z,speed:car.speed}),events);
  let hit:string|null=null,surface='carriageway' as 'carriageway'|'pavement'|'none';const off:string[]=[];
  const runner=new ScenarioRunner(scenario,zones,new Map(pedestrian?[[pedestrian.id,pedestrian]]:[]),()=>({surface,heading:car.heading,roadHeading:assist.headingAt(car.position.x,car.position.z),collidedWith:hit}),events);
  const crossing=pedestrian?place.crossings.find(c=>c.id===pedestrian.def.crossingId)??null:null;
  const assessor=pedestrian&&crossing?new Assessor({events:()=>events.events,learner:me,followerGap:()=>follower?.gap??null,zones,crossing,pedestrian,now:()=>time,restriction:scenario.restrictedViewBy!},events):null;
  const route=scenario.zones.some(z=>z.id==='rb1-entry')?new RouteSummary([{name:'Mini-roundabout 1',approachZone:'rb1-approach',entryZone:'rb1-entry',signal:'left'},{name:'Mini-roundabout 2',approachZone:'rb2-approach',entryZone:'rb2-entry',signal:null}],zones,()=>yaw,()=>events.events):null;
  const modules=[...(pedestrian?[pedestrian]:[]),...(follower?[follower]:[]),...passers,...buses,zones,runner,...(assessor?[assessor]:[]),...(route?[route]:[])];
  for(const m of modules)m.reset?.();
  const road=crossing?crossing.roadId:null,line=crossing?crossing.along-crossing.width/2-crossing.giveWayOffset:0;let braking=false,mirror=-9,moving=false;
  const signal=(to:typeof indicator)=>{if(to!==indicator){indicator=to;events.emit('vehicle.indicator.changed',{state:to})}};
  for(;time<240&&!runner.ended;time+=1/60){
    const along=road?zones.along.get(road):undefined;let v=o.top??(o.careful?8.5:12.5);
    if(o.careful&&along!==undefined&&along<line+4){
      // Slower where the view is blocked, the mirror first; and stopped at the line for whoever is crossing or about to.
      if(along>line-75&&time-mirror>4){mirror=time;events.emit('observation.dwell',{target:'interior',source:'touch view button'})}
      if(along>line-60)v=Math.min(v,Math.max(7,Math.sqrt(49+3*Math.max(0,line-28-along))));
      const waiting=pedestrian!.state!=='waiting'&&pedestrian!.state!=='clear'&&along+2.1<line+.3;
      if(waiting)v=Math.min(v,Math.sqrt(2*2.4*Math.max(0,line-.5-2.1-along)));
    }
    if(route){
      const near=[...zones.stats.values()].some(s=>s.inside&&/^rb\d-(approach|entry)$/.test(s.zoneId)),first=zones.stats.get('rb1-approach');
      if(o.careful){if(near)v=5.5;yaw=near&&Math.floor(time*2)%2===0?.9:0;if(first?.inside)signal('left');else if(zones.stats.get('rb1-entry')?.exitEventId)signal('off')}
    }
    // Whoever is in front on the way.
    for(const p of [...passers.filter(p=>p.present).map(p=>({pose:p.pose,long:p.size.halfLength})),...buses.filter(b=>b.visible).map(b=>({pose:b.pose,long:BUS_SIZE.halfLength}))])
      for(let k=3,s=assist.progress(car.position.x,car.position.z);k<22;k+=1.5){const q=assist.pointAt(s+k),d=pointToBox(q.x,q.z,p.pose,.95,p.long);if(d<1){v=Math.min(v,Math.sqrt(4*Math.max(0,k-5)));break}}
    const bend=assist.brakeFor(car,car.speed),brake=Math.max(bend,car.speed>v+.3||v<.2?Math.min(1,(car.speed-v)*.6+(v<.2?.4:0)):0),b=brake>.05&&car.speed>.3;
    if(b&&!braking)events.emit('vehicle.braking',{speed:car.speed});braking=b;
    car=stepVehicle(car,{throttle:brake>0||car.speed>=v?0:.6,brake,steer:assist.steer(car,car.speed),reverse:false},LEARNER_CAR,1/60);
    if(car.speed>.15&&!moving){moving=true;events.emit('vehicle.moving',{speed:car.speed})}else if(car.speed<.05&&moving){moving=false;events.emit('vehicle.stopped',{x:car.position.x,z:car.position.z})}
    const kind=surfaceAt(place,car.position.x,car.position.z)?.kind??'none',now=(kind==='carriageway'||kind==='pavement'?kind:'none') as typeof surface;
    if(now!==surface){events.emit('vehicle.surface.changed',{from:surface,to:now});surface=now;if(now!=='carriageway')off.push(`${now} ${car.position.x.toFixed(0)},${car.position.z.toFixed(0)}`)}
    hit=obstacles.firstCollision(car,.9,2.1)??passers.find(p=>p.present&&pointToBox(car.position.x,car.position.z,p.pose,p.size.halfWidth+.9,p.size.halfLength+.9)<=0)?.id
      ??(pedestrian&&pointToBox(pedestrian.position.x,pedestrian.position.z,pose(),half.halfWidth,half.halfLength)<.25?pedestrian.id:null);
    if(hit)events.emit('vehicle.collision',{obstacleId:hit,speed:car.speed});
    for(const m of modules)m.fixedUpdate(1/60);
  }
  const result=assessor?.finish(scenario.id,runner.ended??'time-limit',time);
  return {ended:runner.ended,time,off,hit,findings:result?.findings??[],notes:result?.notes??route?.notes()??[],crossed:pedestrian?.state};
}

describe('the short exercises, driven to their end',()=>{
  for(const [name,place,scenario] of [['zebra crossing, someone hidden by a van',streetJson,zebraJson],['Kings Road zebra, someone hidden by a bus',kingsRoadJson,kingsRoadZebraJson]] as const){
    it(`${name}: a careful driver sees them over, and is told so`,()=>{
      const r=drive(place,scenario,{careful:true});
      expect(r).toMatchObject({ended:'completed',off:[],hit:null,findings:[]});
      expect(r.time).toBeLessThan(120);
      expect(r.notes.join(' ')).toMatch(/Gave way to the pedestrian/);
      expect(r.notes.join(' ')).toMatch(/Checked the interior mirror/);
    });
    it(`${name}: past the blocked view at 28 mph and not stopping, each is marked`,()=>{
      const r=drive(place,scenario,{careful:false});
      expect(r.findings.map(f=>f.ruleId)).toContain('approach.speed');
      expect(r.findings.some(f=>/^crossing\./.test(f.ruleId)&&f.severity!=='minor')).toBe(true);
      expect(r.notes.join(' ')).not.toMatch(/Gave way/);
    });
  }
  it('Brentwood\'s two mini-roundabouts: slow, looking right and signalling, everything is as it should be',()=>{
    const r=drive(brentwoodJson,guidedJson,{careful:true});
    expect(r).toMatchObject({ended:'completed',off:[],hit:null});
    expect(r.notes).toHaveLength(5);
    expect(r.notes.join(' ')).not.toMatch(/To improve|no look|no left signal/);
  });
  it('Brentwood\'s two mini-roundabouts: no look and no signal are said',()=>{
    const r=drive(brentwoodJson,guidedJson,{careful:false});
    expect(r.ended).toBe('completed');
    expect(r.notes.join(' ')).toMatch(/no look to the right/);
    expect(r.notes.join(' ')).toMatch(/no left signal/);
  });
});
