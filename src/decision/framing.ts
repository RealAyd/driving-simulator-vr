import {degToRad,type Location,type Pose,type Vec2,type Vec3} from '../contracts';
import type {SignPlan} from '../world/signage';
import type {StreetLayout} from '../world/streetscape';
import {kindOf} from '../world/trees';

/**
 * The picture at a question, from outside the learner's car: the car, the road user the question is about and the
 * street round them, in the part of the screen the question's panel leaves free. Each place's own framing (`frame`:
 * which side of the car the camera is on) is where it starts from; the nearest one that shows everything is taken.
 * Pure: no scene. Everything here is in the car's own frame, metres: x to its right, z behind it, y up.
 */

/** A place's own framing: turned round the car (degrees; negative shows the right) and raised (degrees). */
export interface Frame{yaw:number;pitch:number;shift?:number}
/** A camera: round the car and raised (degrees), how far back (metres), and the point it looks at. `halfAcross`: half the
 * picture across (radians), where it is drawn closer than the usual lens: what the question is about is far off. */
export interface Shot{yaw:number;pitch:number;back:number;look:Vec3;halfAcross?:number}
/** The part of the picture that nothing covers, from its middle: -1 to 1 across (right positive) and up. */
export interface Free{left:number;right:number;bottom:number;top:number}
/** Half the picture, across and up (radians). */
export interface Lens{halfAcross:number;halfUp:number}
/** Something tall that hides what is behind it: a building (its middle, size and heading), a tree's crown, or a post
 * (`thin`: it hides little, but spoils the picture across the car). `small`: a sign, a name plate, a person or a vehicle: kept
 * from in front of the car and whoever is asked about, and from filling the picture. */
export interface Tall{x:number;z:number;halfWidth:number;halfDepth:number;heading:number;height:number;from:number;thin?:boolean;small?:boolean}
export interface Subject{
  /** The road user, or where the next one would come from; or, with nobody in the question, the place it is about. */
  at:Vec2;
  /** Its foot and top (metres above the road; a road user's by default): the head of a traffic light, say. */
  up?:readonly [number,number];
  /** The road the car turns into, a little way along: seen too, for "is it clear?" to be answered from the picture. */
  into?:Vec2|null;
  /** They have gone by: `at` is where the next one would come from, and the road turned into matters as much. */
  gone?:boolean;
  /** What else belongs in the picture (`y` above the road): the lights at a crossing, a car waiting at the side road. */
  also?:ReadonlyArray<Vec2&{y:number}>;
  /** Where its way meets the car's. */
  meets?:Vec2|null;
  /** The car's way from here, for the next few metres. */
  way?:readonly Vec2[];
}

/** A pitched roof with its chimney stacks, over the eaves (metres). */
const ROOF=3.4;
/** What a place has that can stand between the camera and a road user: buildings, trees, lamp posts and poles, and
 * (given them) its signs and name plates with their posts, and bus shelters. */
export function tallThings(place:Location,layout:StreetLayout|null,signs?:Pick<SignPlan,'panels'|'shelters'>|null):Tall[]{
  return [
    ...[...place.blocks,...(layout?.colliders??[])].filter(b=>b.kind==='building').map(b=>({x:b.position.x,z:b.position.z,halfWidth:b.size.width/2,halfDepth:b.size.depth/2,heading:degToRad(b.headingDeg),height:b.size.height,from:0})),
    // (A building in the town is walls as high as its eaves: the roof on them, and the stacks on that, hide as much.)
    ...(layout?.town?.buildings??[]).filter(b=>b.roof==='pitched'&&b.ring.length===4).map(b=>{
      const [p,q,r,s]=b.ring as [Vec2,Vec2,Vec2,Vec2],long=(u:Vec2,v:Vec2)=>Math.hypot(v.x-u.x,v.z-u.z);
      return {x:(p.x+q.x+r.x+s.x)/4,z:(p.z+q.z+r.z+s.z)/4,halfWidth:(long(p,q)+long(r,s))/4,halfDepth:(long(q,r)+long(s,p))/4,heading:Math.atan2(q.z-p.z,q.x-p.x),height:b.y+b.height+ROOF,from:b.y+b.height-.3};
    }),
    // (A conifer is widest near the ground, its lowest branches a tenth of the way up.)
    ...(layout?.trees??[]).map(t=>{const low=kindOf(t)==='conifer',half=t.radius*(low?1:.8);return {x:t.x,z:t.z,halfWidth:half,halfDepth:half,heading:0,height:t.height,from:t.height*(low?.1:.35)}}),
    // (Under the crown its trunk; and telegraph poles.)
    ...(layout?.trees??[]).map(t=>({x:t.x,z:t.z,halfWidth:.25,halfDepth:.25,heading:0,height:t.height*(kindOf(t)==='conifer'?.1:.35),from:0,thin:true})),
    ...(layout?.items??[]).filter(m=>m.kind==='pole').map(m=>({x:m.x,z:m.z,halfWidth:.15,halfDepth:.15,heading:0,height:8.4,from:0,thin:true})),
    // (And the arm with the lamp, out over the road: Aberfeldy 1, Taybridge Drive, its end right at the lens.)
    ...(layout?.lamps??[]).flatMap(l=>[{x:l.x,z:l.z,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true},
      {x:l.x+Math.sin(l.heading)*.55,z:l.z-Math.cos(l.heading)*.55,halfWidth:.15,halfDepth:.6,heading:l.heading,height:6.05,from:5.75,small:true}]),
    ...(signs?.panels??[]).filter(p=>p.posts.length).flatMap(p=>[
      {x:p.x,z:p.z,halfWidth:p.width/2,halfDepth:.08,heading:Math.atan2(p.normal.x,-p.normal.z),height:p.y+p.height/2,from:p.y-p.height/2,small:true},
      ...p.posts.map(q=>({x:q.x,z:q.z,halfWidth:.08,halfDepth:.08,heading:0,height:q.height,from:0,thin:true}))]),
    ...(signs?.shelters??[]).map(b=>({x:b.x,z:b.z,halfWidth:b.length/2,halfDepth:b.depth/2,heading:Math.atan2(b.axis.z,b.axis.x),height:b.height,from:0,small:true}))
  ];
}
/** The poles of traffic lights, each with its head. */
export const lightsInTheWay=(poles:readonly Vec2[]):Tall[]=>poles.flatMap(p=>[{x:p.x,z:p.z,halfWidth:.1,halfDepth:.1,heading:0,height:3.1,from:0,thin:true},{x:p.x,z:p.z,halfWidth:.2,halfDepth:.2,heading:0,height:3.1,from:2,small:true}]);
/** People and vehicles as things that can stand in the way: where each is, which way it faces, and its size. */
export const inTheWay=(who:ReadonlyArray<Vec2&{heading:number;halfWidth:number;halfLength:number;height:number}>):Tall[]=>
  who.map(w=>({x:w.x,z:w.z,halfWidth:w.halfWidth,halfDepth:w.halfLength,heading:w.heading,height:w.height,from:0,small:true}));
/** The subject of a question and the tall things near it, as seen from the car (its own frame). */
export function fromCar(car:Pose,s:Subject,tall:readonly Tall[]):{subject:Subject;tall:Tall[]}{
  const {position:c,heading}=car,cos=Math.cos(heading),sin=Math.sin(heading);
  const local=(p:Vec2)=>{const x=p.x-c.x,z=p.z-c.z;return {x:x*cos+z*sin,z:-x*sin+z*cos}};
  return {subject:{at:local(s.at),meets:s.meets?local(s.meets):null,way:(s.way??[]).map(local),...(s.up?{up:s.up}:{}),into:s.into?local(s.into):null,...(s.gone?{gone:true}:{}),
      ...(s.also?.length?{also:s.also.map(p=>({...local(p),y:p.y}))}:{})},
    tall:tall.filter(t=>Math.hypot(t.x-c.x,t.z-c.z)<(t.thin||t.small?45:90)).map(t=>({...t,...local(t),heading:t.heading-heading}))};
}
/** A place's own framing as a camera: on its circle round the car, looking at the car, and on past it when behind it. */
export function ownShot(f:Frame):Shot{
  const ahead=Math.max(0,Math.cos(f.yaw*RAD));
  return {yaw:f.yaw,pitch:f.pitch,back:BACKS[0]!,look:{x:f.shift??0,y:.6*(1-ahead),z:-7*ahead*ahead}};
}
/** Whether a camera shows the road user clear of what is over the picture, with no building or tree before it. */
export function shows(shot:Shot,at:Vec2,free:Free,lens:Lens,tall:readonly Tall[]=[]):boolean{
  const p={x:at.x,y:1,z:at.z},e=shotEye(shot);
  return inside(onScreen(e,shot.look,p,lensOf(shot,lens)),free)&&!hidden(e,p,tall.filter(t=>!t.thin));
}

/** How far round from the place's own framing, how high, and how far back the camera may go. */
const TURNS=[0,10,-10,20,-20,30,-30,40,-40,50,-50,60,-60,70,-70,80,-80,90,-90],PITCHES=[17,20,23,26,30,35,40],BACKS=[8.15,9.5,11,13,16,20];
/** How much of the usual lens's width the picture takes in: drawn closer, what is far off is large enough to make out. */
const CLOSER=[1,.7,.5],CLOSER_COST=[0,.3,.6];
/** How high whoever or whatever the question is about is to be in the picture (a share of half its width; a wide
 * picture is about twice as many pixels across), and how much a picture where it is half that costs. */
const SEEN=.1,SEEN_WIDE=.055,SEEN_COST=1.3;
/** The sky line this far down the free part of the picture at least (a share of its height), and what a picture without costs. */
const SKY=.08,SKY_COST=7;
/** The camera keeps this far from the sides and the roof of a vehicle (metres). */
const AGAINST=.5;
/** What stands this near the camera fills the picture (metres). */
const NEAR_LENS=5.5;
/** A post this near the camera (metres) is a bar across the picture; what it costs from half that near, and the heights it is looked for at. */
const AT_LENS=2.5,NEAR_POST=9,NEAR_POST_COST=1.6,POST_AT=[.3,1.5,3,4.5,6];
/** The height looked for: the street and the sky line in the picture, the road markings still clear (degrees). */
const LOW=22;
/** Room kept round the car and the road user inside the free part (fractions of half the picture). */
const ROOM=.05;
/** The learner's car: half its width and length, its height with the box on its roof (metres). */
const CAR={halfWidth:.95,halfLength:2.25,height:1.8};
/** The car is no wider in the picture than this (of its whole width, 2) without cost: the picture is of the road ahead of it. */
const CAR_WIDE=.46,CAR_WIDE_COST=9;
/** Room round the car that whoever is asked about is clear of (as `ROOM`). */
const BESIDE=.03;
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
/** The same, for the tools (tools/looks/frames.mjs). */
export const standsBetween=(a:Vec3,b:Vec3,tall:readonly Tall[]):boolean=>hidden(a,b,tall);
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

/** Where the next one would come from, as far back along its way as is seen from the car: not from behind the corner house. */
function whereSeen({at,meets,gone}:Subject,tall:readonly Tall[]):Vec2{
  if(!gone||!meets)return at;
  const solid=tall.filter(t=>!t.thin&&!t.small),to=(k:number)=>({x:at.x+(meets.x-at.x)*k,z:at.z+(meets.z-at.z)*k});
  for(const k of [0,.15,.3,.45,.6])if(!hidden({x:0,y:1.2,z:-1},{...to(k),y:1.2},solid))return to(k);
  return at;
}
const closer=(l:Lens,k:number):Lens=>k===1?l:{halfAcross:Math.atan(Math.tan(l.halfAcross)*k),halfUp:Math.atan(Math.tan(l.halfUp)*k)};
/** The lens a shot is taken with. */
export const lensOf=(shot:Shot,usual:Lens):Lens=>shot.halfAcross===undefined?usual:closer(usual,Math.tan(shot.halfAcross)/Math.tan(usual.halfAcross));

/**
 * The camera for a question about `subject`: the nearest to the place's own framing with the car and the road user clear
 * of what is over the picture, and the street and the sky line round them. Null: no camera within reach shows both.
 */
export function frameQuestion(frame:Frame,subject:Subject,free:Free,usual:Lens,tall:readonly Tall[]=[]):Shot|null{
  const {into}=subject,at=whereSeen(subject,tall),far=Math.hypot(at.x,at.z)||1,[foot,top]=subject.up??[.1,1.6],mean=(foot+top)/2;
  // The car's corners; the road user's middle and its two ends, side on (or the place asked about).
  const car:Vec3[]=[];
  for(const x of [-CAR.halfWidth,CAR.halfWidth])for(const z of [-CAR.halfLength,CAR.halfLength])for(const y of [0,CAR.height])car.push({x,y,z});
  const wide=subject.up?.4:1.4;
  const user:Vec3[]=[{x:at.x,y:foot,z:at.z},{x:at.x,y:top,z:at.z},{x:at.x-at.z/far*wide,y:mean,z:at.z+at.x/far*wide},{x:at.x+at.z/far*wide,y:mean,z:at.z-at.x/far*wide}];
  // (Only what can come between: near the car, the one asked about and the road turned into, or a camera behind them.)
  const ends=[{x:0,z:0},at,...(into?[into]:[])],x0=Math.min(...ends.map(p=>p.x))-18,x1=Math.max(...ends.map(p=>p.x))+18,z0=Math.min(...ends.map(p=>p.z))-18,z1=Math.max(...ends.map(p=>p.z))+18;
  const close=tall.filter(t=>{const r=Math.max(t.halfWidth,t.halfDepth);return t.x+r>x0&&t.x-r<x1&&t.z+r>z0&&t.z-r<z1});
  const thin=close.filter(t=>t.thin&&!(subject.up&&Math.hypot(t.x-at.x,t.z-at.z)<.6)),solid=close.filter(t=>!t.thin&&!t.small),middle:Vec3={x:at.x,y:subject.up?mean:1.2,z:at.z};
  // (Nor the car itself, nor whoever is asked about, among what stands in the way.)
  const small=close.filter(t=>t.small&&Math.hypot(t.x,t.z)>1&&Math.hypot(t.x-at.x,t.z-at.z)>(subject.up?.6:1));
  // (Its sides and its foot: a name plate over half a car leaves little of it.)
  const covered:Vec3[]=[{...middle,y:foot+.2},...[-1,1].map(k=>({x:at.x-at.z/far*wide*.6*k,y:middle.y,z:at.z+at.x/far*wide*.6*k}))];
  const body:Vec3[]=[-1,1].flatMap(x=>[-2,0,2].map(z=>({x:x*.7,y:.9,z})));
  // (Gone by, with a road to turn into: either may be left out where no picture holds both, at a price.)
  const loose=!!subject.gone&&!!into,must=loose?car:[...car,...user],extra:Vec3[]=[...(subject.meets?[subject.meets]:[]),...(subject.way??[])].map(p=>({x:p.x,y:0,z:p.z}));
  const others=(subject.also??[]).map(p=>({x:p.x,y:p.y,z:p.z})),turned:Vec3|null=into?{x:into.x,y:.3,z:into.z}:null;
  const large=usual.halfUp<usual.halfAcross?SEEN_WIDE:SEEN;
  const lenses=CLOSER.map(k=>closer(usual,k));
  // (Drawn closer, further back is no smaller: it costs less.)
  const move=(yaw:number,pitch:number,back:number,k:number)=>Math.abs(((yaw-frame.yaw+540)%360)-180)/(subject.up?22:45)+Math.abs(pitch-LOW)/14+(back-BACKS[0]!)/(k?7:3.5);
  const cost=(base:number,e:Eye,look:Vec3,lens:Lens,most:number):number=>{
    const seen=must.map(p=>onScreen(e,look,p,lens));
    if(!seen.every(q=>inside(q,free,ROOM)))return Infinity;
    const own=seen.slice(0,car.length) as Array<{x:number;y:number}>,left=Math.min(...own.map(q=>q.x)),right=Math.max(...own.map(q=>q.x)),bottom=Math.min(...own.map(q=>q.y)),over=Math.max(...own.map(q=>q.y));
    let c=base+Math.max(0,Math.min(right-left,1.6*(over-bottom)*Math.tan(lens.halfUp)/Math.tan(lens.halfAcross))-CAR_WIDE)*CAR_WIDE_COST;
    // (The sky line in the picture, under the buttons along the top.)
    const line=(look.y-e.y)/(Math.hypot(look.x-e.x,look.z-e.z)||1),sky=(free.top+line/Math.tan(lens.halfUp))/(free.top-free.bottom);
    if(sky<SKY)c+=(SKY-sky)*SKY_COST;
    if(loose&&!inside(onScreen(e,look,middle,lens),free))c+=5.5;
    // How large it is: too small to make out costs.
    const f=Math.hypot(look.x-e.x,look.z-e.z)||1,depth=((at.x-e.x)*(look.x-e.x)+(at.z-e.z)*(look.z-e.z))/f;
    c+=SEEN_COST*Math.min(3.5,Math.max(0,large/((top-foot)/Math.max(1,depth)/Math.tan(lens.halfAcross))-1));
    if(turned){const q=onScreen(e,look,turned,lens);if(!inside(q,free))c+=4}
    for(const p of others)if(!inside(onScreen(e,look,p,lens),free))c+=.8;
    if(extra.length)c+=extra.filter(p=>!inside(onScreen(e,look,p,lens),free)).length/extra.length*1.5;
    if(c>=most)return Infinity;
    if(solid.some(t=>{const u=Math.cos(t.heading),s=Math.sin(t.heading),dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*u+dz*s)<t.halfWidth+.6&&Math.abs(-dx*s+dz*u)<t.halfDepth+.6&&e.y<t.height&&e.y>t.from-.5}))return Infinity;
    // (Nor inside a bus standing behind, or up against it.)
    if(small.some(t=>{const u=Math.cos(t.heading),s=Math.sin(t.heading),dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*u+dz*s)<t.halfWidth+AGAINST&&Math.abs(-dx*s+dz*u)<t.halfDepth+AGAINST&&e.y<t.height+AGAINST&&e.y>t.from-AGAINST}))return Infinity;
    if(car.filter((p,i)=>i%2===0&&hidden(e,{...p,y:.5},solid)).length>1||hidden(e,{x:0,y:1.2,z:0},solid))return Infinity;
    // Behind the learner's own car, or behind a building: not seen.
    const mid=onScreen(e,look,middle,lens),low=onScreen(e,look,{x:at.x,y:foot,z:at.z},lens);
    if([mid,low].some(q=>q&&q.x>left-BESIDE&&q.x<right+BESIDE&&q.y>bottom&&q.y<over+BESIDE))c+=6;
    if(hidden(e,middle,solid))c+=4;
    if(turned&&hidden(e,{...turned,y:1},solid))c+=1.5;
    if(c>=most)return Infinity;
    if(thin.length)c+=body.filter(p=>hidden(e,p,thin)).length*.4+(hidden(e,middle,thin)?2.5:0)
      // (Its lamp reaches out over the road: none that near the lens at all, seen or not. Maidstone 1, Loose Road.)
      // (A post right at the camera is a bar down the whole picture, though it covers nobody.)
      +thin.reduce((s,t)=>{const d=Math.hypot(t.x-e.x,t.z-e.z);if(d<AT_LENS&&e.y<t.height+1)return s+4;return d<NEAR_POST&&POST_AT.some(y=>y<=t.height&&inside(onScreen(e,look,{x:t.x,y,z:t.z},lens),free))?s+NEAR_POST_COST*Math.min(1,(NEAR_POST-d)/4):s},0);
    // Signs, people and vehicles: not before the car or the one asked about, nor right in front of the camera.
    if(small.length)c+=body.filter(p=>hidden(e,p,small)).length*.6+(hidden(e,middle,small)?4.5:0)+covered.filter(p=>hidden(e,p,small)).length*1.2
      +small.filter(t=>{const d=Math.hypot(t.x-e.x,t.z-e.z);if(d>NEAR_LENS+Math.max(t.halfWidth,t.halfDepth))return false;const q=onScreen(e,look,{x:t.x,y:(t.from+t.height)/2,z:t.z},lens);return !!q&&Math.abs(q.x)<1.25&&q.y<free.top&&q.y>free.bottom-.6}).length*1.5;
    return c;
  };
  let best:{cost:number;shot:Shot}|null=null;
  // (The nearest to the place's own framing first: most of the rest then cost more before anything is worked out.)
  const cameras:Array<{base:number;yaw:number;pitch:number;back:number;k:number}>=[];
  for(const turn of TURNS)for(const pitch of PITCHES)for(const back of BACKS)CLOSER.forEach((_,k)=>{
    const yaw=((frame.yaw+turn+540)%360)-180;cameras.push({base:move(yaw,pitch,back,k)+CLOSER_COST[k]!,yaw,pitch,back,k});
  });
  cameras.sort((a,b)=>a.base-b.base);
  for(const {base,yaw,pitch,back,k} of cameras){
    if(best&&base>=best.cost)break;
    const lens=lenses[k]!,tanX=Math.tan(lens.halfAcross),tanY=Math.tan(lens.halfUp),across=(x:number)=>Math.atan(x*tanX),up=(y:number)=>Math.atan(y*tanY),e=eyeAt(yaw,pitch,back);
    // Turned so that both fit across, the pair in the middle of the free part: angles from straight at the car.
    const to=Math.atan2(-e.x,e.z),angle=(p:Vec3)=>{const a=Math.atan2(p.x-e.x,-(p.z-e.z))-to;return Math.atan2(Math.sin(a),Math.cos(a))};
    // (And the road turned into, where it fits with them.)
    const wanted=loose?user:[],sides=must.map(angle),spread=wanted.map(angle),fit=(l:number,r:number)=>{const least=r-across(free.right-ROOM),most=l-across(free.left+ROOM);return least>most||r-l>Math.PI*.9?null:(least+most)/2};
    const l=Math.min(...sides),r=Math.max(...sides),t=turned?angle(turned):null;
    const wl=Math.min(l,...spread),wr=Math.max(r,...spread);
    const heading=(t===null?null:fit(Math.min(wl,t),Math.max(wr,t))??(loose?fit(Math.min(l,t),Math.max(r,t)):null))??(loose?fit(wl,wr):null)??fit(l,r);
    if(heading===null)continue;
    const facing=to+heading;
    // Tilted so that both fit up and down, with the sky line in the picture a little under the top where it can be.
    const rise=(p:Vec3)=>{const f=(p.x-e.x)*Math.sin(facing)-(p.z-e.z)*Math.cos(facing);return f>.1?Math.atan2(p.y-e.y,f):-1.4};
    const heights=must.map(rise),flattest=up(free.bottom+ROOM)-Math.min(...heights),steepest=up(free.top-ROOM)-Math.max(...heights);
    if(flattest>steepest)continue;
    const want=up(free.top-(free.top-free.bottom)*.2),down=Math.max(flattest,Math.min(steepest,want));
    const reach=Math.hypot(e.x,e.z),look={x:e.x+Math.sin(facing)*reach,y:e.y-Math.tan(down)*reach,z:e.z-Math.cos(facing)*reach};
    const c=cost(base,e,look,lens,best?.cost??Infinity);
    if(Number.isFinite(c)&&(!best||c<best.cost))best={cost:c,shot:{yaw,pitch,back,look,...(k?{halfAcross:lens.halfAcross}:{})}};
  }
  return best?.shot??null;
}
