import {headingFromDirection,type Location,type Road,type Vec2} from '../contracts';
import {pavementWidthAt,roadHalfWidth,sampleRoad,surfaceAt} from './roadGeometry';
import {homeUnits} from './houseModels';
import {CAR_MODELS,PARKED_CAR_COLOURS,driveCarModels,parkedSize} from '../assets/carSpecs';
import type {BoundaryKind,StreetLayout} from './streetscape';
import type {TownBuilding,TownWall} from './townscape';

/**
 * What stands between a mapped home and the pavement: a path to each front door, a drive where there is room (most
 * with a car on it), and the street's kind of front boundary (low wall, hedge, picket fence or open lawn) with gaps for both. The map has the
 * houses but not this, so it is typical, not surveyed; the same every time for a street. Never on a road or pavement.
 */
const HEIGHT={wall:.72,hedge:1.05,fence:.9} as const,THICKNESS={wall:.22,hedge:.6,fence:.06} as const;
/** Shallowest and deepest front garden given one (metres from the front wall to the back of the pavement). */
const SHALLOW=1.1,DEEP=16;
const DRIVE_WIDTH=2.7,DRIVE_DEPTH=4.9,PATH=.5;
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
function parkOn(id:string,s:number,deep:number,at:(s:number,off:number)=>Vec2,out:Vec2,y:number,layout:StreetLayout):void{
  const roll=(what:string)=>hash(`${id}-${what}`);
  if(roll('car')%100>=CARS)return;
  const models=driveCarModels().filter(m=>parkedSize(CAR_MODELS[m]).length<=deep-CAR_ROOM*2);
  if(!models.length)return;
  const model=models[roll('model')%models.length]!,size=parkedSize(CAR_MODELS[model]),spare=deep-CAR_ROOM*2-size.length;
  const c=at(s,CAR_ROOM+size.length/2+Math.min(spare,3)*(roll('where')%100)/100),heading=headingFromDirection(roll('way')%5?{x:-out.x,z:-out.z}:out);
  layout.cars.push({id:`drive-car-${id}`,model,colour:PARKED_CAR_COLOURS[roll('colour')%PARKED_CAR_COLOURS.length]!,x:c.x,z:c.z,heading,y});
  layout.colliders.push({id:`drive-car-${id}`,kind:'parked-vehicle',position:c,headingDeg:heading*180/Math.PI,size:{width:size.width,depth:size.length,height:size.height},occludes:true,shape:'box'});
}

export interface HomeFront{building:TownBuilding;wall:TownWall;road:Road}

export function frontGardens(location:Location,fronts:readonly HomeFront[],out:StreetLayout,inBuilding:(p:Vec2,margin:number)=>boolean):void{
  for(const {building:t,wall:w,road} of fronts){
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
    if(!(Math.min(left,right,middle)>=SHALLOW)||middle>DEEP||Math.abs(left-right)>Math.max(4,len*.5))continue;
    // The pavement's back edge along this front, as a line from its left to its right end.
    const edge=(s:number)=>left+(right-left)*s/len;
    const free=(p:Vec2)=>!surfaceAt(location,p.x,p.z)&&!inBuilding(p,.1);
    const y=t.y+.008,style=styleOf(road,t),units=homeUnits(t,len),gaps:Array<[number,number]>=[];
    for(const h of units){
      const d=h.door;
      out.pads.push({kind:'path',corners:[at(d-PATH,edge(d-PATH)),at(d+PATH,edge(d+PATH)),at(d+PATH,0),at(d-PATH,0)],y});
      gaps.push([d-PATH-.05,d+PATH+.05]);
      // A drive on the side away from the door, where a car fits clear of the pavement.
      const own=hash(`${t.id}-drive-${h.from.toFixed(1)}`)%100;
      if(h.to-h.from<4.6||edge((h.from+h.to)/2)<DRIVE_DEPTH||own>=(h.to-h.from>6?66:42))continue;
      const away=d>(h.from+h.to)/2,s0=away?h.from+.15:h.to-.15-DRIVE_WIDTH,s1=s0+DRIVE_WIDTH;
      if(!free(at((s0+s1)/2,edge((s0+s1)/2)-1)))continue;
      out.pads.push({kind:'drive',corners:[at(s0,edge(s0)),at(s1,edge(s1)),at(s1,0),at(s0,0)],y:y-.002});
      parkOn(`${t.id}-drive-${h.from.toFixed(1)}`,(s0+s1)/2,edge((s0+s1)/2),at,n,y,out);
      gaps.push([s0-.05,s1+.05]);
    }
    if(!style||middle<1.6&&style==='hedge')continue;
    // The boundary itself, between the openings.
    const inset=THICKNESS[style]/2+.05;
    gaps.sort((a,b)=>a[0]-b[0]);
    let from=0;
    const piece=(s0:number,s1:number)=>{
      if(s1-s0<.5)return;
      const a=at(s0,edge(s0)-inset),b=at(s1,edge(s1)-inset),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      if(![a,mid,b].every(free))return;
      out.strips.push({kind:style,a,b,height:HEIGHT[style],thickness:THICKNESS[style],y:t.y});
      out.colliders.push({id:`${t.id}-front-${out.strips.length}`,kind:'hedge',position:mid,headingDeg:headingFromDirection({x:b.x-a.x,z:b.z-a.z})*180/Math.PI,
        size:{width:THICKNESS[style],depth:Math.hypot(b.x-a.x,b.z-a.z),height:HEIGHT[style]},occludes:false,shape:'box'});
    };
    for(const [g0,g1] of gaps){piece(from,Math.min(len,g0));from=Math.max(from,g1)}
    piece(from,len);
  }
}
