import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {finishPlace} from '../../src/decision/finishPlace';
import {ALL_ROUTES} from '../../src/decision/routes';
import {cornerOff,offTheRoad} from '../../src/world/offTheRoad';
import {rightBuildings} from '../../src/world/rightBuildings';
import {areaOf,surfaceAt} from '../../src/world/roadGeometry';
import {layoutTownscape} from '../../src/world/townscape';

/** A street along x, its kerb at z = -3 and the back of its pavement at `-3 - pavement`. */
const street=(pavement:number,buildings:Array<{id:string;footprint:Vec2[]}>=[])=>parseLocation({schemaVersion:1,id:'s',name:'S',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
  roads:[{id:'street',name:'Mill Lane',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:pavement}],
  buildings:buildings.map(b=>({use:'residential',height:6,levels:2,...b})),spawn:{position:{x:-190,z:1.5},headingDeg:90,roadId:'street'}});
const onRoad=(l:Location,ring:readonly Vec2[])=>ring.some((a,i)=>{const b=ring[(i+1)%ring.length]!,n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);return Array.from({length:n},(_,k)=>surfaceAt(l,a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n)?.kind).includes('carriageway')});
/** A house 8 by 9 m, turned a little, its nearest corner `over` metres past the kerb. */
const turned=(over:number,t=.2):Vec2[]=>{
  const u={x:Math.cos(t),z:Math.sin(t)},v={x:u.z,z:-u.x},at=(a:number,b:number)=>({x:u.x*a+v.x*b,z:u.z*a+v.z*b}),ring=[at(0,0),at(8,0),at(8,9),at(0,9)],down=-3+over-Math.max(...ring.map(p=>p.z));
  return ring.map(p=>({x:p.x,z:p.z+down}));
};

describe('a building the map has a little over the kerb',()=>{
  it('is moved back behind the pavement, or half a metre from the kerb where there is none, and stays a house of four walls',()=>{
    for(const [pavement,over] of [[2,.4],[2,.1],[1,.3],[0,.4],[0,1.2]] as const){
      const behind=pavement||.5;
      const l=street(pavement),ring=turned(over),back=offTheRoad(l,ring)!;
      expect(onRoad(l,ring)).toBe(true);expect(onRoad(l,back),`${pavement} ${over}`).toBe(false);
      expect(Math.max(...back.map(p=>p.z))).toBeLessThanOrEqual(-3-behind+.01);
      expect(Math.max(...back.map(p=>p.z))).toBeGreaterThan(-3-behind-.2);
      expect(back).toHaveLength(4);
      expect(areaOf(back)).toBeGreaterThan(areaOf(ring)*.6);
    }
  });
  it('is as mapped where it is clear of the road, on the pavement too, and where most of it would go',()=>{
    const l=street(2),clear=turned(-1);
    expect(offTheRoad(l,clear)).toBe(clear);
    const hut=[{x:0,z:-2.8},{x:1.5,z:-2.8},{x:1.5,z:-3.1},{x:0,z:-3.1}];
    expect(cornerOff(l,hut)).toBe(hut);
    // (One well over it that would lose as much, or that reaches further over, is not shown at all.)
    expect(offTheRoad(l,hut)).toBeNull();
    expect(offTheRoad(l,turned(1.7))).toBeNull();
  });
  it('is laid out so, its walls with it',()=>{
    const l=street(2,[{id:'h',footprint:turned(.2,.7)}]),out=layoutTownscape(l)!;
    expect(out.town!.buildings.map(b=>b.id)).toEqual(['h']);
    expect(onRoad(l,out.town!.buildings[0]!.ring)).toBe(false);
    expect(out.colliders.filter(c=>c.id.startsWith('h-wall'))).toHaveLength(4);
  });
});

describe('a building the map has well over the kerb',()=>{
  const wide=turned(.6,0),shown=(gather?:Location['gather'])=>{const l=street(2,[{id:'h',footprint:wide}]);if(gather)l.gather=gather;return layoutTownscape(l)?.town?.buildings??[]};
  it('is shown behind the pavement',()=>{
    const [b]=shown();
    expect(b?.id).toBe('h');expect(Math.max(...b!.ring.map(p=>p.z))).toBeCloseTo(-5,1);
  });
  it('is not where it would hide what a question is about, or stand in the way of a route\'s people or cars',()=>{
    const none={at:[],clear:[],driven:[]},c={x:4,z:-9};
    expect(shown({...none,seen:[[{x:-20,z:1.5},{x:30,z:1.5}]]})).toHaveLength(1);
    expect(shown({...none,seen:[[{x:-20,z:1.5},{x:20,z:-20}]]})).toHaveLength(0);
    expect(shown({...none,clear:[[{x:-10,z:c.z},{x:20,z:c.z}]]})).toHaveLength(0);
    expect(shown({...none,driven:[[{x:-10,z:c.z},{x:20,z:c.z}]]})).toHaveLength(0);
  });
});

const node=(m:string)=>import(/* @vite-ignore */ m);
it.each(['rugby-route-1','boston-route-1','darlington-route-1','newtown-route-1','peterhead-route-1','kings-lynn-route-1','berwick-on-tweed-route-1','knaresborough-route-2'])('no building stands in the road: %s',async name=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${name}.json.gz`)).toString()).location);
  rightBuildings(l,JSON.parse(readFileSync('content/landmarks.json','utf8')));finishPlace(l,{scene:name,routes:ALL_ROUTES.filter(r=>r.scene===name)});
  expect(layoutTownscape(l)!.town!.buildings.filter(b=>onRoad(l,b.ring)).map(b=>b.id)).toEqual([]);
},60_000);
