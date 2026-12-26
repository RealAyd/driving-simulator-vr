import type {Location,Road,Vec2} from '../contracts';
import {pointAtAlong,roadsNear} from './roadGeometry';
import {MEET,roadLength} from './roadParts';

/** A street as it is driven, on over the places where the map cuts it into pieces (at every junction, crossing and change). */

const STRAIGHT=Math.cos(35*Math.PI/180);
/** The direction a road leaves one of its ends by (into the road), from the first few metres. */
export function leaving(road:Road,atEnd:boolean):Vec2{
  const length=roadLength(road),a=pointAtAlong(road,atEnd?length:0),b=pointAtAlong(road,atEnd?Math.max(0,length-6):Math.min(length,6)),d=Math.hypot(b.x-a.x,b.z-a.z)||1;
  return {x:(b.x-a.x)/d,z:(b.z-a.z)/d};
}
/** The other roads that end where this one does, each with the way it leaves there. */
export function meeting(location:Pick<Location,'roads'>,road:Road,atEnd:boolean):Array<{road:Road;atEnd:boolean;out:Vec2}>{
  const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
  return roadsNear(location.roads,end.x,end.z).flatMap(o=>o===road?[]:[false,true].flatMap(e=>{
    const p=e?o.centreline.at(-1)!:o.centreline[0]!;
    return Math.hypot(p.x-end.x,p.z-end.z)<MEET?[{road:o,atEnd:e,out:leaving(o,e)}]:[];
  }));
}
/** The piece a road runs straight on into at one of its ends (within 35 degrees), or null. */
export function straightOn(location:Pick<Location,'roads'>,road:Road,atEnd:boolean){
  const into=leaving(road,atEnd);
  return meeting(location,road,atEnd).map(o=>({...o,dot:o.out.x*into.x+o.out.z*into.z})).filter(o=>o.dot<-STRAIGHT).sort((a,b)=>a.dot-b.dot)[0]??null;
}
/** Metres on from a place on a road (`dir`: which way along it; less than nothing: back), on the pieces it runs straight on into too, and
 * the way driven there (`way`: along that piece); null past where it ends. */
export function onAlong(location:Pick<Location,'roads'>,road:Road,along:number,dir:1|-1,metres:number):(Vec2&{dir:Vec2;road:Road;along:number;way:1|-1})|null{
  let r=road,to:1|-1=metres<0?(dir===1?-1:1):dir,left=Math.abs(metres),at=along;
  for(let k=0;k<8;k++){
    const length=roadLength(r),room=to>0?length-at:at;
    if(left<=room){
      const p=pointAtAlong(r,at+to*left),w=(metres<0?-to:to) as 1|-1;
      return {x:p.x,z:p.z,dir:{x:p.direction.x*w,z:p.direction.z*w},road:r,along:at+to*left,way:w};
    }
    const next=straightOn(location,r,to>0);
    if(!next)return null;
    left-=room;r=next.road;to=next.atEnd?-1:1;at=next.atEnd?roadLength(r):0;
  }
  return null;
}
