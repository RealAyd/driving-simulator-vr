import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Glasgow Shieldhall 1, waiting behind a car at the end of Langlands Drive: the same six cars came by twice in half a minute, each taken away
 * past the junction and set down again on the road that leads to it, and no gap ever came.
 */
it('a car that has gone by the learner is not set down again on its way back past it, and the streets stay as busy',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='glasgow-shieldhall-1')!,{place}=await loadScene(route);
  const learner={pose:{position:{x:-139,y:0,z:-36.3},heading:281*Math.PI/180},speed:0},BY=60,SOON=60,DT=1/20;
  let about=0,steps=0;const who:string[]=[];
  for(const seed of [1,2,3]){
    const traffic=new Traffic(place,{count:30,buses:2,cycles:2,busStops:[],parked:[],learner:()=>learner,seed,ways:()=>[],keepClear:()=>[{x:-150,z:-40,radius:16}],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
    const last=new Map<string,number>(),down=new Set<string>(),near=new Set<string>(),was=new Map<string,{x:number;z:number;visible:boolean}>();
    for(let t=0;t<300;t+=DT){
      traffic.fixedUpdate(DT);
      for(const c of traffic.cars){
        const {x,z}=c.pose.position,p=was.get(c.id);
        if(c.visible&&(!p?.visible||Math.hypot(x-p.x,z-p.z)>10))down.add(c.id);
        was.set(c.id,{x,z,visible:c.visible});
        if(!c.visible){near.delete(c.id);continue}
        const far=Math.hypot(x-learner.pose.position.x,z-learner.pose.position.z);
        if(t>30&&far<100)about++;
        if(far>=BY){near.delete(c.id);continue}
        if(!near.has(c.id)){near.add(c.id);if(down.has(c.id)&&t-(last.get(c.id)??-Infinity)<SOON)who.push(`${c.id} at ${t.toFixed(0)} s, ${(t-last.get(c.id)!).toFixed(0)} s after`)}
        down.delete(c.id);last.set(c.id,t);
      }
      if(t>30)steps++;
    }
  }
  expect(who).toEqual([]);
  // (26.0 within 100 m of it before.)
  expect(about/steps).toBeGreaterThan(22);
},120_000);
