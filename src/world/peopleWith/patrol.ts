import type {AssetContainer} from '@babylonjs/core/assetContainer';
import type {Geometry} from '@babylonjs/core/Meshes/geometry';
import {inViewTogether} from '../../actors/inView';
import {loadModel} from '../../assets/models';
import {Color3,DynamicTexture,StandardMaterial,TransformNode,VertexData,Mesh,type Scene} from '../../engine/babylon';
import {applyPose} from '../../engine/babylonAdapter';
import {walkSpeed} from '../animatedPeople';
import {Body} from './body';
import {lighter,wear} from './lighter';
import type {SchoolCrossing} from './schoolCrossing';
import {Shape} from './shapes';
import type {V3} from './things';

/** The school crossing patrol as drawn: Rocketbox's man in a woolly hat, in a long bright coat (tools/assets/patrol.mjs), and the sign. */
const MODEL='assets/models/people/patrol.glb',PERSON=[3900,1500] as const,FAR=28,RANGE=120;
/** The sign: how high its middle is, its radius, and its pole (metres). */
const SIGN={y:1.98,r:.24,pole:.014};
/** Where the pole is held: to his right, and ahead. */
const POLE:V3=[-.3,1.12,.27];

/** What every one of them is drawn with, loaded and made once a visit, the first time there is one. */
interface Kit{container:AssetContainer;forms:Map<string,Geometry[]>;pole:Mesh;disc:Mesh}
const kits=new WeakMap<Scene,Promise<Kit|null>>();
function kitOf(scene:Scene):Promise<Kit|null>{
  let kit=kits.get(scene);
  if(!kit){
    kit=loadModel(scene,MODEL,undefined,{person:true}).then(async container=>{
      // (Not there this time: asked for again on the next drive.)
      if(!container){kits.delete(scene);return null}
      const own=container.meshes.filter(m=>m.getTotalIndices()>0) as Mesh[],forms=await lighter(own,PERSON);
      return {container,forms:new Map(own.map((m,i)=>[m.name,forms[i]!])),...signParts(scene)};
    });
    kits.set(scene,kit);
  }
  return kit;
}

export class Patrol{
  private t=NaN;private lift=0;private arm=0;
  private constructor(private readonly node:TransformNode,private readonly body:Body,private readonly meshes:Mesh[],private readonly forms:Geometry[][],private readonly sign:TransformNode,private readonly size:number,private readonly crossing:SchoolCrossing,private readonly groundAt:(x:number,z:number)=>number,private readonly free:()=>void){}

  /** Fetches what they are all drawn with, once a visit. */
  static async ready(scene:Scene):Promise<void>{await kitOf(scene)}
  static async load(scene:Scene,crossing:SchoolCrossing,groundAt:(x:number,z:number)=>number):Promise<Patrol|null>{
    const kit=await kitOf(scene);if(!kit)return null;const {container}=kit;
    const node=new TransformNode('people-patrol',scene),inner=new TransformNode('people-patrol-model',scene);inner.parent=node;inner.rotation.y=Math.PI;
    const copy=container.instantiateModelsToScene(n=>`patrol-${n}`,false,{doNotInstantiate:true});for(const r of copy.rootNodes)r.parent=inner;
    const meshes=inner.getChildMeshes().filter(m=>m.getTotalIndices()>0) as Mesh[],clean=(n:string)=>n.replace(/^patrol-/,''),forms=meshes.map(m=>kit.forms.get(clean(m.name))!);
    inViewTogether(meshes,node,2.2);for(const m of meshes)m.isPickable=false;
    for(const g of copy.animationGroups)g.stop();
    const clip=(n:string)=>copy.animationGroups.find(g=>clean(g.name)===n)!;
    const body=new Body(inner,{walk:clip('Walk'),idle:clip('Idle')},walkSpeed('rb-man-work'),n=>clean(n.name));
    const size=crossing.patrol.height/1.83;
    inner.scaling.setAll(size);
    const patrol=new Patrol(node,body,meshes,forms,signNode(scene,node,kit),size,crossing,groundAt,()=>{for(const g of copy.animationGroups)g.dispose();for(const s of copy.skeletons)s.dispose()});patrol.update(0,null);return patrol;
  }

  /** Draws him where he is at simulated time `t`; `eye`: where the picture is taken from. */
  update(t:number,eye:{x:number;z:number}|null):void{
    const {crossing:c,body,node}=this,o=c.patrol,far=eye?Math.hypot(eye.x-o.x,eye.z-o.z):0;
    node.setEnabled(far<RANGE);if(far>=RANGE)return;
    const dt=Math.max(0,Math.min(.2,t-this.t))||0;this.t=t;
    const y=this.groundAt(o.x,o.z),pose=c.figure(o,y);
    body.place(pose,t,this.size,null,o.id);
    applyPose(node,{position:{x:body.x,y,z:body.z},heading:body.heading});
    this.meshes.forEach((m,i)=>wear(m,this.forms[i]![far>FAR?1:0]!));
    // The sign: stood on the ground beside him; carried a little off it as he walks. His other arm out, holding the traffic, while they cross.
    const ease=Math.min(1,dt*5);this.lift+=((pose.walking?.12:.02)-this.lift)*ease;this.arm+=((c.state==='set'?1:0)-this.arm)*Math.min(1,dt*3.5);
    this.sign.position.set(POLE[0],this.lift,POLE[2]);
    body.hold('R',POLE,[.15,.1,1],[1,0,-.15],this.size,1,[-.7,-1,-.3]);
    if(this.arm>.01){
      const a=this.arm*this.arm*(3-2*this.arm),swing=Math.sin(a*Math.PI/2),down=Math.cos(a*Math.PI/2);
      body.hold('L',[.24+.5*swing,1.36*this.size-.5*down+.02,.12+.12*swing],[swing,-down,.12],[-.1,.1*swing,1],this.size,.12,[.1,-1,-.5]);
    }
  }
  /** Takes this one away; what they are all drawn with stays for the next. */
  dispose():void{this.free();this.node.dispose(false,false)}
}

/** A copy of the sign, held by `parent`. */
function signNode(scene:Scene,parent:TransformNode,kit:Kit):TransformNode{
  // (In his own frame: ahead is +z there.)
  const turn=new TransformNode('people-patrol-frame',scene);turn.parent=parent;turn.rotation.y=Math.PI;
  const node=new TransformNode('people-patrol-sign',scene);node.parent=turn;
  const parts=[kit.pole,kit.disc].map(m=>{const c=m.clone(`${m.name}-held`,node);c.setEnabled(true);c.isPickable=false;return c});
  inViewTogether(parts,parent,2.4);
  return node;
}

/** The sign on its pole (diagram 605.2): STOP, a black bar, CHILDREN, on yellow edged with red; the same on both sides. */
function signParts(scene:Scene):{pole:Mesh;disc:Mesh}{
  const s=new Shape(),bands=8,top=SIGN.y-SIGN.r+.02;
  for(let i=0;i<bands;i++)s.tube([[0,top*i/bands,0],[0,top*(i+1)/bands,0]],SIGN.pole,i%2?[.92,.92,.9]:[.08,.08,.09],6);
  s.tube(Array.from({length:20},(_,k):V3=>{const t=k/20*Math.PI*2;return [Math.cos(t)*SIGN.r,SIGN.y+Math.sin(t)*SIGN.r,0]}),.011,[.55,.06,.07],4,true);
  const pole=s.mesh('people-patrol-pole',scene);
  const plain=new StandardMaterial('people-patrol-pole',scene);plain.specularColor=new Color3(.1,.1,.1);pole.material=plain;
  const tex=new DynamicTexture('patrol-sign',{width:256,height:256},scene,true),ctx=tex.getContext() as CanvasRenderingContext2D;
  ctx.fillStyle='#c8102e';ctx.fillRect(0,0,256,256);ctx.fillStyle='#f7e400';ctx.beginPath();ctx.arc(128,128,108,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#111';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 66px Arial,Helvetica,sans-serif';ctx.fillText('STOP',128,78,170);
  ctx.fillRect(34,116,188,20);ctx.font='bold 40px Arial,Helvetica,sans-serif';ctx.fillText('CHILDREN',128,168,184);
  tex.update();
  const disc=new Mesh('people-patrol-disc',scene),d=new VertexData(),n=28,p:number[]=[],q:number[]=[],uv:number[]=[],index:number[]=[];
  for(const side of [1,-1]){
    const base=p.length/3;p.push(0,SIGN.y,side*.007);q.push(0,0,side);uv.push(.5,.5);
    // (Read the right way round from either side: x to his left.)
    for(let k=0;k<=n;k++){const t=k/n*Math.PI*2,x=Math.cos(t),y=Math.sin(t);p.push(x*SIGN.r,SIGN.y+y*SIGN.r,side*.007);q.push(0,0,side);uv.push(.5+side*x*.5,.5+y*.5)}
    for(let k=0;k<n;k++)index.push(base,base+(side>0?k+1:k+2),base+(side>0?k+2:k+1));
  }
  d.positions=p;d.normals=q;d.uvs=uv;d.indices=index;d.applyToMesh(disc);
  // (Bright in any light: the sign is fluorescent.)
  const face=new StandardMaterial('people-patrol-sign',scene);face.diffuseTexture=tex;face.emissiveColor=new Color3(.28,.28,.28);face.specularColor=new Color3(.05,.05,.05);face.backFaceCulling=false;disc.material=face;
  for(const m of [pole,disc])m.setEnabled(false);
  return {pole,disc};
}
