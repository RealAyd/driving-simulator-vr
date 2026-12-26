import {Color3,DynamicTexture,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {Material} from '@babylonjs/core/Materials/material';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import type {WorkId} from '../actors/vehicleKinds';
import type {LampLayout} from '../actors/vehicleLights';
import {applyParkedFinish} from './vehicleFinish';
import {SIGN_LINES,SIGN_LONG,looksOf,policeMarks,workShape,type Geometry} from './workShapes';

/**
 * The working vehicles as drawn (workShapes.ts makes them): one material and one small picture (the lettering) for all of
 * them, each shape made once, when first wanted, and shared by every vehicle like it. A vehicle near by is its body and
 * its axles, which turn; past NEAR_TO one light mesh, wheels and all: one drawing call.
 */

/** Made-up trades, on paint of their own: the line of the picture each is on is VAN_LOOKS' and LORRY_LOOKS' `sign`. */
const SIGNS:readonly {paint:string;ink:string;name:string;trade:string}[]=[
  {paint:'#eceeee',ink:'#1c5a40',name:'Quillfold & Daughter',trade:'JOINERS'},
  {paint:'#1d5a3a',ink:'#f1efe2',name:'Mossgarth',trade:'GARDENS & TREES'},
  {paint:'#eceeee',ink:'#1d3f85',name:'Tapwright Bros',trade:'PLUMBING & HEATING'},
  {paint:'#1f4688',ink:'#f2f3f3',name:'Sparrowfen',trade:'ELECTRICAL'},
  {paint:'#a3201d',ink:'#f7f0da',name:'Crumbwell',trade:'BAKERS'},
  {paint:'#e6e8e8',ink:'#1f4688',name:'Harrowmere',trade:'REMOVALS & STORAGE'},
  {paint:'#e6e8e8',ink:'#1d5a3a',name:'Pippinstow',trade:'FRUIT & VEG'}
];
const LINE=96;
function lettering(scene:Scene):DynamicTexture{
  const w=LINE*SIGN_LONG,h=LINE*(SIGN_LINES+1),t=new DynamicTexture('work-lettering',{width:w,height:h},scene,true),c=t.getContext() as unknown as CanvasRenderingContext2D;
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  c.textAlign='center';c.textBaseline='middle';
  for(const [i,s] of SIGNS.entries()){
    const y=LINE*(i+1);
    c.fillStyle=s.paint;c.fillRect(0,y,w,LINE);
    c.fillStyle=s.ink;
    c.font='italic 700 38px Georgia, "Times New Roman", serif';c.fillText(s.name,w/2,y+LINE*.4,w*.92);
    c.font='600 17px Arial, sans-serif';c.fillText([...s.trade].join('\u200a'),w/2,y+LINE*.76,w*.86);
  }
  t.anisotropicFilteringLevel=8;
  t.update(true);
  return t;
}

/** Drawn light past this far from the camera (metres, for a picture of the usual width). */
export const NEAR_TO=34;
const USUAL_FOV=.9;

export function toMesh(name:string,scene:Scene,g:Geometry,material:StandardMaterial):Mesh{
  const m=new Mesh(name,scene),d=new VertexData();
  d.positions=g.positions;d.normals=g.normals;d.colors=g.colors;d.uvs=g.uvs;d.indices=g.indices;
  d.applyToMesh(m,false);
  m.material=material;m.isPickable=false;m.hasVertexAlpha=false;
  return m;
}

interface Made{near:Mesh;axles:Array<{mesh:Mesh;y:number;z:number;radius:number}>;far:Mesh;lamps:LampLayout}
export interface WorkCopy{lamps:LampLayout;/** Turns its wheels to the distance travelled (metres). */roll(metres:number):void;/** Another of its kind's looks. */wear(look:number):void;
  /** Near or far, by where the camera is now. */update():void;dispose():void}

export class WorkVehicles{
  private readonly made=new Map<string,Made>();
  private readonly marks=new Map<string,Mesh>();
  readonly material:StandardMaterial;
  constructor(private readonly scene:Scene){
    const m=this.material=new StandardMaterial('work-vehicles',scene);
    m.diffuseTexture=lettering(scene);m.specularColor=new Color3(.32,.32,.32);m.specularPower=72;
    // (Its faces run anticlockwise seen from outside, as they are made.)
    m.sideOrientation=Material.CounterClockWiseSideOrientation;
    applyParkedFinish(m);
  }
  /** (Kept out of the scene: only copies of it are drawn.) */
  private source(name:string,g:Geometry):Mesh{const m=toMesh(name,this.scene,g,this.material);this.scene.removeMesh(m);return m}
  private shape(as:Exclude<WorkId,'police-car'>,look:number):Made{
    const at=look%looksOf(as),key=`${as}-${at}`;
    let made=this.made.get(key);
    if(!made){
      const near=workShape(as,at,'near'),far=workShape(as,at,'far');
      made={near:this.source(`work-${key}`,near.body),far:this.source(`work-${key}-far`,far.body),lamps:near.lamps,axles:near.axles.map((a,i)=>({mesh:this.source(`work-${key}-axle-${i}`,a.geometry),y:a.y,z:a.z,radius:a.radius}))};
      this.made.set(key,made);
    }
    return made;
  }
  /** A vehicle under `parent`, forward −z, the ground at its feet. */
  instantiate(parent:TransformNode,id:string,as:Exclude<WorkId,'police-car'>,look:number):WorkCopy{
    const shape=(to:number)=>this.shape(as,to);
    let s=this.shape(as,look),near:Mesh,far:Mesh,axles:Mesh[]=[],travelled=0,shown:boolean|null=null;
    const copy=(m:Mesh,name:string)=>{const c=m.clone(`${id}-${name}`,parent,true);c.isPickable=false;c.hasVertexAlpha=false;return c};
    const turn=()=>axles.forEach((a,i)=>{a.rotation.x=-(travelled/s.axles[i]!.radius)%(Math.PI*2)});
    const put=()=>{
      near=copy(s.near,'work');far=copy(s.far,'work-far');axles=s.axles.map((a,i)=>{const c=copy(a.mesh,`work-axle-${i}`);c.position.set(0,a.y,a.z);return c});
      shown=null;turn();
    };
    const away=()=>{for(const m of [near,far,...axles])m.dispose(false,false)};
    put();
    const update=()=>{
      const camera=this.scene.activeCamera;
      if(!camera)return;
      const p=parent.position,q=camera.globalPosition,close=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)*Math.min(1,camera.fov/USUAL_FOV)<NEAR_TO;
      if(close===shown)return;
      shown=close;far.isVisible=!close;near.isVisible=close;for(const a of axles)a.isVisible=close;
    };
    return {
      get lamps(){return s.lamps},
      roll(metres){travelled=metres;if(shown!==false)turn()},
      wear(to){const next=shape(to);if(next===s)return;s=next;away();put();update()},
      update,dispose:away
    };
  }
  /** A police car's markings on a car as drawn under `root` (still at the origin): its painted parts are those whose material's name `painted` matches. */
  mark(root:TransformNode,id:string,model:string,painted:RegExp):void{
    let source=this.marks.get(model);
    if(!source){
      root.computeWorldMatrix(true);
      const tris:number[]=[];let roof=0;
      for(const m of root.getChildMeshes(false)){
        const pos=m.getTotalVertices()>0?m.getVerticesData(VertexBuffer.PositionKind):null,idx=m.getIndices();
        if(!pos||!idx||/lamps-/.test(m.name))continue;
        const w=m.computeWorldMatrix(true).asArray(),at=(i:number)=>{const x=pos[i*3]!,y=pos[i*3+1]!,z=pos[i*3+2]!;return [x*w[0]!+y*w[4]!+z*w[8]!+w[12]!,x*w[1]!+y*w[5]!+z*w[9]!+w[13]!,x*w[2]!+y*w[6]!+z*w[10]!+w[14]!]};
        const paint=painted.test(m.material?.name??'');
        for(const i of idx){const p=at(i);if(Math.abs(p[0]!)<.35&&Math.abs(p[2]!-.12)<.3)roof=Math.max(roof,p[1]!);if(paint)tris.push(...p)}
      }
      source=this.source(`work-marks-${model}`,policeMarks(tris,roof));
      this.marks.set(model,source);
    }
    const c=source.clone(`${id}-work-marks`,root,true);c.isPickable=false;c.hasVertexAlpha=false;
  }
}
