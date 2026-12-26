import {inViewTogether} from '../actors/inView';
import {TransformNode,Vector3,type Scene} from '../engine/babylon';
import {Space} from '@babylonjs/core/Maths/math.axis';
import type {AnimationGroup} from '@babylonjs/core/Animations/animationGroup';
import type {AssetContainer} from '@babylonjs/core/assetContainer';
import {applyPose} from '../engine/babylonAdapter';
import {loadModel} from '../assets/models';
import type {FigurePose} from './crowd';

/**
 * Animated people (the project owner's Tripo characters, content/assets/register.json): the people nearest the
 * car, and every person who is part of an exercise, are drawn as one of these rigged models walking, standing or
 * looking along the road; everyone else keeps the light instanced figures (peopleMesh.ts). Positions come from
 * the same poses, so where anyone stands or walks is unchanged. Animation follows distance walked and
 * simulated time, never frame rate.
 */

export const PERSON_MODELS=[
  'assets/models/people/person-woman-jacket.glb',
  'assets/models/people/person-older-man-coat.glb',
  // Microsoft Rocketbox adults (MIT), from the Theory app: tools/assets/rocketbox-people.mjs.
  'assets/models/people/rb-man-1.glb',
  'assets/models/people/rb-man-2.glb',
  'assets/models/people/rb-man-3.glb',
  'assets/models/people/rb-man-suit.glb',
  'assets/models/people/rb-man-work.glb',
  'assets/models/people/rb-man-hivis.glb',
  'assets/models/people/rb-woman-1.glb',
  'assets/models/people/rb-woman-2.glb',
  'assets/models/people/rb-woman-3.glb',
  // More of them, straight from the library: tools/assets/rocketbox-more.mjs.
  'assets/models/people/rb-man-4.glb',
  'assets/models/people/rb-man-5.glb',
  'assets/models/people/rb-man-6.glb',
  'assets/models/people/rb-rider-1.glb',
  'assets/models/people/rb-rider-2.glb',
  'assets/models/people/rb-rider-3.glb',
  'assets/models/people/rb-woman-4.glb',
  'assets/models/people/rb-woman-5.glb',
  'assets/models/people/rb-woman-6.glb',
  'assets/models/people/rb-woman-7.glb'
] as const;
/**
 * Looks hard to see on a road from some way off: all in beige, and grey-brown from head to foot (tools/looks/questions.cjs --people,
 * every look against what was behind the person at 733 questions: the first was lost at 557 of them, the second at 19, none of the
 * others at more than 10). Nobody a question is about has one while another is free: they are who the learner has to see.
 */
const FAINT=/rb-(man-5|woman-7)\.glb$/;
export const hardToSee=(url:string)=>FAINT.test(url);
/** The one of `all` that number `n` falls on or, that one being `faint`, the next that is not. */
export const easilySeen=<T>(all:readonly T[],n:number,faint:(one:T)=>boolean):T|undefined=>{
  const from=n%Math.max(1,all.length);
  return [...all.slice(from),...all.slice(0,from)].find(q=>!faint(q))??all[from];
};
/** Children: on the pavements only, never the person an exercise is about (a child is a different hazard). */
export const CHILD_MODELS=[
  'assets/models/people/rb-girl-1.glb',
  'assets/models/people/rb-girl-2.glb',
  'assets/models/people/rb-boy-1.glb',
  'assets/models/people/rb-boy-2.glb'
] as const;
const CHILDREN_AT_ONCE=2;
/** Used if a model's height cannot be measured (they stand 1.72 to 1.83 m). */
const FALLBACK_HEIGHT=1.78;
/**
 * How fast each Walk clip goes over the ground (metres a second, at the model's own height; tests/unit/walks.test.ts measures
 * them): the clip advances with distance walked, so feet stay where they are put down. (The boys' own .82 would have them
 * scurry beside a grown-up: they slide a little instead.)
 */
const WALK_SPEED:ReadonlyArray<readonly [RegExp,number]>=[[/rb-(man|rider-[12])/,1.03],[/rb-(woman|rider-3)/,1.23],[/rb-boy/,.9],[/rb-girl/,1.02],[/person-woman/,1.31],[/person-/,1.18]];
export const walkSpeed=(url:string)=>WALK_SPEED.find(([like])=>like.test(url))![1];
/** People drawn animated at once, about (shared between the looks: at least one copy of each). */
const ANIMATED_AT_ONCE=13;
/** How many places further down the list someone must be to give up their copy to a nearer person. */
const YIELD=2;

type Clip='Walk'|'Idle'|'LookLeft'|'LookRight';
interface Slot{model:number;child:boolean;faint?:boolean;height:number;walk:number;node:TransformNode;inner:TransformNode;clips:Map<string,AnimationGroup>;playing:AnimationGroup|null;owner:string|null;
  /** The bones their head turns by, for a model with no clip of its own for looking; how far it is turned now (radians, to their right), and when that was. */
  head:TransformNode[];turned:number;at:number}

export interface AnimatedFigure{id:string;height:number;pose:FigurePose;priority:boolean;child:boolean}

/** A walker and all their reach, arms and stride: a ball of this many metres. */
const FIGURE=1.7;
/** Looking along the road, the head is turned this far (radians), this fast (radians a second), the neck's share of it and its own. */
const LOOK=.9,HEAD_TURNS=3.5,HEAD_SHARE=[.35,.65],UP=new Vector3(0,1,0);
/**
 * Height of a skinned model as drawn: the skeleton's own scale (the armature carries the character's size) is only
 * applied through the skin, so the mesh's unskinned bounds cannot be used.
 */
function measureHeight(inner:TransformNode,idle:AnimationGroup|undefined):number{
  if(idle){idle.start(false,1);idle.pause();idle.goToFrame(idle.from)}
  inner.computeWorldMatrix(true);
  for(const m of inner.getChildMeshes()){m.computeWorldMatrix(true);m.skeleton?.prepare(true);m.refreshBoundingInfo({applySkeleton:true})}
  const {min,max}=inner.getHierarchyBoundingVectors(true);
  idle?.stop();
  const h=max.y-min.y;
  return Number.isFinite(h)&&h>.5&&h<3?h:FALLBACK_HEIGHT;
}

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};

export class AnimatedPeople{
  private readonly slots:Slot[]=[];
  /** Each model's standing height as drawn (metres, skinned, Idle pose): people are scaled from this to their own height. */
  readonly modelHeights:number[]=[];

  private constructor(private readonly scene:Scene,private readonly containers:Array<AssetContainer|null>,children:number,private readonly urls:readonly string[]){
    const copies=Math.max(1,Math.round(ANIMATED_AT_ONCE/Math.max(1,containers.filter(c=>c).length)));
    containers.forEach((c,model)=>{
      if(!c)return;
      for(let k=0;k<copies;k++){
        const node=new TransformNode(`animated-person-${model}-${k}`,scene);
        const inner=new TransformNode(`animated-person-${model}-${k}-model`,scene);
        inner.parent=node;
        // The models face +Z; the simulator's forward is −Z (as for the car models).
        inner.rotation.y=Math.PI;
        const copy=c.instantiateModelsToScene(n=>`person-${model}-${k}-${n}`,false,{doNotInstantiate:true});
        for(const r of copy.rootNodes)r.parent=inner;
        for(const m of inner.getChildMeshes())m.isPickable=false;
        inViewTogether(inner.getChildMeshes(),node,FIGURE);
        // Copies' clips are renamed with the copy's prefix: keyed by the clip's own name.
        const prefix=`person-${model}-${k}-`;
        const clips=new Map(copy.animationGroups.map(g=>{g.stop();return [g.name.startsWith(prefix)?g.name.slice(prefix.length):g.name,g] as const}));
        if(k===0)this.modelHeights[model]=measureHeight(inner,clips.get('Idle'));
        node.setEnabled(false);
        this.slots.push({model,child:model>=containers.length-children,faint:hardToSee(urls[model]!),height:this.modelHeights[model]!,walk:walkSpeed(urls[model]!),node,inner,clips,playing:null,owner:null,
          head:clips.has('LookLeft')?[]:['Neck','Head'].flatMap(n=>inner.getChildTransformNodes().filter(q=>q.name.endsWith(`-${n}`)).slice(0,1)),turned:0,at:0});
      }
    });
  }

  /**
   * Loads one visit's people, a different handful each time (`pick`: 0 to 1), so there is more variety for the same
   * download; null if none can be loaded (the instanced figures are then used for everyone).
   */
  static async load(scene:Scene,pick:()=>number=Math.random,named:readonly string[]=[]):Promise<AnimatedPeople|null>{
    // (`named`: those asked for first, for a picture that says who is in it: tools/stills.)
    const some=(all:readonly string[],n:number)=>all.map(url=>({url,k:named.some(q=>url.endsWith(`/${q}.glb`))?-1:pick()})).sort((a,b)=>a.k-b.k).slice(0,n).map(x=>x.url);
    const urls=[...some(PERSON_MODELS,ANIMATED_AT_ONCE-CHILDREN_AT_ONCE),...some(CHILD_MODELS,CHILDREN_AT_ONCE)];
    const containers=await Promise.all(urls.map(url=>loadModel(scene,url,undefined,{person:true})));
    return containers.some(c=>c)?new AnimatedPeople(scene,containers,CHILDREN_AT_ONCE,urls):null;
  }

  get capacity(){return this.slots.length}
  /** This visit's looks, as loaded: for those drawn with a pram, a dog or a wheelchair (peopleWith/). */
  get models():Array<{url:string;container:AssetContainer;height:number;walk:number}>{return this.containers.flatMap((container,i)=>container?[{url:this.urls[i]!,container,height:this.modelHeights[i]!,walk:walkSpeed(this.urls[i]!)}]:[])}

  /** The model a person always gets (so the same person keeps the same look as they come and go). */
  modelFor(id:string,child=false,about=false):number{
    const of=[...new Map(this.slots.filter(s=>s.child===child).map(s=>[s.model,s])).values()];
    return easilySeen(of,hash(id),s=>about&&!!s.faint)?.model??-1;
  }

  /**
   * Draws `wanted` (people who are part of an exercise first, then in the order given: the nearest to the camera) with free copies of their model;
   * returns the ids drawn, so the instanced renderer leaves them out. `besides`: how many are drawn in full besides these (peopleWith/): as many fewer here.
   */
  update(wanted:AnimatedFigure[],t:number,besides=0):Set<string>{
    const ordered=[...wanted].sort((a,b)=>Number(b.priority)-Number(a.priority)).slice(0,besides?Math.max(1,this.slots.length-besides):undefined);
    const wantedIds=new Set(ordered.map(f=>f.id));
    // Copies whose person is no longer wanted are freed; people keep the copy they already have.
    for(const s of this.slots)if(s.owner&&!wantedIds.has(s.owner))s.owner=null;
    const drawn=new Set<string>();
    const place=new Map(ordered.map((f,i)=>[f.id,i]));
    for(const [i,f] of ordered.entries()){
      // Their own look if a copy is free, else any free copy (moving, not frozen, matters more than the look).
      // (None free: that of whoever needs one least, some way further down the list, so that two do not take it in turns.)
      const any=(may:(s:Slot)=>boolean)=>this.slots.find(s=>s.owner===null&&s.child===f.child&&may(s))
        ??this.slots.filter(s=>s.child===f.child&&place.get(s.owner!)!>i+YIELD&&may(s)).sort((a,b)=>place.get(b.owner!)!-place.get(a.owner!)!)[0];
      const slot=this.slots.find(s=>s.owner===f.id)??this.slots.find(s=>s.owner===null&&s.model===this.modelFor(f.id,f.child,f.priority))
        ??(f.priority?any(s=>!s.faint):undefined)??any(()=>true);
      if(!slot)continue;
      slot.owner=f.id;
      drawn.add(f.id);
      this.place(slot,f,t);
    }
    for(const s of this.slots)if(!s.owner||!drawn.has(s.owner)){s.owner=null;s.node.setEnabled(false)}
    return drawn;
  }

  private place(s:Slot,f:AnimatedFigure,t:number){
    s.node.setEnabled(true);
    applyPose(s.node,{position:{x:f.pose.x,y:f.pose.y,z:f.pose.z},heading:f.pose.heading});
    // (A child keeps a child's height.)
    const scale=s.child?1:f.height/s.height;
    s.inner.scaling.setAll(scale);
    // Clip and the time within it: walking follows distance walked; standing idles, looking along the road now and then.
    const clip:Clip=f.pose.walking?'Walk':f.pose.look==='right'?'LookRight':f.pose.look==='left'?'LookLeft':'Idle';
    const g=s.clips.get(clip)??s.clips.get('Idle');
    if(!g)return;
    if(s.playing!==g){s.playing?.stop();g.start(false,1);g.pause();s.playing=g}
    const length=(g.to-g.from)/(g.targetedAnimations[0]?.animation.framePerSecond??30);
    const at=f.pose.walking?f.pose.stride/(s.walk*scale):t+(hash(f.id)%97)/10;
    const loop=((at%length)+length)%length;
    g.goToFrame(g.from+(g.to-g.from)*loop/length);
    // (Most models have no clip for looking along the road, and stood staring ahead: their head is turned, over a moment.)
    const want=f.pose.look==='right'?LOOK:f.pose.look==='left'?-LOOK:0,dt=Math.max(0,Math.min(.1,t-s.at)),step=want-s.turned;
    s.at=t;s.turned+=Math.sign(step)*Math.min(Math.abs(step),HEAD_TURNS*dt);
    if(s.turned)for(const [i,bone] of s.head.entries()){bone.parent?.computeWorldMatrix(true);bone.rotate(UP,-s.turned*HEAD_SHARE[i]!,Space.WORLD);bone.computeWorldMatrix(true)}
  }

  /**
   * Diagnostics: each animated person's drawn height (metres, as skinned this frame), from sole to crown. (Not their
   * bounding box: the walk tilts it, which made a woman of 1.8 m measure 2 m.)
   */
  drawnHeights():Array<{id:string;height:number}>{
    const v=new Vector3();
    return this.slots.filter(s=>s.owner).map(s=>{
      let low=Infinity,high=-Infinity;
      for(const m of s.inner.getChildMeshes()){
        const at=m.getPositionData(true,false),w=m.getWorldMatrix();
        for(let i=0;at&&i<at.length;i+=3){Vector3.TransformCoordinatesFromFloatsToRef(at[i]!,at[i+1]!,at[i+2]!,w,v);low=Math.min(low,v.y);high=Math.max(high,v.y)}
      }
      return {id:s.owner!,height:high-low};
    });
  }

  /** Diagnostics: who is drawn animated, with which look, and where. */
  drawn():Array<{id:string;model:string;x:number;z:number}>{
    return this.slots.filter(s=>s.owner).map(s=>({id:s.owner!,model:this.urls[s.model]!.split('/').pop()!,x:s.node.position.x,z:s.node.position.z}));
  }

  dispose():void{for(const s of this.slots)s.node.dispose(false,true)}
}
