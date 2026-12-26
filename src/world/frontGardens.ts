import {headingFromDirection,type Location,type Road,type Vec2} from '../contracts';
import {insidePolygon,pavementWidthAt,roadHalfWidth,sampleRoad,surfaceAt,partsOf} from './roadGeometry';
import {homeUnits} from './houseModels';
import {CAR_MODELS,PARKED_CAR_COLOURS,driveCarModels,parkedSize} from '../assets/carSpecs';
import type {BoundaryKind,StreetLayout} from './streetscape';
import type {TownBuilding,TownWall} from './townscape';
import {withGateways,type InTheWay} from './routeWays';
import {boxesMeet,standsOn} from './parkedCars';
import {Spots} from './spots';
import {all,type Steps} from './steps';

/**
 * What stands between a mapped home and the pavement: a path to each front door, a drive where there is room (most
 * with a car on it), and the street's kind of front boundary (low wall, hedge, picket fence or open lawn) with gaps for both. The map has the
 * houses but not this, so it is typical, not surveyed; the same every time for a street. Never on a road or pavement.
 */
const HEIGHT={wall:.72,hedge:1.05,fence:.9} as const;
export const THICKNESS={wall:.22,hedge:.6,fence:.06} as const;
/** One cut low (metres), and how far a place is from it. */
const LOW=.4;
const toLine=(p:Vec2,a:Vec2,b:Vec2)=>{const x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));return Math.hypot(a.x+x*t-p.x,a.z+z*t-p.z)};
/** Shallowest and deepest front garden given one (metres from the front wall to the back of the pavement). */
const SHALLOW=1.1,DEEP=16;
const DRIVE_WIDTH=2.7,DRIVE_DEPTH=4.9,PATH=.5;
/** From here on a drive is looked at for what is built on it: nearer, there is the house's own wall (metres). */
const AT_WALL=.3,AT_PAVEMENT=.7;
/** Drives with a car on them (of 100), and the room left behind it, short of the pavement (metres). */
const CARS=62,CAR_ROOM=.3;

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
/** Each street has one sort of front boundary, most of the time. */
function styleOf(road:Road,t:TownBuilding):BoundaryKind|null{
  const h=hash(road.name??road.id)%100,own=hash(`${t.id}-front`)%100;
  const pick=(n:number):BoundaryKind|null=>n<34?'wall':n<56?'hedge':n<66?'fence':null;
  return pick(own<22?own*4:h);
}

/** A car on a drive `deep` metres deep, most of the time: nearly always driven in forwards, close to the house or back
 * towards the pavement, always clear of both. */
function parkOn(id:string,s:number,deep:number,at:(s:number,off:number)=>Vec2,out:Vec2,y:number,layout:StreetLayout,cars:Spots<ReturnType<typeof standsOn>>,inWay:InTheWay):void{
  const roll=(what:string)=>hash(`${id}-${what}`);
  if(roll('car')%100>=CARS)return;
  const models=driveCarModels().filter(m=>parkedSize(CAR_MODELS[m]).length<=deep-CAR_ROOM*2);
  if(!models.length)return;
  const model=models[roll('model')%models.length]!,size=parkedSize(CAR_MODELS[model]),spare=deep-CAR_ROOM*2-size.length;
  const c=at(s,CAR_ROOM+size.length/2+Math.min(spare,3)*(roll('where')%100)/100),heading=headingFromDirection(roll('way')%5?{x:-out.x,z:-out.z}:out);
  if([-.5,0,.5].some(k=>inWay({x:c.x+out.x*k*size.length,z:c.z+out.z*k*size.length},1.3,1.9)))return;
  // (Nor on the car of the drive next to it, where two homes stand at an angle. Wallasey 1.)
  const box=standsOn({model,x:c.x,z:c.z,heading});
  if(cars.near(c,7,o=>boxesMeet(o,box)))return;
  cars.add(box);
  layout.cars.push({id:`drive-car-${id}`,model,colour:PARKED_CAR_COLOURS[roll('colour')%PARKED_CAR_COLOURS.length]!,x:c.x,z:c.z,heading,y});
  layout.colliders.push({id:`drive-car-${id}`,kind:'parked-vehicle',position:c,headingDeg:heading*180/Math.PI,size:{width:size.width,depth:size.length,height:size.height},occludes:true,shape:'box'});
}

export interface HomeFront{building:TownBuilding;wall:TownWall;road:Road}

/** Whether a mapped hedge, wall or fence runs within about a metre of a point. */
function nearBoundary(boundaries:Location['boundaries']):(p:Vec2)=>boolean{
  const cells=new Set<number>(),cell=(i:number,j:number)=>i*65537+j;
  for(const {line} of boundaries)line.slice(1).forEach((b,i)=>{
    const a=line[i]!,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.8));
    for(let k=0;k<=n;k++)cells.add(cell(Math.round(a.x+(b.x-a.x)*k/n),Math.round(a.z+(b.z-a.z)*k/n)));
  });
  return p=>{
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(cells.has(cell(Math.round(p.x)+i,Math.round(p.z)+j)))return true;
    return false;
  };
}

/** Ground the map says is hard: a home beside it has no garden there, nor a path or a drive across it. */
const HARD:ReadonlySet<Location['areas'][number]['kind']>=new Set(['paved','yard','parking','street','access']);
/** Whether a point is on ground the map says is paved, a yard, a car park or a lane. */
function onHardGround(areas:Location['areas']):(p:Vec2)=>boolean{
  const CELL=50,cells=new Map<number,Array<{polygon:readonly Vec2[];x0:number;x1:number;z0:number;z1:number}>>();
  for(const {kind,polygon} of areas){
    if(!HARD.has(kind))continue;
    const xs=polygon.map(p=>p.x),zs=polygon.map(p=>p.z),box={polygon,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
    for(let i=Math.floor(box.x0/CELL);i<=Math.floor(box.x1/CELL);i++)for(let j=Math.floor(box.z0/CELL);j<=Math.floor(box.z1/CELL);j++){
      const k=i*65537+j;(cells.get(k)??cells.set(k,[]).get(k)!).push(box);
    }
  }
  return p=>!!cells.get(Math.floor(p.x/CELL)*65537+Math.floor(p.z/CELL))?.some(b=>p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1&&insidePolygon(p,b.polygon));
}

export const frontGardens=(...of:Parameters<typeof gardenSteps>):void=>all(gardenSteps(...of));
export function* gardenSteps(location:Location,fronts:readonly HomeFront[],out:StreetLayout,inBuilding:(p:Vec2,margin:number)=>boolean,inWay:InTheWay,between:(p:Vec2)=>boolean=()=>false):Steps{
  const mapped=nearBoundary(location.boundaries),hard=location.ground==='paved'?()=>true:onHardGround(location.areas),cars=new Spots(7,out.cars.map(standsOn));
  for(const {building:t,wall:w,road} of fronts){
    yield;
    const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z),u={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len},n=w.out;
    const at=(s:number,off:number):Vec2=>({x:w.a.x+u.x*s+n.x*off,z:w.a.z+u.z*s+n.z*off});
    // From the front wall straight out to the back of the pavement, `s` metres along the wall.
    const reach=(s:number):number=>{
      let d=0;
      for(let i=0;i<7;i++){
        const p=at(s,d),r=sampleRoad(road,p.x,p.z),gap=r.distance-roadHalfWidth(road)-pavementWidthAt(road,r.along,Math.sign(r.lateral)||1);
        if(Math.abs(gap)<.03)break;
        d+=gap;
        if(d<0||d>DEEP+4)return Infinity;
      }
      return d;
    };
    const left=reach(0),right=reach(len),middle=reach(len/2);
    // (No pavement found from either end: both are endless, and their difference is no number.)
    if(!(Math.min(left,right,middle)>=SHALLOW)||middle>DEEP||!(Math.abs(left-right)<=Math.max(4,len*.5)))continue;
    // The pavement's back edge along this front, as a line from its left to its right end.
    const edge=(s:number)=>left+(right-left)*s/len;
    // (Half way out, and across: a home beside a yard, over a shop or on a square opens straight onto it.)
    if([.15,.5,.85].some(k=>hard(at(len*k,edge(len*k)/2))))continue;
    const free=(p:Vec2)=>!surfaceAt(location,p.x,p.z)&&!inBuilding(p,.1);
    // Whether a porch, a wing or the house next door stands on a drive between `s0` and `s1`: each metre of it, middle and sides.
    const builtOn=(s0:number,s1:number)=>(s0===s1?[s0]:[s0,(s0+s1)/2,s1]).some(s=>{
      const end=edge(s);
      for(let d=AT_WALL;d<end;d++)if(inBuilding(at(s,d),0))return true;
      return false;
    });
    // (A home on a corner, looking across the side road at the road it fronts: no path or drive of its is laid over the side road, nor
    // over its pavement, a square or a yard: a slab of another colour there.)
    const overRoad=(s0:number,s1:number)=>[s0,s1].some(s=>{
      const end=edge(s);
      for(let d=AT_WALL;d<end;d+=.5){const p=at(s,d),on=surfaceAt(location,p.x,p.z)?.kind;if(on==='carriageway'||d<end-AT_PAVEMENT&&(on||hard(p)))return true}
      return false;
    });
    const y=t.y+.008,style=styleOf(road,t),units=homeUnits(t,len),gaps:Array<[number,number]>=[];
    for(const h of units){
      const d=h.door;
      if(hard(at(d,edge(d)/2))||overRoad(d-PATH,d+PATH))continue;
      out.pads.push({kind:'path',corners:[at(d-PATH,edge(d-PATH)),at(d+PATH,edge(d+PATH)),at(d+PATH,0),at(d-PATH,0)],y});
      gaps.push([d-PATH-.05,d+PATH+.05]);
      // A drive on the side away from the door, where a car fits clear of the pavement.
      const own=hash(`${t.id}-drive-${h.from.toFixed(1)}`)%100;
      if(h.to-h.from<4.6||edge((h.from+h.to)/2)<DRIVE_DEPTH||own>=(h.to-h.from>6?66:42))continue;
      const away=d>(h.from+h.to)/2,s0=away?h.from+.15:h.to-.15-DRIVE_WIDTH,s1=s0+DRIVE_WIDTH;
      if(!free(at((s0+s1)/2,edge((s0+s1)/2)-1))||hard(at((s0+s1)/2,edge((s0+s1)/2)/2))||builtOn(s0,s1)||overRoad(s0,s1))continue;
      out.pads.push({kind:'drive',corners:[at(s0,edge(s0)),at(s1,edge(s1)),at(s1,0),at(s0,0)],y:y-.002});
      parkOn(`${t.id}-drive-${h.from.toFixed(1)}`,(s0+s1)/2,edge((s0+s1)/2),at,n,y,out,cars,(p,a,b)=>hard(p)||inWay(p,a,b));
      gaps.push([s0-.05,s1+.05]);
    }
    if(!style||middle<1.6&&style==='hedge')continue;
    // (None across the front of a wing, or of a shop that stands before the house: that one has doors of its own.)
    for(let s=.5;s<len;s++)if(builtOn(s,s))gaps.push([s-.5,s+.5]);
    // The boundary itself, between the openings.
    const inset=THICKNESS[style]/2+.05;
    gaps.sort((a,b)=>a[0]-b[0]);
    let from=0;
    const piece=(s0:number,s1:number)=>{
      if(s1-s0<.5)return;
      const start=at(s0,edge(s0)-inset),end=at(s1,edge(s1)-inset),mid={x:(start.x+end.x)/2,z:(start.z+end.z)/2};
      if(![start,mid,end].every(free)||[start,mid,end].some(p=>mapped(p)||between(p)))return;
      // (Nor across a street between those, its pavements too: a long row's front with a side road's end in it. Melton Mowbray, Jarvis Drive.)
      for(const [a,b] of partsOf(start,end,p=>!surfaceAt(location,p.x,p.z)).flatMap(([p,q])=>withGateways(p,q,inWay))){
        // (Cut low where it would hide someone the learner must see: kerbClear.ts.)
        const height=location.kerbClear?.some(c=>toLine(c,a,b)<THICKNESS.hedge)?LOW:HEIGHT[style];
        out.strips.push({kind:style,a,b,height,thickness:THICKNESS[style],y:t.y});
        out.colliders.push({id:`${t.id}-front-${out.strips.length}`,kind:'hedge',position:{x:(a.x+b.x)/2,z:(a.z+b.z)/2},headingDeg:headingFromDirection({x:b.x-a.x,z:b.z-a.z})*180/Math.PI,
          size:{width:THICKNESS[style],depth:Math.hypot(b.x-a.x,b.z-a.z),height},occludes:false,shape:'box'});
      }
    };
    for(const [g0,g1] of gaps){piece(from,Math.min(len,g0));from=Math.max(from,g1)}
    piece(from,len);
  }
}
