import {describe,expect,it} from 'vitest';
import {bannedTurns,bansAt,middleOf} from '../../tools/centres/bannedTurns.mjs';
import data from '../../tools/centres/banned_turns.json';
import {centreMap} from '../../src/generator/centreMaps';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {planMock} from '../../src/test/examiner';
import {parseLocation} from '../../src/contracts';
import {RoadNetwork,wayKey,type RouteLeg} from '../../src/test/route';
import {sampleRoad} from '../../src/world/roadGeometry';
import goodmayes from '../../content/locations/goodmayes.json';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {openFreeDrive} from './freeDrivePlace';
// @ts-ignore (node, for the tests only)
import {existsSync,readFileSync,readdirSync} from 'node:fs';
// @ts-ignore (node, for the tests only)
import {gunzipSync} from 'node:zlib';

/** A centre as its free drive and mock tests have it, with the bans as the map has them (its file's own description says where it lies). */
async function placeOf(centre:string,file:string){
  const drive=await openFreeDrive(centre,centreMap(centre)),{description}=JSON.parse(gunzipSync(readFileSync(`public/${file}.json.gz`)).toString()).location;
  return {...drive,bans:bansAt({...drive.place,description},data)};
}
const start=({net,start:s}:Awaited<ReturnType<typeof placeOf>>)=>net.locate(s.position.x,s.position.z,s.heading)!;

describe('turns the map says are banned',()=>{
  it('no mock test sends the learner round one: Barnstaple, where each did',async()=>{
    const place=await placeOf('Barnstaple','centres/barnstaple'),free=new RoadNetwork({...place.place,bannedTurns:undefined});
    for(let seed=1;seed<=6;seed++){
      const plan=planMock(place.net,start(place),3000,seed*104729);
      expect(plan.length).toBeGreaterThan(2500);
      expect(bannedTurns(middleOf(plan.legs),place.bans)).toEqual([]);
    }
    // (Not for want of a turn there: with none of them known, one is made.)
    const pos=free.locate(place.start.position.x,place.start.position.z,place.start.heading)!;
    expect([1,2,3,4,5,6].some(seed=>bannedTurns(middleOf(planMock(free,pos,3000,seed*104729).legs),place.bans).length>0)).toBe(true);
  },120_000);

  it('the free drive\'s guide makes none, nor goes round and round by them: Ashford, Station Road',async()=>{
    const {start,net,kerb,furniture,bans}=await placeOf('Ashford (Kent)','centres/ashford-kent'),assist=new FreeDriveAssist(net,[...kerb,...furniture],LEARNER_CAR),dt=1/60;
    let car:VehicleState={position:{...start.position},heading:start.heading,speed:0,steerAngle:0},metres=0;const roads=new Set<string>(),driven:(RouteLeg&{metres:number})[]=[];
    for(let t=0;t<240&&metres<1200;t+=dt){
      const pose={position:car.position,heading:car.heading};
      assist.update(pose,'off',car.speed);
      const a=assist.assist,keep=Math.max(a.brakeFor(pose,car.speed),assist.brakeForEnd(pose,car.speed),assist.brakeForTurn(pose,car.speed)),over=car.speed-11.2,brake=Math.max(keep,over>.2?Math.min(1,over*.4):0);
      car=stepVehicle(car,{throttle:brake>0||car.speed>10.9?0:Math.min(1,(11.2-car.speed)*.5),brake,steer:a.steer(car,car.speed)},LEARNER_CAR,dt);
      metres+=car.speed*dt;
      const on=net.locate(car.position.x,car.position.z,car.heading,true);if(!on)continue;
      roads.add(`${on.road.id}${on.dir}`);
      const last=driven.at(-1);if(last?.road===on.road&&last.dir===on.dir){last.to=on.along;last.metres+=car.speed*dt}else driven.push({road:on.road,dir:on.dir,from:on.dir>0?0:net.length(on.road),to:on.along,metres:0});
    }
    expect(roads.size).toBeGreaterThan(15);
    // (In the middle of a junction the nearest road is another one for a moment.)
    expect(bannedTurns(middleOf(driven.filter(l=>l.metres>8)),bans)).toEqual([]);
  },120_000);

  it('the examiner still counts a road that may not be turned into: the learner sees it',()=>{
    const place=parseLocation(goodmayes),free=new RoadNetwork(place),p=place.spawn,start=free.locate(p.position.x,p.position.z,p.headingDeg*Math.PI/180)!;let told=0;
    for(let seed=1;seed<=200&&told<3;seed++){
      const way=free.plan(start,2500,seed),i=way.steps.findIndex(s=>/^Take the second road on the (left|right)/.test(s.say));if(i<0)continue;
      const {say,to,distance}=way.steps[i]!,leg=way.legs.findIndex((l,k)=>l.road===to.road&&k>0&&Math.abs(way.legs.slice(0,k).reduce((n,x)=>n+Math.abs(x.to-x.from),0)-distance)<1),from=way.legs[leg-1]!;
      // Each side road it passes on the way there banned, one by one: where the one counted is, it is still "the second".
      const bans=place.roads.flatMap(r=>[r.centreline[0]!,r.centreline.at(-1)!].flatMap((e,end)=>{const at=sampleRoad(from.road,e.x,e.z);
        return r!==from.road&&r!==to.road&&at.distance<7&&(at.along-from.from)*from.dir>4&&(from.to-at.along)*from.dir>4?[[wayKey({road:from.road,dir:from.dir,from:at.along}),wayKey({road:r,dir:end?-1:1,from:end?free.length(r):0})]]:[]}));
      if(!bans.length)continue;
      const net=new RoadNetwork({...place,bannedTurns:bans}),again=net.plan(start,Math.max(1,distance),1,{forced:way.legs.slice(1,leg+1).map(l=>({road:net.location.roads.find(r=>r.id===l.road.id)!,dir:l.dir}))});
      expect(again.steps.find(s=>s.to.road.id===to.road.id&&Math.abs(s.distance-distance)<1)?.say.toLowerCase()).toContain(say.toLowerCase().slice(1));told++;
    }
    expect(told).toBeGreaterThan(0);
  },60_000);

  it('no entry that names a one-way street against its direction as the only way on is taken at its word: at Ashford no way on was left',()=>{
    // (By the maps of the places on the list: a scene's, or a centre's own.)
    let looked=0;const wrong:string[]=[],lists=readdirSync('content/bannedTurns').flatMap((f:string)=>Object.keys(JSON.parse(readFileSync(`content/bannedTurns/${f}`,'utf8'))));
    for(const file of lists){
      const at=['scenes','centres'].map(d=>`public/${d}/${file}.json.gz`).find(f=>existsSync(f))! as string,place=parseLocation(JSON.parse(gunzipSync(readFileSync(at)).toString()).location);
      for(const b of bansAt(place,data) as unknown as {id:number;kind:string;ways:[number,number];to:{x:number;z:number}[]}[]){
        if(!b.kind.startsWith('only'))continue;looked++;
        const go={x:b.to.at(-1)!.x-b.to[0]!.x,z:b.to.at(-1)!.z-b.to[0]!.z};
        for(const r of place.roads)if(r.oneway&&r.id.endsWith(`-${b.ways[1]}`)){const c=r.centreline,e=c.at(-1)!;if((e.x-c[0]!.x)*go.x+(e.z-c[0]!.z)*go.z<0)wrong.push(`${file} ${b.id}`)}
      }
    }
    expect(looked).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  },60_000);

  it('at Ashford\'s Elwick Road the way out towards the town is one to take',async()=>{
    const {net}=await placeOf('Ashford (Kent)','centres/ashford-kent'),road=net.location.roads.find(r=>r.id==='elwick-road-685228999')!;
    expect(net.wayAhead({road,dir:-1,along:net.length(road)},null).legs[1]?.road.id).toBeDefined();
  },60_000);

  it('a signal for one is not followed: Barnstaple, back out of Chaddiford Lane',async()=>{
    const {net,place}=await placeOf('Barnstaple','centres/barnstaple');expect(place.bannedTurns?.length).toBeGreaterThan(0);
    const free=new RoadNetwork({...place,bannedTurns:undefined});let there=0;
    for(const [from,to] of place.bannedTurns!.filter(w=>w.length===2)){
      const [id,way,at]=from!.split('|') as [string,string,string],dir=+way as 1|-1,road=net.location.roads.find(r=>r.id.endsWith(id))!,pos={road,dir,along:Math.max(0,Math.min(net.length(road),+at-dir*30))};
      const takes=(n:RoadNetwork,turn:'left'|'right')=>{const [a,b]=n.wayAhead(pos,turn).legs;return !!b&&Math.round(a!.to)===+at&&wayKey(b)===to};
      for(const turn of ['left','right'] as const){if(takes(free,turn))there++;expect(takes(net,turn)).toBe(false)}
    }
    expect(there).toBeGreaterThan(0);
  },120_000);
});
