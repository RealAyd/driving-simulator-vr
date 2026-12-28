import type {Pose,Vec2} from '../contracts';
import type {Moment} from '../actors/traffic';
import {frameQuestion,fromCar,lensOf,onScreen,shotEye,standsBetween,type Lens,type Tall} from './framing';

/** The driver's eye, and the camera behind the car: how far back and up (metres). */
const EYES=[[0,1.2],[8.5,3.6]] as const;
/** Whether a place is behind buildings from the driver's seat and from the camera behind the car, all of a car standing there. */
export function outOfSight(tall:readonly Tall[]):(car:Pose,p:Vec2)=>boolean{
  const walls=tall.filter(t=>!t.thin&&!t.small&&!t.low&&!t.leaves&&t.from<.5);
  return (car,p)=>{
    const {x,z}=car.position,fx=Math.sin(car.heading),fz=-Math.cos(car.heading),near=walls.filter(t=>Math.hypot(t.x-x,t.z-z)<150);
    return EYES.every(([back,up])=>{
      const eye={x:x-fx*back,y:up,z:z-fz*back},l=Math.hypot(p.x-eye.x,p.z-eye.z)||1,ax=-(p.z-eye.z)/l,az=(p.x-eye.x)/l;
      return [-2.2,0,2.2].every(k=>standsBetween(eye,{x:p.x+ax*k,y:1.6,z:p.z+az*k},near));
    });
  };
}

/** How much of the screen the question's panel and the buttons along the top take (the phone on its side, shares of half of it), and a place's edge in what is left. */
const PANEL=2*381/844,TOP=120/390,EDGE=.03;
/**
 * How high a car standing at a place would be in the picture at a question (a share of the picture's height), or 0 where it would not be seen: under
 * the panel, behind a building, or itself before whoever the question is about. The picture is worked out as the app does when the question comes,
 * with what stands about then not yet known.
 */
export function picturedAt(tall:readonly Tall[],lens:Lens):(m:Moment,p:Vec2,heading:number)=>number{
  const views=new Map<string,(p:Vec2,heading:number)=>number>();
  return (m,p,heading)=>{
    let view=views.get(m.key);
    if(!view){
      const car={position:{x:m.car.x,y:0,z:m.car.z},heading:m.car.heading},fx=Math.sin(m.car.heading),fz=-Math.cos(m.car.heading),at=m.about??{x:m.car.x+fx*30,z:m.car.z+fz*30};
      const seen=fromCar(car,{at,meets:at,way:[4,8,12].map(d=>({x:m.car.x+fx*d,z:m.car.z+fz*d}))},tall),free={left:m.right?-1:PANEL-1,right:m.right?1-PANEL:1,bottom:-1,top:1-TOP};
      const shot=frameQuestion(m.frame,seen.subject,free,lens,seen.tall),walls=seen.tall.filter(t=>!t.thin&&!t.small&&!t.low&&!t.leaves),signs=seen.tall.filter(t=>t.sign&&t.small),who=seen.subject.at;
      const eye=shot&&shotEye(shot),wide=shot&&lensOf(shot,lens);
      view=(q,h)=>{
        if(!shot||!eye||!wide)return 0;
        const c=fromCar(car,{at:q},[]).subject.at,on=onScreen(eye,shot.look,{x:c.x,y:.8,z:c.z},wide);
        if(!on||on.x<free.left+EDGE||on.x>free.right-EDGE||on.y<free.bottom||on.y>free.top||standsBetween(eye,{x:c.x,y:1.2,z:c.z},walls))return 0;
        // (Not before the one asked about, any of them.)
        const it=[{x:c.x,z:c.z,heading:h-m.car.heading,halfWidth:1.1,halfDepth:2.4,height:1.7,from:0}];
        if(m.about&&[-.8,0,.8].some(k=>[.3,1,1.6].some(y=>standsBetween(eye,{x:who.x+k,y,z:who.z},it))))return 0;
        // (Nor before a sign.)
        if(signs.some(t=>standsBetween(eye,{x:t.x,y:(t.from+t.height)/2,z:t.z},it)))return 0;
        const [top,foot]=[1.5,0].map(y=>onScreen(eye,shot.look,{x:c.x,y,z:c.z},wide));
        return top&&foot?Math.abs(top.y-foot.y)/2:0;
      };
      if(views.size>30)views.clear();
      views.set(m.key,view);
    }
    return view(p,heading);
  };
}
