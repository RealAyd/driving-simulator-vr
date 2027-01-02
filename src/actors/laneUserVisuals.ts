import {applyPose} from '../engine/babylonAdapter';
import {StandardMaterial,TransformNode,Color3,Mesh,VertexData,type Scene} from '../engine/babylon';
import {Builder,type Geometry,type Paint} from '../assets/workShapes';
import type {Pose} from '../contracts';
import type {CarModel} from '../assets/models';
import type {RoadUserModel} from '../assets/roadUserModels';
import type {WorkVehicles} from '../assets/workVehicles';
import type {Figure} from '../world/peopleMesh';
import type {CyclistModels} from './cyclistModel';
import type {LaneUser} from './laneUsers';
import {cyclistVisual,lampDriver,vehicleVisual,walkerFigure,type Lamps} from './actorVisuals';
import {VehicleLights} from './vehicleLights';
import {workVisual} from './workVisual';

/** How those met on a country lane are drawn: cars, vans, cyclists and people as everywhere; the tractor, a shape of our own. */

const hex=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255) as [number,number,number],paint=(h:string,shine=.2):Paint=>({c:hex(h),shine});
const GREEN=paint('#2f6b35',.5),DARK=paint('#202325'),GLASS=paint('#28343a',.9),TYRE=paint('#17181a',0),RIM=paint('#d9b23a',.3),GREY=paint('#54595d'),LAMP=paint('#dfe3e6',.6),RED=paint('#8c1a16',.4),ORANGE=paint('#e07b12',.5);

interface Wheel{x:number;y:number;z:number;r:number;wide:number}
/** Front wheels, back wheels: its front is towards -z, the ground at 0 (metres). */
const WHEELS:readonly Wheel[]=[-1,1].flatMap(s=>[{x:s*.78,y:.55,z:-1.35,r:.55,wide:.36},{x:s*.84,y:.82,z:.95,r:.82,wide:.5}]);

function body():Geometry{
  const b=new Builder();
  b.soft(0,1.12,-1.35,.78,.72,1.75,GREEN,.1);b.box(0,1.1,-2.24,.62,.56,.04,DARK);b.box(0,.72,-.4,.5,.42,3.1,GREY);
  for(const s of [-1,1]){b.soft(s*.22,1.3,-2.26,.17,.14,.05,LAMP,.03);b.bar([s*.5,.55,-1.35],[s*.2,.62,-1.35],.07,GREY);
    // Mudguards over the back wheels, and the step up to the cab.
    b.soft(s*.84,1.72,.9,.52,.08,1.15,GREEN,.04);b.soft(s*.84,1.55,.3,.52,.4,.07,GREEN,.03);b.box(s*.7,.75,-.25,.3,.05,.34,DARK);
    b.soft(s*.84,1.58,1.5,.2,.1,.05,RED,.02);b.soft(s*.84,1.58,-.0+.25,.14,.08,.05,ORANGE,.02)}
  // The cab: glass all round, posts at its corners, a roof.
  b.box(0,1.95,.55,1.32,1.1,1.28,GLASS);b.box(0,1.25,.55,1.36,.34,1.32,GREEN);
  for(const x of [-.67,.67])for(const z of [-.1,1.2])b.box(x,1.98,z,.07,1.16,.07,DARK);
  b.soft(0,2.58,.55,1.5,.14,1.5,GREEN,.08);b.bar([.42,1.5,-1.1],[.42,2.25,-1.1],.045,DARK);b.soft(.3,2.72,.9,.12,.14,.12,ORANGE,.04);
  return b.finish();
}
function wheel(w:Wheel):Geometry{
  const b=new Builder(),n=18,at=(k:number,r:number,x:number):[number,number,number]=>[x,Math.cos(k/n*Math.PI*2)*r,Math.sin(k/n*Math.PI*2)*r],h=w.wide/2;
  for(let k=0;k<n;k++){
    b.quad(at(k,w.r,-h),at(k,w.r,h),at(k+1,w.r,h),at(k+1,w.r,-h),TYRE);
    // (Lugs on the tread.)
    if(k%2===0)for(const s of [-1,1]){const r=w.r+.035;b.quad(at(k,r,s*h),at(k+.9,r,s*.02),at(k+1.4,r,s*.02),at(k+.5,r,s*h),DARK)}
    for(const s of [-1,1]){const a=at(k,w.r,s*h),c=at(k+1,w.r,s*h),p=at(k,w.r*.56,s*(h-.03)),q=at(k+1,w.r*.56,s*(h-.03)),m:[number,number,number]=[s*(h-.1),0,0];
      if(s>0){b.quad(a,p,q,c,TYRE);b.tri(p,m,q,RIM)}else{b.quad(a,c,q,p,TYRE);b.tri(p,q,m,RIM)}}
  }
  return b.finish();
}
function meshOf(scene:Scene,name:string,g:Geometry,material:StandardMaterial,parent:TransformNode):Mesh{
  const m=new Mesh(name,scene),d=new VertexData();
  d.positions=g.positions;d.normals=g.normals;d.indices=g.indices;d.colors=g.colors.map((v,i)=>i%4===3?1:v);
  d.applyToMesh(m);m.material=material;m.parent=parent;m.isPickable=false;m.hasVertexAlpha=false;
  return m;
}
export function tractorVisual(scene:Scene,id:string,pose:()=>Pose,visible:()=>boolean,lamps:Lamps){
  const root=new TransformNode(`actor-${id}`,scene),material=new StandardMaterial(`${id}-paint`,scene);
  material.diffuseColor=new Color3(1,1,1);material.specularColor=new Color3(.12,.12,.12);material.backFaceCulling=false;
  meshOf(scene,`${id}-body`,body(),material,root);
  const wheels=WHEELS.map((w,i)=>{const m=meshOf(scene,`${id}-wheel-${i}`,wheel(w),material,root);m.position.set(w.x,w.y,w.z);return {m,r:w.r}});
  const spot=(x:number,y:number,z:number)=>({x,y,z,nx:0,nz:z<0?-1:1,w:.13,h:.1});
  const lights=new VehicleLights(scene,root,id,{head:[spot(-.22,1.3,-2.3),spot(.22,1.3,-2.3)],tail:[spot(-.84,1.58,1.54),spot(.84,1.58,1.54)],left:[spot(-.95,1.58,1.54),spot(-.95,1.58,.22)],right:[spot(.95,1.58,1.54),spot(.95,1.58,.22)],high:null,reverse:[]});
  const drive=lampDriver(lights,lamps);
  let last=pose().position;
  return {
    update(){
      const p=pose(),shown=visible(),d=Math.hypot(p.position.x-last.x,p.position.z-last.z)*Math.sign((p.position.x-last.x)*Math.sin(p.heading)-(p.position.z-last.z)*Math.cos(p.heading));
      root.setEnabled(shown);last=p.position;
      if(!shown)return;
      applyPose(root,p);
      for(const w of wheels)w.m.rotation.x-=d/w.r;
      drive();
    },
    dispose(){lights.dispose();root.dispose(false,true)}
  };
}

const PAINTS=['#b3b9bd','#1f3a5f','#7d1d17','#e9ebee','#31523b'];
/** One met on the lane, drawn. (Someone on foot is one of the place's people: `laneFigure`.) */
export function laneVisual(scene:Scene,u:LaneUser,k:number,of:{cars:readonly CarModel[];work:WorkVehicles;cyclists:()=>CyclistModels|null;lamps:(speed:()=>number)=>Omit<Lamps,'side'>}){
  const lamps:Lamps={side:()=>u.indicating,...of.lamps(()=>Math.abs(u.speed))},pose=()=>u.pose,seen=()=>u.visible,colour=PAINTS[k%PAINTS.length]!;
  if(u.body==='tractor')return tractorVisual(scene,u.id,pose,seen,lamps);
  if(u.body==='van')return workVisual(scene,of.work,u.id,'van-medium',()=>k,pose,seen,lamps);
  if(u.body==='cyclist')return cyclistVisual(scene,u.id,colour,pose,seen,of.cyclists,()=>vehicleVisual(scene,u.id,colour,pose,'cyclist',seen));
  return vehicleVisual(scene,u.id,colour,pose,'car',seen,of.cars.length?of.cars[k%of.cars.length]!:null,2*u.halfLength,lamps);
}
export const laneFigure=(u:LaneUser,look:Parameters<typeof walkerFigure>[1],groundAt:(x:number,z:number)=>number):Figure=>
  walkerFigure({id:u.id,get pose(){return u.pose},get speed(){return u.speed},get started(){return u.visible},get seen(){return u.visible},walkingOn:false,get walked(){return u.walked}},look,groundAt);
