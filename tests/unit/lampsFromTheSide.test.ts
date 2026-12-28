import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera';
import {Scene} from '@babylonjs/core/scene';
import {Vector3} from '../../src/engine/babylon';
import {parseLocation} from '../../src/contracts';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {lightWays} from '../../src/world/lightView';
import {surfaceAt} from '../../src/world/roadGeometry';
import {SEAT,buildSignalLights,planSignalPoles} from '../../src/world/signalLights';
import {TrafficSignals,type LiveStop} from '../../src/world/trafficSignals';
import {onCrossing} from '../../src/world/zebraBeacons';
import {loadScene} from './decisionDrive';

/** A set's lights as the app has them, every stop but `green` at red, and what is lit for an eye. */
async function litIn(route:string,green:(s:LiveStop)=>boolean){
  const set=ALL_ROUTES.find(r=>r.id===route)!,{place,keepClear}=await loadScene(set),way=decisionPath(place,set,keepClear)!,engine=new NullEngine(),scene=new Scene(engine),{stops}=new TrafficSignals(place),eye={x:0,z:0};
  const onRoad=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway',lights=buildSignalLights(scene,stops,onRoad,onCrossing(place),lightWays(place,way),()=>eye),plan=planSignalPoles(stops,onRoad,onCrossing(place),lightWays(place,way));
  for(const s of stops)s.state=green(s)?'green':'red';
  lights.update();
  return {way,stops,lightsOf:(s:LiveStop)=>[...plan.primaries,...plan.secondaries].filter(p=>p.stop===s),lit:(x:number,z:number)=>{eye.x=x;eye.z=z;lights.update();return lights.lit(x,z,90)},done:()=>{lights.dispose();scene.dispose();engine.dispose()}};
}
// Waiting at red, the green of the road across stood right beside their own light, seen from its side.
it('a light seen from far round its side is dark, their own is not: newtownards-1',async()=>{
  const {stops,lit,done}=await litIn('newtownards-1',s=>s.id==='signals-1-3'),own=stops.find(s=>s.id==='signals-1-1')!;
  const seen=lit(-564.62,-379.94),ahead=seen.filter(l=>(l.x+564.62)*Math.sin(own.heading)-(l.z+379.94)*Math.cos(own.heading)>1);
  expect(ahead.length,'their own').toBeGreaterThan(0);
  expect(ahead.filter(l=>l.colour[1]!>.9),'no green').toEqual([]);
  done();
},60_000);
// (Each comes to a line as it turns, from no road that runs straight to it.)
it.each(['loughborough-2','llanelli-1','kirkcaldy-1'])('no light goes dark for those it is for, all the way in: %s',async route=>{
  const {way,stops,lightsOf,lit,done}=await litIn(route,()=>false);let comings=0;const dark:string[]=[];
  for(const s of stops)for(let i=1;i<way.length;i++){
    const a=way[i-1]!,b=way[i]!,long=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/long,uz=(b.z-a.z)/long,on=(s.lane.x-a.x)*ux+(s.lane.z-a.z)*uz;
    if(!(on>=0&&on<long)||Math.abs((s.lane.x-a.x)*uz-(s.lane.z-a.z)*ux)>s.reach||ux*Math.sin(s.heading)-uz*Math.cos(s.heading)<.85)continue;
    comings++;
    // Back along the way from the line: where one of its two is before them, within 50 degrees, and shows at least its side (66 degrees), one is lit.
    let k=i,at={x:a.x+ux*on,z:a.z+uz*on},gone=0;
    while(gone<40&&k>0){
      const q=way[k-1]!,l=Math.hypot(at.x-q.x,at.z-q.z),step=Math.min(l,.5);
      if(l<.01){k--;continue}
      const dir={x:(at.x-q.x)/l,z:(at.z-q.z)/l};at={x:at.x-dir.x*step,z:at.z-dir.z*step};gone+=step;
      if(gone<SEAT.back)continue;
      const e={x:at.x-dir.z*SEAT.right,z:at.z+dir.x*SEAT.right},mine=lightsOf(s).filter(p=>{
        const x=p.x-e.x,z=p.z-e.z,ahead=x*dir.x+z*dir.z;
        return ahead>.5&&Math.abs(x*dir.z-z*dir.x)<ahead*1.19&&(x*Math.sin(s.heading)-z*Math.cos(s.heading))/Math.hypot(x,z)>.41;
      });
      if(mine.length&&!lit(e.x,e.z).some(l=>mine.some(p=>Math.hypot(l.x-p.x,l.z-p.z)<.4)))dark.push(`${s.id} ${gone.toFixed(1)} m`);
    }
  }
  expect(comings).toBeGreaterThan(0);
  expect(dark).toEqual([]);
  done();
},60_000);
it('goes dark as the driver comes round its side, wherever the picture is taken from, and lights again as they go back',()=>{
  const engine=new NullEngine(),scene=new Scene(engine),l=parseLocation({schemaVersion:1,id:'l',name:'l',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'r',name:'High Street',centreline:[{x:10,z:20},{x:210,z:20}],lanes:{count:2,width:3},pavementWidth:2}],
    signals:[{id:'s',kind:'crossing',position:{x:110,z:20},stops:[{roadId:'r',along:95,dir:1,line:true}],crossings:[]}],
    spawn:{position:{x:20,z:21.5},headingDeg:90,roadId:'r'}});
  const {stops}=new TrafficSignals(l),seat={x:0,z:0},lights=buildSignalLights(scene,stops,()=>false,undefined,undefined,()=>seat),camera=new FreeCamera('eye',new Vector3(0,3,0),scene);scene.activeCamera=camera;stops[0]!.state='red';lights.update();
  const near=lights.poles[0]!,drawn=(deg:number)=>{
    const a=deg*Math.PI/180;seat.x=near.x-Math.cos(a)*15;seat.z=near.z+Math.sin(a)*15;lights.update();scene.render();
    const discs=scene.meshes.filter(m=>m.name.startsWith('signal-lamps-on')).flatMap(m=>{const at=(m as unknown as {_thinInstanceDataStorage:{matrixData:Float32Array}})._thinInstanceDataStorage.matrixData;return Array.from({length:at.length/16},(_,i)=>at.slice(i*16,i*16+16))});
    return discs.filter(m=>m.slice(0,12).some(v=>Math.abs(v)>.1)&&Math.hypot(m[12]!-near.x,m[14]!-near.z)<.5).length;
  };
  expect([0,40,50,80,40].map(drawn)).toEqual([1,1,0,0,1]);
  lights.dispose();scene.dispose();engine.dispose();
});
