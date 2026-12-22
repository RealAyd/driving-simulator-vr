// The camera of a decision, chosen so that the road user it is about is in the picture (used by the draft generator;
// pause_pictures.mjs then checks the real picture). The camera behind the car is worked out as src/app/main.ts has it.
import {hullOf} from './pausePicture.mjs';

const VIEW={w:844,h:390},FOV=95*Math.PI/180,R=Math.hypot(3.2,7.5),RAD=Math.PI/180;
/** The decision panel on a phone on its side, on the left or the right (CSS pixels, with a margin). */
const PANEL={left:{x:0,y:165,w:390,h:225},right:{x:455,y:185,w:389,h:205}};
/** The buttons along the top. */
const TOP=56;
/** Kept this far in from the sides when choosing a camera. */
const EDGE=50;

/** The behind camera for a frame ({yaw,pitch,shift}), the car at {x,z,heading}. */
export function cameraOf(car,frame){
  const s=Math.sin(car.heading),c=Math.cos(car.heading),world=p=>[car.x+c*p.x-s*p.z,p.y,car.z+s*p.x+c*p.z];
  const yaw=frame.yaw*RAD,pitch=frame.pitch*RAD,flat=R*Math.cos(pitch),ahead=Math.max(0,Math.cos(yaw));
  const position=world({x:flat*Math.sin(yaw),y:R*Math.sin(pitch),z:flat*Math.cos(yaw)}),to=world({x:frame.shift??0,y:.6*(1-ahead),z:-7*ahead*ahead});
  const d=to.map((v,i)=>v-position[i]),l=Math.hypot(...d);
  return {position,forward:d.map(v=>v/l),up:[0,1,0]};
}
/** Does a building stand between the camera and a point? (Its outline crossed below its height.) */
function blocked(buildings,from,to){
  return buildings.some(b=>{const o=b.footprint??[],h=b.height??6;
    return o.some((p,i)=>{const q=o[(i+1)%o.length],rx=to[0]-from[0],rz=to[2]-from[2],sx=q.x-p.x,sz=q.z-p.z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)return false;
      const t=((p.x-from[0])*sz-(p.z-from[2])*sx)/den,u=((p.x-from[0])*rz-(p.z-from[2])*rx)/den;return t>0&&t<1&&u>=0&&u<=1&&from[1]+(to[1]-from[1])*t<h})});
}
/** What stops a frame showing the road user: null (it shows), 'outside' (out of the picture, or covered) or 'hidden' (a building). */
export function unseen(place,car,user,kind,frame,panel='left'){
  if(shows(place,car,user,kind,frame,panel,0))return null;
  const cam=cameraOf(car,frame),hull=hullOf(cam,FOV,VIEW,user,kind);
  if(!hull||hull.every(p=>p.x<0)||hull.every(p=>p.x>VIEW.w)||hull.every(p=>p.y<0)||hull.every(p=>p.y>VIEW.h))return 'outside';
  return blocked(place.buildings??[],cam.position,[user.x,1.2,user.z])?'hidden':'outside';
}
/** From the driver's seat, the head turned (degrees right): the road user's height in the picture, or 0 (out of it, or behind a building). */
export function fromSeat(place,car,user,kind,turn){
  const s=Math.sin(car.heading),c=Math.cos(car.heading),position=[car.x+c*.36-s*.2,1.2,car.z+s*.36+c*.2],a=car.heading+turn*RAD;
  const hull=hullOf({position,forward:[Math.sin(a),0,-Math.cos(a)],up:[0,1,0]},FOV,VIEW,user,kind);if(!hull)return 0;
  const xs=hull.map(p=>p.x),ys=hull.map(p=>p.y);if(Math.max(...xs)<20||Math.min(...xs)>VIEW.w-20)return 0;
  return blocked(place.buildings??[],position,[user.x,1.2,user.z])?0:Math.max(...ys)-Math.min(...ys);
}
/** How well a frame shows the road user: its height in the picture (pixels), or 0 (not in it, covered, or behind a building). */
export function shows(place,car,user,kind,frame,panel='left',edge=EDGE){
  const cam=cameraOf(car,frame),hull=hullOf(cam,FOV,VIEW,user,kind);if(!hull)return 0;
  const xs=hull.map(p=>p.x),ys=hull.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),r=PANEL[panel];
  if(x0<edge||x1>VIEW.w-edge||y0<TOP||y1>VIEW.h-8||(x1>r.x&&x0<r.x+r.w&&y1>r.y&&y0<r.y+r.h))return 0;
  // (Behind the learner's own car.)
  const own=hullOf(cam,FOV,VIEW,car,'car');
  if(own){const ax=own.map(p=>p.x),ay=own.map(p=>p.y),near=Math.hypot(user.x-cam.position[0],user.z-cam.position[2])<Math.hypot(car.x-cam.position[0],car.z-cam.position[2]);
    if(!near&&x1>Math.min(...ax)&&x0<Math.max(...ax)&&y1>Math.min(...ay)-14&&y0<Math.max(...ay))return 0}
  if(blocked(place.buildings??[],cam.position,[user.x,1.2,user.z])||blocked(place.buildings??[],[car.x,2,car.z],cam.position))return 0;
  return y1-y0;
}
/** The usual frame where it shows the road user, else the nearest to it that does (the car itself in the picture), else the usual one. */
export function frameFor(place,car,user,kind,usual,panel='left',least=16){
  if(shows(place,car,user,kind,usual,panel)>=least)return usual;
  let best=null;
  for(let yaw=-175;yaw<=175;yaw+=5)for(let pitch=16;pitch<=44;pitch+=4)for(let shift=-10;shift<=10;shift+=2){
    const f={yaw,pitch,...(shift?{shift}:{})},h=shows(place,car,user,kind,f,panel);if(h<least)continue;
    const own=hullOf(cameraOf(car,f),FOV,VIEW,car,'car');if(!own)continue;
    const cx=own.reduce((n,p)=>n+p.x,0)/own.length,cy=own.reduce((n,p)=>n+p.y,0)/own.length;if(cx<40||cx>VIEW.w-40||cy<TOP||cy>VIEW.h-20)continue;
    const score=Math.min(h,40)*1.5-Math.abs(yaw-usual.yaw)*.35-Math.abs(pitch-usual.pitch)*.5-Math.abs(shift-(usual.shift??0))*.8;
    if(!best||score>best.score)best={f,score};
  }
  return best?.f??usual;
}
