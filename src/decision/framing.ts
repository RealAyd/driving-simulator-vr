import {degToRad,type Location,type Pose,type Vec2,type Vec3} from '../contracts';
import type {StreetLayout} from '../world/streetscape';

/**
 * The picture at a question, from outside the learner's car: the car, the road user the question is about and the
 * street round them, in the part of the screen the question's panel leaves free. Each place's own framing (`frame`:
 * which side of the car the camera is on) is where it starts from; the nearest one that shows everything is taken.
 * Pure: no scene. Everything here is in the car's own frame, metres: x to its right, z behind it, y up.
 */

/** A place's own framing: turned round the car (degrees; negative shows the right) and raised (degrees). */
export interface Frame{yaw:number;pitch:number;shift?:number}
/** A camera: round the car and raised (degrees), how far back (metres), and the point it looks at. */
export interface Shot{yaw:number;pitch:number;back:number;look:Vec3}
/** The part of the picture that nothing covers, from its middle: -1 to 1 across (right positive) and up. */
export interface Free{left:number;right:number;bottom:number;top:number}
/** Half the picture, across and up (radians). */
export interface Lens{halfAcross:number;halfUp:number}
/** Something tall that hides what is behind it: a building (its middle, size and heading), a tree's crown, or a post
 * (`thin`: it hides little, but spoils the picture across the car). */
export interface Tall{x:number;z:number;halfWidth:number;halfDepth:number;heading:number;height:number;from:number;thin?:boolean}
export interface Subject{
  /** The road user, or where the next one would come from. */
  at:Vec2;
  /** Where its way meets the car's. */
  meets?:Vec2|null;
  /** The car's way from here, for the next few metres. */
  way?:readonly Vec2[];
}

/** What a place has that can stand between the camera and a road user: buildings, the crowns of trees, lamp posts. */
export function tallThings(place:Location,layout:StreetLayout|null):Tall[]{
  return [
    ...[...place.blocks,...(layout?.colliders??[])].filter(b=>b.kind==='building').map(b=>({x:b.position.x,z:b.position.z,halfWidth:b.size.width/2,halfDepth:b.size.depth/2,heading:degToRad(b.headingDeg),height:b.size.height,from:0})),
    ...(layout?.trees??[]).map(t=>({x:t.x,z:t.z,halfWidth:t.radius*.8,halfDepth:t.radius*.8,heading:0,height:t.height,from:t.height*.35})),
    ...(layout?.lamps??[]).map(l=>({x:l.x,z:l.z,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true}))
  ];
}
/** The subject of a question and the tall things near it, as seen from the car (its own frame). */
export function fromCar(car:Pose,s:Subject,tall:readonly Tall[]):{subject:Subject;tall:Tall[]}{
  const {position:c,heading}=car,cos=Math.cos(heading),sin=Math.sin(heading);
  const local=(p:Vec2)=>{const x=p.x-c.x,z=p.z-c.z;return {x:x*cos+z*sin,z:-x*sin+z*cos}};
  return {subject:{at:local(s.at),meets:s.meets?local(s.meets):null,way:(s.way??[]).map(local)},
    tall:tall.filter(t=>Math.hypot(t.x-c.x,t.z-c.z)<(t.thin?16:90)).map(t=>({...t,...local(t),heading:t.heading-heading}))};
}
/** A place's own framing as a camera: on its circle round the car, looking at the car, and on past it when behind it. */
export function ownShot(f:Frame):Shot{
  const ahead=Math.max(0,Math.cos(f.yaw*RAD));
  return {yaw:f.yaw,pitch:f.pitch,back:BACKS[0]!,look:{x:f.shift??0,y:.6*(1-ahead),z:-7*ahead*ahead}};
}
/** Whether a camera shows the road user clear of what is over the picture, with no building or tree before it. */
export function shows(shot:Shot,at:Vec2,free:Free,lens:Lens,tall:readonly Tall[]=[]):boolean{
  const p={x:at.x,y:1,z:at.z},e=shotEye(shot);
  return inside(onScreen(e,shot.look,p,lens),free)&&!hidden(e,p,tall.filter(t=>!t.thin));
}

/** How far round from the place's own framing, how high, and how far back the camera may go. */
const TURNS=[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60,70,-70,80,-80,90,-90],PITCHES=[17,20,23,26,30,35,40],BACKS=[8.15,9.5,11,13];
/** The height looked for: the street and the sky line in the picture, the road markings still clear (degrees). */
const LOW=22;
/** Room kept round the car and the road user inside the free part (fractions of half the picture). */
const ROOM=.05;
/** The learner's car: half its width and length, its height (metres). */
const CAR={halfWidth:.95,halfLength:2.25,height:1.55};
const RAD=Math.PI/180;

interface Eye{x:number;y:number;z:number}
const eyeAt=(yaw:number,pitch:number,back:number):Eye=>{const flat=back*Math.cos(pitch*RAD);return {x:flat*Math.sin(yaw*RAD),y:back*Math.sin(pitch*RAD),z:flat*Math.cos(yaw*RAD)}};

/** Where a point shows in the picture (-1 to 1 across and up from its middle); null: behind the camera. */
export function onScreen(eye:Vec3,look:Vec3,p:Vec3,lens:Lens):{x:number;y:number}|null{
  const f={x:look.x-eye.x,y:look.y-eye.y,z:look.z-eye.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z)||1e-9;
  const r={x:-f.z/flat,z:f.x/flat},sin=f.y/n,cos=flat/n,ux=-f.x/flat*sin,uz=-f.z/flat*sin;
  const v={x:p.x-eye.x,y:p.y-eye.y,z:p.z-eye.z},depth=(v.x*f.x+v.y*f.y+v.z*f.z)/n;
  if(depth<=.1)return null;
  return {x:(v.x*r.x+v.z*r.z)/depth/Math.tan(lens.halfAcross),y:(v.x*ux+v.y*cos+v.z*uz)/depth/Math.tan(lens.halfUp)};
}
export const shotEye=(s:Shot):Vec3=>eyeAt(s.yaw,s.pitch,s.back);
const inside=(q:{x:number;y:number}|null,f:Free,room=0)=>!!q&&q.x>=f.left+room&&q.x<=f.right-room&&q.y>=f.bottom+room&&q.y<=f.top-room;

/** Whether something tall stands between two points. */
function hidden(a:Vec3,b:Vec3,tall:readonly Tall[]):boolean{
  return tall.some(t=>{
    // (In its own frame: the part of the line over it, and how high the line is there.)
    const c=Math.cos(t.heading),s=Math.sin(t.heading),to=(p:Vec3)=>{const dx=p.x-t.x,dz=p.z-t.z;return {u:dx*c+dz*s,v:-dx*s+dz*c}};
    const p=to(a),q=to(b);
    let lo=0,hi=1;
    for(const [m,d,h] of [[p.u,q.u-p.u,t.halfWidth],[p.v,q.v-p.v,t.halfDepth]] as const){
      if(Math.abs(d)<1e-9){if(Math.abs(m)>h)return false;continue}
      const x=(-h-m)/d,y=(h-m)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
    }
    if(lo>=hi)return false;
    const y0=a.y+(b.y-a.y)*lo,y1=a.y+(b.y-a.y)*hi;
    return Math.min(y0,y1)<t.height&&Math.max(y0,y1)>t.from;
  });
}

/**
 * The camera for a question about `subject`: the nearest to the place's own framing with the car and the road user clear
 * of what is over the picture, and the street and the sky line round them. Null: no camera within reach shows both.
 */
export function frameQuestion(frame:Frame,subject:Subject,free:Free,lens:Lens,tall:readonly Tall[]=[]):Shot|null{
  const {at}=subject,far=Math.hypot(at.x,at.z)||1;
  // The car's corners; the road user's middle and its two ends, side on.
  const car:Vec3[]=[];
  for(const x of [-CAR.halfWidth,CAR.halfWidth])for(const z of [-CAR.halfLength,CAR.halfLength])for(const y of [0,CAR.height])car.push({x,y,z});
  const user:Vec3[]=[{x:at.x,y:.1,z:at.z},{x:at.x,y:1.6,z:at.z},{x:at.x-at.z/far*1.4,y:.8,z:at.z+at.x/far*1.4},{x:at.x+at.z/far*1.4,y:.8,z:at.z-at.x/far*1.4}];
  const thin=tall.filter(t=>t.thin),solid=tall.filter(t=>!t.thin),middle:Vec3={x:at.x,y:1.2,z:at.z};
  const body:Vec3[]=[-1,1].flatMap(x=>[-2,0,2].map(z=>({x:x*.7,y:.9,z})));
  const must=[...car,...user],extra:Vec3[]=[...(subject.meets?[subject.meets]:[]),...(subject.way??[])].map(p=>({x:p.x,y:0,z:p.z}));
  const move=(yaw:number,pitch:number,back:number)=>Math.abs(((yaw-frame.yaw+540)%360)-180)/45+Math.abs(pitch-LOW)/14+(back-BACKS[0]!)/3.5;
  const cost=(yaw:number,pitch:number,back:number,look:Vec3):number=>{
    const e=eyeAt(yaw,pitch,back),seen=must.map(p=>onScreen(e,look,p,lens));
    if(!seen.every(q=>inside(q,free,ROOM)))return Infinity;
    if(solid.some(t=>{const c=Math.cos(t.heading),s=Math.sin(t.heading),dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*c+dz*s)<t.halfWidth+.6&&Math.abs(-dx*s+dz*c)<t.halfDepth+.6&&e.y<t.height&&e.y>t.from-.5}))return Infinity;
    if(hidden(e,{x:0,y:1.2,z:0},solid))return Infinity;
    // Behind the learner's own car, or behind a building: not seen.
    const own=seen.slice(0,car.length) as Array<{x:number;y:number}>,mid=onScreen(e,look,{x:at.x,y:.8,z:at.z},lens)!;
    const covered=mid.x>Math.min(...own.map(q=>q.x))&&mid.x<Math.max(...own.map(q=>q.x))&&mid.y>Math.min(...own.map(q=>q.y))&&mid.y<Math.max(...own.map(q=>q.y));
    return move(yaw,pitch,back)+(covered?6:0)+(hidden(e,middle,solid)?4:0)
      +(thin.length?body.filter(p=>hidden(e,p,thin)).length*.4+(hidden(e,middle,thin)?.6:0):0)
      +(extra.length?extra.filter(p=>!inside(onScreen(e,look,p,lens),free)).length/extra.length*1.5:0);
  };
  let best:{cost:number;shot:Shot}|null=null;
  const across=(x:number)=>Math.atan(x*Math.tan(lens.halfAcross)),up=(y:number)=>Math.atan(y*Math.tan(lens.halfUp));
  for(const turn of TURNS)for(const pitch of PITCHES)for(const back of BACKS){
    const yaw=((frame.yaw+turn+540)%360)-180,e=eyeAt(yaw,pitch,back);
    if(best&&move(yaw,pitch,back)>=best.cost)continue;
    // Turned so that both fit across, the pair in the middle of the free part: angles from straight at the car.
    const to=Math.atan2(-e.x,e.z),angle=(p:Vec3)=>{const a=Math.atan2(p.x-e.x,-(p.z-e.z))-to;return Math.atan2(Math.sin(a),Math.cos(a))};
    const sides=must.map(angle),l=Math.min(...sides),r=Math.max(...sides);
    const least=r-across(free.right-ROOM),most=l-across(free.left+ROOM);
    if(least>most||r-l>Math.PI*.9)continue;
    const heading=to+(least+most)/2;
    // Tilted so that both fit up and down, with the sky line in the picture a little under the top where it can be.
    const rise=(p:Vec3)=>{const f=(p.x-e.x)*Math.sin(heading)-(p.z-e.z)*Math.cos(heading);return f>.1?Math.atan2(p.y-e.y,f):-1.4};
    const heights=must.map(rise),flattest=up(free.bottom+ROOM)-Math.min(...heights),steepest=up(free.top-ROOM)-Math.max(...heights);
    if(flattest>steepest)continue;
    const want=up(free.top-(free.top-free.bottom)*.2),down=Math.max(flattest,Math.min(steepest,want));
    const reach=Math.hypot(e.x,e.z),look={x:e.x+Math.sin(heading)*reach,y:e.y-Math.tan(down)*reach,z:e.z-Math.cos(heading)*reach};
    const c=cost(yaw,pitch,back,look);
    if(Number.isFinite(c)&&(!best||c<best.cost))best={cost:c,shot:{yaw,pitch,back,look}};
  }
  return best?.shot??null;
}
