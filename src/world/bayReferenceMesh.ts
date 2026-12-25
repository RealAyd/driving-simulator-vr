import {Color3,CreateCylinder,CreateGround,CreateSphere,Mesh,StandardMaterial,TransformNode,type Scene} from '../engine/babylon';
import type {Vec2,Vec3} from '../contracts';
import {CAR_POINTS,type BayRef} from '../test/bayCoach';

/** How many lines a reference point marks at most (the bay's two side lines). */
const MAX_MARKS=2;
const MARK_Y=.016;
/** A mark's width (m): this much per metre the camera is from it, within these bounds, so it reads as about as
 * thick from the raised view 20 m off as from close by; its glow this many times wider. */
const WIDTH_PER_M=.018,MIN_WIDTH=.24,MAX_WIDTH=.6,GLOW=2.6;
/** The bead on the car: full size from this far (m), smaller nearer, and no smaller than this share (from the driver's seat
 * the door mirror is under a metre off: full size, it hid the car park). */
const BEAD_FULL_FROM=4,BEAD_LEAST=.2;
/** Seconds to fade a reference point in, and the one before it out. */
const FADE_IN=.25,FADE_OUT=.6;

const AMBER=new Color3(1,.74,.06);

/** One reference point's lines: a bright core over a soft wider glow, each pair faded together. */
class MarkSet{
  readonly cores:Mesh[]=[];
  readonly glows:Mesh[]=[];
  private readonly core:StandardMaterial;
  private readonly glow:StandardMaterial;
  readonly segs:Array<[Vec2,Vec2]|null>=Array(MAX_MARKS).fill(null);
  /** When it was last shown or hidden (seconds), and which. */
  at=-99;on=false;
  constructor(scene:Scene,name:string){
    const mat=(id:string,emissive:Color3)=>{
      const m=new StandardMaterial(id,scene);
      m.diffuseColor=Color3.Black();m.specularColor=Color3.Black();m.emissiveColor=emissive;m.disableLighting=true;
      // (Over the white paint, pulled towards the camera so it never flickers into it.)
      m.zOffset=-4;m.disableDepthWrite=true;m.alpha=0;
      return m;
    };
    this.core=mat(`${name}-core`,new Color3(1,.82,.2));
    this.glow=mat(`${name}-glow`,AMBER);
    for(let i=0;i<MAX_MARKS;i++){
      const g=CreateGround(`${name}-glow-${i}`,{width:1,height:1},scene),c=CreateGround(`${name}-${i}`,{width:1,height:1},scene);
      g.material=this.glow;c.material=this.core;
      // (Each glow drawn before its core, whatever their distances.)
      g.alphaIndex=10;c.alphaIndex=11;
      for(const m of [g,c]){m.isPickable=false;m.setEnabled(false)}
      this.glows.push(g);this.cores.push(c);
    }
  }
  /** Shows these lines from `now` (fading in), or moves them (`now` null: as they were). */
  show(marks:ReadonlyArray<[Vec2,Vec2]>,now:number|null){
    if(now!==null){this.on=true;this.at=now}
    for(let i=0;i<MAX_MARKS;i++){
      const seg=marks[i]??null;
      this.segs[i]=seg;
      this.cores[i]!.setEnabled(!!seg);this.glows[i]!.setEnabled(!!seg);
    }
  }
  /** Fades out from `now`. */
  hide(now:number){if(this.on){this.on=false;this.at=now}}
  get visible():boolean{return this.segs.some(Boolean)}
  /** Its fade and pulse at `now`, and each line's width for its distance from `eye`. */
  update(now:number,eye:Vec3|null){
    if(!this.visible)return;
    const t=now-this.at,fade=this.on?Math.min(1,t/FADE_IN):1-t/FADE_OUT;
    if(!this.on&&fade<=0){this.show([],null);return}
    const pulse=this.on?.86+.14*Math.sin(now*4.2):1;
    this.core.alpha=.95*fade*pulse;this.glow.alpha=.32*fade*pulse;
    this.segs.forEach((seg,i)=>{
      if(!seg)return;
      const w=eye?Math.max(MIN_WIDTH,Math.min(MAX_WIDTH,WIDTH_PER_M*distanceTo(eye,seg))):MIN_WIDTH;
      place(this.cores[i]!,seg[0],seg[1],w,MARK_Y);
      place(this.glows[i]!,seg[0],seg[1],w*GLOW,MARK_Y-.002);
    });
  }
  dispose(){for(const m of [...this.cores,...this.glows])m.dispose();this.core.dispose();this.glow.dispose()}
}

/**
 * The instructor's reference point in the world: the line on the ground marked in amber over the paint (a bright
 * core in a soft glow, as wide as it needs to be to read from the raised view), and the point on the car it lines up
 * with (a bead on the door mirror or the front, and a drop line to the ground under it, so from above it shows where
 * the car point meets the line). The point before it fades out as the next fades in. A handful of meshes, no extra
 * pass, shown only while a bay park is on.
 */
export class BayReferenceMarks{
  private readonly sets:[MarkSet,MarkSet];
  /** Which set shows the reference point now. */
  private current=0;
  private readonly point:TransformNode;
  private readonly drop:Mesh;
  private readonly bead:Mesh;
  private shown='';
  constructor(scene:Scene,carNode:TransformNode){
    this.sets=[new MarkSet(scene,'bay-ref-a'),new MarkSet(scene,'bay-ref-b')];
    const beadMat=new StandardMaterial('bay-ref-bead',scene);
    beadMat.diffuseColor=new Color3(1,.78,.1);beadMat.emissiveColor=new Color3(.95,.66,.05);beadMat.specularColor=new Color3(.2,.2,.2);
    this.point=new TransformNode('bay-ref-point',scene);this.point.parent=carNode;
    const bead=CreateSphere('bay-ref-bead',{diameter:.28,segments:12},scene);
    bead.material=beadMat;bead.parent=this.point;bead.isPickable=false;this.bead=bead;
    this.drop=CreateCylinder('bay-ref-drop',{diameter:.05,height:1,tessellation:8},scene);
    this.drop.material=beadMat;this.drop.parent=this.point;this.drop.isPickable=false;
    this.point.setEnabled(false);
  }

  /** Shows a reference point (null: none) from `now` (seconds). Cheap to call each frame: only a change is applied. */
  show(ref:BayRef|null,now=0):void{
    const key=ref?`${ref.id}:${ref.marks.map(([a,b])=>`${a.x.toFixed(2)},${a.z.toFixed(2)},${b.x.toFixed(2)},${b.z.toFixed(2)}`).join(';')}:${ref.carPoint}`:'';
    if(key===this.shown)return;
    const same=!!ref&&this.id===ref.id,cur=this.sets[this.current]!;
    this.shown=key;
    // The same point moved (its lines re-found): moved as it is. Another: the one before fades out as it fades in.
    if(same)cur.show(ref.marks,null);
    else{
      cur.hide(now);
      if(ref){this.current=1-this.current;this.sets[this.current]!.show(ref.marks,now)}
    }
    this.point.setEnabled(!!ref?.carPoint);
    if(ref?.carPoint){
      // (In the car node, as the mirrors are placed: x right, z back.)
      const p=CAR_POINTS[ref.carPoint];
      this.point.position.set(p.x,p.y,p.z);
      this.drop.scaling.y=p.y;this.drop.position.y=-p.y/2;
    }
  }
  /** Each frame: the fades and the gentle pulse (so the marks read as the instructor's, not the car park's paint), and
   * the widths for the camera at `eye`. */
  update(now:number,eye:Vec3|null=null):void{
    for(const s of this.sets)s.update(now,eye);
    if(!eye||!this.point.isEnabled())return;
    const p=this.point.getAbsolutePosition(),k=Math.max(BEAD_LEAST,Math.min(1,Math.hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)/BEAD_FULL_FROM));
    this.bead.scaling.setAll(k);this.drop.scaling.x=this.drop.scaling.z=k;
  }
  get id():string{return this.shown.split(':')[0]??''}
  dispose():void{for(const s of this.sets)s.dispose();this.point.dispose(false,true)}
}

/** The distance from `eye` to the nearest point of a line on the ground. */
function distanceTo(eye:Vec3,[a,b]:[Vec2,Vec2]):number{
  const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz||1;
  const t=Math.max(0,Math.min(1,((eye.x-a.x)*dx+(eye.z-a.z)*dz)/len2));
  return Math.hypot(eye.x-(a.x+dx*t),eye.y,eye.z-(a.z+dz*t));
}

function place(m:Mesh,a:Vec2,b:Vec2,width:number,y:number){
  const len=Math.hypot(b.x-a.x,b.z-a.z);
  m.scaling.set(width,1,len+width/2);
  m.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);
  m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
}
