import type {AssetContainer} from '@babylonjs/core/assetContainer';
import type {Geometry} from '@babylonjs/core/Meshes/geometry';
import {inViewTogether} from '../../actors/inView';
import {loadModel} from '../../assets/models';
import {Color3,Matrix,Quaternion,StandardMaterial,TransformNode,Vector3,type Mesh,type Scene} from '../../engine/babylon';
import {applyPose,groundAt} from '../../engine/babylonAdapter';
import type {FigurePose} from '../crowd';
import {easilySeen,hardToSee,type AnimatedPeople} from '../animatedPeople';
import {Body} from './body';
import {DogGait} from './dogGait';
import {kept,lighter,wear} from './lighter';
import {CLOTHS,Shape,caneShape,chairShape,pramShape,WIDE,wheelShape} from './shapes';
import {CANE,CHAIR,DOG,PRAM,dogSide,hash,type Thing,type V3} from './things';

/** The dogs (Quaternius, CC0: tools/assets/dogs.mjs). The third is the husky's shape with hanging ears, a low tail and a golden coat. */
export const DOG_MODELS=['assets/models/dogs/dog-husky.glb','assets/models/dogs/dog-shiba.glb'] as const;

/** At most so many of them at once; within so many metres of the car; drawn lightly past `FAR`. */
const AT_ONCE=5,RANGE=110,FAR=26;
/** Triangles for a person near and far off, and a dog far off. */
const PERSON=[3600,1300] as const,DOG_FAR=700;
/** A person and all they have with them: a ball this wide (metres). */
const REACH=2.2;
/** The people who may be drawn like this: those with a whole hand to hold with. Not the workman in his bright coat, nor who rides. */
const MAY=/rb-(man-[1-6]|man-suit|woman-[1-7])\.glb$/;
/** Seated, a skirt or a long coat goes through the chair: those in trousers. */
const SITS=/rb-(man-[1-6]|woman-[1-4])\.glb$/;

interface One{url:string;height:number;pace:number;node:TransformNode;inner:TransformNode;body:Body;meshes:Mesh[];forms:Geometry[][];owner:string|null}
export interface WithFigure{id:string;height:number;pose:FigurePose;with:Thing;priority:boolean}

/** What one of them has: a node that stands where it stands, and how its wheels have turned. */
interface Gear{thing:Thing;node:TransformNode;forms:Mesh[];
  wheels:{big:number[];small:number[];yaw:number[]};height:number|null;lead:Mesh|null;dog:Dog|null;tip:V3}
interface Dog{node:TransformNode;bones:Array<{dispose():void}>;gait:DogGait;mesh:Mesh;forms:Geometry[];kind:number;height:number|null}

export class PeopleWith{
  private readonly ones:One[]=[];
  private readonly gear=new Map<string,Gear>();
  private dogs=0;
  private gold:Geometry[]|null=null;
  private dogForms:Array<{container:AssetContainer;forms:Geometry[]}>=[];
  private readonly forms=new Map<string,Mesh>();
  private readonly material:StandardMaterial;
  private readonly small:Mesh;private readonly big:Mesh;
  private rolling:TransformNode[]=[];
  private readonly making=new Set<string>();
  private readonly light=new Map<string,Geometry[][]>();

  private constructor(private readonly scene:Scene,private readonly people:AnimatedPeople){
    this.material=new StandardMaterial('people-things',scene);
    this.material.diffuseColor=new Color3(1,1,1);this.material.specularColor=new Color3(.16,.16,.16);this.material.specularPower=40;
    const wheel=(name:string,s:Shape)=>{const m=s.mesh(name,scene);m.material=this.material;m.isVisible=false;m.isPickable=false;
      // (In view with any of those whose wheels they are.)
      const at=new Vector3();m.isInFrustum=planes=>this.rolling.some(n=>{at.copyFrom(n.position);at.y+=.6;return planes.every(q=>q.dotCoordinate(at)>=-1.2)});m.isCompletelyInFrustum=()=>false;return m};
    this.small=wheel('people-wheels',wheelShape(false));this.big=wheel('people-chair-wheels',wheelShape(true));
  }

  /** Ready when the dogs have loaded, and the lighter drawings of this visit's people are made. */
  static async load(scene:Scene,people:AnimatedPeople):Promise<PeopleWith>{
    const all=new PeopleWith(scene,people);
    const dogs=await Promise.all(DOG_MODELS.map(url=>loadModel(scene,url)));
    for(const container of dogs)if(container){const meshes=container.meshes.filter(m=>m.getTotalIndices()>0) as Mesh[],[forms]=await lighter(meshes,[1e9,DOG_FAR]);all.dogForms.push({container,forms:forms!})}
    for(const url of all.urls())await all.make(url);
    return all;
  }
  private urls():string[]{return this.people.models.filter(m=>MAY.test(m.url)).map(m=>m.url)}

  /** A copy of one of this visit's people, to be drawn with something. */
  private async make(url:string):Promise<void>{
    const m=this.people.models.find(q=>q.url===url);if(!m||this.making.has(url))return;this.making.add(url);
    const {scene}=this,name=`people-with-${this.ones.length}`,node=new TransformNode(name,scene),inner=new TransformNode(`${name}-model`,scene);
    inner.parent=node;inner.rotation.y=Math.PI;
    const own=m.container.meshes.filter(q=>q.getTotalIndices()>0) as Mesh[];
    if(!this.light.has(url))this.light.set(url,await lighter(own,PERSON));
    const prefix=`${name}-`,copy=m.container.instantiateModelsToScene(n=>prefix+n,false,{doNotInstantiate:true}),clean=(n:string)=>n.startsWith(prefix)?n.slice(prefix.length):n;
    for(const r of copy.rootNodes)r.parent=inner;
    const meshes=inner.getChildMeshes().filter(q=>q.getTotalIndices()>0) as Mesh[],forms=meshes.map(q=>this.light.get(url)![own.findIndex(o=>o.name===clean(q.name))]!);
    for(const q of meshes)q.isPickable=false;
    inViewTogether(meshes,node,REACH);
    for(const g of copy.animationGroups)g.stop();
    const clip=(n:string)=>copy.animationGroups.find(g=>clean(g.name)===n)!;
    const body=new Body(inner,{walk:clip('Walk'),idle:clip('Idle')},m.walk,n=>clean(n.name));
    // (Where the graphics card keeps their bones: made now, not as each is first seen.)
    for(const s of copy.skeletons)s.prepare(true);
    node.setEnabled(false);
    this.ones.push({url,height:m.height,pace:m.walk,node,inner,body,meshes,forms,owner:null});
  }

  private form(name:string,make:()=>Shape):Mesh{
    let m=this.forms.get(name);
    if(!m){m=make().mesh(`people-${name}`,this.scene);m.material=this.material;m.setEnabled(false);this.forms.set(name,m)}
    return m;
  }

  /** What this person has, made the first time they are seen. */
  private gearOf(f:WithFigure):Gear{
    // (On from now: whoever is drawn after them in this picture may need a new thing, and only those that are off are let go.)
    const had=this.gear.get(f.id);if(had?.thing===f.with){had.node.setEnabled(true);return had}
    // (The same name in another place is somebody else.)
    if(had)this.drop(f.id,had);
    if(this.gear.size>=KEPT)for(const [id,g] of this.gear)if(!g.node.isEnabled())this.drop(id,g);
    const node=new TransformNode(`people-gear-${f.id}`,this.scene),h=hash(`${f.id}!`),copies=(name:string,make:(plain:boolean)=>Shape)=>[false,true].map(plain=>{
      const m=this.form(plain?`${name}-far`:name,()=>make(plain)).clone(`people-gear-${f.id}-${plain?'far':'near'}`,node);m.setEnabled(true);m.isPickable=false;return m;
    });
    const cloth=h%CLOTHS.length;
    const forms=f.with==='pram'?copies(`pram-${cloth}`,plain=>pramShape(CLOTHS[cloth]!,plain)):f.with==='wheelchair'?copies('chair',chairShape):f.with==='cane'?copies('cane',()=>caneShape(CANE.long)):[];
    inViewTogether(forms,node,REACH);
    const g:Gear={thing:f.with,node,forms,wheels:{big:[0,0],small:[0,0],yaw:[0,0]},height:null,lead:null,dog:null,tip:[0,0,CANE.long*.75]};
    if(f.with==='dog'){
      g.dog=this.dogOf(h%3);
      g.lead=new Shape().tube(Array.from({length:LEAD+1},(_,i):V3=>[0,1-i/LEAD,i/LEAD]),.006,[.23,.1,.07],4).mesh(`people-gear-${f.id}-lead`,this.scene,true);
      g.lead.material=this.material;g.lead.parent=node;inViewTogether([g.lead],node,REACH);
    }
    this.gear.set(f.id,g);return g;
  }
  /** Another place: what those of the last one had is let go. */
  forget():void{for(const [id,g] of this.gear)this.drop(id,g);for(const o of this.ones){o.owner=null;o.node.setEnabled(false)}}
  private drop(id:string,g:Gear):void{for(const n of [g.node,g.dog?.node])n?.dispose(false,false);for(const s of g.dog?.bones??[])s.dispose();this.gear.delete(id)}
  private dogOf(kind:number):Dog|null{
    const form=this.dogForms[kind===1?1:0];if(!form)return null;
    const name=`people-dog-${this.dogs++}`,node=new TransformNode(name,this.scene),inner=new TransformNode(`${name}-model`,this.scene);inner.parent=node;inner.rotation.y=Math.PI;
    const copy=form.container.instantiateModelsToScene(n=>`${name}-${n}`,false,{doNotInstantiate:true});for(const r of copy.rootNodes)r.parent=inner;
    const mesh=inner.getChildMeshes().find(m=>m.getTotalIndices()>0) as Mesh;mesh.isPickable=false;inViewTogether([mesh],node,1);
    const dog:Dog={node,bones:copy.skeletons,gait:new DogGait(inner,n=>n.name.slice(name.length+1),kind===2),mesh,forms:form.forms,kind,height:null};
    if(kind===2)dog.forms=this.gold??=form.forms.map(golden);
    wear(mesh,dog.forms[0]!);
    return dog;
  }

  /** Draws those of `list` with something, nearest first as given; returns whom it drew. `eye`: where the picture is taken from. */
  update(list:readonly WithFigure[],t:number,near:{x:number;z:number},eye:{x:number;z:number}):Set<string>{
    const wanted=list.filter(f=>f.priority||Math.hypot(f.pose.x-near.x,f.pose.z-near.z)<RANGE).sort((a,b)=>Number(b.priority)-Number(a.priority)).slice(0,AT_ONCE);
    const ids=new Set(wanted.map(f=>f.id)),drawn=new Set<string>();
    for(const o of this.ones)if(o.owner&&!ids.has(o.owner))o.owner=null;
    for(const f of wanted){
      const fit=this.ones.filter(o=>f.with!=='wheelchair'||SITS.test(o.url)),faint=(o:One)=>f.priority&&hardToSee(o.url),pick=easilySeen(fit,hash(f.id),faint);
      const one=fit.find(o=>o.owner===f.id)??(pick&&!pick.owner?pick:undefined)??fit.find(o=>!o.owner&&!faint(o))??fit.find(o=>!o.owner);
      if(!one)continue;
      one.owner=f.id;drawn.add(f.id);
      const far=Math.hypot(f.pose.x-eye.x,f.pose.z-eye.z)>FAR?1:0;
      this.draw(one,f,t,far);
    }
    for(const o of this.ones)o.node.setEnabled(!!o.owner);
    for(const [id,g] of this.gear){const on=drawn.has(id);g.node.setEnabled(on);g.dog?.node.setEnabled(on)}
    this.turnWheels([...drawn].map(id=>this.gear.get(id)!));
    return drawn;
  }

  private draw(o:One,f:WithFigure,t:number,far:number):void{
    const {body,node,inner}=o,g=this.gearOf(f),k=f.height/o.height;
    body.place(f.pose,t,k,f.with,f.id);
    const {moved}=body;
    inner.scaling.setAll(k);
    const s=Math.sin(body.heading),c=Math.cos(body.heading),y=f.pose.y;
    applyPose(node,{position:{x:body.x,y,z:body.z},heading:body.heading});
    o.meshes.forEach((m,i)=>wear(m,o.forms[i]![far]!));
    g.forms.forEach((m,i)=>m.setEnabled((i===1)===(far===1)));
    // Where what they have stands: on the ground, up and down a kerb over a moment.
    const ahead=f.with==='pram'?PRAM.behind:0,gx=body.x+s*ahead,gz=body.z-c*ahead,level=y+groundAt(gx,gz);
    g.height=g.height===null||moved.dt===0||Math.abs(level-g.height)>.6?level:g.height+(level-g.height)*Math.min(1,moved.dt*8);
    let up=g.height-(y+groundAt(body.x,body.z));
    if(f.with==='wheelchair'){node.position.y=g.height;up=0}
    g.node.position.set(gx,g.height,gz);g.node.rotation.set(0,Math.PI-body.heading,0);
    let tip:V3|null=null;
    if(f.with==='pram')this.roll(g,moved,PRAM.back.x,PRAM.behind,PRAM.back.r,PRAM.front.z,PRAM.front.r);
    else if(f.with==='wheelchair'){
      this.roll(g,moved,CHAIR.wheel.x,0,CHAIR.wheel.r,CHAIR.caster.z,CHAIR.caster.r);
      body.rolled.L=g.wheels.big[0]!*CHAIR.wheel.r;body.rolled.R=g.wheels.big[1]!*CHAIR.wheel.r;
      if(moved.dt===0)body.place(f.pose,t,k,f.with,f.id);
    }else if(f.with==='cane'){
      // The tip goes to one side as the other foot comes forward; standing or turning, it is brought in.
      const side=Math.sin(body.at*Math.PI*2+CANE_BEAT)*CANE.sweep*body.walks,out=.42+.5*body.walks;
      g.tip=[side,.02,out];tip=g.tip;
    }
    body.hands(f.with,k,f.id,up,tip);
    if(tip){
      const p=body.palm('R',k),d=new Vector3(tip[0]-p[0],tip[1]-p[1],tip[2]-p[2]).normalize();
      for(const m of g.forms){m.position.set(p[0],p[1],p[2]);m.rotationQuaternion=Quaternion.FromUnitVectorsToRef(new Vector3(0,-1,0),d,m.rotationQuaternion??new Quaternion())}
    }
    if(g.dog)this.walkDog(o,g,f,t,k,far);
  }

  /** Turns wheels as far as they have rolled: each side its own, turning; the small ones swing round to follow. */
  private roll(g:Gear,m:Body['moved'],x:number,ahead:number,r:number,front:number,small:number):void{
    // (Of the point between the big wheels: it swings out as they turn.)
    const right=m.right+m.turned*ahead,w=g.wheels;
    // (Left first. Turning right, the left one goes further.)
    w.big[0]!+=(m.ahead+x*m.turned)/r;w.big[1]!+=(m.ahead-x*m.turned)/r;
    if(m.dt<=0)return;
    const fx=right+m.turned*front;
    for(const [i,side] of [[0,1],[1,-1]] as const){
      const fz=m.ahead+side*x*.7*m.turned,d=Math.hypot(fx,fz);
      if(d/m.dt<.02)continue;
      // (Either way round is the same to a wheel: the nearer; it then rolls backwards.)
      let to=Math.atan2(fx,fz)-w.yaw[i]!;to=Math.atan2(Math.sin(to),Math.cos(to));const back=Math.abs(to)>Math.PI/2;if(back)to=Math.atan2(-Math.sin(to),-Math.cos(to));
      w.yaw[i]!+=to*Math.min(1,d/.08);w.small[i]!+=(back?-d:d)/small;
    }
  }
  private turnWheels(all:readonly Gear[]):void{
    const small:Matrix[]=[],big:Matrix[]=[];this.rolling=all.filter(g=>g.thing==='pram'||g.thing==='wheelchair').map(g=>g.node);
    for(const g of all){
      if(g.thing!=='pram'&&g.thing!=='wheelchair')continue;
      const base=g.node.computeWorldMatrix(true),put=(list:Matrix[],x:number,z:number,r:number,wide:number,turn:number,yaw:number)=>
        list.push(Matrix.Scaling(wide,r,r).multiply(Matrix.RotationX(turn)).multiply(Matrix.RotationY(-yaw)).multiply(Matrix.Translation(x,r,z)).multiply(base));
      const w=g.wheels,pram=g.thing==='pram',f=pram?PRAM.front:CHAIR.caster;
      for(const [i,s] of [[0,1],[1,-1]] as const){
        if(pram)put(small,s*PRAM.back.x,0,PRAM.back.r,.035,w.big[i]!,0);
        // (The one on their right is the same wheel turned about: its ring on the outside.)
        else put(big,s*CHAIR.wheel.x,0,CHAIR.wheel.r,WIDE,s*w.big[i]!,s>0?0:Math.PI);
        put(small,s*f.x,f.z,f.r,.03,w.small[i]!,w.yaw[i]!);
      }
    }
    for(const [m,list] of [[this.small,small],[this.big,big]] as const){
      m.isVisible=list.length>0;if(!list.length)continue;
      const b=new Float32Array(list.length*16);list.forEach((q,i)=>q.copyToArray(b,i*16));
      m.thinInstanceSetBuffer('matrix',b,16,false);
    }
  }

  private walkDog(o:One,g:Gear,f:WithFigure,t:number,k:number,far:number):void{
    const dog=g.dog!,{body}=o,side=dogSide(f.id),s=Math.sin(body.heading),c=Math.cos(body.heading);
    const x=body.x+c*side*DOG.aside+s*DOG.ahead,z=body.z+s*side*DOG.aside-c*DOG.ahead,level=f.pose.y+groundAt(x,z);
    dog.gait.place(x,z,body.heading,t,hash(f.id)%97/15);
    dog.height=dog.height===null||body.moved.dt===0||Math.abs(level-dog.height)>.6?level:dog.height+(level-dog.height)*Math.min(1,body.moved.dt*8);
    dog.node.position.set(x,dog.height,z);dog.node.rotation.y=-dog.gait.heading;
    wear(dog.mesh,dog.forms[far]!);
    // The lead, from the hand to the collar, hanging a little.
    const hand=body.palm(side>0?'R':'L',k),neck=dog.gait.collar(),turn=dog.gait.heading-body.heading;
    const ox=-side*DOG.aside,at:V3=[ox+neck[0]*Math.cos(turn)-neck[2]*Math.sin(turn),neck[1]+dog.height-g.node.position.y,DOG.ahead+neck[0]*Math.sin(turn)+neck[2]*Math.cos(turn)];
    const sag=Math.max(.03,.16-.1*Math.hypot(at[0]-hand[0],at[2]-hand[2]));
    const path=Array.from({length:LEAD+1},(_,i):V3=>{const u=i/LEAD;return [hand[0]+(at[0]-hand[0])*u,hand[1]+(at[1]-hand[1])*u-sag*4*u*(1-u),hand[2]+(at[2]-hand[2])*u]});
    const shape=new Shape().tube(path,far?.009:.006,[.23,.1,.07],4);
    g.lead!.updateVerticesData('position',shape.positions);g.lead!.updateVerticesData('normal',shape.normals);
  }

  /** Diagnostics: those drawn, and how well they hold and stand (metres). */
  drawn(){
    return this.ones.filter(o=>o.owner).map(o=>{const g=this.gear.get(o.owner!)!;return {id:o.owner!,model:o.url.split('/').pop()!,thing:g.thing,x:o.body.x,z:o.body.z,heading:o.body.heading,short:{...o.body.short},triangles:this.triangles(o,g)}});
  }
  private triangles(o:One,g:Gear):number{
    const of=(m:Mesh)=>m.isEnabled()?m.getTotalIndices()/3:0;
    return o.meshes.reduce((n,m)=>n+of(m),0)+g.forms.reduce((n,m)=>n+of(m),0)+(g.dog?of(g.dog.mesh):0)+(g.lead?of(g.lead):0)
      +(g.thing==='pram'?4*this.small.getTotalIndices()/3:g.thing==='wheelchair'?2*(this.small.getTotalIndices()+this.big.getTotalIndices())/3:0);
  }
  /** Tests: the body drawn for someone, and what they have. */
  of(id:string){const o=this.ones.find(q=>q.owner===id);return o?{one:o,gear:this.gear.get(id)!}:null}
}
/** What so many of them have is kept for when they are seen again. */
const KEPT=14;
const LEAD=8,CANE_BEAT=Math.PI/2;

/** The husky's corners in a retriever's colours: its light and dark parts closer together, and golden. */
function golden(g:Geometry):Geometry{
  const out=g.copy(`${g.id}-golden`),c=Float32Array.from(g.getVerticesData('color')!);
  for(let i=0;i<c.length;i+=4){
    const l=(c[i]!+c[i+1]!+c[i+2]!)/3;
    if(l<.17)continue;// (Its nose and eyes.)
    const w=Math.min(1,Math.max(0,(l-.2)/.4));c[i]=.6+.2*w;c[i+1]=.44+.22*w;c[i+2]=.26+.22*w;
  }
  out.setVerticesData('color',c,false,4);return kept(out);
}
