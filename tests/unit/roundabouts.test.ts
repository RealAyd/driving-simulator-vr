import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {RoadNetwork} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {surfaceAt,roadHalfWidth} from '../../src/world/roadGeometry';
import {drivingView,roundaboutRings,prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);

/**
 * Roundabouts bigger than a mini (a ring of one-way roads on the map; the owner's report: "roundabout road feels too
 * small", and the examiner gave "At the junction, turn left" at each piece of the ring). Every ring at every centre:
 * wide enough to go round, one decision with numbered exits, and the way round on the carriageway.
 */
describe('roundabouts',()=>{
  it('one with a hut on its island is still a roundabout; one-way streets round a block of buildings are not',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const place=()=>parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/pembroke-dock-route-1.json.gz')).toString()).location) as Location;
    // (The ring at the end of Western Way: a small building of no known use is mapped on its island.)
    const at={x:-29,z:-357},there=(l:Location)=>roundaboutRings(l).find(r=>Math.hypot(r.position.x-at.x,r.position.z-at.z)<6);
    const inside=(l:Location)=>l.buildings.filter(b=>b.footprint.some(p=>Math.hypot(p.x-at.x,p.z-at.z)<14));
    const mapped=place();
    expect(inside(mapped)).toHaveLength(1);expect(there(mapped)).toBeDefined();
    prepareRoundabouts(mapped);
    expect(inside(mapped)).toEqual([]);
    const block=place(),b=inside(block)[0]!;
    b.footprint=[{x:at.x-9,z:at.z-9},{x:at.x+9,z:at.z-9},{x:at.x+9,z:at.z+9},{x:at.x-9,z:at.z+9}];
    expect(there(block)).toBeUndefined();
  });
  it('are found where an exit has the ring\'s own name, where long, cut through, or with a piece missing; one-way streets that close are not',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const rings=(scene:string)=>roundaboutRings(parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location) as Location);
    const at=(scene:string,x:number,z:number)=>rings(scene).find(r=>Math.hypot(r.position.x-x,r.position.z-z)<6);
    // (How many pieces of road each is: none stepped over, none of an exit's.)
    for(const [scene,x,z,pieces] of [['elgin-route-1',-517,545,8],['dundee-route-1',-242,274,8],['swindon-route-1',-497,-379,8],
      ['haddington-route-1',-241,-207,9],['nelson-route-1',-332,-1042,10],['skegness-route-1',645,289,1],['enfield-innova-route-4',1580,-911,4],
      ['middlesbrough-route-1',-906,-408,10],['enniskillen-route-1',-1029,569,6],['aberdeen-north-route-1',426,-190,8]] as const)
      expect(at(scene,x,z)?.roads.size,scene).toBe(pieces);
    // Those not round at all, but called a roundabout most of the way: Whitton Road, the Hardwick, the Green Man, Rosehill, Coppins Bridge.
    for(const [scene,x,z,pieces] of [['isleworth-fleming-way-route-1',181,996,8],['kings-lynn-route-1',-616,1344,11],['wanstead-london-route-1',-515,919,11],
      ['morden-route-1',739,343,10],['newport-isle-of-wight-route-1',464,868,11]] as const)
      expect(at(scene,x,z)?.roads.size,scene).toBe(pieces);
    // Two dual carriageways crossing; the way round by the sea front; a town centre's one-way system; a main road's crossing named a circus.
    for(const [scene,x,z] of [['hendon-london-route-1',358,1024],['wellingborough-route-1',589,790],['weston-super-mare-route-1',-569,-413],['stevenage-route-1',52,-310]] as const)
      expect(at(scene,x,z),scene).toBeUndefined();
  });
  it('a tunnel under one is out of sight all along, not only where it crosses; a flyover ends either side of it',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const place=(scene:string)=>{const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location) as Location;prepareRoundabouts(l);return l};
    // The A12 under the Green Man: no scrap of it left beside the roundabout.
    expect(place('wanstead-london-route-1').roads.filter(r=>/^eastern-avenue-(23659538|23659540|496746[56])/.test(r.id)).map(r=>r.id)).toEqual([]);
    // The A47 over the Hardwick: none of it across the way round.
    const lynn=place('kings-lynn-route-1'),ring=roundaboutRings(lynn).find(r=>Math.hypot(r.position.x+616,r.position.z-1344)<6)!;
    expect(lynn.roads.filter(r=>r.id.startsWith('a47-5197335')).flatMap(r=>r.centreline).filter(p=>Math.hypot(p.x-ring.position.x,p.z-ring.position.z)<ring.radius*.6)).toEqual([]);
  });
  it('are wide, one junction with numbered exits, and the way round stays on the road',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync,readdirSync}=await node('node:fs');
    const files=(readdirSync('public/centres') as string[]).filter(f=>f.endsWith('.json.gz')).sort();
    let rings=0,narrow=0,entries=0,said=0,ringSaid=0,points=0,off=0;const worst:string[]=[];
    for(const file of files){
      const loc:Location=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${file}`)).toString()).location);
      if(!roundaboutRings(loc).length)continue;
      prepareRoundabouts(loc);
      const found=roundaboutRings(loc),view=drivingView(loc),net=new RoadNetwork(loc);
      const on=(x:number,z:number)=>surfaceAt(loc,x,z)?.kind==='carriageway';
      for(const g of found){
        rings++;
        for(const r of g.roads)if(roadHalfWidth(r)<2.9)narrow++;
        // Each road coming into the ring: a route from 40 m back along it, through the roundabout.
        for(const road of view.roads){
          if(road.centreline.length<2)continue;
          const end=road.centreline.at(-1)!;
          if(Math.hypot(end.x-g.position.x,end.z-g.position.z)>g.reach+1)continue;
          const p=road.centreline.at(-2)!,h=Math.atan2(end.x-p.x,-(end.z-p.z));
          const start=net.locate(p.x,p.z,h);
          if(!start||start.road!==road||start.dir!==1)continue;
          entries++;
          const plan=net.plan(start,300,entries);
          const first=plan.steps.find(s=>Math.hypot(s.at.x-g.position.x,s.at.z-g.position.z)<g.reach+2);
          if(first){said++;if(/^At the roundabout, take the/.test(first.say))ringSaid++;else if(worst.length<6)worst.push(`${file}: ${first.say}`)}
          const path=routeLanePath(plan.legs,[],view.junctions);
          for(let i=1;i<path.length;i++){
            const a=path[i-1]!,q=path[i]!,l=Math.hypot(q.x-a.x,q.z-a.z)||1,sx=-(q.z-a.z)/l*.9,sz=(q.x-a.x)/l*.9;
            if(Math.hypot(q.x-g.position.x,q.z-g.position.z)>g.reach+3)continue;
            // The car's middle and sides (0.9 m either side).
            points++;if(!on(q.x,q.z)||!on(q.x+sx,q.z+sz)||!on(q.x-sx,q.z-sz)){off++;if(worst.length<12)worst.push(`${file} off ${q.x.toFixed(1)},${q.z.toFixed(1)}`)}
          }
        }
      }
    }
    console.log(`ROUNDABOUTS ${rings} rings, ${narrow} narrow pieces, ${entries} entries, ${ringSaid}/${said} said as a roundabout, way round off the road ${off}/${points}\n${worst.join('\n')}`);
    expect(rings).toBeGreaterThan(50);
    expect(narrow).toBe(0);
    expect(ringSaid/Math.max(1,said)).toBeGreaterThan(.95);
    expect(off/Math.max(1,points)).toBeLessThan(.005);
  },900_000);
});
