import {describe,expect,it,vi} from 'vitest';
import {headingFromDirection,parseLocation,type Location,type Vec2} from '../../src/contracts';
import {groundPieces} from '../../src/world/groundAreas';
import {areaOf,insidePolygon,roadHalfWidth} from '../../src/world/roadGeometry';
import {Sea,rockFeet,clearOfSea,layoutClearOfSea,seaColliders,type SeaPack} from '../../src/world/sea';
import {StaticObstacles} from '../../src/world/obstacles';
import {layoutTownscape} from '../../src/world/townscape';
import coast from '../fixtures/coast.json';

const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m);
const {readFileSync,readdirSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
const unzip=(file:string)=>JSON.parse(gunzipSync(readFileSync(file)).toString());
const files:string[]=readdirSync('public/sea').map((f:string)=>f.replace('.json.gz',''));
const seaOf=(name:string)=>new Sea(unzip(`public/sea/${name}.json.gz`) as SeaPack);
const placeFile=(name:string)=>/-routes?(-\d+)?$/.test(name)?`public/scenes/${name}.json.gz`:`public/centres/${name}.json.gz`;
const rawPlace=(name:string)=>unzip(placeFile(name)).location;
const placeOf=(name:string):Location=>parseLocation(rawPlace(name));

describe('the sea (public/sea, tools/centres/real/sea.py)',()=>{
  it('is water or sand where OpenStreetMap\'s coastline has sea',()=>{
    const hectare=coast.step**2/1e4;
    for(const [name,runs] of Object.entries(coast.places)){
      const sea=files.includes(name)?seaOf(name):null,sand=placeOf(name).areas.filter(a=>a.kind==='water'||a.kind==='sand');
      let all=0,bare=0;
      for(const [row,from,to] of runs as [number,number,number][])for(let i=from;i<=to;i++){
        const p={x:i*coast.step,z:row*coast.step};
        all++;
        // (On a pier or a bridge the sea is under it.)
        if(sea?sea.land(p):!sand.some(a=>insidePolygon(p,a.polygon)))bare++;
      }
      expect(bare*hectare<1||bare/all<.1,`${name}: ${(bare*hectare).toFixed(1)} of ${(all*hectare).toFixed(1)} ha of sea is land`).toBe(true);
    }
  });

  it('leaves every road, its pavements and its junctions dry, and all the ground is drawn',()=>{
    const faults:string[]=[];
    for(const name of files){
      const sea=seaOf(name),place=rawPlace(name) as Location,wet:string[]=[];
      for(const road of place.roads){
        const off=roadHalfWidth(road)+(road.pavementWidth??0);
        road.centreline.slice(1).forEach((b,i)=>{
          const a=road.centreline[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,n=Math.max(1,Math.ceil(l/8));
          for(let k=0;k<=n;k++)for(const side of [-off,0,off]){
            const p={x:a.x+(b.x-a.x)*k/n-(b.z-a.z)/l*side,z:a.z+(b.z-a.z)*k/n+(b.x-a.x)/l*side};
            if(sea.ground(p.x,p.z)===null)wet.push(`${road.id} (${p.x.toFixed(2)},${p.z.toFixed(2)})`);
          }
        });
      }
      for(const j of place.junctions??[])if(sea.ground(j.position.x,j.position.z)===null)wet.push(j.id);
      if(wet.length)faults.push(`${name}: under water: ${wet.slice(0,3).join(', ')} (${wet.length})`);
      let missing=0;
      for(const [,rings] of sea.rings())for(const {ring,tris:t} of rings){
        let drawn=0;
        for(let i=0;i<t.length;i+=3)drawn+=areaOf([ring[t[i]!]!,ring[t[i+1]!]!,ring[t[i+2]!]!]);
        missing=Math.max(missing,Math.abs(areaOf(ring)-drawn));
      }
      if(missing>.5)faults.push(`${name}: a hole of ${missing.toFixed(1)} square metres in the ground`);
    }
    expect(faults).toEqual([]);
  },120_000);

  it('has nothing made up standing in it',()=>{
    for(const name of ['barra-route-1','penzance-route-1','peterhead-route-1']){
      const sea=seaOf(name),place=placeOf(name);
      clearOfSea(place,sea);
      const layout=layoutTownscape(place)!;
      layoutClearOfSea(layout,sea);
      const inSea=(list:readonly Vec2[])=>list.filter(p=>sea.ground(p.x,p.z)===null);
      expect(inSea([...layout.trees,...layout.cars,...layout.items,...layout.lamps,...place.woods]),name).toEqual([]);
      expect(place.buildings.filter(b=>b.source==='approximate'&&b.footprint.some(p=>!sea.land(p))),name).toEqual([]);
      const pieces=[...groundPieces(place.areas,-.02,.001,200,sea).values()].flatMap(s=>[...s.values()].flat());
      const middles=pieces.filter(p=>areaOf(p.ring)>4).map(p=>({x:p.ring.reduce((s,q)=>s+q.x,0)/p.ring.length,z:p.ring.reduce((s,q)=>s+q.z,0)/p.ring.length}));
      expect(inSea(middles),name).toEqual([]);
    }
  },60_000);

  it('has its rocks meet at the corners, across the map\'s squares too, and their ends closed',()=>{
    const key=(p:Vec2)=>`${Math.round(p.x*10)},${Math.round(p.z*10)}`;
    let corners=0,apart=0,ends=0;
    for(const name of ['lochgilphead-route-1','penzance-route-1']){
      const sea=seaOf(name),feet=rockFeet(sea),pieces:Array<{a:Vec2;b:Vec2}>=[];
      for(const [,list] of sea.rings())for(const {edges,ring} of list)ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length]!;if(edges[i]==='2'&&Math.hypot(b.x-a.x,b.z-a.z)>=.02)pieces.push({a,b})});
      const from=new Map(pieces.map(p=>[key(p.a),p]));
      for(const {a,b} of pieces){
        const {foot,open}=feet(a,b).to,next=from.get(key(b));
        // (Out in the water, not under the land.)
        expect(Math.hypot(foot.x-b.x,foot.z-b.z)).toBeLessThan(4.2);
        if(open){ends++;continue}
        const other=feet(next!.a,next!.b).from.foot;
        corners++;if(Math.hypot(foot.x-other.x,foot.z-other.z)>.05)apart++;
      }
      expect(pieces.length).toBeGreaterThan(100);
    }
    expect(corners).toBeGreaterThan(500);expect(apart).toBe(0);expect(ends).toBeLessThan(corners/5);
  });

  it('stops a car at the edge, and nowhere on a road',()=>{
    const faults:string[]=[];
    for(const name of files){
      const edge=new StaticObstacles(seaColliders(seaOf(name)));
      for(const road of rawPlace(name).roads as Location['roads'])road.centreline.slice(1).forEach((b,i)=>{
        const a=road.centreline[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,d={x:(b.x-a.x)/l,z:(b.z-a.z)/l},n=Math.max(1,Math.ceil(l/3)),half=roadHalfWidth(road);
        // (The whole width of the carriageway, a slice at a time.)
        for(let k=0;k<=n;k++){
          const p={x:a.x+d.x*l*k/n,y:0,z:a.z+d.z*l*k/n};
          if(edge.firstCollision({position:p,heading:headingFromDirection(d)},half,.1))faults.push(`${name}: ${road.id} (${p.x.toFixed(0)},${p.z.toFixed(0)})`);
        }
      });
    }
    expect(faults).toEqual([]);
    const barra=new StaticObstacles(seaColliders(seaOf('barra-route-1'))),across=(x:number,z:number)=>barra.firstCollision({position:{x,y:0,z},heading:0},.9,2);
    // From the harbour road out to the water: something is hit before the car is over it.
    let hit=false;
    for(let k=0;k<20&&!hit;k++)hit=across(-528-k*.7,-318+k*.7)!==null;
    expect(hit).toBe(true);
  },60_000);

  it('comes with its place, which opens without it when it cannot be fetched',async()=>{
    // (As in a build: the app knows which places have a sea file.)
    vi.stubGlobal('__ASSET_VERSIONS__',{'sea/barra-route-1.json.gz':'0123abcd'});
    vi.resetModules();
    const {buildArea}=await import('../../src/generator/area');
    vi.unstubAllGlobals();
    const asked:string[]=[];
    const fetcher=(broken:boolean)=>(async(url:string)=>{
      const file=`public/${String(url).split('?')[0]}`;asked.push(file);
      return broken&&file.includes('/sea/')?new Response('',{status:404}):new Response(readFileSync(file));
    }) as unknown as typeof fetch;
    const ask={label:'',lat:0,lon:0,scene:'barra-route-1'};
    expect((await buildArea(ask,undefined,fetcher(false))).sea?.ground(-200,600)).toBeNull();
    const without=await buildArea(ask,undefined,fetcher(true));
    expect(without.sea).toBeNull();
    expect(without.location.roads.length).toBeGreaterThan(5);
    // An inland place asks for none.
    asked.length=0;
    expect((await buildArea({...ask,scene:'york-route-1'},undefined,fetcher(false))).sea).toBeNull();
    expect(asked).toEqual(['public/scenes/york-route-1.json.gz']);
  });
});
