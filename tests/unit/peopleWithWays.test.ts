import {describe,expect,it} from 'vitest';
import {closeRoadEnds} from '../../src/world/roadEnds';
import {layoutTownscape} from '../../src/world/townscape';
import {layoutSignage} from '../../src/world/signage';
import {layoutCrowd,personPose,type Person} from '../../src/world/crowd';
import {StaticObstacles} from '../../src/world/obstacles';
import {surfaceAt} from '../../src/world/roadGeometry';
import {ground,isWith,ONE_IN,poseWith} from '../../src/world/peopleWith/way';
import {THINGS} from '../../src/world/peopleWith/things';
import {loadCentre} from './trafficDrive';

/** Where people with a pram, a dog, a wheelchair or a cane go (src/world/peopleWith/way.ts), for ten minutes, on real streets. */
const CENTRES=['goodmayes-london','brentwood-london','hendon-london','cheltenham','norwich-peachman-way'];
const MINUTES=10;
describe('for ten minutes',()=>{
  it.each(CENTRES.map(c=>[c]))('%s: they keep to the pavement, clear of walls, posts, parked cars and one another',async id=>{
    const place=await loadCentre(id);closeRoadEnds(place);
    const layout=layoutTownscape(place)!,signs=layoutSignage(place,layout),solid=new StaticObstacles([...place.blocks,...layout.colliders,...signs.colliders]);
    const people=layoutCrowd(place,layout,signs),own=people.filter(isWith),wrong:string[]=[];
    const groups=people.length-people.filter(p=>p.child).length;
    console.log(`${id}: ${people.length} people, ${THINGS.map(k=>`${own.filter(p=>p.with===k).length} ${k}`).join(', ')}`);
    expect(own.length/groups).toBeGreaterThan(.6/ONE_IN);expect(own.length/groups).toBeLessThan(1.5/ONE_IN);
    const posts=signs.panels.flatMap(p=>p.posts);
    for(const p of own){
      const near=people.filter(o=>o!==p&&Math.min(...[o.kind==='walker'?o.a:o].map(q=>Math.hypot(q.x-p.a.x,q.z-p.a.z)))<90),by=posts.filter(q=>Math.hypot(q.x-p.a.x,q.z-p.a.z)<60);
      for(let t=0;t<MINUTES*60;t+=.25){
        const at=poseWith(p,t),balls=ground(p,at);
        for(const g of balls){
          const kind=surfaceAt(place,g.x,g.z)?.kind;if(kind!=='pavement')wrong.push(`${p.id} ${p.with} at ${t} s on ${kind}`);
          const hit=solid.firstCollision({position:{x:g.x,y:0,z:g.z},heading:0},g.r*.7,g.r*.7);if(hit)wrong.push(`${p.id} ${p.with} at ${t} s into ${hit}`);
          if(by.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<g.r))wrong.push(`${p.id} ${p.with} at ${t} s into a post`);
        }
        for(const o of near){const q=personPose(o as Person,t);if(balls.some(g=>Math.hypot(g.x-q.x,g.z-q.z)<g.r+.22))wrong.push(`${p.id} ${p.with} at ${t} s into ${o.id}`)}
      }
    }
    expect([...new Set(wrong.map(w=>w.replace(/ at [\d.]+ s/,'')))].slice(0,12)).toEqual([]);
  },120_000);
});
