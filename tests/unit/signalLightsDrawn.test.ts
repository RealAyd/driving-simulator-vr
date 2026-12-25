import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import type {Mesh} from '../../src/engine/babylon';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {buildSignalLights,planSignalPoles} from '../../src/world/signalLights';

// Every lamp, hood and pole was drawn by itself: 511 draw calls at one question of Salisbury 1, for the lights alone.
it('Salisbury: the traffic lights are a few meshes a square, each lamp lit as its light says',async()=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const engine=new NullEngine(),scene=new Scene(engine),place=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/salisbury-route-1.json.gz')).toString()).location);
  const {stops}=new TrafficSignals(place),lights=buildSignalLights(scene,stops,()=>false),squares=new Set(lights.poles.map(p=>`${Math.floor(p.x/300)},${Math.floor(p.z/300)}`)).size;
  expect(stops.length).toBeGreaterThan(20);
  expect(scene.meshes.filter(m=>m.isVisible).length).toBeLessThanOrEqual(squares*4+4);
  const placed=(m:unknown):Float32Array=>(m as {_thinInstanceDataStorage:{matrixData:Float32Array}})._thinInstanceDataStorage.matrixData;
  const colours=(m:unknown):Float32Array=>(m as {_userThinInstanceBuffersStorage:{data:Record<string,Float32Array>}})._userThinInstanceBuffersStorage.data.instanceColor!;
  /** How many lamps a set shows: those not made small as a point. */
  const shown=(name:string)=>scene.meshes.filter(m=>m.name.startsWith(name)).reduce((n,m)=>n+Array.from({length:(m as Mesh).thinInstanceCount},(_,i)=>placed(m).slice(i*16,i*16+12)).filter(a=>a.some(v=>Math.abs(v)>.1)).length,0);
  const lit=(state:string)=>state==='red-amber'?2:1,heads=(shown('signal-lamps-on')+shown('signal-lamps-off'))/3;
  expect(heads).toBeGreaterThanOrEqual(stops.length);expect(heads%1).toBe(0);
  for(const s of stops)s.state='green';
  lights.update();expect(shown('signal-lamps-on')).toBe(heads);
  for(const s of stops)s.state='red-amber';
  lights.update();expect(shown('signal-lamps-on')).toBe(heads*lit('red-amber'));expect(shown('signal-lamps-off')).toBe(heads);
  // One light at a time: only its own lamps change, at their own height, on its own pole and facing its own traffic.
  const lamps=(name:string)=>scene.meshes.filter(m=>m.name.startsWith(name)).flatMap(m=>Array.from({length:(m as Mesh).thinInstanceCount},(_,i)=>({a:placed(m).slice(i*16,i*16+16),c:colours(m).slice(i*4,i*4+3)}))).filter(({a})=>a.slice(0,12).some(v=>Math.abs(v)>.1)).map(({a,c})=>({x:a[12]!,y:a[13]!,z:a[14]!,c:[...c]}));
  const plan=planSignalPoles(stops,()=>false),ROWS={red:0,amber:1,green:2} as const;
  for(const stop of stops.slice(0,12)){
    for(const s of stops)s.state='green';
    lights.update();const before=new Set(lamps('signal-lamps-on').map(l=>`${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)}`));
    for(const [state,want] of [['red',['red']],['red-amber',['red','amber']],['amber',['amber']]] as const){
      stop.state=state;lights.update();
      const fresh=lamps('signal-lamps-on').filter(l=>!before.has(`${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)}`)),own=[...plan.primaries,...plan.secondaries].filter(p=>p.stop===stop);
      expect(fresh.length,state).toBe(own.length*want.length);
      for(const {x,z} of own)for(const colour of want){
        const l=fresh.find(l=>Math.hypot(l.x-x,l.z-z)<.45&&(colour==='red'?l.c[0]!>.9&&l.c[1]!<.2:l.c[0]!>.9&&l.c[1]!>.5))!;
        expect(l,`${state}: ${colour}`).toBeTruthy();
        // (In front of its head as the driver comes to it: behind the head there is only the dark housing.)
        expect((l.x-x)*Math.sin(stop.heading)-(l.z-z)*Math.cos(stop.heading)).toBeLessThan(-.1);
        const top=Math.max(...fresh.filter(f=>Math.hypot(f.x-x,f.z-z)<.45).map(f=>f.y));
        if(state==='red-amber')expect(top-l.y).toBeCloseTo(ROWS[colour]*.3,2);
      }
    }
  }
  lights.dispose();expect(scene.meshes).toEqual([]);
  scene.dispose();engine.dispose();
});
