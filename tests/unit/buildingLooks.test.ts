import {describe,expect,it} from 'vitest';
import {parseLocation,type Building,type Vec2} from '../../src/contracts';
import {layoutTownscape,thinCarParks,type TownBuilding} from '../../src/world/townscape';
import {rightBuildings,type Landmarks} from '../../src/world/rightBuildings';
import {planChurch} from '../../src/world/churches';
import {boundaryGeometry,buildingGeometry,parkedFootprints,shadeSize,type Geometry} from '../../src/world/streetscapeMesh';
import {CAR_MODELS,fewerParked,parkedSize,type CarModelId} from '../../src/assets/carSpecs';
import {shopfrontVariant} from '../../src/assets/ukShopfronts';
import {REGIONS,type RegionName} from '../../src/world/sceneryTextures';
import {areaOf,insidePolygon,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {centralReservations,inTheMiddle} from '../../src/world/dualCarriageway';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {convexPieces,sharedArea} from '../../src/world/polygons';
import {layoutSignage} from '../../src/world/signage';
import {bayArrows,baysOf} from '../../src/world/carParks';
import {tallThings} from '../../src/decision/framing';
import {groundPieces} from '../../src/world/groundAreas';
import {farShape,loneTrees,nearShape,woodFloors,woodOf} from '../../src/world/trees';
import {locationFromMap} from '../../src/generator/area';
import landmarks from '../../content/landmarks.json';

const box=(x0:number,x1:number,z0:number,z1:number)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
type Rough=Partial<Building>&{id:string;footprint:Vec2[]};
/** A street along x (its pavement's back at z = -5), with these buildings beside it. */
const place=(buildings:Rough[],more:Record<string,unknown>={})=>parseLocation({schemaVersion:1,id:'looks',name:'Looks',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
  roads:[{id:'street',name:'Mill Lane',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2}],
  buildings:buildings.map(b=>({height:6,use:'residential',levels:2,...b})),spawn:{position:{x:-190,z:1.5},headingDeg:90,roadId:'street'},...more});
const known=(k:Partial<Landmarks>={}):Landmarks=>({churches:[],structures:{},towers:{},...k});
const righted=(buildings:Rough[],k:Landmarks|null=null)=>{const l=place(buildings);rightBuildings(l,k);return l.buildings};
const drawn=(l:ReturnType<typeof place>)=>layoutTownscape(l)!.town!.buildings;
/** The faces drawn with one region of the detail sheet: the corners of each. */
const facesOf=(g:Geometry,region:RegionName)=>{
  const r=REGIONS[region],out:number[][][]=[];
  for(let i=0;i<g.indices.length;i+=3){
    const v=[0,1,2].map(k=>g.indices[i+k]!);
    if(v.every(k=>g.uvs[k*2]!>=r.u0-1e-6&&g.uvs[k*2]!<=r.u1+1e-6&&g.uvs[k*2+1]!>=r.v0-1e-6&&g.uvs[k*2+1]!<=r.v1+1e-6))out.push(v.map(k=>[g.positions[k*3]!,g.positions[k*3+1]!,g.positions[k*3+2]!]));
  }
  return out;
};
const heights=(g:Geometry)=>g.positions.filter((_,i)=>i%3===1);

describe('shop doorways',()=>{
  it('are open: no wall stands between the pavement and the door',()=>{
    for(const palette of ['red-brick','render-white'] as const)for(const width of [3,5.5,23]){
      const t={...drawn(place([{id:`shop-${width}`,use:'shop',levels:2,footprint:box(0,width,-15,-5)}]))[0]!,palette};
      const w=t.walls.find(w=>w.shopfront)!,g=buildingGeometry(t),wall=palette==='red-brick'?g.brick:g.detail;
      const units=Math.max(1,Math.round(width/5.5));
      // (Each door's middle, seen from the street: does any face in the wall's own plane cover it?)
      for(let k=0;k<units;k++){
        const v=shopfrontVariant(t.id,k,width/units),along=v.doorSide==='left'?k*width/units+.85:(k+1)*width/units-.85;
        const p={x:w.a.x+(w.b.x-w.a.x)*along/width,y:t.y+1.2};
        let covered=0;
        for(let i=0;i<wall.indices.length;i+=3){
          const q=[0,1,2].map(n=>{const j=wall.indices[i+n]!*3;return {x:wall.positions[j]!,z:wall.positions[j+1]!,d:wall.positions[j+2]!}});
          if(q.some(c=>Math.abs(c.d- -5)>.001))continue;
          const s=q.map((a,n)=>{const b=q[(n+1)%3]!;return (b.x-a.x)*(p.y-a.z)-(b.z-a.z)*(p.x-a.x)});
          if(s.every(c=>c>0)||s.every(c=>c<0))covered++;
        }
        expect(g.detail.positions.some((d,i)=>i%3===2&&d<-5-.05&&d>-5.4&&Math.abs(g.detail.positions[i-2]!-p.x)<.6),'a door behind it').toBe(true);
        expect(covered,`${palette} ${width} m, door ${k}`).toBe(0);
      }
    }
  });
});

describe('the shade under a parked car',()=>{
  it('stays inside the car as it is drawn, for every model',()=>{
    for(const model of Object.keys(CAR_MODELS) as CarModelId[]){
      const size=parkedSize(CAR_MODELS[model]),shade=shadeSize(parkedFootprints([{model,x:0,y:0,z:0,heading:0}])[0]!);
      expect(shade.length,model).toBeLessThanOrEqual(size.length-.4);expect(shade.width,model).toBeLessThanOrEqual(size.width-.24);
    }
  });
});

describe('homes on paved ground',()=>{
  const homes=Array.from({length:12},(_,i)=>({id:`home-${i}`,footprint:box(-90+i*15,-79+i*15,-19,-11)}));
  const front=(kind:string)=>layoutTownscape(place(homes,{areas:[{kind,polygon:box(-100,0,-12,-4)}]}))!;
  it('have no path, drive, car or garden wall on it, and those beside them keep theirs',()=>{
    for(const kind of ['paved','yard','parking','street']){
      const l=front(kind),west=(x:number)=>x<-3;
      expect(l.pads.filter(p=>west(p.corners[0].x))).toEqual([]);
      expect(l.cars.filter(c=>c.id.startsWith('drive-car')&&west(c.x))).toEqual([]);
      expect(l.strips.filter(s=>west(s.a.x)&&west(s.b.x))).toEqual([]);
      expect(l.pads.filter(p=>p.kind==='path'&&!west(p.corners[0].x)).length,kind).toBeGreaterThan(3);
    }
    expect(front('garden').pads.filter(p=>p.corners[0].x<-3).length).toBeGreaterThan(3);
  });
});

describe('churches',()=>{
  const k=known({churches:['1 2','3'],towers:{'osm-1':83}});
  it('are what the map says, whatever the file had them as, with no shop sign',()=>{
    const [a,b,c]=righted([{id:'osm-1',use:'shop',business:'shop',footprint:box(0,60,-40,-16)},{id:'osm-2-b',footprint:box(80,95,-30,-20)},{id:'osm-4',footprint:box(120,130,-30,-20)}],k);
    expect([a!.use,b!.use,c!.use]).toEqual(['church','church','residential']);
    expect(a!.business).toBeUndefined();expect(a!.towerHeight).toBe(83);
  });
  it('the list names the places the faults were seen',()=>{
    const ids=new Set(landmarks.churches.flatMap(l=>l.split(' ')));
    for(const id of ['89408633','27065040','139440590','321090674'])expect(ids.has(id),id).toBe(true);
    expect(landmarks.structures['osm-770697752']).toEqual(['chimney',86]);
  });
  const church=(ring:Vec2[],over:Partial<Building>={})=>planChurch({id:'osm-9',name:'St Mary',height:12,heightSource:'reference-estimated',...over},ring);
  it('have a steep roof along the nave, and a tower at the west end when they are tall enough',()=>{
    const p=church(box(0,34,-12,0)),nave=p.roofs[0]!;
    expect(Math.abs(nave.along.x)).toBeCloseTo(1);
    expect((nave.ridge-nave.eaves)/nave.wide).toBeGreaterThan(.9);
    expect(p.tower!.c.x).toBeLessThan(6);expect(p.tower!.height+p.tower!.spire).toBeGreaterThan(nave.ridge+3);
    expect(p.door!.out.x).toBeCloseTo(-1);
    expect(church(box(0,14,-8,0),{height:6}).tower).toBeUndefined();
    const tall=church(box(0,34,-12,0),{towerHeight:83}).tower!;expect(tall.height+tall.spire).toBeCloseTo(83);
  });
  it('a cross-shaped one has transepts under roofs of their own',()=>{
    const cross=[{x:0,z:-4},{x:20,z:-4},{x:20,z:-12},{x:28,z:-12},{x:28,z:-4},{x:40,z:-4},{x:40,z:4},{x:28,z:4},{x:28,z:12},{x:20,z:12},{x:20,z:4},{x:0,z:4}];
    const p=church(cross),across=p.roofs.filter(r=>Math.abs(r.along.z)>.9);
    expect(across).toHaveLength(2);
    expect(p.flat).toBe(false);
  });
  it('a chapel has no tower and a mosque no steep roof',()=>{
    expect(church(box(0,34,-12,0),{name:'Methodist Church'}).tower).toBeUndefined();
    const m=church(box(0,24,-18,0),{name:'Jamia Masjid'});
    expect(m.roofs).toEqual([]);expect(m.dome).toBeDefined();
  });
  it('are drawn with no house windows, shop windows or house doors',()=>{
    const l=place([{id:'osm-1',use:'shop',name:'St Botolph',footprint:box(0,60,-40,-16)}]);rightBuildings(l,k);
    const g=buildingGeometry(drawn(l)[0]!);
    for(const r of ['window','door','shelves','rail'] as const)expect(facesOf(g.detail,r),r).toEqual([]);
    expect(Math.max(...heights(g.brick),...heights(g.detail))).toBeGreaterThan(80);
    expect(g.roof.indices.length).toBeGreaterThan(0);
  });
});

describe('chimneys, tanks, monuments and castle towers',()=>{
  it('have no windows, doors or storeys, and stand as tall as the map says',()=>{
    for(const kind of ['chimney','tank','silo','column','masonry']){
      const l=place([{id:'osm-7',levels:29,height:20,footprint:box(0,9,-24,-15)}]);rightBuildings(l,known({structures:{'osm-7':[kind,40]}}));
      const t=drawn(l)[0]!;
      expect(t.structure).toBe(kind);expect(t.walls.some(w=>w.front||w.shopfront)).toBe(false);
      const g=buildingGeometry(t);
      for(const r of ['window','door'] as const)expect(facesOf(g.detail,r),`${kind} ${r}`).toEqual([]);
      expect(Math.max(...heights(g.brick),...heights(g.detail)),kind).toBeGreaterThan(39);
      expect(Math.max(...heights(g.brick),...heights(g.detail)),kind).toBeLessThan(42);
    }
  });
  it('a chimney is round and narrows to the top',()=>{
    const t={...drawn(place([{id:'osm-7',footprint:box(0,9,-24,-15)}]))[0]!,structure:'chimney',height:80} as TownBuilding,p=buildingGeometry(t).brick.positions;
    const reach=(low:number,high:number)=>{const out=[];for(let i=0;i<p.length;i+=3)if(p[i+1]!>=low&&p[i+1]!<=high)out.push(Math.hypot(p[i]!-4.5,p[i+2]!+19.5));return out};
    const foot=reach(-1,0),head=reach(79,81);
    expect(Math.max(...foot)-Math.min(...foot)).toBeLessThan(.01);expect(Math.max(...head)).toBeLessThan(Math.min(...foot)*.8);
  });
});

describe('houses a slip made into towers',()=>{
  const row=Array.from({length:6},(_,i)=>({id:`row-${i}`,footprint:box(20+i*8,28+i*8,-20,-10)}));
  it('are two storeys again',()=>{
    const [a,b]=righted([{id:'osm-1',levels:20,height:60,heightSource:'map-levels',footprint:box(0,9,-20,-10)},{id:'osm-2',levels:7,height:22.4,heightSource:'reference-estimated',footprint:box(-20,-12,-20,-12)},...row]);
    for(const x of [a!,b!]){expect(x.levels).toBe(2);expect(x.height).toBeLessThan(8)}
  });
  it('but a real block, a piece of one, and a tall town house the map vouches for stay',()=>{
    const kept=righted([{id:'osm-1',levels:12,height:37,heightSource:'map-levels',footprint:box(0,18,-40,-20)},{id:'osm-2',levels:12,height:37,heightSource:'map-levels',footprint:box(18,26,-34,-24)},
      {id:'osm-3',levels:4,height:13.4,heightSource:'map-levels',footprint:box(60,65,-20,-10)}]);
    expect(kept.map(b=>b.levels)).toEqual([12,12,4]);
  });
  it('a small block with only a measured height, among houses, is four storeys at most',()=>{
    expect(righted([{id:'osm-1',levels:10,height:30,heightSource:'reference-estimated',footprint:box(0,14,-24,-10)},...row])[0]!.levels).toBe(4);
  });
});

describe('two buildings on the same ground',()=>{
  const ids=(b:Building[])=>b.map(x=>x.id).sort();
  it('a block goes when what is in it is mapped, and what is in a corner of it goes into it',()=>{
    const homes=Array.from({length:5},(_,i)=>({id:`h${i}`,footprint:box(i*8,i*8+8,-20,-10)}));
    expect(ids(righted([{id:'block',use:'other',footprint:box(0,40,-20,-10)},...homes]))).toEqual(['h0','h1','h2','h3','h4']);
    const [mall]=righted([{id:'mall',use:'other',footprint:box(0,60,-60,-10)},{id:'unit',use:'shop',name:'Boots',business:'pharmacy',footprint:box(0,10,-20,-10)}]);
    expect(mall).toMatchObject({id:'mall',use:'shop',name:'Boots',business:'pharmacy'});
  });
  it('one that runs into its neighbour stops at its wall',()=>{
    const out=righted([{id:'a',footprint:box(0,20,-22,-10)},{id:'b',footprint:box(14,26,-20,-10)}]),[a,b]=out.map(x=>x.footprint);
    expect(out).toHaveLength(2);
    expect(sharedArea(convexPieces(a!),convexPieces(b!))).toBeLessThan(.1);
    expect(areaOf(b!)).toBeCloseTo(60);
  });
  it('a tower on a lower block stays, and so does a church',()=>{
    expect(righted([{id:'low',height:6,footprint:box(0,40,-40,-10)},{id:'high',height:30,levels:9,heightSource:'map-levels',footprint:box(5,25,-30,-15)}])).toHaveLength(2);
    expect(ids(righted([{id:'osm-1',footprint:box(0,40,-40,-10)},{id:'osm-3',footprint:box(5,25,-30,-15)}],known({churches:['3']})))).toEqual(['osm-1','osm-3']);
  });
});

describe('the shop at a petrol station',()=>{
  const station=(shop:Partial<Building>,others:Rough[]=[])=>drawn(place([{id:'shop',use:'shop',levels:3,height:9.6,footprint:box(0,12,-24,-14),...shop},...others],
    {furniture:[{kind:'fuel-station',position:{x:6,z:-10},facingDeg:180}]})).find(t=>t.id==='shop')!;
  it('is one storey under a flat roof',()=>{
    const t=station({});
    expect(t).toMatchObject({levels:1,roof:'flat'});expect(t.height).toBeLessThan(5);
    expect(facesOf(buildingGeometry(t).detail,'window').flat().every(p=>p[1]!<3)).toBe(true);
  });
  it('stands on a forecourt that reaches its road, not on grass, and once',()=>{
    const pump=(x:number)=>({kind:'fuel-station',position:{x,z:-18},facingDeg:180});
    const l=place([],{furniture:[pump(6),pump(9)]});rightBuildings(l,null);
    expect(l.furniture).toHaveLength(1);
    expect(l.areas).toHaveLength(1);
    for(const p of [{x:0,z:-21},{x:12,z:-15},{x:6,z:-5.3},{x:6,z:-28}])expect(insidePolygon(p,l.areas[0]!.polygon),JSON.stringify(p)).toBe(true);
    const paved=place([],{furniture:[pump(6)],areas:[{kind:'yard',polygon:box(-20,30,-40,-4)}]});rightBuildings(paved,null);
    expect(paved.areas).toHaveLength(1);
  });
  it('unless the map gives its storeys, or it is one of a row',()=>{
    expect(station({heightSource:'map-levels'}).levels).toBe(3);
    expect(station({},[{id:'next',footprint:box(12,20,-24,-14)}]).levels).toBeGreaterThan(1);
  });
});

it('a store only measured is no taller than a store',()=>{
  const l=place([{id:'store',use:'shop',levels:7,height:21.6,heightSource:'reference-estimated',footprint:box(0,40,-60,-30)}]),t=drawn(l)[0]!;
  expect(t.store).toBe(true);expect(t.height).toBeLessThanOrEqual(10);
});

describe('the area builder (buildCentre.js)',()=>{
  it('reads what a building is from every tag that says so',()=>{
    // A street, and one 12 m square building beside it.
    const at=(x:number,z:number)=>`lat="${51.5-z/111320}" lon="${x/(111320*Math.cos(51.5*Math.PI/180))}"`;
    const use=(tags:Record<string,string>)=>{
      const nodes=[[-100,0],[100,0],[0,20],[12,20],[12,32],[0,32]].map(([x,z],i)=>`<node id="${i+1}" ${at(x!,z!)}/>`).join('');
      const xml=`<osm>${nodes}<way id="1"><nd ref="1"/><nd ref="2"/><tag k="highway" v="residential"/><tag k="name" v="Mill Lane"/></way>
        <way id="2">${[3,4,5,6,3].map(n=>`<nd ref="${n}"/>`).join('')}${Object.entries(tags).map(([k,v])=>`<tag k="${k}" v="${v}"/>`).join('')}</way></osm>`;
      const place=locationFromMap({label:'Test',lat:51.5,lon:0},xml,180).location as {buildings:Building[]};
      return place.buildings.find(b=>b.id==='osm-2')!;
    };
    for(const tags of [{building:'church'},{building:'cathedral'},{building:'yes',amenity:'place_of_worship',name:'St Mary'}])expect(use(tags as Record<string,string>).use).toBe('church');
    expect(use({building:'house',amenity:'place_of_worship'}).use).toBe('residential');
    expect(use({building:'yes',man_made:'chimney',height:'60'})).toMatchObject({use:'structure',structure:'chimney',height:60});
    expect(use({building:'yes',historic:'castle'})).toMatchObject({use:'structure',structure:'masonry'});
    expect(use({building:'yes',historic:'memorial',name:'Memorial Hall'}).use).toBe('other');
  });

  it('keeps a crossing near the end of a road that only carries on there, and drops one in a junction',()=>{
    const at=(x:number,z:number)=>`lat="${51.5-z/111320}" lon="${x/(111320*Math.cos(51.5*Math.PI/180))}"`;
    const crossings=(where:number,side:boolean)=>{
      const nodes=[[-100,0],[0,0],[100,0],[0,80]].map(([x,z],i)=>`<node id="${i+1}" ${at(x!,z!)}/>`).join('');
      const way=(id:number,refs:number[],name:string)=>`<way id="${id}">${refs.map(n=>`<nd ref="${n}"/>`).join('')}<tag k="highway" v="tertiary"/><tag k="name" v="${name}"/></way>`;
      const xml=`<osm>${nodes}<node id="9" ${at(where,0)}><tag k="highway" v="crossing"/><tag k="crossing" v="traffic_signals"/></node>
        ${way(1,[1,2],'Mill Lane')}${way(2,[2,9,3],'Mill Lane')}${side?way(3,[2,4],'Hill Road'):''}</osm>`;
      return (locationFromMap({label:'Test',lat:51.5,lon:0},xml,180).location as {crossings:{id:string;roadId:string;along:number}[]}).crossings;
    };
    expect(crossings(1,false)).toMatchObject([{id:'signal-9',roadId:'mill-lane-2',along:1}]);
    expect(crossings(1,true)).toEqual([]);
    expect(crossings(40,true)).toHaveLength(1);
  });
});

const windowsOn=(t:TownBuilding,i:number)=>{
  const w=t.walls[i]!,g=buildingGeometry(t).detail;
  return facesOf(g,'window').filter(q=>q.every(p=>Math.abs((p[0]!-w.a.x)*w.out.x+(p[2]!-w.a.z)*w.out.z)<.1)).map(q=>Math.min(...q.map(p=>p[1]!)));
};
describe('windows',()=>{
  it('a wall of two metres or more has one on every floor',()=>{
    for(const wide of [2,2.6,3.5]){
      const t=drawn(place([{id:'narrow',use:'other',levels:3,height:9.6,footprint:box(0,wide,-14,-5)}]))[0]!;
      for(const i of [0,2]){const sills=windowsOn(t,i);expect(new Set(sills.map(y=>y.toFixed(1))).size,`${wide} m`).toBe(3)}
    }
  });
  it('a block of three storeys has them on every side, however far off; a low one and a thin tower do not',()=>{
    const far=(over:Partial<Building>)=>drawn(place([{id:'far',use:'civic',detail:'low',footprint:box(0,40,-120,-90),...over}]))[0]!;
    const seen=(t:TownBuilding)=>t.walls.filter((_,i)=>windowsOn(t,i).length>0).length;
    expect(seen(far({levels:4,height:12.6}))).toBe(4);
    expect(seen(far({levels:2,height:6.6}))).toBe(0);
    expect(seen(far({levels:9,height:28,footprint:box(0,6,-96,-90)}))).toBe(0);
  });
  it('a hotel or an old mill with a restaurant in it is no shed: storeys of windows over its way in, and its name',()=>{
    const l=place([{id:'mill',use:'shop',name:'The Village Hotel',levels:5,height:15.6,heightSource:'map-levels',footprint:box(0,40,-60,-30)}]),t=drawn(l)[0]!;
    expect(t.store).toBeUndefined();expect(t.entrance).toBe(true);expect(t.palette.startsWith('sheet')).toBe(false);
    const front=t.walls.findIndex(w=>w.front);
    expect(new Set(windowsOn(t,front).map(y=>y.toFixed(1))).size).toBe(5);
    expect(layoutSignage(l,layoutTownscape(l)).panels.some(p=>p.id==='board-mill')).toBe(true);
    // (Nor behind the way in and the name over it.)
    expect(facesOf(buildingGeometry(t).detail,'window').some(q=>q.every(p=>Math.abs(p[0]!-20)<3&&p[1]!<5.5&&p[2]!>-31))).toBe(false);
  });
});

describe('shop windows along a street',()=>{
  const row=(over:(i:number)=>Partial<Building>)=>drawn(place(Array.from({length:20},(_,i)=>({id:`shop-${i}`,use:'shop' as const,footprint:box(i*6,i*6+6,-15,-5),...over(i)}))));
  const look=(w:{display:string;flip:boolean;light:number})=>`${w.display} ${w.flip} ${w.light}`;
  it('no two neighbours are alike, and nobody knows their trade: they show different things',()=>{
    const shops=row(()=>({}));
    shops.forEach((t,i)=>{const n=shops[i+1];if(n)expect(t.windows!.some(a=>n.windows!.some(b=>a.display===b.display)),t.id).toBe(false)});
    // (And none claims a trade: blinds, posters, a plain window.)
    expect([...new Set(shops.flatMap(t=>t.windows!.map(w=>w.display)))].sort()).toEqual(['blinds','plain','posters']);
    const same=row(()=>({name:'Lush Hair Studio'}));
    same.forEach((t,i)=>{const n=same[i+1];if(n)expect(look(t.windows![0]!)).not.toBe(look(n.windows![0]!))});
  });
  it('show what the business sells',()=>{
    for(const [name,business,kind] of [['Lush Hair Studio',undefined,'salon'],['Bella',"hairdresser",'salon'],['mydentist',undefined,'office'],['Boots',undefined,'shelves'],['The Flower Shop',undefined,'produce'],['Vodafone',undefined,'screens'],['The Old Bank','pub','pub'],['The Garage','cafe','cafe'],['Smith & Sons','bank','bank'],[undefined,'post-office','bank']] as const)
      expect(row(()=>({name,...(business?{business}:{})}))[3]!.windows![0]!.display,name).toBe(kind);
  });
});

it('a chain\'s window is its trade\'s, whatever its building is called; lit after dark, it shows what is in it',()=>{
  const t=drawn(place([{id:'s',use:'shop',name:'Market House',brand:'Starbucks',footprint:box(0,11,-15,-5)}]))[0]!;
  expect(t.windows![0]!.display).toBe('cafe');
  let lit=0;
  for(let i=0;i<8;i++)lit+=facesOf(buildingGeometry({...t,id:`s${i}`}).lights,'cafe').length;
  expect(lit).toBeGreaterThan(8);
});

it('a drawn home under a pitched roof has a chimney',()=>{
  const t=drawn(place([{id:'home',roof:'pitched',footprint:box(0,9,-20,-10)}]))[0]!,g=buildingGeometry(t);
  expect(Math.max(...heights(g.brick))).toBeGreaterThan(Math.max(...heights(g.roof))+.8);
});

it('a bus stop mapped out in the pavement stands behind the kerb',()=>{
  const l=place([],{furniture:[{kind:'bus-stop',position:{x:0,z:-4.4},facingDeg:180,shelter:false}]});
  expect(Math.abs(layoutTownscape(l)!.town!.busStops[0]!.z)).toBeCloseTo(3.45,2);
});

it('a small shed among homes is brick, not steel',()=>{
  expect(drawn(place([{id:'osm-955371558',use:'utility',levels:1,height:3.6,footprint:box(0,12,-15,-10)}]))[0]!.palette).toMatch(/brick/);
});

describe('parked cars and what is built on a drive',()=>{
  const corners=(c:{model:CarModelId;x:number;z:number;heading:number})=>{
    const s=parkedSize(CAR_MODELS[c.model]),f={x:Math.sin(c.heading),z:-Math.cos(c.heading)};
    return [-.5,0,.5].flatMap(i=>[-.45,0,.45].map(j=>({x:c.x+f.x*i*s.length-f.z*j*s.width,z:c.z+f.z*i*s.length+f.x*j*s.width})));
  };
  it('a drive runs up to the house with nothing of it, nor of next door, in the way',()=>{
    // Pairs of homes, each with a wing mapped by itself in front of one end or the other, or a shed of next door's.
    const homes=Array.from({length:14},(_,i)=>({id:`home-${i}`,footprint:box(-170+i*24,-154+i*24,-26,-15)}));
    const wings=homes.flatMap((_,i)=>i%3===2?[]:[{id:`home-${i}-b`,use:'utility' as const,levels:1,height:2.6,footprint:i%3?box(-170+i*24,-167.6+i*24,-15,-12.2):box(-156.6+i*24,-151+i*24,-13,-10)}]);
    const l=place([...homes,...wings]);
    const out=layoutTownscape(l)!,cars=out.cars.filter(c=>c.id.startsWith('drive-car'));
    expect(cars.length).toBeGreaterThan(2);
    for(const c of cars)for(const p of corners(c))expect(l.buildings.find(b=>insidePolygon(p,b.footprint))?.id,`${c.id} at ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBeUndefined();
    for(const d of out.pads.filter(p=>p.kind==='drive')){
      const [a,b,,w]=d.corners as [Vec2,Vec2,Vec2,Vec2];
      for(let k=.1;k<.95;k+=.1)for(const m of [.05,.5,.95]){const p={x:a.x+(w.x-a.x)*k+(b.x-a.x)*m,z:a.z+(w.z-a.z)*k+(b.z-a.z)*m};expect(l.buildings.some(b=>insidePolygon(p,b.footprint)),`drive at ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBe(false)}
    }
  });
});

describe('a garden wall',()=>{
  it('never runs across the front of a shop or a wing that stands before the house',()=>{
    const homes=Array.from({length:14},(_,i)=>({id:`behind-${i}`,footprint:box(-170+i*24,-154+i*24,-26,-17)}));
    const shops=homes.map((_,i)=>({id:`before-${i}`,use:'shop' as const,footprint:box(-166+i*24,-158+i*24,-14,-9)}));
    const strips=(b:Rough[])=>layoutTownscape(place(b))!.strips,crosses=(s:{a:Vec2;b:Vec2})=>homes.some((_,i)=>Math.min(s.a.x,s.b.x)<-159.5+i*24&&Math.max(s.a.x,s.b.x)>-164.5+i*24);
    expect(strips(homes).some(crosses)).toBe(true);
    const left=strips([...homes,...shops]);
    expect(left.length).toBeGreaterThan(0);expect(left.filter(crosses)).toEqual([]);
  });
});

describe('garden sheds and garages',()=>{
  it('are no taller than one, whatever was measured over them',()=>{
    const shed=(id:string,side:number,more:Partial<Building>={})=>({id,use:'utility' as const,levels:1,height:10.9,heightSource:'reference-estimated' as const,footprint:box(0,side,-30-side,-30),...more});
    const tall=(b:Rough)=>righted([b])[0]!.height;
    expect(tall(shed('garden',4.4))).toBe(3.2);
    expect(tall(shed('workshop',11))).toBe(6);
    expect(tall(shed('low',4.4,{height:2.6}))).toBe(2.6);
    // What the map says itself, what has a name, and what is large enough to be that tall.
    expect(tall(shed('said',4.4,{heightSource:'map-levels'}))).toBe(10.9);
    expect(tall(shed('named',4.4,{name:'Practice tower'}))).toBe(10.9);
    expect(tall(shed('works',30))).toBe(10.9);
  });
});

/** The triangles of some faces that lie flat and face up, as outlines on the ground, with their height. */
const flatFaces=(g:Geometry)=>{
  const out:Array<{y:number;ring:Vec2[]}>=[];
  for(let i=0;i<g.indices.length;i+=3){
    const v=[0,1,2].map(k=>g.indices[i+k]!);
    if(v.every(k=>g.normals[k*3+1]!>.99))out.push({y:g.positions[v[0]!*3+1]!,ring:v.map(k=>({x:g.positions[k*3]!,z:g.positions[k*3+2]!}))});
  }
  return out;
};
describe('the foot of a shop door',()=>{
  it('is a step over the ground and the pavement, not the grass outside',()=>{
    const width=16.5,t=drawn(place([{id:'step',use:'shop',footprint:box(0,width,-15,-5)}]))[0]!,w=t.walls.find(w=>w.shopfront)!,low=flatFaces(buildingGeometry(t).detail).filter(f=>f.y<.5);
    for(let k=0;k<3;k++){
      const v=shopfrontVariant(t.id,k,width/3),s=v.doorSide==='left'?k*width/3+.85:(k+1)*width/3-.85,p={x:w.a.x+Math.sign(w.b.x-w.a.x)*s+.01,z:-5-v.recess/3};
      const floor=low.filter(f=>insidePolygon(p,f.ring));
      expect(floor,`door ${k}`).toHaveLength(1);
      expect(floor[0]!.y).toBeGreaterThan(.12);expect(floor[0]!.y).toBeLessThan(.2);
    }
  });
});

describe('a row of homes that is no plain rectangle',()=>{
  const l=[{x:0,z:-40},{x:36,z:-40},{x:36,z:-11},{x:27,z:-11},{x:27,z:-31},{x:0,z:-31}];
  it('has a slate or tiled roof, sloping up from every wall, with chimneys',()=>{
    const t=drawn(place([{id:'row',footprint:l}]))[0]!,g=buildingGeometry(t),eaves=t.y+t.height;
    expect(g.roof.indices.length).toBeGreaterThan(0);
    const ys=heights(g.roof);
    expect(Math.min(...ys)).toBeCloseTo(eaves);expect(Math.max(...ys)).toBeGreaterThan(eaves+1.5);
    // Its slopes and its top cover all of it, once.
    const cover=[...Array(g.roof.indices.length/3).keys()].map(i=>[0,1,2].map(k=>{const v=g.roof.indices[i*3+k]!;return {x:g.roof.positions[v*3]!,z:g.roof.positions[v*3+2]!}}));
    const top=flatFaces(g.detail).filter(f=>Math.abs(f.y-Math.max(...ys))<.01).map(f=>f.ring);
    expect([...cover,...top].reduce((s,r)=>s+areaOf(r),0)).toBeCloseTo(areaOf(l),0);
    expect(Math.max(...heights(g.brick))).toBeGreaterThan(Math.max(...ys)+.8);
  });
  it('has one past the small steps and rounded corners of its walls, with nothing open under it',()=>{
    const steps=[{x:0,z:-40},{x:0,z:-40},{x:36,z:-40},{x:36,z:-12},{x:35.8,z:-11.5},{x:35.5,z:-11.2},{x:35,z:-11},{x:27,z:-11},{x:27,z:-31},{x:13,z:-31},{x:13,z:-30.6},{x:0,z:-30.6}];
    const t=drawn(place([{id:'steps',footprint:steps}]))[0]!,g=buildingGeometry(t);
    expect(Math.max(...heights(g.roof))).toBeGreaterThan(t.y+t.height+1.5);
    const lid=flatFaces(g.detail).filter(f=>f.y>t.y+t.height-.1&&f.y<t.y+t.height);
    expect(lid.reduce((s,f)=>s+areaOf(f.ring),0)).toBeCloseTo(areaOf(steps),0);
  });
  it('keeps a flat one where it is a block of flats, or too thin for a slope',()=>{
    const roofs=(b:Rough)=>buildingGeometry(drawn(place([b]))[0]!).roof.indices.length;
    expect(roofs({id:'flats',levels:6,height:19.4,footprint:l})).toBe(0);
    expect(roofs({id:'thin',footprint:[{x:0,z:-13},{x:20,z:-13},{x:20,z:-11.4},{x:10,z:-11.2},{x:0,z:-11.4}]})).toBe(0);
  });
});

describe('the long walls of a store',()=>{
  const store=(id:string)=>drawn(place([{id,use:'shop',levels:1,height:8,footprint:box(-50,50,-70,-20)}]))[0]!;
  it('are broken up all along, whichever way they face',()=>{
    for(const id of ['a','b','c','d','e','f']){
      const t=store(id),d=buildingGeometry(t).detail;
      expect(t.store,id).toBe(true);
      // Each wall in stretches of eight metres: something stands on it in every one, below the band at the top.
      for(const w of t.walls){
        const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z),u={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len},on:number[]=[];
        for(let i=0;i<d.positions.length;i+=3){
          const p={x:d.positions[i]!-w.a.x,z:d.positions[i+2]!-w.a.z},off=p.x*w.out.x+p.z*w.out.z;
          if(off>.02&&off<.2&&d.positions[i+1]!<1)on.push(p.x*u.x+p.z*u.z);
        }
        for(let s=0;s+8<=len;s+=4)expect(on.some(x=>x>=s-.2&&x<=s+8.2),`${id}: ${s} m along a wall of ${len}`).toBe(true);
      }
    }
  });
  it('and those of an office far from the roads have windows',()=>{
    const t=drawn(place([{id:'office',use:'office',levels:2,height:6.6,detail:'low',footprint:box(-50,50,-170,-120)}]))[0]!,seen=facesOf(buildingGeometry(t).detail,'window');
    for(const z of [-170,-120])expect(seen.filter(f=>f.every(p=>Math.abs(p[2]!-z)<.1)).length).toBeGreaterThanOrEqual(40);
  });
});

describe('landmarks the map names only as a building',()=>{
  const said=(id:string,use:Building['use'],name:string)=>righted([{id,use,name,levels:4,height:13.4,footprint:box(0,16,-40,-14)}],landmarks as unknown as Landmarks)[0]!;
  it('the churches are churches and the castles are stone',()=>{
    for(const id of ['osm-146225005','ov-f6b4077e4e164c','osm-449885436','osm-789763912','osm-333894629'])expect(said(id,'shop','A church').use,id).toBe('church');
    for(const id of ['osm-1489254088','osm-606822665','osm-888484359'])expect(said(id,'residential','A castle').structure,id).toBe('masonry');
  });
});

describe('the long wall of a row of homes',()=>{
  it('has front doors along each street it stands on',()=>{
    const l=place([{id:'corner',footprint:[{x:0,z:-7},{x:22,z:-7},{x:22,z:-50},{x:14,z:-50},{x:14,z:-15},{x:0,z:-15}]}],{roads:[
      {id:'street',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},{id:'side',centreline:[{x:29,z:-4},{x:29,z:-90}],lanes:{count:2,width:3},pavementWidth:2}]});
    const doors=facesOf(buildingGeometry(drawn(l)[0]!).detail,'door');
    expect(doors.some(f=>f.every(p=>Math.abs(p[2]!+7)<.1))).toBe(true);expect(doors.some(f=>f.every(p=>Math.abs(p[0]!-22)<.1))).toBe(true);
  });
  it('has a gutter, pipes down it and a course between its floors, none across a window',()=>{
    const t=drawn(place([{id:'long',levels:3,height:10.4,footprint:[{x:0,z:-19},{x:41,z:-19},{x:41,z:-10},{x:20,z:-9.6},{x:0,z:-10}]}]))[0]!;
    for(const [i,w] of t.walls.entries()){
      const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z);
      if(len<14)continue;
      const d=buildingGeometry(t).detail,u={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len},boxes=[] as Array<{s0:number;s1:number;y0:number;y1:number}>;
      for(let k=0;k<d.positions.length;k+=12){
        const c=[0,3,6,9].map(n=>({s:(d.positions[k+n]!-w.a.x)*u.x+(d.positions[k+n+2]!-w.a.z)*u.z,y:d.positions[k+n+1]!,off:(d.positions[k+n]!-w.a.x)*w.out.x+(d.positions[k+n+2]!-w.a.z)*w.out.z}));
        if(c.every(p=>Math.abs(p.off-.1)<.005))boxes.push({s0:Math.min(...c.map(p=>p.s)),s1:Math.max(...c.map(p=>p.s)),y0:Math.min(...c.map(p=>p.y)),y1:Math.max(...c.map(p=>p.y))});
      }
      expect(boxes.length,`wall ${i}`).toBeGreaterThan(0);
      const panes=facesOf(d,'window').filter(f=>f.every(p=>Math.abs((p[0]!-w.a.x)*w.out.x+(p[2]!-w.a.z)*w.out.z)<.05)).map(f=>f.map(p=>(p[0]!-w.a.x)*u.x+(p[2]!-w.a.z)*u.z));
      for(const b of boxes)expect(panes.some(p=>Math.min(...p)<b.s1&&Math.max(...p)>b.s0),`pipe at ${b.s0.toFixed(1)} on wall ${i}`).toBe(false);
    }
  });
});

describe('the parked cars a phone draws',()=>{
  const cars=Array.from({length:400},(_,i)=>({id:i%5?`park-car-${i}`:`drive-car-${i}`,model:['van','small','saloon'][i%7%3]!,x:(i*37)%300,z:(i*53)%200}));
  it('are half of each square of a car park, and the same ones when a car elsewhere goes',()=>{
    const drawn=fewerParked(cars),square=(c:{x:number;z:number})=>`${Math.floor(c.x/100)},${Math.floor(c.z/100)}`;
    expect(drawn.filter(c=>c.id.startsWith('drive'))).toHaveLength(80);
    for(const k of new Set(cars.map(square)))expect(drawn.filter(c=>c.id.startsWith('park')&&square(c)===k).length).toBe(Math.floor(cars.filter(c=>c.id.startsWith('park')&&square(c)===k).length/2));
    for(const k of new Set(cars.map(square)))for(const m of ['van','small','saloon']){const of=(l:typeof cars)=>l.filter(c=>c.id.startsWith('park')&&square(c)===k&&c.model===m).length;expect(Math.abs(of(drawn)-of(cars)/2)).toBeLessThanOrEqual(.5)}
    expect(fewerParked(cars.slice(1)).map(c=>c.id)).toEqual(drawn.map(c=>c.id).filter(id=>id!=='drive-car-0'));
  });
  it('are the only ones that stop the learner: what is not drawn is not solid',()=>{
    const l=place([{id:'home',footprint:box(100,110,-20,-12)}],{areas:[{kind:'parking',polygon:box(-60,60,-60,-20)}]}),layout=layoutTownscape(l)!,ids=(list:ReadonlyArray<{id:string}>)=>list.map(c=>c.id).filter(id=>id.startsWith('park-car')).sort();
    const all=ids(layout.colliders),others=layout.colliders.filter(c=>!c.id.startsWith('park-car')).length;
    expect(all.length).toBeGreaterThan(5);expect(ids(layout.cars)).toEqual(all);
    thinCarParks(layout);
    expect(ids(layout.cars).length).toBeLessThan(all.length*.7);
    expect(ids(layout.colliders)).toEqual(ids(layout.cars));
    expect(layout.colliders.filter(c=>!c.id.startsWith('park-car'))).toHaveLength(others);
  });
});
it('a bus stop mapped on the road where a side road joins stands at the kerb, not in the side road (Colchester 2, Weir Lane)',()=>{
  const street={id:'street',name:'Mill Lane',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},side={...street,id:'side',name:'Weir Lane',centreline:[{x:0,z:0},{x:0,z:80}]};
  const l=place([],{roads:[street,side],furniture:[{kind:'bus-stop',position:{x:.9,z:.5},facingDeg:180,shelter:false}]}),{x,z}=layoutTownscape(l)!.town!.busStops[0]!;
  expect(surfaceAt(l,x,z)?.kind).not.toBe('carriageway');
  expect(Math.hypot(x,z)).toBeLessThan(12);
});

describe('things that stand on the road',()=>{
  it('a wall or hedge the map runs across a road stops at the back of each pavement',()=>{
    const l=place([{id:'far',footprint:box(-90,-80,-19,-11)}],{boundaries:[{kind:'wall',height:1.2,line:[{x:40,z:-20},{x:40,z:20}]},{kind:'hedge',height:1.4,line:[{x:60,z:-20},{x:60,z:-5.2}]},{kind:'wall',height:1,line:[{x:80,z:-2},{x:90,z:-2}]}]});
    const out=layoutTownscape(l)!,strips=out.strips.map(s=>[s.a,s.b]),length=(x:number)=>strips.filter(([a])=>Math.abs(a!.x-x)<.1).reduce((n,[a,b])=>n+Math.hypot(a!.x-b!.x,a!.z-b!.z),0);
    for(const [a,b] of strips)for(let k=0;k<=1;k+=.02)expect(surfaceAt(l,a!.x+(b!.x-a!.x)*k,a!.z+(b!.z-a!.z)*k)).toBeNull();
    // (Both its ends are left, the hedge up to the pavement is whole, and nothing of the wall along the road.)
    expect(length(40)).toBeGreaterThan(28);expect(length(60)).toBeCloseTo(14.8);expect(strips.filter(([a])=>a!.x>79)).toHaveLength(0);
    for(const c of out.colliders.filter(c=>c.id.startsWith('boundary')))expect(surfaceAt(l,c.position.x,c.position.z)?.kind).not.toBe('carriageway');
    expect(new Set(out.colliders.map(c=>c.id)).size).toBe(out.colliders.length);
  });
});

describe('a bus stop mapped where two roads meet',()=>{
  it('has its pole beside them, not on either',()=>{
    for(const at of [{x:40,z:-1},{x:41,z:-6},{x:38,z:1}]){
      const l=place([{id:'far',footprint:box(-90,-80,-19,-11)}],{furniture:[{kind:'bus-stop',position:at,facingDeg:0}],roads:[
        {id:'street',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},{id:'other',centreline:[{x:20,z:-7},{x:60,z:-6}],lanes:{count:2,width:3.5},pavementWidth:0}]});
      const stop=layoutTownscape(l)!.town!.busStops[0]!;
      expect(surfaceAt(l,stop.x,stop.z)?.kind,`${at.x},${at.z}`).not.toBe('carriageway');
      expect(Math.hypot(stop.x-at.x,stop.z-at.z)).toBeLessThan(14);
    }
  });
});

describe('petrol stations',()=>{
  const station=(at:Vec2)=>({furniture:[{kind:'fuel-station',position:at,facingDeg:180,name:'Shell'}]});
  const canopies=(buildings:Rough[],more:Record<string,unknown>)=>{const l=place(buildings,more);rightBuildings(l,null);return {l,s:layoutSignage(l,layoutTownscape(l)!)}};
  it('stands where it is mapped when it fits, and beside the building its point is in when it does not',()=>{
    expect(canopies([],station({x:0,z:-15})).s.canopies.map(c=>[c.x,c.z,c.length])).toEqual([[0,-15,14]]);
    // (A shop 24 m wide and 20 deep round the point: none of the near places is free of it.)
    const {l,s}=canopies([{id:'kiosk',use:'shop',name:'Shell Shop',footprint:box(-13,11,-33,-6)}],station({x:0,z:-15}));
    expect(s.canopies).toHaveLength(1);
    const c=s.canopies[0]!,under:Vec2[]=[-1,0,1].flatMap(a=>[-1,0,1].map(k=>({x:c.x+c.axis.x*a*c.length/2+c.away.x*k*c.width/2,z:c.z+c.axis.z*a*c.length/2+c.away.z*k*c.width/2})));
    for(const p of under){
      expect(l.buildings.some(b=>insidePolygon(p,b.footprint))).toBe(false);expect(surfaceAt(l,p.x,p.z)).toBeNull();
      // And it is no lawn there.
      expect(l.areas.some(a=>a.kind==='access'&&insidePolygon({x:p.x*.99+c.x*.01,z:p.z*.99+c.z*.01},a.polygon))).toBe(true);
    }
    expect(s.panels.some(p=>p.id.endsWith('totem'))).toBe(true);
  });
  it('leaves nothing solid where its price board is taken out of the way of the route\'s people',()=>{
    const at=station({x:0,z:-15}),board=canopies([],at).s.colliders.find(c=>c.id.endsWith('totem'))!;
    const {x,z}=board.position,s=canopies([],{...at,gather:{at:[],clear:[[{x:x-8,z},{x:x+8,z}]],driven:[]}}).s;
    expect(s.panels.some(p=>p.id.endsWith('totem'))).toBe(false);
    expect(s.colliders.some(c=>c.id.endsWith('totem'))).toBe(false);
  });
  it('keeps off a lawn where there is hard ground too',()=>{
    const kiosk:Rough={id:'kiosk',use:'shop',footprint:box(-10,9,-40,-6)};
    const {s}=canopies([kiosk],{...station({x:0,z:-15}),areas:[{kind:'paved',polygon:box(-40,-9,-34,-5)}]});
    expect(canopies([kiosk],station({x:0,z:-15})).s.canopies[0]!.x).toBeGreaterThan(12);
    expect(s.canopies[0]!.x).toBeLessThan(-13);
  });
  it('its shop looks at the pumps, not away from them to the road (High Wycombe)',async()=>{
    const l=await served('high-wycombe-route-1'),pumps=l.furniture.find(f=>f.kind==='fuel-station'&&Math.hypot(f.position.x-315,f.position.z+513)<3)!.position,t=layoutTownscape(l)!.town!.buildings.find(t=>t.id==='osm-628646192')!,fronts=t.walls.filter(w=>w.shopfront);
    expect(fronts).toHaveLength(1);
    const m=middle(fronts[0]!),d=Math.hypot(pumps.x-m.x,pumps.z-m.z);
    expect(((pumps.x-m.x)*fronts[0]!.out.x+(pumps.z-m.z)*fronts[0]!.out.z)/d).toBeGreaterThan(.35);
    // (A shop with no pumps by it still looks at its road.)
    const corner=drawn(place([{id:'shop',use:'shop',levels:1,height:4,footprint:box(10,24,-20,-8)}]))[0]!;
    expect(corner.walls.filter(w=>w.shopfront).map(w=>Math.round(w.out.z))).toEqual([1]);
  });
  it('its shop looks at the pumps when a house is joined to it, and when the station is mapped inside the shop',()=>{
    const outs=(l:ReturnType<typeof place>)=>drawn(l).find(t=>t.id==='shop')!.walls.filter(w=>w.shopfront).map(w=>[Math.round(w.out.x),Math.round(w.out.z)]);
    const shop:Rough={id:'shop',use:'shop',footprint:box(10,24,-20,-8)},house:Rough={id:'house',footprint:box(24,34,-20,-8)};
    expect(outs(place([shop,house],station({x:17,z:-30})))).toEqual([[0,-1]]);
    // (Not through the house.)
    expect(outs(place([shop,house],station({x:44,z:-14})))).toEqual([[0,1]]);
    // (In the shop: its canopy is drawn beside it, and there it looks.)
    const l=place([shop],station({x:17,z:-14})),c=layoutSignage(l,layoutTownscape(l)!).canopies[0]!,[[x,z]]=outs(l) as [[number,number]];
    expect((c.x-17)*x+(c.z+14)*z).toBeGreaterThan(5);
  });
  it('its shop is low though a small part of it is mapped by itself',()=>{
    const l=place([{id:'shop',use:'shop',levels:2,height:6.6,footprint:box(10,24,-28,-16)},{id:'part',use:'shop',levels:2,height:6.6,footprint:box(24,29,-26,-18)}],station({x:0,z:-15}));
    expect(drawn(l).map(t=>[t.levels,t.height])).toEqual([[1,4.2],[1,4.2]]);
  });
});

describe('a school measured as tall as a tower',()=>{
  const school=(more:Partial<Building>={})=>({id:'school',use:'school' as const,levels:11,height:33.6,heightSource:'reference-estimated' as const,footprint:box(0,34,-60,-35),...more});
  it('has three storeys, unless the map says so or it stands among towers',()=>{
    expect(righted([school()])[0]).toMatchObject({levels:3,height:9.6});
    expect(righted([school({heightSource:'map-levels'})])[0]!.levels).toBe(11);
    expect(righted([school(),{id:'tower',use:'office',levels:14,height:44,footprint:box(50,80,-60,-35)}])[0]!.levels).toBe(11);
  });
});

it('a bank has one cash machine, whichever way round its window is',()=>{
  const r=REGIONS.bank,machine=r.u0+(r.u1-r.u0)*.9;
  for(let i=0;i<8;i++){
    const g=buildingGeometry(drawn(place([{id:`bank-${i}`,use:'shop',business:'bank',footprint:box(0,16.5,-15,-5)}]))[0]!).detail,panes=new Set<number>();
    for(let k=0;k<g.uvs.length;k+=8){const u=[0,2,4,6].map(n=>g.uvs[k+n]!),v=[1,3,5,7].map(n=>g.uvs[k+n]!);if(Math.min(...v)>=r.v0-1e-6&&Math.max(...v)<=r.v1+1e-6&&Math.max(...u)<=r.u1+1e-6&&Math.max(...u)>machine)panes.add(k)}
    expect(panes.size).toBe(1);
  }
});

describe('a fence the map has beside a road',()=>{
  // (An island between two halves of a road, and gardens beyond the pavement.)
  const l=place([{id:'far',footprint:box(-90,-80,-59,-51)}],{roads:[{id:'street',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},{id:'other',centreline:[{x:-200,z:12},{x:200,z:12}],lanes:{count:2,width:3},pavementWidth:0}],
    boundaries:[{kind:'fence',height:1.4,line:[{x:0,z:6},{x:4,z:6.2}]},{kind:'fence',height:1.4,line:[{x:40,z:-4.4},{x:48,z:-4.4}]},{kind:'fence',height:1.4,line:[{x:60,z:-14},{x:68,z:-14}]},{kind:'wall',height:1,line:[{x:80,z:6},{x:84,z:6}]}]});
  it('is a steel guard rail on an island or at the kerb, and a wooden one by a garden',()=>{
    const strips=layoutTownscape(l)!.strips,at=(x:number)=>strips.find(s=>Math.abs(s.a.x-x)<1)!;
    expect([0,40,60,80].map(x=>!!at(x).rail)).toEqual([true,true,false,false]);
    const rail=boundaryGeometry(at(0)).detail,wood=boundaryGeometry(at(60)).detail;
    expect(facesOf(rail,'boards')).toHaveLength(0);expect(facesOf(wood,'boards').length).toBeGreaterThan(0);
    expect(Math.max(...heights(rail))).toBeLessThan(1.1);expect(rail.indices.length/3).toBeLessThan(200);
  });
});

/** A place as it is served, put right as it opens. */
const served=async(scene:string,kind='scenes')=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/${kind}/${scene}.json.gz`)).toString()).location);
  rightBuildings(l,landmarks as unknown as Landmarks);
  return l;
};
const middle=(s:{a:Vec2;b:Vec2})=>({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2});
const within=(p:Vec2,kinds:readonly string[],l:Awaited<ReturnType<typeof served>>)=>l.areas.some(a=>kinds.includes(a.kind)&&insidePolygon(p,a.polygon));

it('a churchyard has railings, a garden its boards',()=>{
  const l=place([{id:'church',use:'church',name:'St John',levels:2,height:11,footprint:box(0,30,-50,-35)}],{boundaries:[{kind:'fence',height:1.4,line:[{x:0,z:-29},{x:30,z:-29}]},{kind:'fence',height:1.4,line:[{x:60,z:-29},{x:90,z:-29}]}]});
  expect(layoutTownscape(l)!.strips.map(s=>!!s.rail)).toEqual([true,false]);
});

describe('odd things standing about, on real places',()=>{
  it('Airdrie: a fence on a pavement or a paved square is a steel rail',async()=>{
    const l=await served('airdrie-route-1'),fences=layoutTownscape(l)!.strips.filter(s=>s.kind==='fence'),on=fences.filter(s=>surfaceAt(l,middle(s).x,middle(s).z)?.kind==='pavement'||within(middle(s),['paved'],l));
    expect(on.length).toBeGreaterThan(5);expect(on.filter(s=>!s.rail).map(middle)).toEqual([]);
    expect(fences.filter(s=>!s.rail).length).toBeGreaterThan(20);
    // (And the short one by the bench at the lights of question 14, on a yard.)
    const bench=l.boundaries.filter(b=>b.kind==='fence'&&b.line.length===2&&Math.hypot(b.line[1]!.x-b.line[0]!.x,b.line[1]!.z-b.line[0]!.z)<8&&within({x:(b.line[0]!.x+b.line[1]!.x)/2,z:(b.line[0]!.z+b.line[1]!.z)/2},['yard'],l));
    expect(bench.length).toBeGreaterThan(0);
    expect(fences.filter(s=>s.rail&&within(middle(s),['yard'],l)).length).toBeGreaterThan(0);
  });
  it('Buckie and Nottingham: a fence on a roundabout or between the halves of a road is a steel rail, and no garden reaches there',async()=>{
    for(const scene of ['buckie-route-1','nottingham-chilwell-route-1','chorley-route-1']){
      const l=await served(scene);prepareRoundabouts(l);centralReservations(l);
      const there=inTheMiddle(l),out=layoutTownscape(l)!,on=out.strips.filter(s=>there(middle(s)));
      if(scene!=='chorley-route-1')expect(on.filter(s=>s.rail).length,scene).toBeGreaterThan(2);
      expect(on.filter(s=>s.kind==='fence'&&!s.rail).map(middle),scene).toEqual([]);
      expect(out.colliders.filter(c=>c.id.includes('-front-')&&there(c.position)).map(c=>c.id),scene).toEqual([]);
    }
  },30_000);
  it('no made-up container stands beside a road, where it would fill the view from behind a car: Atherton',async()=>{
    const l=await served('atherton-manchester-route-1'),boxes=layoutTownscape(l)!.items.filter(i=>i.kind==='container');
    for(const b of boxes)for(const r of l.roads)expect(sampleRoad(r,b.x,b.z).distance-roadHalfWidth(r)).toBeGreaterThan(13.9);
  });
  it('Aylesbury: every wall, path and car has a place (a home whose garden reaches no pavement at either end had none)',async()=>{
    const out=layoutTownscape(await served('aylesbury-route-1'))!,at=[...out.strips.flatMap(s=>[s.a,s.b]),...out.pads.flatMap(p=>p.corners),...out.cars,...out.colliders.map(c=>c.position)];
    expect(at.filter(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z))).toHaveLength(0);
  });
  it('Llanelli: a parapet between the pavement and the water, and a foot of stone under a house in it',async()=>{
    const l=await served('llanelli-route-1'),out=layoutTownscape(l)!,near=(p:Vec2)=>out.strips.some(s=>s.kind==='wall'&&Math.hypot(middle(s).x-p.x,middle(s).z-p.z)<14);
    const parapets=out.colliders.filter(c=>c.id.startsWith('water-'));
    expect(parapets.length).toBeGreaterThan(3);
    for(const c of parapets){expect(surfaceAt(l,c.position.x,c.position.z)?.kind).not.toBe('carriageway');expect(near(c.position)).toBe(true)}
    for(const t of out.town!.buildings)for(const w of t.walls){
      const m=middle(w),p={x:m.x+w.out.x*.3,z:m.z+w.out.z*.3};
      if(within(p,['water'],l))expect(out.pads.some(q=>insidePolygon(p,q.corners)),t.id).toBe(true);
    }
  });
  it('Campbeltown: no garden path is laid over the paving of its streets and squares',async()=>{
    const l=await served('campbeltown-route-1');
    for(const {kind,corners:[a,b,c,d]} of layoutTownscape(l)!.pads){
      const s={x:(a.x+b.x)/2,z:(a.z+b.z)/2},e={x:(c.x+d.x)/2,z:(c.z+d.z)/2},n=Math.hypot(e.x-s.x,e.z-s.z);
      for(let k=1.2;k<n-.5;k++){const p={x:s.x+(e.x-s.x)*k/n,z:s.z+(e.z-s.z)*k/n};expect(surfaceAt(l,p.x,p.z),`${kind} ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBeNull()}
    }
  });
  it('Peterborough and Inverness: a thin tower with no name among works is a silo; elsewhere it was a tree over a shed',async()=>{
    for(const [scene,id] of [['peterborough-route-1','ov-e4e8866886d049'],['inverness-longman-drive-route-1','ov-b9ddb03202e34d']] as const){
      const b=(await served(scene)).buildings.find(b=>b.id===id)!;
      expect([b.use,b.structure],id).toEqual(['structure','silo']);
    }
    const alone=righted([{id:'thin',use:'other',levels:6,height:19,heightSource:'reference-estimated',footprint:box(0,5,-40,-34)}])[0]!;
    expect([alone.use,alone.height]).toEqual(['utility',3.2]);
  });
  it('Rothesay, Barra and Alnwick have their castles in stone, and no garden wall along them',async()=>{
    for(const [scene,ids] of [['rothesay-route-1',['osm-362216663']],['barra-route-1',['osm-888484352']],['alnwick-route-1',['ov-5ebf4e90186b4f','ov-30e4633b3fac4b','osm-129705793']]] as const){
      const l=await served(scene),out=layoutTownscape(l)!;
      for(const id of ids){
        const t=out.town!.buildings.find(t=>t.id===id)!;
        expect(t?.structure,id).toBe('masonry');
        expect(out.strips.filter(s=>s.kind==='wall'&&insidePolygon(middle(s),t.ring))).toEqual([]);
        // (Its top is whole: the ground between its faces, and no more.)
        const top=flatFaces(buildingGeometry(t).detail).filter(f=>Math.abs(f.y-(t.y+t.height-.3))<.02).reduce((n,f)=>n+areaOf(f.ring),0);
        expect(top/areaOf(t.ring),id).toBeGreaterThan(.97);expect(top/areaOf(t.ring),id).toBeLessThan(1.03);
      }
    }
  });
  it('the free drives there have them too',async()=>{
    for(const [centre,id] of [['rothesay','osm-362216663'],['barra','osm-888484352']] as const)expect((await served(centre,'centres')).buildings.filter(b=>b.id===id&&b.structure==='masonry'),centre).toHaveLength(1);
  });
  it('Boston\'s Stump is a tower with an open stage on top, 83 m high',async()=>{
    const t=layoutTownscape(await served('boston-route-1'))!.town!.buildings.find(t=>t.id.startsWith('osm-89408633'))!,g=buildingGeometry(t);
    expect(t.church!.tower!.lantern).toBeGreaterThan(18);
    expect(Math.max(...heights(g.detail))).toBeGreaterThan(80);expect(Math.max(...heights(g.brick))).toBeLessThan(66);
  });
});

describe('yards, woods and long rows, on real places',()=>{
  /** How far a point is from the middle of the nearest road. */
  const fromRoad=(l:Awaited<ReturnType<typeof served>>,p:Vec2)=>Math.min(...l.roads.map(r=>sampleRoad(r,p.x,p.z).distance));
  for(const scene of ['basildon-route-1','telford-route-1','worcester-route-1'])it(`${scene}: an estate has verges with ways in, not one sheet of tarmac`,async()=>{
    // (Its roundabouts laid first, as the app does: finishPlace.)
    const l=await served(scene);prepareRoundabouts(l);
    const out=layoutTownscape(l)!,verges=out.ground!.map(g=>g.polygon),count=(kind:string)=>out.pads.filter(p=>p.kind===kind).length;
    expect(verges.length).toBeGreaterThan(300);expect(out.ground!.every(g=>g.kind==='verge')).toBe(true);
    for(const kind of ['kerb','patch','concrete','joint','line'])expect(count(kind),kind).toBeGreaterThan(5);
    // On the yard and on nothing else: no road, no pavement, no building; and no car parked on the grass.
    for(const v of verges){const c={x:v.reduce((n,p)=>n+p.x,0)/v.length,z:v.reduce((n,p)=>n+p.z,0)/v.length};
      expect(surfaceAt(l,c.x,c.z)).toBeNull();expect(within(c,['yard'],l)).toBe(true);expect(within(c,['parking','access','street'],l)).toBe(false)}
    // (On under the pavement, which has no back: no rim of the yard's tarmac is seen below it.)
    expect(verges.filter(v=>!v.some(p=>surfaceAt(l,p.x,p.z)?.kind==='pavement'))).toEqual([]);
    expect(out.cars.filter(c=>verges.some(v=>insidePolygon(c,v)))).toEqual([]);
    for(const p of out.pads.filter(p=>['concrete','line','patch'].includes(p.kind)))expect(p.corners.some(c=>surfaceAt(l,c.x,c.z)?.kind==='carriageway'),p.kind).toBe(false);
    // What stands up is well back from the road.
    const standing=out.colliders.filter(c=>c.id.startsWith('yard-'));
    expect(standing.length).toBeGreaterThan(20);
    for(const c of standing)expect(fromRoad(l,c.position),c.id).toBeGreaterThan(14);
  });
  it('a car park has arrows in the ways between its rows, off its spaces',()=>{
    const ring=[{x:0,z:0},{x:60,z:0},{x:60,z:40},{x:0,z:40}],bays=baysOf(ring),arrows=bayArrows(ring,bays);
    expect(arrows.length).toBeGreaterThanOrEqual(8);
    for(const a of arrows.flat()){
      expect(insidePolygon(a,ring)).toBe(true);
      expect(bays.some(b=>Math.abs((a.x-b.x)*b.row.x+(a.z-b.z)*b.row.z)<1.25&&Math.abs((a.x-b.x)*b.row.z-(a.z-b.z)*b.row.x)<2.4)).toBe(false);
    }
  });
  it('Chester: a wood\'s edge has gaps, thicket and tall trees, for no more triangles',async()=>{
    const l=await served('chester-route-1'),wood=woodOf(l.woods),h=wood.map(t=>t.height).sort((a,b)=>a-b),at=(q:number)=>h[Math.floor(h.length*q)]!;
    expect(wood.length).toBeLessThan(l.woods.length*.93);expect(wood.length).toBeGreaterThan(l.woods.length*.7);
    expect(h.filter(v=>v<5).length/h.length).toBeGreaterThan(.1);expect(at(.95)/at(.4)).toBeGreaterThan(1.3);
    expect(farShape('clump').indices.length/3*wood.length).toBeLessThan(126*l.woods.length);
  });
  for(const scene of ['duns-route-1','eastbourne-route-1'])it(`${scene}: a long row of homes is not one painted wall`,async()=>{
    const long=layoutTownscape(await served(scene))!.town!.buildings.filter(t=>t.use==='residential'&&t.palette.endsWith('brick')&&!t.structure&&!t.church&&t.walls.some(w=>Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z)>=22));
    expect(long.length).toBeGreaterThan(3);
    for(const t of long.slice(0,12)){
      const {colors}=buildingGeometry(t).brick,tints=new Set<string>();
      for(let i=0;i<colors.length;i+=4)tints.add(colors.slice(i,i+3).map(v=>v.toFixed(3)).join());
      expect(tints.size,t.id).toBeGreaterThan(1);
    }
  });
});

describe('where a free drive starts, on real places',()=>{
  it('Cardiff: offices by the test centre have a way in, with a canopy and no window behind it',async()=>{
    const out=layoutTownscape(await served('cardiff-llanishen','centres'))!,offices=out.town!.buildings.filter(t=>t.use==='office'&&t.detail==='full'&&areaOf(t.ring)>=60&&!t.structure);
    expect(offices.length).toBeGreaterThan(5);
    for(const t of offices)expect(t.walls.filter(w=>w.wayIn),t.id).toHaveLength(1);
    const t=offices.find(t=>t.name==='Thornbury House')!,w=t.walls.find(w=>w.wayIn)!,m=middle(w),panes=facesOf(buildingGeometry(t).detail,'window').filter(f=>Math.min(...f.map(p=>p[1]!))<t.y+2);
    expect(panes.some(f=>f.every(p=>Math.hypot(p[0]!-m.x,p[2]!-m.z)<1.4))).toBe(false);
  });
  it('Belfast: a works has a steel fence to be seen through, a house its boards',async()=>{
    const l=await served('belfast','centres'),fences=layoutTownscape(l)!.strips.filter(s=>s.kind==='fence'),steel=fences.filter(s=>s.rail==='steel');
    expect(steel.length).toBeGreaterThan(3);expect(fences.filter(s=>!s.rail).length).toBeGreaterThan(3);
    const homes=layoutTownscape(l)!.town!.buildings.filter(t=>t.use==='residential');
    for(const s of steel){expect(s.height).toBeGreaterThanOrEqual(1.8);const m=middle(s);expect(homes.some(t=>insidePolygon(m,t.ring)||t.ring.some(p=>Math.hypot(p.x-m.x,p.z-m.z)<20))).toBe(false)}
  });
  it('Orkney: a field has posts and rails, not boards',async()=>{
    const l=await served('orkney','centres'),rails=layoutTownscape(l)!.strips.filter(s=>s.rail==='timber');
    // (Along 111 m of a meadow too, though its middle passes a house.)
    expect(rails.some(s=>Math.hypot(s.a.x-s.b.x,s.a.z-s.b.z)>100&&Math.hypot(middle(s).x+10,middle(s).z-13)<3)).toBe(true);
    expect(rails.length).toBeGreaterThan(3);for(const s of rails)expect(s.height).toBeLessThanOrEqual(1.2);
  });
  it('Gairloch: a home seen across a field has windows on that side, and every home a front',async()=>{
    const homes=layoutTownscape(await served('gairloch','centres'))!.town!.buildings.filter(t=>t.use==='residential'&&t.walls.length),seen=homes.filter(t=>t.walls.some(w=>w.seen));
    expect(seen.length).toBeGreaterThan(10);
    for(const t of seen)expect(facesOf(buildingGeometry(t).detail,'window').length,t.id).toBeGreaterThan(0);
    expect(homes.filter(t=>t.walls.some(w=>Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z)>=2.5)&&!t.walls.some(w=>w.front)).map(t=>t.id)).toEqual([]);
  });
  it('Nottingham: containers stand in a wide yard, thirty metres and more from any road',async()=>{
    const l=await served('nottingham-colwick','centres'),stood=layoutTownscape(l)!.colliders.filter(c=>c.id.startsWith('yard-container'));
    expect(stood.length).toBeGreaterThan(5);
    for(const c of stood){expect(within(c.position,['yard'],l)).toBe(true);expect(Math.min(...l.roads.map(r=>sampleRoad(r,c.position.x,c.position.z).distance)),c.id).toBeGreaterThan(28)}
  });
  it('a conifer has no bare neck under its top',()=>{
    // Leaves by the metre, from the lowest boughs up: less and less, never more again above a thin stretch.
    const {positions:p,indices:ix}=nearShape('conifer'),leaves=Array<number>(12).fill(0);
    for(let t=0;t<ix.length;t+=3){
      const [a,b,c]=[0,1,2].map(k=>[0,1,2].map(n=>p[ix[t+k]!*3+n]!)) as [number[],number[],number[]],u=b.map((v,n)=>v-a[n]!),w=c.map((v,n)=>v-a[n]!);
      leaves[Math.floor((a[1]!+b[1]!+c[1]!)/3)]!+=Math.hypot(u[1]!*w[2]!-u[2]!*w[1]!,u[2]!*w[0]!-u[0]!*w[2]!,u[0]!*w[1]!-u[1]!*w[0]!)/2;
    }
    for(let y=2;y<10;y++)expect(leaves[y]!,`${y} m up`).toBeLessThanOrEqual(leaves[y-1]!*1.05);
  });
});

describe('grass, lone trees and kerbs, on real places',()=>{
  it('Basildon: a meadow begins as green as the ground beside it, and changes over a metre or more',async()=>{
    const l=await served('basildon-route-1'),areas=l.areas.filter(a=>a.kind==='meadow'),pieces=[...groundPieces(areas,0,.001,1e6).values()].flatMap(s=>s.get('grass')??[]),strip=pieces.filter(p=>p.colours);
    expect(strip.length).toBeGreaterThan(10);
    const open=strip.flatMap(p=>p.ring.filter((_,i)=>p.colours![i]!.every(v=>Math.abs(v-1)<1e-6)));
    // Every metre of every outline is the open ground's colour, and nothing of the old outline is lost.
    for(const a of areas)for(const [i,p] of a.polygon.entries()){
      const q=a.polygon[(i+1)%a.polygon.length]!,m=middle({a:p,b:q}),from=Math.min(...strip.map(s=>{const e=s.ring.filter((_,k)=>s.colours![k]!.every(v=>Math.abs(v-1)<1e-6));if(e.length<2)return Infinity;
        const [u,v]=[e[0]!,e[1]!],dx=v.x-u.x,dz=v.z-u.z,t=Math.max(0,Math.min(1,((m.x-u.x)*dx+(m.z-u.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(m.x-u.x-dx*t,m.z-u.z-dz*t)}));
      expect(from).toBeLessThan(.5);
    }
    expect(open.length).toBeGreaterThan(20);
    const covered=pieces.reduce((n,p)=>n+areaOf(p.ring),0),whole=areas.reduce((n,a)=>n+areaOf(a.polygon),0);
    expect(Math.abs(covered/whole-1)).toBeLessThan(.02);
  });
  it('Chester: one or two clumps by themselves are three to six trees, a wood stays a wood',async()=>{
    const {woods}=await served('chester-route-1'),{woods:rest,trees}=loneTrees(woods),alone=woods.filter(w=>!rest.includes(w));
    expect(alone.length).toBeGreaterThan(50);expect(rest.length).toBeGreaterThan(woods.length*.7);
    for(const w of alone.filter(w=>!woods.some(o=>o!==w&&Math.hypot(o.x-w.x,o.z-w.z)<15))){
      const here=trees.filter(t=>Math.hypot(t.x-w.x,t.z-w.z)<w.r);
      expect(here.length).toBeGreaterThanOrEqual(3);expect(here.every(t=>t.radius<4.5)).toBe(true);
    }
    for(const w of rest)expect(woods.filter(o=>o!==w&&Math.hypot(o.x-w.x,o.z-w.z)<15).length).toBeGreaterThan(0);
    // A question's picture knows them where they stand, each by the number it is planted with, so that one in the way can be left out.
    const l=await served('chester-route-1'),layout=layoutTownscape(l)!,n=layout.trees.length,seen=tallThings(l,layout).filter(t=>t.leaves);
    for(const [i,t] of trees.slice(0,20).entries())expect(seen.find(q=>q.out===`tree-${n+i}`)).toMatchObject({x:t.x,z:t.z,height:t.height});
  });
  it('Luton: a place mapped as a wood with no wood in it has a lawn\'s ground, a wood keeps its own',async()=>{
    const place=await served('luton-route-1'),lone=loneTrees(place.woods),floors=woodFloors(place.areas,lone.woods),was=place.areas.filter(a=>a.kind==='wood');
    // (Stuart Place, beside the way out onto the road: three trees and a brown floor.)
    const bare=floors[place.areas.findIndex(a=>a.kind==='wood'&&insidePolygon({x:6,z:-61},a.polygon))]!;
    expect(bare.kind).toBe('green');
    expect(floors.filter(a=>a.kind==='wood').length).toBeLessThan(was.length);
    for(const a of floors.filter(a=>a.kind==='wood'))expect(lone.woods.some(w=>insidePolygon(w,a.polygon))).toBe(true);
    expect(floors.length).toBe(place.areas.length);
  });
  it('Basildon: the kerbs of two strips of verge end where they meet, none crosses the other\'s grass',async()=>{
    const out=layoutTownscape(await served('basildon-route-1'))!,grass=out.ground!.map(g=>g.polygon),kerbs=out.pads.filter(p=>p.kind==='kerb');
    expect(kerbs.length).toBeGreaterThan(500);
    // (Just outside the kerb, away from its own strip, is no grass.)
    const over=kerbs.filter(({corners:[a,b,,d]})=>[.1,.5,.9].some(t=>{const n={x:d.x-a.x,z:d.z-a.z},p={x:a.x+(b.x-a.x)*t+n.x*1.5,z:a.z+(b.z-a.z)*t+n.z*1.5};return grass.some(g=>insidePolygon(p,g))}));
    expect(over.length/kerbs.length).toBeLessThan(.01);
  });
});

it('a front of several bays does not show the same picture in panes next to each other (Luton, Brentwood)',()=>{
  const t=drawn(place([{id:'long-shop',use:'shop',name:'Corner Convenience Store',business:'convenience',levels:1,height:4,footprint:box(0,28,-19,-7)}]))[0]!,front=t.walls.find(w=>w.shopfront)!;
  expect(front).toBeTruthy();
  const g=buildingGeometry(t).detail,r=REGIONS.shelves,lo=Math.min(r.u0,r.u1)-1e-6,hi=Math.max(r.u0,r.u1)+1e-6,vlo=Math.min(r.v0,r.v1)-1e-6,vhi=Math.max(r.v0,r.v1)+1e-6,panes:Array<{x:number;looks:string}>=[];
  for(let k=0;k+3<g.positions.length/3;k+=4){
    const at=[0,1,2,3].map(n=>({x:g.positions[(k+n)*3]!,z:g.positions[(k+n)*3+2]!,u:g.uvs[(k+n)*2]!,v:g.uvs[(k+n)*2+1]!}));
    if(at.every(p=>Math.abs(p.z+7)<.3&&p.u>=lo&&p.u<=hi&&p.v>=vlo&&p.v<=vhi)&&Math.abs(at[0]!.v-at[2]!.v)>1e-4&&Math.abs(at[0]!.u-at[1]!.u)>1e-4)panes.push({x:(at[0]!.x+at[1]!.x)/2,looks:`${at[0]!.u.toFixed(4)}>${at[1]!.u.toFixed(4)}`});
  }
  panes.sort((a,b)=>a.x-b.x);
  expect(panes.length).toBeGreaterThanOrEqual(8);
  for(let i=1;i<panes.length;i++)expect(panes[i]!.looks,`pane ${i}`).not.toBe(panes[i-1]!.looks);
  expect(new Set(panes.map(p=>p.looks)).size).toBeGreaterThanOrEqual(3);
});
