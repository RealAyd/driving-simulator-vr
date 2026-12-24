import {describe,expect,it} from 'vitest';
import {HOUSE_MODELS,HOUSE_MODELS_ON_A_PHONE,housePackUrl,housePictureFile,houseShapeFile,planHouseModels} from '../../src/world/houseModels';
import {unseal} from '../../src/assets/sealedPack';
import type {StreetLayout} from '../../src/world/streetscape';
import type {TownBuilding,TownWall} from '../../src/world/townscape';

/** A home `length` by `depth` metres whose front (along x, at z=0) faces +z. */
function home(id:string,length:number,depth:number,over:Partial<TownBuilding>={}):TownBuilding{
  const ring=[{x:0,z:0},{x:length,z:0},{x:length,z:-depth},{x:0,z:-depth}];
  const outs=[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}];
  const walls:TownWall[]=ring.map((a,i)=>({a,b:ring[(i+1)%4]!,out:outs[i]!,facesRoad:i===0,shopfront:false,front:i===0}));
  return {id,use:'residential',ring,walls,height:7,levels:2,palette:'red-brick',fascia:'#000',roof:'pitched',detail:'full',roofColour:'slate',doorColour:'#000',y:0,...over};
}
const layout=(buildings:TownBuilding[]):StreetLayout=>({houses:[],strips:[],pads:[],lamps:[],trees:[],items:[],bins:[],drains:[],cars:[],colliders:[],town:{buildings,areas:[],busStops:[],obelisks:[]}});

// The sealed packs, as data URLs (so they can be opened without Node APIs).
const packs=import.meta.glob('/public/assets/licensed/terraces/*.pack',{query:'?inline',import:'default',eager:true}) as Record<string,string>;
const filesIn=(url:string)=>{
  const data=packs[`/public/${url}`];
  if(!data)return null;
  const raw=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return unseal(bytes);
};

describe('house models in place of drawn homes',()=>{
  it('a mapped home that is a plain rectangle becomes one house, fitted to its plot and facing the street',()=>{
    const plan=planHouseModels(layout([home('a',6,8)]),12);
    expect(plan.replaced.has('a')).toBe(true);
    expect(plan.placements).toHaveLength(1);
    const p=plan.placements[0]!,model=HOUSE_MODELS[p.model]!;
    expect(p.x).toBeCloseTo(3);expect(p.z).toBeCloseTo(0);
    expect(p.out).toEqual({x:0,z:1});
    expect(p.sx*model.width).toBeCloseTo(6);
    expect(p.sz*(model.front-model.back)).toBeCloseTo(8);
  });

  it('a long front is a row of houses of one model, in mirrored pairs',()=>{
    const plan=planHouseModels(layout([home('row',22.4,8)]),12);
    expect(plan.placements).toHaveLength(4);
    expect(new Set(plan.placements.map(p=>p.model)).size).toBe(1);
    expect(plan.placements.map(p=>p.x)).toEqual([2.8,8.4,14,19.6].map(x=>expect.closeTo(x,5)));
    expect(plan.placements.map(p=>p.mirrored)).toEqual(plan.placements[0]!.mirrored?[true,false,true,false]:[false,true,false,true]);
  });

  it('keeps the drawn building for anything a house does not fit',()=>{
    const lShape=home('l',6,8);lShape.ring.push({x:-1,z:-4});
    const noFront=home('nf',6,8);noFront.walls.forEach(w=>{w.front=false});
    const kept=[home('shop',6,8,{use:'shop'}),home('tall',6,8,{levels:5}),home('shed',6,3),home('narrow',3,8),lShape,noFront];
    const plan=planHouseModels(layout(kept),12);
    expect(plan.placements).toHaveLength(0);
    expect(plan.replaced.size).toBe(0);
  });

  it('replaces nothing when the models did not load',()=>{
    expect(planHouseModels(layout([home('a',6,8)]),0).placements).toHaveLength(0);
    expect(planHouseModels(null,12).placements).toHaveLength(0);
  });

  it('the same home gets the same house every time',()=>{
    const a=planHouseModels(layout([home('a',6,8),home('b',6,8)]),12),b=planHouseModels(layout([home('a',6,8),home('b',6,8)]),12);
    expect(a.placements).toEqual(b.placements);
  });

  it('every model has its shape and picture in the sealed pack (a phone its smaller ones): never as plain files',()=>{
    for(const lite of [false,true]){
      const files=filesIn(housePackUrl(lite));
      expect(files,`pack ${lite}`).not.toBeNull();
      const byName=new Map(files!.map(f=>[f.name,f]));
      (lite?HOUSE_MODELS.slice(0,HOUSE_MODELS_ON_A_PHONE):HOUSE_MODELS).forEach(m=>{
        const shape=byName.get(houseShapeFile(m.id)),picture=byName.get(housePictureFile(m.id,lite));
        // (A GLB starts "glTF"; a WebP "RIFF".)
        expect(String.fromCharCode(...(shape?.bytes.subarray(0,4)??[])),m.id).toBe('glTF');
        expect(String.fromCharCode(...(picture?.bytes.subarray(0,4)??[])),m.id).toBe('RIFF');
      });
    }
    // Nothing but the packs in the folder, and a pack is not readable as it is.
    const all=Object.keys(import.meta.glob('/public/assets/licensed/terraces/*',{query:'?url'}));
    expect(all.every(f=>f.endsWith('.pack')),all.join()).toBe(true);
    const sealed=packs['/public/assets/licensed/terraces/terraces.pack']!;
    expect(atob(sealed.slice(sealed.indexOf(',')+1,sealed.indexOf(',')+4001))).not.toMatch(/glTF|RIFF|terrace/);
  });
});
