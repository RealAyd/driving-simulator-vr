import type {Building,Location,Vec2} from '../contracts';
import {lookedOver} from './kerbCorners';
import {areaOf,insidePolygon,surfaceAt} from './roadGeometry';
import {canopyPlaces} from './fuelStations';
import {convexPieces,cutToSide,distanceToOutline,sharedArea} from './polygons';
import {all,type Steps} from './steps';

/**
 * The map's buildings put right as a place opens, before anything is laid out from them: what the map marks as a church,
 * a chimney, a tank or a castle's tower and the place's file has as a home or a shop (content/landmarks.json); houses a
 * slip in the data made as tall as towers; two outlines on the same ground; and a petrol station on a lawn.
 */
export interface Landmarks{
  /** The places of worship, several to a line: OpenStreetMap ids, or a building's whole id where it is not from there. */
  churches:readonly string[];
  /** Building id: what it is and, where known, how tall (metres). */
  structures:Readonly<Record<string,readonly unknown[]>>;
  /** Building id: how tall its tower or spire is (metres). */
  towers:Readonly<Record<string,number>>;
  /** Castle walls the map has only as lines: `outline` in metres (x, z, x, z ...) from the first corner of the building `by`. */
  added?:Readonly<Record<string,{by:string;name:string;height:number;outline:readonly number[]}>>;
}
/** The list, fetched only when a real place opens; without it, the rules below still hold. */
export const loadLandmarks=():Promise<Landmarks|null>=>import('../../content/landmarks.json').then(m=>m.default as Landmarks,()=>null);

/** A building's id in the map: its parts and units have a letter or a number after it. */
const baseId=(id:string)=>id.split('-',2).join('-');

export const rightBuildings=(location:Location,landmarks:Landmarks|null):void=>all(rightSteps(location,landmarks));
export function* rightSteps(location:Location,landmarks:Landmarks|null):Steps{
  layForecourts(location);
  yield;
  if(!location.buildings.length)return;
  if(landmarks)addCastles(location.buildings,landmarks);
  if(landmarks)nameLandmarks(location.buildings,landmarks);
  lowerHouses(location.buildings);
  lowerSheds(location.buildings);
  lowerSchools(location.buildings);
  yield;
  thinTowers(location.buildings);
  yield;
  location.buildings=partOverlaps(location.buildings);
  yield;
  layMovedForecourts(location);
}

/** A petrol station's forecourt (metres): how wide along the road, how far behind the pumps, and the furthest it reaches to a
 * road; and two stations this near each other are one, mapped twice. */
const FORECOURT={wide:26,behind:12,reach:30,same:12};
/**
 * A copy to look for the road on (surfaceAt) here, always: the roads are not finished yet (prepareRoundabouts), and what is
 * kept of the ones looked at, kerbs round corners that are no more, would stay.
 */
const beforeFinished=(l:Location):Location=>({...l,roads:l.roads.map(r=>({...r})),junctions:l.junctions.map(j=>({...j,entries:[...j.entries]}))});
/** Its canopy (signage.ts), to see what is under it. */
const CANOPY={length:14,width:8};

/** Tarmac under each petrol station's pumps and out to its road, where the map says nothing of the ground there. */
function layForecourts(location:Location):void{
  const HARD=new Set(['paved','yard','parking','street','access']),stations:Location['furniture']=[];
  location.furniture=location.furniture.filter(f=>{
    if(f.kind!=='fuel-station')return true;
    if(stations.some(o=>Math.hypot(o.position.x-f.position.x,o.position.z-f.position.z)<FORECOURT.same))return false;
    stations.push(f);return true;
  });
  if(!stations.length)return;
  const hard=location.areas.filter(a=>HARD.has(a.kind)).map(a=>a.polygon);
  const early=beforeFinished(location);
  lookedOver(early,()=>{for(const f of stations){
    const t=f.facingDeg*Math.PI/180,road={x:Math.sin(t),z:-Math.cos(t)},side={x:-road.z,z:road.x};
    const at=(along:number,out:number):Vec2=>({x:f.position.x+side.x*along+road.x*out,z:f.position.z+side.z*along+road.z*out});
    let under=0;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const p=at(i*CANOPY.length/5,j*CANOPY.width/5);if(surfaceAt(early,p.x,p.z)||hard.some(a=>insidePolygon(p,a)))under++}
    if(under>=13)continue;
    let edge=0;
    while(edge<FORECOURT.reach&&!surfaceAt(early,at(0,edge).x,at(0,edge).z))edge+=.5;
    // (No road that way: the pumps' own ground.)
    if(edge>=FORECOURT.reach)edge=CANOPY.width;
    const w=FORECOURT.wide/2;
    location.areas.push({kind:'access',polygon:[at(-w,edge+.5),at(w,edge+.5),at(w,-FORECOURT.behind),at(-w,-FORECOURT.behind)]});
  }});
}

/** The same under a canopy that stands away from its mapped point (fuelStations.ts), on a lawn. */
function layMovedForecourts(location:Location):void{
  if(!location.furniture.some(f=>f.kind==='fuel-station'))return;
  const early=beforeFinished(location);
  lookedOver(early,()=>{const place=canopyPlaces(early,location.buildings);for(const f of location.furniture){
    if(f.kind!=='fuel-station')continue;
    const c=place(f);
    if(!c?.moved||c.hard)continue;
    const at=(along:number,out:number):Vec2=>({x:c.x+c.axis.x*along+c.toRoad.x*out,z:c.z+c.axis.z*along+c.toRoad.z*out}),w=c.length/2+3;
    let edge=c.width/2;
    while(edge<FORECOURT.reach&&!surfaceAt(early,at(0,edge).x,at(0,edge).z))edge+=.5;
    if(edge>=FORECOURT.reach)edge=c.width/2+2;
    location.areas.push({kind:'access',polygon:[at(-w,edge+.5),at(w,edge+.5),at(w,-c.width/2-3),at(-w,-c.width/2-3)]});
  }});
}

function addCastles(buildings:Building[],{added={}}:Landmarks):void{
  for(const [id,{by,name,height,outline}] of Object.entries(added)){
    const o=buildings.find(b=>b.id===by)?.footprint[0];
    if(!o||buildings.some(b=>b.id===id))continue;
    buildings.push({id,name,footprint:Array.from({length:outline.length/2},(_,i)=>({x:o.x+outline[i*2]!,z:o.z+outline[i*2+1]!})),height,levels:1,heightSource:'estimated',use:'structure',structure:'masonry',source:'map',roof:'flat',detail:'full'});
  }
}

function nameLandmarks(buildings:Building[],{churches,structures,towers}:Landmarks):void{
  const worship=new Set(churches.flatMap(line=>line.split(' ')).map(id=>id.includes('-')?id:`osm-${id}`));
  for(const b of buildings){
    const id=baseId(b.id),known=structures[id],tower=towers[id];
    if(known){
      b.use='structure';b.structure=known[0] as NonNullable<Building['structure']>;b.detail='full';
      if(typeof known[1]==='number')b.height=known[1];
      // (No shop's sign on it.)
      delete b.business;delete b.brand;
    }else if(worship.has(id)){b.use='church';delete b.business;delete b.brand}
    // (Its tower shows from far beyond the streets near it.)
    if(tower&&b.use==='church'){b.towerHeight=tower;b.detail='full'}
  }
}

/** A home covering less than this (square metres) is a house, and one under LOW_BLOCK among houses is no tower. */
const HOUSE=130,LOW_BLOCK=260;
/** A house is no taller than this many times its short side, and the map's own word is taken up to this many storeys. */
const SLENDER=2.5,STOREYS=5;
const shortSide=(ring:readonly Vec2[])=>{
  let best=Infinity;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l<.5)continue;
    const across=ring.map(p=>((p.x-a.x)*(b.z-a.z)-(p.z-a.z)*(b.x-a.x))/l),along=ring.map(p=>((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/l);
    best=Math.min(best,Math.max(...across)-Math.min(...across),Math.max(...along)-Math.min(...along));
  }
  return best;
};

const boxOf=({footprint}:Building)=>{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const p of footprint){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
  return {x0,x1,z0,z1};
};

/** Houses a slip made into towers (a tree or a crane measured over them, a storey count mistyped) are houses again. */
function lowerHouses(buildings:Building[]):void{
  const doubtful=buildings.filter(b=>b.use==='residential'&&b.source!=='approximate'&&(b.levels??2)>3);
  if(!doubtful.length)return;
  const boxes=buildings.map(boxOf),place=new Map(buildings.map((b,i)=>[b,i]));
  /** The others whose box comes within `m` metres of its own. */
  const near=(b:Building,m:number)=>{const q=boxes[place.get(b)!]!;return buildings.filter((o,i)=>{const r=boxes[i]!;return r.x0<q.x1+m&&r.x1>q.x0-m&&r.z0<q.z1+m&&r.z1>q.z0-m&&o!==b})};
  // (All judged by what was there to begin with.)
  const changes:Array<()=>void>=[];
  for(const b of doubtful){
    const area=areaOf(b.footprint),levels=b.levels??2,said=b.heightSource==='map-levels';
    if(area<HOUSE&&(levels>STOREYS||!said&&b.height>SLENDER*shortSide(b.footprint))){
      // Not a piece of a larger block mapped in pieces.
      const block=near(b,.5).some(o=>o.use==='residential'&&o.height>b.height*.6&&areaOf(o.footprint)>=HOUSE
        &&(b.footprint.some(p=>distanceToOutline(p,o.footprint)<.4)||o.footprint.some(p=>distanceToOutline(p,b.footprint)<.4)));
      if(!block){changes.push(()=>{b.levels=2;b.height=7.4;b.heightSource='estimated';if(b.footprint.length===4)b.roof='pitched'});continue}
    }
    if(area<LOW_BLOCK&&levels>4&&b.heightSource==='reference-estimated'){
      const homes=near(b,60).filter(o=>o.use==='residential');
      if(homes.length>3&&homes.filter(o=>(o.levels??2)<=3).length>homes.length*.7)changes.push(()=>{b.levels=4;b.height=13.4;if(b.footprint.length===4)b.roof='pitched'});
    }
  }
  for(const change of changes)change();
}

/** A shed or a garage covers less than this (square metres), a small store or workshop less than STORE; and how high the
 * walls of each go, whatever was measured (metres): what stood over them was a tree or the house beside them. */
const SHED={area:60,height:3.2},STORE={area:200,height:6};
/** Garden sheds and garages made as tall as houses are as low as their neighbours'. (One with a name is what it says: a
 * fire station's practice tower.) */
function lowerSheds(buildings:Building[]):void{
  for(const b of buildings){
    if(b.use!=='utility'||b.heightSource==='map-levels'||(b.levels??1)>1||b.name||b.height<=SHED.height)continue;
    const area=areaOf(b.footprint),most=area<SHED.area?SHED.height:area<STORE.area?STORE.height:Infinity;
    if(b.height>most)b.height=most;
  }
}

/** A school is no taller than this many storeys, unless the map says so or a block as tall is within `near` metres; one
 * measured taller (a mast or a crane over it) has `most`. */
const SCHOOL={storeys:5,near:80,most:3};
function lowerSchools(buildings:Building[]):void{
  const tall=buildings.filter(b=>b.use==='school'&&b.heightSource!=='map-levels'&&(b.levels??2)>SCHOOL.storeys);
  const alone=tall.filter(b=>!buildings.some(o=>o!==b&&!tall.includes(o)&&(o.levels??2)>SCHOOL.storeys&&o.footprint.some(p=>distanceToOutline(p,b.footprint)<SCHOOL.near)));
  for(const b of alone){b.levels=SCHOOL.most;b.height=SCHOOL.most*3+.6;b.heightSource='estimated'}
}

/** Something the map has no word for, covering less than this (square metres) and as tall as `tall` metres and `slender` times its
 * width: a silo or a hopper where it stands within `near` metres of a works or of another such; else a tree over a shed. */
const THIN={area:60,tall:12,slender:2.2,near:60,works:300};
function thinTowers(buildings:Building[]):void{
  const thin=buildings.filter(b=>(b.use==='other'||b.use==='shop')&&!b.name&&b.heightSource==='reference-estimated'&&b.height>=THIN.tall&&areaOf(b.footprint)<THIN.area&&b.height>THIN.slender*Math.sqrt(areaOf(b.footprint)));
  const from=(a:Building,b:Building)=>Math.hypot(a.footprint[0]!.x-b.footprint[0]!.x,a.footprint[0]!.z-b.footprint[0]!.z);
  const works=thin.length?buildings.filter(b=>b.use==='utility'&&areaOf(b.footprint)>=THIN.works):[];
  for(const b of thin){
    if(b.use==='shop'){b.levels=2;b.height=6.6;continue}
    if(works.some(o=>o.footprint.some(p=>distanceToOutline(p,b.footprint)<THIN.near))||thin.some(o=>o!==b&&from(o,b)<THIN.near)){b.use='structure';b.structure='silo';b.detail='full'}
    else{b.use='utility';b.levels=1;b.height=SHED.height}
  }
}

/** Two buildings much the same height (metres apart at most) that share this much ground (square metres, and of the
 * smaller one) stand in one another. */
const LEVEL=3,SHARED=20,SHARE=.35;
/** One inside another when this much of it is; those inside stand for the outer one when they cover this much of it. */
const INSIDE=.9,COVERED=.6;

/** The buildings with no two standing in one another: an outline round a whole block goes when the houses or shops in it
 * are mapped too (or they do, when they are only a corner of it), and one that runs into its neighbour stops at its wall. */
function partOverlaps(buildings:Building[]):Building[]{
  const CELL=40,cells=new Map<number,number[]>();
  const boxes=buildings.map((b,i)=>{
    const box=boxOf(b),{x0,x1,z0,z1}=box;
    if(b.source!=='approximate')for(let cx=Math.floor(x0/CELL);cx<=Math.floor(x1/CELL);cx++)for(let cz=Math.floor(z0/CELL);cz<=Math.floor(z1/CELL);cz++){
      const k=cx*100003+cz;(cells.get(k)??cells.set(k,[]).get(k)!).push(i);
    }
    return box;
  });
  const pieces:Array<Vec2[][]|undefined>=[],piecesOf=(i:number)=>pieces[i]??=convexPieces(buildings[i]!.footprint);
  const pairs:Array<{small:number;large:number;shared:number;part:number}>=[],seen=new Set<number>();
  for(const list of cells.values())for(let m=0;m<list.length;m++)for(let n=m+1;n<list.length;n++){
    const i=list[m]!,j=list[n]!,a=boxes[i]!,b=boxes[j]!;
    const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),d=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);
    if(w<=0||d<=0||w*d<SHARED||Math.abs(buildings[i]!.height-buildings[j]!.height)>LEVEL)continue;
    const key=i*buildings.length+j;
    if(seen.has(key))continue;
    seen.add(key);
    const shared=sharedArea(piecesOf(i),piecesOf(j));
    if(shared<SHARED)continue;
    const ai=areaOf(buildings[i]!.footprint),aj=areaOf(buildings[j]!.footprint),part=shared/Math.min(ai,aj);
    if(part>=SHARE)pairs.push(ai<aj?{small:i,large:j,shared,part}:{small:j,large:i,shared,part});
  }
  if(!pairs.length)return buildings;
  const gone=new Set<number>(),within=new Map<number,typeof pairs>();
  for(const p of pairs)if(p.part>=INSIDE)(within.get(p.large)??within.set(p.large,[]).get(p.large)!).push(p);
  const special=(b:Building)=>b.use==='church'||b.use==='structure';
  // (The largest outlines first: a block, then what stands in its parts.)
  for(const [outer,inner] of [...within].sort((a,b)=>areaOf(buildings[b[0]]!.footprint)-areaOf(buildings[a[0]]!.footprint))){
    if(gone.has(outer))continue;
    const o=buildings[outer]!,here=inner.filter(p=>!gone.has(p.small)).sort((a,b)=>b.shared-a.shared);
    if(!here.length)continue;
    if(!special(o)&&here.reduce((s,p)=>s+p.shared,0)>=COVERED*areaOf(o.footprint)){
      gone.add(outer);
      const heir=here.map(p=>buildings[p.small]!).find(b=>b.use===o.use&&!b.name);
      if(o.name&&heir)takeName(heir,o);
    }else for(const p of here){
      const b=buildings[p.small]!;
      if(special(b))continue;
      gone.add(p.small);
      if(b.name&&!o.name&&!special(o)&&o.use!=='residential')takeName(o,b);
    }
  }
  for(const {small,large,part} of pairs){
    if(part>=INSIDE||gone.has(small)||gone.has(large)||special(buildings[small]!))continue;
    const b=buildings[small]!,ring=stopAt(piecesOf(large),b.footprint);
    if(ring)b.footprint=ring;else gone.add(small);
    pieces[small]=undefined;
  }
  return gone.size?buildings.filter((_,i)=>!gone.has(i)):buildings;
}
function takeName(to:Building,from:Building):void{
  to.name=from.name;
  if(from.use==='shop'&&to.use!=='shop')to.use='shop';
  if(from.business)to.business=from.business;
  if(from.brand)to.brand=from.brand;
}

/** An outline cut back to one of the other's walls: the one that leaves the most of it. None if too little is left to be a building. */
function stopAt(other:readonly Vec2[][],ring:readonly Vec2[]):Vec2[]|null{
  if(convexPieces(ring).length>1)return null;
  let best:Vec2[]|null=null,most=Math.max(18,areaOf(ring)*.25);
  for(const piece of other)for(const [i,a] of piece.entries()){
    const cut=cutToSide(ring,a,piece[(i+1)%piece.length]!,-1),area=cut.length>2?areaOf(cut):0;
    if(area<=most||shortSide(cut)<3||sharedArea([...convexPieces(cut)],other)>2)continue;
    best=cut;most=area;
  }
  // (To the centimetre, as the rest are.)
  return best?.map(p=>({x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100}))??null;
}
