import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {KIT,StreetKit,kitTileUrl,kitUrl,planStreetKit,type KitId} from '../../src/world/streetKit';
import {hashOf} from '../../src/world/houseModels';
import type {StreetLayout} from '../../src/world/streetscape';
import type {TownBuilding,TownWall} from '../../src/world/townscape';

/** A building `length` by `depth` metres whose front (along x, at z=0) faces +z. */
function plot(id:string,length:number,depth:number,over:Partial<TownBuilding>={}):TownBuilding{
  const ring=[{x:0,z:0},{x:length,z:0},{x:length,z:-depth},{x:0,z:-depth}];
  const outs=[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}];
  const shop=over.use==='shop';
  const walls:TownWall[]=ring.map((a,i)=>({a,b:ring[(i+1)%4]!,out:outs[i]!,facesRoad:i===0,shopfront:shop&&i===0,front:i===0}));
  return {id,use:'residential',ring,walls,height:7,levels:2,palette:'red-brick',fascia:'#000',roof:'pitched',detail:'full',roofColour:'slate',doorColour:'#000',y:0,...over};
}
const layout=(buildings:TownBuilding[],areas:StreetLayout['town'] extends infer T?T extends {areas:infer A}?A:never:never=[] as never):StreetLayout=>
  ({houses:[],strips:[],pads:[],lamps:[],trees:[],items:[],bins:[],drains:[],cars:[],colliders:[],town:{buildings,areas,busStops:[],obelisks:[]}});
const models=(plan:ReturnType<typeof planStreetKit>)=>plan.placements.map(p=>p.model).sort();
/** The first id with this prefix whose hash meets the test (choices come from the id). */
const idWhere=(prefix:string,test:(h:number,id:string)=>boolean)=>{for(let i=0;;i++){const id=`${prefix}${i}`;if(test(hashOf(id),id))return id}};

const files=new Set(Object.keys(import.meta.glob('../../public/assets/licensed/london-starter/*',{query:'?url'})).map(k=>k.split('/').pop()!));

describe('the street kit: pub, restaurant, Victorian row and pavement furniture',()=>{
  it('a mapped pub becomes the corner pub, fitted to its plot, with a bench outside',()=>{
    const plan=planStreetKit(layout([plot('p',6,8,{use:'shop',name:'The Red Lion'})]));
    expect(plan.replaced.has('p')).toBe(true);
    expect(models(plan)).toEqual(['bench','corner-pub']);
    const pub=plan.placements.find(p=>p.model==='corner-pub')!;
    expect(pub.x).toBeCloseTo(3);expect(pub.z).toBeCloseTo(0);expect(pub.out).toEqual({x:0,z:1});
    expect(pub.sx*KIT['corner-pub'].width).toBeCloseTo(6);
    expect(pub.sz*KIT['corner-pub'].depth).toBeCloseTo(8);
  });

  it('a mapped place to eat becomes the restaurant, with a table, two chairs and a board outside',()=>{
    const plan=planStreetKit(layout([plot('r',6,8,{use:'shop',name:'Luigi Pizza'})]));
    expect(plan.replaced.has('r')).toBe(true);
    expect(models(plan)).toEqual(['a-board','cafe-chair','cafe-chair','cafe-table','restaurant']);
    for(const p of plan.placements.filter(p=>p.model!=='restaurant'))expect(p.z).toBeGreaterThan(.5);
  });

  it('a shop too large for either keeps its own front, with at most pavement furniture outside',()=>{
    const plan=planStreetKit(layout([plot('big',20,8,{use:'shop',name:'The Crown'})]));
    expect(plan.replaced.size).toBe(0);
    expect(plan.placements.some(p=>/pub|restaurant|house/.test(p.model))).toBe(false);
  });

  it('nothing stands in, or pokes into, a carriageway',()=>{
    const road=(_x:number,z:number)=>z>.2?{kind:'carriageway',height:0}:{kind:'footway',height:.1};
    const plan=planStreetKit(layout([plot('r',6,8,{use:'shop',name:'Luigi Pizza'})]),road);
    expect(models(plan)).toEqual(['restaurant']);
  });

  it('furniture stands on the footway it is on',()=>{
    const plan=planStreetKit(layout([plot('r',6,8,{use:'shop',name:'Luigi Pizza'})]),()=>({kind:'footway',height:.12}));
    for(const p of plan.placements.filter(p=>p.model!=='restaurant'))expect(p.y).toBe(.12);
  });

  it('about one home plot in thirty is a Victorian row; the rest are left for the terraced houses',()=>{
    const yes=idWhere('h',h=>h%30===0),no=idWhere('h',h=>h%30!==0);
    const plan=planStreetKit(layout([plot(yes,15.6,9),plot(no,15.6,9)]));
    expect([...plan.replaced]).toEqual([yes]);
    expect(models(plan)).toEqual(['victorian-house','victorian-house','victorian-house']);
    expect(plan.placements.map(p=>p.x)).toEqual([2.6,7.8,13].map(x=>expect.closeTo(x,5)));
    expect(planStreetKit(layout([plot(yes,15.6,9)]),undefined,true).replaced.size).toBe(0);
  });

  it('a park with the room gets a swing, a seesaw and a bench; a paved square gets stalls',()=>{
    const square=(x:number,size:number)=>[{x,z:0},{x:x+size,z:0},{x:x+size,z:size},{x,z:size}];
    const plan=planStreetKit(layout([],[{kind:'green',polygon:square(0,30)},{kind:'street',polygon:square(100,20)},{kind:'green',polygon:square(200,10)}] as never));
    expect(models(plan)).toEqual(['bench','market-stall','market-stall','seesaw','swing']);
  });

  it('the same place always gets the same kit, and none without a mapped town',()=>{
    const make=()=>planStreetKit(layout([plot('a',6,8,{use:'shop'}),plot('b',6,8,{use:'shop'}),plot('c',9,8,{use:'shop'})]));
    expect(make().placements).toEqual(make().placements);
    expect(planStreetKit(null).placements).toHaveLength(0);
  });

  it('every model, and its smaller copy for a phone, is in the private asset folder',()=>{
    for(const id of Object.keys(KIT) as KitId[])for(const lite of [false,true])expect(files.has(kitUrl(id,lite).split('/').pop()!),`${id} ${lite}`).toBe(true);
    // (And the tiling pictures the full copies use.)
    for(const tile of ['surface-london-stock','surface-slate','trim-stone'])expect(files.has(kitTileUrl(tile).split('/').pop()!),tile).toBe(true);
  });
});

it('the kit is seen from both sides: a restaurant\'s awning is one sheet, and a driver looks at its top',()=>{
  const kit=Object.assign(Object.create(StreetKit.prototype) as object,{scene:new Scene(new NullEngine()),tiles:new Map()}) as unknown as StreetKit;
  for(const m of kit.materials().values())expect(m.backFaceCulling).toBe(false);
});
