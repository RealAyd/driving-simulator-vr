import {inWayOf} from './roadworks/place';
import {placeWorks} from './roadworks/works';
import {headingFromDirection,type Block,type Building,type Location,type Vec2} from '../contracts';
import type {Palette,StreetLayout,Tree} from './streetscape';
import {WORK} from '../actors/vehicleKinds';
import {CAR_MODELS,PARKED_CAR_COLOURS,fewerParked,kerbCarModels,parkedSize,type CarModelId} from '../assets/carSpecs';
import {baysOf} from './carParks';
import {boxesMeet,standsOn} from './parkedCars';
import {treeParts} from './trees';
import {hideTogether,lightViews,polesOf,postHidesLight,roundViews,type LightView} from './lightView';
import {onCrossingEnd} from './crossingEnds';
import {KERB_ROOM,roadWithin,zebraBeacons} from './zebraBeacons';
import {CLEARED,inTheWay,withGateways} from './routeWays';
import {backFromKerb,areaOf,insidePolygon,offFootway,offRoad,onOtherCarriageway,pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad,onRoad,surfaceAt} from './roadGeometry';
import {cornerRoad,curvesIn} from './kerbCorners';
import {ringIslands} from './roundaboutIslands';
import {inTheMiddle} from './dualCarriageway';
import {carParksOn,layoutRoundabouts} from './roundaboutLayout';
import {THICKNESS,gardenSteps,type HomeFront} from './frontGardens';
import {canopyPlaces} from './fuelStations';
import {underDeck} from './roadBridges';
import {yardSteps} from './yards';
import {linesAlong} from './junctionControls';
import {distanceToOutline} from './polygons';
import {cornerOff,offTheRoad} from './offTheRoad';
import {paintSteps} from './roadPaint';
import {Boxes,Spots} from './spots';
import {all,type Steps} from './steps';
import {knownDisplay,shopWindows,type ShopWindow} from '../assets/ukShopfronts';
import {planChurch,type ChurchPlan} from './churches';

/**
 * Town-centre scenery from map data: building outlines become brick or
 * render walls with windows on each storey, a flat roof behind a parapet and,
 * where a business is mapped in the building, shopfronts on the walls that
 * face a road (generic glazing and a plain fascia; shop names are added by signage.ts). Map
 * trees, mapped bus stops, grass and car-park areas, and street lights at a
 * typical spacing (representative: lights are not mapped here). Pure data,
 * like streetscape.ts, so the drawn walls and their colliders come from the
 * same numbers and can be tested.
 */

export interface TownWall{
  a:Vec2;b:Vec2;
  /** Unit normal pointing out of the building. */
  out:Vec2;
  /** The wall looks onto a road within a few metres of the pavement. */
  facesRoad:boolean;
  /** Ground floor drawn as shopfronts (a mapped business, facing a road). */
  shopfront:boolean;
  /** A home's front: the road-facing wall nearest its road, drawn with front doors (one per house along it). A store's: the
   * wall with its way in. */
  front:boolean;
  /** Offices, a school, a hall, a barn: the wall its way in is on, in the middle. */
  wayIn?:true;
  /** A home's wall away from the road, with open ground before it: seen across a field, so not left without windows. */
  seen?:true;
}
/** The colours of profiled steel a works building is clad in. */
export type Sheeting='sheet-grey'|'sheet-pale'|'sheet-blue'|'sheet-green'|'sheet-dark';
export interface TownBuilding{
  id:string;
  use:Building['use'];
  ring:Vec2[];
  walls:TownWall[];
  height:number;
  levels:number;
  palette:Palette|'stone'|'concrete'|Sheeting;
  /** Fascia paint for shopfronts. */
  fascia:string;
  /** Mapped name (OpenStreetMap), if any: chooses what its shop windows show. */
  name?:string;
  /** A supermarket or retail shed, off the street behind its car park: one storey, no windows but its glazed way in. */
  store?:true;
  /** A church's roofs, tower and door (churches.ts); a chimney, a tank, a castle's tower: drawn without house windows. */
  church?:ChurchPlan;
  structure?:NonNullable<Building['structure']>;
  /** A hotel, offices or an old mill with a business at its foot: storeys of windows, and the way in a store has. */
  entrance?:true;
  /** What each of a shop's windows shows, unit by unit along its front. */
  windows?:ShopWindow[];
  roof:'flat'|'pitched';
  detail:'full'|'low';
  roofColour:'slate'|'clay';
  /** Front door paint (homes). */
  doorColour:string;
  y:number;
}
export type TownArea=Location['areas'][number];
export interface BusStop{
  id:string;
  /** The pole, at the back of the kerb. */
  x:number;z:number;y:number;
  /** Compass heading the flag faces (towards the road). */
  heading:number;
  /** Direction of the traffic the stop serves (unit vector), and the outward normal from the kerb (away from the road). */
  traffic:Vec2;out:Vec2;
  /** Pavement width behind the pole's kerb, metres. */
  pavement:number;
  name?:string;indicator?:string;shelter:boolean;
  /** Where the map has it, if it was moved from there to the kerb. */
  first?:Vec2;
}
export interface Obelisk{id:string;x:number;z:number;width:number;height:number;colour:string;y:number}
/** A bus stop mapped no further behind the kerb than this is one at the kerb (metres). */
const BEHIND=8;
export interface TownLayout{buildings:TownBuilding[];areas:TownArea[];busStops:BusStop[];obelisks:Obelisk[]}

const STOREY=3.2;
/** A building the map has over the kerb is shown (offTheRoad) where it is this far from the line to what a question is about (metres). */
const ASIDE=2;
const roadLength=(road:Location['roads'][number])=>road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
const WALL=.3;
const wallLength=(w:TownWall)=>Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z);
/** Furthest a wall can be behind the pavement (widened to shop fronts where mapped) and still count as facing the road, metres. */
const FACING_GAP=6;
/** The same for a home, which is often set back behind its garden: which wall is its front. */
export const HOME_GAP=26;
/** The same for a works building, across its yard; one smaller than SMALL_SHED (square metres) is a garage or a store. */
const SHED_GAP=45,SMALL_SHED=45;
/** One under this is brick (a garage, a workshop in a back lane), not steel (square metres). */
const BRICK_SHED=90;
/** The same for a shop with nothing at the pavement: across a wider one, a forecourt or a few parking spaces; and for a store
 * (one covering STORE_AREA square metres or more), across its car park. STORE_HEIGHT: one with no height on the map; STORE_TALLEST: one
 * only measured (from the air, a tree or a mast over it counts). */
const SHOP_GAP=30,STORE_GAP=100,STORE_AREA=450,STORE_HEIGHT=7.2,STORE_TALLEST=10;
/** A high street's shop is a house over a shop, under a pitched roof, unless it covers more than this (square metres). Where the
 * map gives no height, some streets are two storeys and some three, with an odd one out here and there. */
const SHOP_HOUSE=260;
/** The shop at a petrol station: one with this much room round it, this near the pumps (metres), and how high it is. */
const FORECOURT={room:1,near:25,height:4.2,shop:1000};
/** A bell tower stands beside its church when it is this near (metres): the church has none of its own. */
const BESIDE=14;
/** A lamp stands at least this far from the paving where people cross the middle of a road (metres). */
const LAMP_ROOM=.15;
/** A tree's trunk is at least this far from where a route's own people walk (metres). */
const TRUNK_CLEAR=1.1;
/** A tree's lowest branches, as a share of its height (trees.ts), and how high they are over a road (metres). */
const LOWEST_BRANCH=.27,OVER_ROAD=4.6;
/** A tree that makes way for a traffic light keeps this far from buildings and other trees (metres), and goes to the nearest of these places. */
const TREE_ROOM=1.8,AWAY:readonly Vec2[]=[1,2,3,4,5,6,7,8].flatMap(d=>Array.from({length:12},(_,k)=>({x:Math.sin(k*Math.PI/6)*d,z:-Math.cos(k*Math.PI/6)*d})));
/** How far a point is from a line of the map (metres). */
const distanceToLine=(p:Vec2,line:readonly Vec2[])=>line.slice(1).reduce((n,b,i)=>{
  const a=line[i]!,dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.min(n,Math.hypot(a.x+dx*k-p.x,a.z+dz*k-p.z))},Infinity);
const STOP_BACK=1.5;
/** Where a lamp stands that would hide a light: metres along the kerb from its own place, and back from it; the second where none of the first will do. */
const PAST=[[1.5,1],[-1.5,1],[3,1],[-3,1],[5,.45],[-5,.45],[7,.45],[-7,.45]],PAST_WIDER=[[0,1.4],[1.5,1.4],[-1.5,1.4],[3,1.4],[-3,1.4],[5,1],[-5,1],[7,1],[-7,1],[9,.45],[-9,.45],[11,.45],[-11,.45]];
/** A bus stop's flag beside its pole (metres): how wide, how high and from where, how far its middle is from the pole, and the pole's height. */
export const BUS_FLAG={width:.5,height:.78,bottom:2.25,out:.27,pole:3.1};
/** As far along the kerb as a stop makes way for a traffic light it would stand before (metres), and in what steps. */
const STOP_ALONG={to:18,step:1.5};
/** Whether a stop at `p`, its flag over the kerb (-1) or the pavement (1), is before a traffic light for a good part of the way to it. */
export const flagHides=(views:readonly LightView[],p:Vec2,{traffic,out}:Pick<BusStop,'traffic'|'out'>,side:1|-1):boolean=>hideTogether(views,p,facing=>[
  {x:p.x+out.x*BUS_FLAG.out*side,z:p.z+out.z*BUS_FLAG.out*side,half:BUS_FLAG.width/2,from:BUS_FLAG.bottom,to:BUS_FLAG.bottom+BUS_FLAG.height,normal:{x:-traffic.x,z:-traffic.z}},
  {x:p.x,z:p.z,half:.045,from:0,to:BUS_FLAG.pole,normal:facing}]);
const DOOR_COLOURS=['#f2f1ec','#1d2024','#26412f','#1f2b47','#7d1d17','#5b6168','#3d5f6e'];
const FASCIAS=['#1f2a37','#14261c','#3b1f24','#22252a','#2b3a55','#4a3b2a','#0f3d3e'];

/**
 * Whether a point is inside one of these buildings or within `margin` of its outline: the same answer as trying every
 * building, but only those whose box comes near the point are tried (thousands of footprints in a town, asked at
 * every metre of pavement). Buildings by 20 m cell, each in every cell its box comes within 2 m of.
 */
export function nearBuildings(buildings:ReadonlyArray<{footprint:readonly Vec2[]}>):(p:Vec2,margin:number)=>boolean{
  const boxes=buildings.map(b=>{
    const xs=b.footprint.map(q=>q.x),zs=b.footprint.map(q=>q.z);
    return {b,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
  });
  const cells=new Map<number,typeof boxes>(),cell=(i:number,j:number)=>i*65537+j,none:typeof boxes=[];
  for(const box of boxes)for(let cx=Math.floor((box.x0-2)/20);cx<=Math.floor((box.x1+2)/20);cx++)for(let cz=Math.floor((box.z0-2)/20);cz<=Math.floor((box.z1+2)/20);cz++){
    const k=cell(cx,cz),list=cells.get(k);if(list)list.push(box);else cells.set(k,[box]);
  }
  return (p,margin)=>{
    const by=({b,x0,x1,z0,z1}:typeof boxes[number])=>p.x>x0-margin&&p.x<x1+margin&&p.z>z0-margin&&p.z<z1+margin&&(insidePolygon(p,b.footprint)||distanceToOutline(p,b.footprint)<margin);
    // (Further than the squares hold them for: those of every square that far round.)
    const more=Math.max(0,margin-2),i1=Math.floor((p.x+more)/20),j1=Math.floor((p.z+more)/20);
    for(let i=Math.floor((p.x-more)/20);i<=i1;i++)for(let j=Math.floor((p.z-more)/20);j<=j1;j++)if((cells.get(cell(i,j))??none).some(by))return true;
    return false;
  };
}

function hash(s:string):number{
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  return h>>>0;
}

const STORE_WALLS=['sheet-pale','buff-brick','sheet-grey','red-brick','sheet-pale'] as const;
function paletteFor(b:Building):TownBuilding['palette']{
  const pick=<T>(list:readonly T[])=>list[hash(b.id)%list.length]!;
  switch(b.use){
    case 'church':return /salvation|kingdom hall|hall\b|gospel|evangelical|pentecostal|community|cent(re|er)|latter|masjid|mosque|islamic|gurdwara|mandir/i.test(b.name??'')?pick(['red-brick','buff-brick','brown-brick'] as const):'stone';
    case 'structure':return 'stone';
    case 'parking':return 'concrete';
    case 'school':return 'red-brick';
    // (A garage or a store is brick.)
    case 'utility':return areaOf(b.footprint)<BRICK_SHED?pick(['brown-brick','red-brick','buff-brick'] as const)
      :pick(['sheet-grey','sheet-pale','sheet-grey','sheet-green','sheet-blue','sheet-pale','sheet-dark'] as const);
    case 'residential':return pick(['red-brick','brown-brick','buff-brick','red-brick'] as const);
    case 'shop':return pick(['buff-brick','red-brick','render-white','render-cream','brown-brick','red-brick'] as const);
    default:return pick(['buff-brick','render-white','red-brick'] as const);
  }
}

export const layoutTownscape=(location:Location):StreetLayout|null=>all(townscapeSteps(location));
export function* townscapeSteps(location:Location):Steps<StreetLayout|null>{
  if(location.buildings.length===0&&location.trees.length===0&&location.townLampSpacing===0&&location.furniture.length===0)return null;
  const out:StreetLayout={houses:[],strips:[],pads:[],lamps:[],trees:[],items:[],bins:[],drains:[],cars:[],colliders:[],
    town:{buildings:[],areas:[],busStops:[],obelisks:[]}};
  const town=out.town!;

  // Buildings: walls with outward normals; colliders are the walls themselves (0.3 m thick, just inside the outline).
  // (Not one mapped across a road: an arch or a building over a lane, drawn solid, would wall the road off.)
  const roadPoints=new Map<string,Vec2[]>(),cell=(x:number,z:number)=>`${Math.floor(x/10)},${Math.floor(z/10)}`;
  for(const r of location.roads)r.centreline.forEach((p,i)=>{
    const q=r.centreline[i+1];if(!q)return;
    const L=Math.hypot(q.x-p.x,q.z-p.z);
    for(let t=0;t<=L;t+=2){const k=L?t/L:0,pt={x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k},c=cell(pt.x,pt.z);(roadPoints.get(c)??roadPoints.set(c,[]).get(c)!).push(pt)}
  });
  const acrossRoad=(ring:readonly Vec2[])=>{
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    for(let cx=Math.floor(Math.min(...xs)/10);cx<=Math.floor(Math.max(...xs)/10);cx++)
      for(let cz=Math.floor(Math.min(...zs)/10);cz<=Math.floor(Math.max(...zs)/10);cz++)
        for(const pt of roadPoints.get(`${cx},${cz}`)??[])if(insidePolygon(pt,ring))return true;
    return false;
  };
  // (Each road's box, out as far as a wall it faces can be: a wall outside it does not face that road.)
  const roadBoxes=location.roads.map(road=>{
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z);
    const pave=Math.max(road.pavementWidth,...(road.pavementProfile??[]).flatMap(q=>[q.left,q.right]));
    const m=roadHalfWidth(road)+pave+HOME_GAP+1;
    return {road,length:roadLength(road),x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m};
  }),roadsBy=new Boxes(roadBoxes);
  // (And by each piece of a road: the box of a long one has half the town in it.)
  const roadPieces=new Boxes(roadBoxes.flatMap(of=>of.road.centreline.slice(1).map((q,i)=>{
    const p=of.road.centreline[i]!,m=of.x1-Math.max(...of.road.centreline.map(c=>c.x));
    return {of,x0:Math.min(p.x,q.x)-m,x1:Math.max(p.x,q.x)+m,z0:Math.min(p.z,q.z)-m,z1:Math.max(p.z,q.z)+m};
  })));
  // Nor one whose walls stand on a carriageway (an outline mapped over the road's edge, or a road mapped too wide):
  // a wall in the lane would stop the car, and traffic, where nothing should.
  const intoRoad=(ring:readonly Vec2[])=>ring.some((a,i)=>{
    const c=ring[(i+1)%ring.length]!,L=Math.hypot(c.x-a.x,c.z-a.z);
    const on=(t:number)=>onRoad(location,a.x+(c.x-a.x)*t/L,a.z+(c.z-a.z)*t/L);
    for(let t=.5;t<L;t+=1)if(on(t))return true;
    // (A short wall's middle falls between those.)
    return L>.05&&on(L/2);
  });
  // (All of it further from the middle of every road than that is wide, and no corner or roundabout there: on none, without a look at each place on its walls.)
  const offRoads=(own:Box):boolean=>{
    const c={x:(own.x0+own.x1)/2,z:(own.z0+own.z1)/2},r=Math.hypot(own.x1-own.x0,own.z1-own.z0)/2+.01;
    return ![...new Set(roadPieces.over(own).map(p=>p.of.road))].some(road=>sampleRoad(road,c.x,c.z).distance<=roadHalfWidth(road)+r)
      &&!location.junctions.some(({position:p,radius})=>Math.hypot(p.x-c.x,p.z-c.z)<=radius+r)&&!ringIslands(location).some(i=>i.x0<=own.x1&&i.x1>=own.x0&&i.z0<=own.z1&&i.z1>=own.z0)&&!curvesIn(location,own);
  };
  // (Those with no piece of a road near are on none: most of a town. A corner's kerb curves out past its roads' own.)
  const CORNER=6,pieces=new Boxes([...location.roads.flatMap(r=>r.centreline.slice(1).map((q,i)=>{
    const p=r.centreline[i]!,m=roadHalfWidth(r)+CORNER;
    return {x0:Math.min(p.x,q.x)-m,x1:Math.max(p.x,q.x)+m,z0:Math.min(p.z,q.z)-m,z1:Math.max(p.z,q.z)+m};
  })),...location.junctions.map(({position:p,radius:r})=>({x0:p.x-r,x1:p.x+r,z0:p.z-r,z1:p.z+r}))],25);
  const seen=new Boxes((location.gather?.seen??[]).map(([a,b])=>({a,b,x0:Math.min(a.x,b.x)-ASIDE,x1:Math.max(a.x,b.x)+ASIDE,z0:Math.min(a.z,b.z)-ASIDE,z1:Math.max(a.z,b.z)+ASIDE})));
  const hides=(ring:readonly Vec2[])=>seen.over(boxAround(ring)).some(({a,b})=>{
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)));
    for(let k=0;k<=n;k++){const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};if(insidePolygon(p,ring)||distanceToOutline(p,ring)<ASIDE)return true}
    return false;
  });
  const inWay=inTheWay(location),blocks=(ring:readonly Vec2[])=>ring.some((a,i)=>{
    const c=ring[(i+1)%ring.length]!,n=Math.max(1,Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/.5));
    for(let k=0;k<n;k++)if(inWay({x:a.x+(c.x-a.x)*k/n,z:a.z+(c.z-a.z)*k/n},.8,1.5))return true;
    return false;
  });
  const fronts:HomeFront[]=[],forecourt=forecourtShops(location),byPumps=shopsByPumps(location),walled=byPumps.size?nearBuildings(location.buildings):null;
  const besideTower=(ring:readonly Vec2[])=>location.buildings.some(o=>o.use==='structure'&&areaOf(o.footprint)<130&&Math.abs(o.footprint[0]!.x-ring[0]!.x)<120&&Math.abs(o.footprint[0]!.z-ring[0]!.z)<120&&o.footprint.some(p=>distanceToOutline(p,ring)<BESIDE));
  for(const b of location.buildings){
    yield;
    const beside=pieces.any(boxAround(b.footprint));
    if(beside&&acrossRoad(b.footprint))continue;
    let ring=[...b.footprint];
    const first=ring[0]!,last=ring.at(-1)!;
    if(first.x===last.x&&first.z===last.z)ring.pop();
    if(beside&&!offRoads(boxAround(ring))){
      const over=intoRoad(b.footprint),clear=over?offTheRoad(location,ring):cornerOff(location,ring);
      // (One the map has well over the kerb is no surer than that: it does not hide what a question is about, nor stand in anyone's way.)
      if(!clear||over&&(hides(clear)||blocks(clear)))continue;
      ring=[...clear];
    }
    const large=b.use==='shop'&&areaOf(b.footprint)>=STORE_AREA;
    const walls:TownWall[]=[],gaps:number[]=[],nearest:Array<Location['roads'][number]|undefined>=[],furthest=b.use==='residential'?HOME_GAP:hasWayIn(b)||large?STORE_GAP:b.use==='utility'?SHED_GAP:b.use==='shop'?SHOP_GAP:FACING_GAP,beyond=Math.max(0,furthest-HOME_GAP);
    const own=boxAround(ring),near=roadPieces.over({x0:own.x0-beyond,x1:own.x1+beyond,z0:own.z0-beyond,z1:own.z1+beyond});
    for(let i=0;i<ring.length;i++){
      const a=ring[i]!,c=ring[(i+1)%ring.length]!;
      const len=Math.hypot(c.x-a.x,c.z-a.z);
      if(len<.05)continue;
      let n={x:-(c.z-a.z)/len,z:(c.x-a.x)/len};
      const mid={x:(a.x+c.x)/2,z:(a.z+c.z)/2};
      if(insidePolygon({x:mid.x+n.x*.05,z:mid.z+n.z*.05},ring))n={x:-n.x,z:-n.z};
      // Faces a road: a carriageway is in front of this wall, with at most a small forecourt between the wall and
      // the back of the pavement (pavements are widened to the shop fronts where map data shows them).
      let roadGap=Infinity,onto:Location['roads'][number]|undefined;
      let done:typeof roadBoxes[number]|null=null;
      for(const {of,x0,x1,z0,z1} of near){
        // (Each road once, by the first of its pieces that comes near.)
        if(of===done||mid.x<x0-beyond||mid.x>x1+beyond||mid.z<z0-beyond||mid.z>z1+beyond)continue;
        done=of;
        const {road,length}=of;
        const s=sampleRoad(road,mid.x,mid.z);
        // Only a road that runs past the wall (not one that ends before it).
        if(s.along<=.01||s.along>=length-.01)continue;
        const gap=s.distance-roadHalfWidth(road)-pavementWidthAt(road,s.along,Math.sign(s.lateral)||1);
        if(gap>furthest||gap>=roadGap)continue;
        const p=pointAtAlong(road,s.along);
        const toRoad={x:(p.x-mid.x)/(s.distance||1),z:(p.z-mid.z)/(s.distance||1)};
        if(toRoad.x*n.x+toRoad.z*n.z>.4){roadGap=gap;onto=road}
      }
      const facesRoad=roadGap<=(b.use==='utility'?SHED_GAP:FACING_GAP);
      walls.push({a,b:c,out:n,facesRoad,shopfront:b.use==='shop'&&facesRoad&&len>=2.5,front:false});
      gaps.push(roadGap);nearest.push(onto);
      out.colliders.push({id:`${b.id}-wall-${i}`,kind:'building',position:{x:mid.x-n.x*WALL/2,z:mid.z-n.z*WALL/2},
        headingDeg:headingFromDirection({x:c.x-a.x,z:c.z-a.z})*180/Math.PI,size:{width:WALL,depth:len,height:b.height},occludes:true,shape:'box'});
    }
    // A home's front door is on the wall nearest its street (a corner house has one front, not two).
    if(b.use==='residential'){
      const k=gaps.reduce((best,g,i)=>g<gaps[best]!?i:best,0);
      if(gaps[k]!<Infinity){if(wallLength(walls[k]!)>=2.5)walls[k]!.front=true}
      // (Far from any road: on its widest wall.)
      else if(walls.length)walls.reduce((a,w)=>wallLength(w)>wallLength(a)?w:a).front=true;
    }
    // A shop with no wall at the pavement: its front is the wall nearest its road; a store's, the widest one near it.
    let store=false,entrance=false;
    if(b.use==='shop'&&!walls.some(w=>w.shopfront)){
      const worth=(i:number)=>wallLength(walls[i]!)<(large?6:2.5)||gaps[i]===Infinity?-Infinity:large?wallLength(walls[i]!)/(1+gaps[i]!/20):-gaps[i]!;
      const k=walls.reduce((best,_,i)=>worth(i)>worth(best)?i:best,0);
      if(walls.length&&worth(k)>-Infinity){if(large){walls[k]!.front=true;if(isBlock(b))entrance=true;else store=true}else walls[k]!.shopfront=true}
    }
    // A petrol station's shop looks at its pumps: that is where its customers come from, whichever way the road is.
    const pumps=byPumps.get(b);
    if(pumps&&walled&&!entrance){
      const toPumps=(w:TownWall)=>{
        const m={x:(w.a.x+w.b.x)/2,z:(w.a.z+w.b.z)/2},d=Math.hypot(pumps.x-m.x,pumps.z-m.z)||1;
        // (Not a side another building stands against.)
        return wallLength(w)<2.5||walled({x:m.x+w.out.x*.8,z:m.z+w.out.z*.8},0)?-1:((pumps.x-m.x)*w.out.x+(pumps.z-m.z)*w.out.z)/d;
      };
      const at=walls.reduce((a,w)=>toPumps(w)>toPumps(a)?w:a,walls[0]!);
      if(at&&toPumps(at)>.35)for(const w of walls)if(store)w.front=w===at;else w.shopfront=w===at;
    }
    // Offices, a school, a hall (the test centre itself is one): the way in is on the widest wall near a road, else the widest.
    if(hasWayIn(b)&&walls.length){
      const worth=(i:number)=>wallLength(walls[i]!)*(gaps[i]===Infinity?.3:1/(1+gaps[i]!/20)),k=walls.reduce((best,_,i)=>worth(i)>worth(best)?i:best,0);
      if(wallLength(walls[k]!)>=WAY_IN.wall)walls[k]!.wayIn=true;
    }
    // A garage or a shed that has only its side to the road: its door is in an end.
    else if(b.use==='utility'&&!b.structure&&!paletteFor(b).startsWith('sheet')){
      const end=(w:TownWall)=>wallLength(w)>=2.3&&wallLength(w)<=6.2,ends=walls.filter(end);
      if(ends.length&&!ends.some(w=>w.facesRoad))ends.reduce((a,w)=>wallLength(w)<wallLength(a)?w:a).wayIn=true;
    }
    const kiosk=forecourt.has(b),pitched=b.use==='shop'&&!store&&!entrance&&!kiosk&&ring.length===4&&(b.levels??3)<=3&&areaOf(b.footprint)<SHOP_HOUSE;
    const street=`${Math.round(ring[0]!.x/70)},${Math.round(ring[0]!.z/70)}`,low=pitched&&b.heightSource==='estimated'&&b.levels===3&&(hash(street)%100<55)!==(hash(`${b.id}-height`)%6===0);
    town.buildings.push({id:b.id,...(store?{store}:{}),...(entrance?{entrance}:{}),doorColour:DOOR_COLOURS[hash(`${b.id}-door`)%DOOR_COLOURS.length]!,use:b.use,...(b.name?{name:b.name}:{}),ring,walls,height:kiosk?areaOf(b.footprint)>700?6:FORECOURT.height:store&&b.heightSource!=='map-levels'?Math.min(b.height,b.heightSource==='estimated'?STORE_HEIGHT:STORE_TALLEST):low?6:pitched?b.height-.4:b.height,
      levels:store||kiosk?1:low?2:b.levels??Math.max(1,Math.round((b.height-.6)/STOREY)),
      palette:store?STORE_WALLS[hash(b.id)%STORE_WALLS.length]!:paletteFor(b),fascia:FASCIAS[hash(b.id)%FASCIAS.length]!,roof:pitched?'pitched':kiosk?'flat':b.roof,...(b.use==='church'?{church:planChurch(b,ring,besideTower(ring))}:{}),...(b.structure?{structure:b.structure}:{}),detail:b.detail,roofColour:hash(b.id)%3===0?'clay':'slate',y:-.02});
    const k=walls.findIndex(w=>w.front);
    if(k>=0&&nearest[k])fronts.push({building:town.buildings.at(-1)!,wall:walls[k]!,road:nearest[k]});
  }
  yield;
  dressWindows(town.buildings,new Map(location.buildings.map(b=>[b.id,b])));
  const inBuilding=nearBuildings(location.buildings),middle=inTheMiddle(location);
  for(const [i,t] of town.buildings.entries())if(t.use==='residential'&&t.detail==='low')for(const w of t.walls){
    if(i%50===0)yield;
    if(w.facesRoad||w.front||wallLength(w)<4)continue;
    const m={x:(w.a.x+w.b.x)/2,z:(w.a.z+w.b.z)/2};
    if(OPEN.every(d=>!inBuilding({x:m.x+w.out.x*d,z:m.z+w.out.z*d},0)))w.seen=true;
  }
  yield* gardenSteps(location,fronts,out,inBuilding,inWay,middle);

  // Trees, with a trunk collider: none on a carriageway, nor in the way of a route's people and cars. As tall as measured, the
  // crown as wide as that height usually is; over a road only where it is high enough for a lorry under it.
  const cleared=(p:Vec2,d:number)=>!!location.kerbClear?.some(q=>Math.abs(q.x-p.x)<d&&Math.abs(q.z-p.z)<d);
  const lights=location.signals.length?polesOf(location):null,views=lights?lightViews(location,lights):[];
  // (Whether one may stand there, off its place on the map: on the same sort of ground, off the kerb, clear of what else stands about.)
  const roots=(p:Vec2,ground:string|undefined)=>surfaceAt(location,p.x,p.z)?.kind===ground&&!roadWithin(location,p,KERB_ROOM)&&!onCrossingEnd(location,p,TRUNK_CLEAR)&&!inWay(p,TRUNK_CLEAR,TRUNK_CLEAR+.2)&&!cleared(p,TRUNK_CLEAR)&&!inBuilding(p,TREE_ROOM)
    &&![...lights!.primaries,...lights!.secondaries,...location.furniture.map(f=>f.position),...location.items].some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.2)
    &&!location.trees.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<TREE_ROOM)&&!out.trees.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<TREE_ROOM)
    &&!location.areas.some(a=>a.kind==='water'&&insidePolygon(p,a.polygon))&&!location.boundaries.some(b=>distanceToLine(p,b.line)<.6);
  for(const [i,t] of location.trees.entries()){
    if(i%50===0)yield;
    const surface=surfaceAt(location,t.x,t.z);
    if(surface?.kind==='carriageway'||inWay(t,TRUNK_CLEAR,TRUNK_CLEAR+.2)||cleared(t,TRUNK_CLEAR))continue;
    const h=hash(`tree-${i}`),height=t.h?t.h*(.96+(h%100)/1250):7.5+(h%100)/40;
    const grown=(p:Vec2):Tree=>{
      let radius=Math.min(5,1+height*.17)*(.9+((h>>8)%100)/450),kerb=Infinity;
      for(const {road,x0,x1,z0,z1} of roadsBy.at(p))if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1)kerb=Math.min(kerb,sampleRoad(road,p.x,p.z).distance-roadHalfWidth(road));
      if(height*LOWEST_BRANCH<OVER_ROAD)radius=Math.max(1.1,Math.min(radius,kerb+.3));
      return {x:p.x,z:p.z,height,radius,y:surfaceAt(location,p.x,p.z)?.height??-.02,street:kerb<5};
    };
    // (Not before a traffic light: the nearest place where it is not, else none. Wolverhampton 1 and Southend 1: its lamps were in the leaves all the way to it.)
    const hides=(q:Tree)=>hideTogether(views,q,facing=>treeParts(q).map(part=>({x:q.x,z:q.z,...part,normal:facing})));
    let tree:Tree|undefined=grown(t);
    if(views.length&&hides(tree))tree=AWAY.map(a=>grown({x:t.x+a.x,z:t.z+a.z})).find(q=>roots(q,surface?.kind)&&!hides(q));
    if(!tree)continue;
    out.trees.push(tree);
    out.colliders.push({id:`tree-${i}`,kind:'wall',position:{x:tree.x,z:tree.z},headingDeg:0,size:{width:.45,depth:.45,height:4},occludes:true,shape:'box'});
  }
  // Hedges, garden walls and fences.
  const stone=town.buildings.filter(t=>t.structure==='masonry'),churches=town.buildings.filter(t=>t.church).map(t=>{const b=boxAround(t.ring);return {ring:t.ring,x0:b.x0-BY_CHURCH,x1:b.x1+BY_CHURCH,z0:b.z0-BY_CHURCH,z1:b.z1+BY_CHURCH}});
  const laid=(kind:'paved'|'yard')=>location.areas.filter(a=>a.kind===kind).map(a=>({ring:a.polygon,...boxAround(a.polygon)})),paved=new Boxes(laid('paved')),yards=new Boxes(laid('yard')),fences=fenceAt(location.areas,town.buildings);
  for(const [i,b] of location.boundaries.entries()){
    yield;
    const island=b.kind==='fence'&&onIsland(location,roadsBy,yards,b.line);b.line.slice(1).forEach((end,k)=>{
    const start=b.line[k]!,thickness=THICKNESS[b.kind];
    if(Math.hypot(end.x-start.x,end.z-start.z)<.3)return;
    // (A castle's wall is mapped as a garden's too: the castle stands there.)
    if(stone.length){const m={x:(start.x+end.x)/2,z:(start.z+end.z)/2};if(stone.some(t=>insidePolygon(m,t.ring)||distanceToOutline(m,t.ring)<BY_STONE))return}
    // (Cut where a road goes through it, as the road is drawn: a garden wall mapped to the middle of a street's corner.)
    // (Nor does one stand across the pavement; a guard rail runs along it. On an island or a reservation it is as mapped.)
    const across=(p:Vec2,q:Vec2):Array<[Vec2,Vec2]>=>island||middle({x:(p.x+q.x)/2,z:(p.z+q.z)/2})?[[p,q]]:offFootway(location,p,q);
    offRoad(location,start,end,thickness/2).flatMap(([p,q])=>across(p,q)).flatMap(([p,q])=>withGateways(p,q,inWay)).forEach(([p,q],n)=>{
      const m={x:(p.x+q.x)/2,z:(p.z+q.z)/2},guard=island||b.kind==='fence'&&(middle(m)||churches.some(t=>m.x>t.x0&&m.x<t.x1&&m.z>t.z0&&m.z<t.z1&&distanceToOutline(m,t.ring)<BY_CHURCH)||onPaving(location,roadsBy,paved,m)),own=guard||b.kind!=='fence'?null:fences(p,q),rail=guard?'guard' as const:own,height=guard?GUARD_RAIL.height:own==='steel'?Math.max(b.height,FENCE.tall):own?Math.min(b.height,FENCE.low):b.height;
      out.strips.push({kind:b.kind,a:p,b:q,height,thickness,y:-.02,...(rail?{rail}:{})});
      out.colliders.push({id:`boundary-${i}-${k}${n?`-${n}`:''}`,kind:'hedge',position:{x:(p.x+q.x)/2,z:(p.z+q.z)/2},headingDeg:headingFromDirection({x:q.x-p.x,z:q.z-p.z})*180/Math.PI,
        size:{width:thickness,depth:Math.hypot(q.x-p.x,q.z-p.z),height},occludes:false,shape:'box'});
    });
  })}

  yield* waterEdges(location,out,inBuilding,inWay);

  // Post boxes, benches, bins, bollards, cycle stands and poles: not in a route's ways, nor at a crossing.
  const crossings=location.crossings.flatMap(x=>{const road=location.roads.find(r=>r.id===x.roadId);return road?[pointAtAlong(road,x.along)]:[]});
  location.items.forEach((mapped,i)=>{
    const m={...mapped,...backFromKerb(location,{x:mapped.x,z:mapped.z})},surface=surfaceAt(location,m.x,m.z),close=(p:Vec2,d:number)=>Math.abs(p.x-m.x)<d&&Math.abs(p.z-m.z)<d;
    if(surface?.kind==='carriageway'||inWay(m,1.2,1.4)||cleared(m,1.2)||crossings.some(p=>close(p,9))||close(location.spawn.position,5))return;
    out.items.push({kind:m.kind,x:m.x,z:m.z,y:surface?surface.height:-.02,heading:m.facingDeg*Math.PI/180});
    if(m.kind!=='bench'&&m.kind!=='cycle-stand')out.colliders.push({id:`item-${i}`,kind:'wall',position:{x:m.x,z:m.z},headingDeg:0,size:{width:.4,depth:.4,height:1},occludes:false,shape:'box'});
  });

  town.areas.push(...location.areas);
  const onVerge=yield* yardSteps(location,out,inBuilding,inWay,(t,length)=>rollerDoors(length,t.height));
  yield* fillCarParks(location,out,(p,margin)=>inBuilding(p,margin)||onVerge(p),p=>inWay(p,1.8,2)||cleared(p,2));

  for(const [i,f] of location.furniture.entries()){
    if(f.kind!=='bus-stop')continue;
    const surface=surfaceAt(location,f.position.x,f.position.z);
    // The road beside the stop: traffic on this side runs with the kerb on its left (UK).
    const road=location.roads.reduce((best,r)=>{
      const s=sampleRoad(r,f.position.x,f.position.z);
      return !best||s.distance<best.s.distance?{r,s}:best;
    },null as null|{r:Location['roads'][number];s:ReturnType<typeof sampleRoad>})!;
    const side=Math.sign(road.s.lateral)||1;
    const dir=road.s.direction;
    // Lateral is positive to the right of the centreline direction; on that side traffic runs against it (driving on the left).
    const traffic=location.drivingSide==='left'&&side>0&&!road.r.oneway?{x:-dir.x,z:-dir.z}:dir;
    const outN={x:-dir.z*side,z:dir.x*side};
    // A stop mapped on the road itself (often on the road's line): the pole just behind the kerb on its side.
    let at={x:f.position.x,z:f.position.z},on=surface;
    // (Mapped to the metre, and pavements vary: out in the middle of one, it stands behind the kerb as the rest do.)
    if(surface?.kind==='pavement'&&!f.shelter&&Math.abs(road.s.lateral)-roadHalfWidth(road.r)>.9){
      const back=roadHalfWidth(road.r)+.45-Math.abs(road.s.lateral),p={x:at.x+outN.x*back,z:at.z+outN.z*back};
      if(surfaceAt(location,p.x,p.z)?.kind==='pavement')at=p;
    }
    if(surface?.kind==='carriageway'){
      const back=roadHalfWidth(road.r)+.45-Math.abs(road.s.lateral);
      at={x:at.x+outN.x*back,z:at.z+outN.z*back};on=surfaceAt(location,at.x,at.z);
      // (By a corner the kerb is further back, round its curve.)
      const kerb=at;
      for(let k=0;k<10&&on?.kind==='carriageway';k++){at={x:at.x+outN.x*.3,z:at.z+outN.z*.3};on=surfaceAt(location,at.x,at.z)}
      // (In the mouth of a side road: along the kerb, whichever way is nearer, to where it begins again. Colchester 2, Weir Lane:
      // it stood in the middle of the side road, and the car steered round it.)
      for(let k=1;k<=24&&on?.kind==='carriageway';k++){
        const d=(k%2?-1:1)*Math.ceil(k/2)*1.5,p={x:kerb.x+traffic.x*d,z:kerb.z+traffic.z*d},s=surfaceAt(location,p.x,p.z);
        if(s?.kind!=='carriageway'){at=p;on=s}
      }
    }
    // (In someone's way: a step further back along the kerb. Still on a road, at a junction's wide mouth or where two meet: the nearest
    // place off it.)
    const settled=(p:Vec2,aside:boolean):Vec2=>{
      const q=aside?{x:p.x-traffic.x*STOP_BACK,z:p.z-traffic.z*STOP_BACK}:p;
      if(!onRoad(location,q.x,q.z))return q;
      return [...Array(160).keys()].map(k=>{const r=(Math.floor(k/16)+1)*.8,t=k%16*Math.PI/8;return {x:q.x+Math.cos(t)*r,z:q.z+Math.sin(t)*r}}).find(o=>!onRoad(location,o.x,o.z)&&!cleared(o,CLEARED)&&!inBuilding(o,.3))??q;
    };
    const mapped=at,first=settled(mapped,cleared(mapped,CLEARED));
    // (Mapped behind the pavement, in someone's drive or garden: at the kerb, as the rest are. One in four stood there.)
    if(!surface&&Math.abs(road.s.lateral)-roadHalfWidth(road.r)<BEHIND){
      const back=roadHalfWidth(road.r)+.45-Math.abs(road.s.lateral),p={x:at.x+outN.x*back,z:at.z+outN.z*back};
      if(surfaceAt(location,p.x,p.z)?.kind==='pavement')at=p;
    }
    // (And none right on the kerb's edge, where a bus's mirror goes.)
    if(roadWithin(location,at,KERB_ROOM)){const p=backFromKerb(location,at,KERB_ROOM);at=p===at?backFromKerb(location,at):p}
    at=settled(at,cleared(mapped,CLEARED)||cleared(at,CLEARED));
    // (Nor before a traffic light, whichever side of the pole its flag is on: the nearest place along the kerb where it is not. Crieff 1, Preston 1 and 2:
    // the lamps could not be seen from anywhere on the way to them.)
    const before=(p:Vec2)=>([-1,1] as const).every(side=>flagHides(views,p,{traffic,out:outN},side));
    if(before(at)){
      const s=sampleRoad(road.r,at.x,at.z),long=roadLength(road.r);
      for(let k=1;k<=STOP_ALONG.to/STOP_ALONG.step*2;k++){
        const along=s.along+(k%2?-1:1)*Math.ceil(k/2)*STOP_ALONG.step;
        if(along<0||along>long)continue;
        const c=pointAtAlong(road.r,along),p={x:c.x-c.direction.z*s.lateral,z:c.z+c.direction.x*s.lateral};
        if(surfaceAt(location,p.x,p.z)?.kind!=='pavement'||roadWithin(location,p,KERB_ROOM)||cleared(p,CLEARED)||inBuilding(p,.3)||crossings.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4)
          ||[...lights!.primaries,...lights!.secondaries,...out.trees].some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.9)||before(p))continue;
        at=p;break;
      }
    }
    on=surfaceAt(location,at.x,at.z);
    town.busStops.push({id:`bus-stop-${i}`,x:at.x,z:at.z,heading:f.facingDeg*Math.PI/180,y:on?on.height:0,
      traffic,out:outN,pavement:pavementWidthAt(road.r,road.s.along,side),...(f.name?{name:f.name}:{}),...(f.indicator?{indicator:f.indicator}:{}),shelter:f.shelter,...(Math.hypot(at.x-first.x,at.z-first.z)<.01?{}:{first})});
    out.colliders.push({id:`bus-stop-${i}`,kind:'wall',position:at,headingDeg:0,size:{width:.2,depth:.2,height:3.1},occludes:false,shape:'box'});
  }
  for(const block of location.blocks)if(block.shape==='obelisk')
    town.obelisks.push({id:block.id,x:block.position.x,z:block.position.z,width:block.size.width,height:block.size.height,colour:block.colour??'#b9b4a8',y:0});

  // Street lights at the back of the kerb and gullies in the gutter, along every road, clear of junctions,
  // crossings, other carriageways, buildings and trees. Not mapped here: a typical spacing, not surveyed.
  const spacing=location.townLampSpacing;
  const trunks=new Spots(4,out.trees),lit=new Spots(Math.max(1,spacing*.6));
  const crossingsOn=(roadId:string)=>location.crossings.filter(c=>c.roadId===roadId);
  const nearJunction=(p:Vec2,extra:number)=>location.junctions.some(j=>Math.hypot(p.x-j.position.x,p.z-j.position.z)<j.radius+extra);
  // (What else has a post of its own: a lamp stands beside it, not in it.)
  const posts=new Spots<Vec2>(4,[...town.busStops,...out.items,...zebraBeacons(location),...(lights?[...lights.primaries,...lights.secondaries]:[])]);
  // (Nor does it stand before the lamps of the lights a driver is coming to: Portsmouth 1, Southampton Road, from 37 m to 15 m.)
  const nearOnes=views.filter(v=>v.lanes);
  const stands=(p:Vec2)=>!posts.near(p,.9)&&!roadWithin(location,p,KERB_ROOM)&&!onCrossingEnd(location,p,LAMP_ROOM),seenPast=(p:Vec2)=>!postHidesLight(nearOnes,p);
  // (Those who come to it round a sharp corner or by another road too, where a lamp has such a place.)
  const roundOnes=nearOnes.length?[...nearOnes,...roundViews(location)]:[],seenRound=(p:Vec2)=>!postHidesLight(roundOnes,p);
  for(const road of location.roads){
    yield;
    if(road.pavementWidth<=0)continue;
    const half=roadHalfWidth(road);
    const length=road.centreline.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    const at=(along:number,lateral:number)=>{
      const p=pointAtAlong(road,along);
      return {x:p.x-p.direction.z*lateral,z:p.z+p.direction.x*lateral,direction:p.direction};
    };
    const clear=(along:number,side:number,lateral:number)=>{
      const p=at(along,side*lateral);
      const outer=at(along,side*(half+Math.min(road.pavementWidth,pavementWidthAt(road,along,side))));
      if(nearJunction(p,4))return null;
      if(onOtherCarriageway(location,p.x,p.z,road.id,.4)||onOtherCarriageway(location,outer.x,outer.z,road.id,.2))return null;
      // (Nor in any road's surface as the car meets it: a junction's mouth or a turning circle.)
      if(onRoad(location,p.x,p.z))return null;
      // (Nor right at the kerb where it curves round a corner: a car turning there sweeps close by it.)
      if([0,1,2,3,4,5,6,7].some(k=>cornerRoad(location,p.x+Math.cos(k*Math.PI/4)*.7,p.z+Math.sin(k*Math.PI/4)*.7)))return null;
      if(crossingsOn(road.id).some(c=>Math.abs(c.along-along)<c.width/2+5))return null;
      if(underDeck(location,p)||inBuilding(p,.8)||inWay(p,.5,1.3)||cleared(p,CLEARED)||trunks.near(p,1.5))return null;
      return p;
    };
    if(spacing>0)for(const side of [-1,1])for(let s=side<0?6:6+spacing/2;s<length-4;s+=spacing){
      let p=clear(s,side,half+.45);
      if(!p||lit.near(p,spacing*.6))continue;
      const first=p;
      if(!stands(p)||!seenRound(p)){
        const free=[[0,.6],[0,.8],[1.5,.45],[-1.5,.45],[1.5,.7],[-1.5,.7],[3,.45],[-3,.45],[4.5,.45],[-4.5,.45]].map(([d,back])=>clear(s+d!,side,half+back!)).filter(q=>q&&stands(q));
        const past=(seen:(p:Vec2)=>boolean,places=PAST)=>places.filter(([d])=>Math.abs(d!)<8||s+d!>4&&s+d!<length-4).map(([d,back])=>clear(s+d!,side,half+back!)).find(q=>q&&stands(q)&&seen(q));
        p=free.find(q=>seenRound(q!))??past(seenRound)??past(seenRound,PAST_WIDER)??free.find(q=>seenPast(q!))??past(seenPast)??(stands(p)?p:free[0]??p);
      }
      const heading=headingFromDirection({x:p.direction.z*side,z:-p.direction.x*side});
      lit.add(first);
      out.lamps.push({x:p.x,z:p.z,heading,y:road.surfaceHeight+road.kerbHeight,...(p===first?{}:{first:{x:first.x,z:first.z}})});
      const lamp:Block={id:`lamp-${out.lamps.length}`,kind:'wall',position:{x:p.x,z:p.z},headingDeg:heading*180/Math.PI,size:{width:.3,depth:.3,height:6},occludes:true,shape:'box'};
      out.colliders.push(lamp);
    }
    if(spacing>0)for(const side of [-1,1])for(let s=8;s<length-2;s+=24){
      const p=at(s,side*(half-.25));
      if(nearJunction(p,1)||onOtherCarriageway(location,p.x,p.z,road.id,.2))continue;
      // (At the kerb: not out in the road where it curves away at a corner.)
      const kerb=at(s,side*(half+.3));if(cornerRoad(location,kerb.x,kerb.z))continue;
      out.drains.push({x:p.x,z:p.z,heading:headingFromDirection(p.direction),y:road.surfaceHeight+.008});
    }
  }
  if(location.streetParking>0)yield* parkAtKerbs(location,out);
  // (Taken away after the rest are placed, so those stand where they always have.)
  const clear=location.kerbClear;
  if(clear?.length){
    const inWay=(p:Vec2)=>clear.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<.5);
    // (Those that stand somewhere else instead: along the same kerb, straight along it, facing as they did.)
    const elsewhere=(p:Vec2)=>clear.find(c=>c.to&&Math.hypot(c.x-p.x,c.z-p.z)<.5)?.to;
    const colliders=new Map(out.colliders.map(c=>[c.id,c]));
    for(const car of out.cars){
      const to=car.id.startsWith('kerb-car')?elsewhere(car):undefined;if(!to)continue;
      const road=location.roads.reduce((a,b)=>sampleRoad(b,car.x,car.z).distance<sampleRoad(a,car.x,car.z).distance?b:a),d=sampleRoad(road,to.x,to.z).direction;
      const h=headingFromDirection(d),turned=Math.cos(h-car.heading)<Math.cos(h+Math.PI-car.heading),block=colliders.get(car.id);
      car.x=to.x;car.z=to.z;car.heading=turned?h+Math.PI:h;
      if(block){block.position={x:to.x,z:to.z};block.headingDeg=car.heading*180/Math.PI}
    }
    out.cars=out.cars.filter(c=>!(c.id.startsWith('kerb-car')&&inWay(c)));
    out.colliders=out.colliders.filter(c=>!(c.id.startsWith('kerb-car')&&inWay(c.position)));
  }
  // (Nor where the place has roadworks.)
  if(location.works?.length){
    const inWay=inWayOf(placeWorks(location));
    out.cars=out.cars.filter(c=>!(c.id.startsWith('kerb-car')&&inWay(c)));
    out.colliders=out.colliders.filter(c=>!(c.id.startsWith('kerb-car')&&inWay(c.position)));
  }
  return out;
}

/** A garden wall this near a castle's is the castle's own (metres). */
const BY_STONE=1.2;
/** A fence this near a church is its yard's railings (metres). */
const BY_CHURCH=10;
interface Box{x0:number;x1:number;z0:number;z1:number}
const boxAround=(ring:readonly Vec2[]):Box=>({x0:Math.min(...ring.map(p=>p.x)),x1:Math.max(...ring.map(p=>p.x)),z0:Math.min(...ring.map(p=>p.z)),z1:Math.max(...ring.map(p=>p.z))});
const inRing=(p:Vec2,{ring,x0,x1,z0,z1}:Box&{ring:readonly Vec2[]})=>p.x>=x0&&p.x<=x1&&p.z>=z0&&p.z<=z1&&insidePolygon(p,ring);

/** Boards are a garden's. A fence with no home within `home` metres, on or within `by` of a yard or a car park of at least `yard`
 * square metres, is a works' steel one, `tall`; beside a field, a meadow, a wood or a green it is posts and rails, `low`. (A long one is
 * a garden's when homes are by half of it, looked at every `step` metres: not when its middle happens to pass one.) */
const FENCE={yard:600,by:1.5,home:22,step:10,tall:1.8,low:1.2};
function fenceAt(areas:Location['areas'],buildings:readonly TownBuilding[]):(a:Vec2,b:Vec2)=>'steel'|'timber'|null{
  const boxed=(rings:ReadonlyArray<readonly Vec2[]>)=>rings.map(ring=>({ring,...boxAround(ring)})),of=(...kinds:string[])=>areas.filter(a=>kinds.includes(a.kind)).map(a=>a.polygon);
  const works=boxed(of('yard','parking').filter(ring=>areaOf(ring)>=FENCE.yard)),open=boxed(of('field','meadow','wood','green')),homes=boxed(buildings.filter(t=>t.use==='residential').map(t=>t.ring));
  const by=(p:Vec2,list:ReadonlyArray<{ring:readonly Vec2[]}&Box>,d:number)=>list.some(b=>p.x>b.x0-d&&p.x<b.x1+d&&p.z>b.z0-d&&p.z<b.z1+d&&(insidePolygon(p,b.ring)||distanceToOutline(p,b.ring)<d));
  return (a,b)=>{
    const m={x:(a.x+b.x)/2,z:(a.z+b.z)/2},steel=by(m,works,FENCE.by);
    if(!steel&&!by(m,open,FENCE.by))return null;
    const n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/FENCE.step));let garden=0;
    for(let i=0;i<n;i++){const t=(i+.5)/n;if(by({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},homes,FENCE.home))garden++}
    return garden*2>=n?null:steel?'steel':'timber';
  };
}

/** The map has a road's guard rails as fences too: a stretch as near a kerb as `kerb`, or on a pavement or a paved square; and a
 * line no longer than `longest` with a carriageway round it in this many of twelve directions, as far as `round` (metres), or a
 * `short` one that near a road on a yard or a square: nobody fences in so little of one. */
const GUARD_RAIL={longest:60,kerb:1.9,round:16,sides:10,height:1.05,short:30};
type RoadBoxes=Boxes<{road:Location['roads'][number]}&Box>;type RingBoxes=Boxes<{ring:readonly Vec2[]}&Box>;
const fromKerb=(roads:RoadBoxes,m:Vec2)=>roads.at(m).reduce((d,{road,x0,x1,z0,z1})=>m.x>x0&&m.x<x1&&m.z>z0&&m.z<z1?Math.min(d,sampleRoad(road,m.x,m.z).distance-roadHalfWidth(road)):d,Infinity);
const onPaving=(location:Location,roads:RoadBoxes,paved:RingBoxes,m:Vec2)=>
  paved.at(m).some(a=>inRing(m,a))||surfaceAt(location,m.x,m.z)?.kind==='pavement'||fromKerb(roads,m)<GUARD_RAIL.kerb;
function onIsland(location:Location,roads:RoadBoxes,yards:RingBoxes,line:readonly Vec2[]):boolean{
  const length=line.slice(1).reduce((s,q,k)=>s+Math.hypot(q.x-line[k]!.x,q.z-line[k]!.z),0);
  if(length>GUARD_RAIL.longest)return false;
  const n=Math.floor(line.length/2),p=line[n]!,q=line[Math.max(0,n-1)]!,m={x:(p.x+q.x)/2,z:(p.z+q.z)/2};
  if(fromKerb(roads,m)>GUARD_RAIL.round)return false;
  if(length<=GUARD_RAIL.short&&yards.at(m).some(a=>inRing(m,a)))return true;
  for(let k=0,open=0;k<12;k++){
    const t=k*Math.PI/6;let met=false;
    for(let d=1;d<=GUARD_RAIL.round&&!met;d++)met=onRoad(location,m.x+Math.cos(t)*d,m.z+Math.sin(t)*d);
    if(!met&&++open>12-GUARD_RAIL.sides)return false;
  }
  return true;
}

/** A parapet between a pavement and the water beside it, and how wide the stone foot of a house standing in water is (metres). */
const PARAPET={height:.95,thick:.3,back:.25},FOOT=1.1;
/** Where a river, a pond or a canal comes up to a pavement there is a low wall, and to a house a foot of stone: the map has the
 * water under both. (The sea has its own edge: sea.ts.) */
function* waterEdges(location:Location,out:StreetLayout,inBuilding:(p:Vec2,margin:number)=>boolean,inWay:ReturnType<typeof inTheWay>):Steps{
  const waters=location.areas.filter(a=>a.kind==='water').map(a=>({ring:a.polygon,...boxAround(a.polygon)}));
  if(!waters.length)return;
  const wet=(p:Vec2)=>waters.some(w=>inRing(p,w)),meets=(b:Box,m:number)=>waters.some(w=>b.x0-m<w.x1&&b.x1+m>w.x0&&b.z0-m<w.z1&&b.z1+m>w.z0);
  for(const road of location.roads){
    yield;
    const half=roadHalfWidth(road);
    if(!meets(boxAround(road.centreline),half+5))continue;
    const length=roadLength(road);
    for(const side of [-1,1]){
      let run:Vec2[]=[],n=0;
      const end=()=>{
        if(run.length>1)for(const [a,b] of withGateways(run[0]!,run.at(-1)!,inWay)){
          const id=`water-${road.id}-${side}-${n++}`;
          out.strips.push({kind:'wall',a,b,height:PARAPET.height,thickness:PARAPET.thick,y:-.02});
          out.colliders.push({id,kind:'hedge',position:{x:(a.x+b.x)/2,z:(a.z+b.z)/2},headingDeg:headingFromDirection({x:b.x-a.x,z:b.z-a.z})*180/Math.PI,size:{width:PARAPET.thick,depth:Math.hypot(b.x-a.x,b.z-a.z),height:PARAPET.height},occludes:false,shape:'box'});
        }
        run=[];
      };
      for(let s=0;s<=length;s+=1){
        const q=pointAtAlong(road,s),off=side*(half+pavementWidthAt(road,s,side)+PARAPET.back),p={x:q.x-q.direction.z*off,z:q.z+q.direction.x*off};
        if(!wet(p)||surfaceAt(location,p.x,p.z)||inBuilding(p,.2)){end();continue}
        // (A new piece where the road bends.)
        if(run.length>1){const a=run[0]!,l=Math.hypot(p.x-a.x,p.z-a.z);if(run.some(r=>Math.abs((p.x-a.x)*(r.z-a.z)-(p.z-a.z)*(r.x-a.x))/l>.08)){const last=run.at(-1)!;end();run=[last]}}
        run.push(p);
      }
      end();
    }
  }
  for(const [i,t] of (out.town?.buildings??[]).entries()){
    if(i%50===0)yield;
    if(!meets(boxAround(t.ring),FOOT))continue;
    for(const w of t.walls){
      const l=wallLength(w),u={x:(w.b.x-w.a.x)/l,z:(w.b.z-w.a.z)/l},at=(s:number,off:number):Vec2=>({x:w.a.x+u.x*s+w.out.x*off,z:w.a.z+u.z*s+w.out.z*off});
      if(l<.5||![.1,.5,.9].some(k=>wet(at(l*k,.3))))continue;
      out.pads.push({kind:'path',corners:[at(-FOOT,FOOT),at(l+FOOT,FOOT),at(l+FOOT,0),at(-FOOT,0)],y:t.y+.03});
    }
  }
}

/** Whether a large building with a shop in it is a block of storeys and no shed: the map says it has them, or it is far
 * taller than a store and named as what it is. (A supermarket's upper floor is its own offices and stock.) */
const CHAIN_STORE=/tesco|\basda\b|sainsbury|morrisons|\baldi\b|\blidl\b|b&q|b&m|waitrose|matalan|dunelm|homebase|wickes/i,NAMED_BLOCK=/hotel|\binn\b|travelodge|\bmills?\b|maltings|offices?\b|house\b|court\b|college|hospital|apartments/i;
/** Ground is open before a wall where none of these many metres from it is in a building. */
const OPEN=[4,9,15,22,30,40];
const WAY_IN={wall:4,area:60};
const hasWayIn=(b:Building)=>(b.use==='office'||b.use==='civic'||b.use==='school'||b.use==='other'||b.use==='utility'&&!paletteFor(b).startsWith('sheet'))&&!b.structure&&b.detail==='full'&&areaOf(b.footprint)>=WAY_IN.area;
const isBlock=(b:Building)=>{
  const shed=b.business==='supermarket'||CHAIN_STORE.test(b.name??'');
  return b.heightSource==='map-levels'?(b.levels??1)>(shed?2:1):b.height>STORE_TALLEST&&!shed&&NAMED_BLOCK.test(b.name??'');
};

/** What the shops' windows show: each unlike those beside it. */
const NEXT_DOOR=5;
function dressWindows(buildings:readonly TownBuilding[],mapped:ReadonlyMap<string,Building>):void{
  const CELL=25,done=new Map<number,Array<{at:Vec2;reach:number;windows:ShopWindow[]}>>(),cell=(x:number,z:number)=>Math.floor(x/CELL)*65537+Math.floor(z/CELL);
  for(const t of buildings){
    const fronts=t.walls.filter(w=>w.shopfront||(t.store||t.entrance)&&w.front);
    if(!fronts.length)continue;
    const w=fronts.reduce((a,b)=>wallLength(b)>wallLength(a)?b:a),at={x:(w.a.x+w.b.x)/2,z:(w.a.z+w.b.z)/2},reach=wallLength(w)/2,beside:ShopWindow[]=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of done.get(cell(at.x+i*CELL,at.z+j*CELL))??[])
      if(Math.hypot(o.at.x-at.x,o.at.z-at.z)<reach+o.reach+NEXT_DOOR)beside.push(...o.windows);
    // (Its chain says best what it is: a building can have another name.)
    const {brand,business}=mapped.get(t.id)??{},name=brand&&knownDisplay(brand)?brand:t.name;
    t.windows=shopWindows({id:t.id,name,business,units:Math.max(1,Math.round(reach*2/5.5))},beside);
    const k=cell(at.x,at.z),list=done.get(k),entry={at,reach,windows:t.windows};
    if(list)list.push(entry);else done.set(k,[entry]);
  }
}

/** Each petrol station's own shop: the nearest to its pumps, standing by itself, unless the map says how many storeys it has. */
function forecourtShops({furniture,buildings}:Location):Set<Building>{
  const out=new Set<Building>();
  for(const f of furniture){
    if(f.kind!=='fuel-station')continue;
    const reach=(b:Building)=>insidePolygon(f.position,b.footprint)?0:distanceToOutline(f.position,b.footprint);
    const round=buildings.filter(b=>b.footprint.some(p=>Math.abs(p.x-f.position.x)<130&&Math.abs(p.z-f.position.z)<130));
    let shop:Building|null=null,near:number=FORECOURT.near;
    for(const b of round)if(b.use==='shop'){const d=reach(b);if(d<=near){near=d;shop=b}}
    const s=shop;
    if(!s||s.heightSource==='map-levels')continue;
    // (A small one with no name joined on to it is a part of it.)
    const part=(b:Building)=>b.use==='shop'&&!b.name&&b.heightSource!=='map-levels'&&areaOf(b.footprint)<areaOf(s.footprint)*.35;
    const joined=round.filter(b=>b!==s&&(b.footprint.some(p=>insidePolygon(p,s.footprint)||distanceToOutline(p,s.footprint)<FORECOURT.room)||s.footprint.some(p=>insidePolygon(p,b.footprint)||distanceToOutline(p,b.footprint)<FORECOURT.room)));
    if(!joined.every(part))continue;
    for(const b of [s,...joined])out.add(b);
  }
  return out;
}

/** The shop nearest each petrol station's pumps, whatever it is joined to, and where those pumps are (under the canopy as it is drawn: some
 * stations are mapped in the middle of the shop). */
function shopsByPumps(location:Location):Map<Building,Vec2>{
  const out=new Map<Building,Vec2>();
  if(!location.furniture.some(f=>f.kind==='fuel-station'))return out;
  const canopy=canopyPlaces(location,location.buildings);
  for(const f of location.furniture){
    if(f.kind!=='fuel-station')continue;
    let shop:Building|null=null,near:number=FORECOURT.near;
    for(const b of location.buildings){
      if(b.use!=='shop'||!b.footprint.some(p=>Math.abs(p.x-f.position.x)<130&&Math.abs(p.z-f.position.z)<130)||areaOf(b.footprint)>FORECOURT.shop)continue;
      const d=insidePolygon(f.position,b.footprint)?0:distanceToOutline(f.position,b.footprint);
      if(d<=near){near=d;shop=b}
    }
    if(shop){const at=canopy(f);out.set(shop,at?{x:at.x,z:at.z}:f.position)}
  }
  return out;
}

/** The roller doors on a side of a works building: the middle of each, metres along the wall, and how wide they are. */
export function rollerDoors(length:number,height:number):{at:number[];wide:number}{
  const n=length<7||height<3.4?0:Math.min(4,Math.max(1,Math.floor(length/11)));
  return {at:Array.from({length:n},(_,i)=>(i+.5)*length/n),wide:Math.min(4.2,length*.4)};
}

/** What stands in the car parks and yards that a road sees: cars in the marked spaces, along the edges of a yard and
 * nose in to a works building between its doors, and a container in a large yard. At most CARS_A_SQUARE in each square
 * of SQUARE metres, none further from a road than SEEN; so many of a hundred spaces are taken. */
const SQUARE=100,CARS_A_SQUARE=22,SEEN=60,TAKEN={parking:55,yard:34},EDGE=3.4,LARGE_YARD=1200,CONTAINER={length:6.06,width:2.44,back:14};
/** Whether any of a container there (its middle, and the way it lies) is on a carriageway: all over it, not its middle line only. */
const onCarriageway=(location:Location,c:Vec2,u:Vec2):boolean=>[-1,-.5,0,.5,1].some(a=>[-1,0,1].some(b=>{
  const along=a*CONTAINER.length/2,across=b*CONTAINER.width/2;
  return onRoad(location,c.x+u.x*along-u.z*across,c.z+u.z*along+u.x*across);
}));
function* fillCarParks(location:Location,out:StreetLayout,inBuilding:(p:Vec2,margin:number)=>boolean,kept:(p:Vec2)=>boolean):Steps{
  const roads=location.roads.map(road=>{
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z),m=SEEN+roadHalfWidth(road);
    return {road,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m};
  }),roadsBy=new Boxes(roads);
  const spaces:Array<Vec2&{heading:number;turn:number}>=[],near=(p:Vec2,list:readonly Vec2[],d:number)=>list.some(q=>Math.abs(q.x-p.x)<d&&Math.abs(q.z-p.z)<d);
  // (In no order: a car park filled from one end looks odd.)
  const add=(p:Vec2,heading:number)=>spaces.push({x:p.x,z:p.z,heading,turn:hash(`space-${p.x.toFixed(1)},${p.z.toFixed(1)}`)});
  // (Not on a roundabout's grass, though a yard is mapped over it.)
  const islands=layoutRoundabouts(location).islands.map(i=>({ring:i.outline,parks:carParksOn(location,i.outline)}));
  // (Metres from the road's edge. Clear of the pavement too: some car parks are mapped up to the road's own line.)
  const seen=(p:Vec2,from=4.6)=>{
    const d=Math.min(Infinity,...roadsBy.at(p).map(r=>sampleRoad(r.road,p.x,p.z).distance-roadHalfWidth(r.road)));
    return d>from&&d<SEEN&&!near(p,[location.spawn.position],7)&&!kept(p)&&!islands.some(i=>insidePolygon(p,i.ring)&&!i.parks.some(a=>insidePolygon(p,a)));
  };
  for(const area of location.areas){
    if(area.kind!=='parking'&&area.kind!=='yard')continue;
    yield;
    const xs=area.polygon.map(p=>p.x),zs=area.polygon.map(p=>p.z),[x0,x1,z0,z1]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
    if(!roadsBy.over({x0,x1,z0,z1}).length)continue;
    const yard=area.kind==='yard',trees=out.trees.filter(t=>t.x>x0-2&&t.x<x1+2&&t.z>z0-2&&t.z<z1+2);
    let bays=baysOf(area.polygon,p=>near(p,trees,.9)||inBuilding(p,yard?1.9:.1));
    if(yard){
      bays=bays.filter(b=>distanceToOutline(b,area.polygon)<EDGE);
      if(areaOf(area.polygon)>LARGE_YARD){
        // A container lies along three spaces in a row.
        // (Well back from the road: beside it, one fills the view from behind the car.)
        const at=bays.findIndex((b,i)=>b.next&&bays[i+1]?.next&&hash(`box-${b.x.toFixed(1)},${b.z.toFixed(1)}`)%5===0&&seen(bays[i+1]!,CONTAINER.back)),mid=bays[at+1];
        if(at>=0&&mid&&!near(mid,location.items,4)&&!onCarriageway(location,mid,mid.row)){
          const heading=headingFromDirection(mid.row);
          out.items.push({kind:'container',x:mid.x,z:mid.z,y:-.02,heading});
          out.colliders.push({id:`container-${out.items.length}`,kind:'building',position:{x:mid.x,z:mid.z},headingDeg:heading*180/Math.PI,size:{width:CONTAINER.width,depth:CONTAINER.length,height:2.6},occludes:true,shape:'box'});
          bays.splice(Math.max(0,at-1),5);
        }
      }
    }
    for(const b of bays)if(hash(`bay-${b.x.toFixed(1)},${b.z.toFixed(1)}`)%100<TAKEN[area.kind]&&seen(b))add(b,b.heading);
  }
  // Nose in to the works buildings, between the doors.
  for(const t of out.town?.buildings??[]){
    if(!t.palette.startsWith('sheet'))continue;
    yield;
    for(const w of t.walls){
      const len=wallLength(w),{at,wide}=rollerDoors(len,t.height);
      if(!w.facesRoad||len<9)continue;
      const u={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len},first=(at[0]??0)-wide/2-2.2;
      for(let s=1.6;s<len-1.4;s+=2.7){
        // (Nor in front of the way in, beside the first door.)
        if(at.some(d=>Math.abs(d-s)<wide/2+1.4)||s>first&&s<first+2.2)continue;
        const p={x:w.a.x+u.x*s+w.out.x*3.1,z:w.a.z+u.z*s+w.out.z*3.1},ends=[1.5,4,5.6].map(d=>({x:w.a.x+u.x*s+w.out.x*d,z:w.a.z+u.z*s+w.out.z*d}));
        if(hash(`by-${p.x.toFixed(1)},${p.z.toFixed(1)}`)%100<42&&seen(p)&&!ends.some(e=>inBuilding(e,1.1)||surfaceAt(location,e.x,e.z))&&!near(p,out.trees,2.4)&&!spaces.some(q=>Math.abs(q.x-p.x)<5&&Math.abs(q.z-p.z)<5))
          add(p,headingFromDirection({x:-w.out.x,z:-w.out.z}));
      }
    }
  }
  spaces.sort((a,b)=>a.turn-b.turn);
  const models=kerbCarModels(),count=new Map<string,number>();
  const standing=new Spots<KerbFootprint>(7,out.cars.map(standsOn));
  for(const [i,s] of spaces.entries()){
    const key=`${Math.floor(s.x/SQUARE)},${Math.floor(s.z/SQUARE)}`,here=count.get(key)??0;
    if(here>=CARS_A_SQUARE)continue;
    yield;
    count.set(key,here+1);
    const h=hash(`park-car-${s.x.toFixed(1)},${s.z.toFixed(1)}`),model=models[h%models.length]!,size=parkedSize(CAR_MODELS[model]),heading=s.heading+(h%3===0?Math.PI:0);
    // (Its corners too: a space mapped up to a wall is no place for a long car.)
    const f={x:Math.sin(heading)*size.length/2,z:-Math.cos(heading)*size.length/2},r={x:-f.z*size.width/size.length,z:f.x*size.width/size.length};
    if([-1,0,1].some(i=>[-1,1].some(j=>inBuilding({x:s.x+f.x*j+r.x*i,z:s.z+f.z*j+r.z*i},0))))continue;
    // (Nor where another stands: two car parks mapped over one another, a row of spaces across a yard's. Northallerton 1.)
    const box={x:s.x,z:s.z,heading,halfWidth:size.width/2,halfLength:size.length/2};
    if(standing.near(box,7,o=>boxesMeet(o,box)))continue;
    standing.add(box);
    out.cars.push({id:`park-car-${i}`,model,colour:PARKED_CAR_COLOURS[(h>>>5)%PARKED_CAR_COLOURS.length]!,x:s.x,z:s.z,heading,y:-.004});
    out.colliders.push({id:`park-car-${i}`,kind:'parked-vehicle',position:{x:s.x,z:s.z},headingDeg:heading*180/Math.PI,size:{width:size.width*.9,depth:size.length,height:size.height},occludes:true,shape:'box'});
  }
}

/** Leaves out the car-park cars a phone does not draw (fewerParked), and what stood solid for each of them. */
export function thinCarParks(layout:Pick<StreetLayout,'cars'|'colliders'>):void{
  const cars=fewerParked(layout.cars),kept=new Set(cars),gone=new Set(layout.cars.filter(c=>!kept.has(c)).map(c=>c.id));
  layout.cars=cars;layout.colliders=layout.colliders.filter(c=>!gone.has(c.id));
}
/** A car parked at the kerb as other road users must pass it: where, which way, and its half-size (metres). */
export interface KerbFootprint extends Vec2{heading:number;halfWidth:number;halfLength:number;/** One taller than a car (a van), metres. */height?:number}
/** The cars parked at the kerbs in a layout, with their drawn sizes. */
export function kerbFootprints(layout:StreetLayout|null):KerbFootprint[]{
  return (layout?.cars??[]).filter(c=>c.id.startsWith('kerb-car')).map(c=>{
    const size=parkedSize(CAR_MODELS[c.model]);
    return {x:c.x,z:c.z,heading:c.heading,halfWidth:size.width/2,halfLength:size.length/2,...(c.van?{height:WORK[c.van.as].height}:{})};
  });
}

/** The everyday cars parked on residential streets (most often the smaller ones). */

/**
 * Cars parked along residential streets (two-way, no centre line): nose to tail at the kerb with gaps, on one side of
 * each street only (the owner's call: the other side stays clear, so two cars can always meet and pass with one
 * giving way at a gap), clear of junctions, side-road mouths, crossings and their zig-zags, bus stops, lamp columns
 * and the learner's start. Deterministic for a location.
 */
/** No parking this close to another road's carriageway (metres): Highway Code rule 243, 10 m from a junction. */
const JUNCTION_CLEAR=10;
/** Nor with its front this close before a line on its own side of the road (metres): a car that has gone out past it is back on its
 * own side by the line only from here on (Bury 1, Kenyon Street: it waited .9 m over the middle). */
const BEFORE_LINE=18;

/** Nor on the way up to a crossing, its zig-zags and this far before them (metres): gone out past it, a car is back on its own side
 * before the first of them (Tottenham 2 went over the zebra .8 m past the middle). */
const BEFORE_CROSSING=24;

function* parkAtKerbs(location:Location,out:StreetLayout):Steps{
  const sp=location.spawn.position;
  // (Each street's own run of chance, and the same draws for a place left empty: a change on one street moves no car on
  // another, nor on along its own.)
  let seed=0;
  const rand=()=>{seed=Math.imul(seed^(seed>>>15),2246822507)+0x9e3779b9>>>0;return (seed>>>8)/16777216};
  const parked=new Spots(8);
  // Each road's outline, widened by the clearance kept from junctions (a quick test before measuring to it).
  const boxes=location.roads.map(road=>{
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z),m=JUNCTION_CLEAR+roadHalfWidth(road);
    return {road,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m};
  }),roadsBy=new Boxes(boxes);
  yield;
  const lines=linesAlong(location),lamps=new Spots(4,out.lamps),blocks=new Spots(12,location.blocks.map(b=>b.position)),stops=new Spots(22,out.town?.busStops??[]);
  // (No car stands on the zigzags at a crossing or outside a school.)
  const {markings}=yield* paintSteps(location),zigzags=new Spots(4,markings.flatMap(m=>m.kind==='zigzag'||m.kind==='school'?m.strokes.flatMap(({a,b})=>[a,b]):[]));
  for(const road of location.roads){
    yield;
    if(road.oneway||road.lanes.count<2||road.markings.centre!=='none'||road.pavementWidth<=0)continue;
    const half=roadHalfWidth(road);
    const length=road.centreline.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    // The side parked on: one per street, from its id (deterministic, varied from street to street).
    const parkedSide=[...road.id].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)%2?1:-1;
    seed=hash(road.id);
    for(const side of [parkedSide]){
      for(let s=14+rand()*6;s<length-14;){
        const kerb=kerbCarModels(),model=kerb[Math.floor(rand()*kerb.length)]!,colour=PARKED_CAR_COLOURS[Math.floor(rand()*PARKED_CAR_COLOURS.length)]!;
        const size=parkedSize(CAR_MODELS[model]);
        const along=s+size.length/2;
        s+=size.length+1.2+(rand()<.3?4+rand()*8:0);
        if(rand()>location.streetParking)continue;
        const p=pointAtAlong(road,along);
        const lateral=half-size.width/2+.05;
        const c={x:p.x-p.direction.z*side*lateral,z:p.z+p.direction.x*side*lateral};
        const ends=[-1,1].map(k=>pointAtAlong(road,along+k*(size.length/2+1)));
        const kerbOf=(q:{x:number;z:number;direction:Vec2})=>({x:q.x-q.direction.z*side*(half+.3),z:q.z+q.direction.x*side*(half+.3)});
        if(location.junctions.some(j=>Math.hypot(c.x-j.position.x,c.z-j.position.z)<j.radius+14))continue;
        // Not on a bend (rule 243): the road turns little over the car's length and a few metres either side.
        const [d0,d1]=[-1,1].map(k=>pointAtAlong(road,along+k*(size.length/2+5)).direction);
        if(d0!.x*d1!.x+d0!.z*d1!.z<Math.cos(.3))continue;
        // Nor just round a sharp corner, where a car coming round has not straightened up yet.
        const [e0,e1]=[-1,1].map(k=>pointAtAlong(road,along+k*(size.length/2+14)).direction);
        if(e0!.x*e1!.x+e0!.z*e1!.z<Math.cos(.6))continue;
        // Nor across a kink in the kerb (a straight car there sticks out into the road at one end).
        {
          const h=headingFromDirection(p.direction),fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h);
          const inner=Math.min(...[-1,1].flatMap(a=>[-1,1].map(b=>Math.abs(sampleRoad(road,c.x+fx*a*size.length/2+rx*b*size.width/2,c.z+fz*a*size.length/2+rz*b*size.width/2).lateral))));
          if(half-inner>size.width+.25)continue;
        }
        // Not within 10 m of a junction (Highway Code rule 243), whether or not the junction is listed: no other
        // road's carriageway within 10 m of either end of the car. (A car turning in has straightened up by then.)
        if(ends.some(q=>roadsBy.at(q).some(({road:o})=>o.id!==road.id&&sampleRoad(o,q.x,q.z).distance-roadHalfWidth(o)<JUNCTION_CLEAR-1)))continue;
        // Not just before a line on its side: it faces the way the traffic there goes.
        if(lines.get(road.id)?.some(l=>l.dir===(side<0?1:-1)&&(l.along-along)*l.dir>0&&(l.along-along)*l.dir-size.length/2<BEFORE_LINE))continue;
        // A side road joins here (its carriageway at the kerb, or just ahead or behind): keep the mouth clear.
        if([p,...ends].some(q=>{const k=kerbOf(q);return onOtherCarriageway(location,k.x,k.z,road.id,6)}))continue;
        if(location.crossings.some(x=>x.roadId===road.id&&Math.abs(x.along-along)<(x.kind==='zebra'?x.zigzagMarks*2+8:14)))continue;
        // (On its own side it faces the way the traffic there goes: what is ahead of it is what a car passing it comes to.)
        if(location.crossings.some(x=>{
          const ahead=(x.along-along)*(side<0?1:-1);
          return x.roadId===road.id&&ahead>0&&ahead-size.length/2-x.width/2<x.zigzagMarks*2+BEFORE_CROSSING;
        }))continue;
        // (Nor at traffic lights: their line, and where people cross beyond it, are not always a crossing of the place's own.)
        if(location.signals.some(g=>g.stops.some(q=>q.roadId===road.id&&Math.abs(q.along-along)<14)))continue;
        if(stops.near(c,22))continue;
        if(lamps.near(c,size.length/2+.3)||zigzags.near(c,size.length/2+.5))continue;
        if(Math.hypot(c.x-sp.x,c.z-sp.z)<30)continue;
        if(blocks.near(c,12))continue;
        // Not overlapping another parked car (one on a crossing street's kerb, at a corner).
        if(parked.near(c,size.length+.6))continue;
        const heading=headingFromDirection(side<0?p.direction:{x:-p.direction.x,z:-p.direction.z});
        parked.add(c);
        const id=`kerb-car-${out.cars.length}`;
        out.cars.push({id,model,colour,x:c.x,z:c.z,heading,y:road.surfaceHeight+.006});
        out.colliders.push({id,kind:'parked-vehicle',position:c,headingDeg:heading*180/Math.PI,size:{width:size.width*.9,depth:size.length,height:size.height},occludes:true,shape:'box'});
      }
    }
  }
}
