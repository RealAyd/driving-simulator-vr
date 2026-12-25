import {inViewTogether} from './inView';
import {cloneSharing} from '../assets/vehicleFinish';
import {Color3,StandardMaterial,TransformNode,type Scene} from '../engine/babylon';
import type {AnimationGroup} from '@babylonjs/core/Animations/animationGroup';
import type {AssetContainer} from '@babylonjs/core/assetContainer';
import {loadModel} from '../assets/models';

/**
 * Cyclists as people on bicycles: a Rocketbox person in their Ride clip (tools/assets/rocketbox-more.mjs) on the red
 * bicycle, its wheels and cranks turning, in a helmet and jacket of the road user's colour (tools/assets/cyclist.mjs). All made
 * in one frame: metres, facing +z, the ground at y = 0. Loaded after the home screen is up; drawn shapes until then.
 */
const BICYCLE='assets/models/road-users/cyclist-bicycle.glb',HELMET='assets/models/road-users/cyclist-helmet.glb';
export const RIDER_MODELS=['assets/models/people/rb-rider-1.glb','assets/models/people/rb-rider-2.glb','assets/models/people/rb-rider-3.glb'] as const;
/** The CC BY 4.0 credit for the bicycle and helmet, shown once they are in use. */
export const CYCLIST_CREDIT='bicycle: patrakeevasveta, helmet: MR.Sirapop (Sketchfab, CC BY 4.0)';
/** The bicycle is 1.9 m long; a road user's box is 1.8 m. */
const SCALE=.95;
/** Metres the bicycle rolls in one clip: two turns of its wheels, one of the cranks. */
const METRES_PER_CLIP=4.68*SCALE;

/** A cyclist, the bicycle and all: a ball of this many metres. */
const FIGURE=1.8;

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};

export interface CyclistCopy{
  /** Turns the wheels, cranks and legs to where they are after rolling `metres`. */
  roll(metres:number):void;
  dispose():void;
}

export class CyclistModels{
  private count=0;
  private constructor(private readonly scene:Scene,private readonly bicycle:AssetContainer,private readonly helmet:AssetContainer|null,private readonly riders:AssetContainer[]){}

  /** Loads the bicycle, the helmet and the riders, or resolves null (cyclists stay the drawn shapes). */
  static async load(scene:Scene):Promise<CyclistModels|null>{
    const [bicycle,helmet,...riders]=await Promise.all([BICYCLE,HELMET,...RIDER_MODELS].map((url,i)=>loadModel(scene,url,undefined,{person:i>1})));
    const people=riders.filter((r):r is AssetContainer=>r!==null);
    return bicycle&&people.length?new CyclistModels(scene,bicycle,helmet??null,people):null;
  }

  /** A cyclist under `parent` (forward −z). The same road user always gets the same rider. */
  instantiate(parent:TransformNode,id:string,colour:string):CyclistCopy{
    const key=`${id}-cyclist-${++this.count}`;
    const holder=new TransformNode(key,this.scene);
    holder.parent=parent;
    // The models face +z; the simulator's forward is −z.
    holder.rotation.y=Math.PI;
    holder.scaling.setAll(SCALE);
    const clips:AnimationGroup[]=[];
    const add=(c:AssetContainer,name:string,to:TransformNode)=>{
      const copy=c.instantiateModelsToScene(n=>`${key}-${name}-${n}`,false,{doNotInstantiate:true});
      for(const r of copy.rootNodes)r.parent=to;
      for(const g of copy.animationGroups)if(g.name.endsWith('Ride')){g.start(false,1);g.pause();clips.push(g)}else g.dispose();
      return copy;
    };
    const copies=[add(this.bicycle,'bicycle',holder),add(this.riders[hash(id)%this.riders.length]!,'rider',holder)];
    const seat=holder.getDescendants(false).find((n):n is TransformNode=>n.name.endsWith('HelmetSeat'));
    if(this.helmet&&seat)copies.push(add(this.helmet,'helmet',seat));
    // The helmet and the jacket in the road user's colour: how a cyclist is told apart in the mirrors.
    const paints:StandardMaterial[]=[];
    for(const m of holder.getChildMeshes())if(m.material instanceof StandardMaterial&&(m.material.name==='Jacket'||(seat&&m.isDescendantOf(seat)))){
      const paint=cloneSharing(m.material,`${key}-${m.name}`);
      // (The helmet's own shade is darker than the cloth.)
      paint.diffuseColor=Color3.FromHexString(colour).scale(m.material.name==='Jacket'?1:1.4);
      m.material=paint;
      paints.push(paint);
    }
    for(const m of holder.getChildMeshes())m.isPickable=false;
    inViewTogether(holder.getChildMeshes(),holder,FIGURE);
    return {
      roll:metres=>{
        const t=((metres/METRES_PER_CLIP)%1+1)%1;
        for(const g of clips)g.goToFrame(g.from+(g.to-g.from)*t);
      },
      dispose:()=>{
        for(const c of copies)c.dispose();
        for(const p of paints)p.dispose(false,false);
        holder.dispose(false,false);
      }
    };
  }
}
