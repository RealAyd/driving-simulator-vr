import type {CyclistCopy,CyclistModels} from './cyclistModel';
import {applyPose,rotationYFromHeading} from '../engine/babylonAdapter';
import {Color3,CreateBox,Mesh,StandardMaterial,TransformNode,VertexData,type Scene} from '../engine/babylon';
import type {Appearance} from '../world/crowd';
import type {Figure} from '../world/peopleMesh';
import type {Thing} from '../world/peopleWith/things';
import type {CarModel} from '../assets/models';
import {release,type RoadUserModel} from '../assets/roadUserModels';
import type {FollowingVehicle} from './followingVehicle';
import type {Pedestrian} from './pedestrian';
import {BrakeWatch,VehicleLights,findLamps,lampLayout,type Indicating,type LampOptions} from './vehicleLights';

function mat(scene:Scene,name:string,colour:Color3):StandardMaterial{
  const m=new StandardMaterial(name,scene);
  m.diffuseColor=colour;
  m.specularColor=new Color3(.1,.1,.1);
  return m;
}

/** The crossing pedestrian's clothes (navy coat, dark trousers), as before. */
const CROSSING_PEDESTRIAN:Appearance={top:[.12,.2,.38],legs:[.15,.15,.17],skin:[.78,.6,.48],hair:[.25,.17,.11],height:1.72,build:1,coat:.22,hair_style:1};

/**
 * The scripted crossing pedestrian drawn as one of the shared people figures:
 * standing while waiting, walking (legs and arms swinging) while crossing.
 * Display only: the actor's position, footprint and timing are unchanged.
 */
const waitingLook=(t:number):{look?:'left'|'right'}=>{const c=t%7;return c<1.6?{look:'right'}:c>3.5&&c<5?{look:'left'}:{}};

/** A road user on foot that walks a fixed path (a decision test's pedestrian): standing until it sets off, walking
 * along its path and on along the pavement, drawn while it is seen. */
export function walkerFigure(p:{id:string;def?:{with?:Thing|undefined};pose:import('../contracts').Pose;speed:number;started:boolean;seen:boolean;walkingOn:boolean;walked:number;atKerb?:boolean},look:Appearance,
  groundAt:(x:number,z:number)=>number):Figure{
  return {
    id:`actor-${p.id}`,look,visible:()=>p.seen,...(p.def?.with?{with:p.def.with}:{}),
    pose:t=>({x:p.pose.position.x,y:groundAt(p.pose.position.x,p.pose.position.z),z:p.pose.position.z,heading:p.pose.heading,stride:p.walked,
      walking:p.started&&(p.speed>.05||p.walkingOn),
      // (Waiting to cross, they look along the road both ways.)
      ...(!p.started||p.atKerb?waitingLook(t):{})})
  };
}

export function pedestrianFigure(ped:Pedestrian,groundAt:(x:number,z:number)=>number):Figure{
  let last={...ped.position},walked=0;
  const c0={x:ped.def.crossTo.x-ped.def.waitAt.x,z:ped.def.crossTo.z-ped.def.waitAt.z};
  let heading=Math.atan2(c0.x,-c0.z);
  return {
    id:`actor-${ped.id}`,look:CROSSING_PEDESTRIAN,
    pose:()=>{
      const step={x:ped.position.x-last.x,z:ped.position.z-last.z};
      walked+=Math.hypot(step.x,step.z);
      last={...ped.position};
      // Facing the way they walk to the kerb (if they do), then across, then on along the pavement.
      const to=ped.approaching?ped.def.waitAt:ped.def.crossTo,from=ped.approaching?ped.position:ped.def.waitAt;
      if(ped.walkingOn&&Math.hypot(step.x,step.z)>1e-4)heading=Math.atan2(step.x,-step.z);
      else if(!ped.walkingOn&&ped.state!=='clear')heading=Math.atan2(to.x-from.x,-(to.z-from.z));
      // Before stepping out they look along the road (right, the nearer traffic in the UK).
      return {x:ped.position.x,y:groundAt(ped.position.x,ped.position.z),z:ped.position.z,heading,stride:walked,walking:ped.state==='crossing'||ped.approaching||ped.walkingOn,
        // Waiting at the kerb they look along the road now and then (right, ahead, left), as people do.
        ...(ped.state==='preparing'?{look:'right' as const}:ped.state==='waiting'&&!ped.approaching?waitingLook(ped.waited):{})};
    }
  };
}

type V3=[number,number,number];
type RGB=[number,number,number];
/** Coloured flat-shaded triangles for small one-off models (the cyclist). */
class Shapes{
  positions:number[]=[];normals:number[]=[];colors:number[]=[];indices:number[]=[];
  quad(a:V3,b:V3,c:V3,d:V3,colour:RGB,twoSided=false){
    const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    let n:V3=[e1[1]!*e2[2]!-e1[2]!*e2[1]!,e1[2]!*e2[0]!-e1[0]!*e2[2]!,e1[0]!*e2[1]!-e1[1]!*e2[0]!];
    const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l];
    const emit=(pts:V3[],nn:V3)=>{
      const base=this.positions.length/3;
      for(const p of pts){this.positions.push(...p);this.normals.push(...nn);this.colors.push(...colour,1)}
      this.indices.push(base,base+1,base+2,base,base+2,base+3);
    };
    emit([a,b,c,d],n);
    if(twoSided)emit([d,c,b,a],[-n[0],-n[1],-n[2]]);
  }
  /** A tube (n-sided, both ends open) from a to b. */
  tube(a:V3,b:V3,r:number,colour:RGB,sides=6){
    const ax=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...ax)||1;
    const u=[ax[0]!/L,ax[1]!/L,ax[2]!/L];
    const ref=Math.abs(u[1]!)<.9?[0,1,0]:[1,0,0];
    let p=[u[1]!*ref[2]!-u[2]!*ref[1]!,u[2]!*ref[0]!-u[0]!*ref[2]!,u[0]!*ref[1]!-u[1]!*ref[0]!];
    const pl=Math.hypot(...p);p=p.map(v=>v/pl);
    const q=[u[1]!*p[2]!-u[2]!*p[1]!,u[2]!*p[0]!-u[0]!*p[2]!,u[0]!*p[1]!-u[1]!*p[0]!];
    const at=(o:V3,k:number):V3=>{const t=k/sides*Math.PI*2,c=Math.cos(t)*r,s=Math.sin(t)*r;return [o[0]+p[0]!*c+q[0]!*s,o[1]+p[1]!*c+q[1]!*s,o[2]+p[2]!*c+q[2]!*s]};
    // Winding: outward faces.
    for(let k=0;k<sides;k++)this.quad(at(a,k),at(a,k+1),at(b,k+1),at(b,k),colour);
  }
  /** A low-poly ball (or upper half). */
  ball(c:V3,r:[number,number,number],colour:RGB,upper=false){
    const rings=upper?3:5,seg=8;
    const pt=(i:number,j:number):V3=>{const th=i/5*Math.PI,ph=j/seg*Math.PI*2;return [c[0]+Math.sin(th)*Math.cos(ph)*r[0],c[1]+Math.cos(th)*r[1],c[2]+Math.sin(th)*Math.sin(ph)*r[2]]};
    for(let i=0;i<rings;i++)for(let j=0;j<seg;j++)this.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),colour);
  }
  /** An axis-aligned box (x: width, y: height from y0, z: length), all faces outward. */
  box(cx:number,y0:number,cz:number,w:number,h:number,d:number,colour:RGB,faces='+x-x+z-z+y'){
    const X0=cx-w/2,X1=cx+w/2,Y1=y0+h,Z0=cz-d/2,Z1=cz+d/2;
    if(faces.includes('+x'))this.quad([X1,y0,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[X1,y0,Z1],colour);
    if(faces.includes('-x'))this.quad([X0,y0,Z1],[X0,Y1,Z1],[X0,Y1,Z0],[X0,y0,Z0],colour);
    if(faces.includes('+z'))this.quad([X1,y0,Z1],[X1,Y1,Z1],[X0,Y1,Z1],[X0,y0,Z1],colour);
    if(faces.includes('-z'))this.quad([X0,y0,Z0],[X0,Y1,Z0],[X1,Y1,Z0],[X1,y0,Z0],colour);
    if(faces.includes('+y'))this.quad([X0,Y1,Z0],[X0,Y1,Z1],[X1,Y1,Z1],[X1,Y1,Z0],colour);
  }
  mesh(name:string,scene:Scene,material:StandardMaterial,parent:TransformNode,updatable=false):Mesh{
    const m=new Mesh(name,scene);
    const d=new VertexData();
    d.positions=this.positions;d.normals=this.normals;d.colors=this.colors;d.indices=this.indices;
    d.applyToMesh(m,updatable);
    m.material=material;m.parent=parent;m.isPickable=false;
    return m;
  }
}

/**
 * A generic single-deck bus (project-owned shapes, no operator's livery, no route or destination shown),
 * forward −z, nearside (doors) on −x, exactly filling its collision box.
 */
function busBody(paint:RGB,W:number,L:number,H:number):Shapes{
  const g=new Shapes();
  const skirt:RGB=[.25,.26,.28],glass:RGB=[.1,.12,.15],tyre:RGB=[.06,.06,.06],hub:RGB=[.5,.5,.52],roof:RGB=[.8,.81,.82];
  const w=W/2,l=L/2,o=.012;
  g.box(0,.32,0,W,.6,L,skirt,'+x-x+z-z');
  g.box(0,.92,0,W,H-.92,L,paint);
  g.box(0,H-.12,.4,W*.8,.12,L*.55,roof,'+x-x+z-z+y');
  // Side windows (both sides), pillars between them; the nearside has the doors behind the front wheels.
  for(const side of [-1,1]){
    const x=side*(w+o),face=side>0?'+x':'-x';
    for(let z=-l+2.25;z<l-.5;z+=1.45){
      const len=Math.min(1.3,l-.45-z);
      if(len<.4)continue;
      if(side<0&&z<-l+3.6)continue;
      g.box(x,1.32,z+len/2,.001,1.2,len,glass,face);
    }
    if(side<0){
      // Doors: glazed leaves at the front.
      g.box(x,.45,-l+2.35,.001,2.35,1.15,glass,face);
      g.box(x-.001,.45,-l+2.35,.001,2.35,.04,skirt,face);
    }
    // Wheels.
    for(const z of [-l+2.3,l-2.9]){
      const n=10,r=.5,c:V3=[side*(w+.02),.5,z];
      const ring=(rr:number,x:number)=>Array.from({length:n},(_,k)=>{const a=k/n*Math.PI*2;return [x,c[1]+Math.sin(a)*rr,c[2]+Math.cos(a)*rr] as V3});
      const outer=ring(r,c[0]);
      for(let k=1;k<n-1;k++)g.quad(outer[0]!,outer[k]!,outer[k+1]!,outer[k+1]!,tyre,true);
      const inner=ring(.22,c[0]+side*.005);
      for(let k=1;k<n-1;k++)g.quad(inner[0]!,inner[k]!,inner[k+1]!,inner[k+1]!,hub,true);
    }
  }
  // Front: windscreen, a blank destination display, lights; rear: window and lights.
  g.box(0,.95,-l-o,W*.9,1.75,.001,glass,'-z');
  g.box(0,2.72,-l-o*2,W*.75,.26,.001,[.05,.05,.06],'-z');
  g.box(0,1.75,l+o,W*.8,.9,.001,glass,'+z');
  for(const side of [-1,1]){
    g.box(side*(w-.28),.55,-l-o*2,.32,.18,.001,[.95,.95,.9],'-z');
    g.box(side*(w-.2),.7,l+o*2,.22,.4,.001,[.6,.05,.05],'+z');
  }
  return g;
}

/**
 * The bus as drawn: the red bus model (single- or double-decker) when loaded, scaled to the bus's length, its wheels
 * turning with the distance driven; otherwise simple shapes in the bus's colour. Hidden once it has left. Its lamps
 * as a car's (VehicleLights): indicators flash (1.5 Hz) while it signals to pull away.
 */
export function busVisual(scene:Scene,bus:{id:string;pose:import('../contracts').Pose;visible:boolean;
  /** Signalling: to pull away from a stop (true: the offside, right), or a side for a turn. */
  indicating:boolean|Indicating;def:{colour:string}},size:{halfWidth:number;halfLength:number;height:number},lamps:Omit<Lamps,'side'>,model:CarModel|null=null){
  const root=new TransformNode(`actor-${bus.id}`,scene);
  const c=Color3.FromHexString(bus.def.colour);
  const copy=model?.instantiate(root,bus.id,bus.def.colour,size.halfLength*2)??null;
  if(!copy){
    const m=mat(scene,`${bus.id}-bus`,new Color3(1,1,1));
    m.backFaceCulling=false;m.twoSidedLighting=true;
    busBody([c.r,c.g,c.b],size.halfWidth*2,size.halfLength*2,size.height).mesh(`${bus.id}-bus-body`,scene,m,root);
  }
  // (A bus's lamps are low: the head lamps 55 cm up, the tail lamps 70 cm to a metre, tall clusters.)
  const lights=lampsOn(scene,root,bus.id,`bus:${model?.spec.id??'drawn'}:${size.halfLength}`,{tailHeight:.85/size.height,headHeight:.55/size.height,lampSize:{w:.22,h:.34}});
  const drive=lampDriver(lights,{...lamps,side:()=>bus.indicating===true?'right':bus.indicating===false?'off':bus.indicating});
  let travelled=0,last={...bus.pose.position};
  return {
    update(){
      root.setEnabled(bus.visible);
      applyPose(root,bus.pose);
      if(copy&&model){
        travelled+=Math.hypot(bus.pose.position.x-last.x,bus.pose.position.z-last.z);
        last={...bus.pose.position};
        model.roll(copy,travelled);
      }
      if(bus.visible)drive();
    },
    dispose(){lights.dispose();if(copy&&model)model.release(copy);root.dispose(false,!copy)}
  };
}

const JACKET:RGB=[.16,.17,.2],FRAME:RGB=[.1,.1,.12],TYRE:RGB=[.05,.05,.05],METAL:RGB=[.55,.56,.58],SKIN:RGB=[.78,.6,.48],TIGHTS:RGB=[.12,.12,.14],SHOE:RGB=[.08,.08,.09];
const BB:V3=[0,.3,.08],CRANK=.17,THIGH=.45,SHIN=.47;

/** Bicycle and rider (static parts), forward −z, about 1.75 m long: within the cyclist's collision box. */
function cyclistBody(paint:RGB):Shapes{
  const g=new Shapes();
  for(const z of [.62,-.62]){
    const n=16,c:V3=[0,.34,z];
    for(let k=0;k<n;k++){
      const a0=k/n*Math.PI*2,a1=(k+1)/n*Math.PI*2;
      g.tube([0,c[1]+Math.sin(a0)*.32,c[2]+Math.cos(a0)*.32],[0,c[1]+Math.sin(a1)*.32,c[2]+Math.cos(a1)*.32],.025,TYRE,4);
    }
    for(let k=0;k<4;k++){const a=k/4*Math.PI;g.tube([0,c[1]+Math.sin(a)*.3,c[2]+Math.cos(a)*.3],[0,c[1]-Math.sin(a)*.3,c[2]-Math.cos(a)*.3],.006,METAL,3)}
  }
  const seat:V3=[0,.8,.25],headTop:V3=[0,.86,-.42],headBottom:V3=[0,.64,-.47],rear:V3=[0,.34,.62],front:V3=[0,.34,-.62],bars:V3=[0,1.0,-.46];
  for(const [a,b] of [[BB,seat],[seat,headTop],[BB,headBottom],[BB,rear],[seat,rear],[headBottom,front],[headTop,bars]] as Array<[V3,V3]>)g.tube(a,b,.022,paint===FRAME?METAL:FRAME,5);
  g.tube([-.24,1,-.46],[.24,1,-.46],.016,FRAME,5);
  g.tube([0,.82,.36],[0,.82,.16],.06,FRAME,6);
  // Rider: a hi-vis vest and helmet in the road user's colour over a dark jacket (sleeves), head.
  const hip:V3=[0,.97,.28],shoulder:V3=[0,1.42,-.1];
  g.tube(hip,shoulder,.17,paint,8);
  g.ball(hip,[.17,.08,.17],paint);
  g.ball(shoulder,[.17,.09,.15],paint);
  g.ball([0,1.62,-.23],[.1,.12,.11],SKIN);
  g.ball([0,1.66,-.22],[.13,.12,.16],paint,true);
  for(const x of [-.19,.19]){
    g.tube([x,1.38,-.1],[x*1.15,1.04,-.42],.045,JACKET,6);
    g.ball([x*1.2,1.0,-.45],[.045,.045,.045],SKIN);
  }
  return g;
}

/** Where a rider's legs go on a bicycle (in the model's own units): hips, bottom bracket, crank and leg bones. */
interface LegRig{hip:V3;bb:V3;crank:number;thigh:number;shin:number;pedalX:number;kneeX:number;colour:RGB}
const DRAWN_RIG:LegRig={hip:[.1,.97,.28],bb:BB,crank:CRANK,thigh:THIGH,shin:SHIN,pedalX:.13,kneeX:.11,colour:TIGHTS};
/** The owner's delivery cyclist (ROAD_USER_MODELS.deliveryCyclist), in the pack's units: hips where its own static legs
 * began, under the torso; the bottom bracket just below the wheels' middles. */
const DELIVERY_RIG:LegRig={hip:[.14,1.15,.12],bb:[0,.4,.02],crank:.17,thigh:.5,shin:.48,pedalX:.16,kneeX:.14,colour:[.18,.19,.22]};

/** Both legs, from the hips to the pedals at crank angle `a` (two-bone, knees forward). */
function cyclistLegs(a:number,rig:LegRig=DRAWN_RIG):Shapes{
  const g=new Shapes(),{bb,crank,thigh:THIGH,shin:SHIN}=rig;
  for(const [side,phase] of [[-1,0],[1,Math.PI]] as const){
    const t=a+phase;
    const hip:V3=[side*rig.hip[0],rig.hip[1],rig.hip[2]];
    const pedal:V3=[side*rig.pedalX,bb[1]+Math.sin(t)*crank,bb[2]+Math.cos(t)*crank];
    const dy=pedal[1]-hip[1],dz=pedal[2]-hip[2],d=Math.min(THIGH+SHIN-.01,Math.hypot(dy,dz));
    // Knee: on the circle of radius THIGH about the hip, forward (−z) of the hip-pedal line.
    const along=(THIGH*THIGH-SHIN*SHIN+d*d)/(2*d),off=Math.sqrt(Math.max(0,THIGH*THIGH-along*along));
    const uy=dy/d,uz=dz/d;
    const knee:V3=[side*rig.kneeX,hip[1]+uy*along+uz*off,hip[2]+uz*along-uy*off];
    if(knee[2]>hip[2]+uz*along){knee[1]=hip[1]+uy*along-uz*off;knee[2]=hip[2]+uz*along+uy*off}
    g.tube(hip,knee,.075,rig.colour,6);
    g.tube(knee,pedal,.055,rig.colour,6);
    g.tube([pedal[0],pedal[1]-.02,pedal[2]+.06],[pedal[0],pedal[1]-.02,pedal[2]-.12],.04,SHOE,4);
    g.tube([side*.05,bb[1],bb[2]],[side*(rig.pedalX-.01),pedal[1],pedal[2]],.012,METAL,3);
  }
  return g;
}

/** Legs that pedal (follow the cranks) as `pose` moves: one crank turn per 2.4 m travelled (about a mid gear). */
function pedalling(scene:Scene,id:string,material:StandardMaterial,parent:TransformNode,pose:()=>import('../contracts').Pose,rig:LegRig=DRAWN_RIG){
  let crank=0,last=pose().position;
  const legs=cyclistLegs(0,rig).mesh(`${id}-cyclist-legs`,scene,material,parent,true);
  return (shown:boolean)=>{
    const p=pose().position;
    crank+=Math.hypot(p.x-last.x,p.z-last.z)/2.4*Math.PI*2;
    last=p;
    if(!shown)return;
    const g=cyclistLegs(crank,rig);
    legs.updateVerticesData('position',g.positions);
    legs.updateVerticesData('normal',g.normals);
  };
}

/**
 * A cyclist: a person on a bicycle (CyclistModels) as soon as those have loaded, until then what `drawn` makes.
 * One turn of the wheels per wheel's length rolled, the legs in step.
 */
export function cyclistVisual(scene:Scene,id:string,colour:string,pose:()=>import('../contracts').Pose,visible:()=>boolean,models:()=>CyclistModels|null,drawn:()=>{update():void;dispose():void}){
  let simple:ReturnType<typeof drawn>|null=null,copy:CyclistCopy|null=null,root:TransformNode|null=null;
  let travelled=0,last=pose().position;
  return {
    update(){
      const m=copy?null:models();
      if(m){
        simple?.dispose();simple=null;
        root=new TransformNode(`actor-${id}`,scene);
        copy=m.instantiate(root,id,colour);
      }
      const p=pose().position;
      travelled+=Math.hypot(p.x-last.x,p.z-last.z);
      last=p;
      if(!copy||!root){(simple??=drawn()).update();return}
      const shown=visible();
      root.setEnabled(shown);
      applyPose(root,pose());
      if(shown)copy.roll(travelled);
    },
    dispose(){simple?.dispose();copy?.dispose();root?.dispose(false,false)}
  };
}

/** Both sides drawn and lit (small one-off models: winding does not matter), colours from the vertices. */
function vertexColoured(scene:Scene,name:string):StandardMaterial{
  const m=mat(scene,name,new Color3(1,1,1));
  m.backFaceCulling=false;
  m.twoSidedLighting=true;
  return m;
}

/**
 * The owner's delivery cyclist (an instance of ROAD_USER_MODELS.deliveryCyclist) with the drawn cyclist's pedalling
 * legs fitted to it; the drawn cyclist where the model did not load.
 */
export function deliveryCyclistVisual(scene:Scene,id:string,colour:string,pose:()=>import('../contracts').Pose,visible:()=>boolean,model:RoadUserModel|null){
  if(!model)return vehicleVisual(scene,id,colour,pose,'cyclist',visible);
  const root=new TransformNode(`actor-${id}`,scene);
  const copy=model.instantiate(root,id);
  const fitted=new TransformNode(`${id}-legs`,scene);
  fitted.parent=root;
  fitted.scaling.set(...model.scale);
  const pedal=pedalling(scene,id,vertexColoured(scene,`${id}-cyclist`),fitted,pose,DELIVERY_RIG);
  return {
    update(){
      const shown=visible();
      root.setEnabled(shown);
      applyPose(root,pose());
      pedal(shown);
    },
    dispose:()=>{release(copy);root.dispose(false,true)}
  };
}

/** A motorbike and rider (simple shapes, forward −z, 2.1 m long): drawn where the owner's model did not load. */
function motorbikeBody():Shapes{
  const g=new Shapes();
  for(const z of [-.68,.68])g.box(0,0,z,.14,.62,.62,TYRE);
  g.box(0,.5,0,.36,.36,1.2,[.14,.24,.31]);
  g.box(0,.86,.15,.4,.1,.5,FRAME);
  g.tube([0,.9,.12],[0,1.36,-.08],.18,JACKET,8);
  g.ball([0,1.48,-.18],[.15,.15,.16],[.16,.18,.22]);
  g.tube([-.34,.95,-.6],[.34,.95,-.6],.02,METAL,5);
  return g;
}

/** A motorbike: an instance of the owner's model (ROAD_USER_MODELS.motorbike), or simple shapes where it did not load. */
export function motorbikeVisual(scene:Scene,id:string,pose:()=>import('../contracts').Pose,visible:()=>boolean,model:RoadUserModel|null){
  const root=new TransformNode(`actor-${id}`,scene);
  const copy=model?.instantiate(root,id)??null;
  if(!copy)motorbikeBody().mesh(`${id}-motorbike`,scene,vertexColoured(scene,`${id}-motorbike`),root);
  return {
    update(){root.setEnabled(visible());applyPose(root,pose())},
    dispose:()=>{if(copy)release(copy);root.dispose(false,true)}
  };
}

export type {Indicating} from './vehicleLights';

/** A road user's lamps: the side it signals, the time to flash by (wall-clock: indicators go on flashing while the
 * scene is paused, for a decision about a road user's signal), its speed and the simulation time (brake lamps), and
 * whether vehicles have their lights on (after dark, in rain). */
export interface Lamps{side:()=>Indicating;time:()=>number;speed?:()=>number;simTime?:()=>number;lightsOn?:()=>boolean}

/** Drives a vehicle's lamps from its road user's state (see Lamps); call each frame. */
export function lampDriver(lights:VehicleLights,lamps:Lamps):()=>void{
  const brakes=new BrakeWatch();
  return ()=>{
    const on=lamps.lightsOn?.()??false;
    lights.set({tail:on,head:on,dark:on,brake:lamps.speed&&lamps.simTime?brakes.update(lamps.speed(),lamps.simTime()):false,
      indicator:lamps.side(),flash:Math.floor(lamps.time()*3)%2===0});
  };
}

/** A vehicle's lamps, found on it as drawn (the root still at the origin, facing −z) once per model and size. */
function lampsOn(scene:Scene,root:TransformNode,id:string,key:string,options:LampOptions,lens:StandardMaterial|null=null):VehicleLights{
  root.computeWorldMatrix(true);
  const parts=root.getChildMeshes(false).filter(m=>m.getTotalVertices()>0);
  return new VehicleLights(scene,root,id,lampLayout(key,()=>findLamps(root,parts,options)),lens);
}

/**
 * Body for other vehicles: the car model when one is loaded (scaled to the
 * collision length), otherwise simple shapes; or a cyclist on a bicycle.
 * `visible`: hidden until the road user sets off, so a waiting actor never sits in the road.
 * `lamps`: what drives a car's lamps (indicators, brake, head and tail lamps): see Lamps.
 */
export function vehicleVisual(scene:Scene,id:string,colourNow:string|(()=>string),pose:()=>import('../contracts').Pose,shape:'car'|'cyclist'='car',visible:()=>boolean=()=>true,model:CarModel|null=null,length=4.3,
  lamps?:Lamps,/** Adds to it as drawn (the root still at the origin). */dress?:(root:TransformNode)=>void){
  const root=new TransformNode(`actor-${id}`,scene),paintNow=()=>typeof colourNow==='string'?colourNow:colourNow();
  let drive:(()=>void)|null=null,colour=paintNow();
  const flash=()=>{if(drive&&visible())drive()};
  if(shape==='car'&&model){
    const copy=model.instantiate(root,id,colour,length);
    const lights=lamps?lampsOn(scene,root,id,`${model.spec.id}:${length}`,{vertexColours:true,highBrake:true},model.lens(copy)):null;
    if(lights&&lamps)drive=lampDriver(lights,lamps);
    dress?.(root);
    let travelled=0,last=pose().position;
    return {
      update(){
        root.setEnabled(visible());
        if(paintNow()!==colour)model.repaint(copy,colour=paintNow());
        const p=pose();
        // Wheels turn with the distance moved (road users only go forwards).
        travelled+=Math.hypot(p.position.x-last.x,p.position.z-last.z);
        last=p.position;
        applyPose(root,p);
        model.roll(copy,travelled);
        flash();
      },
      dispose(){lights?.dispose();model.release(copy);root.dispose(false,false)}
    };
  }
  const paint=mat(scene,`${id}-paint`,Color3.FromHexString(colour));
  if(shape==='cyclist'){
    // A bicycle with a rider pedalling (legs follow the cranks); jersey and helmet in the road user's colour.
    const c=Color3.FromHexString(colour);
    const material=vertexColoured(scene,`${id}-cyclist`);
    cyclistBody([c.r,c.g,c.b]).mesh(`${id}-cyclist-body`,scene,material,root);
    const pedal=pedalling(scene,id,material,root,pose);
    return {
      update(){
        const shown=visible();
        root.setEnabled(shown);
        applyPose(root,pose());
        pedal(shown);
      },
      dispose:()=>root.dispose(false,true)
    };
  }
  const body=CreateBox(`${id}-body`,{width:1.8,height:.75,depth:4.3},scene);
  body.position.y=.6;body.material=paint;body.parent=root;
  // Windows dark, roof in body colour, as on a real car.
  const cabin=CreateBox(`${id}-cabin`,{width:1.6,height:.45,depth:2.2},scene);
  cabin.position.set(0,1.18,.25);cabin.material=mat(scene,`${id}-glass`,new Color3(.12,.14,.18));cabin.parent=root;
  const roof=CreateBox(`${id}-roof`,{width:1.62,height:.08,depth:2.0},scene);
  roof.position.set(0,1.44,.3);roof.material=paint;roof.parent=root;
  const lights=lamps?lampsOn(scene,root,id,`drawn:${length}`,{highBrake:true}):null;
  if(lights&&lamps)drive=lampDriver(lights,lamps);
  return {
    update(){root.setEnabled(visible());applyPose(root,pose());flash()},
    dispose(){lights?.dispose();root.dispose(false,true)}
  };
}

