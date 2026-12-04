import {Color3,CreateCylinder,CreateGround,CreateSphere,Mesh,StandardMaterial,TransformNode,type Scene} from '../engine/babylon';
import type {Vec2} from '../contracts';
import {CAR_POINTS,type BayRef} from '../test/bayCoach';

/** How many lines a reference point marks at most (the bay's two side lines). */
const MAX_MARKS=2;
const MARK_Y=.016,MARK_WIDTH=.22;

/**
 * The instructor's reference point in the world: the line on the ground marked in amber over the paint, and the
 * point on the car it lines up with (a bead on the door mirror or the front, and a drop line to the ground under it,
 * so from above it shows where the car point meets the line). A handful of meshes, shown only while a bay park is on.
 */
export class BayReferenceMarks{
  private readonly marks:Mesh[]=[];
  private readonly point:TransformNode;
  private readonly drop:Mesh;
  private readonly mat:StandardMaterial;
  private shown='';
  constructor(scene:Scene,carNode:TransformNode){
    this.mat=new StandardMaterial('bay-ref',scene);
    this.mat.diffuseColor=new Color3(1,.78,.1);this.mat.emissiveColor=new Color3(.95,.68,.05);
    this.mat.specularColor=new Color3(0,0,0);this.mat.alpha=.9;
    // (Over the white paint, pulled towards the camera so it never flickers into it.)
    this.mat.zOffset=-4;this.mat.disableDepthWrite=true;
    for(let i=0;i<MAX_MARKS;i++){
      const m=CreateGround(`bay-ref-mark-${i}`,{width:1,height:1},scene);
      m.material=this.mat;m.isPickable=false;m.setEnabled(false);
      this.marks.push(m);
    }
    const beadMat=new StandardMaterial('bay-ref-bead',scene);
    beadMat.diffuseColor=new Color3(1,.78,.1);beadMat.emissiveColor=new Color3(.9,.6,.05);beadMat.specularColor=new Color3(.2,.2,.2);
    this.point=new TransformNode('bay-ref-point',scene);this.point.parent=carNode;
    const bead=CreateSphere('bay-ref-bead',{diameter:.2,segments:12},scene);
    bead.material=beadMat;bead.parent=this.point;bead.isPickable=false;
    this.drop=CreateCylinder('bay-ref-drop',{diameter:.035,height:1,tessellation:8},scene);
    this.drop.material=beadMat;this.drop.parent=this.point;this.drop.isPickable=false;
    this.point.setEnabled(false);
  }

  /** Shows a reference point (null: none). Cheap to call each frame: only a change is applied. */
  show(ref:BayRef|null):void{
    const key=ref?`${ref.id}:${ref.marks.map(([a,b])=>`${a.x.toFixed(2)},${a.z.toFixed(2)},${b.x.toFixed(2)},${b.z.toFixed(2)}`).join(';')}:${ref.carPoint}`:'';
    if(key===this.shown)return;
    this.shown=key;
    this.marks.forEach((m,i)=>{
      const seg=ref?.marks[i];
      m.setEnabled(!!seg);
      if(seg)place(m,seg[0],seg[1]);
    });
    this.point.setEnabled(!!ref?.carPoint);
    if(ref?.carPoint){
      // (In the car node, as the mirrors are placed: x right, z back.)
      const p=CAR_POINTS[ref.carPoint];
      this.point.position.set(p.x,p.y,p.z);
      this.drop.scaling.y=p.y;this.drop.position.y=-p.y/2;
    }
  }
  /** The marks pulse gently, so they read as the instructor's, not the car park's paint. */
  update(now:number):void{if(this.shown)this.mat.alpha=.72+.22*Math.sin(now*4.2)}
  get id():string{return this.shown.split(':')[0]??''}
  dispose():void{for(const m of this.marks)m.dispose();this.point.dispose(false,true);this.mat.dispose()}
}

function place(m:Mesh,a:Vec2,b:Vec2){
  const len=Math.hypot(b.x-a.x,b.z-a.z);
  m.scaling.set(MARK_WIDTH,1,len+MARK_WIDTH/2);
  m.position.set((a.x+b.x)/2,MARK_Y,(a.z+b.z)/2);
  m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
}
